import { cfg, json, wrap, HttpError, requireDevice, stripe, getPlan } from "../../lib/common.mjs";

// POST /api/portal — pagina Stripe unde clientul își anulează sau schimbă abonamentul.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const plan = await getPlan(deviceId);
  if (!plan.customerId) throw new HttpError(404, "no_subscription");
  const session = await stripe("billing_portal/sessions", {
    customer: plan.customerId,
    return_url: cfg().siteUrl || "https://example.com",
  });
  return json({ url: session.url });
});

export const config = { path: "/api/portal" };
