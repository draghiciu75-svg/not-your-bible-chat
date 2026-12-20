// Editorial thematic banners & trilingual video player for Not Your Bible Chat (RO / EN / DE)
(() => {
  const BANNERS = {
    home: {
      src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Răsărit liniștit în natură", en: "Peaceful sunrise in nature", de: "Ruhiger Sonnenaufgang in der Natur" }
    },
    chat: {
      src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Cafea și conversație sinceră", en: "Coffee and honest conversation", de: "Kaffee und ehrliches Gespräch" }
    },
    bible: {
      src: "https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Biblie deschisă", en: "Open Bible", de: "Aufgeschlagene Bibel" }
    },
    explore: {
      src: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Bibliotecă și studiu", en: "Library and study", de: "Bibliothek und Studium" }
    },
    plans: {
      src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Cărare liniștită prin pădure", en: "Quiet forest path", de: "Ruhiger Waldweg" }
    },
    journal: {
      src: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Jurnal personal", en: "Personal journal", de: "Persönliches Tagebuch" }
    },
    profile: {
      src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
      alt: { ro: "Comunitate umană", en: "Human community", de: "Menschliche Gemeinschaft" }
    }
  };

  const PLAN_IMGS = [
    {
      src: "https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=900&q=80",
      alt: { ro: "Vindecare și lumină caldă", en: "Healing and warm light", de: "Heilung und warmes Licht" }
    },
    {
      src: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=80",
      alt: { ro: "Liniște și pace la răsărit", en: "Calm and peace at sunrise", de: "Ruhe und Frieden bei Sonnenaufgang" }
    },
    {
      src: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80",
      alt: { ro: "Studiu biblic onest", en: "Honest Bible study", de: "Ehrliches Bibelstudium" }
    }
  ];

  const GEN1_VIDEOS = {
    ro: "/media/gen-1-1-ro.mp4",
    en: "/media/gen-1-1-en.mp4",
    de: "/media/gen-1-1-de.mp4"
  };

  const resolveAsset = (p) => new URL(String(p).replace(/^\/+/, "./"), document.baseURI).href;

  const getLang = () => {
    const l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    return ["ro", "en", "de"].includes(l) ? l : "en";
  };

  function makeBanner(imgData, cls = "nybc-banner") {
    const fig = document.createElement("figure");
    fig.className = cls;
    const img = document.createElement("img");
    img.src = imgData.src;
    img.alt = imgData.alt[getLang()] || imgData.alt.en;
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = () => fig.remove();
    fig.appendChild(img);
    return fig;
  }

  function injectSectionBanners() {
    const targets = [
      { key: "home",    sel: "#view-home .view-inner",    before: "#votd" },
      { key: "chat",    sel: "#welcome",                  before: "#tTitle" },
      { key: "bible",   sel: '.view[data-view="bible"] .view-inner', before: ".bible-tools" },
      { key: "explore", sel: "#view-explore .view-inner", before: "#exploreBody" },
      { key: "plans",   sel: "#view-plans .view-inner",   before: "#plansBody" },
      { key: "journal", sel: "#view-journal .view-inner", before: "#jForm" },
      { key: "profile", sel: "#view-profile .view-inner", before: ".profile-grid" }
    ];

    const lg = getLang();
    for (const t of targets) {
      const host = document.querySelector(t.sel);
      if (!host) continue;
      const existing = host.querySelector(`.nybc-banner[data-key="${t.key}"]`);
      if (existing) {
        const img = existing.querySelector("img");
        if (img) img.alt = BANNERS[t.key].alt[lg] || BANNERS[t.key].alt.en;
        continue;
      }
      const fig = makeBanner(BANNERS[t.key]);
      fig.dataset.key = t.key;
      const ref = host.querySelector(t.before);
      if (ref) host.insertBefore(fig, ref);
      else host.prepend(fig);
    }
  }

  function injectPlanCardImages() {
    const lg = getLang();
    const cards = document.querySelectorAll("#plansBody > .editorial-card");
    cards.forEach((card, i) => {
      const imgData = PLAN_IMGS[i % PLAN_IMGS.length];
      const existing = card.querySelector(".nybc-plan-img");
      if (existing) {
        const img = existing.querySelector("img");
        if (img) img.alt = imgData.alt[lg] || imgData.alt.en;
        return;
      }
      card.prepend(makeBanner(imgData, "nybc-banner nybc-plan-img"));
    });
  }

  function injectGen1Video() {
    const book = document.getElementById("bbBook")?.value;
    const ch = document.getElementById("bbChapter")?.value;
    if (book !== "JHN" || ch !== "1") return;
    const firstCard = document.querySelector("#bbList .bible-verse");
    if (!firstCard) return;

    const lg = getLang();
    const fallbackSrc = resolveAsset(GEN1_VIDEOS.ro);
    const wantedSrc = resolveAsset(GEN1_VIDEOS[lg] || GEN1_VIDEOS.ro);
    let wrap = firstCard.querySelector(".nybc-bible-video");

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "nybc-bible-video";
      wrap.style.cssText = "margin:0 0 14px;width:100%;max-width:340px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#000;";
      const vid = document.createElement("video");
      vid.style.cssText = "width:100%;height:auto;display:block;object-fit:contain;";
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = "metadata";
      vid.dataset.lang = lg;
      vid.src = wantedSrc;
      vid.onerror = () => {
        if (vid.src !== fallbackSrc) {
          vid.src = fallbackSrc;
        }
      };
      wrap.appendChild(vid);

      const acts = firstCard.querySelector(".daily-acts");
      if (acts) firstCard.insertBefore(wrap, acts);
      else firstCard.appendChild(wrap);
    } else {
      const vid = wrap.querySelector("video");
      if (vid && vid.dataset.lang !== lg) {
        vid.dataset.lang = lg;
        vid.src = wantedSrc;
        vid.load();
      }
    }
  }

  function run() {
    injectSectionBanners();
    injectPlanCardImages();
    injectGen1Video();
  }

  let rafScheduled = false;
  function scheduleRun() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      run();
    });
  }

  new MutationObserver(scheduleRun).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(scheduleRun).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();

// Ilustrații tematice Ioan 1:1 (sincronizate cu limba RO / EN / DE, fără polling)
function nybcGetLang() {
  const activeBtn = document.querySelector("[data-lang].active, [aria-pressed=\"true\"][data-lang]");
  const raw =
    (activeBtn && activeBtn.getAttribute("data-lang")) ||
    document.documentElement.lang ||
    localStorage.getItem("nybc_lang") ||
    "ro";
  const l = raw.toLowerCase().slice(0, 2);
  return ["ro", "en", "de"].includes(l) ? l : "ro";
}

function nybcSyncJohnIllustrations() {
  const bookVal = document.getElementById("bbBook")?.value;
  const chVal = document.getElementById("bbChapter")?.value;
  const firstCard = document.querySelector("#bbList .bible-verse");
  const isJohn1 = bookVal === "JHN" && chVal === "1" && !!firstCard;

  const existing = document.getElementById("nybc-jhn-illustrations");
  if (!isJohn1) {
    if (existing) existing.remove();
    return;
  }

  const captions = {
    ro: ["Cosmos & Big Bang", "Frigiderul filosofic", "Audit AGI pe Ioan 1:1"],
    en: ["Cosmos & Big Bang", "Philosophical Fridge", "AGI Audit on John 1:1"],
    de: ["Kosmos & Urknall", "Philosophischer Kühlschrank", "AGI-Audit zu Johannes 1,1"],
  };
  const labels = captions[nybcGetLang()] || captions.ro;
  const imgs = [
    new URL("./bible/img/john-1-1-cosmos.svg", document.baseURI).href,
    new URL("./bible/img/john-1-1-fridge.svg", document.baseURI).href,
    new URL("./bible/img/john-1-1-agi.svg", document.baseURI).href,
  ];

  if (existing && firstCard.contains(existing)) {
    const figures = existing.querySelectorAll("figure");
    figures.forEach((fig, i) => {
      const img = fig.querySelector("img");
      const cap = fig.querySelector("figcaption");
      if (img && labels[i]) img.alt = labels[i];
      if (cap && labels[i]) cap.textContent = labels[i];
    });
    return;
  }
  if (existing) existing.remove();

  const videoWrap = firstCard.querySelector(".nybc-bible-video");
  const acts = firstCard.querySelector(".daily-acts");

  const strip = document.createElement("div");
  strip.id = "nybc-jhn-illustrations";
  strip.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0 14px;";

  imgs.forEach((src, i) => {
    const card = document.createElement("figure");
    card.style.cssText = "margin:0;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--surface);text-align:center;";
    const img = document.createElement("img");
    img.src = src;
    img.alt = labels[i];
    img.loading = "lazy";
    img.style.cssText = "width:100%;height:96px;object-fit:contain;display:block;margin-bottom:6px;";
    const cap = document.createElement("figcaption");
    cap.textContent = labels[i];
    cap.style.cssText = "font-size:12px;color:var(--muted);";
    card.appendChild(img);
    card.appendChild(cap);
    strip.appendChild(card);
  });

  if (videoWrap) {
    videoWrap.insertAdjacentElement("afterend", strip);
  } else if (acts) {
    firstCard.insertBefore(strip, acts);
  } else {
    firstCard.appendChild(strip);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  nybcSyncJohnIllustrations();
  let scheduled = false;
  const obs = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      nybcSyncJohnIllustrations();
    });
  });
  obs.observe(document.body, { childList: true, subtree: true, attributes: true });
});
window.addEventListener("load", nybcSyncJohnIllustrations);
window.addEventListener("hashchange", nybcSyncJohnIllustrations);
