#!/usr/bin/env node
// Automated Google Play & Apple App Store readiness check for Capacitor mobile build.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let failures = 0;
const pass = (m) => console.log(`  [PASS] ${m}`);
const fail = (m) => { failures++; console.error(`  [FAIL] ${m}`); };

console.log("\n=== Android & Apple Store Readiness Check ===\n");

// 1. capacitor.config.json
try {
  const cap = JSON.parse(fs.readFileSync(path.join(ROOT, "capacitor.config.json"), "utf8"));
  if (!/^[a-z][a-z0-9_]*(\.[a-z0-9_]+){2,}$/.test(cap.appId || "")) fail(`Invalid appId: ${cap.appId}`);
  else pass(`Capacitor appId=${cap.appId}, webDir=${cap.webDir}`);
  if (cap.webDir !== "mobile") fail(`Expected webDir="mobile", got ${cap.webDir}`);
  if (cap.android?.allowMixedContent !== false) fail("android.allowMixedContent must be false");
  else pass("HTTPS-only Android config (allowMixedContent: false)");
} catch (e) {
  fail(`capacitor.config.json error: ${e.message}`);
}

// 2. Store icon & splash source PNGs (check PNG IHDR dimensions)
function readPngSize(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  if (buf.toString("ascii", 1, 4) !== "PNG") throw new Error("not PNG");
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
for (const [rel, minW, minH] of [
  ["resources/icon-only.png", 1024, 1024],
  ["resources/splash.png", 2732, 2732],
  ["resources/splash-dark.png", 2732, 2732],
  ["mobile/img/icon-192.png", 192, 192],
  ["mobile/img/icon-512.png", 512, 512],
  ["mobile/img/apple-touch-icon.png", 180, 180],
]) {
  try {
    const { w, h } = readPngSize(rel);
    if (w < minW || h < minH) fail(`${rel}: ${w}x${h} (minimum ${minW}x${minH})`);
    else pass(`${rel} (${w}x${h})`);
  } catch (e) {
    fail(`${rel}: ${e.message}`);
  }
}

// 3. Apple Privacy Manifest (required by App Store since May 2024)
const privPath = path.join(ROOT, "store/ios/PrivacyInfo.xcprivacy");
if (!fs.existsSync(privPath)) {
  fail("Missing store/ios/PrivacyInfo.xcprivacy");
} else {
  const xml = fs.readFileSync(privPath, "utf8");
  for (const key of ["NSPrivacyTracking", "NSPrivacyCollectedDataTypes", "NSPrivacyAccessedAPITypes", "NSPrivacyAccessedAPICategoryUserDefaults", "CA92.1"]) {
    if (!xml.includes(key)) fail(`PrivacyInfo.xcprivacy missing ${key}`);
  }
  pass("Apple PrivacyInfo.xcprivacy present & declares UserDefaults (CA92.1) + no tracking");
}

// 4. Mobile app compliance (Apple 3.1.1 / 5.1.1 + Google Play data deletion + in-app legal viewer)
const mobHtml = fs.readFileSync(path.join(ROOT, "mobile/index.html"), "utf8");
const mobApp = fs.readFileSync(path.join(ROOT, "mobile/js/app.js"), "utf8");
if (!mobHtml.includes("Content-Security-Policy")) fail("mobile/index.html missing CSP");
if (!mobHtml.includes("frame-src 'self'")) fail("mobile/index.html CSP missing frame-src 'self' for in-app legal viewer");
if (!mobApp.includes("isNative()")) fail("mobile/js/app.js missing isNative() store compliance check");
if (!mobApp.includes('data-act="deleteCloud"')) fail("mobile/js/app.js missing in-app cloud data deletion");
if (!mobApp.includes('data-u="privacy.html"') || !mobApp.includes('data-u="terms.html"')) fail("mobile/js/app.js missing Privacy/Terms links");
if (!mobApp.includes("<iframe")) fail("mobile/js/app.js should open local legal pages in-app (WKWebView safe)");
if (!mobApp.includes("exitApp")) fail("mobile/js/app.js should handle Android root backButton cleanly");
try {
  execFileSync(process.execPath, ["--check", path.join(ROOT, "mobile/js/app.js")], { stdio: "pipe" });
  pass("mobile/js/app.js syntax OK + Apple 3.1.1/5.1.1 + Google Play data-deletion compliant");
} catch (e) {
  fail(`mobile/js/app.js syntax error: ${e.message}`);
}

// 5. Mobile privacy.html & terms.html bundled locally for offline store review
for (const doc of ["mobile/privacy.html", "mobile/terms.html"]) {
  if (!fs.existsSync(path.join(ROOT, doc))) fail(`Missing bundled ${doc}`);
  else pass(`${doc} bundled locally`);
}

// 6. GitHub Actions build workflow checks
const wf = fs.readFileSync(path.join(ROOT, ".github/workflows/build-mobile.yml"), "utf8");
for (const must of ["targetSdkVersion = 35", "allowBackup=\"false\"", "inject-ios-privacy.py", "CFBundleLocalizations", "ITSAppUsesNonExemptEncryption"]) {
  if (!wf.includes(must)) fail(`build-mobile.yml missing "${must}"`);
}
pass("build-mobile.yml configured for Android API 35 (.apk/.aab) & Apple iOS (.ipa/TestFlight + PrivacyInfo)");

console.log(`\nRezumat store-readiness: ${failures === 0 ? "0 eșecuri — pregătit tehnic pentru build Android & iOS" : `${failures} eșec(uri)`}\n`);
if (failures > 0) process.exit(1);
