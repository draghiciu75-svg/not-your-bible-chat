import { resolveSiteUrl, json, wrap, HttpError, requireDevice, stripe, getPlan } from "../../lib/common.mjs";

// POST /api/portal — Stripe Billing Portal for managing/canceling subscription.
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const plan = await getPlan(deviceId);
  if (!plan.customerId) throw new HttpError(404, "no_subscription");

  const session = await stripe("billing_portal/sessions", {
    customer: plan.customerId,
    return_url: resolveSiteUrl(req),
  });
  return json({ url: session.url });
});

export const config = { path: "/api/portal", method: ["POST", "OPTIONS"] };
