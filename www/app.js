(function () {
  "use strict";

  const UI = window.NYBC_UI;
  const BUILTIN_DAILY = window.NYBC_DAILY;
  const LENSES = window.NYBC_LENSES;
  const BUILTIN_PLANS = window.NYBC_BUILTIN_PLANS;
  const BUILTIN_QAS = window.NYBC_BUILTIN_QAS;
  const TRIVIA = window.NYBC_TRIVIA;
  const BUILTIN_TOPICS = window.NYBC_BUILTIN_TOPICS;
  const MOODS = window.NYBC_MOODS || [];
  const VERSES = window.NYBC_VERSES || [];
  const CHARACTERS = window.NYBC_CHARACTERS || [];

  const EXTRA_UI = {
    ro: {
      offlineNote: "Din biblioteca de texte",
      saveToJournal: "📓 Jurnal",
      savedToJournal: "✓ Salvat",
      jTitlePh: "Titlu (opțional)",
      jSearchPh: "Caută în jurnal…",
      jCats: { all: "Toate", journal: "Jurnal", prayer: "Rugăciune", chat: "Din Chat" },
      jEdit: "Editează",
      jCancel: "Anulează",
      jUpdate: "Actualizează",
      jNoResults: "Nimic găsit pentru filtrul curent.",
      addVerseBtn: "+ Verset propriu",
      myVerseTag: "Verset propriu",
      vAll: "Toate",
      vMine: "Ale mele",
      vRefPh: "Referință (ex. Psalmul 23:1)",
      vTextPh: "Textul versetului…",
      vNotePh: "Notiță personală (opțional)…",
      vSave: "Salvează versetul",
      quizFive: "5 întrebări",
      quizAll: (n) => `Toate (${n})`,
      quizReset: "↻ Nouă rundă",
      quizStatus: (done, total, score) => `Răspunse: ${done}/${total} · Scor: ${score}`,
      quizDiffs: { all: "Toate", easy: "Ușor", medium: "Mediu", hard: "Greu" },
      subtabCharacters: "Personaje",
      charSearchPh: "Caută personaje…",
      addCharBtn: "+ Adaugă personaj",
      charEmpty: "Încă nu există personaje adăugate.",
      myCharTag: "Personal",
      cNamePh: "Nume",
      cRolePh: "Rol (opțional)",
      cSummaryPh: "Notițe de studiu (opțional)…",
      cRefPh: "Referințe biblice (opțional)",
      cSave: "Salvează",
      backupExport: "Backup (.json)",
      backupImport: "Importă backup",
      backupExported: "Backup JSON descărcat ✓",
      backupRestored: "Backup restaurat ✓",
      backupInvalid: "Fișier backup invalid."
    },
    en: {
      offlineNote: "From the text library",
      saveToJournal: "📓 Journal",
      savedToJournal: "✓ Saved",
      jTitlePh: "Title (optional)",
      jSearchPh: "Search your notes…",
      jCats: { all: "All", journal: "Journal", prayer: "Prayer", chat: "From Chat" },
      jEdit: "Edit",
      jCancel: "Cancel",
      jUpdate: "Update",
      jNoResults: "Nothing found for the current filter.",
      addVerseBtn: "+ My verse",
      myVerseTag: "My verse",
      vAll: "All",
      vMine: "Mine",
      vRefPh: "Reference (e.g. Psalm 23:1)",
      vTextPh: "Verse text…",
      vNotePh: "Personal note (optional)…",
      vSave: "Save verse",
      quizFive: "5 questions",
      quizAll: (n) => `All (${n})`,
      quizReset: "↻ New round",
      quizStatus: (done, total, score) => `Answered: ${done}/${total} · Score: ${score}`,
      quizDiffs: { all: "All", easy: "Easy", medium: "Medium", hard: "Hard" },
      subtabCharacters: "Characters",
      charSearchPh: "Search characters…",
      addCharBtn: "+ Add character",
      charEmpty: "No character entries yet.",
      myCharTag: "Personal",
      cNamePh: "Name",
      cRolePh: "Role (optional)",
      cSummaryPh: "Study notes (optional)…",
      cRefPh: "Scripture refs (optional)",
      cSave: "Save",
      backupExport: "Backup (.json)",
      backupImport: "Restore backup",
      backupExported: "JSON backup downloaded ✓",
      backupRestored: "Backup restored ✓",
      backupInvalid: "Invalid backup file."
    },
    de: {
      offlineNote: "Aus der Textbibliothek",
      saveToJournal: "📓 Tagebuch",
      savedToJournal: "✓ Gespeichert",
      jTitlePh: "Titel (optional)",
      jSearchPh: "Notizen durchsuchen…",
      jCats: { all: "Alle", journal: "Tagebuch", prayer: "Gebet", chat: "Aus Chat" },
      jEdit: "Bearbeiten",
      jCancel: "Abbrechen",
      jUpdate: "Aktualisieren",
      jNoResults: "Nichts für den aktuellen Filter gefunden.",
      addVerseBtn: "+ Eigener Vers",
      myVerseTag: "Eigener Vers",
      vAll: "Alle",
      vMine: "Meine",
      vRefPh: "Bibelstelle (z. B. Psalm 23,1)",
      vTextPh: "Verstext…",
      vNotePh: "Persönliche Notiz (optional)…",
      vSave: "Vers speichern",
      quizFive: "5 Fragen",
      quizAll: (n) => `Alle (${n})`,
      quizReset: "↻ Neue Runde",
      quizStatus: (done, total, score) => `Beantwortet: ${done}/${total} · Punkte: ${score}`,
      quizDiffs: { all: "Alle", easy: "Leicht", medium: "Mittel", hard: "Schwer" },
      subtabCharacters: "Personen",
      charSearchPh: "Personen suchen…",
      addCharBtn: "+ Person hinzufügen",
      charEmpty: "Noch keine Einträge vorhanden.",
      myCharTag: "Persönlich",
      cNamePh: "Name",
      cRolePh: "Rolle (optional)",
      cSummaryPh: "Studiennotizen (optional)…",
      cRefPh: "Bibelstellen (optional)",
      cSave: "Speichern",
      backupExport: "Backup (.json)",
      backupImport: "Backup importieren",
      backupExported: "JSON-Backup heruntergeladen ✓",
      backupRestored: "Backup wiederhergestellt ✓",
      backupInvalid: "Ungültige Backup-Datei."
    }
  };
  const ex = () => EXTRA_UI[lang] || EXTRA_UI.ro;

  const FREE_DAILY_AI_LIMIT = 5;

  const CURRENCIES = {
    RON: { label: "200 lei / an", short: "Pro", free: "0 lei" },
    EUR: { label: "200 € / Jahr", short: "Pro", free: "0 €" },
    USD: { label: "$200 / yr", short: "Pro", free: "$0" }
  };

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    }
  };

  const byId = (id) => document.getElementById(id);

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalize(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  /* ==================== APP STATE ==================== */
  const urlLang = (new URLSearchParams(location.search).get("lang") || "").toLowerCase().trim();
  let lang = UI[urlLang] ? urlLang : store.get("nybc_lang", "ro");
  if (!UI[lang]) lang = "ro";

  let selectedCurrency = UI[urlLang]
    ? urlLang === "ro"
      ? "RON"
      : urlLang === "de"
      ? "EUR"
      : "USD"
    : store.get("nybc_curr", lang === "ro" ? "RON" : lang === "de" ? "EUR" : "USD");
  if (!CURRENCIES[selectedCurrency]) selectedCurrency = "RON";

  let settings = store.get("nybc_settings", { aiMode: "hybrid", humor: "classic", geminiKey: "" });
  if (!["counseling", "classic", "standup"].includes(settings.humor)) settings.humor = "classic";

  let supporter = store.get("nybc_supporter", { active: false, plan: "", currency: "" });
  let dailyUsage = store.get("nybc_ai_usage", { date: todayKey(), count: 0 });
  if (dailyUsage.date !== todayKey()) {
    dailyUsage = { date: todayKey(), count: 0 };
    store.set("nybc_ai_usage", dailyUsage);
  }

  let rhythm = store.get("nybc_rhythm", { days: {}, streak: 1 });
  let journalEntries = store.get("nybc_journal", []);
  let customVerses = store.get("nybc_custom_verses", []);
  let customCharacters = store.get("nybc_custom_characters", []);
  let customNotes = store.get("nybc_custom_notes", []);
  let chatHistory = store.get("nybc_chat", []);

  let verseFilter = "all";
  let journalCat = "journal";
  let journalFilter = "all";
  let editingJournalId = null;
  let triviaMode = "five";
  let triviaDiff = "all";
  let triviaOrder = [];
  let triviaAnswers = {};

  let cloudNotes = [];
  let cloudDaily = [];
  let cloudQas = [];
  let cloudPlans = [];
  const DEFAULT_API_BASE = "https://not-your-bible-chat.netlify.app";
  const GH_CLOUD_JSON = "https://not-your-church-org.github.io/not-your-bible-chat/cloud-content.json";
  const WEB3FORMS_KEY = "4a7d9765-b8ad-450d-9c22-73559e0d88c4";
  // Optional: paste your Formspree URL (e.g. "https://formspree.io/f/xxxxxxx") to switch from Web3Forms
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkerqd";

  function isNativeApp() {
    try {
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function") {
        return Boolean(window.Capacitor.isNativePlatform());
      }
      if (new URLSearchParams(location.search).get("native") === "1") return true;
    } catch (_) {}
    return location.protocol === "capacitor:" || location.protocol === "ionic:";
  }

  const NO_AI = true; // GitHub Pages only: no AI server, answers come from the local library
  function canUseRemoteApi() {
    return !NO_AI && (location.protocol.startsWith("http") || isNativeApp());
  }

  if (isNativeApp()) {
    document.documentElement.classList.add("native-app");
  }

  let publicConfig = { apiBaseUrl: DEFAULT_API_BASE, aiInstructions: "", paymentLinks: { ronUrl: "", eurUrl: "", usdUrl: "" }, stripeApiReady: false };

  let nybcToken = store.get("nybc_token", "");
  const serverStatus = { loaded: false, plan: "free", limit: FREE_DAILY_AI_LIMIT, remaining: FREE_DAILY_AI_LIMIT };
  let statusSyncPromise = null;
  let cloudSyncTimer = null;

  function trackMetric(event) {
    if (!canUseRemoteApi()) return;
    try {
      fetch(apiEndpoint("/api/metrics"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event, client: "www" }),
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  async function pullPremiumSync() {
    if (!supporter.active || !nybcToken || !canUseRemoteApi()) return;
    try {
      const res = await fetch(apiEndpoint("/api/sync"), { headers: { "x-nybc-token": nybcToken } });
      if (!res.ok) return;
      const body = await res.json();
      const remote = body?.data;
      if (!remote) return;
      if (Array.isArray(remote.journal) && remote.journal.length) {
        const map = new Map();
        journalEntries.forEach((n) => map.set(String(n.id), n));
        remote.journal.forEach((n) => map.set(String(n.id), { id: n.id, ts: n.ts, title: n.title || "", cat: n.cat || "journal", text: n.text, date: new Date(n.ts || Date.now()).toLocaleDateString() }));
        journalEntries = [...map.values()].sort((a, b) => (b.ts || b.id) - (a.ts || a.id)).slice(0, 200);
        store.set("nybc_journal", journalEntries);
      }
      if (Array.isArray(remote.customVerses) && remote.customVerses.length) {
        const vm = new Map();
        customVerses.forEach((v) => vm.set(String(v.id), v));
        remote.customVerses.forEach((v) => vm.set(String(v.id), v));
        customVerses = [...vm.values()].slice(0, 150);
        store.set("nybc_custom_verses", customVerses);
      }
      if (Array.isArray(remote.customCharacters) && remote.customCharacters.length) {
        const cm = new Map();
        customCharacters.forEach((c) => cm.set(String(c.id), c));
        remote.customCharacters.forEach((c) => cm.set(String(c.id), c));
        customCharacters = [...cm.values()].slice(0, 100);
        store.set("nybc_custom_characters", customCharacters);
      }
      const clearedAt = Number(remote.clearedAt) || 0;
      if (Array.isArray(remote.history) || clearedAt > 0) {
        const msgMap = new Map();
        let seq = 0;
        const legA = new Map();
        chatHistory.filter((m) => m.id !== "welcome" && m.id !== "typing" && m.text).forEach((m) => {
          const ts = Number(m.ts) || (seq + 1);
          if (clearedAt && ts <= clearedAt) return;
          const lk = `${m.role}|${String(m.text).trim()}`;
          const occ = legA.get(lk) || 0; legA.set(lk, occ + 1);
          const id = m.id ? String(m.id) : `legacy_${m.role}_${occ}_${String(m.text).slice(0, 60)}`;
          if (!msgMap.has(id)) msgMap.set(id, { ...m, id, ts, _seq: seq++ });
        });
        const legB = new Map();
        (remote.history || []).forEach((m) => {
          if (!m || !m.content) return;
          const ts = Number(m.ts) || (seq + 1);
          if (clearedAt && ts <= clearedAt) return;
          const lk = `${m.role}|${String(m.content).trim()}`;
          const occ = legB.get(lk) || 0; legB.set(lk, occ + 1);
          const id = m.id ? String(m.id) : `legacy_${m.role}_${occ}_${String(m.content).slice(0, 60)}`;
          if (!msgMap.has(id)) msgMap.set(id, { id, ts, role: m.role === "user" ? "user" : "bot", text: m.content, _seq: seq++ });
        });
        chatHistory = [...msgMap.values()].sort((a, b) => (a.ts - b.ts) || (a._seq - b._seq)).map(({ _seq, ...m }) => m).slice(-40);
        store.set("nybc_chat", chatHistory);
      }
      renderAll();
    } catch (_) {}
  }

  function schedulePremiumSync() {
    if (!supporter.active || !nybcToken || !canUseRemoteApi()) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(async () => {
      try {
        const payload = {
          history: chatHistory.filter((m) => m.id !== "typing" && m.id !== "welcome" && m.text).slice(-40).map((m, i) => ({
            id: m.id ? String(m.id) : `w-${Date.now()}-${i}`,
            ts: Number(m.ts) || (Date.now() + i),
            role: m.role === "user" ? "user" : "assistant",
            content: String(m.text)
          })),
          journal: journalEntries.slice(0, 200).map((n) => ({ id: Number(n.id) || Date.now(), ts: Number(n.ts) || Number(n.id) || Date.now(), title: n.title || "", cat: n.cat || "journal", text: String(n.text || "") })),
          customVerses: customVerses.slice(0, 150),
          customCharacters: customCharacters.slice(0, 100),
          visits: Object.keys(rhythm?.days || {}).slice(-120)
        };
        await fetch(apiEndpoint("/api/sync"), { method: "POST", headers: await netlifyApiHeaders(), body: JSON.stringify(payload) });
      } catch (_) {}
    }, 1800);
  }

  function apiEndpoint(path) {
    const base = String(publicConfig?.apiBaseUrl || "").trim().replace(/\/+$/, "");
    if (base && /^https?:\/\//i.test(base) && !/vercel\.app/i.test(base)) return `${base}${path}`;
    if (isNativeApp() || location.hostname.endsWith("github.io")) return `${DEFAULT_API_BASE}${path}`;
    return path;
  }

  async function syncServerStatus(forceNew = false) {
    if (!canUseRemoteApi()) return null;
    if (statusSyncPromise && !forceNew) return statusSyncPromise;
    statusSyncPromise = (async () => {
      try {
        const headers = {};
        if (nybcToken && !forceNew) headers["x-nybc-token"] = nybcToken;
        const res = await fetch(apiEndpoint("/api/status"), { headers });
        if (!res.ok) return null;
        const data = await res.json();
        if (data.token) {
          nybcToken = data.token;
          store.set("nybc_token", nybcToken);
        }
        serverStatus.loaded = true;
        serverStatus.plan = data.plan || "free";
        serverStatus.limit = Number.isFinite(data.limit) ? data.limit : FREE_DAILY_AI_LIMIT;
        serverStatus.remaining = Number.isFinite(data.remaining) ? data.remaining : FREE_DAILY_AI_LIMIT;
        const isPrem = serverStatus.plan === "premium";
        if (supporter.active !== isPrem) {
          supporter = isPrem ? { active: true, plan: supporter.plan || "STRIPE", currency: selectedCurrency } : { active: false, plan: "", currency: selectedCurrency };
          store.set("nybc_supporter", supporter);
        }
        updateSupporterUI();
        if (isPrem) pullPremiumSync();
        return data;
      } catch (_) {
        return null;
      } finally {
        statusSyncPromise = null;
      }
    })();
    return statusSyncPromise;
  }

  async function netlifyApiHeaders() {
    if (!nybcToken) await syncServerStatus();
    const h = { "content-type": "application/json" };
    if (nybcToken) h["x-nybc-token"] = nybcToken;
    return h;
  }

  let adminPassword = store.get("nybc_admin_pass", "");
  let adminUnlocked = false;
  let adminBackend = "netlify"; // "netlify" | "github"
  const GH_REPO = "not-your-church-org/not-your-bible-chat";
  const GH_CONTENT_PATH = "www/cloud-content.json";
  let adminConfig = { aiInstructions: "", paymentLinks: { ronUrl: "", eurUrl: "", usdUrl: "" }, supporterCodes: [] };

  async function sha256Hex(str) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function toBase64Utf8(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  function fromBase64Utf8(b64) {
    return decodeURIComponent(escape(atob(b64.replace(/\n/g, ""))));
  }

  let dailyIdx = 0;
  let activeLensIdx = 0;
  let activeMoodId = "";
  let libFilter = "all";
  let speakingNow = false;
  let darkMode = store.get("nybc_dark", false);
  let breathTimer = null;
  let breathLeft = 60;
  let deferredInstallPrompt = null;

  /* ==================== DAILY RHYTHM & PROGRESS ==================== */
  function getTodaySteps() {
    const k = todayKey();
    if (!rhythm.days[k]) rhythm.days[k] = { read: false, journal: false, chat: false };
    return rhythm.days[k];
  }

  function markDailyStep(stepName) {
    const steps = getTodaySteps();
    if (!steps[stepName]) {
      steps[stepName] = true;
      store.set("nybc_rhythm", rhythm);
      renderTodayProgress();
    }
  }

  function renderTodayProgress() {
    const t = UI[lang];
    const steps = getTodaySteps();
    const doneCount = [steps.read, steps.journal, steps.chat].filter(Boolean).length;
    const pct = Math.round((doneCount / 3) * 100);

    byId("progressPct").textContent = `${pct}%`;
    byId("progressFill").style.width = `${pct}%`;

    const map = [
      ["stepPillRead", "stepReadIcon", steps.read],
      ["stepPillJournal", "stepJournalIcon", steps.journal],
      ["stepPillChat", "stepChatIcon", steps.chat]
    ];
    map.forEach(([pillId, iconId, isDone]) => {
      byId(pillId).classList.toggle("done", isDone);
      byId(iconId).textContent = isDone ? "✓" : "○";
    });

    const dayLetters =
      lang === "ro"
        ? ["L", "M", "M", "J", "V", "S", "D"]
        : lang === "de"
        ? ["M", "D", "M", "D", "F", "S", "S"]
        : ["M", "T", "W", "T", "F", "S", "S"];

    const now = new Date();
    const mondayOffset = (now.getDay() + 6) % 7;
    const container = byId("streakDays");
    container.innerHTML = "";
    let activeDays = 0;

    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - mondayOffset + i);
      const dk = d.toISOString().slice(0, 10);
      const st = rhythm.days[dk];
      const completed = Boolean(st && (st.read || st.journal || st.chat));
      if (completed) activeDays++;

      const col = document.createElement("div");
      col.className = "streak-day";
      col.innerHTML = `<span>${dayLetters[i]}</span><div class="streak-dot${completed ? " done" : ""}${i === mondayOffset ? " today" : ""}">${completed ? "✓" : ""}</div>`;
      container.appendChild(col);
    }

    byId("streakCountBadge").textContent = `🔥 ${Math.max(1, activeDays)}`;
    byId("btnMarkDailyRead").textContent = steps.read ? t.markedReadBtn : t.markReadBtn;
  }

  /* ==================== COMBINED CLOUD + BUILT-IN CONTENT ==================== */
  function matchesLang(itemLang) {
    return !itemLang || itemLang === "all" || itemLang === lang;
  }

  function getCombinedNotes() {
    const seen = new Set();
    const out = [];
    [...cloudNotes, ...customNotes].forEach((n) => {
      if (!n || !n.id || seen.has(n.id)) return;
      seen.add(n.id);
      out.push(n);
    });
    return out;
  }

  function getDailyItems() {
    const cloudList = cloudDaily
      .filter((d) => matchesLang(d.lang))
      .map((d) => ({
        id: d.id,
        ref: d.ref || d.date,
        verse: d.verse || "",
        title: d.title,
        body: d.body,
        prompt: d.prompt || "",
        isCloud: true
      }));

    const builtinList = BUILTIN_DAILY.map((d) => {
      const loc = d[lang] || d.ro;
      return { id: d.id, ...loc, isCloud: false };
    });

    return [...cloudList, ...builtinList];
  }

  function getCombinedQAs() {
    const cloudList = cloudQas
      .filter((q) => matchesLang(q.lang))
      .map((q) => ({
        id: q.id,
        tag: q.tag || "Honest Faith",
        askedCount: q.askedCount || 85,
        question: q.question,
        answer: q.answer,
        moral: q.moral || "",
        isCloud: true
      }));
    const builtinList = BUILTIN_QAS.map((q) => {
      const loc = q[lang] || q.ro;
      return { id: q.id, tag: q.tag, askedCount: q.askedCount, ...loc, isCloud: false };
    });
    return [...cloudList, ...builtinList];
  }

  function getCombinedPlans() {
    const cloudList = cloudPlans
      .filter((p) => matchesLang(p.lang))
      .map((p) => ({
        id: p.id,
        badge: p.badge || `${(p.days || []).length} Days`,
        title: p.title,
        subtitle: p.subtitle || "",
        days: p.days || [],
        isCloud: true
      }));
    const builtinList = BUILTIN_PLANS.map((p) => {
      const loc = p[lang] || p.ro;
      return { id: p.id, badge: p.badge, ...loc, isCloud: false };
    });
    return [...cloudList, ...builtinList];
  }

  /* ==================== CLOUD API SYNC (NETLIFY, VERCEL OR GITHUB PAGES) ==================== */
  async function loadCloudContent() {
    if (!canUseRemoteApi()) return;
    let loaded = false;

    if (isNativeApp()) {
      try {
        const res = await fetch(`${GH_CLOUD_JSON}?v=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.notes)) cloudNotes = data.notes.map((n) => ({ ...n, isCloud: true }));
          if (Array.isArray(data.daily)) cloudDaily = data.daily.map((d) => ({ ...d, isCloud: true }));
          if (Array.isArray(data.qas)) cloudQas = data.qas.map((q) => ({ ...q, isCloud: true }));
          if (Array.isArray(data.plans)) cloudPlans = data.plans.map((p) => ({ ...p, isCloud: true }));
          if (data.publicConfig) publicConfig = { ...publicConfig, ...data.publicConfig };
          loaded = true;
        }
      } catch (_) {}
    }

    if (!loaded && location.protocol.startsWith("http") && !location.hostname.endsWith("github.io")) {
      try {
        const res = await fetch("/api/notes", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data && data.cloudEnabled) {
            if (Array.isArray(data.notes)) cloudNotes = data.notes.map((n) => ({ ...n, isCloud: true }));
            if (Array.isArray(data.daily)) cloudDaily = data.daily.map((d) => ({ ...d, isCloud: true }));
            if (Array.isArray(data.qas)) cloudQas = data.qas.map((q) => ({ ...q, isCloud: true }));
            if (Array.isArray(data.plans)) cloudPlans = data.plans.map((p) => ({ ...p, isCloud: true }));
            if (data.publicConfig) publicConfig = { ...publicConfig, ...data.publicConfig };
            loaded = true;
          }
        }
      } catch (_) {}
    }

    if (!loaded) {
      try {
        const res = await fetch(`./cloud-content.json?v=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.notes)) cloudNotes = data.notes.map((n) => ({ ...n, isCloud: true }));
          if (Array.isArray(data.daily)) cloudDaily = data.daily.map((d) => ({ ...d, isCloud: true }));
          if (Array.isArray(data.qas)) cloudQas = data.qas.map((q) => ({ ...q, isCloud: true }));
          if (Array.isArray(data.plans)) cloudPlans = data.plans.map((p) => ({ ...p, isCloud: true }));
          if (data.publicConfig) publicConfig = { ...publicConfig, ...data.publicConfig };
        }
      } catch (_) {}
    }

    renderAll();
  }

  async function verifyAdminPass(pass, silent = false) {
    if (!pass || !canUseRemoteApi()) return false;

    // Mode A: GitHub Fine-Grained Token (for GitHub Pages zero-cost CMS!)
    if (/^(ghp_|github_pat_)/i.test(pass)) {
      try {
        const res = await fetch(`https://api.github.com/repos/${GH_REPO}`, {
          headers: { Authorization: `Bearer ${pass}`, Accept: "application/vnd.github+json" }
        });
        if (res.ok) {
          const repo = await res.json();
          if (repo?.permissions?.push) {
            adminBackend = "github";
            adminPassword = pass;
            adminUnlocked = true;
            store.set("nybc_admin_pass", pass);
            adminConfig.apiBaseUrl = publicConfig.apiBaseUrl || "";
            adminConfig.aiInstructions = publicConfig.aiInstructions || adminConfig.aiInstructions || "";
            adminConfig.paymentLinks = publicConfig.paymentLinks || adminConfig.paymentLinks;
            populateAdminConfigForm();
            updateAdminUI();
            updateSupporterUI();
            if (!silent) {
              byId("adminStatus").className = "status-note";
              byId("adminStatus").textContent = "☁️ GitHub Admin conectat — tot ce publici face commit direct pe GitHub Pages!";
            }
            return true;
          }
        }
      } catch (_) {}
    }

    // Mode B: Netlify Admin Password (/api/notes)
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": pass },
        body: JSON.stringify({ action: "verify" })
      });
      if (res.ok) {
        const data = await res.json();
        adminBackend = "netlify";
        adminPassword = pass;
        adminUnlocked = true;
        store.set("nybc_admin_pass", pass);
        if (data.adminConfig) {
          adminConfig = data.adminConfig;
          populateAdminConfigForm();
        }
        updateAdminUI();
        updateSupporterUI();
        if (!silent) {
          byId("adminStatus").className = "status-note";
          byId("adminStatus").textContent = UI[lang].adminUnlocked;
        }
        return true;
      }
    } catch (_) {}

    adminUnlocked = false;
    updateAdminUI();
    if (!silent) {
      byId("adminStatus").className = "status-note error";
      byId("adminStatus").textContent = "Token GitHub (cu permisiune Contents: Read & Write) sau Parolă Admin invalidă.";
    }
    return false;
  }

  function populateAdminConfigForm() {
    if (byId("cfgApiBase")) byId("cfgApiBase").value = adminConfig.apiBaseUrl || publicConfig.apiBaseUrl || "";
    byId("cfgAi").value = adminConfig.aiInstructions || publicConfig.aiInstructions || "";
    byId("cfgLinkRon").value = adminConfig.paymentLinks?.ronUrl || "";
    byId("cfgLinkEur").value = adminConfig.paymentLinks?.eurUrl || "";
    byId("cfgLinkUsd").value = adminConfig.paymentLinks?.usdUrl || "";
    byId("cfgCodes").value = Array.isArray(adminConfig.supporterCodes) ? adminConfig.supporterCodes.join(", ") : "";
  }

  function updateAdminUI() {
    const t = UI[lang];
    byId("adminStateText").textContent = adminUnlocked ? t.adminUnlocked : t.adminLocked;
    byId("adminLoginForm").style.display = adminUnlocked ? "none" : "flex";
    byId("btnAdminLogout").style.display = adminUnlocked ? "inline-flex" : "none";
    byId("btnAdminLogin").textContent = t.adminBtnUnlock;
    byId("btnAdminLogout").textContent = t.adminBtnLogout;
  }

  /* ==================== VIRAL 1080x1350 STORY CARD PNG GENERATOR ==================== */
  function wrapCanvasText(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const next = cur ? cur + " " + w : w;
      if (ctx.measureText(next).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = next;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function downloadStoryCardPng(refText, headline, quoteText, bodyText) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    // Deep forest gradient background
    const g = ctx.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, "#101d18");
    g.addColorStop(0.6, "#1b332a");
    g.addColorStop(1, "#12221c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle gold frame
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, 976, 1246);

    // Top brand eyebrow
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 26px monospace";
    ctx.textAlign = "left";
    ctx.fillText("\"Not your bible chat\" · " + String(refText || "").toUpperCase().slice(0, 38), 100, 145);

    // Headline
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 54px Georgia, serif";
    let y = 245;
    wrapCanvasText(ctx, headline, 880).slice(0, 4).forEach((l) => {
      ctx.fillText(l, 100, y);
      y += 68;
    });

    // Quote
    if (quoteText) {
      y += 22;
      ctx.fillStyle = "#fbbf24";
      ctx.font = "italic 36px Georgia, serif";
      wrapCanvasText(ctx, quoteText, 860).slice(0, 4).forEach((l) => {
        ctx.fillText(l, 118, y);
        y += 50;
      });
    }

    // Body commentary
    y += 30;
    ctx.fillStyle = "rgba(246, 242, 234, 0.9)";
    ctx.font = "400 33px sans-serif";
    wrapCanvasText(ctx, bodyText, 880).slice(0, 8).forEach((l) => {
      ctx.fillText(l, 100, y);
      y += 48;
    });

    // Footer signature
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.moveTo(100, 1140);
    ctx.lineTo(980, 1140);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText("Constantin Daniel Ziegler", 100, 1196);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "600 23px monospace";
    ctx.fillText("20+ YRS COUNSELING · 5 LEI / 1 € / 1 $", 100, 1236);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "500 22px monospace";
    ctx.fillText("not-your-church-org.github.io/not-your-bible-chat", 100, 1272);

    const link = document.createElement("a");
    link.download = "not-your-bible-chat-story.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  /* ==================== MOOD CHECK-IN, BREATH RITUAL & VERSE FINDER ==================== */
  function renderMoods() {
    const pillsEl = byId("moodPills");
    const resEl = byId("moodResult");
    if (!pillsEl) return;
    pillsEl.innerHTML = "";

    MOODS.forEach((m) => {
      const loc = m[lang] || m.ro;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mood-pill" + (activeMoodId === m.id ? " active" : "");
      b.textContent = `${m.emoji} ${loc.label}`;
      b.addEventListener("click", () => {
        activeMoodId = m.id;
        renderMoods();
      });
      pillsEl.appendChild(b);
    });

    const chosen = MOODS.find((m) => m.id === activeMoodId);
    if (!chosen) {
      resEl.style.display = "none";
      return;
    }
    const loc = chosen[lang] || chosen.ro;
    resEl.style.display = "block";
    resEl.innerHTML = `
      <span class="eyebrow">${chosen.emoji} ${esc(loc.ref)}</span>
      <p style="font-family:var(--font-serif);font-style:italic;font-size:1.05rem;margin:10px 0 8px;">${esc(loc.verse)}</p>
      <p style="font-size:0.9rem;color:var(--ink-soft);margin-bottom:12px;">${esc(loc.note)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-gold btn-sm" id="btnMoodChat">${esc(UI[lang].discussBtn)}</button>
        <button type="button" class="btn btn-outline btn-sm" id="btnMoodPng">${esc(UI[lang].cardPngBtn)}</button>
      </div>
    `;
    resEl.querySelector("#btnMoodChat").addEventListener("click", () => {
      switchTab("chat");
      sendQuestion(loc.prompt);
    });
    resEl.querySelector("#btnMoodPng").addEventListener("click", () => {
      downloadStoryCardPng(loc.ref, loc.label, loc.verse, loc.note);
    });
  }

  function renderVerses() {
    const listEl = byId("versesList");
    if (!listEl) return;
    const u = ex();
    const q = normalize((byId("verseSearch")?.value || "").trim());

    const rail = byId("verseFilterRail");
    if (rail) {
      rail.innerHTML = "";
      const filters = [
        { id: "all", label: u.vAll },
        ...(customVerses.length ? [{ id: "mine", label: `${u.vMine} (${customVerses.length})` }] : [])
      ];
      if (verseFilter === "mine" && !customVerses.length) verseFilter = "all";
      filters.forEach((f) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-pill" + (verseFilter === f.id ? " active" : "");
        b.textContent = f.label;
        b.addEventListener("click", () => {
          verseFilter = f.id;
          renderVerses();
        });
        rail.appendChild(b);
      });
    }

    listEl.innerHTML = "";

    const personalItems = customVerses.map((v) => ({
      custom: true,
      id: v.id,
      cat: u.myVerseTag,
      ref: v.ref,
      text: v.text,
      note: v.note || ""
    }));
    const editorialItems = VERSES.map((v) => {
      const loc = v[lang] || v.ro;
      return { custom: false, cat: loc.cat, ref: loc.ref, text: loc.text, note: loc.note };
    });

    const items = (verseFilter === "mine" ? personalItems : [...personalItems, ...editorialItems]).filter(
      (it) => !q || normalize(`${it.cat} ${it.ref} ${it.text} ${it.note}`).includes(q)
    );

    if (!items.length) {
      listEl.innerHTML = `<div class="card card-cream" style="color:var(--muted);">${esc(u.jNoResults)}</div>`;
      return;
    }

    items.forEach((loc) => {
      const card = document.createElement("article");
      card.className = "card" + (loc.custom ? " custom-item-card" : "");
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="eyebrow">${esc(loc.cat)}</span>
          <strong style="font-family:var(--font-mono);font-size:0.75rem;color:var(--sage);">${esc(loc.ref)}</strong>
        </div>
        <p style="font-family:var(--font-serif);font-style:italic;font-size:1.04rem;margin-bottom:8px;">${esc(loc.text)}</p>
        ${loc.note ? `<p style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:12px;">${esc(loc.note)}</p>` : ""}
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" class="btn btn-dark btn-sm btn-v-chat">${esc(UI[lang].discussBtn)}</button>
          <button type="button" class="btn btn-outline btn-sm btn-v-audio">🔊</button>
          <button type="button" class="btn btn-outline btn-sm btn-v-png">📸 PNG</button>
          ${loc.custom ? `<button type="button" class="btn btn-outline btn-sm btn-v-edit">${esc(u.jEdit)}</button><button type="button" class="btn btn-danger btn-sm btn-v-del">${esc(UI[lang].deleteBtn)}</button>` : ""}
        </div>
      `;
      card.querySelector(".btn-v-chat").addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(`${loc.ref}: ${loc.text}`);
      });
      card.querySelector(".btn-v-audio").addEventListener("click", () => speakText(`${loc.ref}. ${loc.text} ${loc.note}`));
      card.querySelector(".btn-v-png").addEventListener("click", () => downloadStoryCardPng(loc.ref, loc.cat, loc.text, loc.note));
      if (loc.custom) {
        card.querySelector(".btn-v-edit").addEventListener("click", () => {
          const form = byId("customVerseForm");
          if (!form) return;
          form.style.display = "block";
          byId("cvEditId").value = String(loc.id);
          byId("cvRef").value = loc.ref;
          byId("cvText").value = loc.text;
          byId("cvNote").value = loc.note;
          byId("cvSaveBtn").textContent = u.jUpdate;
          byId("cvRef").focus();
        });
        card.querySelector(".btn-v-del").addEventListener("click", () => {
          customVerses = customVerses.filter((x) => x.id !== loc.id);
          store.set("nybc_custom_verses", customVerses);
          renderVerses();
        });
      }
      listEl.appendChild(card);
    });
  }

  function applyTheme(isDark) {
    darkMode = Boolean(isDark);
    store.set("nybc_dark", darkMode);
    document.documentElement.classList.toggle("dark", darkMode);
    const t = UI[lang];
    if (byId("btnThemeToggle")) byId("btnThemeToggle").textContent = darkMode ? t.lightModeBtn : t.darkModeBtn;
    if (byId("btnMobTheme")) byId("btnMobTheme").textContent = darkMode ? "☀️" : "🌙";
  }

  function stopBreath() {
    if (breathTimer) {
      clearInterval(breathTimer);
      breathTimer = null;
    }
    breathLeft = 60;
    const orb = byId("breathOrb");
    if (orb) {
      orb.classList.remove("inhale", "hold", "exhale");
      orb.textContent = "60s";
    }
    if (byId("breathCue")) byId("breathCue").textContent = "";
    if (byId("btnBreathToggle")) byId("btnBreathToggle").textContent = UI[lang].breathStart;
  }

  function toggleBreath() {
    if (breathTimer) {
      stopBreath();
      return;
    }
    breathLeft = 60;
    const orb = byId("breathOrb");
    const cue = byId("breathCue");
    byId("btnBreathToggle").textContent = UI[lang].breathStop;

    const tick = () => {
      const elapsed = 60 - breathLeft;
      const phase = elapsed % 14;
      orb.classList.remove("inhale", "hold", "exhale");
      if (phase < 4) {
        orb.classList.add("inhale");
        cue.textContent = UI[lang].breathInhale;
      } else if (phase < 8) {
        orb.classList.add("hold");
        cue.textContent = UI[lang].breathHold;
      } else {
        orb.classList.add("exhale");
        cue.textContent = UI[lang].breathExhale;
      }
      orb.textContent = `${breathLeft}s`;
      if (breathLeft <= 0) {
        stopBreath();
        cue.textContent = "✓ 60s";
        return;
      }
      breathLeft -= 1;
    };
    tick();
    breathTimer = setInterval(tick, 1000);
  }

  /* ==================== RENDERERS: TODAY ==================== */
  function renderDailyCard() {
    const items = getDailyItems();
    const item = items[dailyIdx % items.length];
    if (!item) return;

    byId("dailyVerseRef").textContent = (item.isCloud ? "☁️ " : "") + (item.ref || "Reflecția zilei");
    byId("dailyVerseTitle").textContent = item.title;
    byId("dailyVerseQuote").textContent = item.verse || "";
    byId("dailyVerseQuote").style.display = item.verse ? "block" : "none";
    byId("dailyVerseBody").textContent = item.body;
    byId("btnDailyDiscuss").dataset.prompt = item.prompt || item.title;
    byId("btnListenDaily").textContent = speakingNow ? UI[lang].stopBtn : UI[lang].listenBtn;
  }

  function renderLenses() {
    const tabsEl = byId("lensTabs");
    const boxEl = byId("lensShowcase");
    tabsEl.innerHTML = "";

    LENSES.forEach((lens, idx) => {
      const loc = lens[lang] || lens.ro;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lens-tab" + (idx === activeLensIdx ? " active" : "");
      btn.textContent = loc.label;
      btn.addEventListener("click", () => {
        activeLensIdx = idx;
        renderLenses();
      });
      tabsEl.appendChild(btn);
    });

    const active = LENSES[activeLensIdx][lang] || LENSES[activeLensIdx].ro;
    boxEl.innerHTML = `
      <div>
        <span class="eyebrow">${esc(active.label)}</span>
        <h3 style="font-size:1.3rem;margin:10px 0 8px;">${esc(active.title)}</h3>
        <p style="color:var(--muted);font-size:0.9rem;">${esc(active.desc)}</p>
      </div>
      <div class="lens-prompts">
        ${active.prompts
          .map(
            (p) =>
              `<button type="button" class="lens-prompt-btn" data-ask="${esc(p)}"><span>${esc(p)}</span><span>→</span></button>`
          )
          .join("")}
      </div>
    `;

    boxEl.querySelectorAll("[data-ask]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(btn.dataset.ask);
      });
    });
  }

  function renderStudyPlans() {
    const t = UI[lang];
    const grid = byId("studyPlansGrid");
    grid.innerHTML = "";

    getCombinedPlans().forEach((plan) => {
      const card = document.createElement("article");
      card.className = "plan-card-item";
      card.innerHTML = `
        <div>
          <span class="eyebrow">${plan.isCloud ? "☁️ " : ""}${esc(plan.badge)}</span>
          <h3 style="margin-top:9px;">${esc(plan.title)}</h3>
          <p style="margin-top:6px;">${esc(plan.subtitle)}</p>
        </div>
        <div>
          <button type="button" class="btn btn-dark btn-sm">${esc(t.openPlanBtn)}</button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", () => openPlanModal(plan));
      grid.appendChild(card);
    });
  }

  function openPlanModal(plan) {
    byId("modalPlanBadge").textContent = plan.badge;
    byId("modalPlanTitle").textContent = plan.title;
    const body = byId("modalPlanBody");
    body.innerHTML = "";

    (plan.days || []).forEach((d) => {
      const box = document.createElement("div");
      box.className = "card card-cream";
      box.innerHTML = `
        <div style="font-family:var(--font-mono);font-size:0.7rem;font-weight:800;color:var(--coral);text-transform:uppercase;">Day ${esc(d.day)}${d.ref ? " · " + esc(d.ref) : ""}</div>
        <h3 style="font-size:1.1rem;margin:4px 0 8px;">${esc(d.title)}</h3>
        <p style="font-size:0.9rem;color:var(--ink-soft);white-space:pre-line;">${esc(d.body)}</p>
        ${d.prompt ? `<p style="font-size:0.84rem;color:var(--sage);font-weight:700;margin-top:10px;">✦ ${esc(d.prompt)}</p>` : ""}
        <div style="margin-top:12px;">
          <button type="button" class="btn btn-gold btn-sm">${esc(UI[lang].discussBtn)}</button>
        </div>
      `;
      box.querySelector("button").addEventListener("click", () => {
        byId("planModal").classList.remove("open");
        switchTab("chat");
        sendQuestion(d.prompt || d.title);
      });
      body.appendChild(box);
    });

    byId("planModal").classList.add("open");
  }

  /* ==================== CHAT ENGINE ==================== */
  function hasUnlimitedAI() {
    if (serverStatus.loaded) return Boolean(serverStatus.plan === "premium" || adminUnlocked || settings.geminiKey);
    return Boolean(supporter.active || adminUnlocked || settings.geminiKey);
  }

  function remainingFreeAI() {
    if (serverStatus.loaded) return Math.max(0, serverStatus.remaining);
    if (dailyUsage.date !== todayKey()) {
      dailyUsage = { date: todayKey(), count: 0 };
      store.set("nybc_ai_usage", dailyUsage);
    }
    return Math.max(0, FREE_DAILY_AI_LIMIT - dailyUsage.count);
  }

  function updateSupporterUI() {
    const t = UI[lang];
    const pill = byId("chatQuotaPill");

    if (adminUnlocked) {
      pill.textContent = t.quotaAdmin;
      pill.className = "quota-pill pro";
    } else if (isNativeApp()) {
      pill.textContent = "✓ AI Live 24/7";
      pill.className = "quota-pill pro";
    } else if (supporter.active) {
      pill.textContent = t.quotaUnlimited;
      pill.className = "quota-pill pro";
    } else {
      const left = remainingFreeAI();
      pill.textContent = t.quotaFree.replace("{left}", String(left));
      pill.className = "quota-pill";
    }

    if (isNativeApp()) {
      const nativeCopy = {
        ro: {
          nav: "Comunitate",
          mobNav: "Info",
          brandSub: "20+ ani Counseling · RO · EN · DE",
          title: "\"Not your bible chat\" — Despre & Setări",
          sub: "Construit din pasiune, nu pentru bani — 20+ ani de consiliere umană & teologie fără dogmatism.",
          mTitle: "Construit din pasiune & 20+ ani de consiliere umană",
          mDesc: "\"Not your bible chat\" a fost creat de Constantin Daniel Ziegler (M.A. Teologie, Friedensau · 20+ ani de consiliere) ca o alternativă onestă și caldă la instituțiile religioase rigide. În această ediție mobilă ai acces liber la chatul din bibliotecă, reflecțiile zilnice, planurile ghidate și jurnalul privat — fără reclame."
        },
        en: {
          nav: "Community",
          mobNav: "About",
          brandSub: "20+ yrs Counseling · RO · EN · DE",
          title: "\"Not your bible chat\" — About & Settings",
          sub: "Built out of passion, not for profit — 20+ years of hands-on counseling & honest theology.",
          mTitle: "Built out of passion & 20+ years of human counseling",
          mDesc: "Created by Constantin Daniel Ziegler (M.A. Theology, Friedensau · 20+ years counseling) as an honest, compassionate alternative to rigid religious institutions. This mobile edition gives you open access to 24/7 AI chat, daily reflections, guided plans, and your private journal — completely ad-free."
        },
        de: {
          nav: "Community",
          mobNav: "Info",
          brandSub: "20+ J. Beratung · RO · EN · DE",
          title: "\"Not your bible chat\" — Über & Einstellungen",
          sub: "Aus Leidenschaft gebaut, nicht für Geld — 20+ Jahre Beratung & ehrliche Theologie.",
          mTitle: "Aus Leidenschaft & 20+ Jahren Beratung gebaut",
          mDesc: "Erstellt von Constantin Daniel Ziegler (M.A. Theologie, Friedensau · 20+ Jahre Beratung) als ehrliche, warme Alternative zu starren kirchlichen Strukturen. Diese mobile Edition bietet offenen Zugang zu 24/7 AI-Chat, täglichen Impulsen, Plänen und deinem privaten Tagebuch — ganz ohne Werbung."
        }
      }[lang] || {};
      if (byId("sideNavSupporter")) byId("sideNavSupporter").textContent = nativeCopy.nav;
      if (byId("mobNavSupporter")) byId("mobNavSupporter").textContent = nativeCopy.mobNav;
      if (byId("mobBrandSub")) byId("mobBrandSub").textContent = nativeCopy.brandSub;
      if (byId("supporterTitle")) byId("supporterTitle").textContent = nativeCopy.title;
      if (byId("supporterSub")) byId("supporterSub").textContent = nativeCopy.sub;
      if (byId("nativeMissionTitle")) byId("nativeMissionTitle").textContent = nativeCopy.mTitle;
      if (byId("nativeMissionDesc")) byId("nativeMissionDesc").textContent = nativeCopy.mDesc;
    }

    byId("supporterActivePill").style.display = supporter.active ? "inline-flex" : "none";
    if (supporter.active) {
      byId("sideMiniTitle").textContent = t.supporterActiveBadge;
    } else {
      byId("sideMiniTitle").textContent = t.supporterMiniTitle;
    }

    // Update multi-currency pricing display (5 lei / 1 € / 1 $)
    const cur = CURRENCIES[selectedCurrency];
    byId("freeTierPrice").textContent = cur.free;
    byId("proPriceBig").textContent = cur.label;
    byId("btnSubscribeNow").textContent = t.subscribeBtn.replace("{price}", cur.label);
    document.querySelectorAll(".curr-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.curr === selectedCurrency);
    });
  }

  function findLocalMatch(query) {
    const q = normalize(query);
    const words = q.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

    // 1. Founder's own published notes & Q&As FIRST
    let bestCustom = null;
    let bestScore = 0;

    getCombinedNotes().forEach((item) => {
      if (!matchesLang(item.lang)) return;
      const hay = normalize([item.title, item.ref, item.keywords, item.joke].join(" "));
      let score = 0;
      if (item.title && q.includes(normalize(item.title))) score += 7;
      String(item.keywords || "")
        .split(",")
        .map((k) => normalize(k.trim()))
        .filter(Boolean)
        .forEach((kw) => {
          if (q.includes(kw)) score += 5;
        });
      words.forEach((w) => {
        if (hay.includes(w)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        bestCustom = { ref: item.ref || "Constantin Ziegler", text: item.joke, moral: item.moral || "" };
      }
    });

    getCombinedQAs().forEach((qa) => {
      const hay = normalize([qa.question, qa.tag, qa.answer].join(" "));
      let score = 0;
      if (qa.question && q.includes(normalize(qa.question.slice(0, 28)))) score += 7;
      words.forEach((w) => {
        if (hay.includes(w)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        bestCustom = { ref: qa.tag, text: qa.answer, moral: qa.moral || "" };
      }
    });

    if (bestCustom && bestScore >= 3) return bestCustom;

    // 2. Built-in trilingual library
    let bestTopic = null;
    let topicScore = 0;
    BUILTIN_TOPICS.forEach((topic) => {
      const loc = topic[lang] || topic.ro;
      let score = 0;
      topic.keywords.forEach((kw) => {
        if (q.includes(normalize(kw))) score += 4;
      });
      const hay = normalize([loc.title, loc.ref, loc.joke].join(" "));
      words.forEach((w) => {
        if (hay.includes(w)) score += 1;
      });
      if (score > topicScore) {
        topicScore = score;
        bestTopic = loc;
      }
    });

    if (bestTopic && topicScore >= 3) {
      return { ref: `${bestTopic.title} · ${bestTopic.ref}`, text: bestTopic.joke, moral: bestTopic.moral };
    }

    // 3. Verses (editorial + user custom verses) & guided plans for offline resilience
    let bestExtra = null;
    let extraScore = 0;
    VERSES.forEach((v) => {
      const loc = v[lang] || v.ro;
      const hay = normalize([loc.cat, loc.ref, loc.text, loc.note].join(" "));
      const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1.5 : 0), 0);
      if (hits > extraScore) {
        extraScore = hits;
        bestExtra = { ref: `${loc.ref} · ${loc.cat}`, text: `${loc.text}\n\n${loc.note}`, moral: "" };
      }
    });
    customVerses.forEach((v) => {
      const hay = normalize([v.ref, v.text, v.note || ""].join(" "));
      const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1.5 : 0), 0);
      if (hits > extraScore) {
        extraScore = hits;
        bestExtra = { ref: v.ref, text: v.note ? `${v.text}\n\n${v.note}` : v.text, moral: "" };
      }
    });
    getCombinedPlans().forEach((p) => {
      const hay = normalize([p.title, p.desc, ...(p.days || [])].join(" "));
      const hits = words.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
      if (hits > extraScore) {
        extraScore = hits;
        bestExtra = { ref: p.title, text: `${p.desc}${(p.days && p.days[0]) ? `\n\n${p.days[0]}` : ""}`, moral: "" };
      }
    });
    if (bestExtra && extraScore >= 1.5) return bestExtra;
    return null;
  }

  async function askLiveAI(question) {
    if (!hasUnlimitedAI() && remainingFreeAI() <= 0) {
      return { limitHit: true };
    }

    const recentMessages = chatHistory
      .filter((m) => m.id !== "typing" && m.id !== "welcome" && m.text)
      .slice(-10)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: String(m.text) }));
    if (!recentMessages.length || recentMessages[recentMessages.length - 1].role !== "user" || recentMessages[recentMessages.length - 1].content !== question) {
      recentMessages.push({ role: "user", content: question });
    }

    if (!settings.geminiKey && canUseRemoteApi()) {
      trackMetric("chat_sent");
      const payload = JSON.stringify({
        messages: recentMessages,
        lang,
        tone: settings.humor === "counseling" ? "gentle" : "playful"
      });
      let res = await fetch(apiEndpoint("/api/chat"), {
        method: "POST",
        headers: await netlifyApiHeaders(),
        body: payload
      });
      if (res.status === 401) {
        nybcToken = "";
        store.set("nybc_token", "");
        await syncServerStatus(true);
        res = await fetch(apiEndpoint("/api/chat"), {
          method: "POST",
          headers: await netlifyApiHeaders(),
          body: payload
        });
      }
      if (res.status === 429) {
        serverStatus.loaded = true;
        serverStatus.remaining = 0;
        updateSupporterUI();
        syncServerStatus();
        return { limitHit: true };
      }
      if (res.ok) {
        const remHdr = res.headers.get("x-nybc-remaining");
        if (remHdr != null && remHdr !== "" && Number.isFinite(Number(remHdr))) {
          serverStatus.loaded = true;
          serverStatus.remaining = Number(remHdr);
        }
        const replyText = (await res.text()).trim();
        if (replyText) {
          if (!serverStatus.loaded && !hasUnlimitedAI()) {
            dailyUsage.count += 1;
            store.set("nybc_ai_usage", dailyUsage);
          }
          updateSupporterUI();
          schedulePremiumSync();
          return {
            ref: res.headers.get("x-nybc-crisis") === "1" ? "Crisis Help" : "Not Your Bible Chat · AI",
            text: replyText,
            moral: ""
          };
        }
      }
    }

    if (settings.geminiKey) {
      const langName = lang === "ro" ? "Romanian" : lang === "de" ? "German" : "English";
      const sys = `You are Constantin Daniel Ziegler (20+ years counseling, M.A. Theology, Founder of "Not Your Church"). Reply in ${langName} with sparkling humor, warm self-irony, playful sarcasm at rigid religious pomp (never cruel to people), radical tolerance, optimism, and honest historical Bible context.`;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(settings.geminiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents: [{ role: "user", parts: [{ text: question }] }]
        })
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { ref: "Gemini AI · Constantin Ziegler", text, moral: "" };
      }
    }

    return null;
  }

  async function generateReply(question) {
    const localMatch = findLocalMatch(question);
    const markOffline = (m) => ({ ...m, offline: true, moral: m.moral || "" });
    const offlineFallbackVerse = () => {
      const v = VERSES[Math.floor(Date.now() / 86400e3) % Math.max(1, VERSES.length)];
      if (!v) return null;
      const loc = v[lang] || v.ro;
      return markOffline({ ref: `${loc.ref} · ${loc.cat}`, text: `${loc.text}\n\n${loc.note}`, moral: "" });
    };

    if (!navigator.onLine || settings.aiMode === "offline") {
      if (localMatch) return markOffline(localMatch);
      const fb = offlineFallbackVerse();
      if (fb) return fb;
    } else if (settings.aiMode === "ai") {
      try {
        const aiRes = await askLiveAI(question);
        if (aiRes?.limitHit) {
          return { ref: "Premium", text: UI[lang].quotaLimitTitle + "\n\n" + UI[lang].quotaLimitBody, moral: "" };
        }
        if (aiRes) return aiRes;
      } catch (_) {}
      if (localMatch) return markOffline(localMatch);
      const fb = offlineFallbackVerse();
      if (fb) return fb;
    } else {
      if (localMatch) return markOffline(localMatch);
      try {
        const aiRes = await askLiveAI(question);
        if (aiRes?.limitHit) {
          return { ref: "Premium", text: UI[lang].quotaLimitTitle + "\n\n" + UI[lang].quotaLimitBody, moral: "" };
        }
        if (aiRes) return aiRes;
      } catch (_) {}
      const fb = offlineFallbackVerse();
      if (fb) return fb;
    }

    return {
      ref: "\"Not your bible chat\" · Humor & Grace",
      text:
        lang === "ro"
          ? `Excelentă întrebare despre „${question}”! Teologii se ceartă de vreo 2.000 de ani pe detalii, uneori cu fețe mult prea încruntate, dar regula noastră de aur e simplă și optimistă: dacă un răspuns te face mai liber, mai tolerant, mai plin de dragoste și îți aduce un zâmbet — ești pe drumul bun (fără aprobare de la niciun comitet).`
          : lang === "de"
          ? `Großartige Frage zu „${question}“! Theologen streiten seit 2.000 Jahren mit viel zu ernsten Gesichtern darüber, aber unsere goldene Regel ist herrlich einfach: Wenn eine Antwort dich freier, liebevoller, toleranter macht und dir ein Lächeln schenkt, bist du goldrichtig — ganz ohne Kirchenstempel.`
          : `Brilliant question about “${question}”! Theologians have argued about these things for 2,000 years with way too many furrowed brows, so here’s our joyful rule of thumb: if an answer leaves you freer, kinder, more tolerant, and smiling — you’re on the right track, no committee stamp required.`,
      moral: UI[lang].welcomeMoral
    };
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    if (speakingNow) {
      window.speechSynthesis.cancel();
      speakingNow = false;
      renderDailyCard();
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "ro" ? "ro-RO" : lang === "de" ? "de-DE" : "en-US";
    u.onend = () => {
      speakingNow = false;
      renderDailyCard();
    };
    speakingNow = true;
    renderDailyCard();
    window.speechSynthesis.speak(u);
  }

  function renderStarterChips() {
    const bar = byId("starterChips");
    bar.innerHTML = "";
    const cloudChips = getCombinedNotes()
      .filter((n) => matchesLang(n.lang))
      .slice(0, 3)
      .map((n) => n.title);
    const builtinChips = BUILTIN_TOPICS.slice(0, 6).map((t) => (t[lang] || t.ro).title);
    [...cloudChips, ...builtinChips].slice(0, 8).forEach((label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "starter-chip";
      b.textContent = label;
      b.addEventListener("click", () => sendQuestion(label));
      bar.appendChild(b);
    });
  }

  const seenChatIds = new Set();

  function renderChat() {
    const box = byId("chatMessages");
    box.innerHTML = "";
    const t = UI[lang];

    const msgs = chatHistory.length
      ? chatHistory
      : [{ id: "welcome", role: "bot", ref: "Constantin Ziegler · 20+ yrs counseling", text: t.welcomeMsg, moral: t.welcomeMoral, reactions: {} }];

    let enterIdx = 0;
    msgs.forEach((m) => {
      const row = document.createElement("div");
      row.className = `msg-row ${m.role}`;

      // Animate only freshly added messages so re-renders (reactions, etc.) stay calm.
      const isTyping = m.id === "typing";
      if (isTyping) row.classList.add("typing");
      if (isTyping || !seenChatIds.has(m.id)) {
        row.classList.add("enter");
        row.style.setProperty("--i", enterIdx++);
        if (!isTyping) seenChatIds.add(m.id);
      }

      if (m.role === "bot") {
        const av = document.createElement("img");
        av.src = "pastor.jpg";
        av.alt = "Constantin Ziegler";
        av.className = "msg-avatar";
        row.appendChild(av);
      }

      const bubble = document.createElement("div");
      bubble.className = "bubble" + (m.offline ? " offline" : "");
      if (m.ref) {
        const refEl = document.createElement("div");
        refEl.className = "bubble-ref";
        refEl.textContent = m.ref;
        bubble.appendChild(refEl);
      }
      const bodyEl = document.createElement("div");
      bodyEl.className = "bubble-body";
      bodyEl.textContent = m.text;
      bubble.appendChild(bodyEl);

      if (isTyping) {
        const dots = document.createElement("span");
        dots.className = "typing-dots";
        dots.innerHTML = "<i></i><i></i><i></i>";
        bubble.appendChild(dots);
      }

      if (m.moral) {
        const moralEl = document.createElement("div");
        moralEl.className = "bubble-moral";
        moralEl.textContent = `${t.moralPrefix}${m.moral}`;
        bubble.appendChild(moralEl);
      }
      if (m.offline) {
        const offEl = document.createElement("div");
        offEl.className = "bubble-offline-note";
        offEl.textContent = ex().offlineNote;
        bubble.appendChild(offEl);
      }

      if (m.role === "bot" && m.id !== "typing") {
        const actions = document.createElement("div");
        actions.className = "bubble-actions";
        ["😂", "🙏", "☕"].forEach((em) => {
          const c = document.createElement("button");
          c.type = "button";
          const active = Boolean(m.reactions && m.reactions[em]);
          c.className = "react-chip" + (active ? " active" : "");
          c.textContent = active ? `${em} 1` : em;
          c.addEventListener("click", () => {
            if (!m.reactions) m.reactions = {};
            m.reactions[em] = !m.reactions[em];
            if (m.id !== "welcome") store.set("nybc_chat", chatHistory);
            renderChat();
          });
          actions.appendChild(c);
        });

        const listen = document.createElement("button");
        listen.type = "button";
        listen.className = "react-chip";
        listen.textContent = "🔊";
        listen.addEventListener("click", () => speakText(m.text));
        actions.appendChild(listen);

        const saveJ = document.createElement("button");
        saveJ.type = "button";
        saveJ.className = "react-chip";
        saveJ.textContent = ex().saveToJournal;
        saveJ.addEventListener("click", () => {
          journalEntries.unshift({
            id: "j-" + Date.now(),
            date: todayKey(),
            title: m.ref ? String(m.ref).slice(0, 120) : "",
            cat: "chat",
            text: `${m.text}${m.moral ? `\n— ${m.moral}` : ""}`
          });
          store.set("nybc_journal", journalEntries);
          renderJournal();
          saveJ.textContent = ex().savedToJournal;
          setTimeout(() => (saveJ.textContent = ex().saveToJournal), 1500);
        });
        actions.appendChild(saveJ);

        const share = document.createElement("button");
        share.type = "button";
        share.className = "react-chip";
        share.textContent = t.shareBtn;
        share.addEventListener("click", async () => {
          const txt = `${m.ref ? m.ref + "\n" : ""}${m.text}${m.moral ? "\n— " + m.moral : ""}\n("Not your bible chat" · Constantin Ziegler)`;
          try {
            await navigator.clipboard.writeText(txt);
            share.textContent = t.copiedBtn;
            setTimeout(() => (share.textContent = UI[lang].shareBtn), 1300);
          } catch (_) {}
        });
        actions.appendChild(share);
        bubble.appendChild(actions);
      }

      row.appendChild(bubble);
      box.appendChild(row);
    });

    requestAnimationFrame(() => {
      box.scrollTop = box.scrollHeight;
    });
  }

  const CRISIS_IDIOMS = [
    /\b(ma omor|mor|murit|mori)\s+de\s+ras\b/g,
    /\b(omor|omoara)\s+timpul\b/g,
    /\b(dying|die|died)\s+(of\s+laughter|laughing)\b/g,
    /\b(kill|killing)\s+time\b/g,
    /\b(lache?\s+mich\s+tot|tot\s*lachen|zum\s+sterben\s+schon)\b/g
  ];
  const CRISIS_EXPLICIT = [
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
    /\b(ich\s+)?(kann einfach nicht mehr|halte es nicht mehr aus|bin suizidal|suizidgedanken|denke an suizid|an selbstmord denken|keinen grund mehr zu leben|besser tot|lebensmude)\b/
  ];
  const CRISIS_WORD = /\b(suicid[a-z]*|sinucid[a-z]*|suizid[a-z]*|selbstmord[a-z]*)\b/;
  const CRISIS_FIRST_PERSON = /\b(i|i'm|im|i've|ive|me|myself|eu|ma|imi|mi-as|ich|mich|mir)\b/;
  const CRISIS_THIRD_PERSON = /\b(my friend|a friend|someone|he|she|they|judas|saul|samson|ahithophel|prieten[a-z]*|cineva|el|ea|mein freund|eine freundin|jemand)\b/;

  function isClientCrisis(raw) {
    let clean = normalize(raw).replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim();
    if (!clean) return false;
    CRISIS_IDIOMS.forEach((re) => { clean = clean.replace(re, " "); });
    clean = clean.replace(/\s+/g, " ").trim();
    if (!clean) return false;
    if (CRISIS_EXPLICIT.some((re) => re.test(clean))) return true;
    if (CRISIS_WORD.test(clean)) {
      const words = clean.split(/[^a-z0-9']+/).filter(Boolean);
      if (words.length <= 2) return true;
      if (words.length <= 3 && /\b(help|ajutor|hilfe|now|acum|jetzt|please|te rog|bitte)\b/.test(clean)) return true;
      if (CRISIS_FIRST_PERSON.test(clean) && !CRISIS_THIRD_PERSON.test(clean)) return true;
    }
    return false;
  }

  function buildCrisisReply(code) {
    if (code === "ro") {
      return {
        ref: "Resurse imediate de criză (gratuit & confidențial)",
        text: "Îmi pare sincer rău că treci prin asta. Nu ești singur și meriți sprijin uman real chiar acum — nu un răspuns AI.\n\n• România & UE: sună la 112 (urgențe) sau 0800 801 200 (Alianța Română de Prevenție a Suicidului)\n• SUA & Canada: sună sau trimite SMS la 988 (24/7)\n• Germania: TelefonSeelsorge 0800 111 0 111 (gratuit, 24/7)\n\nTe rog sună una dintre aceste linii sau scrie unui om de încredere chiar acum.",
        moral: "Acest mesaj nu a consumat din limita ta zilnică și nu a fost trimis către AI."
      };
    }
    if (code === "de") {
      return {
        ref: "Sofortige Krisenhilfe (kostenlos & vertraulich)",
        text: "Es tut mir sehr leid, dass du gerade so etwas Schweres durchmachst. Du bist nicht allein — bitte wende dich jetzt sofort an echte menschliche Hilfe, nicht an eine KI:\n\n• Deutschland: TelefonSeelsorge 0800 111 0 111 oder 0800 111 0 222 (kostenlos, 24/7)\n• EU / Notfall: 112\n• USA & Kanada: 988 anrufen oder SMS senden (24/7)\n\nBitte ruf jetzt dort an oder kontaktiere jemanden, dem du vertraust.",
        moral: "Diese Nachricht wurde nicht an eine KI gesendet und zählt nicht zu deinem Limit."
      };
    }
    return {
      ref: "Immediate Crisis Support (Free & Confidential)",
      text: "I’m deeply sorry you’re carrying this right now. You are not alone, and you deserve real human care immediately — not an AI response.\n\n• US & Canada: Call or text 988 (Suicide & Crisis Lifeline, 24/7)\n• EU & Romania: Call 112 (Emergency) or 0800 801 200 (Romania)\n• Germany: Call TelefonSeelsorge 0800 111 0 111 (24/7)\n\nPlease reach out to one of these lifelines or someone you trust right now.",
      moral: "This message did not go to AI and did not use your daily quota."
    };
  }

  function updateChatSafetyBar() {
    const el = byId("chatSafetyNotice");
    if (!el) return;
    if (lang === "ro") {
      el.innerHTML = 'Răspunsuri din bibliotecă, nu de la un AI · Nu este psihoterapie sau act medical · Ajutor de criză: <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (RO/UE)</a> · <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (SUA/CA)</a> · <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a>';
    } else if (lang === "de") {
      el.innerHTML = 'Antworten aus der Bibliothek, nicht von einer KI · Keine Psychotherapie · Krisenhilfe: <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a> · <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (EU)</a> · <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (US/CA)</a>';
    } else {
      el.innerHTML = 'Answers come from a library, not an AI · Not psychotherapy or medical care · Crisis help: <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (US/CA)</a> · <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (EU/RO)</a> · <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a>';
    }
  }

  const DEEP_LINK_PROMPTS = {
    doubt: {
      en: "Is it okay to doubt God? Why does God feel silent sometimes?",
      ro: "E în regulă să mă îndoiesc de Dumnezeu? De ce pare Dumnezeu tăcut uneori?",
      de: "Darf ich an Gott zweifeln? Warum fühlt sich Gott manchmal still an?"
    },
    church_hurt: {
      en: "I was hurt by church. Where do I start without losing my soul?",
      ro: "Am fost rănit de biserică. De unde încep fără să-mi pierd sufletul?",
      de: "Die Kirche hat mich verletzt. Wo fange ich an, ohne mich selbst zu verlieren?"
    },
    anxious: {
      en: "I’m feeling anxious tonight — what does the Bible actually say about fear and peace?",
      ro: "Mă simt anxios în seara asta — ce spune de fapt Biblia despre frică și liniște?",
      de: "Ich fühle mich heute ängstlich — was sagt die Bibel wirklich über Angst und Frieden?"
    },
    grief: {
      en: "How do I pray when I feel nothing or I’m grieving?",
      ro: "Cum mă rog când nu simt nimic sau trec prin durere?",
      de: "Wie bete ich, wenn ich nichts fühle oder traure?"
    },
    purpose: {
      en: "Help me understand a difficult Bible passage in its real historical context.",
      ro: "Ajută-mă să înțeleg un pasaj greu din Biblie în contextul lui real.",
      de: "Hilf mir, eine schwierige Bibelstelle in ihrem echten Zusammenhang zu verstehen."
    },
    forgiveness: {
      en: "How do I forgive without pretending the hurt didn’t happen?",
      ro: "Cum pot ierta fără să mă prefac că nu m-a durut?",
      de: "Wie kann ich vergeben, ohne so zu tun, als hätte es nicht wehgetan?"
    }
  };
  const TOPIC_ALIASES = {
    hurt: "church_hurt",
    hell: "anxious",
    hell_fear: "anxious",
    fear: "anxious",
    pray: "grief",
    prayer: "grief",
    prayer_mute: "grief",
    silence: "doubt",
    psalm: "purpose",
    verse: "purpose",
    confusing_verse: "purpose"
  };

  window.__NYBC_OPEN_TOPIC = function (rawTopic, targetLang) {
    if (targetLang && UI[targetLang]) {
      lang = targetLang;
      store.set("nybc_lang", lang);
      if (typeof applyLanguage === "function") applyLanguage(targetLang);
      updateChatSafetyBar();
    }
    const key = TOPIC_ALIASES[rawTopic] || rawTopic;
    const chatBtn = document.querySelector('.side-nav-btn[data-tab="chat"], .m-tab-btn[data-tab="chat"]');
    if (chatBtn) chatBtn.click();
    const promptObj = DEEP_LINK_PROMPTS[key];
    if (promptObj) {
      const q = promptObj[lang] || promptObj.en;
      const lastUser = [...chatHistory].reverse().find((m) => m.role === "user");
      if (!lastUser || lastUser.text !== q) {
        sendQuestion(q);
      }
    }
  };

  async function sendQuestion(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;

    byId("chatInput").value = "";
    byId("sendBtn").classList.remove("is-ready");
    byId("sendBtn").disabled = true;
    markDailyStep("chat");

    chatHistory.push({ id: "u-" + Date.now(), role: "user", text });

    // Instant client-side crisis safety guardrail (never sent to AI, never uses quota)
    if (isClientCrisis(text)) {
      const crisis = buildCrisisReply(lang);
      chatHistory.push({ id: "b-" + Date.now(), role: "bot", ref: crisis.ref, text: crisis.text, moral: crisis.moral, reactions: {} });
      store.set("nybc_chat", chatHistory);
      renderChat();
      byId("sendBtn").disabled = false;
      return;
    }

    const WITTY_THINKING = {
      en: ["Consulting the heavenly WiFi…", "Dusting off the concordance…", "Asking Moses to hold the tablets…", "Counting angels on the head of a pin…", "Reading the footnotes so you don’t have to…", "Praying the server doesn’t crash…"],
      ro: ["Consult WiFi-ul ceresc…", "Șterg praful de pe concordanță…", "Îi cer lui Moise să țină tablele o clipă…", "Număr îngerii de pe vârful acului…", "Citesc notele de subsol în locul tău…", "Mă rog să nu pice serverul…"],
      de: ["Befrage das himmlische WLAN…", "Staube die Konkordanz ab…", "Bitte Mose kurz die Tafeln zu halten…", "Zähle Engel auf einer Nadelspitze…", "Lese die Fußnoten, damit du es nicht musst…", "Bete, dass der Server hält…"]
    };
    const wList = WITTY_THINKING[lang] || WITTY_THINKING.en;
    const wittyWait = wList[Math.floor(Math.random() * wList.length)];
    chatHistory.push({ id: "typing", role: "bot", text: wittyWait });
    renderChat();

    const reply = await generateReply(text);
    chatHistory = chatHistory.filter((m) => m.id !== "typing");
    chatHistory.push({ id: "b-" + Date.now(), role: "bot", ref: reply.ref, text: reply.text, moral: reply.moral, offline: Boolean(reply.offline), reactions: {} });
    if (chatHistory.length > 50) chatHistory = chatHistory.slice(-50);
    store.set("nybc_chat", chatHistory);
    renderChat();
    byId("sendBtn").disabled = false;
  }

  /* ==================== RENDERERS: EXPLORE ==================== */
  function renderLibrary() {
    const t = UI[lang];
    const q = normalize(byId("libSearch").value.trim());
    const listEl = byId("libList");
    listEl.innerHTML = "";

    const customItems = getCombinedNotes()
      .filter((n) => matchesLang(n.lang))
      .map((n) => ({
        id: n.id,
        cat: n.cat || "doctrine",
        isCloud: Boolean(n.isCloud),
        isCustom: true,
        title: n.title,
        ref: n.ref || "Constantin Ziegler",
        joke: n.joke,
        moral: n.moral || ""
      }));

    const builtinItems = BUILTIN_TOPICS.map((item) => {
      const loc = item[lang] || item.ro;
      return { id: item.id, cat: item.cat, isCloud: false, isCustom: false, ...loc };
    });

    const filtered = [...customItems, ...builtinItems].filter((e) => {
      if (libFilter === "cloud" && !e.isCustom) return false;
      if (libFilter !== "all" && libFilter !== "cloud" && e.cat !== libFilter) return false;
      if (!q) return true;
      return normalize(`${e.title} ${e.ref} ${e.joke} ${e.moral}`).includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="card card-cream" style="color:var(--muted);">Nicio lecție găsită. Poți adăuga una nouă din Admin Studio!</div>`;
      return;
    }

    filtered.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
          <h3 style="font-size:1.12rem;">${entry.isCloud ? "☁️ " : ""}${esc(entry.title)}</h3>
          <span class="eyebrow">${esc(entry.ref)}</span>
        </div>
        <p style="font-size:0.9rem;color:var(--ink-soft);margin-bottom:8px;white-space:pre-line;">${esc(entry.joke)}</p>
        ${entry.moral ? `<p style="font-size:0.83rem;color:var(--sage);font-weight:700;margin-bottom:12px;">✦ ${esc(entry.moral)}</p>` : ""}
        <button type="button" class="btn btn-dark btn-sm">${esc(t.discussBtn)}</button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(entry.title);
      });
      listEl.appendChild(card);
    });
  }

  function renderQAs() {
    const t = UI[lang];
    const list = byId("qaList");
    list.innerHTML = "";
    getCombinedQAs().forEach((qa) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="eyebrow">${qa.isCloud ? "☁️ " : ""}${esc(qa.tag)}</span>
          <span style="font-size:0.74rem;color:var(--muted);font-weight:700;">${esc(t.askedTimes.replace("{n}", String(qa.askedCount)))}</span>
        </div>
        <h3 style="font-size:1.1rem;margin-bottom:8px;">${esc(qa.question)}</h3>
        <p style="font-size:0.9rem;color:var(--ink-soft);margin-bottom:8px;white-space:pre-line;">${esc(qa.answer)}</p>
        ${qa.moral ? `<p style="font-size:0.83rem;color:var(--sage);font-weight:700;margin-bottom:12px;">✦ ${esc(qa.moral)}</p>` : ""}
        <button type="button" class="btn btn-gold btn-sm">${esc(t.discussBtn)}</button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(qa.question);
      });
      list.appendChild(card);
    });
  }

  function resetTriviaRound() {
    const hasDiff = TRIVIA.some((item) => item.difficulty);
    const pool = TRIVIA.map((item, i) => ({ item, i }))
      .filter(({ item }) => !hasDiff || triviaDiff === "all" || item.difficulty === triviaDiff)
      .map(({ i }) => i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    triviaOrder = triviaMode === "all" ? pool : pool.slice(0, Math.min(5, pool.length));
    triviaAnswers = {};
  }

  function renderTrivia() {
    const list = byId("triviaList");
    const ctrl = byId("triviaControls");
    if (!list) return;
    const u = ex();
    const hasDiff = TRIVIA.some((item) => item.difficulty);
    const poolLen = TRIVIA.filter((item) => !hasDiff || triviaDiff === "all" || item.difficulty === triviaDiff).length;

    if (!triviaOrder.length) resetTriviaRound();

    const answeredKeys = Object.keys(triviaAnswers);
    const score = answeredKeys.reduce((acc, idxStr) => {
      const item = TRIVIA[Number(idxStr)];
      const loc = item ? (item[lang] || item.ro) : null;
      return acc + (loc && triviaAnswers[idxStr] === loc.correct ? 1 : 0);
    }, 0);

    if (ctrl) {
      ctrl.innerHTML = "";
      const left = document.createElement("div");
      left.className = "filter-row";
      [
        { id: "five", label: u.quizFive },
        { id: "all", label: u.quizAll(poolLen) }
      ].forEach((m) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-pill" + (triviaMode === m.id ? " active" : "");
        b.textContent = m.label;
        b.addEventListener("click", () => {
          triviaMode = m.id;
          resetTriviaRound();
          renderTrivia();
        });
        left.appendChild(b);
      });
      if (hasDiff) {
        ["all", "easy", "medium", "hard"].forEach((d) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "filter-pill" + (triviaDiff === d ? " active" : "");
          b.textContent = u.quizDiffs[d];
          b.addEventListener("click", () => {
            triviaDiff = d;
            resetTriviaRound();
            renderTrivia();
          });
          left.appendChild(b);
        });
      }
      const right = document.createElement("div");
      right.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
      const badge = document.createElement("span");
      badge.className = "eyebrow";
      badge.textContent = u.quizStatus(answeredKeys.length, triviaOrder.length, score);
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-outline btn-sm";
      resetBtn.textContent = u.quizReset;
      resetBtn.addEventListener("click", () => {
        resetTriviaRound();
        renderTrivia();
      });
      right.append(badge, resetBtn);
      ctrl.append(left, right);
    }

    list.innerHTML = "";
    triviaOrder.forEach((origIdx, pos) => {
      const item = TRIVIA[origIdx];
      if (!item) return;
      const loc = item[lang] || item.ro;
      const picked = triviaAnswers[origIdx];
      const card = document.createElement("article");
      card.className = "card card-cream";
      card.innerHTML = `
        <span class="eyebrow">QUIZ #${pos + 1} / ${triviaOrder.length}</span>
        <h3 style="font-size:1.08rem;margin:8px 0 6px;">${esc(loc.q)}</h3>
        <div class="tr-opts"></div>
        <div class="status-note tr-exp" style="margin-top:10px;">${picked !== undefined ? esc(loc.explain) : ""}</div>
      `;
      const optsBox = card.querySelector(".tr-opts");
      loc.opts.forEach((opt, oIdx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "trivia-opt";
        b.textContent = opt;
        if (picked !== undefined) {
          b.disabled = true;
          if (oIdx === loc.correct) b.classList.add("correct");
          else if (oIdx === picked) b.classList.add("wrong");
        }
        b.addEventListener("click", () => {
          if (triviaAnswers[origIdx] !== undefined) return;
          triviaAnswers[origIdx] = oIdx;
          renderTrivia();
        });
        optsBox.appendChild(b);
      });
      list.appendChild(card);
    });
  }

  function renderCharacters() {
    const list = byId("charactersList");
    if (!list) return;
    const u = ex();
    const q = normalize((byId("charSearch")?.value || "").trim());

    const editorial = CHARACTERS.map((c) => {
      const loc = c[lang] || c.ro || c.en || {};
      return {
        custom: false,
        name: loc.name || "",
        role: loc.role || "",
        summary: loc.summary || "",
        ref: loc.ref || "",
        prompt: loc.prompt || ""
      };
    });
    const personal = customCharacters.map((c) => ({
      custom: true,
      id: c.id,
      name: c.name,
      role: c.role || "",
      summary: c.summary || "",
      ref: c.ref || "",
      prompt: ""
    }));
    const items = [...personal, ...editorial].filter(
      (c) => !q || normalize(`${c.name} ${c.role} ${c.summary} ${c.ref}`).includes(q)
    );

    list.innerHTML = "";
    if (!items.length) {
      list.innerHTML = `<div class="card card-cream" style="color:var(--muted);">${esc(q ? u.jNoResults : u.charEmpty)}</div>`;
      return;
    }

    items.forEach((c) => {
      const card = document.createElement("article");
      card.className = "card" + (c.custom ? " custom-item-card" : "");
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="eyebrow">${esc(c.role || (c.custom ? u.myCharTag : u.subtabCharacters))}</span>
          ${c.ref ? `<strong style="font-family:var(--font-mono);font-size:0.75rem;color:var(--sage);">${esc(c.ref)}</strong>` : ""}
        </div>
        <h3 style="font-size:1.12rem;margin-bottom:6px;">${esc(c.name)}</h3>
        ${c.summary ? `<p style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:12px;">${esc(c.summary)}</p>` : ""}
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" class="btn btn-dark btn-sm btn-c-chat">${esc(UI[lang].discussBtn)}</button>
          ${c.custom ? `<button type="button" class="btn btn-outline btn-sm btn-c-edit">${esc(u.jEdit)}</button><button type="button" class="btn btn-danger btn-sm btn-c-del">${esc(UI[lang].deleteBtn)}</button>` : ""}
        </div>
      `;
      card.querySelector(".btn-c-chat").addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(c.prompt || `${c.name}${c.ref ? ` (${c.ref})` : ""}`);
      });
      if (c.custom) {
        card.querySelector(".btn-c-edit").addEventListener("click", () => {
          const form = byId("customCharForm");
          if (!form) return;
          form.style.display = "block";
          byId("ccEditId").value = String(c.id);
          byId("ccName").value = c.name;
          byId("ccRole").value = c.role;
          byId("ccSummary").value = c.summary;
          byId("ccRef").value = c.ref;
          byId("ccSaveBtn").textContent = u.jUpdate;
          byId("ccName").focus();
        });
        card.querySelector(".btn-c-del").addEventListener("click", () => {
          customCharacters = customCharacters.filter((x) => x.id !== c.id);
          store.set("nybc_custom_characters", customCharacters);
          renderCharacters();
        });
      }
      list.appendChild(card);
    });
  }

  function renderJournal() {
    const list = byId("journalList");
    if (!list) return;
    const u = ex();

    if (byId("journalTitleInput")) byId("journalTitleInput").placeholder = u.jTitlePh;
    if (byId("journalSearch")) byId("journalSearch").placeholder = u.jSearchPh;
    if (byId("journalSaveBtn")) byId("journalSaveBtn").textContent = editingJournalId ? u.jUpdate : UI[lang].journalSaveBtn;
    if (byId("journalCancelBtn")) {
      byId("journalCancelBtn").textContent = u.jCancel;
      byId("journalCancelBtn").style.display = editingJournalId ? "inline-flex" : "none";
    }

    const catSeg = byId("journalCatSeg");
    if (catSeg) {
      catSeg.innerHTML = "";
      ["journal", "prayer", "chat"].forEach((cat) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-pill" + (journalCat === cat ? " active" : "");
        b.textContent = u.jCats[cat];
        b.addEventListener("click", () => {
          journalCat = cat;
          renderJournal();
        });
        catSeg.appendChild(b);
      });
    }

    const rail = byId("journalFilterRail");
    if (rail) {
      rail.innerHTML = "";
      ["all", "journal", "prayer", "chat"].forEach((cat) => {
        const count = cat === "all" ? journalEntries.length : journalEntries.filter((n) => (n.cat || "journal") === cat).length;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-pill" + (journalFilter === cat ? " active" : "");
        b.textContent = count ? `${u.jCats[cat]} (${count})` : u.jCats[cat];
        b.addEventListener("click", () => {
          journalFilter = cat;
          renderJournal();
        });
        rail.appendChild(b);
      });
    }

    const q = normalize((byId("journalSearch")?.value || "").trim());
    const filtered = journalEntries.filter((j) => {
      const cat = j.cat || "journal";
      if (journalFilter !== "all" && cat !== journalFilter) return false;
      return !q || normalize(`${j.title || ""} ${j.text}`).includes(q);
    });

    list.innerHTML = "";
    if (!filtered.length) {
      const msg = (q || journalFilter !== "all") ? u.jNoResults : UI[lang].journalEmpty;
      list.innerHTML = `<div class="card card-cream" style="color:var(--muted);">${esc(msg)}</div>`;
      return;
    }
    filtered.forEach((j) => {
      const catKey = j.cat || "journal";
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="eyebrow">${esc(u.jCats[catKey] || u.jCats.journal)}</span>
            <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);">${esc(j.date)}</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-outline btn-sm btn-j-edit">${esc(u.jEdit)}</button>
            <button type="button" class="btn btn-danger btn-sm btn-j-del">${esc(UI[lang].deleteBtn)}</button>
          </div>
        </div>
        ${j.title ? `<h4 style="font-size:1.02rem;margin:4px 0 6px;">${esc(j.title)}</h4>` : ""}
        <p style="font-size:0.92rem;white-space:pre-line;">${esc(j.text)}</p>
      `;
      card.querySelector(".btn-j-edit").addEventListener("click", () => {
        editingJournalId = j.id;
        journalCat = j.cat || "journal";
        if (byId("journalTitleInput")) byId("journalTitleInput").value = j.title || "";
        byId("journalInput").value = j.text;
        byId("journalInput").focus();
        renderJournal();
      });
      card.querySelector(".btn-j-del").addEventListener("click", () => {
        journalEntries = journalEntries.filter((x) => x.id !== j.id);
        store.set("nybc_journal", journalEntries);
        if (editingJournalId === j.id) {
          editingJournalId = null;
          if (byId("journalTitleInput")) byId("journalTitleInput").value = "";
          byId("journalInput").value = "";
        }
        renderJournal();
      });
      list.appendChild(card);
    });
  }

  /* ==================== RENDERERS: ADMIN CMS LISTS ==================== */
  async function githubAdminPost(payload) {
    const apiUrl = `https://api.github.com/repos/${GH_REPO}/contents/${GH_CONTENT_PATH}`;
    const headers = {
      Authorization: `Bearer ${adminPassword}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    };

    let sha = undefined;
    let doc = {
      notes: [],
      daily: [],
      qas: [],
      plans: [],
      publicConfig: { paymentLinks: { ronUrl: "", eurUrl: "", usdUrl: "" }, supporterCodeHashes: [] }
    };

    const getRes = await fetch(apiUrl, { headers, cache: "no-store" });
    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
      try {
        doc = { ...doc, ...JSON.parse(fromBase64Utf8(fileData.content || "")) };
      } catch (_) {}
    }

    const action = payload.action || "add";
    const kind = payload.kind || "note";

    if (action === "save_config") {
      const hashes = [];
      for (const code of payload.supporterCodes || []) {
        const clean = String(code || "").trim().toUpperCase();
        if (clean) hashes.push(await sha256Hex(clean));
      }
      doc.publicConfig = {
        apiBaseUrl: typeof payload.apiBaseUrl === "string" ? payload.apiBaseUrl.trim().replace(/\/+$/, "") : (doc.publicConfig?.apiBaseUrl || ""),
        aiInstructions: typeof payload.aiInstructions === "string" ? payload.aiInstructions.trim().slice(0, 2000) : (doc.publicConfig?.aiInstructions || ""),
        paymentLinks: payload.paymentLinks || doc.publicConfig?.paymentLinks || { ronUrl: "", eurUrl: "", usdUrl: "" },
        supporterCodeHashes: hashes
      };
    } else if (kind === "daily") {
      if (action === "delete") doc.daily = (doc.daily || []).filter((d) => d.id !== payload.id);
      else doc.daily = [{ id: `daily-${Date.now()}`, ...payload, createdAt: new Date().toISOString() }, ...(doc.daily || [])];
    } else if (kind === "qa") {
      if (action === "delete") doc.qas = (doc.qas || []).filter((q) => q.id !== payload.id);
      else doc.qas = [{ id: `qa-${Date.now()}`, askedCount: 50, ...payload, createdAt: new Date().toISOString() }, ...(doc.qas || [])];
    } else if (kind === "plan") {
      if (action === "delete") doc.plans = (doc.plans || []).filter((p) => p.id !== payload.id);
      else doc.plans = [{ id: `plan-${Date.now()}`, ...payload, createdAt: new Date().toISOString() }, ...(doc.plans || [])];
    } else {
      if (action === "delete") doc.notes = (doc.notes || []).filter((n) => n.id !== payload.id);
      else if (action === "edit") doc.notes = (doc.notes || []).map((n) => (n.id === payload.id ? { ...n, ...payload } : n));
      else doc.notes = [{ id: `cloud-${Date.now()}`, ...payload, createdAt: new Date().toISOString() }, ...(doc.notes || [])];
    }

    doc.updatedAt = new Date().toISOString();

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Admin CMS: ${action} ${kind}`,
        content: toBase64Utf8(JSON.stringify(doc, null, 2)),
        ...(sha ? { sha } : {})
      })
    });
    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || "GitHub commit failed");
    }

    publicConfig = doc.publicConfig;
    return {
      ok: true,
      notes: doc.notes,
      daily: doc.daily,
      qas: doc.qas,
      plans: doc.plans,
      adminConfig: {
        aiInstructions: payload.aiInstructions || adminConfig.aiInstructions || "",
        paymentLinks: doc.publicConfig.paymentLinks,
        supporterCodes: payload.supporterCodes || adminConfig.supporterCodes || []
      }
    };
  }

  async function adminPost(payload) {
    if (adminBackend === "github") return githubAdminPost(payload);
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Cloud error");
    return data;
  }

  function renderAdminLists() {
    // 1. Lessons
    const lsBox = byId("adminLessonsList");
    lsBox.innerHTML = "";
    getCombinedNotes().forEach((n) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <strong>${n.isCloud ? "☁️ " : "📱 "}${esc(n.title)}</strong>
            <div style="font-size:0.78rem;color:var(--muted);">${esc(n.ref || n.cat)} · ${esc(n.lang || "all")}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-outline btn-sm btn-ed">${esc(UI[lang].editBtn)}</button>
            <button type="button" class="btn btn-danger btn-sm btn-del">${esc(UI[lang].deleteBtn)}</button>
          </div>
        </div>
        <p style="font-size:0.86rem;color:var(--ink-soft);margin-top:8px;">${esc(n.joke)}</p>
      `;
      card.querySelector(".btn-ed").addEventListener("click", () => {
        byId("lsEditId").value = n.id;
        byId("lsTitle").value = n.title;
        byId("lsRef").value = n.ref || "";
        byId("lsCat").value = n.cat || "doctrine";
        byId("lsLang").value = n.lang || "all";
        byId("lsKeywords").value = n.keywords || "";
        byId("lsBody").value = n.joke || "";
        byId("lsMoral").value = n.moral || "";
        byId("btnSaveLesson").textContent = "Actualizează lecția";
        byId("btnCancelLessonEdit").style.display = "inline-flex";
        byId("lessonForm").scrollIntoView({ behavior: "smooth" });
      });
      card.querySelector(".btn-del").addEventListener("click", async () => {
        if (n.isCloud && adminUnlocked) {
          try {
            const data = await adminPost({ action: "delete", kind: "note", id: n.id });
            cloudNotes = (data.notes || []).map((x) => ({ ...x, isCloud: true }));
            renderAll();
          } catch (err) {
            byId("lessonStatus").textContent = err.message;
          }
          return;
        }
        customNotes = customNotes.filter((x) => x.id !== n.id);
        store.set("nybc_custom_notes", customNotes);
        renderAll();
      });
      lsBox.appendChild(card);
    });

    // 2. Daily Reflections
    const daBox = byId("adminDailyList");
    daBox.innerHTML = "";
    cloudDaily.forEach((d) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>☁️ ${esc(d.title)}</strong><div style="font-size:0.78rem;color:var(--muted);">${esc(d.date)} · ${esc(d.ref)} (${esc(d.lang)})</div></div>
          <button type="button" class="btn btn-danger btn-sm">${esc(UI[lang].deleteBtn)}</button>
        </div>
        <p style="font-size:0.86rem;color:var(--ink-soft);margin-top:8px;">${esc(d.body)}</p>
      `;
      card.querySelector("button").addEventListener("click", async () => {
        if (!adminUnlocked) return;
        const data = await adminPost({ action: "delete", kind: "daily", id: d.id });
        cloudDaily = (data.daily || []).map((x) => ({ ...x, isCloud: true }));
        renderAll();
      });
      daBox.appendChild(card);
    });

    // 3. Q&As
    const qaBox = byId("adminQaList");
    qaBox.innerHTML = "";
    cloudQas.forEach((q) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>☁️ ${esc(q.question)}</strong><div style="font-size:0.78rem;color:var(--muted);">${esc(q.tag)} (${esc(q.lang)})</div></div>
          <button type="button" class="btn btn-danger btn-sm">${esc(UI[lang].deleteBtn)}</button>
        </div>
        <p style="font-size:0.86rem;color:var(--ink-soft);margin-top:8px;">${esc(q.answer)}</p>
      `;
      card.querySelector("button").addEventListener("click", async () => {
        if (!adminUnlocked) return;
        const data = await adminPost({ action: "delete", kind: "qa", id: q.id });
        cloudQas = (data.qas || []).map((x) => ({ ...x, isCloud: true }));
        renderAll();
      });
      qaBox.appendChild(card);
    });

    // 4. Plans
    const plBox = byId("adminPlansList");
    plBox.innerHTML = "";
    cloudPlans.forEach((p) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>☁️ ${esc(p.title)}</strong><div style="font-size:0.78rem;color:var(--muted);">${esc(p.badge)} (${esc(p.lang)})</div></div>
          <button type="button" class="btn btn-danger btn-sm">${esc(UI[lang].deleteBtn)}</button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", async () => {
        if (!adminUnlocked) return;
        const data = await adminPost({ action: "delete", kind: "plan", id: p.id });
        cloudPlans = (data.plans || []).map((x) => ({ ...x, isCloud: true }));
        renderAll();
      });
      plBox.appendChild(card);
    });
  }

  /* ==================== NAVIGATION & LANGUAGE ==================== */
  function switchTab(tabName) {
    if (tabName === "chat") tabName = "today"; // the chat was removed, contact is by email
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = byId(`view-${tabName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll("[data-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });

    if (tabName === "chat") renderChat();
    if (tabName === "explore") {
      renderLibrary();
      renderQAs();
      renderTrivia();
      renderJournal();
    }
    if (tabName === "admin") renderAdminLists();
  }

  function applyLanguage(newLang) {
    lang = UI[newLang] ? newLang : "ro";
    store.set("nybc_lang", lang);
    document.documentElement.lang = lang;
    updateChatSafetyBar();
    const t = UI[lang];

    const pairs = [
      ["sideBrandSub", t.brandSub],
      ["sideNavToday", t.navToday],
      ["sideNavChat", t.navChat],
      ["sideNavExplore", t.navExplore],
      ["sideNavSupporter", t.navSupporter],
      ["sideNavAdmin", t.navAdmin],
      ["mobNavToday", t.navToday],
      ["mobNavExplore", t.navExplore],
      ["sideMiniDesc", t.supporterMiniDesc],
      ["sideMiniBtn", t.supporterMiniBtn],
      ["todayGreeting", t.greetingMorning],
      ["todayHeroSub", t.todayHeroSub],
      ["streakTitle", t.streakTitle],
      ["progressLabel", t.progressLabel],
      ["stepReadLbl", t.stepRead],
      ["stepJournalLbl", t.stepJournal],
      ["stepChatLbl", t.stepChat],
      ["btnDailyDiscuss", t.discussBtn],
      ["btnShareDaily", t.shareBtn],
      ["lensesTitle", t.lensesTitle],
      ["lensesSub", t.lensesSub],
      ["plansTitle", t.plansTitle],
      ["plansSub", t.plansSub],
      ["btnToneCounseling", t.toneCounseling],
      ["btnToneClassic", t.toneClassic],
      ["btnToneStandup", t.toneStandup],
      ["exploreTitle", t.exploreTitle],
      ["exploreSub", t.exploreSub],
      ["subtabLessons", t.subtabLessons],
      ["subtabQA", t.subtabQA],
      ["subtabTrivia", t.subtabTrivia],
      ["subtabJournal", t.subtabJournal],
      ["fltAll", t.fltAll],
      ["fltOt", t.fltOt],
      ["fltNt", t.fltNt],
      ["fltDoc", t.fltDoc],
      ["fltLife", t.fltLife],
      ["fltCloud", t.fltCloud],
      ["journalTitle", t.journalTitle],
      ["journalSub", t.journalSub],
      ["journalSaveBtn", t.journalSaveBtn],
      ["supporterTitle", t.supporterTitle],
      ["supporterSub", t.supporterSub],
      ["freeTierTitle", t.freeTierTitle],
      ["freeTierCadence", t.freeTierCadence],
      ["proTierBadge", t.proTierBadge],
      ["proTierTitle", t.proTierTitle],
      ["redeemTitle", t.redeemTitle],
      ["btnRedeemCode", t.redeemBtn],
      ["scholarshipNote", t.scholarshipNote],
      ["adminTitle", t.adminTitle],
      ["adminSub", t.adminSub],
      ["inAppBannerText", t.inAppWarn],
      ["mobBrandSub", t.mobBrandSub],
      ["mobNavChat", t.mobNavChat],
      ["mobNavSupporter", t.mobNavSupporter],
      ["mobNavAdmin", t.mobNavAdmin],
      ["proPriceSub", t.proPriceSub],
      ["installTitle", t.installTitle],
      ["installDesc", t.installDesc],
      ["btnInstallPwa", t.btnInstallPwa],
      ["localSetTitle", t.localSetTitle],
      ["lblAiMode", t.lblAiMode],
      ["aiOptHybrid", t.aiOptHybrid],
      ["aiOptAi", t.aiOptAi],
      ["aiOptOffline", t.aiOptOffline],
      ["lblGeminiKey", t.lblGeminiKey],
      ["btnSaveSettings", t.btnSaveSettings],
      ["btnClearChat", t.btnClearChat],
      ["asubLesson", t.asubLesson],
      ["asubDaily", t.asubDaily],
      ["asubQa", t.asubQa],
      ["asubPlan", t.asubPlan],
      ["asubConfig", t.asubConfig],
      ["admLessonTitle", t.admLessonTitle],
      ["admDailyTitle", t.admDailyTitle],
      ["admQaTitle", t.admQaTitle],
      ["admPlanTitle", t.admPlanTitle],
      ["admConfigTitle", t.admConfigTitle],
      ["admConfigDesc", t.admConfigDesc],
      ["btnSaveLesson", t.btnSaveLesson],
      ["btnSaveDaily", t.btnSaveDaily],
      ["btnSaveQa", t.btnSaveQa],
      ["btnSavePlan", t.btnSavePlan],
      ["btnSaveConfig", t.btnSaveConfig],
      ["btnExportJson", t.btnExportJson],
      ["moodHeading", t.moodHeading],
      ["moodSub", t.moodSub],
      ["breathTitle", t.breathTitle],
      ["breathSub", t.breathSub],
      ["btnDailyPng", t.cardPngBtn],
      ["subtabVerses", t.subtabVerses],
      ["versesTitle", t.versesTitle],
      ["versesSub", t.versesSub],
      ["switchTitle", t.switchTitle],
      ["switchSaveText", t.switchSaveText],
      ["humanBannerTitle", t.humanBannerTitle],
      ["humanBannerDesc", t.humanBannerDesc],
      ["humanBannerBtn", t.humanBannerBtn],
      ["humanWriteBtn", t.humanWriteBtn],
      ["contactCardEyebrow", t.contactCardEyebrow],
      ["contactCardTitle", t.contactCardTitle],
      ["contactCardSub", t.contactCardSub],
      ["contactLblName", t.contactLblName],
      ["contactLblEmail", t.contactLblEmail],
      ["contactLblTopic", t.contactLblTopic],
      ["contactLblMsg", t.contactLblMsg],
      ["contactOptIntro", t.contactOptIntro],
      ["contactOptCircle", t.contactOptCircle],
      ["contactOptOneOnOne", t.contactOptOneOnOne],
      ["contactOptScholarship", t.contactOptScholarship],
      ["contactOptFeedback", t.contactOptFeedback],
      ["btnDirectContactSubmit", t.contactBtnSend]
    ];

    pairs.forEach(([id, val]) => {
      const el = byId(id);
      if (el && val !== undefined) el.textContent = val;
    });

    if (byId("installIos")) byId("installIos").innerHTML = t.installIos;
    if (byId("installAndroid")) byId("installAndroid").innerHTML = t.installAndroid;
    if (byId("freeTierList") && Array.isArray(t.freeTierList)) {
      byId("freeTierList").innerHTML = t.freeTierList.map((li) => `<li>${esc(li)}</li>`).join("");
    }
    if (byId("proTierList") && Array.isArray(t.proTierList)) {
      byId("proTierList").innerHTML = t.proTierList.map((li) => `<li>${esc(li)}</li>`).join("");
    }

    byId("chatInput").placeholder = t.chatPlaceholder;
    byId("libSearch").placeholder = t.searchPh;
    byId("journalInput").placeholder = t.journalPh;
    byId("redeemCodeInput").placeholder = t.redeemPh;
    if (byId("directContactName")) byId("directContactName").placeholder = t.contactPhName || "";
    if (byId("directContactEmail")) byId("directContactEmail").placeholder = t.contactPhEmail || "";
    if (byId("directContactMessage")) byId("directContactMessage").placeholder = t.contactPhMsg || "";

    const u = ex();
    if (byId("subtabCharacters")) byId("subtabCharacters").textContent = u.subtabCharacters;
    if (byId("btnToggleVerseForm")) byId("btnToggleVerseForm").textContent = u.addVerseBtn;
    if (byId("cvRef")) byId("cvRef").placeholder = u.vRefPh;
    if (byId("cvText")) byId("cvText").placeholder = u.vTextPh;
    if (byId("cvNote")) byId("cvNote").placeholder = u.vNotePh;
    if (byId("cvSaveBtn") && !byId("cvEditId")?.value) byId("cvSaveBtn").textContent = u.vSave;
    if (byId("cvCancelBtn")) byId("cvCancelBtn").textContent = u.jCancel;
    if (byId("charSearch")) byId("charSearch").placeholder = u.charSearchPh;
    if (byId("btnToggleCharForm")) byId("btnToggleCharForm").textContent = u.addCharBtn;
    if (byId("ccName")) byId("ccName").placeholder = u.cNamePh;
    if (byId("ccRole")) byId("ccRole").placeholder = u.cRolePh;
    if (byId("ccSummary")) byId("ccSummary").placeholder = u.cSummaryPh;
    if (byId("ccRef")) byId("ccRef").placeholder = u.cRefPh;
    if (byId("ccSaveBtn") && !byId("ccEditId")?.value) byId("ccSaveBtn").textContent = u.cSave;
    if (byId("ccCancelBtn")) byId("ccCancelBtn").textContent = u.jCancel;
    if (byId("btnBackupExport")) byId("btnBackupExport").textContent = u.backupExport;
    if (byId("btnBackupImport")) byId("btnBackupImport").textContent = u.backupImport;

    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.lang === lang);
    });

    renderAll();
  }

  function renderAll() {
    renderTodayProgress();
    renderDailyCard();
    renderMoods();
    renderLenses();
    renderStudyPlans();
    renderStarterChips();
    renderChat();
    renderLibrary();
    renderVerses();
    renderQAs();
    renderTrivia();
    renderCharacters();
    renderJournal();
    renderAdminLists();
    updateAdminUI();
    updateSupporterUI();
    applyTheme(darkMode);
    if (!breathTimer && byId("btnBreathToggle")) byId("btnBreathToggle").textContent = UI[lang].breathStart;
  }

  /* ==================== EVENT BINDINGS ==================== */
  document.querySelectorAll("[data-tab]").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });
  document.querySelectorAll("[data-jump]").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.jump));
  });
  document.querySelectorAll(".lang-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const next = b.dataset.lang;
      if (next === "ro") selectedCurrency = "RON";
      else if (next === "de") selectedCurrency = "EUR";
      else selectedCurrency = "USD";
      store.set("nybc_curr", selectedCurrency);
      applyLanguage(next);
    });
  });

  // Today steps & daily actions
  byId("stepPillRead").addEventListener("click", () => {
    markDailyStep("read");
    byId("dailyVerseCard").scrollIntoView({ behavior: "smooth" });
  });
  byId("stepPillJournal").addEventListener("click", () => {
    switchTab("explore");
    activateExploreSubtab("journal");
  });
  byId("stepPillChat").addEventListener("click", () => switchTab("chat"));

  byId("btnNextDaily").addEventListener("click", () => {
    dailyIdx += 1;
    renderDailyCard();
  });
  byId("btnMarkDailyRead").addEventListener("click", () => markDailyStep("read"));
  byId("btnListenDaily").addEventListener("click", () => {
    const items = getDailyItems();
    const item = items[dailyIdx % items.length];
    if (item) speakText(`${item.title}. ${item.verse || ""} ${item.body}`);
  });
  byId("btnDailyDiscuss").addEventListener("click", () => {
    const p = byId("btnDailyDiscuss").dataset.prompt || byId("dailyVerseTitle").textContent;
    switchTab("chat");
    sendQuestion(p);
  });
  byId("btnShareDaily").addEventListener("click", async () => {
    const txt = `${byId("dailyVerseTitle").textContent}\n${byId("dailyVerseQuote").textContent}\n${byId("dailyVerseBody").textContent}\n("Not your bible chat" · Constantin Ziegler)`;
    try {
      await navigator.clipboard.writeText(txt);
      byId("btnShareDaily").textContent = UI[lang].copiedBtn;
      setTimeout(() => (byId("btnShareDaily").textContent = UI[lang].shareBtn), 1400);
    } catch (_) {}
  });
  byId("btnDailyPng").addEventListener("click", () => {
    const items = getDailyItems();
    const item = items[dailyIdx % items.length];
    if (!item) return;
    downloadStoryCardPng(item.ref, item.title, item.verse, item.body);
    byId("dailyPngStatus").textContent = UI[lang].cardPngSaved;
    setTimeout(() => (byId("dailyPngStatus").textContent = ""), 3000);
  });
  byId("btnBreathToggle").addEventListener("click", toggleBreath);
  byId("btnThemeToggle").addEventListener("click", () => applyTheme(!darkMode));
  byId("btnMobTheme").addEventListener("click", () => applyTheme(!darkMode));
  if (byId("verseSearch")) byId("verseSearch").addEventListener("input", renderVerses);
  byId("btnCloseModal").addEventListener("click", () => byId("planModal").classList.remove("open"));
  byId("planModal").addEventListener("click", (e) => {
    if (e.target === byId("planModal")) byId("planModal").classList.remove("open");
  });

  // Chat controls
  document.querySelectorAll(".tone-pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.tone === settings.humor);
    p.addEventListener("click", () => {
      settings.humor = p.dataset.tone;
      store.set("nybc_settings", settings);
      document.querySelectorAll(".tone-pill").forEach((x) => x.classList.toggle("active", x.dataset.tone === settings.humor));
    });
  });

  byId("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    sendQuestion(byId("chatInput").value);
  });

  // Composer micro-interaction: highlight the send button as soon as there is text.
  (function chatComposerFeedback() {
    const inputEl = byId("chatInput");
    const btnEl = byId("sendBtn");
    if (!inputEl || !btnEl) return;
    const sync = () => btnEl.classList.toggle("is-ready", inputEl.value.trim().length > 0);
    inputEl.addEventListener("input", sync);
    sync();
  })();

  // Explore subtabs & filters
  function activateExploreSubtab(name) {
    document.querySelectorAll("#exploreSubtabs .subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    ["lessons", "verses", "qa", "trivia", "characters", "journal"].forEach((s) => {
      const el = byId(`exp-${s}`);
      if (el) el.style.display = s === name ? "flex" : "none";
    });
  }
  document.querySelectorAll("#exploreSubtabs .subtab-btn").forEach((b) => {
    b.addEventListener("click", () => activateExploreSubtab(b.dataset.sub));
  });
  byId("libSearch").addEventListener("input", renderLibrary);
  document.querySelectorAll("#libFilters .filter-pill").forEach((p) => {
    p.addEventListener("click", () => {
      document.querySelectorAll("#libFilters .filter-pill").forEach((x) => x.classList.remove("active"));
      p.classList.add("active");
      libFilter = p.dataset.cat;
      renderLibrary();
    });
  });

  // Custom verses CRUD
  if (byId("btnToggleVerseForm")) {
    byId("btnToggleVerseForm").addEventListener("click", () => {
      const f = byId("customVerseForm");
      if (!f) return;
      const open = f.style.display !== "block";
      f.style.display = open ? "block" : "none";
      if (!open) {
        byId("cvEditId").value = "";
        f.reset();
        byId("cvSaveBtn").textContent = ex().vSave;
      } else {
        byId("cvRef").focus();
      }
    });
  }
  if (byId("cvCancelBtn")) {
    byId("cvCancelBtn").addEventListener("click", () => {
      const f = byId("customVerseForm");
      if (!f) return;
      f.style.display = "none";
      byId("cvEditId").value = "";
      f.reset();
      byId("cvSaveBtn").textContent = ex().vSave;
    });
  }
  if (byId("customVerseForm")) {
    byId("customVerseForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const ref = byId("cvRef").value.trim();
      const text = byId("cvText").value.trim();
      const note = byId("cvNote").value.trim();
      if (!ref || !text) return;
      const editId = byId("cvEditId").value;
      if (editId) {
        const v = customVerses.find((x) => String(x.id) === editId);
        if (v) { v.ref = ref; v.text = text; v.note = note; }
      } else {
        customVerses.unshift({ id: "cv-" + Date.now(), ts: Date.now(), ref, text, note });
      }
      store.set("nybc_custom_verses", customVerses);
      byId("cvEditId").value = "";
      byId("customVerseForm").reset();
      byId("customVerseForm").style.display = "none";
      byId("cvSaveBtn").textContent = ex().vSave;
      renderVerses();
    });
  }

  // Custom characters CRUD
  if (byId("charSearch")) byId("charSearch").addEventListener("input", renderCharacters);
  if (byId("btnToggleCharForm")) {
    byId("btnToggleCharForm").addEventListener("click", () => {
      const f = byId("customCharForm");
      if (!f) return;
      const open = f.style.display !== "block";
      f.style.display = open ? "block" : "none";
      if (!open) {
        byId("ccEditId").value = "";
        f.reset();
        byId("ccSaveBtn").textContent = ex().cSave;
      } else {
        byId("ccName").focus();
      }
    });
  }
  if (byId("ccCancelBtn")) {
    byId("ccCancelBtn").addEventListener("click", () => {
      const f = byId("customCharForm");
      if (!f) return;
      f.style.display = "none";
      byId("ccEditId").value = "";
      f.reset();
      byId("ccSaveBtn").textContent = ex().cSave;
    });
  }
  if (byId("customCharForm")) {
    byId("customCharForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = byId("ccName").value.trim();
      if (!name) return;
      const role = byId("ccRole").value.trim();
      const summary = byId("ccSummary").value.trim();
      const ref = byId("ccRef").value.trim();
      const editId = byId("ccEditId").value;
      if (editId) {
        const c = customCharacters.find((x) => String(x.id) === editId);
        if (c) { c.name = name; c.role = role; c.summary = summary; c.ref = ref; }
      } else {
        customCharacters.unshift({ id: "cc-" + Date.now(), ts: Date.now(), name, role, summary, ref });
      }
      store.set("nybc_custom_characters", customCharacters);
      byId("ccEditId").value = "";
      byId("customCharForm").reset();
      byId("customCharForm").style.display = "none";
      byId("ccSaveBtn").textContent = ex().cSave;
      renderCharacters();
    });
  }

  // Journal form & search
  if (byId("journalSearch")) byId("journalSearch").addEventListener("input", renderJournal);
  if (byId("journalCancelBtn")) {
    byId("journalCancelBtn").addEventListener("click", () => {
      editingJournalId = null;
      if (byId("journalTitleInput")) byId("journalTitleInput").value = "";
      byId("journalInput").value = "";
      renderJournal();
    });
  }
  byId("journalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = byId("journalInput").value.trim();
    const title = (byId("journalTitleInput")?.value || "").trim();
    if (!text) return;
    if (editingJournalId) {
      const entry = journalEntries.find((x) => x.id === editingJournalId);
      if (entry) { entry.title = title; entry.cat = journalCat; entry.text = text; }
      editingJournalId = null;
    } else {
      journalEntries.unshift({ id: "j-" + Date.now(), date: todayKey(), title, cat: journalCat, text });
    }
    store.set("nybc_journal", journalEntries);
    if (byId("journalTitleInput")) byId("journalTitleInput").value = "";
    byId("journalInput").value = "";
    markDailyStep("journal");
    renderJournal();
  });

  // Supporter currency switcher & Stripe Checkout / Payment Link
  document.querySelectorAll(".curr-btn").forEach((b) => {
    b.addEventListener("click", () => {
      selectedCurrency = b.dataset.curr;
      store.set("nybc_curr", selectedCurrency);
      updateSupporterUI();
    });
  });

  byId("btnSubscribeNow").addEventListener("click", async () => {
    trackMetric("checkout_start");
    const st = byId("subscribeStatus");
    st.textContent = "Se pregătește plata securizată...";
    const directMap = {
      RON: publicConfig?.paymentLinks?.ronUrl || "",
      EUR: publicConfig?.paymentLinks?.eurUrl || "",
      USD: publicConfig?.paymentLinks?.usdUrl || ""
    };

    try {
      const interval = localStorage.getItem("nybc_cycle") || "annual";
      const plan = interval === "annual" ? "yearly" : interval;
      const res = await fetch(apiEndpoint("/api/checkout"), {
        method: "POST",
        headers: await netlifyApiHeaders(),
        body: JSON.stringify({ plan, lang })
      });
      if (res.status === 409) {
        await syncServerStatus();
        st.textContent = "✓ Abonamentul tău Premium este deja activ.";
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data && data.url) {
          window.location.href = data.url;
          return;
        }
      }
    } catch (_) {}

    if (directMap[selectedCurrency]) {
      window.location.href = directMap[selectedCurrency];
      return;
    }

    st.textContent =
      "Configurează linkurile Stripe sau STRIPE_SECRET_KEY în panoul Founder Admin → ⚙️ AI & Plăți, sau activează cu un cod gratuit mai jos.";
  });

  byId("redeemForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = byId("redeemCodeInput").value.trim().toUpperCase();
    const st = byId("redeemStatus");
    if (!code) return;

    // Server-verified restore code via Netlify /api/restore (no client-side bypass)
    try {
      const res = await fetch(apiEndpoint("/api/restore"), {
        method: "POST",
        headers: await netlifyApiHeaders(),
        body: JSON.stringify({ code })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.premium) {
          await syncServerStatus();
          supporter = { active: true, plan: "RESTORE", currency: selectedCurrency };
          store.set("nybc_supporter", supporter);
          trackMetric("restore_ok");
          st.className = "status-note";
          st.textContent = "✓ Cod activat! Accesul tău Premium este activ.";
          byId("redeemCodeInput").value = "";
          updateSupporterUI();
          return;
        }
      }
    } catch (_) {}

    st.className = "status-note error";
    st.textContent = "Cod invalid sau expirat.";
  });

  // Sync server status & check Stripe return query params (?session_id=...)
  (async function checkSubscriptionReturn() {
    await syncServerStatus();
    const params = new URLSearchParams(location.search);
    const sessionId = params.get("session_id") || "";
    if (sessionId && location.protocol.startsWith("http")) {
      const curr = params.get("currency") || selectedCurrency;
      try {
        const res = await fetch(apiEndpoint("/api/claim"), {
          method: "POST",
          headers: await netlifyApiHeaders(),
          body: JSON.stringify({ session_id: sessionId })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.ok) {
          await syncServerStatus();
          supporter = { active: true, plan: "STRIPE", currency: curr };
          store.set("nybc_supporter", supporter);
          trackMetric("premium_activated");
        }
      } catch (_) {}
      updateSupporterUI();
      history.replaceState({}, "", location.pathname);
    }
  })();

  // Local settings
  byId("aiModeSelect").value = settings.aiMode;
  byId("geminiKeyInput").value = settings.geminiKey || "";
  byId("btnSaveSettings").addEventListener("click", () => {
    settings.aiMode = byId("aiModeSelect").value;
    settings.geminiKey = byId("geminiKeyInput").value.trim();
    store.set("nybc_settings", settings);
    updateSupporterUI();
    byId("settingsStatus").textContent = "✓ Setările au fost salvate!";
  });
  // JSON Backup Export & Import (journal, custom verses, custom characters, chat)
  if (byId("btnBackupExport")) {
    byId("btnBackupExport").addEventListener("click", () => {
      const payload = {
        version: 2,
        exportedAt: new Date().toISOString(),
        journal: journalEntries,
        customVerses,
        customCharacters,
        chat: chatHistory
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: `not-your-bible-chat-backup-${todayKey()}.json` });
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (byId("settingsStatus")) byId("settingsStatus").textContent = ex().backupExported;
    });
  }
  if (byId("btnBackupImport") && byId("backupFileInput")) {
    byId("btnBackupImport").addEventListener("click", () => byId("backupFileInput").click());
    byId("backupFileInput").addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      e.target.value = "";
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (!parsed || typeof parsed !== "object") throw new Error("bad");
        if (Array.isArray(parsed.journal)) {
          const map = new Map(journalEntries.map((n) => [String(n.id), n]));
          parsed.journal.forEach((n) => {
            if (n && typeof n.text === "string" && n.text.trim()) {
              map.set(String(n.id || Date.now()), {
                id: n.id || "j-" + Date.now(),
                date: n.date || todayKey(),
                title: typeof n.title === "string" ? n.title.slice(0, 120) : "",
                cat: ["journal", "prayer", "chat"].includes(n.cat) ? n.cat : "journal",
                text: n.text.slice(0, 4000)
              });
            }
          });
          journalEntries = [...map.values()];
          store.set("nybc_journal", journalEntries);
        }
        if (Array.isArray(parsed.customVerses)) {
          const map = new Map(customVerses.map((v) => [String(v.id), v]));
          parsed.customVerses.forEach((v) => {
            if (v && typeof v.ref === "string" && typeof v.text === "string") {
              map.set(String(v.id || Date.now()), { id: v.id || "cv-" + Date.now(), ts: v.ts || Date.now(), ref: v.ref.slice(0, 80), text: v.text.slice(0, 1000), note: (v.note || "").slice(0, 500) });
            }
          });
          customVerses = [...map.values()];
          store.set("nybc_custom_verses", customVerses);
        }
        if (Array.isArray(parsed.customCharacters)) {
          const map = new Map(customCharacters.map((c) => [String(c.id), c]));
          parsed.customCharacters.forEach((c) => {
            if (c && typeof c.name === "string" && c.name.trim()) {
              map.set(String(c.id || Date.now()), { id: c.id || "cc-" + Date.now(), ts: c.ts || Date.now(), name: c.name.slice(0, 80), role: (c.role || "").slice(0, 120), summary: (c.summary || "").slice(0, 800), ref: (c.ref || "").slice(0, 120) });
            }
          });
          customCharacters = [...map.values()];
          store.set("nybc_custom_characters", customCharacters);
        }
        renderAll();
        if (byId("settingsStatus")) byId("settingsStatus").textContent = ex().backupRestored;
      } catch (_) {
        if (byId("settingsStatus")) byId("settingsStatus").textContent = ex().backupInvalid;
      }
    });
  }

  byId("btnClearChat").addEventListener("click", () => {
    chatHistory = [];
    store.set("nybc_chat", []);
    seenChatIds.clear();
    renderChat();
    byId("settingsStatus").textContent = "Istoricul chat a fost șters.";
  });
  if (byId("btnResetAllData")) {
    byId("btnResetAllData").addEventListener("click", () => {
      const msg =
        lang === "en"
          ? "Delete all local data (chat history, private journal, streak, and settings) from this device?"
          : lang === "de"
          ? "Alle lokalen Daten (Chatverlauf, Tagebuch, Streak und Einstellungen) von diesem Gerät löschen?"
          : "Ștergi toate datele locale (istoric chat, jurnal privat, serie zilnică și setări) de pe acest dispozitiv?";
      if (!confirm(msg)) return;
      [
        "nybc_chat",
        "nybc_journal",
        "nybc_custom_verses",
        "nybc_custom_characters",
        "nybc_streak",
        "nybc_daily_steps",
        "nybc_settings",
        "nybc_custom_notes",
        "nybc_ai_usage",
        "nybc_supporter",
        "nybc_admin_pass"
      ].forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch (_) {}
      });
      location.reload();
    });
  }

  // Admin subtabs & forms
  document.querySelectorAll("#adminSubtabs .subtab-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#adminSubtabs .subtab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      ["lesson", "daily", "qa", "plan", "config"].forEach((s) => {
        byId(`adm-${s}`).style.display = s === b.dataset.asub ? "flex" : "none";
      });
    });
  });

  byId("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pass = byId("adminPasswordInput").value.trim();
    byId("adminPasswordInput").value = "";
    await verifyAdminPass(pass, false);
    renderAdminLists();
  });

  byId("btnAdminLogout").addEventListener("click", () => {
    adminUnlocked = false;
    adminPassword = "";
    store.set("nybc_admin_pass", "");
    updateAdminUI();
    updateSupporterUI();
    byId("adminStatus").textContent = "Deconectat din Admin Cloud.";
  });

  byId("btnCancelLessonEdit").addEventListener("click", () => {
    byId("lessonForm").reset();
    byId("lsEditId").value = "";
    byId("btnSaveLesson").textContent = "Publică lecția";
    byId("btnCancelLessonEdit").style.display = "none";
  });

  byId("lessonForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = byId("lsEditId").value.trim();
    const payload = {
      kind: "note",
      action: editId ? "edit" : "add",
      id: editId || undefined,
      title: byId("lsTitle").value.trim(),
      ref: byId("lsRef").value.trim(),
      cat: byId("lsCat").value,
      lang: byId("lsLang").value,
      keywords: byId("lsKeywords").value.trim(),
      joke: byId("lsBody").value.trim(),
      moral: byId("lsMoral").value.trim()
    };
    if (!payload.title || !payload.joke) return;

    if (adminUnlocked && adminPassword) {
      try {
        const data = await adminPost(payload);
        cloudNotes = (data.notes || []).map((x) => ({ ...x, isCloud: true }));
        byId("lessonForm").reset();
        byId("lsEditId").value = "";
        byId("btnSaveLesson").textContent = "Publică lecția";
        byId("btnCancelLessonEdit").style.display = "none";
        byId("lessonStatus").className = "status-note";
        byId("lessonStatus").textContent = "☁️ Publicat live în Cloud pentru toți utilizatorii și AI!";
        renderAll();
      } catch (err) {
        byId("lessonStatus").className = "status-note error";
        byId("lessonStatus").textContent = err.message;
      }
      return;
    }

    if (editId) {
      customNotes = customNotes.map((n) => (n.id === editId ? { ...n, ...payload, id: editId } : n));
    } else {
      customNotes.unshift({ id: "local-" + Date.now(), ...payload });
    }
    store.set("nybc_custom_notes", customNotes);
    byId("lessonForm").reset();
    byId("lsEditId").value = "";
    byId("btnSaveLesson").textContent = "Publică lecția";
    byId("btnCancelLessonEdit").style.display = "none";
    byId("lessonStatus").textContent = "📱 Salvat local (conectează Admin Cloud pentru publicare globală).";
    renderAll();
  });

  byId("dailyAdminForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = byId("dailyAdminStatus");
    if (!adminUnlocked) {
      st.className = "status-note error";
      st.textContent = "Deblochează întâi parola de Admin mai sus pentru a publica Reflecția Zilei în Cloud.";
      return;
    }
    try {
      const data = await adminPost({
        kind: "daily",
        action: "add",
        date: byId("daDate").value || todayKey(),
        lang: byId("daLang").value,
        ref: byId("daRef").value.trim(),
        title: byId("daTitle").value.trim(),
        verse: byId("daVerse").value.trim(),
        body: byId("daBody").value.trim(),
        prompt: byId("daPrompt").value.trim()
      });
      cloudDaily = (data.daily || []).map((x) => ({ ...x, isCloud: true }));
      byId("dailyAdminForm").reset();
      dailyIdx = 0;
      st.className = "status-note";
      st.textContent = "☁️ Reflecția Zilei a fost publicată live!";
      renderAll();
    } catch (err) {
      st.className = "status-note error";
      st.textContent = err.message;
    }
  });

  byId("qaAdminForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = byId("qaAdminStatus");
    if (!adminUnlocked) {
      st.className = "status-note error";
      st.textContent = "Deblochează întâi parola de Admin mai sus.";
      return;
    }
    try {
      const data = await adminPost({
        kind: "qa",
        action: "add",
        tag: byId("qaTag").value.trim(),
        lang: byId("qaLang").value,
        question: byId("qaQuestion").value.trim(),
        answer: byId("qaAnswer").value.trim(),
        moral: byId("qaMoral").value.trim()
      });
      cloudQas = (data.qas || []).map((x) => ({ ...x, isCloud: true }));
      byId("qaAdminForm").reset();
      st.className = "status-note";
      st.textContent = "☁️ Întrebarea a fost publicată live în Explorează & AI!";
      renderAll();
    } catch (err) {
      st.className = "status-note error";
      st.textContent = err.message;
    }
  });

  byId("planAdminForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = byId("planAdminStatus");
    if (!adminUnlocked) {
      st.className = "status-note error";
      st.textContent = "Deblochează întâi parola de Admin mai sus.";
      return;
    }
    const days = [byId("plDay1").value.trim(), byId("plDay2").value.trim(), byId("plDay3").value.trim()]
      .filter(Boolean)
      .map((body, idx) => ({ day: idx + 1, title: `Day ${idx + 1}`, ref: "", body, prompt: "" }));
    try {
      const data = await adminPost({
        kind: "plan",
        action: "add",
        title: byId("plTitle").value.trim(),
        subtitle: byId("plSub").value.trim(),
        lang: byId("plLang").value,
        badge: `${days.length} Days · Founder`,
        days
      });
      cloudPlans = (data.plans || []).map((x) => ({ ...x, isCloud: true }));
      byId("planAdminForm").reset();
      st.className = "status-note";
      st.textContent = "☁️ Planul de studiu a fost publicat live!";
      renderAll();
    } catch (err) {
      st.className = "status-note error";
      st.textContent = err.message;
    }
  });

  byId("configAdminForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const st = byId("configAdminStatus");
    if (!adminUnlocked) {
      st.className = "status-note error";
      st.textContent = "Deblochează întâi parola de Admin mai sus.";
      return;
    }
    const codes = byId("cfgCodes")
      .value.split(",")
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);
    try {
      const data = await adminPost({
        action: "save_config",
        apiBaseUrl: byId("cfgApiBase") ? byId("cfgApiBase").value.trim() : "",
        aiInstructions: byId("cfgAi").value.trim(),
        paymentLinks: {
          ronUrl: byId("cfgLinkRon").value.trim(),
          eurUrl: byId("cfgLinkEur").value.trim(),
          usdUrl: byId("cfgLinkUsd").value.trim()
        },
        supporterCodes: codes
      });
      adminConfig = data.adminConfig || adminConfig;
      if (byId("cfgApiBase")) adminConfig.apiBaseUrl = byId("cfgApiBase").value.trim();
      st.className = "status-note";
      st.textContent = "☁️ Instrucțiunile AI, linkurile Stripe (5 lei / 1 € / 1 $) și codurile au fost salvate!";
      loadCloudContent();
    } catch (err) {
      st.className = "status-note error";
      st.textContent = err.message;
    }
  });

  byId("btnExportJson").addEventListener("click", async () => {
    const json = JSON.stringify({ notes: getCombinedNotes(), daily: cloudDaily, qas: cloudQas, plans: cloudPlans }, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      byId("lessonStatus").textContent = "✓ Backup JSON copiat în clipboard!";
    } catch (_) {}
  });

  // PWA & Mobile Viewport
  const ua = navigator.userAgent || "";
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (/FBAN|FBAV|Instagram|TikTok|Snapchat/i.test(ua) && !isStandalone) byId("inAppBanner").hidden = false;
  byId("btnCloseInApp").addEventListener("click", () => (byId("inAppBanner").hidden = true));

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });
  byId("btnInstallPwa").addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt = null;
      return;
    }
    byId("installStatus").textContent = /iPhone|iPad/i.test(ua)
      ? "Pe iPhone (Safari): apasă Share (↑) → Add to Home Screen."
      : "Pe Android (Chrome): apasă meniul ⋮ → Install app.";
  });

  const layoutEl = byId("appLayout");
  function syncViewport() {
    if (window.innerWidth > 960) {
      document.documentElement.style.removeProperty("--app-h");
      layoutEl.classList.remove("kb-open");
      return;
    }
    if (window.visualViewport) {
      const vh = Math.round(window.visualViewport.height);
      document.documentElement.style.setProperty("--app-h", `${vh}px`);
      layoutEl.classList.toggle("kb-open", window.innerHeight - vh > 140);
    }
  }
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);
  window.addEventListener("resize", syncViewport);
  syncViewport();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNativeApp()) {
    navigator.serviceWorker.register("./sw.js").then((r) => r.update().catch(() => {})).catch(() => {});
  }

  // Direct Contact Form (Web3Forms / Formspree — works on GitHub Pages without backend)
  const directContactForm = byId("directContactForm");
  if (directContactForm) {
    directContactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const t = UI[lang];
      const name = (byId("directContactName")?.value || "").trim();
      const email = (byId("directContactEmail")?.value || "").trim();
      const topic = byId("directContactTopic")?.value || "Question / Feedback";
      const message = (byId("directContactMessage")?.value || "").trim();
      const botcheck = byId("directContactBotcheck");
      const statusEl = byId("directContactStatus");
      const btn = byId("btnDirectContactSubmit");

      statusEl.className = "status-note";

      if (botcheck && botcheck.checked) {
        directContactForm.reset();
        statusEl.textContent = t.contactSuccess;
        return;
      }

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        statusEl.className = "status-note error";
        statusEl.textContent = t.contactInvalid;
        return;
      }

      btn.disabled = true;
      btn.textContent = t.contactBtnSending;
      statusEl.textContent = "";

      try {
        const subject = `"Not your bible chat" — ${topic} (${lang.toUpperCase()})`;
        let res, data;
        if (FORMSPREE_ENDPOINT) {
          res = await fetch(FORMSPREE_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({
              _subject: subject,
              _replyto: email,
              name,
              email,
              topic,
              language: lang.toUpperCase(),
              message,
              source: "\"Not your bible chat\"",
              page_url: location.href
            })
          });
          data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Formspree request failed");
        } else {
          res = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify({
              access_key: WEB3FORMS_KEY,
              subject,
              from_name: "\"Not your bible chat\" App",
              replyto: email,
              name,
              email,
              topic,
              language: lang.toUpperCase(),
              message,
              source: "\"Not your bible chat\"",
              page_url: location.href
            })
          });
          data = await res.json().catch(() => ({}));
          if (!res.ok || !data.success) throw new Error(data.message || "Web3Forms request failed");
        }

        directContactForm.reset();
        statusEl.className = "status-note";
        statusEl.textContent = t.contactSuccess;
      } catch (err) {
        console.error("[\"Not your bible chat\" contact form]", err);
        statusEl.className = "status-note error";
        statusEl.textContent = t.contactError;
      } finally {
        btn.disabled = false;
        btn.textContent = UI[lang].contactBtnSend;
      }
    });
  }

  // Boot
  byId("daDate").value = todayKey();
  applyLanguage(lang);
  const bootParams = new URLSearchParams(location.search);
  const bootTopic = (bootParams.get("topic") || "").toLowerCase().trim();
  const bootQ = (bootParams.get("q") || "").trim().slice(0, 500);
  const bootStart = bootParams.get("start") === "1";
  const hash = (location.hash || "").replace("#", "");
  if (["today", "chat", "explore", "supporter", "admin"].includes(hash)) switchTab(hash);
  if (bootTopic || bootQ || bootStart) {
    switchTab("chat");
    if (bootTopic) {
      window.__NYBC_OPEN_TOPIC(bootTopic, urlLang || lang);
    } else if (bootQ) {
      const inp = byId("chatInput");
      if (inp) { inp.value = bootQ; inp.focus(); }
    }
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (_) {}
  }
  loadCloudContent();
  if (adminPassword) verifyAdminPass(adminPassword, true).then(() => renderAdminLists());
})();

// Contact is by email only: buttons that used to open the chat now open the mail app.
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("button, a");
  if (!b) return;
  const label = (b.textContent || "").trim();
  const isMail = /^(💬\s*)?(Scrie-mi|Email me|Schreib mir)/.test(label) || b.matches("[data-ask-prompt], #tbc_heroSecondary, #stepPillChat");
  if (!isMail || b.matches('a[href^="mailto:"]')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const subject = b.dataset.askPrompt || b.dataset.prompt || "Not Your Bible Chat";
  location.href = "mailto:11constantindan@gmail.com?subject=" + encodeURIComponent(subject);
}, true);
