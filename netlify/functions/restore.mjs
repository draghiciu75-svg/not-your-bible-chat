import { json, readJson, wrap, HttpError, requireDevice, store, bindDevice, getPlan } from "../../lib/common.mjs";

// POST /api/restore {code} — leagă un dispozitiv nou de un abonament existent.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const { code } = await readJson(req);
  const clean = String(code || "").trim().toUpperCase();
  if (!/^NYBC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(clean)) throw new HttpError(400, "bad_code");

  const ref = await store("codes").get(clean);
  if (!ref) throw new HttpError(404, "unknown_code");
  await bindDevice(deviceId, ref.customerId);
  const plan = await getPlan(deviceId);
  return json({ ok: true, premium: plan.premium });
});

export const config = { path: "/api/restore" };
