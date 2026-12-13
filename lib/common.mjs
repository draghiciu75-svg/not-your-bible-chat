// Funcții comune: stocare, token de dispozitiv, limite zilnice, acces Premium.
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";

/* ---------- Configurare ---------- */
export const cfg = () => ({
  freeDaily: parseInt(process.env.FREE_DAILY || "5", 10),
  premiumDaily: parseInt(process.env.PREMIUM_DAILY || "100", 10),
  freeIpDaily: parseInt(process.env.FREE_IP_DAILY || "30", 10),
  siteUrl: (process.env.SITE_URL || "").replace(/\/$/, ""),
  model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
});

/* ---------- Stocare (Netlify Blobs, sau memorie în teste) ---------- */
const memData = new Map();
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
  if (process.env.NYBC_MEMORY === "1") return memStore(name);
  const s = getStore({ name, consistency: "strong" });
  return {
    get: (key) => s.get(key, { type: "json" }),
    setJSON: (key, value) => s.setJSON(key, value),
    delete: (key) => s.delete(key),
  };
}
export const resetMemoryStore = () => memData.clear();

/* ---------- Răspunsuri HTTP ---------- */
export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });

export async function readJson(req, maxBytes = 64 * 1024) {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "too_large");
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new HttpError(400, "bad_json");
  }
}

export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export const wrap = (fn) => async (req, context) => {
  try {
    return await fn(req, context);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.code }, e.status);
    console.error("Unhandled error:", e);
    return json({ error: "server_error" }, 500);
  }
};

/* ---------- Token de dispozitiv (HMAC, fără conturi) ---------- */
function secret() {
  const s = process.env.TOKEN_SECRET;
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
  const [id, sig] = token.split(".");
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

/* ---------- Date, IP ---------- */
export const today = () => new Date().toISOString().slice(0, 10);

export function ipHash(req) {
  const ip =
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
  return crypto.createHash("sha256").update(ip + secret()).digest("hex").slice(0, 24);
}

/* ---------- Premium ---------- */
// cus/{customerId} = { active, status, periodEnd(ms), restoreCode, subscriptionId }
// dev/{deviceId}   = { customerId }
export async function getPlan(deviceId) {
  const dev = await store("devices").get(deviceId);
  if (!dev?.customerId) return { premium: false };
  const cus = await store("customers").get(dev.customerId);
  if (!cus) return { premium: false };
  // Perioada de grație de 2 zile după periodEnd, ca să nu tăiem accesul la întârzieri de webhook.
  const alive = cus.active && (!cus.periodEnd || cus.periodEnd + 2 * 86400e3 > Date.now());
  return { premium: !!alive, customerId: dev.customerId, periodEnd: cus.periodEnd, status: cus.status };
}

export async function bindDevice(deviceId, customerId) {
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

/* ---------- Consum zilnic ---------- */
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

export async function addIpUsage(req, delta = 1) {
  const s = store("ipusage");
  const key = `${ipHash(req)}/${today()}`;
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

/* ---------- Stripe (REST, fără SDK) ---------- */
export async function stripe(path, params, method = "POST") {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpError(500, "stripe_not_configured");
  const body = params ? new URLSearchParams(params).toString() : undefined;
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      authorization: `Bearer ${key}`,
      ...(body ? { "content-type": "application/x-www-form-urlencoded" } : {}),
    },
    body: method === "GET" ? undefined : body,
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Stripe error:", data?.error?.message);
    throw new HttpError(502, "stripe_error");
  }
  return data;
}

export function verifyStripeSignature(rawBody, header, whsec, toleranceSec = 300) {
  if (!header || !whsec) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i), p.slice(i + 1)];
    })
  );
  const t = parseInt(parts.t, 10);
  if (!t || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = crypto.createHmac("sha256", whsec).update(`${t}.${rawBody}`).digest("hex");
  // Stripe poate trimite mai multe semnături v1
  return header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .some((p) => {
      const sig = p.slice(3);
      return (
        sig.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
      );
    });
}
