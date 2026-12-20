import crypto from "node:crypto";
import { json, readJson, wrap, HttpError, requireDevice, getPlan, store } from "../../lib/common.mjs";

const MAX_SYNC_BYTES = 128 * 1024;

const VALID_NOTE_CATS = new Set(["journal", "prayer", "chat"]);

function isLegacyId(id) {
  return typeof id === "string" && (id.startsWith("m-leg-") || id.startsWith("legacy_"));
}

function stableObjId(rawId, prefix, fallbackSeed) {
  if (typeof rawId === "number" && Number.isFinite(rawId)) return rawId;
  if (typeof rawId === "string" && rawId.trim()) return rawId.trim().slice(0, 64);
  const h = crypto.createHash("sha256").update(String(fallbackSeed)).digest("hex").slice(0, 16);
  return `${prefix}-${h}`;
}

function normalizeMsgId(m, occurrence = 0) {
  if (typeof m.id === "string" && m.id.trim()) return m.id.trim().slice(0, 64);
  if (typeof m.id === "number" && Number.isFinite(m.id)) return `m-${m.id}`;
  // Deterministic legacy ID independent of Date.now() so repeated legacy syncs never create duplicates.
  const h = crypto
    .createHash("sha256")
    .update(`${m.role}|${String(m.content || "").trim()}|${occurrence}`)
    .digest("hex")
    .slice(0, 16);
  return `m-leg-${h}`;
}

function sanitizeSyncPayload(body) {
  const seenLegacy = new Map();
  const history = Array.isArray(body.history)
    ? body.history
        .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
        .slice(-40)
        .map((m, i) => {
          const hasExplicitTs = Number.isFinite(Number(m.ts)) && Number(m.ts) > 0;
          const ts = hasExplicitTs ? Number(m.ts) : i + 1;
          const legKey = `${m.role}|${m.content.trim()}`;
          const occ = seenLegacy.get(legKey) || 0;
          seenLegacy.set(legKey, occ + 1);
          return {
            id: normalizeMsgId(m, occ),
            ts,
            role: m.role,
            content: m.content.slice(0, 4000),
            ...(m.crisis ? { crisis: true } : {}),
            ...(m.offline ? { offline: true } : {}),
          };
        })
    : [];

  const clearedAt = Number.isFinite(Number(body.clearedAt)) && Number(body.clearedAt) > 0
    ? Number(body.clearedAt)
    : 0;

  const journal = Array.isArray(body.journal)
    ? body.journal
        .filter((n) => n && typeof n.text === "string" && n.text.trim())
        .slice(0, 200)
        .map((n) => {
          const ts = Number(n.ts) || Date.now();
          const updatedAt = Number.isFinite(Number(n.updatedAt)) && Number(n.updatedAt) > 0 ? Number(n.updatedAt) : ts;
          return {
            id: stableObjId(n.id, "n", `${ts}|${n.text.slice(0, 120)}`),
            ts,
            updatedAt,
            ...(typeof n.title === "string" && n.title.trim() ? { title: n.title.trim().slice(0, 120) } : {}),
            cat: VALID_NOTE_CATS.has(n.cat) ? n.cat : "journal",
            text: n.text.slice(0, 4000),
          };
        })
    : [];

  const customVerses = Array.isArray(body.customVerses)
    ? body.customVerses
        .filter((v) => v && typeof v.ref === "string" && v.ref.trim() && typeof v.text === "string" && v.text.trim())
        .slice(0, 150)
        .map((v) => {
          const ts = Number(v.ts) || Date.now();
          const updatedAt = Number.isFinite(Number(v.updatedAt)) && Number(v.updatedAt) > 0 ? Number(v.updatedAt) : ts;
          return {
            id: stableObjId(v.id, "v", `${v.ref}|${v.text.slice(0, 120)}`),
            ts,
            updatedAt,
            ref: v.ref.trim().slice(0, 80),
            text: v.text.trim().slice(0, 1000),
            ...(typeof v.note === "string" && v.note.trim() ? { note: v.note.trim().slice(0, 500) } : {}),
          };
        })
    : [];

  const customCharacters = Array.isArray(body.customCharacters)
    ? body.customCharacters
        .filter((c) => c && typeof c.name === "string" && c.name.trim())
        .slice(0, 100)
        .map((c) => {
          const ts = Number(c.ts) || Date.now();
          const updatedAt = Number.isFinite(Number(c.updatedAt)) && Number(c.updatedAt) > 0 ? Number(c.updatedAt) : ts;
          return {
            id: stableObjId(c.id, "c", `${c.name}|${c.role || ""}`),
            ts,
            updatedAt,
            name: c.name.trim().slice(0, 80),
            ...(typeof c.role === "string" && c.role.trim() ? { role: c.role.trim().slice(0, 120) } : {}),
            ...(typeof c.summary === "string" && c.summary.trim() ? { summary: c.summary.trim().slice(0, 800) } : {}),
            ...(typeof c.ref === "string" && c.ref.trim() ? { ref: c.ref.trim().slice(0, 120) } : {}),
          };
        })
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

  return { history, clearedAt, journal, customVerses, customCharacters, visits, readDays, planDone, updatedAt: Date.now() };
}

function mergeVersionedById(existingList, incomingList, limit) {
  const map = new Map();
  for (const item of existingList || []) {
    if (!item) continue;
    const key = String(item.id);
    map.set(key, item);
  }
  for (const item of incomingList || []) {
    if (!item) continue;
    const key = String(item.id);
    const prev = map.get(key);
    const prevRev = Number(prev?.updatedAt || prev?.ts || 0);
    const nextRev = Number(item.updatedAt || item.ts || 0);
    if (!prev || nextRev >= prevRev) {
      map.set(key, item);
    }
  }
  return [...map.values()].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, limit);
}

function mergeSyncData(existing, incoming) {
  if (!existing) {
    const clearedAt = incoming.clearedAt || 0;
    const filtered = clearedAt ? (incoming.history || []).filter((m) => (m.ts || 0) > clearedAt) : (incoming.history || []);
    return { ...incoming, history: filtered.slice(-40), clearedAt };
  }

  // Conflict-aware merge by stable id + updatedAt (newer edit wins across devices)
  const journal = mergeVersionedById(existing.journal, incoming.journal, 200);
  const customVerses = mergeVersionedById(existing.customVerses, incoming.customVerses, 150);
  const customCharacters = mergeVersionedById(existing.customCharacters, incoming.customCharacters, 100);

  // Union of visits, readDays, and planDone
  const visits = [...new Set([...(existing.visits || []), ...(incoming.visits || [])])].sort().slice(-120);
  const readDays = { ...(existing.readDays || {}), ...(incoming.readDays || {}) };
  const planDone = { ...(existing.planDone || {}) };
  for (const [k, arr] of Object.entries(incoming.planDone || {})) {
    planDone[k] = [...new Set([...(planDone[k] || []), ...arr])].sort((a, b) => a - b);
  }

  // Respect deliberate conversation clear tombstone across devices
  const clearedAt = Math.max(Number(existing.clearedAt) || 0, Number(incoming.clearedAt) || 0);

  // Merge chat history across devices by unique message id.
  // Two intentionally identical messages with distinct client-generated IDs are BOTH preserved!
  const msgMap = new Map();
  let seq = 0;
  for (const list of [existing.history || [], incoming.history || []]) {
    const seenLegacy = new Map();
    for (const raw of list) {
      if (!raw || (raw.role !== "user" && raw.role !== "assistant") || typeof raw.content !== "string") continue;
      const ts = Number.isFinite(Number(raw.ts)) && Number(raw.ts) > 0 ? Number(raw.ts) : 0;
      if (clearedAt && ts <= clearedAt) continue;
      const legKey = `${raw.role}|${raw.content.trim()}`;
      const occ = seenLegacy.get(legKey) || 0;
      seenLegacy.set(legKey, occ + 1);
      const id = normalizeMsgId(raw, occ);
      if (!msgMap.has(id)) {
        msgMap.set(id, { ...raw, id, ts, _seq: seq++ });
      }
    }
  }
  const mergedMsgs = [...msgMap.values()]
    .sort((a, b) => (a.ts - b.ts) || (a._seq - b._seq))
    .map(({ _seq, ...m }) => m);

  // Only deduplicate adjacent identical (role, content) when migrating a legacy message without a client ID.
  const history = [];
  for (const m of mergedMsgs) {
    const prev = history[history.length - 1];
    if (
      prev &&
      prev.role === m.role &&
      prev.content === m.content &&
      (isLegacyId(prev.id) || isLegacyId(m.id)) &&
      Math.abs((prev.ts || 0) - (m.ts || 0)) <= 2000
    ) {
      if (isLegacyId(prev.id) && !isLegacyId(m.id)) history[history.length - 1] = m;
      continue;
    }
    history.push(m);
  }

  return { history: history.slice(-40), clearedAt, journal, customVerses, customCharacters, visits, readDays, planDone, updatedAt: Date.now() };
}

// GET /api/sync    -> returns synced data for active OR former (within 30d retention) subscribers (GDPR access/export).
// POST /api/sync   -> merges & stores client state for active Premium customers (rejects stale in-flight writes after DELETE).
// DELETE /api/sync -> permanently deletes all synced cloud data for active OR former subscribers (GDPR erasure).
export default wrap(async (req) => {
  if (req.method !== "GET" && req.method !== "POST" && req.method !== "DELETE") {
    throw new HttpError(405, "method");
  }
  const deviceId = requireDevice(req);
  const plan = await getPlan(deviceId);

  if (req.method === "POST") {
    if (!plan.premium || !plan.customerId) {
      throw new HttpError(403, "premium_required");
    }
    const body = await readJson(req, MAX_SYNC_BYTES);
    const metaStore = store("sync_meta");
    const meta = await metaStore.get(plan.customerId);
    const startedAt = Number(body.clientSyncStartedAt) || 0;
    if (meta?.deletedAt && startedAt && startedAt < meta.deletedAt) {
      throw new HttpError(409, "deleted_in_flight");
    }

    const s = store("sync");
    const clean = sanitizeSyncPayload(body);
    const existing = await s.get(plan.customerId);
    const merged = body.replace
      ? { ...clean, clearedAt: Math.max(Number(existing?.clearedAt) || 0, Number(clean.clearedAt) || 0) }
      : mergeSyncData(existing, clean);
    await s.setJSON(plan.customerId, merged);
    return json({ ok: true, updatedAt: merged.updatedAt, data: merged });
  }

  // GET and DELETE are permitted for BOTH active Premium subscribers AND former subscribers linked to a customerId
  if (!plan.customerId) {
    throw new HttpError(403, "premium_required");
  }

  const s = store("sync");
  if (req.method === "DELETE") {
    await s.delete(plan.customerId);
    await store("sync_meta").setJSON(plan.customerId, { deletedAt: Date.now() });
    return json({ ok: true, deleted: true });
  }

  // GET: enforce 30-day post-cancellation retention auto-purge
  const data = (await s.get(plan.customerId)) || null;
  if (data && !plan.premium && plan.retentionUntil && Date.now() > plan.retentionUntil) {
    await s.delete(plan.customerId);
    return json({ ok: true, data: null, purged: true });
  }
  return json({ ok: true, data, retentionUntil: plan.retentionUntil || null });
});

export const config = { path: "/api/sync", method: ["GET", "POST", "DELETE", "OPTIONS"] };
