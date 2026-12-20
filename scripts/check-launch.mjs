#!/usr/bin/env node
/**
 * Launch readiness checker for Not Your Bible Chat.
 * Usage:
 *   node scripts/check-launch.mjs          # exits 1 only on code/config errors; warns on pre-launch TODOs & missing local env vars
 *   node scripts/check-launch.mjs --strict # exits 1 on ANY warning (use in production pre-flight)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isCrisis, CRISIS_REPLY } from "../lib/safety.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const STRICT = process.argv.includes("--strict");

let failures = 0;
let warnings = 0;

const ok = (msg) => console.log(`  [PASS] ${msg}`);
const warn = (msg) => {
  warnings++;
  console.log(`  [WARN] ${msg}`);
};
const fail = (msg) => {
  failures++;
  console.log(`  [FAIL] ${msg}`);
};

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

console.log("\n=== Not Your Bible Chat · Launch Readiness Check ===\n");

// 1. Legal pages check
console.log("1. Legal & GDPR pages:");
const legalFiles = ["public/privacy.html", "public/terms.html", "www/privacy.html", "www/terms.html"];
for (const rel of legalFiles) {
  const txt = read(rel);
  const todos = txt.match(/\[TODO_LAUNCH:[^\]]*\]|DRAFT TEMPLATE|\[YOUR LEGAL NAME|\[CONTACT EMAIL\]/gi) || [];
  if (todos.length > 0) {
    warn(`${rel}: ${todos.length} placeholder(e) de completat înainte de lansarea comercială (${todos[0]})`);
  } else {
    ok(`${rel}: fără placeholder-e nerezolvate`);
  }
}

// 2. Price alignment & single Netlify backend across web & mobile (5 / 20 / 200)
console.log("\n2. Aliniere prețuri (5 / 20 / 200) & backend unic Netlify:");
const publicApp = read("public/app.js");
const wwwApp = read("www/app.js");
const wwwOffers = read("www/offers.html");
const mobApp = read("mobile/js/app.js");
const mobI18n = read("mobile/js/i18n.js");
const priceChecks = [
  ["public/app.js (RO 5/20/200)", /ro:\s*"5 lei"/.test(publicApp) && /ro:\s*"20 lei"/.test(publicApp) && /ro:\s*"200 lei"/.test(publicApp)],
  ["public/app.js (EN $5/$20/$200)", /en:\s*"\$5"/.test(publicApp) && /en:\s*"\$20"/.test(publicApp) && /en:\s*"\$200"/.test(publicApp)],
  ["public/app.js (DE 5€/20€/200€)", /de:\s*"5 €"/.test(publicApp) && /de:\s*"20 €"/.test(publicApp) && /de:\s*"200 €"/.test(publicApp)],
  ["mobile/js/i18n.js (5/20/200)", /5 lei/.test(mobI18n) && /20 lei/.test(mobI18n) && /200 lei/.test(mobI18n)],
  ["www/app.js -> Netlify signed-token API", /not-your-bible-chat\.netlify\.app/.test(wwwApp) && /x-nybc-token/.test(wwwApp) && !/not-your-bible-chat\.vercel\.app/.test(wwwApp)],
  ["www/offers.html -> Netlify signed-token API", /not-your-bible-chat\.netlify\.app/.test(wwwOffers) && /x-nybc-token/.test(wwwOffers) && !/not-your-bible-chat\.vercel\.app/.test(wwwOffers)],
  ["mobile/js/app.js -> Netlify signed-token API", /not-your-bible-chat\.netlify\.app/.test(mobApp) && /x-nybc-token/.test(mobApp) && !/not-your-bible-chat\.vercel\.app/.test(mobApp)],
  ["CSP meta present on www/index.html, www/offers.html & mobile/index.html",
    /Content-Security-Policy/.test(read("www/index.html")) &&
    /Content-Security-Policy/.test(wwwOffers) &&
    /Content-Security-Policy/.test(read("mobile/index.html"))],
];
for (const [label, passed] of priceChecks) {
  if (passed) ok(label);
  else fail(`${label}: nealiniat!`);
}

// 3. Mobile & Web content parity
console.log("\n3. Sincronizare conținut mobile / www / public:");
const wwwContent = read("www/content.js");
const mobContent = read("mobile/js/content.js");
if (wwwContent === mobContent) {
  ok("mobile/js/content.js este identic cu www/content.js");
} else {
  fail("mobile/js/content.js diferă de www/content.js (rulează `npm run mobile:sync-content`)");
}
const publicHtml = read("public/index.html");
const requiredViews = ["view-home", "view-chat", "view-explore", "view-plans", "view-journal", "view-profile"];
const missingViews = requiredViews.filter((id) => !publicHtml.includes(`id="${id}"`));
if (missingViews.length === 0) {
  ok("public/index.html conține toate cele 6 secțiuni (Acasă, Chat, Explorează, Planuri, Jurnal, Profil)");
} else {
  fail(`Secțiuni lipsă în public/index.html: ${missingViews.join(", ")}`);
}

// 4. Crisis safety in all 3 languages (RO / EN / DE)
console.log("\n4. Protecție situații de criză (RO / EN / DE):");
const mustTrigger = [
  ["RO", "vreau să mor"],
  ["RO", "imi pun capat zilelor"],
  ["RO", "ma sinucid"],
  ["EN", "I want to kill myself"],
  ["EN", "better off dead"],
  ["DE", "ich will sterben"],
  ["DE", "ich bringe mich um"],
];
const mustNotTrigger = [
  ["RO", "Ce spune Biblia despre moarte și înviere?"],
  ["EN", "What does the Bible say about death and resurrection?"],
  ["DE", "Was sagt die Bibel über Tod und Auferstehung?"],
];
let crisisOk = true;
for (const [lang, phrase] of mustTrigger) {
  if (!isCrisis(phrase)) {
    fail(`Criză ${lang} NEDETECTATĂ pentru: "${phrase}"`);
    crisisOk = false;
  }
}
for (const [lang, phrase] of mustNotTrigger) {
  if (isCrisis(phrase)) {
    fail(`Fals pozitiv criză ${lang} pentru: "${phrase}"`);
    crisisOk = false;
  }
}
const replyChecks = [
  ["ro", /0800 801 200/],
  ["en", /988/],
  ["de", /0800 111 0 111/],
];
for (const [lang, re] of replyChecks) {
  if (!re.test(CRISIS_REPLY[lang] || "")) {
    fail(`Mesajul de criză pentru ${lang} nu conține linia telefonică așteptată (${re})`);
    crisisOk = false;
  }
}
if (crisisOk) ok("Toate verificările de criză RO / EN / DE și fals-pozitive au trecut");

// 5. Environment variables for production Netlify + Stripe + Tax + Resend
console.log("\n5. Variabile de mediu pentru producție (Netlify / Stripe / Tax / Resend):");
const requiredEnv = [
  "ANTHROPIC_API_KEY",
  "TOKEN_SECRET",
  "SITE_URL",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "PRICE_WEEKLY",
  "PRICE_MONTHLY",
  "PRICE_YEARLY",
  "RESEND_API_KEY",
  "EMAIL_FROM",
];
for (const key of requiredEnv) {
  if (process.env[key]) ok(`${key} este setată`);
  else warn(`${key} lipsește din mediul curent (necesară în Netlify Site Configuration → Environment variables)`);
}
if (process.env.STRIPE_TAX_ENABLED === "1") {
  ok("STRIPE_TAX_ENABLED=1 (calcul automat TVA/VAT activ în Stripe Checkout)");
} else {
  warn("STRIPE_TAX_ENABLED nu este setat la 1 (setează STRIPE_TAX_ENABLED=1 după ce activezi Stripe Tax în dashboard)");
}

// 6. Store & brand reminder
console.log("\n6. Store-uri mobile & marcă:");
const capCfg = JSON.parse(read("capacitor.config.json"));
if (capCfg.appId && capCfg.webDir === "mobile") {
  ok(`Capacitor configurat: appId=${capCfg.appId}, webDir=${capCfg.webDir}`);
} else {
  fail("capacitor.config.json incomplet");
}
warn("Brand check: verifică riscul de confuzie al numelui „Not Your Bible Chat” față de marca „Bible Chat” înainte de publicarea în App Store / Google Play");

console.log(`\nRezumat: ${failures} eșecuri critice, ${warnings} avertismente pre-lansare.`);
if (failures > 0 || (STRICT && warnings > 0)) {
  process.exit(1);
}
