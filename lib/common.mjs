// Shared backend utilities: storage, signed device tokens, rate limits, Premium state, Stripe REST client.
import crypto from "node:crypto";

/* ---------- Environment helper (supports Netlify.env & process.env) ---------- */
export function env(key, fallback = "") {
  const val = globalThis.Netlify?.env?.get?.(key) ?? process.env[key];
  return val === undefined || val === "" ? fallback : val;
}

/* ---------- Configuration ---------- */
export const cfg = () => ({
  freeDaily: Math.max(1, parseInt(env("FREE_DAILY", "5"), 10) || 5),
  premiumDaily: Math.max(1, parseInt(env("PREMIUM_DAILY", "100"), 10) || 100),
  freeIpDaily: Math.max(1, parseInt(env("FREE_IP_DAILY", "30"), 10) || 30),
  freeMaxTokens: Math.max(256, parseInt(env("FREE_MAX_TOKENS", "650"), 10) || 650),
  premiumMaxTokens: Math.max(512, parseInt(env("PREMIUM_MAX_TOKENS", "1400"), 10) || 1400),
  siteUrl: env("SITE_URL", "").replace(/\/$/, ""),
  model: env("ANTHROPIC_MODEL", "claude-haiku-5-5"),
});

export function resolveSiteUrl(req) {
  const configured = cfg().siteUrl;
  if (configured) return configured;
  if (req?.url) {
    try {
      const u = new URL(req.url);
      if (u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1") {
        return u.origin;
      }
    } catch {}
  }
  throw new HttpError(500, "site_url_missing");
}

/* ---------- Storage (Netlify Blobs in prod, isolated prefix in previews, memory in tests) ---------- */
const memData = new Map();
let blobsModPromise = null;

async function getBlobsStore(name) {
  if (!blobsModPromise) blobsModPromise = import("@netlify/blobs");
  const { getStore } = await blobsModPromise;
  const ctx = env("CONTEXT", "");
  const scopedName = ctx && ctx !== "production" && ctx !== "dev" ? `${ctx}-${name}` : name;
  return getStore({ name: scopedName, consistency: "strong" });
}

function memStore(name) {
  const k = (key) => `${name}/${key}`;
  return {
    async get(key) {
      const v = memData.get(k(key));
      return v === undefined ? null : structuredClone(v);
    },
    async setJSON(key, value) {
      memData.set(k(key), structuredClone(value));
    },
    async delete(key) {
      memData.delete(k(key));
    },
  };
}

export function store(name) {
  if (env("NYBC_MEMORY") === "1") return memStore(name);
  return {
    async get(key) {
      const s = await getBlobsStore(name);
      return s.get(key, { type: "json" });
    },
    async setJSON(key, value) {
      const s = await getBlobsStore(name);
      return s.setJSON(key, value);
    },
    async delete(key) {
      const s = await getBlobsStore(name);
      return s.delete(key);
    },
  };
}
export const resetMemoryStore = () => memData.clear();

/* ---------- HTTP helpers (security headers set directly on Function responses) ---------- */
export const API_HEADERS = Object.freeze({
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
});

const CORS_STATIC_ORIGINS = new Set([
  "https://not-your-bible-chat.netlify.app",
  "https://draghiciu75-svg.github.io",
  "https://not-your-church-org.github.io",
  "capacitor://localhost",
  "ionic://localhost",
  "https://localhost",
  "http://localhost",
  "http://localhost:8124",
  "http://localhost:8888",
  "http://localhost:8899",
  "http://127.0.0.1:8124",
  "http://127.0.0.1:8899",
]);

export function corsHeadersFor(req) {
  const origin = req?.headers?.get?.("origin") || "";
  if (!origin) return {};
  const siteOrigin = (() => {
    try { return cfg().siteUrl ? new URL(cfg().siteUrl).origin : ""; } catch { return ""; }
  })();
  const allowed =
    CORS_STATIC_ORIGINS.has(origin) ||
    (siteOrigin && origin === siteOrigin);
  if (!allowed) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
    "access-control-allow-headers": "content-type, x-nybc-token",
    "access-control-expose-headers": "x-nybc-remaining, x-nybc-crisis",
    vary: "Origin",
  };
}

function attachCors(res, req) {
  const ch = corsHeadersFor(req);
  const entries = Object.entries(ch);
  if (!entries.length) return res;
  const headers = new Headers(res.headers);
  for (const [k, v] of entries) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...API_HEADERS,
      ...headers,
    },
  });

export async function readJson(req, maxBytes = 64 * 1024) {
  const text = await req.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) throw new HttpError(413, "too_large");
  try {
    const parsed = text ? JSON.parse(text) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new HttpError(400, "bad_json");
    }
    return parsed;
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "bad_json");
  }
}

export class HttpError extends Error {
  constructor(status, code, extra = null) {
    super(code);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

export const wrap = (fn) => async (req, context) => {
  if (req?.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...API_HEADERS, ...corsHeadersFor(req) } });
  }
  try {
    return attachCors(await fn(req, context), req);
  } catch (e) {
    if (e instanceof HttpError) {
      return attachCors(json({ error: e.code, ...(e.extra || {}) }, e.status), req);
    }
    console.error("Unhandled error:", e?.message || e);
    return attachCors(json({ error: "server_error" }, 500), req);
  }
};

/* ---------- Device Token (HMAC-SHA256, passwordless) ---------- */
function secret() {
  const s = env("TOKEN_SECRET");
  if (!s || s.length < 16) throw new Error("TOKEN_SECRET lipsește sau e prea scurt");
  return s;
}
const b64u = (buf) => Buffer.from(buf).toString("base64url");
const sign = (id) => b64u(crypto.createHmac("sha256", secret()).update(id).digest());

export function newToken() {
  const id = crypto.randomBytes(16).toString("hex");
  return { id, token: `${id}.${sign(id)}` };
}

export function parseToken(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [id, sig] = parts;
  if (!id || !sig || !/^[a-f0-9]{32}$/.test(id)) return null;
  const expected = sign(id);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return id;
}

export function deviceFrom(req) {
  return parseToken(req.headers.get("x-nybc-token"));
}

export function requireDevice(req) {
  const id = deviceFrom(req);
  if (!id) throw new HttpError(401, "bad_token");
  return id;
}

/* ---------- Date, IP & Rate Limits ---------- */
export const today = () => new Date().toISOString().slice(0, 10);

export function nextResetAtMs(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
}

export function ipHash(req, context) {
  const ip =
    context?.ip ||
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
  return crypto.createHash("sha256").update(ip + secret()).digest("hex").slice(0, 24);
}

export async function bumpRateLimit(storeName, key, max) {
  const s = store(storeName);
  const rec = (await s.get(key)) || { n: 0 };
  if (rec.n >= max) return false;
  rec.n += 1;
  await s.setJSON(key, rec);
  return true;
}

export const CLOUD_RETENTION_DAYS = 30;
export const CLOUD_RETENTION_MS = CLOUD_RETENTION_DAYS * 86400e3;

/* ---------- Premium State ---------- */
export async function getPlan(deviceId) {
  const dev = await store("devices").get(deviceId);
  if (!dev?.customerId) return { premium: false };
  const cus = await store("customers").get(dev.customerId);
  if (!cus) return { premium: false };
  // 2-day grace window after periodEnd to absorb Stripe webhook delays.
  const alive = cus.active && (!cus.periodEnd || cus.periodEnd + 2 * 86400e3 > Date.now());
  const retentionUntil = alive
    ? null
    : (cus.retentionUntil || ((cus.periodEnd || cus.updatedAt || Date.now()) + CLOUD_RETENTION_MS));
  return {
    premium: !!alive,
    customerId: dev.customerId,
    periodEnd: cus.periodEnd || null,
    status: cus.status || null,
    cancelAtPeriodEnd: !!cus.cancelAtPeriodEnd,
    retentionUntil,
  };
}

export const MAX_DEVICES_PER_SUB = 5;
export const DEVICE_STALE_MS = 30 * 86400e3;
export const RESTORE_CODE_TTL_MS = 90 * 86400e3;

export function computeRestoreExpiry(periodEndMs = 0, now = Date.now()) {
  // Always stays valid for at least 90 days OR through periodEnd + 30 days grace (for annual plans).
  return Math.max(now + RESTORE_CODE_TTL_MS, periodEndMs ? periodEndMs + 30 * 86400e3 : 0);
}

export async function bindDevice(deviceId, customerId, { enforceLimit = false } = {}) {
  const customers = store("customers");
  const cus = (await customers.get(customerId)) || {};
  const now = Date.now();
  const maxDev = Math.max(1, parseInt(env("MAX_DEVICES_PER_SUB", String(MAX_DEVICES_PER_SUB)), 10) || MAX_DEVICES_PER_SUB);

  // Normalize boundDevices entries to { id, lastSeen } and evict stale (>30d) browser slots automatically.
  const normalized = (Array.isArray(cus.boundDevices) ? cus.boundDevices : [])
    .map((entry) => (typeof entry === "string" ? { id: entry, lastSeen: now } : entry))
    .filter((e) => e && typeof e.id === "string" && now - (e.lastSeen || 0) < DEVICE_STALE_MS);

  const existing = normalized.find((e) => e.id === deviceId);
  if (existing) {
    existing.lastSeen = now;
  } else {
    if (enforceLimit && normalized.length >= maxDev) {
      throw new HttpError(403, "max_devices");
    }
    normalized.push({ id: deviceId, lastSeen: now });
  }
  cus.boundDevices = normalized.slice(-maxDev);
  await customers.setJSON(customerId, cus);
  await store("devices").setJSON(deviceId, { customerId });
}

export function hashEmail(email) {
  return crypto.createHash("sha256").update(String(email).trim().toLowerCase() + secret()).digest("hex");
}

export function newRestoreCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = () =>
    Array.from(crypto.randomBytes(4), (b) => alphabet[b % alphabet.length]).join("");
  return `NYBC-${part()}-${part()}-${part()}`;
}

export async function upsertCustomerSubscription({ customerId, sub, email, deviceId, eventCreated = null }) {
  const customers = store("customers");
  const existing = (await customers.get(customerId)) || {};
  const isStaleEvent =
    typeof eventCreated === "number" && existing.lastEventCreated && eventCreated < existing.lastEventCreated;

  // Even for stale/out-of-order events, ALWAYS persist email & device mappings so login never breaks.
  if (email) {
    await store("emails").setJSON(hashEmail(email), { customerId });
  }
  if (isStaleEvent) {
    if (deviceId && /^[a-f0-9]{32}$/.test(deviceId)) {
      await bindDevice(deviceId, customerId);
    }
    return existing;
  }

  const endSec = sub?.current_period_end || sub?.items?.data?.[0]?.current_period_end || 0;
  const now = Date.now();
  const restoreCode = existing.restoreCode || newRestoreCode();
  const periodEnd = endSec ? endSec * 1000 : existing.periodEnd || 0;
  const isActive = sub ? ["active", "trialing"].includes(sub.status) : !!existing.active;
  const retentionUntil = isActive
    ? null
    : (existing.retentionUntil || (Math.max(periodEnd || 0, now) + CLOUD_RETENTION_MS));
  const rec = {
    ...existing,
    active: isActive,
    status: sub?.status || existing.status || "active",
    periodEnd,
    cancelAtPeriodEnd: sub ? !!sub.cancel_at_period_end : !!existing.cancelAtPeriodEnd,
    retentionUntil,
    subscriptionId: sub?.id || existing.subscriptionId || null,
    restoreCode,
    lastEventCreated: typeof eventCreated === "number" ? eventCreated : existing.lastEventCreated || 0,
    updatedAt: now,
  };
  await customers.setJSON(customerId, rec);
  const existingCode = await store("codes").get(restoreCode);
  await store("codes").setJSON(restoreCode, {
    customerId,
    createdAt: existingCode?.createdAt || now,
    expiresAt: Math.max(existingCode?.expiresAt || 0, computeRestoreExpiry(periodEnd, now)),
  });
  if (deviceId && /^[a-f0-9]{32}$/.test(deviceId)) {
    await bindDevice(deviceId, customerId);
  }
  return rec;
}

/* ---------- Per-device Async Mutex (in-process serialization; reduces parallel race conditions within an instance) ---------- */
const deviceLocks = new Map();
export async function withDeviceLock(deviceId, fn) {
  const prev = deviceLocks.get(deviceId) || Promise.resolve();
  let release;
  const next = new Promise((r) => { release = r; });
  const chain = prev.then(() => next);
  deviceLocks.set(deviceId, chain);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (deviceLocks.get(deviceId) === chain) deviceLocks.delete(deviceId);
  }
}

/* ---------- Daily Usage ---------- */
export async function getUsage(deviceId) {
  const rec = await store("usage").get(`${deviceId}/${today()}`);
  return rec?.n || 0;
}

export async function addUsage(deviceId, delta = 1) {
  const s = store("usage");
  const key = `${deviceId}/${today()}`;
  const rec = (await s.get(key)) || { n: 0 };
  rec.n = Math.max(0, rec.n + delta);
  await s.setJSON(key, rec);
  return rec.n;
}

export async function addIpUsage(req, delta = 1, context) {
  const s = store("ipusage");
  const key = `${ipHash(req, context)}/${today()}`;
  const rec = (await s.get(key)) || { n: 0 };
  rec.n = Math.max(0, rec.n + delta);
  await s.setJSON(key, rec);
  return rec.n;
}

export async function quotaFor(deviceId) {
  const c = cfg();
  const plan = await getPlan(deviceId);
  const limit = plan.premium ? c.premiumDaily : c.freeDaily;
  const used = await getUsage(deviceId);
  return { plan, limit, used, remaining: Math.max(0, limit - used) };
}

/* ---------- Stripe REST Client (zero-dependency, timeout + safe JSON parsing) ---------- */
export async function stripe(path, params, method = "POST") {
  const key = env("STRIPE_SECRET_KEY");
  if (!key) throw new HttpError(500, "stripe_not_configured");
  const body = params ? new URLSearchParams(params).toString() : undefined;
  let res;
  try {
    res = await fetch(`https://api.stripe.com/v1/${path}`, {
      method,
      headers: {
        authorization: `Bearer ${key}`,
        ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {}),
      },
      body: method === "GET" ? undefined : body,
      signal: AbortSignal.timeout(15000),
    });
  } catch (e) {
    console.error("Stripe network error:", e?.message || e);
    throw new HttpError(502, "stripe_unreachable");
  }
  let data;
  try {
    data = await res.json();
  } catch {
    throw new HttpError(502, "stripe_error");
  }
  if (!res.ok) {
    console.error("Stripe error:", res.status, data?.error?.message || "unknown");
    throw new HttpError(502, "stripe_error");
  }
  return data;
}

export function verifyStripeSignature(rawBody, header, whsec, toleranceSec = 300) {
  if (!header || !whsec) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const i = p.indexOf("=");
      return i > 0 ? [p.slice(0, i).trim(), p.slice(i + 1).trim()] : ["", ""];
    })
  );
  const t = parseInt(parts.t, 10);
  if (!t || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = crypto.createHmac("sha256", whsec).update(`${t}.${rawBody}`).digest("hex");
  return header
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p.startsWith("v1="))
    .some((p) => {
      const sig = p.slice(3);
      return (
        sig.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
      );
    });
}
