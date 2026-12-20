import crypto from "node:crypto";
import { env, json, readJson, wrap, HttpError, store, today, ipHash, bumpRateLimit } from "../../lib/common.mjs";

// Privacy-first, cookie-free anonymous daily aggregate counters (zero PII, zero third-party trackers).
// POST /api/metrics { event, client } -> increments daily aggregate counter for allowlisted funnel events.
// GET  /api/metrics?days=7 (requires x-admin-token === ADMIN_SECRET) -> returns daily funnel summary.

const ALLOWED_EVENTS = new Set([
  "app_open",
  "chat_sent",
  "paywall_view",
  "checkout_start",
  "premium_activated",
  "restore_ok",
  "crisis_shown",
  "sync_push",
]);
const ALLOWED_CLIENTS = new Set(["public", "www", "mobile"]);

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  return ba.length > 0 && ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function dayKeyOffset(daysAgo) {
  const d = new Date(Date.now() - daysAgo * 86400e3);
  return d.toISOString().slice(0, 10);
}

export default wrap(async (req, context) => {
  const s = store("metrics");

  if (req.method === "GET") {
    const secret = env("ADMIN_SECRET");
    const provided = req.headers.get("x-admin-token") || "";
    if (!secret || !safeEqual(provided, secret)) {
      throw new HttpError(401, "unauthorized");
    }
    const url = new URL(req.url);
    const days = Math.max(1, Math.min(30, Number(url.searchParams.get("days")) || 7));
    const series = [];
    const totals = {};
    for (let i = 0; i < days; i++) {
      const day = dayKeyOffset(i);
      const rec = (await s.get(`day/${day}`)) || {};
      series.push({ day, counts: rec });
      for (const [k, v] of Object.entries(rec)) {
        if (typeof v === "number") totals[k] = (totals[k] || 0) + v;
      }
    }
    return json({ ok: true, days, totals, series });
  }

  if (req.method !== "POST") throw new HttpError(405, "method");

  const d = today();
  if (!(await bumpRateLimit("mlim", `i/${ipHash(req, context)}/${d}`, 120))) {
    throw new HttpError(429, "too_many");
  }

  const body = await readJson(req, 4096);
  const event = String(body.event || "").trim();
  const client = ALLOWED_CLIENTS.has(body.client) ? body.client : "public";
  if (!ALLOWED_EVENTS.has(event)) {
    throw new HttpError(400, "bad_event");
  }

  const key = `day/${d}`;
  const cur = (await s.get(key)) || {};
  cur[event] = (cur[event] || 0) + 1;
  cur[`${client}:${event}`] = (cur[`${client}:${event}`] || 0) + 1;
  await s.setJSON(key, cur);

  return json({ ok: true });
});

export const config = { path: "/api/metrics", method: ["GET", "POST", "OPTIONS"] };
