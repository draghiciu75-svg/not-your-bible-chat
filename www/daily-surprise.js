/* Gândul Zilei — Daily Surprise Widget (Lidl/Kaufland Advent coupon reveal style) */
(function () {
  "use strict";

  const cfg = window.DAILY_SURPRISE_CONFIG || {};
  const lang = (cfg.lang || document.documentElement.lang || "ro").slice(0, 2);
  const editUrl = cfg.editUrl || "";
  const dataUrl = cfg.dataUrl || "./gandul-zilei.json";
  const storageKey = cfg.storageKey || "daily_surprise_opened_date_v1";

  const COPY = {
    ro: {
      fab: "Gândul Zilei",
      badge: "Surpriza zilei",
      wrappedTitle: "Ai un gând surpriză pentru azi",
      wrappedSub: "Apasă mai jos ca să-l deschizi — mâine te așteaptă altul.",
      revealBtn: "Deschide surpriza zilei",
      close: "Închide",
      tomorrow: "Revino mâine pentru un gând nou.",
      edit: "Editează gândurile ↗",
      emptyTitle: "[Adaugă gândul zilei]",
      emptyText: "Editează fișierul www/gandul-zilei.json pe GitHub pentru a adăuga gândul pentru azi."
    },
    en: {
      fab: "Thought of the Day",
      badge: "Daily surprise",
      wrappedTitle: "You have a surprise thought for today",
      wrappedSub: "Tap below to open it — a new one waits tomorrow.",
      revealBtn: "Open today’s surprise",
      close: "Close",
      tomorrow: "Come back tomorrow for a new thought.",
      edit: "Edit thoughts ↗",
      emptyTitle: "[Add today’s thought]",
      emptyText: "Edit www/gandul-zilei.json on GitHub to add your thought for today."
    }
  };
  const t = COPY[lang] || COPY.ro;

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDate() {
    try {
      return new Intl.DateTimeFormat(lang === "ro" ? "ro-RO" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(new Date());
    } catch {
      return todayKey();
    }
  }

  function dayOfYearIndex(len) {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const day = Math.floor(diff / 86400000);
    return ((day % len) + len) % len;
  }

  // Entries still holding the [placeholder] text are never shown.
  function isReal(item) {
    return Boolean(item && item.text && !String(item.text).trim().startsWith("["));
  }

  function pickEntry(list) {
    if (!Array.isArray(list) || list.length === 0) return null;
    const today = todayKey();
    const exact = list.find((item) => item && item.date === today);
    if (isReal(exact)) return exact;
    const valid = list.filter((item) => isReal(item));
    if (valid.length === 0) return null;
    return valid[dayOfYearIndex(valid.length)];
  }

  function escapeText(el, value) {
    el.textContent = value || "";
  }

  function launchConfetti(container) {
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#fbbf24", "#f59e0b", "#142d27", "#34d399", "#f87171", "#60a5fa"];
    container.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const piece = document.createElement("i");
      const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
      const dist = 70 + Math.random() * 110;
      piece.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      piece.style.setProperty("--dy", `${Math.sin(angle) * dist - 30}px`);
      piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 540}deg`);
      piece.style.background = colors[i % colors.length];
      container.appendChild(piece);
    }
    window.setTimeout(() => { container.innerHTML = ""; }, 1000);
  }

  function isOpenedToday() {
    try {
      return window.localStorage.getItem(storageKey) === todayKey();
    } catch {
      return false;
    }
  }

  function markOpenedToday() {
    try {
      window.localStorage.setItem(storageKey, todayKey());
    } catch {
      /* ignore storage errors */
    }
  }

  function init() {
    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "daily-surprise-fab" + (isOpenedToday() ? "" : " is-unread");
    fab.setAttribute("aria-haspopup", "dialog");
    fab.innerHTML = `<span class="daily-surprise-fab-icon" aria-hidden="true">🎁</span><span></span>`;
    fab.querySelector("span:last-child").textContent = t.fab;

    const dot = document.createElement("span");
    dot.className = "daily-surprise-dot";
    dot.textContent = "1";
    dot.hidden = isOpenedToday();
    fab.appendChild(dot);

    const backdrop = document.createElement("div");
    backdrop.className = "ds-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const modal = document.createElement("div");
    modal.className = "ds-modal";

    const confetti = document.createElement("div");
    confetti.className = "ds-confetti";
    confetti.setAttribute("aria-hidden", "true");

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ds-close";
    closeBtn.setAttribute("aria-label", t.close);
    closeBtn.textContent = "✕";

    const badge = document.createElement("span");
    badge.className = "ds-badge";
    badge.textContent = t.badge;

    const dateEl = document.createElement("p");
    dateEl.className = "ds-date";
    dateEl.textContent = formatDate();

    const wrapped = document.createElement("div");
    wrapped.className = "ds-wrapped";
    const wIcon = document.createElement("span");
    wIcon.className = "ds-wrapped-icon";
    wIcon.setAttribute("aria-hidden", "true");
    wIcon.textContent = "🎁";
    const wTitle = document.createElement("h3");
    wTitle.className = "ds-wrapped-title";
    wTitle.textContent = t.wrappedTitle;
    const wSub = document.createElement("p");
    wSub.className = "ds-wrapped-sub";
    wSub.textContent = t.wrappedSub;
    const revealBtn = document.createElement("button");
    revealBtn.type = "button";
    revealBtn.className = "ds-reveal-btn";
    revealBtn.textContent = `✨ ${t.revealBtn}`;
    wrapped.append(wIcon, wTitle, wSub, revealBtn);

    const revealed = document.createElement("div");
    revealed.className = "ds-revealed";
    revealed.hidden = true;
    const rTitle = document.createElement("h3");
    rTitle.className = "ds-revealed-title";
    const rText = document.createElement("p");
    rText.className = "ds-revealed-text";
    const rAuthor = document.createElement("p");
    rAuthor.className = "ds-revealed-author";
    revealed.append(rTitle, rText, rAuthor);

    const footer = document.createElement("div");
    footer.className = "ds-footer";
    const tomorrow = document.createElement("span");
    tomorrow.textContent = t.tomorrow;
    footer.appendChild(tomorrow);

    modal.append(confetti, closeBtn, badge, dateEl, wrapped, revealed, footer);
    backdrop.appendChild(modal);
    fab.hidden = true;
    document.body.append(fab, backdrop);
    fetch(dataUrl, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((json) => { fab.hidden = !pickEntry(json); })
      .catch(() => {});

    let loadedEntry = null;
    let loadPromise = null;

    function loadEntry() {
      if (loadPromise) return loadPromise;
      loadPromise = fetch(dataUrl, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : []))
        .then((json) => {
          loadedEntry = pickEntry(json);
          return loadedEntry;
        })
        .catch(() => {
          loadedEntry = null;
          return null;
        });
      return loadPromise;
    }

    function showEntry(entry, animateConfetti) {
      wrapped.hidden = true;
      revealed.hidden = false;
      const item = entry || { title: t.emptyTitle, text: t.emptyText, author: "" };
      escapeText(rTitle, item.title);
      escapeText(rText, item.text);
      if (item.author) {
        rAuthor.hidden = false;
        escapeText(rAuthor, item.author);
      } else {
        rAuthor.hidden = true;
      }
      if (animateConfetti) launchConfetti(confetti);
      markOpenedToday();
      fab.classList.remove("is-unread");
      dot.hidden = true;
    }

    function openModal() {
      backdrop.hidden = false;
      if (isOpenedToday()) {
        loadEntry().then((entry) => showEntry(entry, false));
      } else {
        wrapped.hidden = false;
        revealed.hidden = true;
        loadEntry();
      }
      closeBtn.focus();
    }

    function closeModal() {
      backdrop.hidden = true;
      fab.focus();
    }

    fab.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !backdrop.hidden) closeModal();
    });
    revealBtn.addEventListener("click", () => {
      loadEntry().then((entry) => showEntry(entry, true));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
