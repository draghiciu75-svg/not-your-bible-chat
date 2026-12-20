import crypto from "node:crypto";
import { json, readJson, wrap, HttpError, requireDevice, store, bindDevice, getPlan } from "../../lib/common.mjs";

// POST /api/login/verify {token} — consumes one-time magic link and binds device to subscription.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const { token } = await readJson(req);
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) {
    throw new HttpError(400, "bad_link");
  }

  const th = crypto.createHash("sha256").update(token).digest("hex");
  const magic = store("magic");
  const rec = await magic.get(th);
  if (!rec) throw new HttpError(400, "bad_link");
  await magic.delete(th); // single-use even if expired
  if (rec.exp < Date.now()) throw new HttpError(400, "expired_link");

  const ref = await store("emails").get(rec.eh);
  if (!ref?.customerId) return json({ ok: true, found: false, premium: false });

  await bindDevice(deviceId, ref.customerId);
  const plan = await getPlan(deviceId);
  return json({ ok: true, found: true, premium: plan.premium, periodEnd: plan.periodEnd || null });
});

export const config = { path: "/api/login/verify", method: ["POST", "OPTIONS"] };
