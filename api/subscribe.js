const ALLOWED_ORIGINS = [
  "https://draghiciu75-svg.github.io",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost:3000",
  "http://localhost:8888"
];

const PLANS = {
  RON: { currency: "ron", minorUnits: 500, label: "5 lei / lună", envPrice: "STRIPE_PRICE_RON", envLink: "STRIPE_LINK_RON" },
  EUR: { currency: "eur", minorUnits: 100, label: "1 € / lună", envPrice: "STRIPE_PRICE_EUR", envLink: "STRIPE_LINK_EUR" },
  USD: { currency: "usd", minorUnits: 100, label: "$1 / month", envPrice: "STRIPE_PRICE_USD", envLink: "STRIPE_LINK_USD" }
};

function setCors(req, res) {
  const origin = req.headers.origin || "";
  if (ALLOWED_ORIGINS.includes(origin) || origin.endsWith(".vercel.app")) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://draghiciu75-svg.github.io");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

export default async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();

  const stripeKey = process.env.STRIPE_SECRET_KEY || process.env.STRIPE_API_KEY || process.env.STRIPE_KEY || "";

  if (req.method === "GET") {
    return res.status(200).json({
      stripeApiReady: Boolean(stripeKey),
      plans: {
        RON: { amount: 5, label: "5 lei / lună" },
        EUR: { amount: 1, label: "1 € / lună" },
        USD: { amount: 1, label: "$1 / month" }
      }
    });
  }

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const action = typeof body.action === "string" ? body.action : "checkout";

  if (action === "verify_session") {
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    if (!sessionId || !stripeKey) return res.status(200).json({ ok: false, active: false });
    try {
      const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
        headers: { Authorization: `Bearer ${stripeKey}` }
      });
      if (!r.ok) return res.status(200).json({ ok: false, active: false });
      const data = await r.json();
      const paid = data?.payment_status === "paid" || data?.status === "complete";
      return res.status(200).json({ ok: true, active: Boolean(paid), currency: String(data?.currency || "").toUpperCase() });
    } catch (_) {
      return res.status(200).json({ ok: false, active: false });
    }
  }

  const rawCurr = typeof body.currency === "string" ? body.currency.toUpperCase() : "RON";
  const code = rawCurr === "EUR" || rawCurr === "USD" ? rawCurr : "RON";
  const plan = PLANS[code];

  if (stripeKey) {
    try {
      const returnBase = process.env.APP_PUBLIC_URL || "https://draghiciu75-svg.github.io/not-your-bible-chat";
      const params = new URLSearchParams();
      params.set("mode", "subscription");
      params.set("success_url", `${returnBase}/?subscribed=1&currency=${code}&session_id={CHECKOUT_SESSION_ID}`);
      params.set("cancel_url", `${returnBase}/#supporter`);

      const priceId = process.env[plan.envPrice];
      if (priceId) {
        params.set("line_items[0][price]", priceId);
      } else {
        params.set("line_items[0][price_data][currency]", plan.currency);
        params.set("line_items[0][price_data][unit_amount]", String(plan.minorUnits));
        params.set("line_items[0][price_data][recurring][interval]", "month");
        params.set("line_items[0][price_data][product_data][name]", `Not Your Bible Chat Supporter (${plan.label})`);
        params.set(
          "line_items[0][price_data][product_data][description]",
          "Unlimited 24/7 AI chat — built out of passion & 20 years of counseling."
        );
      }
      params.set("line_items[0][quantity]", "1");

      const sr = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      });
      const session = await sr.json();
      if (!sr.ok || !session?.url) {
        return res.status(502).json({ error: session?.error?.message || "Stripe error" });
      }
      return res.status(200).json({ ok: true, mode: "stripe_session", checkoutUrl: session.url, currency: code });
    } catch (err) {
      return res.status(500).json({ error: String(err) });
    }
  }

  const envLink = process.env[plan.envLink];
  if (envLink) {
    return res.status(200).json({ ok: true, mode: "payment_link", checkoutUrl: envLink, currency: code });
  }

  return res.status(200).json({ ok: false, setupNeeded: true, currency: code });
}
