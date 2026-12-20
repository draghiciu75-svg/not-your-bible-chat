#!/usr/bin/env node
/**
 * Single Source of Truth synchronizer for Not Your Bible Chat.
 * Keeps shared brand tokens, self-hosted fonts, and content in lockstep across
 * public/ (Netlify PWA), www/ (GitHub Pages landing + web), and mobile/ (Capacitor).
 *
 * Usage:
 *   node scripts/sync-surfaces.mjs          # syncs all canonical assets to target surfaces
 *   node scripts/sync-surfaces.mjs --check  # verifies zero drift (exits 1 if out of sync)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CHECK = process.argv.includes("--check");

let drifted = 0;

function syncText(destRel, expectedContent, label) {
  const dest = path.join(ROOT, destRel);
  const current = fs.existsSync(dest) ? fs.readFileSync(dest, "utf8") : null;
  if (current === expectedContent) return;
  if (CHECK) {
    drifted++;
    console.error(`  [DRIFT] ${destRel} is out of sync with ${label}. Run: npm run sync:surfaces`);
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, expectedContent, "utf8");
    console.log(`  [SYNC] ${label} -> ${destRel}`);
  }
}

function syncBinary(srcRel, destRel) {
  const src = path.join(ROOT, srcRel);
  const dest = path.join(ROOT, destRel);
  const srcBuf = fs.readFileSync(src);
  const dstBuf = fs.existsSync(dest) ? fs.readFileSync(dest) : null;
  if (dstBuf && Buffer.compare(srcBuf, dstBuf) === 0) return;
  if (CHECK) {
    drifted++;
    console.error(`  [DRIFT] ${destRel} differs from ${srcRel}. Run: npm run sync:surfaces`);
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, srcBuf);
    console.log(`  [SYNC] ${srcRel} -> ${destRel}`);
  }
}

// 1. Canonical brand tokens: shared/brand-tokens.css -> public/, www/, mobile/css/
const tokenTemplate = fs.readFileSync(path.join(ROOT, "shared/brand-tokens.css"), "utf8");
syncText("public/brand-tokens.css", tokenTemplate.replaceAll("__FONT_BASE__", "./fonts"), "shared/brand-tokens.css");
syncText("www/brand-tokens.css", tokenTemplate.replaceAll("__FONT_BASE__", "./fonts"), "shared/brand-tokens.css");
syncText("mobile/css/brand-tokens.css", tokenTemplate.replaceAll("__FONT_BASE__", "../fonts"), "shared/brand-tokens.css");

// 2. Canonical self-hosted fonts: mobile/fonts/*.woff2 -> public/fonts/, www/fonts/
const fontsDir = path.join(ROOT, "mobile/fonts");
for (const file of fs.readdirSync(fontsDir).filter((f) => f.endsWith(".woff2")).sort()) {
  syncBinary(`mobile/fonts/${file}`, `public/fonts/${file}`);
  syncBinary(`mobile/fonts/${file}`, `www/fonts/${file}`);
}

// 3. Canonical structured editorial content: www/content.js -> mobile/js/content.js
const wwwContent = fs.readFileSync(path.join(ROOT, "www/content.js"), "utf8");
syncText("mobile/js/content.js", wwwContent, "www/content.js");

// 4. Canonical unified GDPR privacy policy & terms: shared/*.html -> public/, www/, mobile/
const privacyHtml = fs.readFileSync(path.join(ROOT, "shared/privacy.html"), "utf8");
syncText("public/privacy.html", privacyHtml, "shared/privacy.html");
syncText("www/privacy.html", privacyHtml, "shared/privacy.html");
syncText("mobile/privacy.html", privacyHtml, "shared/privacy.html");

const termsHtml = fs.readFileSync(path.join(ROOT, "shared/terms.html"), "utf8");
syncText("public/terms.html", termsHtml, "shared/terms.html");
syncText("www/terms.html", termsHtml, "shared/terms.html");
syncText("mobile/terms.html", termsHtml, "shared/terms.html");

if (CHECK) {
  if (drifted > 0) {
    console.error(`\nSurface sync check failed: ${drifted} file(s) drifted.`);
    process.exit(1);
  }
  console.log("  [PASS] All shared brand tokens, fonts & content are in sync across public/, www/, and mobile/.");
} else {
  console.log("Surface sync complete.");
}
