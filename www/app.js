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
  let customNotes = store.get("nybc_custom_notes", []);
  let chatHistory = store.get("nybc_chat", []);

  let cloudNotes = [];
  let cloudDaily = [];
  let cloudQas = [];
  let cloudPlans = [];
  const DEFAULT_API_BASE = "https://not-your-bible-chat.vercel.app";
  const GH_CLOUD_JSON = "https://draghiciu75-svg.github.io/not-your-bible-chat/cloud-content.json";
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

  function canUseRemoteApi() {
    return location.protocol.startsWith("http") || isNativeApp();
  }

  if (isNativeApp()) {
    document.documentElement.classList.add("native-app");
  }

  let publicConfig = { apiBaseUrl: DEFAULT_API_BASE, aiInstructions: "", paymentLinks: { ronUrl: "", eurUrl: "", usdUrl: "" }, stripeApiReady: false };

  function apiEndpoint(path) {
    const base = String(publicConfig?.apiBaseUrl || "").trim().replace(/\/+$/, "");
    if (base && /^https?:\/\//i.test(base)) return `${base}${path}`;
    if (isNativeApp() || location.hostname.endsWith("github.io")) return `${DEFAULT_API_BASE}${path}`;
    return path;
  }

  let adminPassword = store.get("nybc_admin_pass", "");
  let adminUnlocked = false;
  let adminBackend = "netlify"; // "netlify" | "github"
  const GH_REPO = "draghiciu75-svg/not-your-bible-chat";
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
    ctx.fillText("draghiciu75-svg.github.io/not-your-bible-chat", 100, 1272);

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
    const q = normalize((byId("verseSearch")?.value || "").trim());
    listEl.innerHTML = "";

    VERSES.forEach((v) => {
      const loc = v[lang] || v.ro;
      if (q && !normalize(`${loc.cat} ${loc.ref} ${loc.text} ${loc.note}`).includes(q)) return;
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="eyebrow">${esc(loc.cat)}</span>
          <strong style="font-family:var(--font-mono);font-size:0.75rem;color:var(--sage);">${esc(loc.ref)}</strong>
        </div>
        <p style="font-family:var(--font-serif);font-style:italic;font-size:1.04rem;margin-bottom:8px;">${esc(loc.text)}</p>
        <p style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:12px;">${esc(loc.note)}</p>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" class="btn btn-dark btn-sm btn-v-chat">${esc(UI[lang].discussBtn)}</button>
          <button type="button" class="btn btn-outline btn-sm btn-v-audio">🔊</button>
          <button type="button" class="btn btn-outline btn-sm btn-v-png">📸 PNG</button>
        </div>
      `;
      card.querySelector(".btn-v-chat").addEventListener("click", () => {
        switchTab("chat");
        sendQuestion(`${loc.ref}: ${loc.text}`);
      });
      card.querySelector(".btn-v-audio").addEventListener("click", () => speakText(`${loc.ref}. ${loc.text} ${loc.note}`));
      card.querySelector(".btn-v-png").addEventListener("click", () => downloadStoryCardPng(loc.ref, loc.cat, loc.text, loc.note));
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
    return Boolean(isNativeApp() || supporter.active || adminUnlocked || settings.geminiKey);
  }

  function remainingFreeAI() {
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
          mDesc: "\"Not your bible chat\" a fost creat de Constantin Daniel Ziegler (M.A. Teologie, Friedensau · 20+ ani de consiliere) ca o alternativă onestă și caldă la instituțiile religioase rigide. În această ediție mobilă ai acces liber la chat-ul AI 24/7, reflecțiile zilnice, planurile ghidate și jurnalul privat — fără reclame."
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
    return null;
  }

  async function askLiveAI(question) {
    if (!hasUnlimitedAI() && remainingFreeAI() <= 0) {
      return { limitHit: true };
    }

    const recentHistory = chatHistory
      .filter((m) => m.id !== "typing" && m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    if (!settings.geminiKey && canUseRemoteApi()) {
      const res = await fetch(apiEndpoint("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, lang, humor: settings.humor, history: recentHistory })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.reply) {
          if (!hasUnlimitedAI()) {
            dailyUsage.count += 1;
            store.set("nybc_ai_usage", dailyUsage);
            updateSupporterUI();
          }
          return {
            ref: data.usedFounderKnowledge ? "Constantin Ziegler · Cloud AI" : "Constantin Ziegler · AI Live",
            text: data.reply,
            moral: ""
          };
        }
      }
    }

    if (settings.geminiKey) {
      const langName = lang === "ro" ? "Romanian" : lang === "de" ? "German" : "English";
      const sys = `You are Constantin Daniel Ziegler (20+ years counseling, M.A. Theology, Founder of "Not your church"). Reply in ${langName} with sparkling humor, warm self-irony, playful sarcasm at rigid religious pomp (never cruel to people), radical tolerance, optimism, and honest historical Bible context.`;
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

    if (settings.aiMode === "offline") {
      if (localMatch) return localMatch;
    } else if (settings.aiMode === "ai") {
      try {
        const aiRes = await askLiveAI(question);
        if (aiRes?.limitHit) {
          return { ref: "Premium", text: UI[lang].quotaLimitTitle + "\n\n" + UI[lang].quotaLimitBody, moral: "" };
        }
        if (aiRes) return aiRes;
      } catch (_) {}
      if (localMatch) return localMatch;
    } else {
      if (localMatch) return localMatch;
      try {
        const aiRes = await askLiveAI(question);
        if (aiRes?.limitHit) {
          return { ref: "Premium", text: UI[lang].quotaLimitTitle + "\n\n" + UI[lang].quotaLimitBody, moral: "" };
        }
        if (aiRes) return aiRes;
      } catch (_) {}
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

  function renderChat() {
    const box = byId("chatMessages");
    box.innerHTML = "";
    const t = UI[lang];

    const msgs = chatHistory.length
      ? chatHistory
      : [{ id: "welcome", role: "bot", ref: "Constantin Ziegler · 20+ yrs counseling", text: t.welcomeMsg, moral: t.welcomeMoral, reactions: {} }];

    msgs.forEach((m) => {
      const row = document.createElement("div");
      row.className = `msg-row ${m.role}`;

      if (m.role === "bot") {
        const av = document.createElement("img");
        av.src = "pastor.jpg";
        av.alt = "Constantin Ziegler";
        av.className = "msg-avatar";
        row.appendChild(av);
      }

      const bubble = document.createElement("div");
      bubble.className = "bubble";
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

      if (m.moral) {
        const moralEl = document.createElement("div");
        moralEl.className = "bubble-moral";
        moralEl.textContent = `${t.moralPrefix}${m.moral}`;
        bubble.appendChild(moralEl);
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

  const CRISIS_RE = /\b(suicid[a-z]*|kill\s+myself|killing\s+myself|end\s+my\s+life|end\s+it\s+all|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|don['’]?t\s+want\s+to\s+live|self[-\s]?harm|hurt\s+myself|harm\s+myself|sinucid[a-z]*|vreau\s+sa\s+mor|as\s+vrea\s+sa\s+mor|nu\s+mai\s+vreau\s+sa\s+traiesc|sa-mi\s+iau\s+viata|imi\s+iau\s+viata|imi\s+pun\s+capat\s+zilelor|sa\s+ma\s+omor|ma\s+omor|suizid[a-z]*|mich\s+umbringen|bringe\s+mich\s+um|will\s+sterben|mochte\s+sterben|nicht\s+mehr\s+leben|selbstmord[a-z]*)\b/i;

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
      el.innerHTML = 'AI-ul poate greși · Nu este psihoterapie sau act medical · Ajutor de criză: <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (RO/UE)</a> · <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (SUA/CA)</a> · <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a>';
    } else if (lang === "de") {
      el.innerHTML = 'KI kann Fehler machen · Keine Psychotherapie · Krisenhilfe: <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a> · <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (EU)</a> · <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (US/CA)</a>';
    } else {
      el.innerHTML = 'AI can make mistakes · Not psychotherapy or medical care · Crisis help: <a href="tel:988" style="color:inherit;text-decoration:underline;font-weight:700;">988 (US/CA)</a> · <a href="tel:112" style="color:inherit;text-decoration:underline;font-weight:700;">112 (EU/RO)</a> · <a href="tel:08001110111" style="color:inherit;text-decoration:underline;font-weight:700;">0800 111 0 111 (DE)</a>';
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
    byId("sendBtn").disabled = true;
    markDailyStep("chat");

    chatHistory.push({ id: "u-" + Date.now(), role: "user", text });

    // Instant client-side crisis safety guardrail (never sent to AI, never uses quota)
    if (CRISIS_RE.test(normalize(text))) {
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
    chatHistory.push({ id: "b-" + Date.now(), role: "bot", ref: reply.ref, text: reply.text, moral: reply.moral, reactions: {} });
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

  function renderTrivia() {
    const list = byId("triviaList");
    list.innerHTML = "";
    TRIVIA.forEach((item, qIdx) => {
      const loc = item[lang] || item.ro;
      const card = document.createElement("article");
      card.className = "card card-cream";
      card.innerHTML = `
        <span class="eyebrow">QUIZ #${qIdx + 1}</span>
        <h3 style="font-size:1.08rem;margin:8px 0 6px;">${loc.q}</h3>
        <div class="tr-opts"></div>
        <div class="status-note tr-exp" style="margin-top:10px;"></div>
      `;
      const optsBox = card.querySelector(".tr-opts");
      const expEl = card.querySelector(".tr-exp");
      loc.opts.forEach((opt, oIdx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "trivia-opt";
        b.textContent = opt;
        b.addEventListener("click", () => {
          optsBox.querySelectorAll("button").forEach((btn, idx) => {
            btn.classList.remove("correct", "wrong");
            if (idx === loc.correct) btn.classList.add("correct");
            else if (idx === oIdx) btn.classList.add("wrong");
          });
          expEl.textContent = loc.explain;
        });
        optsBox.appendChild(b);
      });
      list.appendChild(card);
    });
  }

  function renderJournal() {
    const list = byId("journalList");
    list.innerHTML = "";
    if (!journalEntries.length) {
      list.innerHTML = `<div class="card card-cream" style="color:var(--muted);">${UI[lang].journalEmpty}</div>`;
      return;
    }
    journalEntries.forEach((j) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);">${esc(j.date)}</span>
          <button type="button" class="btn btn-danger btn-sm">${esc(UI[lang].deleteBtn)}</button>
        </div>
        <p style="font-size:0.92rem;white-space:pre-line;">${esc(j.text)}</p>
      `;
      card.querySelector("button").addEventListener("click", () => {
        journalEntries = journalEntries.filter((x) => x.id !== j.id);
        store.set("nybc_journal", journalEntries);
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

  // Explore subtabs & filters
  function activateExploreSubtab(name) {
    document.querySelectorAll("#exploreSubtabs .subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.sub === name));
    ["lessons", "verses", "qa", "trivia", "journal"].forEach((s) => {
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
  byId("journalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = byId("journalInput").value.trim();
    if (!text) return;
    journalEntries.unshift({ id: "j-" + Date.now(), date: todayKey(), text });
    store.set("nybc_journal", journalEntries);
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
    const st = byId("subscribeStatus");
    st.textContent = "Se pregătește plata securizată...";
    const directMap = {
      RON: publicConfig?.paymentLinks?.ronUrl || "",
      EUR: publicConfig?.paymentLinks?.eurUrl || "",
      USD: publicConfig?.paymentLinks?.usdUrl || ""
    };

    try {
      const interval = localStorage.getItem("nybc_cycle") || "annual";
      const res = await fetch(apiEndpoint("/api/subscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "checkout", currency: selectedCurrency, interval, lang })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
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

    // Try server endpoint first (Netlify/Vercel)
    try {
      const res = await fetch(apiEndpoint("/api/subscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "redeem_code", code })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.active) {
          supporter = { active: true, plan: "CODE", currency: selectedCurrency };
          store.set("nybc_supporter", supporter);
          st.className = "status-note";
          st.textContent = "✓ Cod activat! Ai acum acces nelimitat la AI Chat.";
          byId("redeemCodeInput").value = "";
          updateSupporterUI();
          return;
        }
      }
    } catch (_) {}

    // Fallback: SHA-256 verification against cloud-content.json (GitHub Pages)
    try {
      const hashes = Array.isArray(publicConfig?.supporterCodeHashes) ? publicConfig.supporterCodeHashes : [];
      const h = await sha256Hex(code);
      if (hashes.includes(h)) {
        supporter = { active: true, plan: "CODE", currency: selectedCurrency };
        store.set("nybc_supporter", supporter);
        st.className = "status-note";
        st.textContent = "✓ Cod activat! Ai acum acces nelimitat.";
        byId("redeemCodeInput").value = "";
        updateSupporterUI();
        return;
      }
    } catch (_) {}

    st.className = "status-note error";
    st.textContent = "Cod invalid sau expirat.";
  });

  // Check Stripe return query params (?subscribed=1&session_id=...)
  (async function checkSubscriptionReturn() {
    const params = new URLSearchParams(location.search);
    if (params.get("subscribed") === "1") {
      const sessionId = params.get("session_id") || "";
      const curr = params.get("currency") || selectedCurrency;
      if (sessionId && location.protocol.startsWith("http")) {
        try {
          const res = await fetch(apiEndpoint("/api/subscribe"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "verify_session", sessionId })
          });
          const data = await res.json();
          if (data?.active) {
            supporter = { active: true, plan: "STRIPE", currency: curr };
            store.set("nybc_supporter", supporter);
          }
        } catch (_) {}
      } else {
        supporter = { active: true, plan: "STRIPE_LINK", currency: curr };
        store.set("nybc_supporter", supporter);
      }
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
  byId("btnClearChat").addEventListener("click", () => {
    chatHistory = [];
    store.set("nybc_chat", []);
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
