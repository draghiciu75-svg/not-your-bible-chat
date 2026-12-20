// Not Your Bible Chat — Bible section for the GitHub Pages site (www/).
// Data files (bible-books.js, bible-data.js, bible/<lang>/<BOOK>.json, bible/img/) are copied here from
// public/ by the Pages workflow, so there is one single source of truth.
import { BIBLE_BOOKS } from "./bible-books.js";
import { BIBLE_TABS, BIBLE_VERSIONS, COMMENTS } from "./bible-data.js";

const LANGS = ["ro", "en", "de"];
const NAV = { ro: "Biblia", en: "Bible", de: "Bibel" };
const UI = {
  en: { eyebrow: "Scripture", title: "The Bible", sub: "Read the text, then switch between two commentaries on each verse.", book: "Book", chapter: "Chapter", soon: "Commentary coming soon.", ask: "Ask in chat", loading: "Loading…", loadErr: "Could not load this book. Check your connection and try again.", ver: "Translation", prev: "← Previous", next: "Next →", askPrompt: (ref, txt) => `Help me understand ${ref}: "${txt}"` },
  ro: { eyebrow: "Scriptura", title: "Biblia", sub: "Citește textul, apoi comută între cele două comentarii pentru fiecare verset.", book: "Cartea", chapter: "Capitolul", soon: "Comentariul va fi adăugat în curând.", ask: "Întreabă în chat", loading: "Se încarcă…", loadErr: "Cartea nu a putut fi încărcată. Verifică conexiunea și încearcă din nou.", ver: "Traducere", prev: "← Anterior", next: "Următorul →", askPrompt: (ref, txt) => `Ajută-mă să înțeleg ${ref}: „${txt}”` },
  de: { eyebrow: "Schrift", title: "Die Bibel", sub: "Lies den Text und wechsle bei jedem Vers zwischen zwei Kommentaren.", book: "Buch", chapter: "Kapitel", soon: "Kommentar folgt in Kürze.", ask: "Im Chat fragen", loading: "Lädt…", loadErr: "Dieses Buch konnte nicht geladen werden. Prüfe die Verbindung und versuche es erneut.", ver: "Übersetzung", prev: "← Zurück", next: "Weiter →", askPrompt: (ref, txt) => `Hilf mir, ${ref} zu verstehen: „${txt}“` },
};

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const getLang = () => (LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : "ro");
// Works under a sub-path such as /not-your-bible-chat/ : "/bible/x.svg" -> "./bible/x.svg"
const asset = (p) => new URL(String(p).replace(/^\/+/, "./"), document.baseURI).href;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

let book = store.get("nybc_bible_book", "JHN");
let chapter = store.get("nybc_bible_chapter", 1);
let tab = store.get("nybc_bible_tab", BIBLE_TABS[0].id);
let req = 0;
let built = false;
let observer = null;
const cache = new Map();

async function loadBook(code, lg) {
  const key = `${lg}/${code}`;
  if (cache.has(key)) return cache.get(key);
  const r = await fetch(asset(`/bible/${lg}/${code}.json`));
  if (!r.ok) throw new Error(String(r.status));
  const data = await r.json();
  cache.set(key, data);
  return data;
}

function setNavLabels() {
  const label = NAV[getLang()];
  for (const id of ["sideNavBible", "mobNavBible"]) if ($(id)) $(id).textContent = label;
}

function build() {
  const root = $("bibleRoot");
  if (!root || built) return;
  built = true;
  const mkField = (id, lblId) => el("label", { className: "field" }, el("span", { id: lblId }), el("select", { id, className: "input" }));
  root.append(
    el("div", {}, el("span", { id: "bbEyebrow", className: "eyebrow" }), el("h1", { id: "bbTitle", style: "font-size:1.75rem;margin-top:6px;" }), el("p", { id: "bbSub", style: "color:var(--muted);font-size:0.93rem;margin-top:4px;" })),
    el("div", { className: "bible-tools" }, mkField("bbBook", "bbBookLbl"), mkField("bbChapter", "bbChapterLbl")),
    el("div", { id: "bbTabs", className: "subtabs" }),
    el("p", { id: "bbVer", className: "bible-ver" }),
    el("div", { id: "bbList", className: "bible-list", "aria-live": "polite" }),
    el("div", { id: "bbPager", className: "bible-pager" })
  );
  $("bbBook").addEventListener("change", (e) => { book = e.target.value; chapter = 1; save(); render(); top(); });
  $("bbChapter").addEventListener("change", (e) => { chapter = Number(e.target.value); save(); render(); top(); });
}
const save = () => { store.set("nybc_bible_book", book); store.set("nybc_bible_chapter", chapter); store.set("nybc_bible_tab", tab); };
const top = () => { $("view-bible")?.scrollTo?.({ top: 0 }); window.scrollTo?.({ top: 0 }); };

function go(delta) {
  const i = BIBLE_BOOKS.findIndex((b) => b.id === book);
  let ch = chapter + delta, bi = i;
  if (ch < 1) { bi = i - 1; if (bi < 0) return; ch = BIBLE_BOOKS[bi].chapters; }
  else if (ch > BIBLE_BOOKS[i].chapters) { bi = i + 1; if (bi >= BIBLE_BOOKS.length) return; ch = 1; }
  book = BIBLE_BOOKS[bi].id; chapter = ch; save(); render(); top();
}

function renderComment(text) {
  const out = [];
  let step = 0;
  for (const raw of String(text).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bot = line.startsWith("🤖"), god = line.startsWith("✨");
    if (bot || god) {
      const b = el("div", { className: `bible-bubble ${bot ? "bot" : "god"}`, textContent: line });
      b.style.setProperty("--i", String(step++));
      out.push(b);
    } else out.push(el("p", { className: "bible-comment-body", textContent: line }));
  }
  return out;
}

const VERSE_MEDIA = {
  "JHN.1.1": {
    videos: {
      ro: "/media/gen-1-1-ro.mp4",
      en: "/media/gen-1-1-en.mp4",
      de: "/media/gen-1-1-de.mp4",
    },
    gallery: [
      { src: "/bible/img/john-1-1-cosmos.svg", alt: { ro: "Cosmos & Big Bang", en: "Cosmos & Big Bang", de: "Kosmos & Urknall" } },
      { src: "/bible/img/john-1-1-fridge.svg", alt: { ro: "Frigiderul filosofic", en: "Philosophical Fridge", de: "Philosophischer Kühlschrank" } },
      { src: "/bible/img/john-1-1-agi.svg", alt: { ro: "Audit AGI pe Ioan 1:1", en: "AGI Audit on John 1:1", de: "AGI-Audit zu Johannes 1,1" } },
    ],
  },
};

function renderVerseMedia(verseKey) {
  const media = VERSE_MEDIA[verseKey];
  if (!media) return [];
  const lg = getLang();
  const nodes = [];
  if (media.videos) {
    const fallbackSrc = asset(media.videos.ro);
    const wantedSrc = asset(media.videos[lg] || media.videos.ro);
    const wrap = el("div", { className: "bible-video" });
    const vid = document.createElement("video");
    vid.controls = true;
    vid.playsInline = true;
    vid.preload = "metadata";
    vid.src = wantedSrc;
    vid.onerror = () => {
      if (vid.src !== fallbackSrc) vid.src = fallbackSrc;
    };
    wrap.append(vid);
    nodes.push(wrap);
  }
  if (media.gallery?.length) {
    nodes.push(...renderImages(media.gallery));
  }
  return nodes;
}

function renderImages(img) {
  const lg = getLang();
  const list = (Array.isArray(img) ? img : img ? [img] : [])
    .map((i) => (typeof i === "string" ? { src: i } : i))
    .filter((i) => i && typeof i.src === "string" && i.src.startsWith("/") && !i.src.startsWith("//"));
  if (!list.length) return [];
  const gal = el("div", { className: "bible-gallery" + (list.length === 1 ? " single" : "") });
  list.forEach((i, idx) => {
    const alt = (i.alt && (i.alt[lg] || i.alt.en)) || "";
    const fig = el("figure", { className: "bible-fig" });
    fig.style.setProperty("--i", String(idx));
    const btn = el("button", { type: "button", className: "bible-fig-btn" }, el("img", { src: asset(i.src), alt, loading: "lazy", decoding: "async" }));
    btn.setAttribute("aria-label", alt || "Zoom");
    btn.onclick = () => lightbox(asset(i.src), alt);
    fig.append(btn);
    if (alt) fig.append(el("figcaption", { textContent: alt }));
    gal.append(fig);
  });
  return [gal];
}

function lightbox(src, alt) {
  let dlg = $("bbLightbox");
  if (!dlg) {
    dlg = el("dialog", { id: "bbLightbox", className: "bible-lightbox" });
    const close = el("button", { type: "button", className: "bible-lightbox-close", textContent: "×" });
    close.setAttribute("aria-label", "Close");
    close.onclick = () => dlg.close();
    dlg.append(close, el("img", { id: "bbLightboxImg" }), el("p", { id: "bbLightboxCap" }));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg);
  }
  $("bbLightboxImg").src = src; $("bbLightboxImg").alt = alt || ""; $("bbLightboxCap").textContent = alt || "";
  dlg.showModal();
}

function askInChat(prompt) {
  document.querySelector('[data-tab="chat"]')?.click();
  setTimeout(() => {
    const input = $("chatInput"), form = $("chatForm");
    if (!input || !form) return;
    input.value = prompt;
    form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
  }, 60);
}

function observeReveal(cards) {
  observer?.disconnect();
  if (!("IntersectionObserver" in window)) { cards.forEach((c) => c.classList.add("in")); return; }
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  cards.forEach((c) => observer.observe(c));
}

async function render() {
  build();
  setNavLabels();
  if (!$("bbList")) return;
  const lg = getLang(), x = UI[lg];
  $("bbEyebrow").textContent = x.eyebrow; $("bbTitle").textContent = x.title; $("bbSub").textContent = x.sub;
  $("bbBookLbl").textContent = x.book; $("bbChapterLbl").textContent = x.chapter;
  $("bbVer").textContent = `${x.ver}: ${BIBLE_VERSIONS[lg] || ""}`;

  const bk = BIBLE_BOOKS.find((b) => b.id === book) || BIBLE_BOOKS[0];
  book = bk.id;
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > bk.chapters) chapter = 1;
  $("bbBook").replaceChildren(...BIBLE_BOOKS.map((b) => el("option", { value: b.id, textContent: b.name[lg] || b.name.en, selected: b.id === book })));
  $("bbChapter").replaceChildren(...Array.from({ length: bk.chapters }, (_, i) => el("option", { value: String(i + 1), textContent: String(i + 1), selected: i + 1 === chapter })));

  if (!BIBLE_TABS.some((t) => t.id === tab)) tab = BIBLE_TABS[0].id;
  $("bbTabs").replaceChildren(...BIBLE_TABS.map((t) => {
    const b = el("button", { type: "button", className: "subtab-btn" + (t.id === tab ? " active" : ""), textContent: t.label[lg] || t.label.en });
    b.onclick = () => { tab = t.id; save(); render(); };
    return b;
  }));

  const bi = BIBLE_BOOKS.findIndex((b) => b.id === book);
  const prev = el("button", { type: "button", className: "btn btn-outline", textContent: x.prev, disabled: bi === 0 && chapter === 1 });
  const next = el("button", { type: "button", className: "btn btn-outline", textContent: x.next, disabled: bi === BIBLE_BOOKS.length - 1 && chapter === bk.chapters });
  prev.onclick = () => go(-1); next.onclick = () => go(1);
  $("bbPager").replaceChildren(prev, next);

  const my = ++req;
  $("bbList").replaceChildren(el("div", { className: "bible-empty", textContent: x.loading }));
  let data;
  try { data = await loadBook(bk.id, lg); }
  catch { if (my === req) $("bbList").replaceChildren(el("div", { className: "bible-empty", textContent: x.loadErr })); return; }
  if (my !== req) return;

  const name = bk.name[lg] || bk.name.en;
  const cards = [];
  (data[chapter - 1] || []).forEach((text, idx) => {
    if (!text) return;
    const n = idx + 1, ref = `${name} ${chapter}:${n}`;
    const verseKey = `${bk.id}.${chapter}.${n}`;
    const entry = COMMENTS[verseKey]?.[tab] || {};
    const com = entry[lg] || "";
    const tabLabel = BIBLE_TABS.find((t) => t.id === tab)?.label;
    const box = el("div", { className: "bible-comment" + (com ? "" : " soon") }, el("p", { className: "bible-label", textContent: tabLabel?.[lg] || tabLabel?.en || "" }));
    if (com) box.append(...renderComment(com), ...renderImages(entry.img));
    else box.append(el("p", { className: "bible-comment-body", textContent: x.soon }));
    const ask = el("button", { type: "button", className: "btn btn-outline btn-sm", textContent: `💬 ${x.ask}` });
    ask.onclick = () => askInChat(x.askPrompt(ref, text));
    cards.push(el("article", { className: "card bible-verse" }, el("span", { className: "bible-ref", textContent: ref }), el("q", { className: "bible-text", textContent: text }), box, ...renderVerseMedia(verseKey), el("div", { className: "bible-acts" }, ask)));
  });
  $("bbList").replaceChildren(...cards);
  observeReveal(cards);
}

// Re-render when the tab becomes active or the site language changes
const view = $("view-bible");
if (view) {
  new MutationObserver(() => { if (view.classList.contains("active")) render(); }).observe(view, { attributes: true, attributeFilter: ["class"] });
  if (view.classList.contains("active")) render();
}
new MutationObserver(() => { setNavLabels(); if (view?.classList.contains("active")) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
setNavLabels();
