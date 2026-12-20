import crypto from "node:crypto";
import { json, readJson, wrap, HttpError, requireDevice, getPlan, store } from "../../lib/common.mjs";

const MAX_SYNC_BYTES = 128 * 1024;

const VALID_NOTE_CATS = new Set(["journal", "prayer", "chat"]);

function normalizeMsgId(m) {
  if (typeof m.id === "string" && m.id.trim()) return m.id.trim().slice(0, 64);
  if (typeof m.id === "number" && Number.isFinite(m.id)) return `m-${m.id}`;
  const h = crypto
    .createHash("sha256")
    .update(`${m.role}|${Number(m.ts) || 0}|${String(m.content || "").trim()}`)
    .digest("hex")
    .slice(0, 16);
  return `m-leg-${h}`;
}

function sanitizeSyncPayload(body) {
  const now = Date.now();
  const history = Array.isArray(body.history)
    ? body.history
        .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
        .slice(-40)
        .map((m, i) => {
          const ts = Number.isFinite(Number(m.ts)) && Number(m.ts) > 0 ? Number(m.ts) : now + i;
          return {
            id: normalizeMsgId({ ...m, ts }),
            ts,
            role: m.role,
            content: m.content.slice(0, 4000),
            ...(m.crisis ? { crisis: true } : {}),
            ...(m.offline ? { offline: true } : {}),
          };
        })
    : [];

  const journal = Array.isArray(body.journal)
    ? body.journal
        .filter((n) => n && typeof n.text === "string" && n.text.trim())
        .slice(0, 200)
        .map((n) => ({
          id: Number(n.id) || Date.now(),
          ts: Number(n.ts) || Date.now(),
          ...(typeof n.title === "string" && n.title.trim() ? { title: n.title.trim().slice(0, 120) } : {}),
          cat: VALID_NOTE_CATS.has(n.cat) ? n.cat : "journal",
          text: n.text.slice(0, 4000),
        }))
    : [];

  const customVerses = Array.isArray(body.customVerses)
    ? body.customVerses
        .filter((v) => v && typeof v.ref === "string" && v.ref.trim() && typeof v.text === "string" && v.text.trim())
        .slice(0, 150)
        .map((v) => ({
          id: Number(v.id) || Date.now(),
          ts: Number(v.ts) || Date.now(),
          ref: v.ref.trim().slice(0, 80),
          text: v.text.trim().slice(0, 1000),
          ...(typeof v.note === "string" && v.note.trim() ? { note: v.note.trim().slice(0, 500) } : {}),
        }))
    : [];

  const customCharacters = Array.isArray(body.customCharacters)
    ? body.customCharacters
        .filter((c) => c && typeof c.name === "string" && c.name.trim())
        .slice(0, 100)
        .map((c) => ({
          id: Number(c.id) || Date.now(),
          ts: Number(c.ts) || Date.now(),
          name: c.name.trim().slice(0, 80),
          ...(typeof c.role === "string" && c.role.trim() ? { role: c.role.trim().slice(0, 120) } : {}),
          ...(typeof c.summary === "string" && c.summary.trim() ? { summary: c.summary.trim().slice(0, 800) } : {}),
          ...(typeof c.ref === "string" && c.ref.trim() ? { ref: c.ref.trim().slice(0, 120) } : {}),
        }))
    : [];

  const visits = Array.isArray(body.visits)
    ? [...new Set(body.visits.filter((v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)))].slice(-120)
    : [];

  const readDays = {};
  if (body.readDays && typeof body.readDays === "object" && !Array.isArray(body.readDays)) {
    for (const [k, v] of Object.entries(body.readDays)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v) readDays[k] = true;
    }
  }

  const planDone = {};
  if (body.planDone && typeof body.planDone === "object" && !Array.isArray(body.planDone)) {
    for (const [k, arr] of Object.entries(body.planDone)) {
      if (/^[a-z0-9-]{1,40}$/i.test(k) && Array.isArray(arr)) {
        planDone[k] = [...new Set(arr.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x < 60))];
      }
    }
  }

  return { history, journal, customVerses, customCharacters, visits, readDays, planDone, updatedAt: Date.now() };
}

function mergeSyncData(existing, incoming) {
  if (!existing) return incoming;

  // Merge journal by id (keep newest/unique entries, capped at 200)
  const noteMap = new Map();
  for (const n of existing.journal || []) noteMap.set(String(n.id), n);
  for (const n of incoming.journal || []) noteMap.set(String(n.id), n);
  const journal = [...noteMap.values()].sort((a, b) => b.ts - a.ts).slice(0, 200);

  const verseMap = new Map();
  for (const v of existing.customVerses || []) verseMap.set(String(v.id), v);
  for (const v of incoming.customVerses || []) verseMap.set(String(v.id), v);
  const customVerses = [...verseMap.values()].sort((a, b) => b.ts - a.ts).slice(0, 150);

  const charMap = new Map();
  for (const c of existing.customCharacters || []) charMap.set(String(c.id), c);
  for (const c of incoming.customCharacters || []) charMap.set(String(c.id), c);
  const customCharacters = [...charMap.values()].sort((a, b) => b.ts - a.ts).slice(0, 100);

  // Union of visits, readDays, and planDone
  const visits = [...new Set([...(existing.visits || []), ...(incoming.visits || [])])].sort().slice(-120);
  const readDays = { ...(existing.readDays || {}), ...(incoming.readDays || {}) };
  const planDone = { ...(existing.planDone || {}) };
  for (const [k, arr] of Object.entries(incoming.planDone || {})) {
    planDone[k] = [...new Set([...(planDone[k] || []), ...arr])].sort((a, b) => a - b);
  }

  // Merge chat history across devices by unique message id (and deduplicate near-identical messages),
  // preserving chronological order via ts so neither device overwrites the other.
  const msgMap = new Map();
  let seq = 0;
  for (const list of [existing.history || [], incoming.history || []]) {
    for (const raw of list) {
      if (!raw || (raw.role !== "user" && raw.role !== "assistant") || typeof raw.content !== "string") continue;
      const ts = Number.isFinite(Number(raw.ts)) && Number(raw.ts) > 0 ? Number(raw.ts) : 0;
      const id = normalizeMsgId({ ...raw, ts });
      if (!msgMap.has(id)) {
        msgMap.set(id, { ...raw, id, ts, _seq: seq++ });
      }
    }
  }
  const mergedMsgs = [...msgMap.values()]
    .sort((a, b) => (a.ts - b.ts) || (a._seq - b._seq))
    .map(({ _seq, ...m }) => m);
  // Deduplicate identical (role, content) within 2s window in case legacy clients lacked shared IDs
  const history = [];
  for (const m of mergedMsgs) {
    const prev = history[history.length - 1];
    if (prev && prev.role === m.role && prev.content === m.content && Math.abs((prev.ts || 0) - (m.ts || 0)) <= 2000) {
      continue;
    }
    history.push(m);
  }

  return { history: history.slice(-40), journal, customVerses, customCharacters, visits, readDays, planDone, updatedAt: Date.now() };
}

// GET /api/sync  -> returns synced conversations, journal, plans & streak for Premium customers.
// POST /api/sync -> merges and stores client state for Premium customers (bound via customerId).
export default wrap(async (req) => {
  if (req.method !== "GET" && req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const plan = await getPlan(deviceId);
  if (!plan.premium || !plan.customerId) {
    throw new HttpError(403, "premium_required");
  }

  const s = store("sync");
  if (req.method === "GET") {
    const data = (await s.get(plan.customerId)) || null;
    return json({ ok: true, data });
  }

  const body = await readJson(req, MAX_SYNC_BYTES);
  const clean = sanitizeSyncPayload(body);
  const existing = await s.get(plan.customerId);
  const merged = body.replace ? clean : mergeSyncData(existing, clean);
  await s.setJSON(plan.customerId, merged);
  return json({ ok: true, updatedAt: merged.updatedAt, data: merged });
});

export const config = { path: "/api/sync", method: ["GET", "POST", "OPTIONS"] };
