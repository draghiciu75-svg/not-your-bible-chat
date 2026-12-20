import {
  json, readJson, wrap, HttpError, requireDevice, stripe, upsertCustomerSubscription,
} from "../../lib/common.mjs";

// POST /api/claim {session_id} — verifies completed Stripe checkout and binds this device.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const { session_id } = await readJson(req);
  if (typeof session_id !== "string" || !/^cs_[A-Za-z0-9_]{6,120}$/.test(session_id)) {
    throw new HttpError(400, "bad_session");
  }

  const s = await stripe(`checkout/sessions/${encodeURIComponent(session_id)}?expand[]=subscription`, null, "GET");
  if (s.client_reference_id !== deviceId) throw new HttpError(403, "not_your_session");
  const sub = s.subscription;
  const paid = s.payment_status === "paid" || s.payment_status === "no_payment_required";
  if (!paid || !sub || typeof sub === "string" || !s.customer) {
    throw new HttpError(402, "not_paid");
  }

  const email = s.customer_details?.email || s.customer_email || "";
  const rec = await upsertCustomerSubscription({
    customerId: s.customer,
    sub,
    email,
    deviceId,
  });

  return json({
    ok: true,
    restoreCode: rec.restoreCode,
    status: rec.status,
    periodEnd: rec.periodEnd || null,
  });
});

export const config = { path: "/api/claim", method: ["POST", "OPTIONS"] };
