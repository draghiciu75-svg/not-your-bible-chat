import {
  json, readJson, wrap, HttpError, requireDevice, stripe, store, bindDevice, newRestoreCode, hashEmail,
} from "../../lib/common.mjs";

// POST /api/claim {session_id} — după plată, leagă dispozitivul de abonament.
// Sigur: sesiunea trebuie să fie plătită ȘI client_reference_id să fie chiar acest dispozitiv.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const { session_id } = await readJson(req);
  if (typeof session_id !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(session_id)) throw new HttpError(400, "bad_session");

  const s = await stripe(`checkout/sessions/${session_id}?expand[]=subscription`, null, "GET");
  if (s.client_reference_id !== deviceId) throw new HttpError(403, "not_your_session");
  const sub = s.subscription;
  const paid = s.payment_status === "paid" || s.payment_status === "no_payment_required";
  if (!paid || !sub || typeof sub === "string") throw new HttpError(402, "not_paid");

  const customerId = s.customer;
  const customers = store("customers");
  const existing = (await customers.get(customerId)) || {};
  const rec = {
    ...existing,
    active: ["active", "trialing"].includes(sub.status),
    status: sub.status,
    periodEnd: (sub.current_period_end || sub.items?.data?.[0]?.current_period_end || 0) * 1000,
    subscriptionId: sub.id,
    restoreCode: existing.restoreCode || newRestoreCode(),
  };
  await customers.setJSON(customerId, rec);
  await store("codes").setJSON(rec.restoreCode, { customerId });
  const email = s.customer_details?.email || s.customer_email;
  if (email) await store("emails").setJSON(hashEmail(email), { customerId });
  await bindDevice(deviceId, customerId);
  return json({ ok: true, restoreCode: rec.restoreCode, status: rec.status });
});

export const config = { path: "/api/claim" };
