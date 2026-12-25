/* "Not your bible chat" — mobile app (Capacitor / PWA). Vanilla JS, no build step. */
(() => {
"use strict";

const API = String(window.NYBC_API || "https://not-your-bible-chat.netlify.app").replace(/\/+$/, "");
const SITE = "https://not-your-church-org.github.io/not-your-bible-chat";
const FREE_DAILY = 5;
const VERSION = "2.0.0";
const KEY = "nybc_m2";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function isNative() {
  try {
    if (window.Capacitor) {
      if (typeof window.Capacitor.isNativePlatform === "function") return !!window.Capacitor.isNativePlatform();
      if (typeof window.Capacitor.getPlatform === "function") return window.Capacitor.getPlatform() !== "web";
    }
    if (new URLSearchParams(location.search).get("native") === "1") return true;
  } catch (_) {}
  return location.protocol === "capacitor:" || location.protocol === "ionic:" || (location.protocol === "https:" && location.hostname === "localhost");
}

/* ---------------- icons ---------------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.7 7L3 21l2-5.5A8 8 0 1 1 21 12z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  journal: '<path d="M4 5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.7l8.8-8.7a5.2 5.2 0 0 0 0-7.4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  key: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
};
const ic = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;

/* ---------------- state ---------------- */
const guessLang = () => { const l = (navigator.language || "en").slice(0, 2); return ["ro", "de"].includes(l) ? l : "en"; };
const defaults = { lang: null, tone: "classic", theme: "auto", topics: [], onboarded: false, visits: [], read: {}, notes: [], plans: {}, chat: [], supporter: false, token: null, lastSyncAt: null, cloudSyncPaused: false, chatClearedAt: 0, usage: { d: "", n: 0 } };
let S;
try { S = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (_) { S = { ...defaults }; }
if (!S.lang) S.lang = guessLang();
let syncPushTimer = null;
let syncState = { status: S.cloudSyncPaused ? "paused" : "idle", lastAt: S.lastSyncAt || null };
const makeMsgId = () => `m-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function isLegacyId(id) {
  return typeof id === "string" && (id.startsWith("m-leg-") || id.startsWith("legacy_"));
}

function mergeMobileChat(localList, remoteList, clearedAt = S.chatClearedAt || 0) {
  const map = new Map();
  let seq = 0;
  const legLocal = new Map();
  for (const m of localList || []) {
    if (!m || m.err || !m.text) continue;
    const ts = Number(m.ts) || (seq + 1);
    if (clearedAt && ts <= clearedAt) continue;
    const lk = `${m.role}|${String(m.text).trim()}`;
    const occ = legLocal.get(lk) || 0;
    legLocal.set(lk, occ + 1);
    const id = m.id ? String(m.id) : `legacy_${m.role}_${occ}_${String(m.text).slice(0, 60)}`;
    if (!map.has(id)) map.set(id, { ...m, id, ts, _seq: seq++ });
  }
  const legRemote = new Map();
  for (const rm of remoteList || []) {
    if (!rm || !rm.content) continue;
    const ts = Number(rm.ts) || (seq + 1);
    if (clearedAt && ts <= clearedAt) continue;
    const lk = `${rm.role}|${String(rm.content).trim()}`;
    const occ = legRemote.get(lk) || 0;
    legRemote.set(lk, occ + 1);
    const id = rm.id ? String(rm.id) : `legacy_${rm.role}_${occ}_${String(rm.content).slice(0, 60)}`;
    if (!map.has(id)) {
      map.set(id, { id, ts, role: rm.role, text: rm.content, ...(rm.crisis ? { crisis: true } : {}), _seq: seq++ });
    }
  }
  const sorted = [...map.values()].sort((a, b) => (a.ts - b.ts) || (a._seq - b._seq)).map(({ _seq, ...m }) => m);
  const out = [];
  for (const m of sorted) {
    const prev = out[out.length - 1];
    if (
      prev &&
      prev.role === m.role &&
      prev.text === m.text &&
      (isLegacyId(prev.id) || isLegacyId(m.id)) &&
      Math.abs((prev.ts || 0) - (m.ts || 0)) <= 2000
    ) {
      if (isLegacyId(prev.id) && !isLegacyId(m.id)) out[out.length - 1] = m;
      continue;
    }
    out.push(m);
  }
  return out.slice(-60);
}

function trackMetric(event) {
  try {
    fetch(`${API}/api/metrics`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, client: "mobile" }),
      keepalive: true,
    }).catch(() => {});
  } catch (_) {}
}

function applyRemoteSync(remote) {
  if (!remote || typeof remote !== "object") return;
  if (Array.isArray(remote.journal) && remote.journal.length) {
    const map = new Map();
    for (const n of S.notes) map.set(String(n.id), n);
    for (const n of remote.journal) map.set(String(n.id), { id: n.id, ts: n.ts, text: n.text });
    S.notes = [...map.values()].sort((a, b) => b.ts - a.ts).slice(0, 200);
  }
  if (Array.isArray(remote.visits)) S.visits = [...new Set([...S.visits, ...remote.visits])].sort().slice(-120);
  if (remote.readDays && typeof remote.readDays === "object") S.read = { ...S.read, ...remote.readDays };
  if (remote.planDone && typeof remote.planDone === "object") {
    for (const [k, arr] of Object.entries(remote.planDone)) {
      if (Array.isArray(arr)) S.plans[k] = [...new Set([...(S.plans[k] || []), ...arr])].sort((a, b) => a - b);
    }
  }
  if (Number(remote.clearedAt) > (S.chatClearedAt || 0)) {
    S.chatClearedAt = Number(remote.clearedAt);
  }
  if (Array.isArray(remote.history) || S.chatClearedAt) {
    S.chat = mergeMobileChat(S.chat, Array.isArray(remote.history) ? remote.history : [], S.chatClearedAt || 0);
  }
  if (remote.updatedAt) {
    syncState.lastAt = remote.updatedAt;
    S.lastSyncAt = remote.updatedAt;
  }
  localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) }));
  if ($("#tabbar")) renderAll();
}

function syncMsgCopy(reason) {
  const map = {
    ro: { ok: "✓ Sincronizat în cloud", offline: "Offline — conexiune indisponibilă", auth: "Reconectare Premium necesară", error: "Sincronizarea a eșuat — încearcă din nou", syncing: "Se sincronizează…", idle: "Nesincronizat încă", paused: "Cloud Sync oprit (doar local)" },
    de: { ok: "✓ In der Cloud synchronisiert", offline: "Offline — keine Verbindung", auth: "Bitte Premium erneut verbinden", error: "Synchronisierung fehlgeschlagen", syncing: "Synchronisiere…", idle: "Noch nicht synchronisiert", paused: "Cloud-Sync pausiert (nur lokal)" },
    en: { ok: "✓ Synced to cloud", offline: "Offline — connection unavailable", auth: "Reconnect Premium to sync", error: "Cloud sync failed — try again", syncing: "Syncing…", idle: "Not synced yet", paused: "Cloud Sync paused (local only)" },
  };
  return (map[S.lang] || map.en)[reason] || "";
}

let mobSyncEpoch = 0;

async function pullCloudSync() {
  if (S.cloudSyncPaused) { syncState.status = "paused"; return { ok: false, reason: "paused" }; }
  if (!S.supporter || !S.token) { syncState.status = "auth"; if ($("#tabbar") && cur === "me") renderMe(); return { ok: false, reason: "auth" }; }
  if (!navigator.onLine) { syncState.status = "offline"; if ($("#tabbar") && cur === "me") renderMe(); return { ok: false, reason: "offline" }; }
  const myEpoch = mobSyncEpoch;
  syncState.status = "syncing";
  if ($("#tabbar") && cur === "me") renderMe();
  try {
    const r = await fetch(`${API}/api/sync`, { headers: { "x-nybc-token": S.token } });
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    if (r.status === 401 || r.status === 403) {
      syncState.status = "auth";
      if ($("#tabbar") && cur === "me") renderMe();
      return { ok: false, reason: "auth" };
    }
    if (!r.ok) {
      syncState.status = "error";
      if ($("#tabbar") && cur === "me") renderMe();
      return { ok: false, reason: "error" };
    }
    const d = await r.json();
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    syncState.status = "ok";
    syncState.lastAt = d?.data?.updatedAt || Date.now();
    S.lastSyncAt = syncState.lastAt;
    if (d?.data) applyRemoteSync(d.data);
    else { localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) })); if ($("#tabbar") && cur === "me") renderMe(); }
    return { ok: true, reason: "ok" };
  } catch (_) {
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    syncState.status = navigator.onLine ? "error" : "offline";
    if ($("#tabbar") && cur === "me") renderMe();
    return { ok: false, reason: syncState.status };
  }
}

async function pushCloudSync(explicitResume = false) {
  if (!S.supporter || !S.token) { syncState.status = "auth"; return { ok: false, reason: "auth" }; }
  if (S.cloudSyncPaused) {
    if (!explicitResume) { syncState.status = "paused"; return { ok: false, reason: "paused" }; }
    S.cloudSyncPaused = false;
  }
  if (!navigator.onLine) { syncState.status = "offline"; if ($("#tabbar") && cur === "me") renderMe(); return { ok: false, reason: "offline" }; }
  const myEpoch = mobSyncEpoch;
  const startedAt = Date.now();
  syncState.status = "syncing";
  if ($("#tabbar") && cur === "me") renderMe();
  try {
    const payload = {
      history: S.chat.filter((m) => !m.err && m.text).slice(-40).map((m, i) => ({
        id: m.id || makeMsgId(),
        ts: Number(m.ts) || (Date.now() + i),
        role: m.role,
        content: m.text,
        ...(m.crisis ? { crisis: true } : {}),
      })),
      clearedAt: Number(S.chatClearedAt) || 0,
      journal: S.notes.slice(0, 200).map((n) => ({ id: String(n.id), ts: n.ts, updatedAt: n.updatedAt || n.ts, cat: "journal", text: n.text })),
      visits: S.visits.slice(-120),
      readDays: S.read,
      planDone: S.plans,
      clientSyncStartedAt: startedAt,
    };
    const r = await fetch(`${API}/api/sync`, { method: "POST", headers: await apiHeaders(), body: JSON.stringify(payload) });
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    if (r.status === 409) {
      S.cloudSyncPaused = true;
      syncState = { status: "paused", lastAt: null };
      if ($("#tabbar") && cur === "me") renderMe();
      return { ok: false, reason: "paused" };
    }
    if (r.status === 401 || r.status === 403) {
      syncState.status = "auth";
      if ($("#tabbar") && cur === "me") renderMe();
      return { ok: false, reason: "auth" };
    }
    if (!r.ok) {
      syncState.status = "error";
      if ($("#tabbar") && cur === "me") renderMe();
      return { ok: false, reason: "error" };
    }
    const d = await r.json().catch(() => ({}));
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    syncState.status = "ok";
    syncState.lastAt = d.updatedAt || Date.now();
    S.lastSyncAt = syncState.lastAt;
    if (d?.data) applyRemoteSync(d.data);
    else { localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) })); if ($("#tabbar") && cur === "me") renderMe(); }
    return { ok: true, reason: "ok" };
  } catch (_) {
    if (myEpoch !== mobSyncEpoch || S.cloudSyncPaused) return { ok: false, reason: "paused" };
    syncState.status = navigator.onLine ? "error" : "offline";
    if ($("#tabbar") && cur === "me") renderMe();
    return { ok: false, reason: syncState.status };
  }
}

function scheduleCloudSync() {
  if (!S.supporter || !S.token || S.cloudSyncPaused) return;
  clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(() => { pushCloudSync(false); }, 1600);
}

const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) })); } catch (_) {}
  scheduleCloudSync();
};
const t = () => window.T[S.lang] || window.T.en;
const L = (o) => (o && (o[S.lang] || o.en || o.ro)) || {};
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* ---------------- content ---------------- */
const C = {
  daily: [...(window.NYBC_DAILY || [])],
  qas: [...(window.NYBC_BUILTIN_QAS || [])],
  plans: [...(window.NYBC_BUILTIN_PLANS || [])],
  lenses: window.NYBC_LENSES || [],
  moods: window.NYBC_MOODS || [],
  verses: window.NYBC_VERSES || [],
  topics: window.NYBC_BUILTIN_TOPICS || [],
  trivia: window.NYBC_TRIVIA || [],
};
const P = {
  more: { ro: "Spune-mi mai multe despre", en: "Tell me more about", de: "Erzähl mir mehr über" },
  pray: { ro: "Scrie-mi o rugăciune scurtă și sinceră despre", en: "Write me a short, honest prayer about", de: "Schreibe mir ein kurzes, ehrliches Gebet über" },
  prayDefault: { ro: "Scrie-mi o rugăciune scurtă și sinceră pentru ziua de azi.", en: "Write me a short, honest prayer for today.", de: "Schreibe mir ein kurzes, ehrliches Gebet für heute." },
};
const WD = { ro: "LMMJVSD", en: "MTWTFSS", de: "MDMDFSS" };

function todaysDaily() {
  if (!C.daily.length) return null;
  const today = ymd();
  const exact = C.daily.find((d) => d.date === today);
  if (exact) return exact;
  const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  return C.daily[doy % C.daily.length];
}
function allVerses() {
  const a = C.verses.map((v) => ({ id: v.id, ...L(v) })).map((v) => ({ id: v.id, cat: v.cat, ref: v.ref, text: v.text, note: v.note }));
  const b = C.moods.map((m) => { const x = L(m); return { id: "m-" + m.id, cat: x.label, ref: x.ref, text: x.verse, note: x.note, prompt: x.prompt, em: m.emoji }; });
  return [...a, ...b];
}
async function loadCloud() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(`${SITE}/cloud-content.json?v=${Math.floor(Date.now() / 3.6e6)}`, { signal: ctl.signal });
    if (!r.ok) return;
    const d = await r.json();
    const ok = (x) => x && typeof x === "object" && (x.ro || x.en || x.de);
    const merge = (dst, src) => (Array.isArray(src) ? src.filter(ok).forEach((x) => { if (!dst.some((y) => y.id && y.id === x.id)) dst.unshift(x); }) : 0);
    merge(C.daily, d.daily); merge(C.qas, d.qas); merge(C.plans, d.plans);
    renderAll();
  } catch (_) {}
}

/* ---------------- helpers ---------------- */
const buzz = (n = 8) => { try { navigator.vibrate && navigator.vibrate(n); } catch (_) {} };
let toastTimer;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 1900); }
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); } catch (_) {
    const ta = document.createElement("textarea"); ta.value = txt; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (_) {} ta.remove();
  }
  toast(t().copied);
}
async function shareText(txt) {
  const full = `${txt}\n\n— Not your bible chat`;
  try { if (navigator.share) { await navigator.share({ text: full }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  copyText(full);
}
function speak(txt) {
  if (!("speechSynthesis" in window)) return toast("—");
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
  const u = new SpeechSynthesisUtterance(String(txt).replace(/[*_>#]/g, ""));
  u.lang = { ro: "ro-RO", en: "en-US", de: "de-DE" }[S.lang]; u.rate = 0.95;
  speechSynthesis.speak(u);
}
const fmt = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/(^|[^*])\*([^*\n]+?)\*/g, "$1<em>$2</em>")
  .replace(/https:\/\/findahelpline\.com\b[^\s<]*/g, '<a href="$&" target="_blank" rel="noopener noreferrer">findahelpline.com</a>')
  .replace(/^&gt; ?(.+)$/gm, '<span class="scripture">$1</span>')
  .replace(/\n*(<span class="scripture">.*?<\/span>)\n*/g, "$1");

/* streak */
function touchVisit() { const d = ymd(); if (!S.visits.includes(d)) S.visits.push(d); S.visits = S.visits.slice(-120); save(); }
function streakCount() {
  let n = 0; const d = new Date();
  if (!S.visits.includes(ymd(d))) d.setDate(d.getDate() - 1);
  while (S.visits.includes(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function weekDots() {
  const now = new Date(); const dow = (now.getDay() + 6) % 7; const mon = new Date(now); mon.setDate(now.getDate() - dow);
  return [...Array(7)].map((_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); const k = ymd(d); const done = S.visits.includes(k);
    return `<i class="${done ? "done" : ""} ${k === ymd() ? "today" : ""}">${done ? ic("check", "xs") : WD[S.lang][i]}</i>`; }).join("");
}

/* ---------------- theme ---------------- */
function applyTheme() {
  const dark = S.theme === "dark" || (S.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const m = $('meta[name="theme-color"]'); if (m) m.content = dark ? "#101a28" : "#f6f2e9";
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applyTheme);

/* ---------------- shell ---------------- */
let cur = "home";
const TABS = [["home", "home", "tabHome"], ["chat", "chat", "tabChat"], ["explore", "compass", "tabExplore"], ["journal", "journal", "tabJournal"], ["me", "user", "tabMe"]];
function mount() {
  $("#app").innerHTML = `
    <section class="screen on" data-s="home" id="s-home"></section>
    <section class="screen chat" data-s="chat" id="s-chat">
      <header class="chat-head">
        <img class="avatar" src="img/ziegler.jpg" alt="" width="44" height="44">
        <div class="who"><b id="chName"></b><span id="chStatus"></span></div>
        <button class="icon-btn" data-act="toneSheet" aria-label="Tone">${ic("sliders")}</button>
        <button class="icon-btn" data-act="newChat" aria-label="New chat">${ic("plus")}</button>
      </header>
      <div class="msgs" id="msgs"></div>
      <div class="composer">
        <div class="quota" id="quota"></div>
        <div class="cwrap"><textarea id="cin" rows="1" maxlength="2000" enterkeyhint="send" autocomplete="off"></textarea>
          <button class="send" id="send" data-act="send" aria-label="Send" disabled>${ic("send")}</button></div>
        <div class="disc" id="disc"></div>
      </div>
    </section>
    <section class="screen" data-s="explore" id="s-explore"></section>
    <section class="screen" data-s="journal" id="s-journal"></section>
    <section class="screen" data-s="me" id="s-me"></section>
    <nav class="tabbar" id="tabbar" role="tablist"></nav>`;
  const cin = $("#cin"), send = $("#send");
  cin.addEventListener("input", () => { cin.style.height = "auto"; cin.style.height = Math.min(cin.scrollHeight, 120) + "px"; send.disabled = !cin.value.trim(); });
  cin.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !/Android|iPhone|iPad/i.test(navigator.userAgent)) { e.preventDefault(); sendMsg(); } });
}
function paintTabs() {
  $("#tabbar").innerHTML = TABS.map(([k, i, l]) => `<button class="tab ${cur === k ? "on" : ""}" data-act="tab" data-t="${k}" role="tab" aria-label="${esc(t()[l])}">${ic(i)}<span>${esc(t()[l])}</span></button>`).join("");
}
function go(tab) {
  cur = tab; buzz(6);
  $$(".screen").forEach((s) => s.classList.toggle("on", s.dataset.s === tab));
  paintTabs();
  ({ home: renderHome, explore: renderExplore, journal: renderJournal, me: renderMe, chat: paintChat })[tab]?.();
  if (tab === "chat") { scrollChat(); }
  else $("#s-" + tab).scrollTop = 0;
}
function renderAll() { paintTabs(); renderHome(); renderExplore(); renderJournal(); renderMe(); paintChat(); }

/* ---------------- sheets ---------------- */
let sheetOpen = false;
function sheet(html, cls = "") {
  const s = $("#sheet");
  s.className = "sheet " + cls;
  s.innerHTML = `<div class="grab"></div><button class="sheet-close" data-act="closeSheet" aria-label="${esc(t().close)}">${ic("x", "sm")}</button>${html}`;
  s.scrollTop = 0;
  $("#scrim").classList.add("on"); s.classList.add("on");
  if (!sheetOpen) {
    sheetOpen = true;
    try { history.pushState({ nybcSheet: 1 }, ""); } catch (_) {}
  }
}
function closeSheet(fromPop = false) {
  $("#sheet").classList.remove("on"); $("#scrim").classList.remove("on");
  if (sheetOpen) {
    sheetOpen = false;
    if (!fromPop && history.state && history.state.nybcSheet) {
      try { history.back(); } catch (_) {}
    }
  }
}
let pendingConfirm = null;
function confirmSheet(title, body, confirmLabel, onConfirm) {
  pendingConfirm = onConfirm;
  sheet(`<h2>${esc(title)}</h2><p class="muted" style="margin:10px 0 18px;font-size:15px">${esc(body)}</p>
    <div class="stack"><button class="btn danger block" data-act="confirmYes">${esc(confirmLabel)}</button>
    <button class="btn ghost block" data-act="closeSheet">${esc(t().cancel)}</button></div>`);
}
(() => { // swipe down to dismiss
  let y0 = null, dy = 0; const s = () => $("#sheet");
  document.addEventListener("touchstart", (e) => { if (e.target.closest("#sheet") && s().scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  document.addEventListener("touchmove", (e) => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { s().style.transition = "none"; s().style.transform = `translateY(${dy}px)`; } }, { passive: true });
  document.addEventListener("touchend", () => { if (y0 == null) return; s().style.transition = ""; s().style.transform = ""; if (dy > 110) closeSheet(); y0 = null; });
})();
const sheetActions = (q, extra = "") => `<div class="stack" style="margin-top:16px">
  <button class="btn primary block" data-act="ask" data-q="${esc(q)}" data-close="1">${ic("chat", "sm")} ${esc(t().discuss)}</button>${extra}</div>`;

/* ---------------- HOME ---------------- */
function renderHome() {
  const X = t(); const d = todaysDaily(); const dl = L(d);
  const h = new Date().getHours(); const greet = h < 12 ? X.morning : h < 18 ? X.afternoon : X.evening;
  const dateStr = new Date().toLocaleDateString(S.lang === "ro" ? "ro-RO" : S.lang === "de" ? "de-DE" : "en-US", { weekday: "long", day: "numeric", month: "long" });
  const n = streakCount(); const read = !!S.read[ymd()];
  const lenses = [...C.lenses].sort((a, b) => (S.topics.includes(b.id) ? 1 : 0) - (S.topics.includes(a.id) ? 1 : 0));
  $("#s-home").innerHTML = `
    <div class="top"><div class="hello"><small>${esc(dateStr)}</small><h1>${esc(greet)}</h1></div>
      <button data-act="tab" data-t="me" aria-label="${esc(X.tabMe)}"><img class="avatar" src="img/ziegler.jpg" alt="" width="44" height="44"></button></div>
    ${d ? `<article class="hero">
      <div class="eyebrow">${esc(X.verseOfDay)}</div>
      <blockquote>${esc(dl.verse)}</blockquote><div class="ref">${esc((dl.ref || "").split("·")[0].trim())}</div>
      <div class="acts">
        <button class="main" data-act="ask" data-q="${esc(dl.prompt || dl.title)}">${ic("chat", "sm")} ${esc(X.discuss)}</button>
        <button data-act="speak" data-q="${esc(dl.verse + " " + (dl.ref || "").split("·")[0])}" aria-label="${esc(X.listen)}">${ic("volume", "sm")}</button>
        <button data-act="share" data-q="${esc(dl.verse + " — " + (dl.ref || "").split("·")[0].trim())}" aria-label="${esc(X.share)}">${ic("share", "sm")}</button>
      </div></article>` : ""}
    <div class="card streak" style="margin-top:14px">
      <div class="flame">🔥</div>
      <div style="flex:1;min-width:0"><h3>${esc(X.streakDays(Math.max(n, 1)))}</h3><div class="muted" style="font-size:12.5px;margin-bottom:6px">${esc(X.streak)}</div><div class="week">${weekDots()}</div></div>
    </div>
    <div class="h-sec"><h2>${esc(X.howFeel)}</h2></div>
    <div class="rail">${C.moods.map((m) => `<button class="mood" data-act="mood" data-id="${esc(m.id)}"><span class="em">${m.emoji}</span>${esc(L(m).label)}</button>`).join("")}</div>
    <div class="h-sec"><h2>${esc(X.quick)}</h2></div>
    <div class="grid2">
      <button class="tile t1" data-act="tab" data-t="chat"><span class="ti">${ic("chat")}</span><div><b>${esc(X.qAsk)}</b><span>${esc(X.qAskS)}</span></div></button>
      <button class="tile t2" data-act="prayer"><span class="ti">${ic("sparkle")}</span><div><b>${esc(X.qPray)}</b><span>${esc(X.qPrayS)}</span></div></button>
      <button class="tile t3" data-act="exploreSec" data-sec="verses"><span class="ti">${ic("search")}</span><div><b>${esc(X.qVerse)}</b><span>${esc(X.qVerseS)}</span></div></button>
      <button class="tile t4" data-act="exploreSec" data-sec="quiz"><span class="ti">${ic("help")}</span><div><b>${esc(X.qQuiz)}</b><span>${esc(X.qQuizS)}</span></div></button>
    </div>
    ${d ? `<div class="h-sec"><h2>${esc(X.reflection)}</h2></div>
    <button class="card" data-act="daily" style="text-align:left;width:100%">
      <h3 style="font-size:20px;margin-bottom:8px">${esc(dl.title)}</h3>
      <p class="muted clamp" style="font-size:14.5px;margin-bottom:12px">${esc(dl.body)}</p>
      <span class="pill ${read ? "" : "gold"}">${read ? ic("check", "xs") + " " + esc(X.todayDone) : esc(X.readMore) + " " + ic("right", "xs")}</span></button>` : ""}
    <div class="h-sec"><h2>${esc(X.topics)}</h2></div>
    <div class="rail">${lenses.map((l, i) => `<button class="lens" style="background:${window.GRADS[i % window.GRADS.length]}" data-act="lens" data-id="${esc(l.id)}">${esc(L(l).label)}</button>`).join("")}</div>
    <div class="h-sec"><h2>${esc(X.plans)}</h2><button data-act="exploreSec" data-sec="plans">${esc(X.seeAll)}</button></div>
    <div class="rail">${C.plans.map((p) => planCard(p)).join("")}</div>`;
}
const planProgress = (p) => { const n = (L(p).days || []).length || 1; const d = (S.plans[p.id] || []).length; return { d, n, pct: Math.round((d / n) * 100) }; };
function planCard(p) {
  const x = L(p); const pr = planProgress(p);
  return `<button class="pcard" data-act="plan" data-id="${esc(p.id)}"><span class="pill gold">${esc(t().days(pr.n))}</span><h3>${esc(x.title)}</h3><p>${esc(x.subtitle)}</p><div class="bar"><i style="width:${pr.pct}%"></i></div></button>`;
}

/* ---------------- CHAT ---------------- */
let busy = false;
let activeCtl = null;
const serverSt = { loaded: false, plan: "free", limit: FREE_DAILY, remaining: FREE_DAILY, periodEnd: null, resetAt: null, hasCloudData: false, cloudRetentionUntil: null };
let statusPromise = null;
const usageToday = () => (S.usage.d === ymd() ? S.usage.n : 0);
const remainingToday = () => (serverSt.loaded ? Math.max(0, serverSt.remaining) : Math.max(0, FREE_DAILY - usageToday()));
const canAsk = () => (serverSt.loaded ? serverSt.remaining > 0 : (S.supporter || usageToday() < FREE_DAILY));
const bump = () => { if (S.supporter) return; S.usage = { d: ymd(), n: usageToday() + 1 }; };

async function syncStatus(forceNew = false) {
  if (statusPromise && !forceNew) return statusPromise;
  statusPromise = (async () => {
    try {
      const headers = {};
      if (S.token && !forceNew) headers["x-nybc-token"] = S.token;
      const r = await fetch(`${API}/api/status`, { headers });
      if (!r.ok) return null;
      const d = await r.json();
      if (d.token) S.token = d.token;
      serverSt.loaded = true;
      serverSt.plan = d.plan || "free";
      serverSt.limit = Number.isFinite(d.limit) ? d.limit : FREE_DAILY;
      serverSt.remaining = Number.isFinite(d.remaining) ? d.remaining : FREE_DAILY;
      serverSt.periodEnd = d.periodEnd || null;
      serverSt.resetAt = d.resetAt || null;
      serverSt.hasCloudData = Boolean(d.hasCloudData);
      serverSt.cloudRetentionUntil = d.cloudRetentionUntil || null;
      S.supporter = serverSt.plan === "premium";
      save();
      if (S.supporter && !S.cloudSyncPaused) pullCloudSync();
      if ($("#tabbar")) { paintChat(); if (cur === "me") renderMe(); }
      return d;
    } catch (_) {
      return null;
    } finally {
      statusPromise = null;
    }
  })();
  return statusPromise;
}

async function apiHeaders() {
  if (!S.token) await syncStatus();
  const h = { "content-type": "application/json" };
  if (S.token) h["x-nybc-token"] = S.token;
  return h;
}

function crisisText() {
  return ({
    ro: "Îmi pare sincer rău că treci prin asta. Nu ești singur și meriți sprijin uman real chiar acum, nu un răspuns AI.\n\n• România și UE: 112 (urgențe) sau TelVerde Antisuicid 0800 801 200 (apel gratuit)\n• SUA și Canada: 988 (24/7)\n• Germania: TelefonSeelsorge 0800 111 0 111 (gratuit, 24/7)\n• Internațional: https://findahelpline.com\n\nTe rog sună una dintre aceste linii sau scrie unui om de încredere chiar acum.",
    de: "Es tut mir sehr leid, dass du so etwas Schweres durchmachst. Du bist nicht allein. Bitte wende dich jetzt an echte menschliche Hilfe, nicht an eine KI:\n\n• Deutschland: TelefonSeelsorge 0800 111 0 111 (kostenlos, 24/7)\n• EU / Notfall: 112\n• USA und Kanada: 988 (24/7)\n• Weltweit: https://findahelpline.com\n\nBitte ruf jetzt dort an oder kontaktiere jemanden, dem du vertraust.",
    en: "I'm deeply sorry you're carrying this right now. You are not alone, and you deserve real human care immediately, not an AI answer.\n\n• US & Canada: call or text 988 (24/7)\n• EU & Romania: 112 (emergency) or 0800 801 200\n• Germany: TelefonSeelsorge 0800 111 0 111 (24/7)\n• Worldwide: https://findahelpline.com\n\nPlease reach out to one of these lines or someone you trust right now.",
  })[S.lang];
}
const HARMLESS_IDIOMS = [
  /\b(ma omor|mor|murit|mori)\s+de\s+ras\b/g,
  /\b(omor|omoara)\s+timpul\b/g,
  /\b(dying|die|died)\s+(of\s+laughter|laughing)\b/g,
  /\b(kill|killing)\s+time\b/g,
  /\b(lache?\s+mich\s+tot|tot\s*lachen|zum\s+sterben\s+schon)\b/g,
];
const EXPLICIT_CRISIS = [
  /\b(kill myself|killing myself|end my life|ending my life|end it all|take my own life|hurt myself|harm myself|self[- ]?harm|cut myself|cutting myself)\b/,
  /\b(want to die|wanna die|want to disappear|wanna disappear|wish i (was|were) dead|wish i('?d| had| was| were) never been born|wish i was never born|better off dead|no reason to live|nothing( left)? to live for|not worth living|done with life|done living)\b/,
  /\bi\s+(don'?t|do not|no longer)\s+want\s+to\s+(live|be here|be alive|exist|wake up|go on)\b/,
  /\bi\s+can'?t\s+(take (this|it) anymore|do this anymore|live like this|keep going)\b/,
  /\bi\s+can'?t\s+go\s+on(?:\s+(?:anymore|like this|living))?(?=\s*[.!?,;:]|\s*$)/,
  /\b(i am|i'?m|i feel|feeling|having)\s+(suicidal|thoughts of suicide|suicidal thoughts)\b/,
  /\b(i'?m|i am|been)?\s*(thinking (of|about)|planning to|going to)\s+(commit(ting)? suicide|suicide|kill myself|end(ing)? my life)\b/,
  /\b(sa ma omor|ma omor|vreau sa mor|as vrea sa mor|sa ma sinucid|ma sinucid|mi-as lua viata|imi iau viata|sa-mi iau viata|imi pun capat( zilelor)?|sa ma ranesc|ma tai|automutil[a-z]*)\b/,
  /\b(vreau sa dispar|as vrea sa dispar|as vrea sa nu ma fi nascut|mai bine nu ma nasteam|m-am saturat de viata)\b/,
  /\b(nu mai vreau|nu vreau)\s+sa\s+(traiesc|fiu aici|exist|ma mai trezesc|continui)\b/,
  /\bnu mai pot\s+(rezista|merge mai departe|suporta viata|sa traiesc)\b/,
  /\bnu mai pot\s+continua(?:\s+(?:asa|sa traiesc))?(?=\s*[.!?,;:]|\s*$)/,
  /\b(nu mai are rost sa traiesc|mai bine (as fi mort|daca nu as mai fi|sa mor)|ganduri (de sinucidere|suicidare|suicidale)|vreau sa termin cu viata|vreau sa dispar de pe pamant)\b/,
  /\b(mich umbringen|bringe mich um|bring mich um|will sterben|mochte sterben|mir das leben nehmen|nehme mir das leben|mich selbst verletzen|selbstverletz[a-z]*|ritzen)\b/,
  /\b(ich\s+)?(will|mochte|kann)\s+nicht\s+mehr\s+(leben|hier sein|da sein|existieren|weiterleben|weiter)\b/,
  /\b(ich\s+)?(will\s+(einfach\s+)?verschwinden|wunschte\s*,?\s*ich\s+ware\s+nie\s+geboren|bin\s+des\s+lebens\s+mude)\b/,
  /\b(ich\s+)?(kann einfach nicht mehr|halte es nicht mehr aus|bin suizidal|suizidgedanken|denke an suizid|an selbstmord denken|keinen grund mehr zu leben|besser tot|lebensmude)\b/,
];
const SUICIDE_WORD = /\b(suicid[a-z]*|sinucid[a-z]*|suizid[a-z]*|selbstmord[a-z]*)\b/;
const FIRST_PERSON = /\b(i|i'm|im|i've|ive|me|myself|eu|ma|imi|mi-as|ich|mich|mir)\b/;
const THIRD_PERSON_SUBJECT = /\b(my friend|a friend|someone|he|she|they|judas|saul|samson|ahithophel|prieten[a-z]*|cineva|el|ea|mein freund|eine freundin|jemand)\b/;
function isCrisisLocal(txt) {
  let clean = String(txt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘`]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();
  if (!clean) return false;
  for (const idiom of HARMLESS_IDIOMS) clean = clean.replace(idiom, " ");
  clean = clean.replace(/\s+/g, " ").trim();
  if (!clean) return false;
  if (EXPLICIT_CRISIS.some((re) => re.test(clean))) return true;
  if (SUICIDE_WORD.test(clean)) {
    const words = clean.split(/[^a-z0-9']+/).filter(Boolean);
    if (words.length <= 2) return true;
    if (words.length <= 3 && /\b(help|ajutor|hilfe|now|acum|jetzt|please|te rog|bitte)\b/.test(clean)) return true;
    if (FIRST_PERSON.test(clean) && !THIRD_PERSON_SUBJECT.test(clean)) return true;
  }
  return false;
}
function crisisCallInfo() {
  if (S.lang === "en") return { href: "988", label: "988" };
  if (S.lang === "de") return { href: "08001110111", label: "0800 111 0 111" };
  return { href: "0800801200", label: "0800 801 200 · 112" };
}

function suggestions() {
  const picked = C.lenses.filter((l) => S.topics.includes(l.id));
  const pool = [...picked, ...C.lenses.filter((l) => !picked.includes(l))];
  return pool.flatMap((l) => L(l).prompts || []).slice(0, 4);
}
function msgHTML(m, i) {
  if (m.role === "user") return `<div class="m me"><div class="bub">${esc(m.text)}</div></div>`;
  const X = t();
  if (m.err) return `<div class="m bot"><div class="bub">${esc(m.text)}</div><div class="meta"><button data-act="retry" data-i="${i}">${ic("refresh", "xs")} ${esc(X.retry)}</button></div></div>`;
  const call = crisisCallInfo();
  return `<div class="m bot"><div class="bub">${fmt(m.text)}${m.crisis ? `<a class="btn gold sm block" style="margin-top:12px" href="tel:${call.href}">${ic("phone", "sm")} ${esc(X.crisisCall)} (${call.label})</a>` : ""}</div>
    <div class="meta"><button data-act="copyMsg" data-i="${i}" aria-label="${esc(X.copy)}">${ic("copy", "xs")}</button><button data-act="speakMsg" data-i="${i}" aria-label="${esc(X.listen)}">${ic("volume", "xs")}</button><button data-act="shareMsg" data-i="${i}" aria-label="${esc(X.share)}">${ic("share", "xs")}</button><button data-act="saveMsg" data-i="${i}">${ic("journal", "xs")} ${esc(X.saveNote)}</button></div></div>`;
}
function paintChat() {
  const X = t();
  $("#chName").textContent = X.chatName; $("#chStatus").textContent = X.chatStatus;
  $("#cin").placeholder = X.chatPlaceholder; $("#disc").textContent = X.disclaimer;
  const sendBtn = $("#send");
  if (sendBtn) {
    sendBtn.classList.toggle("stop", busy);
    sendBtn.innerHTML = busy ? ic("x") : ic("send");
    sendBtn.disabled = !busy && !$("#cin")?.value.trim();
  }
  const q = $("#quota");
  q.innerHTML = !S.supporter ? `<button class="pill gold" data-act="support">${ic("star", "xs")} ${esc(X.left(remainingToday()))}</button>` : "";
  const box = $("#msgs");
  if (!S.chat.length && !busy) {
    box.innerHTML = `<div class="chat-empty"><img class="avatar" src="img/ziegler.jpg" alt="" width="84" height="84"><h2>${esc(X.chatEmptyT)}</h2><p>${esc(X.chatEmptyP)}</p>
      <div class="suggest">${suggestions().map((s) => `<button data-act="ask" data-q="${esc(s)}">${ic("sparkle", "sm")}<span>${esc(s)}</span></button>`).join("")}</div></div>`;
    return;
  }
  box.innerHTML = S.chat.map(msgHTML).join("") + (busy ? `<div class="m bot typing"><div class="bub"><i></i><i></i><i></i></div></div>` : "");
}
const scrollChat = () => requestAnimationFrame(() => { const b = $("#msgs"); b.scrollTo({ top: b.scrollHeight, behavior: "smooth" }); });
function sendMsg() {
  if (busy) { activeCtl?.abort(); return; }
  const el = $("#cin"); const v = el.value; if (!v.trim()) return; el.value = ""; el.style.height = "auto"; $("#send").disabled = true; ask(v);
}
async function ask(text) {
  text = String(text || "").trim().slice(0, 2000);
  if (!text || busy) return;
  if (cur !== "chat") go("chat");
  if (!canAsk()) { openSupport(true); return; }
  S.chat.push({ id: makeMsgId(), ts: Date.now(), role: "user", text });
  if (isCrisisLocal(text)) { S.chat.push({ id: makeMsgId(), ts: Date.now(), role: "assistant", text: crisisText(), crisis: true }); trackMetric("crisis_shown"); save(); paintChat(); scrollChat(); return; }
  trackMetric("chat_sent");
  busy = true; save(); paintChat(); scrollChat();
  const ctl = new AbortController();
  activeCtl = ctl;
  const to = setTimeout(() => ctl.abort(), 45000);
  try {
    const messages = S.chat.slice(-12).filter((m) => !m.crisis && !m.err).map((m) => ({ role: m.role, content: m.text }));
    const payload = JSON.stringify({ messages, lang: S.lang, tone: S.tone === "counseling" ? "gentle" : "playful" });
    let r = await fetch(`${API}/api/chat`, { method: "POST", headers: await apiHeaders(), body: payload, signal: ctl.signal });
    if (r.status === 401) {
      S.token = null;
      await syncStatus(true);
      r = await fetch(`${API}/api/chat`, { method: "POST", headers: await apiHeaders(), body: payload, signal: ctl.signal });
    }
    if (r.status === 429) {
      if (S.chat[S.chat.length - 1]?.role === "user") S.chat.pop();
      serverSt.loaded = true; serverSt.remaining = 0;
      openSupport(true);
      syncStatus();
      return;
    }
    if (!r.ok) {
      const errData = await r.json().catch(() => ({}));
      throw new Error(errData.error || "http " + r.status);
    }
    const remHdr = r.headers.get("x-nybc-remaining");
    if (remHdr != null && remHdr !== "" && Number.isFinite(Number(remHdr))) {
      serverSt.loaded = true;
      serverSt.remaining = Number(remHdr);
    }
    const isCrisisResp = r.headers.get("x-nybc-crisis") === "1";
    const botMsg = { id: makeMsgId(), ts: Date.now(), role: "assistant", text: "", ...(isCrisisResp ? { crisis: true } : {}) };
    if (r.body && typeof r.body.getReader === "function") {
      const reader = r.body.getReader();
      const dec = new TextDecoder();
      let inserted = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = dec.decode(value, { stream: true });
        if (!chunk) continue;
        botMsg.text += chunk;
        if (!inserted) {
          inserted = true;
          S.chat.push(botMsg);
          const box = $("#msgs");
          if (box) {
            box.querySelector(".typing")?.remove();
            box.insertAdjacentHTML("beforeend", msgHTML(botMsg, S.chat.length - 1));
          }
        } else {
          const lastBub = $("#msgs .m.bot:last-child .bub");
          if (lastBub) lastBub.innerHTML = fmt(botMsg.text);
        }
        scrollChat();
      }
      const tail = dec.decode();
      if (tail) botMsg.text += tail;
      if (!inserted && botMsg.text.trim()) S.chat.push(botMsg);
    } else {
      botMsg.text = await r.text();
      if (botMsg.text.trim()) S.chat.push(botMsg);
    }
    if (!botMsg.text.trim()) {
      if (S.chat[S.chat.length - 1] === botMsg) S.chat.pop();
      throw new Error("empty_reply");
    }
    if (!isCrisisResp && !serverSt.loaded) bump();
  } catch (e) {
    if (e && e.name === "AbortError") {
      if (S.chat[S.chat.length - 1]?.role === "user") S.chat.pop();
    } else {
      S.chat.push({ role: "assistant", err: true, text: t().err, retry: text });
    }
  } finally {
    clearTimeout(to);
    activeCtl = null;
    busy = false; save(); paintChat(); scrollChat();
  }
}

/* ---------------- EXPLORE ---------------- */
let ex = { sec: "verses", q: "", cat: "all", quiz: null };
const SECS = [["verses", "secVerses"], ["topics", "secTopics"], ["plans", "secPlans"], ["quiz", "secQuiz"], ["qa", "secQA"]];
function renderExplore() {
  const X = t();
  $("#s-explore").innerHTML = `<div class="top"><div class="hello"><h1>${esc(X.exTitle)}</h1></div></div>
    <div class="rail" style="margin-bottom:14px">${SECS.map(([k, l]) => `<button class="chip ${ex.sec === k ? "on" : ""}" data-act="exploreSec" data-sec="${k}">${esc(X[l])}</button>`).join("")}</div>
    <div id="exbody"></div>`;
  paintEx();
}
function paintEx() {
  const X = t(); const b = $("#exbody"); if (!b) return;
  if (ex.sec === "verses") {
    const all = allVerses(); const cats = [...new Set(all.map((v) => v.cat))]; const q = ex.q.trim().toLowerCase();
    const list = all.filter((v) => (ex.cat === "all" || v.cat === ex.cat) && (!q || [v.text, v.ref, v.cat, v.note].join(" ").toLowerCase().includes(q)));
    b.innerHTML = `<div class="cwrap" style="align-items:center;padding:4px 16px;margin-bottom:12px;box-shadow:var(--shadow-sm)">${ic("search", "sm")}<input id="exq" class="field" style="border:0;background:transparent;padding:10px 4px;box-shadow:none" placeholder="${esc(X.search)}" value="${esc(ex.q)}" enterkeyhint="search"></div>
      <div class="rail" style="margin-bottom:12px"><button class="chip ${ex.cat === "all" ? "on" : ""}" data-act="cat" data-c="all">${esc(X.all)}</button>${cats.map((c) => `<button class="chip ${ex.cat === c ? "on" : ""}" data-act="cat" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
      <div class="stack">${list.map((v) => `<button class="card" style="text-align:left" data-act="verse" data-id="${esc(v.id)}"><span class="pill">${v.em ? v.em + " " : ""}${esc(v.cat)}</span><p class="serif" style="font-size:18px;line-height:1.4;margin:10px 0 6px">${esc(v.text)}</p><b style="font-size:13px;color:var(--brand3)">${esc(v.ref)}</b></button>`).join("") || `<div class="empty"><div class="big">🔎</div>${esc(X.noResults)}</div>`}</div>`;
    const inp = $("#exq"); inp.addEventListener("input", () => { ex.q = inp.value; paintExList(); });
  } else if (ex.sec === "topics") {
    b.innerHTML = `<div class="grid2" style="margin-bottom:18px">${C.lenses.map((l, i) => `<button class="lens" style="width:auto;height:96px;background:${window.GRADS[i % window.GRADS.length]}" data-act="lens" data-id="${esc(l.id)}">${esc(L(l).label)}</button>`).join("")}</div>
      <div class="stack">${C.topics.map((tp) => { const x = L(tp); return `<button class="row" data-act="topic" data-id="${esc(tp.id)}"><span class="ic">${ic("journal")}</span><span class="tx"><b>${esc(x.title)}</b><span>${esc(x.ref)}</span></span><span class="chev">${ic("right", "sm")}</span></button>`; }).join("")}</div>`;
  } else if (ex.sec === "plans") {
    b.innerHTML = `<div class="stack">${C.plans.map((p) => { const x = L(p); const pr = planProgress(p); return `<button class="card" style="text-align:left" data-act="plan" data-id="${esc(p.id)}"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><span class="pill gold">${esc(t().days(pr.n))}</span><span class="muted" style="font-size:12.5px;font-weight:700">${pr.d}/${pr.n}</span></div><h3 style="font-size:19px;margin-bottom:6px">${esc(x.title)}</h3><p class="muted" style="font-size:14px;margin-bottom:12px">${esc(x.subtitle)}</p><div class="bar"><i style="width:${pr.pct}%"></i></div></button>`; }).join("")}</div>`;
  } else if (ex.sec === "quiz") paintQuiz();
  else if (ex.sec === "qa") {
    b.innerHTML = `<div class="stack">${C.qas.map((q) => { const x = L(q); return `<button class="row" data-act="qa" data-id="${esc(q.id)}"><span class="ic">${ic("help")}</span><span class="tx"><b style="white-space:normal">${esc(x.question)}</b><span>${esc(X.asked(q.askedCount || 0))}</span></span><span class="chev">${ic("right", "sm")}</span></button>`; }).join("")}</div>`;
  }
}
function paintExList() { // search typing: update only the list, keep input focus
  const X = t(); const all = allVerses(); const q = ex.q.trim().toLowerCase();
  const list = all.filter((v) => (ex.cat === "all" || v.cat === ex.cat) && (!q || [v.text, v.ref, v.cat, v.note].join(" ").toLowerCase().includes(q)));
  $("#exbody .stack").innerHTML = list.map((v) => `<button class="card" style="text-align:left" data-act="verse" data-id="${esc(v.id)}"><span class="pill">${v.em ? v.em + " " : ""}${esc(v.cat)}</span><p class="serif" style="font-size:18px;line-height:1.4;margin:10px 0 6px">${esc(v.text)}</p><b style="font-size:13px;color:var(--brand3)">${esc(v.ref)}</b></button>`).join("") || `<div class="empty"><div class="big">🔎</div>${esc(X.noResults)}</div>`;
}
function paintQuiz() {
  const X = t(); const b = $("#exbody"); const Q = ex.quiz;
  if (!Q) { b.innerHTML = `<div class="card" style="text-align:center;padding:30px 20px"><div style="font-size:54px;margin-bottom:10px">🧠</div><h2 style="font-size:24px;margin-bottom:6px">${esc(X.secQuiz)}</h2><p class="muted" style="margin-bottom:20px">${esc(X.quizSub)}</p><button class="btn primary block" data-act="quizStart">${esc(X.quizStart)}</button></div>`; return; }
  if (Q.done) {
    const pct = Q.score / Q.order.length;
    b.innerHTML = `<div class="card score"><div class="n">${Q.score}<small style="font-size:30px;color:var(--muted)">/${Q.order.length}</small></div><h2 style="margin:10px 0 4px">${esc(pct >= 0.99 ? X.scoreGreat : pct >= 0.5 ? X.scoreOk : X.scoreTry)}</h2><p class="muted" style="margin-bottom:22px">${esc(X.scoreOf(Q.score, Q.order.length))}</p><button class="btn primary block" data-act="quizStart">${esc(X.again)}</button></div>`; return;
  }
  const item = L(C.trivia[Q.order[Q.i]]);
  b.innerHTML = `<div class="qprog">${Q.order.map((_, k) => `<i class="${k < Q.i ? (Q.res[k] ? "c" : "d") : k === Q.i ? "d" : ""}"></i>`).join("")}</div>
    <div class="qq">${esc(item.q)}</div>
    ${item.opts.map((o, k) => { let cls = ""; if (Q.ans != null) cls = k === item.correct ? "ok" : k === Q.ans ? "bad" : ""; return `<button class="opt ${cls}" ${Q.ans != null ? "disabled" : ""} data-act="quizAns" data-k="${k}"><span class="dot">${Q.ans != null && k === item.correct ? ic("check", "xs") : String.fromCharCode(65 + k)}</span>${esc(o)}</button>`; }).join("")}
    ${Q.ans != null ? `<div class="expl">${esc(item.explain)}</div><button class="btn primary block" data-act="quizNext">${esc(Q.i + 1 >= Q.order.length ? X.finish : X.next)}</button>` : ""}`;
}

/* ---------------- JOURNAL ---------------- */
function renderJournal() {
  const X = t(); const fmtD = (ts) => new Date(ts).toLocaleDateString(S.lang === "ro" ? "ro-RO" : S.lang === "de" ? "de-DE" : "en-US", { day: "numeric", month: "short", year: "numeric" });
  const notes = [...S.notes].sort((a, b) => b.ts - a.ts);
  const subTxt = (S.supporter && !S.cloudSyncPaused)
    ? (S.lang === "ro" ? "Privat · Sincronizat Cloud (Premium)" : S.lang === "de" ? "Privat · Cloud-Sync (Premium)" : "Private · Cloud Synced (Premium)")
    : X.jSub;
  $("#s-journal").innerHTML = `<div class="top"><div class="hello"><small>${esc(subTxt)}</small><h1>${esc(X.jTitle)}</h1></div>${notes.length ? `<button class="j-export" data-act="exportJournal">${esc(X.jExport)}</button>` : ""}</div>
    ${notes.length ? `<div class="stack">${notes.map((n) => `<button class="note-card" data-act="note" data-id="${n.id}"><div class="d"><span>${esc(fmtD(n.ts))}</span>${ic("pencil", "xs")}</div><p>${esc(n.text)}</p></button>`).join("")}</div>`
      : `<div class="empty"><div class="big">📖</div><h3 style="margin-bottom:6px;color:var(--ink)">${esc(X.jEmptyT)}</h3>${esc(X.jEmptyP)}</div>`}
    <button class="fab" data-act="newNote" aria-label="${esc(X.jNew)}">${ic("plus", "lg")}</button>`;
}
function noteSheet(id, preset = "") {
  const X = t(); const n = S.notes.find((x) => x.id == id);
  sheet(`<h2>${esc(n ? X.jEdit : X.jNew)}</h2><div class="sub"></div>
    <textarea id="noteTx" class="field" placeholder="${esc(X.jPh)}">${esc(n ? n.text : preset)}</textarea>
    <div class="stack" style="margin-top:14px"><button class="btn primary block" data-act="noteSave" data-id="${n ? n.id : ""}">${esc(X.jSave)}</button>${n ? `<button class="btn ghost block" style="color:var(--coral)" data-act="noteDel" data-id="${n.id}">${ic("trash", "sm")} ${esc(X.jDelete)}</button>` : ""}</div>`);
  if (!n) setTimeout(() => $("#noteTx")?.focus(), 380);
}

/* ---------------- ME ---------------- */
const LANGS = [["ro", "Română", "🇷🇴"], ["en", "English", "🇬🇧"], ["de", "Deutsch", "🇩🇪"]];
const toneName = (k) => t()[{ counseling: "toneCounseling", classic: "toneClassic", standup: "toneStandup" }[k]];
function renderMe() {
  const X = t(); const prem = S.supporter;
  const loc = S.lang === "ro" ? "ro-RO" : S.lang === "de" ? "de-DE" : "en-US";
  const until = serverSt.periodEnd ? new Date(serverSt.periodEnd).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" }) : "";
  const portalLabel = S.lang === "ro" ? "Gestionează abonamentul" : S.lang === "de" ? "Abo verwalten" : "Manage subscription";
  const lastSyncStr = syncState.lastAt
    ? new Date(syncState.lastAt).toLocaleString(loc, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";
  const syncStatusText = S.cloudSyncPaused
    ? syncMsgCopy("paused")
    : syncState.status === "syncing"
      ? syncMsgCopy("syncing")
      : syncState.status === "offline"
        ? syncMsgCopy("offline")
        : syncState.status === "auth"
          ? syncMsgCopy("auth")
          : syncState.status === "error"
            ? syncMsgCopy("error")
            : lastSyncStr
              ? `${S.lang === "ro" ? "Ultima sincronizare" : S.lang === "de" ? "Letzte Sync" : "Last synced"}: ${lastSyncStr}`
              : syncMsgCopy("idle");
  const syncBtnLbl = syncState.status === "syncing"
    ? syncMsgCopy("syncing")
    : (S.cloudSyncPaused ? (S.lang === "ro" ? "Reactivează Sync" : S.lang === "de" ? "Sync aktivieren" : "Re-enable Sync") : "Sync");
  const premCard = `<div class="paywall" style="margin-bottom:20px">
    <div class="eyebrow" style="color:var(--gold2)">${esc(X.premium)} · ${esc(X.active)}</div>
    <h3>${esc(X.active)}</h3>
    <div style="display:grid;gap:4px;opacity:.88;font-size:13px;margin:8px 0 14px">
      ${until ? `<div>📅 ${esc(S.lang === "ro" ? "Perioadă până la" : S.lang === "de" ? "Laufzeit bis" : "Billing period until")}: <b>${esc(until)}</b></div>` : ""}
      ${serverSt.loaded ? `<div>💬 ${esc(S.lang === "ro" ? "Mesaje azi" : S.lang === "de" ? "Nachrichten heute" : "Messages today")}: <b>${serverSt.remaining}/${serverSt.limit}</b></div>` : ""}
      <div>☁️ ${esc(syncStatusText)}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${!isNative() ? `<button class="btn gold sm" data-act="portal">${esc(portalLabel)} ${ic("right", "xs")}</button>` : ""}
      <button class="btn ghost sm" style="background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.22);color:#fff" data-act="syncNow" ${syncState.status === "syncing" ? "disabled" : ""}>${ic("refresh", "xs")} ${esc(syncBtnLbl)}</button>
    </div></div>`;
  $("#s-me").innerHTML = `<div class="top"><div class="hello"><h1>${esc(X.meTitle)}</h1></div></div>
    <div class="prof"><img class="avatar" src="img/ziegler.jpg" alt="" width="68" height="68"><div><h3 style="font-size:20px">Not your bible chat</h3><div class="muted" style="font-size:13px;margin-bottom:6px">Constantin Ziegler · M.A. Theology</div><span class="pill ${prem ? "gold" : ""}">${ic(prem ? "star" : "heart", "xs")} ${esc(prem ? X.active : X.free)}</span></div></div>
    ${prem ? premCard : `<button class="paywall" style="width:100%;text-align:left;margin-bottom:20px" data-act="support"><div class="eyebrow" style="color:var(--gold2)">${esc(isNative() ? X.support : X.premium)}</div><h3>${esc(isNative() ? X.supportP : X.premT)}</h3><span class="btn gold sm" style="margin-top:10px">${esc(isNative() ? X.redeem : X.subscribe)} ${ic("right", "xs")}</span></button>`}
    <div class="group"><h4>${esc(X.language)} · ${esc(X.theme)}</h4><div class="list">
      <button class="setrow" data-act="langSheet">${ic("globe")}<span>${esc(X.language)}</span><span class="v">${LANGS.find((l) => l[0] === S.lang)[1]}</span></button>
      <button class="setrow" data-act="toneSheet">${ic("sliders")}<span>${esc(X.tone)}</span><span class="v">${esc(toneName(S.tone))}</span></button>
      <div class="setrow" style="flex-direction:column;align-items:stretch;gap:10px"><span style="display:flex;gap:12px;align-items:center">${ic("sun")}${esc(X.theme)}</span><div class="seg" style="margin:0">${[["auto", "themeAuto"], ["light", "themeLight"], ["dark", "themeDark"]].map(([k, l]) => `<button class="${S.theme === k ? "on" : ""}" data-act="theme" data-v="${k}">${esc(X[l])}</button>`).join("")}</div></div>
    </div></div>
    <div class="group"><h4>${esc(X.about)}</h4><div class="list">
      <button class="setrow" data-act="about">${ic("info")}<span>${esc(X.about)}</span>${ic("right", "sm")}</button>
      <button class="setrow" data-act="help">${ic("phone")}<span>${esc(X.help)}</span>${ic("right", "sm")}</button>
      <button class="setrow" data-act="link" data-u="privacy.html">${ic("shield")}<span>${esc(X.privacy)}</span>${ic("right", "sm")}</button>
      <button class="setrow" data-act="link" data-u="terms.html">${ic("journal")}<span>${esc(X.terms)}</span>${ic("right", "sm")}</button>
      ${(prem || serverSt.hasCloudData) ? `<button class="setrow" data-act="deleteCloud" style="color:var(--coral)">${ic("trash")}<span>${esc(S.lang === "ro" ? "Șterge cloud & oprește sync" : S.lang === "de" ? "Cloud löschen & Sync pausieren" : "Delete cloud & pause sync")}</span></button>` : ""}
      <button class="setrow" data-act="reset" style="color:var(--coral)">${ic("trash")}<span>${esc(X.reset)}</span></button>
    </div></div>
    <p class="muted" style="text-align:center;font-size:12px">${esc(X.version)} ${VERSION}</p>`;
}

/* ---------------- Support / Premium ---------------- */
let planPick = "annual";
function openSupport(limit = false) {
  trackMetric("paywall_view");
  const X = t(); const pr = window.PRICES[S.lang]; const web = !isNative();
  const codeBlock = `<div style="margin-top:14px"><div class="muted" style="font-size:13px;margin-bottom:8px;color:rgba(255,255,255,.7)">${esc(X.redeem)}</div>
    <div style="display:flex;gap:8px"><input id="codeIn" class="field" style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.18);color:#fff;text-transform:uppercase" placeholder="${esc(X.code)}" autocapitalize="characters" autocomplete="off"><button class="btn gold" style="height:52px;padding:0 18px" data-act="redeem">${esc(X.activate)}</button></div><div id="codeMsg" style="font-size:13px;margin-top:8px;min-height:18px"></div></div>`;
  sheet(`<div class="paywall">
    <div class="eyebrow" style="color:var(--gold2)">${esc(web ? X.premium : X.support)}</div>
    <h3>${esc(limit ? X.limitT : web ? X.premT : X.supportP)}</h3>
    ${limit ? `<p style="opacity:.8;font-size:14.5px">${esc(X.limitP)}</p>` : ""}
    ${web ? `<ul>${X.premB.map((b) => `<li>${ic("check", "sm")}<span>${esc(b)}</span></li>`).join("")}</ul>
      <div class="plans">${[["weekly", "weekly", ""], ["monthly", "monthly", X.trial], ["annual", "yearly", X.trial]].map(([k, l, s]) => `<button class="plan ${planPick === k ? "on" : ""}" data-act="planPick" data-k="${k}"><span><b>${esc(X[l])}${k === "annual" ? `<span class="best">${esc(X.best)}</span>` : ""}</b>${s ? `<small>${esc(s)}</small>` : ""}</span><span class="pr">${esc(pr[k])}</span></button>`).join("")}</div>
      <button class="btn gold block" data-act="checkout">${esc(X.subscribe)}</button><p style="text-align:center;font-size:12px;opacity:.65;margin-top:10px">${esc(X.sub7)}</p>` : `<ul style="margin-top:12px"><li>${ic("heart", "sm")}<span>${esc(X.premB[2])}</span></li></ul>`}
    ${codeBlock}</div>`, "pw");
}
async function redeem() {
  const X = t(); const code = ($("#codeIn").value || "").trim().toUpperCase(); const msg = $("#codeMsg"); if (!code) return;
  let ok = false;
  try {
    const r = await fetch(`${API}/api/restore`, { method: "POST", headers: await apiHeaders(), body: JSON.stringify({ code }) });
    const d = await r.json().catch(() => ({}));
    ok = !!(r.ok && d.premium);
  } catch (_) {}
  if (ok) {
    await syncStatus();
    S.supporter = true; save();
    trackMetric("restore_ok");
    msg.style.color = "#8ff0b8"; msg.textContent = X.codeOk;
    renderAll();
    setTimeout(closeSheet, 1100);
  } else {
    msg.style.color = "#ffb4a4"; msg.textContent = X.codeBad;
  }
}
async function openPortal() {
  try {
    const r = await fetch(`${API}/api/portal`, { method: "POST", headers: await apiHeaders(), body: "{}" });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { location.href = d.url; return; }
  } catch (_) {}
  toast(t().err);
}
async function checkout() {
  trackMetric("checkout_start");
  const plan = planPick === "annual" ? "yearly" : planPick;
  try {
    const r = await fetch(`${API}/api/checkout`, { method: "POST", headers: await apiHeaders(), body: JSON.stringify({ plan, lang: S.lang }) });
    if (r.status === 409) {
      await syncStatus(); renderAll(); closeSheet(); toast(t().active); return;
    }
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { location.href = d.url; return; }
  } catch (_) {}
  toast(t().err);
}
async function checkReturn() { // back from Stripe on web
  const p = new URLSearchParams(location.search);
  const sid = p.get("session_id");
  if (!sid) return;
  try {
    const r = await fetch(`${API}/api/claim`, { method: "POST", headers: await apiHeaders(), body: JSON.stringify({ session_id: sid }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.ok) {
      await syncStatus();
      S.supporter = true; save();
      trackMetric("premium_activated");
      if ($("#tabbar")) {
        renderAll();
        const label = t().premActivated || t().codeOk;
        toast(d.restoreCode ? `${label} · ${d.restoreCode}` : label);
      }
    }
  } catch (_) {}
  history.replaceState({}, "", location.pathname);
}

/* ---------------- sheets for content ---------------- */
function moodSheet(id) {
  const m = C.moods.find((x) => x.id === id); if (!m) return; const x = L(m);
  sheet(`<div style="font-size:40px">${m.emoji}</div><h2>${esc(x.label)}</h2><div class="verse">${esc(x.verse)}</div><b style="font-size:13px;color:var(--brand3)">${esc(x.ref)}</b><div class="note">${esc(x.note)}</div>
    ${sheetActions(x.prompt, `<div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="share" data-q="${esc(x.verse + " — " + x.ref)}">${ic("share", "sm")} ${esc(t().share)}</button><button class="btn ghost" style="flex:1" data-act="speak" data-q="${esc(x.verse)}">${ic("volume", "sm")} ${esc(t().listen)}</button></div>`)}`);
}
function verseSheet(id) {
  const v = allVerses().find((x) => x.id === id); if (!v) return;
  sheet(`<span class="pill">${esc(v.cat)}</span><div class="verse">${esc(v.text)}</div><b style="font-size:13px;color:var(--brand3)">${esc(v.ref)}</b><div class="note">${esc(v.note)}</div>
    ${sheetActions(v.prompt || `${P.more[S.lang]} ${v.ref}`, `<div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-act="share" data-q="${esc(v.text + " — " + v.ref)}">${ic("share", "sm")} ${esc(t().share)}</button><button class="btn ghost" style="flex:1" data-act="copy" data-q="${esc(v.text + " — " + v.ref)}">${ic("copy", "sm")} ${esc(t().copy)}</button></div>`)}`);
}
function lensSheet(id) {
  const l = C.lenses.find((x) => x.id === id); if (!l) return; const x = L(l);
  sheet(`<span class="pill gold">${esc(x.label)}</span><h2 style="margin-top:10px">${esc(x.title)}</h2><p class="muted" style="margin:8px 0 16px;font-size:14.5px">${esc(x.desc)}</p>
    <div class="suggest">${(x.prompts || []).map((p) => `<button data-act="ask" data-q="${esc(p)}" data-close="1">${ic("sparkle", "sm")}<span>${esc(p)}</span></button>`).join("")}</div>`);
}
function topicSheet(id) {
  const tp = C.topics.find((x) => x.id === id); if (!tp) return; const x = L(tp);
  sheet(`<span class="pill">${esc(x.ref)}</span><h2 style="margin-top:10px">${esc(x.title)}</h2><p style="margin:12px 0;font-size:15.5px;color:var(--ink2)">${esc(x.joke)}</p>
    <div class="note"><b>${esc(t().moral)}:</b> ${esc(x.moral)}</div>${sheetActions(`${P.more[S.lang]} ${x.title} (${x.ref})`)}`);
}
function qaSheet(id) {
  const q = C.qas.find((x) => x.id === id); if (!q) return; const x = L(q);
  sheet(`<h2>${esc(x.question)}</h2><p style="margin:12px 0;font-size:15.5px;color:var(--ink2)">${esc(x.answer)}</p>${x.moral ? `<div class="note">${esc(x.moral)}</div>` : ""}${sheetActions(x.question)}`);
}
function dailySheet() {
  const d = todaysDaily(); if (!d) return; const x = L(d); const read = !!S.read[ymd()];
  sheet(`<span class="pill gold">${esc(x.ref || "")}</span><h2 style="margin-top:10px">${esc(x.title)}</h2><div class="verse">${esc(x.verse)}</div><p style="margin:12px 0;font-size:15.5px;color:var(--ink2)">${esc(x.body)}</p>
    ${x.prompt ? `<div class="note"><b>${esc(x.prompt)}</b></div>` : ""}
    <div class="stack"><button class="btn primary block" data-act="ask" data-q="${esc(x.prompt || x.title)}" data-close="1">${ic("chat", "sm")} ${esc(t().discuss)}</button>
    <button class="btn ghost block" data-act="markRead" ${read ? "disabled" : ""}>${ic("check", "sm")} ${esc(read ? t().todayDone : t().markRead)}</button></div>`);
}
function planSheet(id) {
  const p = C.plans.find((x) => x.id === id); if (!p) return; const x = L(p); const done = S.plans[id] || []; const X = t();
  sheet(`<span class="pill gold">${esc(X.days((x.days || []).length))}</span><h2 style="margin-top:10px">${esc(x.title)}</h2><p class="muted" style="margin:6px 0 16px;font-size:14.5px">${esc(x.subtitle)}</p>
    ${(x.days || []).map((d, i) => `<button class="plan-day ${done.includes(i) ? "done" : ""}" data-act="planDay" data-id="${esc(id)}" data-i="${i}"><span class="dn">${done.includes(i) ? ic("check", "sm") : d.day}</span><span style="flex:1"><b style="display:block;font-size:15.5px">${esc(d.title)}</b><span class="muted" style="font-size:13px">${esc(d.ref || "")}</span></span>${ic("right", "sm")}</button>`).join("")}`);
}
function planDaySheet(id, i) {
  const p = C.plans.find((x) => x.id === id); if (!p) return; const x = L(p); const d = x.days[i]; const done = (S.plans[id] || []).includes(i); const X = t();
  sheet(`<button class="back" data-act="plan" data-id="${esc(id)}">${ic("left", "sm")} ${esc(x.title)}</button><span class="pill">${esc(X.day)} ${d.day} · ${esc(d.ref || "")}</span><h2 style="margin-top:10px">${esc(d.title)}</h2><p style="margin:12px 0;font-size:15.5px;color:var(--ink2)">${esc(d.body)}</p>${d.prompt ? `<div class="note"><b>${esc(d.prompt)}</b></div>` : ""}
    <div class="stack"><button class="btn primary block" data-act="ask" data-q="${esc(d.prompt || d.title)}" data-close="1">${ic("chat", "sm")} ${esc(X.reflect)}</button>
    <button class="btn ghost block" data-act="planMark" data-id="${esc(id)}" data-i="${i}">${ic("check", "sm")} ${esc(done ? X.todayDone : X.markDone)}</button></div>`);
}
function toneSheet() {
  const X = t();
  sheet(`<h2>${esc(X.tone)}</h2><div class="sub"></div><div class="stack">${[["counseling", "toneCounseling", "toneCounselingD", "🤍"], ["classic", "toneClassic", "toneClassicD", "☕"], ["standup", "toneStandup", "toneStandupD", "🎤"]].map(([k, a, b, e]) => `<button class="row" data-act="tone" data-v="${k}"><span class="ic" style="font-size:22px">${e}</span><span class="tx"><b>${esc(X[a])}</b><span>${esc(X[b])}</span></span>${S.tone === k ? ic("check") : ""}</button>`).join("")}</div>`);
}
function langSheet() {
  sheet(`<h2>${esc(t().language)}</h2><div class="sub"></div><div class="stack">${LANGS.map(([k, n, f]) => `<button class="row" data-act="lang" data-v="${k}"><span class="ic" style="font-size:22px">${f}</span><span class="tx"><b>${n}</b></span>${S.lang === k ? ic("check") : ""}</button>`).join("")}</div>`);
}
function helpSheet() {
  const X = t();
  sheet(`<h2>${esc(X.crisisT)}</h2><p class="muted" style="margin:8px 0 14px">${esc(X.helpP)}</p><div class="stack">
    ${[["112", "112", S.lang === "en" ? "EU / RO" : "RO / UE"], ["988", "988", "US / CA"], ["0800 111 0 111", "08001110111", "DE · TelefonSeelsorge"]].map(([n, h, s]) => `<a class="row" href="tel:${h}" style="text-decoration:none;color:inherit"><span class="ic" style="background:#fdecea;color:var(--coral)">${ic("phone")}</span><span class="tx"><b>${n}</b><span>${s}</span></span>${ic("right", "sm")}</a>`).join("")}</div>`);
}

/* ---------------- Onboarding ---------------- */
let onb = { step: 0 };
function paintOnb() {
  const X = t(); const el = $("#onb"); const N = 4;
  const steps = `<div class="steps">${[...Array(N)].map((_, i) => `<i class="${i <= onb.step ? "d" : ""}"></i>`).join("")}</div>`;
  let body = "", cta = X.onbNext;
  if (onb.step === 0) {
    cta = X.onbStart;
    body = `<div class="welcome"><img class="avatar" src="img/ziegler.jpg" alt=""><h1>${esc(X.onbTitle)}</h1><p class="lead">${esc(X.onbLead)}</p></div>`;
  } else if (onb.step === 1) {
    body = `<h1>${esc(X.onbLangTitle)}</h1><p class="lead">${esc(X.onbLangLead)}</p>${LANGS.map(([k, n, f]) => `<button class="opt2 ${S.lang === k ? "on" : ""}" data-act="onbLang" data-v="${k}"><span class="em">${f}</span>${n}<span class="tick">${ic("check", "xs")}</span></button>`).join("")}`;
  } else if (onb.step === 2) {
    body = `<h1>${esc(X.onbToneTitle)}</h1><p class="lead">${esc(X.onbToneLead)}</p>${[["counseling", "toneCounseling", "toneCounselingD", "🤍"], ["classic", "toneClassic", "toneClassicD", "☕"], ["standup", "toneStandup", "toneStandupD", "🎤"]].map(([k, a, b, e]) => `<button class="opt2 ${S.tone === k ? "on" : ""}" data-act="onbTone" data-v="${k}"><span class="em">${e}</span><span>${esc(X[a])}<small>${esc(X[b])}</small></span><span class="tick">${ic("check", "xs")}</span></button>`).join("")}`;
  } else {
    cta = X.onbDone;
    body = `<h1>${esc(X.onbTopicsTitle)}</h1><p class="lead">${esc(X.onbTopicsLead)}</p><div class="chips">${C.lenses.map((l) => `<button class="${S.topics.includes(l.id) ? "on" : ""}" data-act="onbTopic" data-v="${esc(l.id)}">${esc(L(l).label)}</button>`).join("")}</div>`;
  }
  el.innerHTML = `${steps}<div class="body" id="onbBody">${body}</div><div class="foot"><button class="btn go" data-act="onbNext">${esc(cta)}</button>${onb.step > 0 && onb.step < 3 ? `<button class="skip" data-act="onbNext">${esc(X.onbSkip)}</button>` : ""}</div>`;
}
function finishOnb() { S.onboarded = true; save(); $("#onb").hidden = true; renderAll(); go("home"); }

/* ---------------- actions ---------------- */
const acts = {
  tab: (b) => go(b.dataset.t),
  ask: (b) => { if (b.dataset.close) closeSheet(); ask(b.dataset.q); },
  send: () => sendMsg(),
  retry: (b) => { const i = +b.dataset.i; const m = S.chat[i]; S.chat.splice(i, 1); if (S.chat[i - 1]?.role === "user") S.chat.splice(i - 1, 1); ask(m.retry); },
  newChat: () => { if (busy) return; S.chat = []; S.chatClearedAt = Date.now(); save(); paintChat(); },
  copyMsg: (b) => copyText(S.chat[+b.dataset.i].text),
  speakMsg: (b) => speak(S.chat[+b.dataset.i].text),
  shareMsg: (b) => shareText(S.chat[+b.dataset.i].text),
  saveMsg: (b) => { S.notes.push({ id: Date.now(), ts: Date.now(), text: S.chat[+b.dataset.i].text }); save(); renderJournal(); toast(t().saved); },
  speak: (b) => speak(b.dataset.q), share: (b) => shareText(b.dataset.q), copy: (b) => copyText(b.dataset.q),
  mood: (b) => moodSheet(b.dataset.id), lens: (b) => lensSheet(b.dataset.id), topic: (b) => topicSheet(b.dataset.id), qa: (b) => qaSheet(b.dataset.id), verse: (b) => verseSheet(b.dataset.id),
  daily: () => dailySheet(),
  markRead: () => { S.read[ymd()] = true; save(); renderHome(); closeSheet(); toast("✓"); },
  prayer: () => ask(P.prayDefault[S.lang]),
  exploreSec: (b) => { ex.sec = b.dataset.sec; if (ex.sec === "quiz") ex.quiz = null; go("explore"); },
  cat: (b) => { ex.cat = b.dataset.c; renderExplore(); },
  plan: (b) => planSheet(b.dataset.id), planDay: (b) => planDaySheet(b.dataset.id, +b.dataset.i),
  planMark: (b) => { const id = b.dataset.id, i = +b.dataset.i; const a = S.plans[id] || (S.plans[id] = []); if (!a.includes(i)) a.push(i); save(); planSheet(id); renderHome(); if (cur === "explore") paintEx(); },
  quizStart: () => {
    const order = C.trivia.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    ex.quiz = { order: order.slice(0, Math.min(5, order.length)), i: 0, score: 0, ans: null, res: [], done: false };
    paintQuiz();
  },
  quizAns: (b) => { const Q = ex.quiz; if (Q.ans != null) return; Q.ans = +b.dataset.k; const ok = Q.ans === L(C.trivia[Q.order[Q.i]]).correct; Q.res[Q.i] = ok; if (ok) Q.score++; buzz(ok ? 12 : 30); paintQuiz(); },
  quizNext: () => { const Q = ex.quiz; Q.ans = null; Q.i++; if (Q.i >= Q.order.length) Q.done = true; paintQuiz(); },
  newNote: () => noteSheet(), note: (b) => noteSheet(b.dataset.id),
  noteSave: (b) => { const v = $("#noteTx").value.trim(); if (!v) return; const nowTs = Date.now(); if (b.dataset.id) { const n = S.notes.find((x) => String(x.id) === String(b.dataset.id)); if (n) { n.text = v; n.updatedAt = nowTs; } } else S.notes.push({ id: `n_${nowTs.toString(36)}_${Math.random().toString(36).slice(2, 6)}`, ts: nowTs, updatedAt: nowTs, text: v }); save(); renderJournal(); closeSheet(); },
  noteDel: (b) => {
    const id = b.dataset.id;
    confirmSheet(t().jDelete, t().jConfirm, t().jDelete, () => {
      S.notes = S.notes.filter((x) => x.id != id); save(); renderJournal(); closeSheet();
    });
  },
  exportJournal: () => {
    const notes = [...S.notes].sort((a, b) => b.ts - a.ts);
    if (!notes.length) return;
    const md = ["# Not Your Bible Chat — Journal", "", ...notes.map((n) => `## ${new Date(n.ts).toISOString().slice(0, 10)}\n\n${n.text}\n`)].join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `nybc-journal-${ymd()}.md`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast(t().jExported);
  },
  closeSheet: () => closeSheet(),
  confirmYes: () => { const fn = pendingConfirm; pendingConfirm = null; if (fn) fn(); },
  toneSheet: () => toneSheet(), langSheet: () => langSheet(), help: () => helpSheet(),
  tone: (b) => { S.tone = b.dataset.v; save(); closeSheet(); renderMe(); },
  lang: (b) => { S.lang = b.dataset.v; save(); closeSheet(); renderAll(); },
  theme: (b) => { S.theme = b.dataset.v; save(); applyTheme(); renderMe(); },
  about: () => sheet(`<h2>${esc(t().about)}</h2><p style="margin:12px 0;color:var(--ink2)">${esc(t().aboutP)}</p><p class="muted" style="font-size:13px">${esc(t().version)} ${VERSION}</p>`),
  link: (b) => {
    const u = b.dataset.u || "";
    if (/^(privacy|terms)\.html$/i.test(u)) {
      const title = u.toLowerCase().startsWith("privacy") ? t().privacy : t().terms;
      sheet(
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px"><h2 style="font-size:20px;margin:0">${esc(title)}</h2><button class="icon-btn" data-act="closeSheet" aria-label="Close">${ic("x", "sm")}</button></div>` +
        `<iframe src="${esc(u)}" title="${esc(title)}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:14px;background:var(--bg)"></iframe>`
      );
      return;
    }
    window.open(u, "_blank", "noopener,noreferrer");
  },
  deleteCloud: () => {
    const ttl = S.lang === "ro" ? "Ștergi datele din cloud?" : S.lang === "de" ? "Cloud-Daten löschen?" : "Delete cloud data?";
    const body = S.lang === "ro" ? "Șterge definitiv copia sincronizată de pe server și oprește sincronizarea automată până o reactivezi manual." : S.lang === "de" ? "Löscht deine Cloud-Kopie dauerhaft und pausiert die automatische Synchronisierung bis zur Reaktivierung." : "Permanently erases your synced copy from our servers and pauses automatic Cloud Sync until you explicitly re-enable it.";
    confirmSheet(ttl, body, t().jDelete, async () => {
      closeSheet();
      clearTimeout(syncPushTimer);
      mobSyncEpoch++;
      S.cloudSyncPaused = true;
      localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) }));
      try {
        const r = await fetch(`${API}/api/sync`, { method: "DELETE", headers: await apiHeaders() });
        if (r.ok) {
          syncState = { status: "paused", lastAt: null };
          S.lastSyncAt = null;
          serverSt.hasCloudData = false;
          localStorage.setItem(KEY, JSON.stringify({ ...S, chat: S.chat.filter((m) => !m.err).slice(-60) }));
          renderAll();
          toast(S.lang === "ro" ? "✓ Date șterse & sync oprit" : S.lang === "de" ? "✓ Cloud gelöscht & pausiert" : "✓ Cloud deleted & sync paused");
        } else {
          toast(syncMsgCopy(r.status === 401 || r.status === 403 ? "auth" : "error"));
        }
      } catch (_) {
        toast(syncMsgCopy(navigator.onLine ? "error" : "offline"));
      }
    });
  },
  reset: () => {
    confirmSheet(t().reset, t().resetQ, t().jDelete, () => {
      try { localStorage.removeItem(KEY); } catch (_) {}
      location.reload();
    });
  },
  support: () => openSupport(), planPick: (b) => { planPick = b.dataset.k; openSupport(); }, redeem: () => redeem(), checkout: () => checkout(), portal: () => openPortal(), syncNow: async () => {
    const res = await pushCloudSync(true);
    toast(syncMsgCopy(res.ok ? "ok" : res.reason));
    if (res.reason === "auth") openSupport();
  },
  onbLang: (b) => { S.lang = b.dataset.v; save(); paintOnb(); }, onbTone: (b) => { S.tone = b.dataset.v; save(); paintOnb(); },
  onbTopic: (b) => { const v = b.dataset.v; S.topics = S.topics.includes(v) ? S.topics.filter((x) => x !== v) : [...S.topics, v]; save(); b.classList.toggle("on"); },
  onbNext: () => { if (onb.step >= 3) return finishOnb(); onb.step++; paintOnb(); },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const fn = acts[b.dataset.act]; if (fn) { e.preventDefault?.(); fn(b, e); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
window.addEventListener("popstate", () => {
  if (sheetOpen) { closeSheet(true); return; }
  if (cur !== "home") go("home");
});
try {
  window.Capacitor?.Plugins?.App?.addListener?.("backButton", () => {
    if (sheetOpen) closeSheet();
    else if (cur !== "home") go("home");
    else window.Capacitor?.Plugins?.App?.exitApp?.();
  });
} catch (_) {}

/* keyboard / viewport (iOS + Android webviews) */
if (window.visualViewport) {
  const base = () => window.innerHeight; let full = base();
  const onVV = () => { const h = visualViewport.height; if (h > full) full = h; document.documentElement.style.setProperty("--vh", h + "px"); document.body.classList.toggle("kb", full - h > 140);
    document.documentElement.classList.toggle("kb", full - h > 140); if (full - h > 140 && cur === "chat") scrollChat(); };
  visualViewport.addEventListener("resize", onVV);
}

/* ---------------- boot ---------------- */
function boot() {
  applyTheme(); document.documentElement.lang = S.lang;
  mount(); touchVisit(); renderAll();
  $("#scrim").addEventListener("click", closeSheet);
  if (!S.onboarded) { $("#onb").hidden = false; paintOnb(); }
  setTimeout(() => $("#splash").classList.add("out"), 750);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNative()) navigator.serviceWorker.register("sw.js").catch(() => {});
  loadCloud();
  syncStatus().then(() => checkReturn());
}
window.__nybc = { S, go, ask };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
