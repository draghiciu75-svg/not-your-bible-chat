import {
  json, readJson, wrap, HttpError, requireDevice, store, bindDevice, getPlan, computeRestoreExpiry, today, ipHash, bumpRateLimit,
} from "../../lib/common.mjs";

// POST /api/restore {code} — binds a device to an existing subscription via restore code (rate-limited).
export default wrap(async (req, context) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);

  const d = today();
  const okDev = await bumpRateLimit("rlimit", `d/${deviceId}/${d}`, 10);
  const okIp = await bumpRateLimit("rlimit", `i/${ipHash(req, context)}/${d}`, 25);
  if (!okDev || !okIp) throw new HttpError(429, "too_many");

  const { code } = await readJson(req);
  const clean = String(code || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!/^NYBC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(clean)) {
    throw new HttpError(400, "bad_code");
  }

  const ref = await store("codes").get(clean);
  if (!ref?.customerId) throw new HttpError(404, "unknown_code");

  const cus = await store("customers").get(ref.customerId);
  const subAlive = Boolean(cus?.active && (!cus.periodEnd || cus.periodEnd + 2 * 86400e3 > Date.now()));
  if (ref.expiresAt && ref.expiresAt < Date.now()) {
    if (!subAlive) throw new HttpError(410, "code_expired");
    // Subscription is still active (e.g. annual plan or renewed): extend code expiry automatically.
    await store("codes").setJSON(clean, {
      ...ref,
      expiresAt: computeRestoreExpiry(cus.periodEnd || 0),
    });
  }

  await bindDevice(deviceId, ref.customerId, { enforceLimit: true });
  const plan = await getPlan(deviceId);
  return json({ ok: true, premium: plan.premium, periodEnd: plan.periodEnd || null });
});

export const config = { path: "/api/restore", method: ["POST", "OPTIONS"] };
