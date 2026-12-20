import crypto from "node:crypto";

// Per-IP brute-force guard for redeem_code & verify_session (max 5 attempts / 15 min).
const redeemAttempts = new Map();
const REDEEM_WINDOW_MS = 15 * 60 * 1000;
const REDEEM_MAX = 5;

function checkBruteLimit(req, bucket) {
  const fwd = req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "";
  const ip = String(fwd).split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  const key = `${bucket}:${crypto.createHash("sha256").update(ip).digest("hex").slice(0, 20)}`;
  const now = Date.now();
  const list = (redeemAttempts.get(key) || []).filter((ts) => now - ts < REDEEM_WINDOW_MS);
  if (list.length >= REDEEM_MAX) {
    redeemAttempts.set(key, list);
    return false;
  }
  list.push(now);
  redeemAttempts.set(key, list);
  return true;
}

export function __resetSubscribeRateLimitsForTest() {
  redeemAttempts.clear();
}

const ALLOWED_ORIGINS = [
  "https://draghiciu75-svg.github.io",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost:3000",
  "http://localhost:8888",
  "http://localhost:8899"
];

// Prices aligned with UI (5 / 20 / 200 in RON, EUR, USD).
const PLANS = {
  RON: {
    currency: "ron",
    weekly:  { minorUnits: 500,   stripeInterval: "week",  trialDays: 0, label: "5 lei / săpt." },
    monthly: { minorUnits: 2000,  stripeInterval: "month", trialDays: 7, label: "20 lei / lună" },
    annual:  { minorUnits: 20000, stripeInterval: "year",  trialDays: 7, label: "200 lei / an" },
    envPrice: "STRIPE_PRICE_RON",
    envLink: "STRIPE_LINK_RON"
  },
  EUR: {
    currency: "eur",
    weekly:  { minorUnits: 500,   stripeInterval: "week",  trialDays: 0, label: "5 € / Wo." },
    monthly: { minorUnits: 2000,  stripeInterval: "month", trialDays: 7, label: "20 € / Mo." },
    annual:  { minorUnits: 20000, stripeInterval: "year",  trialDays: 7, label: "200 € / Jahr" },
    envPrice: "STRIPE_PRICE_EUR",
    envLink: "STRIPE_LINK_EUR"
  },
  USD: {
    currency: "usd",
    weekly:  { minorUnits: 500,   stripeInterval: "week",  trialDays: 0, label: "$5 / wk" },
    monthly: { minorUnits: 2000,  stripeInterval: "month", trialDays: 7, label: "$20 / mo" },
    annual:  { minorUnits: 20000, stripeInterval: "year",  trialDays: 7, label: "$200 / yr" },
    envPrice: "STRIPE_PRICE_USD",
    envLink: "STRIPE_LINK_USD"
  }
};

function setSecurityAndCors(req, res) {
  const origin = req.headers.origin || "";
  if (ALLOWED_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://draghiciu75-svg.github.io");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

export default async function handler(req, res) {
  setSecurityAndCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();

  const stripeKey = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_API_KEY || process.env.STRIPE_KEY || "";

  if (req.method === "GET") {
    return res.status(200).json({
      stripeApiReady: Boolean(stripeKey),
      plans: {
        RON: { weekly: 5, monthly: 20, annual: 200, label: "200 lei / an" },
        EUR: { weekly: 5, monthly: 20, annual: 200, label: "200 € / Jahr" },
        USD: { weekly: 5, monthly: 20, annual: 200, label: "$200 / yr" }
      }
    });
  }

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const action = typeof body.action === "string" ? body.action : "checkout";

  if (action === "redeem_code") {
    if (!checkBruteLimit(req, "redeem")) {
      return res.status(429).json({ ok: false, active: false, error: "Too many attempts. Try again later." });
    }
    const rawCode = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    if (rawCode.length < 8 || rawCode.length > 48) {
      return res.status(200).json({ ok: false, active: false });
    }
    const digest = crypto.createHash("sha256").update(rawCode).digest("hex");
    const envHashes = String(process.env.SUPPORTER_CODE_HASHES || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => /^[a-f0-9]{64}$/.test(s));
    const envCodes = String(process.env.SUPPORTER_CODES || "")
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter((c) => c.length >= 8)
      .map((c) => crypto.createHash("sha256").update(c).digest("hex"));
    const allHashes = [...envHashes, ...envCodes];
    const matched = allHashes.some((h) =>
      crypto.timingSafeEqual(Buffer.from(digest, "utf8"), Buffer.from(h, "utf8"))
    );
    return res.status(200).json({ ok: matched, active: matched });
  }

  if (action === "verify_session") {
    if (!checkBruteLimit(req, "verify")) {
      return res.status(429).json({ ok: false, active: false, error: "Too many attempts. Try again later." });
    }
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    if (!/^cs_[A-Za-z0-9_]{6,120}$/.test(sessionId) || !stripeKey) {
      return res.status(200).json({ ok: false, active: false });
    }
    try {
      const r = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=subscription`,
        {
          headers: { Authorization: `Bearer ${stripeKey}` },
          signal: AbortSignal.timeout(15000)
        }
      );
      if (!r.ok) return res.status(200).json({ ok: false, active: false });
      const data = await r.json();
      const paid = data?.payment_status === "paid" || data?.payment_status === "no_payment_required";
      const sub = data?.subscription && typeof data.subscription === "object" ? data.subscription : null;
      const subAlive = sub
        ? ["active", "trialing"].includes(sub.status)
        : data?.mode !== "subscription";
      const isActive = Boolean(paid && subAlive);
      return res.status(200).json({
        ok: true,
        active: isActive,
        status: sub?.status || data?.payment_status || "unknown",
        periodEnd: sub?.current_period_end ? sub.current_period_end * 1000 : null,
        currency: String(data?.currency || "").toUpperCase()
      });
    } catch {
      return res.status(200).json({ ok: false, active: false });
    }
  }

  const rawCurr = typeof body.currency === "string" ? body.currency.toUpperCase() : "RON";
  const code = rawCurr === "EUR" || rawCurr === "USD" ? rawCurr : "RON";
  const rawInt = typeof body.interval === "string" ? body.interval.toLowerCase() : "annual";
  const intervalKey = rawInt === "weekly" || rawInt === "monthly" ? rawInt : "annual";
  const plan = PLANS[code];
  const tier = plan[intervalKey];

  if (stripeKey) {
    try {
      const returnBase = (process.env.APP_PUBLIC_URL || "https://draghiciu75-svg.github.io/not-your-bible-chat").replace(/\/$/, "");
      const params = new URLSearchParams();
      params.set("mode", "subscription");
      params.set("allow_promotion_codes", "true");
      if (process.env.STRIPE_TAX_ENABLED === "1") {
        params.set("automatic_tax[enabled]", "true");
        params.set("tax_id_collection[enabled]", "true");
      }
      params.set("success_url", `${returnBase}/?subscribed=1&currency=${code}&interval=${intervalKey}&session_id={CHECKOUT_SESSION_ID}`);
      params.set("cancel_url", `${returnBase}/?app=1#supporter`);

      const priceEnvKey = `${plan.envPrice}_${intervalKey.toUpperCase()}`;
      const priceId = process.env[priceEnvKey] || process.env[plan.envPrice];
      if (priceId) {
        params.set("line_items[0][price]", priceId);
      } else {
        params.set("line_items[0][price_data][currency]", plan.currency);
        params.set("line_items[0][price_data][unit_amount]", String(tier.minorUnits));
        params.set("line_items[0][price_data][recurring][interval]", tier.stripeInterval);
        params.set("line_items[0][price_data][product_data][name]", `Not Your Bible Chat Pro (${tier.label})`);
        params.set(
          "line_items[0][price_data][product_data][description]",
          "Up to 100 AI Bible Chat messages/day, deeper context, Cloud Sync, daily reflections & study plans."
        );
      }
      if (tier.trialDays > 0) {
        params.set("subscription_data[trial_period_days]", String(tier.trialDays));
      }
      params.set("line_items[0][quantity]", "1");

      const sr = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString(),
        signal: AbortSignal.timeout(15000)
      });
      const session = await sr.json().catch(() => ({}));
      if (!sr.ok || !session?.url) {
        console.error("Stripe checkout error:", sr.status, session?.error?.message || "unknown");
        return res.status(502).json({ error: "Payment provider temporarily unavailable." });
      }
      return res.status(200).json({ ok: true, mode: "stripe_session", checkoutUrl: session.url, currency: code });
    } catch (err) {
      console.error("Subscribe handler error:", err?.message || err);
      return res.status(500).json({ error: "Internal server error." });
    }
  }

  const envLink = process.env[plan.envLink];
  if (envLink) {
    return res.status(200).json({ ok: true, mode: "payment_link", checkoutUrl: envLink, currency: code });
  }

  return res.status(200).json({ ok: false, setupNeeded: true, currency: code });
}
