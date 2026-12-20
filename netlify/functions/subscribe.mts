import crypto from "crypto";
import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

type CurrencyCode = "RON" | "EUR" | "USD";

interface PlanSpec {
  currency: CurrencyCode;
  amount: number;
  minorUnits: number;
  label: string;
  intervalRo: string;
  intervalEn: string;
  intervalDe: string;
  envPriceKey: string;
  envLinkKey: string;
}

const PLANS: Record<CurrencyCode, PlanSpec> = {
  RON: {
    currency: "RON",
    amount: 20,
    minorUnits: 2000,
    label: "20 lei / lună",
    intervalRo: "20 lei / lună",
    intervalEn: "20 RON / month",
    intervalDe: "20 RON / Monat",
    envPriceKey: "STRIPE_PRICE_RON",
    envLinkKey: "STRIPE_LINK_RON"
  },
  EUR: {
    currency: "EUR",
    amount: 20,
    minorUnits: 2000,
    label: "20 € / lună",
    intervalRo: "20 € / lună",
    intervalEn: "€20 / month",
    intervalDe: "20 € / Monat",
    envPriceKey: "STRIPE_PRICE_EUR",
    envLinkKey: "STRIPE_LINK_EUR"
  },
  USD: {
    currency: "USD",
    amount: 20,
    minorUnits: 2000,
    label: "$20 / month",
    intervalRo: "20 $ / lună",
    intervalEn: "$20 / month",
    intervalDe: "20 $ / Monat",
    envPriceKey: "STRIPE_PRICE_USD",
    envLinkKey: "STRIPE_LINK_USD"
  }
};

async function checkSubRateLimit(req: Request, context: Context, bucket: string): Promise<boolean> {
  const ip =
    context.ip ||
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
  const secret = Netlify.env.get("TOKEN_SECRET") || "nybc-sub";
  const key = `${bucket}-${crypto.createHash("sha256").update(ip + secret).digest("hex").slice(0, 20)}`;
  const rlStore = getStore({ name: "sub-rate-limit", consistency: "strong" });
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const raw: any = await rlStore.get(key, { type: "json" }).catch(() => null);
  const recent: number[] = Array.isArray(raw?.hits) ? raw.hits.filter((ts: number) => now - ts < windowMs) : [];
  if (recent.length >= 5) return false;
  recent.push(now);
  await rlStore.setJSON(key, { hits: recent }).catch(() => {});
  return true;
}

function safeEqual(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr, "utf8");
  const b = Buffer.from(bStr, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function readFounderConfig(context: Context) {
  try {
    const isProd = !context.deploy?.context || context.deploy.context === "production";
    const storeName = isProd ? "pastor-notes-prod" : "pastor-notes-preview";
    const store = getStore({ name: storeName, consistency: "strong" });
    const cfg = await store.get("founder-config", { type: "json" }).catch(() => null);
    return cfg && typeof cfg === "object" ? cfg : {};
  } catch (_) {
    return {};
  }
}

export default async (req: Request, context: Context) => {
  const cfg: any = await readFounderConfig(context);
  const paymentLinks = {
    RON: Netlify.env.get("STRIPE_LINK_RON") || cfg?.paymentLinks?.ronUrl || "",
    EUR: Netlify.env.get("STRIPE_LINK_EUR") || cfg?.paymentLinks?.eurUrl || "",
    USD: Netlify.env.get("STRIPE_LINK_USD") || cfg?.paymentLinks?.usdUrl || ""
  };
  const stripeKey = Netlify.env.get("STRIPE_SECRET_KEY") || "";

  if (req.method === "GET") {
    return Response.json(
      {
        plans: {
          RON: { currency: "RON", amount: 20, label: "20 lei / lună", ready: Boolean(stripeKey || paymentLinks.RON) },
          EUR: { currency: "EUR", amount: 20, label: "20 € / lună", ready: Boolean(stripeKey || paymentLinks.EUR) },
          USD: { currency: "USD", amount: 20, label: "$20 / month", ready: Boolean(stripeKey || paymentLinks.USD) }
        },
        stripeApiReady: Boolean(stripeKey),
        paymentLinksConfigured: Boolean(paymentLinks.RON || paymentLinks.EUR || paymentLinks.USD)
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action : "checkout";

  /* ---------- ACTION 1: REDEEM SUPPORTER / SCHOLARSHIP CODE ---------- */
  if (action === "redeem_code") {
    if (!(await checkSubRateLimit(req, context, "redeem"))) {
      return Response.json({ error: "Prea multe încercări. Încearcă din nou peste 15 minute." }, { status: 429 });
    }
    const rawCode = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    if (rawCode.length < 8 || rawCode.length > 48) {
      return Response.json({ error: "Cod invalid sau expirat." }, { status: 401 });
    }
    const envCode = (Netlify.env.get("SUPPORTER_PASS_CODE") || "").trim().toUpperCase();
    const adminCodes: string[] = Array.isArray(cfg?.supporterCodes) ? cfg.supporterCodes : [];
    const allValid = [envCode, ...adminCodes].filter((c) => c && c.length >= 8);

    const matched = allValid.some((valid) => safeEqual(rawCode, valid.toUpperCase()));
    if (!matched) {
      return Response.json({ error: "Cod invalid sau expirat." }, { status: 401 });
    }

    return Response.json({
      ok: true,
      active: true,
      plan: "SUPPORTER_CODE",
      activatedAt: new Date().toISOString()
    });
  }

  /* ---------- ACTION 2: VERIFY STRIPE CHECKOUT SESSION ---------- */
  if (action === "verify_session") {
    if (!(await checkSubRateLimit(req, context, "verify"))) {
      return Response.json({ ok: false, active: false }, { status: 429 });
    }
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    if (!/^cs_[A-Za-z0-9_]{6,120}$/.test(sessionId) || !stripeKey) {
      return Response.json({ ok: false, active: false });
    }
    try {
      const res = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=subscription`,
        {
          headers: { Authorization: `Bearer ${stripeKey}` },
          signal: AbortSignal.timeout(15000)
        }
      );
      if (!res.ok) return Response.json({ ok: false, active: false });
      const data: any = await res.json();
      const paid = data?.payment_status === "paid" || data?.payment_status === "no_payment_required";
      const sub = data?.subscription && typeof data.subscription === "object" ? data.subscription : null;
      const subAlive = sub ? ["active", "trialing"].includes(sub.status) : data?.mode !== "subscription";
      return Response.json({
        ok: true,
        active: Boolean(paid && subAlive),
        status: sub?.status || data?.payment_status || "unknown",
        periodEnd: sub?.current_period_end ? sub.current_period_end * 1000 : null,
        currency: String(data?.currency || "").toUpperCase(),
        activatedAt: new Date().toISOString()
      });
    } catch (_) {
      return Response.json({ ok: false, active: false });
    }
  }

  /* ---------- ACTION 3: CREATE CHECKOUT (5 RON / 1 EUR / 1 USD) ---------- */
  const rawCurr = typeof body.currency === "string" ? body.currency.toUpperCase() : "RON";
  const currency: CurrencyCode = rawCurr === "EUR" || rawCurr === "USD" ? rawCurr : "RON";
  const plan = PLANS[currency];

  // Option A: Native Stripe Checkout Session if STRIPE_SECRET_KEY is set
  if (stripeKey) {
    try {
      const origin = new URL(req.url).origin;
      const params = new URLSearchParams();
      params.set("mode", "subscription");
      params.set("success_url", `${origin}/?subscribed=1&currency=${currency}&session_id={CHECKOUT_SESSION_ID}`);
      params.set("cancel_url", `${origin}/?canceled=1#supporter`);

      const envPriceId = Netlify.env.get(plan.envPriceKey);
      if (envPriceId) {
        params.set("line_items[0][price]", envPriceId);
        params.set("line_items[0][quantity]", "1");
      } else {
        params.set("line_items[0][price_data][currency]", currency.toLowerCase());
        params.set("line_items[0][price_data][unit_amount]", String(plan.minorUnits));
        params.set("line_items[0][price_data][recurring][interval]", "month");
        params.set(
          "line_items[0][price_data][product_data][name]",
          `Not Your Bible Chat Supporter (${plan.label})`
        );
        params.set(
          "line_items[0][price_data][product_data][description]",
          "Up to 100 AI Bible Chat messages/day, deeper context, Cloud Sync, daily reflections & study plans."
        );
        params.set("line_items[0][quantity]", "1");
      }

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      });

      const session: any = await stripeRes.json();
      if (!stripeRes.ok || !session?.url) {
        return Response.json(
          { error: session?.error?.message || "Stripe checkout creation failed." },
          { status: 502 }
        );
      }

      return Response.json({ ok: true, mode: "stripe_session", checkoutUrl: session.url, currency });
    } catch (err) {
      return Response.json({ error: `Stripe error: ${err}` }, { status: 500 });
    }
  }

  // Option B: Admin-configured or env Stripe Payment Link for 5 RON / 1 EUR / 1 USD
  const linkUrl = paymentLinks[currency];
  if (linkUrl) {
    return Response.json({ ok: true, mode: "payment_link", checkoutUrl: linkUrl, currency });
  }

  return Response.json({
    ok: false,
    setupNeeded: true,
    currency,
    planLabel: plan.label,
    message:
      "Linkul de plată Stripe pentru această valută nu a fost încă configurat. Fondatorul poate adăuga linkurile Stripe (5 lei / 1 € / 1 $) direct din tab-ul Admin Studio → Setări Plăți."
  });
};

export const config: Config = {
  path: "/api/subscribe",
  method: ["GET", "POST"]
};
