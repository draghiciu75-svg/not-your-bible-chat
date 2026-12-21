#!/usr/bin/env node
// Adds a decorative topic photo banner to every guide page (www/ghid/*.html) and question page
// (www/questions/{ro,en,de}/qNN.html). Idempotent: pages that already have a banner are skipped.
// Images come from www/img/banners/ (see scripts/make-banners.py). No text is added or changed.
import fs from "node:fs";
import path from "node:path";

const WWW = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "www");

const GUIDES = {
  "anxietate-si-pace": "ocean",
  "cand-dumnezeu-tace": "stars",
  "church-hurt": "healing",
  "doliu-si-pierdere": "rain",
  "iertare-fara-vinovatie": "field",
  "indoiala-si-credinta": "mountain",
};
const QUESTIONS = {
  q01: "rain",      // if God is love, why suffering
  q02: "mountain",  // faith and doubt together
  q03: "study",     // who wrote the Bible
  q04: "bible",     // does the Bible contradict itself
  q05: "library",   // questioning what the church taught
  q06: "stars",     // meaning of life without certainty
  q07: "healing",   // forgiving someone who keeps hurting
  q08: "community", // many denominations
  q09: "coffee",    // love your neighbor
  q10: "ocean",     // calm for a busy mind
  q11: "forest",    // no longer attending church
  q12: "friends",   // talking with family
};


const BANNER_CSS = `.nybc-page-banner{margin:6px 0 28px;border-radius:20px;overflow:hidden;aspect-ratio:1000/430;background:#17191f;box-shadow:0 24px 48px -28px rgba(23,25,31,.5)}
.nybc-page-banner img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
@media (prefers-reduced-motion:no-preference){
.nybc-page-banner{animation:nybcPbIn .9s cubic-bezier(.22,1,.36,1) both}
@keyframes nybcPbIn{from{opacity:0;translate:0 18px}to{opacity:1;translate:0 0}}
@supports (animation-timeline:view()){
.nybc-page-banner img{animation:nybcPbPar linear both;animation-timeline:view();animation-range:cover 0% cover 100%}
@keyframes nybcPbPar{from{object-position:50% 25%}to{object-position:50% 75%}}}}
`;

let changed = 0, skipped = 0;
function patch(file, rel, key, cls, anchorRe) {
  let html = fs.readFileSync(file, "utf8");
  if (html.includes("nybc-page-banner")) { skipped++; return; }
  if (!fs.existsSync(path.join(WWW, "img", "banners", `${key}.webp`))) throw new Error(`missing banner ${key}`);
  const fig = `<figure class="nybc-page-banner ${cls}" aria-hidden="true"><img src="${rel}img/banners/${key}.webp" alt="" width="1000" height="430" decoding="async"></figure>`;
  const m = html.match(anchorRe);
  if (!m) throw new Error(`anchor not found in ${file}`);
  html = html.slice(0, m.index + m[0].length) + (cls === "nybc-pb-guide" ? "\n    " : "") + fig + html.slice(m.index + m[0].length);
  fs.writeFileSync(file, html, "utf8");
  changed++;
}

for (const [slug, key] of Object.entries(GUIDES)) {
  const f = path.join(WWW, "ghid", `${slug}.html`);
  patch(f, "../", key, "nybc-pb-guide", /<div class="meta">[\s\S]*?<\/div>/);
  // banner styling lives in the page's own <style> block
  let h = fs.readFileSync(f, "utf8");
  if (!h.includes(".nybc-page-banner")) {
    h = h.replace("</style>", BANNER_CSS.split("\n").map((l) => "    " + l).join("\n") + "\n  </style>");
    fs.writeFileSync(f, h, "utf8");
  }
}
for (const lang of ["ro", "en", "de"]) {
  for (const [q, key] of Object.entries(QUESTIONS)) {
    patch(path.join(WWW, "questions", lang, `${q}.html`), "../../", key, "nybc-pb-q", /<h1>[\s\S]*?<\/h1>/);
  }
}
// shared style for the question pages
const css = path.join(WWW, "questions", "question-pages.css");
let c = fs.readFileSync(css, "utf8");
if (!c.includes(".nybc-page-banner")) {
  c += "\n" + BANNER_CSS;
  fs.writeFileSync(css, c, "utf8");
}
console.log(`banners added: ${changed}, already present: ${skipped}`);
