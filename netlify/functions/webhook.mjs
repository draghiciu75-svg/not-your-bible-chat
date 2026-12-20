import {
  env, json, wrap, HttpError, store, verifyStripeSignature, upsertCustomerSubscription, computeRestoreExpiry,
} from "../../lib/common.mjs";

// POST /api/webhook — Stripe subscription lifecycle sync:
// Activate in Stripe Dashboard: checkout.session.completed, customer.subscription.created,
// customer.subscription.updated, customer.subscription.deleted, invoice.paid, invoice.payment_failed
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), env("STRIPE_WEBHOOK_SECRET"))) {
    throw new HttpError(400, "bad_signature");
  }

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    throw new HttpError(400, "bad_json");
  }

  const customers = store("customers");
  const eventCreated = typeof event.created === "number" ? event.created : null;

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data?.object;
      const paid = s?.payment_status === "paid" || s?.payment_status === "no_payment_required";
      if (paid && s?.customer) {
        const subObj = typeof s.subscription === "object" && s.subscription
          ? s.subscription
          : s.subscription
            ? { id: s.subscription, status: "active" }
            : null;
        await upsertCustomerSubscription({
          customerId: s.customer,
          sub: subObj,
          email: s.customer_details?.email || s.customer_email || "",
          deviceId: s.client_reference_id || "",
          eventCreated,
        });
      }
      break;
    }

    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data?.object;
      if (sub?.customer) {
        await upsertCustomerSubscription({
          customerId: sub.customer,
          sub,
          deviceId: sub.metadata?.device || "",
          eventCreated,
        });
      }
      break;
    }

    case "invoice.paid": {
      const inv = event.data?.object;
      if (inv?.customer) {
        const rec = (await customers.get(inv.customer)) || {};
        if (eventCreated !== null && rec.lastEventCreated && eventCreated < rec.lastEventCreated) break;
        const lineEnd = inv.lines?.data?.[0]?.period?.end;
        rec.active = true;
        rec.status = "active";
        if (lineEnd) rec.periodEnd = lineEnd * 1000;
        if (eventCreated !== null) rec.lastEventCreated = eventCreated;
        rec.updatedAt = Date.now();
        await customers.setJSON(inv.customer, rec);
        // Renew restore code expiry on every paid renewal invoice.
        if (rec.restoreCode) {
          const codeRec = (await store("codes").get(rec.restoreCode)) || { customerId: inv.customer, createdAt: Date.now() };
          await store("codes").setJSON(rec.restoreCode, {
            ...codeRec,
            expiresAt: Math.max(codeRec.expiresAt || 0, computeRestoreExpiry(rec.periodEnd || 0)),
          });
        }
      }
      break;
    }

    case "invoice.payment_failed": {
      const inv = event.data?.object;
      const rec = inv?.customer ? await customers.get(inv.customer) : null;
      if (rec) {
        if (eventCreated !== null && rec.lastEventCreated && eventCreated < rec.lastEventCreated) break;
        rec.status = "past_due";
        if (eventCreated !== null) rec.lastEventCreated = eventCreated;
        rec.updatedAt = Date.now();
        await customers.setJSON(inv.customer, rec);
      }
      break;
    }

    default:
      break;
  }

  return json({ received: true });
});

export const config = { path: "/api/webhook", method: ["POST"] };
