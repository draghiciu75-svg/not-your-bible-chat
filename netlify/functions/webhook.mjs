import { json, wrap, HttpError, store, verifyStripeSignature } from "../../lib/common.mjs";

// POST /api/webhook — Stripe trimite aici reînnoiri, anulări, plăți eșuate.
// Evenimente de activat în Stripe: customer.subscription.updated, customer.subscription.deleted,
// invoice.payment_failed, invoice.paid
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), process.env.STRIPE_WEBHOOK_SECRET)) {
    throw new HttpError(400, "bad_signature");
  }
  const event = JSON.parse(raw);
  const customers = store("customers");

  const applySub = async (sub) => {
    if (!sub?.customer) return;
    const rec = (await customers.get(sub.customer)) || {};
    rec.status = sub.status;
    rec.active = ["active", "trialing"].includes(sub.status);
    rec.subscriptionId = sub.id;
    const end = sub.current_period_end || sub.items?.data?.[0]?.current_period_end;
    if (end) rec.periodEnd = end * 1000;
    await customers.setJSON(sub.customer, rec);
  };

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await applySub(event.data.object);
      break;
    case "invoice.payment_failed": {
      const inv = event.data.object;
      const rec = inv.customer ? await customers.get(inv.customer) : null;
      if (rec) {
        rec.status = "past_due";
        await customers.setJSON(inv.customer, rec); // accesul expiră natural la periodEnd + grație
      }
      break;
    }
    default:
      break;
  }
  return json({ received: true });
});

export const config = { path: "/api/webhook" };
