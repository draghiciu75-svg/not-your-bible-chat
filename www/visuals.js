// Not Your Bible Chat — Dynamic Thematic Photography & Scroll-Motion Layer (www/)
// Pure visual/UI layer: adds content-matched photography, hover motion, scroll reveals & lightbox.
// Zero editorial text added or modified.
(() => {
  const localPhoto = (name) => new URL(`./img/editorial/${name}.webp`, document.baseURI).href;
  const PHOTOS = {
    sunrise:   localPhoto("sunrise"),
    coffee:    localPhoto("coffee"),
    bible:     localPhoto("bible"),
    library:   localPhoto("library"),
    forest:    localPhoto("forest"),
    journal:   localPhoto("journal"),
    community: localPhoto("community"),
    healing:   localPhoto("healing"),
    morning:   localPhoto("morning"),
    study:     localPhoto("study"),
    ocean:     localPhoto("ocean"),
    talk:      localPhoto("talk"),
    mountain:  localPhoto("mountain"),
    podcast:   localPhoto("podcast"),
    rain:      localPhoto("rain"),
    friends:   localPhoto("friends"),
    field:     localPhoto("field"),
    stars:     localPhoto("stars"),
    books:     localPhoto("books"),
  };

  function openLightbox(src, alt) {
    let dlg = document.getElementById("nybcPhotoLightbox");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "nybcPhotoLightbox";
      dlg.className = "nybc-photo-lightbox";
      const close = document.createElement("button");
      close.type = "button";
      close.className = "nybc-lb-close";
      close.textContent = "×";
      close.setAttribute("aria-label", "Close");
      close.onclick = () => dlg.close();
      const img = document.createElement("img");
      img.id = "nybcPhotoLightboxImg";
      dlg.append(close, img);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
      document.body.append(dlg);
    }
    const img = document.getElementById("nybcPhotoLightboxImg");
    img.src = src;
    img.alt = alt || "";
    if (!dlg.open) dlg.showModal();
  }

  function makeImg(src, alt, cls = "") {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt || "";
    if (cls) img.className = cls;
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => {
      const wrap = img.closest("figure, .nybc-guide-cover, .nybc-feat-photo, .nybc-plan-photo");
      if (wrap) wrap.remove();
      else img.remove();
    };
    return img;
  }

  function matchTopicPhoto(text, fallbackKey = "sunrise") {
    const s = String(text || "").toLowerCase();
    if (s.includes("church") || s.includes("biseric") || s.includes("kirch") || s.includes("ran")) return PHOTOS.healing;
    if (s.includes("anxiet") || s.includes("pace") || s.includes("peace") || s.includes("angst") || s.includes("calm") || s.includes("ruhe")) return PHOTOS.ocean;
    if (s.includes("tace") || s.includes("silent") || s.includes("schweig") || s.includes("night")) return PHOTOS.stars;
    if (s.includes("indoial") || s.includes("doubt") || s.includes("zweifel") || s.includes("purpose") || s.includes("sens")) return PHOTOS.mountain;
    if (s.includes("doliu") || s.includes("grief") || s.includes("trauer") || s.includes("loss") || s.includes("pierd")) return PHOTOS.rain;
    if (s.includes("iert") || s.includes("forgiv") || s.includes("vergeb") || s.includes("relat") || s.includes("famil")) return PHOTOS.field;
    if (s.includes("podcast") || s.includes("audio")) return PHOTOS.podcast;
    if (s.includes("bibel") || s.includes("bible") || s.includes("bibli") || s.includes("scriptur")) return PHOTOS.bible;
    if (s.includes("rug") || s.includes("pray") || s.includes("gebet")) return PHOTOS.morning;
    return PHOTOS[fallbackKey] || PHOTOS.sunrise;
  }

  /* 1. Hero 4-photo thematic strip (rendered statically in HTML for zero CLS; wire jump clicks here) */
  function injectHeroStrip() {
    const existing = document.getElementById("nybcHeroStrip");
    if (existing) {
      if (existing.dataset.wired) return;
      existing.dataset.wired = "1";
      existing.querySelectorAll(".nybc-hero-thumb[data-jump]").forEach((fig) => {
        fig.addEventListener("click", () => {
          const target = document.querySelector(fig.dataset.jump);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
      return;
    }
    const trust = document.getElementById("tbcHeroTrust");
    if (!trust) return;
    const strip = document.createElement("div");
    strip.id = "nybcHeroStrip";
    strip.className = "nybc-hero-strip";
    strip.dataset.wired = "1";
    const items = [
      { src: PHOTOS.bible,   alt: "Open Bible",         href: "#tbcLenses" },
      { src: PHOTOS.coffee,  alt: "Honest conversation", href: "#tbcFeatures" },
      { src: PHOTOS.forest,  alt: "Quiet forest path",  href: "#tbcLessons" },
      { src: PHOTOS.sunrise, alt: "Peaceful sunrise",   href: "#tbcBlog" },
    ];
    items.forEach((it) => {
      const fig = document.createElement("figure");
      fig.className = "nybc-hero-thumb";
      fig.append(makeImg(it.src, it.alt));
      fig.addEventListener("click", () => {
        const target = document.querySelector(it.href);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      strip.append(fig);
    });
    trust.insertAdjacentElement("afterend", strip);
  }

  /* 2. Feature demo cards (4 visual headers in #tbcFeatures) */
  function injectFeaturePhotos() {
    const cards = document.querySelectorAll("#tbcFeatures .tbc-demo-card");
    const keys = [
      { src: PHOTOS.coffee,  alt: "Coffee and conversation" },
      { src: PHOTOS.books,   alt: "Library and study" },
      { src: PHOTOS.sunrise, alt: "Morning light and reflection" },
      { src: PHOTOS.journal, alt: "Private handwritten journal" },
    ];
    cards.forEach((card, i) => {
      if (card.querySelector(".nybc-feat-photo")) return;
      const item = keys[i % keys.length];
      const fig = document.createElement("figure");
      fig.className = "nybc-feat-photo";
      fig.append(makeImg(item.src, item.alt));
      fig.addEventListener("click", () => openLightbox(item.src, item.alt));
      card.prepend(fig);
    });
  }

  /* 3. Dynamic cross-fading lens photo inside #tbcLenses */
  function syncLensPhoto() {
    const card = document.querySelector("#tbcLenses .tbc-lens-verse-card");
    if (!card) return;
    const activeTab = document.querySelector("#tbcLensTabs button.active, #tbcLensTabs [aria-selected='true']");
    const hint = (activeTab?.dataset?.lens || activeTab?.textContent || "") + " " + (document.getElementById("tbcLensVerse")?.textContent || "");
    const wanted = matchTopicPhoto(hint, "ocean");
    let bg = card.querySelector(".nybc-lens-bg");
    if (!bg) {
      bg = makeImg(wanted, "", "nybc-lens-bg");
      bg.setAttribute("aria-hidden", "true");
      card.prepend(bg);
    } else if (bg.dataset.src !== wanted) {
      bg.style.opacity = "0.08";
      bg.dataset.src = wanted;
      setTimeout(() => {
        bg.src = wanted;
        bg.style.opacity = "";
      }, 140);
    }
  }

  /* 4. Editorial library cards (#tbcCarouselGrid) cover photos */
  function syncGuideCovers() {
    const cards = document.querySelectorAll("#tbcCarouselGrid .tbc-lesson-card");
    const fallbacks = ["healing", "ocean", "stars", "mountain", "rain", "field", "bible", "morning"];
    cards.forEach((card, i) => {
      if (card.querySelector(".nybc-guide-cover")) return;
      const hint = (card.getAttribute("href") || "") + " " + (card.querySelector("h3")?.textContent || "");
      const src = matchTopicPhoto(hint, fallbacks[i % fallbacks.length]);
      const cover = document.createElement("div");
      cover.className = "nybc-guide-cover";
      cover.append(makeImg(src, card.querySelector("h3")?.textContent || ""));
      card.prepend(cover);
    });
  }

  /* 5. Blog hub cards (#tbcBlogGrid) photographic art layer */
  function syncBlogPhotos() {
    const cards = document.querySelectorAll("#tbcBlogGrid .tbc-blog-card");
    const fallbacks = ["healing", "ocean", "stars", "mountain", "rain", "field"];
    cards.forEach((card, i) => {
      const art = card.querySelector(".tbc-blog-art");
      if (!art || art.querySelector(".nybc-blog-photo")) return;
      const linkHref = card.querySelector("a")?.getAttribute("href") || "";
      const titleText = card.querySelector("h3")?.textContent || "";
      const src = matchTopicPhoto(linkHref + " " + titleText, fallbacks[i % fallbacks.length]);
      const img = makeImg(src, titleText, "nybc-blog-photo");
      img.setAttribute("aria-hidden", "true");
      art.prepend(img);
    });
  }

  /* 6. Section banners on landing (Questions, Final CTA, Mission) */
  function injectLandingBanners() {
    const qHead = document.querySelector("#tbcQuestions .tbc-sec-head");
    if (qHead && !document.getElementById("nybcQuestionsBanner")) {
      const fig = document.createElement("figure");
      fig.id = "nybcQuestionsBanner";
      fig.className = "nybc-section-banner";
      fig.append(makeImg(PHOTOS.friends, "Community conversation"));
      fig.addEventListener("click", () => openLightbox(PHOTOS.friends, "Community conversation"));
      qHead.insertAdjacentElement("afterend", fig);
    }

    const finalBanner = document.querySelector(".tbc-final-banner");
    if (finalBanner && !finalBanner.querySelector(".nybc-cta-bg")) {
      const bg = makeImg(PHOTOS.sunrise, "", "nybc-cta-bg");
      bg.setAttribute("aria-hidden", "true");
      finalBanner.prepend(bg);
    }
  }

  /* 7. App-mode photographic banners (all 7 app tabs + guided plan cards) */
  function injectAppBanners() {
    const targets = [
      { key: "today",   sel: "#view-today .container",   src: PHOTOS.sunrise,   alt: "Morning peace" },
      { key: "chat",    sel: "#view-chat .chat-empty",   src: PHOTOS.coffee,    alt: "Honest conversation" },
      { key: "bible",   sel: "#bibleRoot",               src: PHOTOS.bible,     alt: "Open Bible" },
      { key: "explore", sel: "#view-explore .container", src: PHOTOS.library,   alt: "Study library" },
      { key: "plans",   sel: "#view-plans .container",   src: PHOTOS.forest,    alt: "Quiet forest path" },
      { key: "journal", sel: "#view-journal .container", src: PHOTOS.journal,   alt: "Personal journal" },
      { key: "profile", sel: "#view-profile .container", src: PHOTOS.community, alt: "Human community" },
    ];
    targets.forEach((t) => {
      const host = document.querySelector(t.sel);
      if (!host || host.querySelector(`.nybc-app-banner[data-key="${t.key}"]`)) return;
      const fig = document.createElement("figure");
      fig.className = "nybc-app-banner";
      fig.dataset.key = t.key;
      fig.append(makeImg(t.src, t.alt));
      fig.addEventListener("click", () => openLightbox(t.src, t.alt));
      host.prepend(fig);
    });

    const planCards = document.querySelectorAll("#view-plans .card, #plansGrid > .card");
    const planPhotos = [PHOTOS.healing, PHOTOS.morning, PHOTOS.study, PHOTOS.forest, PHOTOS.field];
    planCards.forEach((card, i) => {
      if (card.querySelector(".nybc-plan-photo") || card.closest(".native-only-info")) return;
      const src = planPhotos[i % planPhotos.length];
      const box = document.createElement("div");
      box.className = "nybc-plan-photo";
      box.append(makeImg(src, card.querySelector("h3")?.textContent || ""));
      card.prepend(box);
    });
  }

  /* 8. Staggered Scroll-Reveal Observer */
  let revealObs = null;
  function wireReveals() {
    const selectors = [
      "#tbcFeatures .tbc-feat-row",
      "#tbcLenses .tbc-lens-grid",
      "#tbcLessons .tbc-lesson-card",
      "#tbcQa",
      "#tbcBlog .tbc-blog-card",
      "#tbcQuestions .tbc-question-item",
      "#tbcPricing .tbc-price-card",
      "#tbcFaq details",
      ".nybc-section-banner",
    ];
    const nodes = document.querySelectorAll(selectors.join(","));
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("nybc-in"));
      return;
    }
    if (!revealObs) {
      revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("nybc-in");
              revealObs.unobserve(e.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
      );
    }
    nodes.forEach((n) => {
      if (n.dataset.nybcRev) return;
      n.dataset.nybcRev = "1";
      n.classList.add("nybc-reveal");
      revealObs.observe(n);
    });
  }


  /* 9. Motion: reading-progress bar, header depth and gentle photo parallax (all skipped for reduced motion) */
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let parScan = null;
  function initMotion() {
    const header = document.querySelector(".tbc-nav");
    if (header && !header.dataset.nybcScroll) {
      header.dataset.nybcScroll = "1";
      const bar = document.createElement("div");
      bar.className = "nybc-scroll-bar";
      bar.setAttribute("aria-hidden", "true");
      document.body.prepend(bar);
      const upd = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = `${max > 20 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
        header.classList.toggle("nybc-scrolled", window.scrollY > 8);
      };
      window.addEventListener("scroll", upd, { passive: true });
      upd();
    }
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) return;
    if (!parScan) {
      const sel = ".nybc-section-banner img, .nybc-cta-bg, .nybc-app-banner img";
      const live = new Set();
      const seen = new WeakSet();
      let ticking = false;
      const update = () => {
        ticking = false;
        const vh = window.innerHeight;
        live.forEach((el) => {
          const r = (el.parentElement || el).getBoundingClientRect();
          const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
          el.style.setProperty("--nybc-par", `${(50 + p * 30).toFixed(1)}%`);
        });
      };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
        update();
      }, { rootMargin: "15% 0px" });
      window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener("resize", update);
      parScan = () => document.querySelectorAll(sel).forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    }
    parScan();
  }

  /* Store-style screenshot strip (like an app-store listing): real captures of the app, no text. */
  function injectStoreStrip() {
    let sec = document.getElementById("nybcStore");
    if (sec && sec.dataset.wired) return;
    if (!sec) {
      const hero = document.getElementById("tbcHero");
      if (!hero) return;
      const shots = ["today", "chat", "explore", "supporter"];
      sec = document.createElement("section");
      sec.id = "nybcStore";
      sec.className = "nybc-store";
      sec.setAttribute("aria-hidden", "true");
      sec.innerHTML =
        '<div class="nybc-store-track" id="nybcStoreTrack">' +
        shots.concat(shots).map((k, i) =>
          '<figure class="nybc-shot' + (i >= shots.length ? " nybc-shot-dup" : "") + '">' +
          '<img src="./img/screens/app-' + k + '.webp" alt="" width="390" height="844" loading="lazy" decoding="async" draggable="false"></figure>'
        ).join("") +
        "</div>";
      hero.insertAdjacentElement("afterend", sec);
    }
    sec.dataset.wired = "1";
    const track = sec.querySelector(".nybc-store-track");
    if (!track) return;
    const open = () => { const b = document.querySelector("#tbcHero [data-enter-app]"); if (b) b.click(); };
    let down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener("pointerdown", (e) => { down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener("pointerup", () => { down = false; });
    track.addEventListener("pointermove", (e) => {
      if (!down || e.pointerType === "touch") return;
      moved = Math.abs(e.clientX - sx); track.scrollLeft = sl - (e.clientX - sx);
    });
    track.addEventListener("click", (e) => { if (moved < 6 && e.target.closest(".nybc-shot")) open(); });
    // Endless loop: when the first set has scrolled past, jump back seamlessly.
    if (!REDUCED_MOTION) track.addEventListener("scroll", () => {
      const half = track.scrollWidth / 2;
      if (track.scrollLeft >= half) track.scrollLeft -= half;
      else if (track.scrollLeft <= 0 && half) track.scrollLeft += half;
    }, { passive: true });
    if (!REDUCED_MOTION) {
      track.scrollLeft = 1;
      let paused = false, last = 0;
      sec.addEventListener("pointerenter", () => { paused = true; });
      sec.addEventListener("pointerleave", () => { paused = false; });
      track.addEventListener("touchstart", () => { paused = true; }, { passive: true });
      const vis = { on: false };
      new IntersectionObserver((en) => { vis.on = en[0].isIntersecting; }).observe(sec);
      const step = (t) => {
        if (vis.on && !paused && !down && t - last > 16) { track.scrollLeft += 0.5; last = t; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  /* Store-style tabs: one section at a time instead of a single endless page.
     Labels mirror the header nav (so translations follow); without JS everything stays visible. */
  function initTabs() {
    if (document.getElementById("nybcTabs")) return;
    const defs = [
      ["tbcFeatures", 'a[href="#tbcFeatures"]'],
      ["tbcLenses", 'a[href="#tbcLenses"]'],
      ["tbcLessons", 'a[href="#tbcLessons"]'],
      ["tbcBlog", "[data-blog-nav]"],
      ["tbcQuestions", "[data-questions-nav]"],
      ["tbcPricing", 'a[href="#tbcPricing"]'],
      ["tbcFaq", 'a[href="#tbcFaq"]']
    ].filter(([id]) => document.getElementById(id));
    const anchor = document.getElementById("nybcStore") || document.getElementById("tbcHero");
    if (!defs.length || !anchor) return;
    const bar = document.createElement("nav");
    bar.id = "nybcTabs";
    bar.className = "nybc-tabs";
    bar.setAttribute("aria-label", "Sections");
    const inner = document.createElement("div");
    inner.className = "nybc-tabs-inner";
    inner.setAttribute("role", "tablist");
    bar.appendChild(inner);
    const btns = {};
    defs.forEach(([id]) => {
      const sec = document.getElementById(id);
      sec.classList.add("nybc-panel");
      sec.setAttribute("role", "tabpanel");
      const b = document.createElement("button");
      b.type = "button";
      b.id = "nybcTab-" + id;
      b.className = "nybc-tab";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", id);
      b.dataset.panel = id;
      sec.setAttribute("aria-labelledby", b.id);
      inner.appendChild(b);
      btns[id] = b;
    });
    const syncLabels = () => defs.forEach(([id, sel]) => {
      const el = document.querySelector(".tbc-nav " + sel);
      const t = el && el.textContent.replace(/\s+/g, " ").trim();
      if (t && btns[id].textContent !== t) btns[id].textContent = t;
    });
    syncLabels();
    const nav = document.querySelector(".tbc-nav");
    if (nav) new MutationObserver(syncLabels).observe(nav, { subtree: true, childList: true, characterData: true });
    anchor.insertAdjacentElement("afterend", bar);
    document.documentElement.classList.add("nybc-tabbed");

    const ids = defs.map((d) => d[0]);
    const resolvePanelId = (rawId) => {
      if (!rawId) return null;
      if (ids.includes(rawId)) return rawId;
      const target = document.getElementById(rawId);
      const panel = target && target.closest(".nybc-panel");
      return panel && ids.includes(panel.id) ? panel.id : null;
    };
    let current = null;
    function show(id, scroll) {
      if (!ids.includes(id)) return false;
      const changed = id !== current;
      current = id;
      ids.forEach((k) => {
        const on = k === id;
        document.getElementById(k).classList.toggle("nybc-on", on);
        btns[k].classList.toggle("is-active", on);
        btns[k].setAttribute("aria-selected", on ? "true" : "false");
        btns[k].tabIndex = on ? 0 : -1;
      });
      // Center the active pill inside the horizontal tablist only (never jerk vertical window scroll on load).
      if (scroll || changed && window.scrollY > 0) {
        const b = btns[id];
        const targetLeft = Math.max(0, b.offsetLeft - (inner.clientWidth - b.offsetWidth) / 2);
        inner.scrollTo({ left: targetLeft, behavior: REDUCED_MOTION || !scroll ? "auto" : "smooth" });
      }
      if (scroll) {
        const navH = (nav && nav.offsetHeight) || 64;
        const top = bar.getBoundingClientRect().top + window.scrollY - navH;
        if (window.scrollY > top || changed) window.scrollTo({ top: Math.max(0, top), behavior: REDUCED_MOTION ? "auto" : "smooth" });
      }
      window.dispatchEvent(new Event("scroll"));
      return true;
    }
    inner.addEventListener("click", (e) => {
      const b = e.target.closest(".nybc-tab");
      if (!b) return;
      show(b.dataset.panel, true);
      try { history.replaceState(null, "", "#" + b.dataset.panel); } catch (_) {}
    });
    inner.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = ids.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
      const id = ids[(i + ids.length) % ids.length];
      show(id, false); btns[id].focus(); e.preventDefault();
    });
    // Any in-page link to a section or nested anchor (header nav, hero thumbs, footer…) opens the right tab first.
    document.addEventListener("click", (e) => {
      const el = e.target.closest('a[href^="#tbc"], [data-jump^="#tbc"]');
      if (!el) return;
      const panelId = resolvePanelId((el.getAttribute("href") || el.dataset.jump || "").slice(1));
      if (panelId) show(panelId, false);
    }, true);
    const fromHash = (scroll) => { const panelId = resolvePanelId(location.hash.slice(1)); if (panelId) show(panelId, scroll); };
    window.addEventListener("hashchange", () => fromHash(false));
    show(resolvePanelId(location.hash.slice(1)) || ids[0], false);
  }

  function run() {
    injectHeroStrip();
    injectStoreStrip();
    initTabs();
    injectFeaturePhotos();
    syncLensPhoto();
    syncGuideCovers();
    syncBlogPhotos();
    injectLandingBanners();
    injectAppBanners();
    wireReveals();
    initMotion();
  }

  let raf = false;
  function scheduleRun() {
    if (raf) return;
    raf = true;
    requestAnimationFrame(() => {
      raf = false;
      run();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      run();
      new MutationObserver(scheduleRun).observe(document.body, { childList: true, subtree: true });
    });
  } else {
    run();
    new MutationObserver(scheduleRun).observe(document.body, { childList: true, subtree: true });
  }
})();
