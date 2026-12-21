import { env, resolveSiteUrl, json, readJson, wrap, HttpError, requireDevice, stripe, getPlan } from "../../lib/common.mjs";

const PRICE_ENV = { weekly: "PRICE_WEEKLY", monthly: "PRICE_MONTHLY", yearly: "PRICE_YEARLY" };
const LOCALES = { en: "en", ro: "ro", de: "de" };

// POST /api/checkout {plan, lang} -> {url}
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const body = await readJson(req);
  const envKey = PRICE_ENV[body.plan];
  const priceId = envKey ? env(envKey) : "";
  if (!priceId) throw new HttpError(400, "bad_plan");

  const siteUrl = resolveSiteUrl(req);
  const plan = await getPlan(deviceId);
  if (plan.premium) throw new HttpError(409, "already_premium");

  const params = {
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    client_reference_id: deviceId,
    success_url: `${siteUrl}/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/?canceled=1`,
    allow_promotion_codes: "true",
    locale: LOCALES[body.lang] || "auto",
    "subscription_data[metadata][device]": deviceId,
  };
  // The pricing pages promise a 7-day free trial on Monthly and Annual.
  if (body.plan !== "weekly") params["subscription_data[trial_period_days]"] = "7";
  if (env("STRIPE_TAX_ENABLED") === "1") {
    params["automatic_tax[enabled]"] = "true";
    params["tax_id_collection[enabled]"] = "true";
  }
  const session = await stripe("checkout/sessions", params);
  return json({ url: session.url });
});

export const config = { path: "/api/checkout", method: ["POST", "OPTIONS"] };
