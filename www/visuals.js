// Not Your Bible Chat — Dynamic Thematic Photography & Scroll-Motion Layer (www/)
// Pure visual/UI layer: adds content-matched photography, hover motion, scroll reveals & lightbox.
// Zero editorial text added or modified.
(() => {
  const PHOTOS = {
    sunrise:   "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    coffee:    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
    bible:     "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=80",
    library:   "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
    forest:    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    journal:   "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    community: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    healing:   "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80",
    morning:   "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=80",
    study:     "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
    ocean:     "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    talk:      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80",
    mountain:  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    candle:    "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80",
    podcast:   "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=80",
    rain:      "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1200&q=80",
    friends:   "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    field:     "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    stars:     "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
    books:     "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=80",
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

  /* 1. Hero 4-photo thematic strip (clickable to jump to matching sections) */
  function injectHeroStrip() {
    const trust = document.getElementById("tbcHeroTrust");
    if (!trust || document.getElementById("nybcHeroStrip")) return;
    const strip = document.createElement("div");
    strip.id = "nybcHeroStrip";
    strip.className = "nybc-hero-strip";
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

  function run() {
    injectHeroStrip();
    injectFeaturePhotos();
    syncLensPhoto();
    syncGuideCovers();
    syncBlogPhotos();
    injectLandingBanners();
    injectAppBanners();
    wireReveals();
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
