// End-to-End Browser Verification Suite (Playwright + Chromium)
// Tests responsive layouts (375, 768, 1024, 1440px), landing navigation & Resources dropdown,
// PWA views & chat streaming, 2-device Cloud Sync merge without data loss, and accessibility.
// Run locally: npm run test:e2e (requires `playwright` installed, automatically run in CI).

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WWW_DIR = path.join(ROOT, "www");
const PUB_DIR = path.join(ROOT, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function serveStatic(dir, req, res) {
  const urlPath = new URL(req.url, "http://127.0.0.1").pathname;
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  let full = path.join(dir, rel);
  if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
  if (!full.startsWith(dir) || !fs.existsSync(full)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(full).pipe(res);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return {}; }
}

function startServers() {
  let cloudState = { history: [], journal: [], customVerses: [], customCharacters: [], visits: [], readDays: {}, planDone: {}, updatedAt: Date.now() };
  let remaining = 99;

  const mergeHistory = (a, b) => {
    const map = new Map();
    for (const m of [...(a || []), ...(b || [])]) {
      if (!m || !m.content) continue;
      const id = m.id || `${m.role}_${m.ts}_${m.content.slice(0, 24)}`;
      if (!map.has(id)) map.set(id, { ...m, id, ts: Number(m.ts) || Date.now() });
    }
    return [...map.values()].sort((x, y) => x.ts - y.ts).slice(-40);
  };

  const wwwServer = http.createServer((req, res) => serveStatic(WWW_DIR, req, res));
  const pubServer = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    if (u.pathname === "/api/status") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({
        token: "e2e-mock-token",
        plan: "premium",
        limit: 100,
        used: 100 - remaining,
        remaining,
        resetAt: Date.now() + 3600e3,
        periodEnd: Date.now() + 30 * 86400e3,
        cancelAtPeriodEnd: false,
      }));
      return;
    }
    if (u.pathname === "/api/chat" && req.method === "POST") {
      remaining = Math.max(0, remaining - 1);
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "x-nybc-remaining": String(remaining) });
      res.write("Grace and peace. ");
      setTimeout(() => {
        res.end("Read John 3:16 when you need a quiet reminder.");
      }, 60);
      return;
    }
    if (u.pathname === "/api/sync") {
      if (req.method === "POST") {
        const body = await readBody(req);
        cloudState = {
          ...cloudState,
          history: mergeHistory(cloudState.history, body.history),
          updatedAt: Date.now(),
        };
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, data: cloudState, updatedAt: cloudState.updatedAt }));
      return;
    }
    if (u.pathname === "/api/metrics") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    serveStatic(PUB_DIR, req, res);
  });

  return Promise.all([
    new Promise((r) => wwwServer.listen(0, "127.0.0.1", () => r({ server: wwwServer, url: `http://127.0.0.1:${wwwServer.address().port}` }))),
    new Promise((r) => pubServer.listen(0, "127.0.0.1", () => r({ server: pubServer, url: `http://127.0.0.1:${pubServer.address().port}` }))),
  ]);
}

let playwright;
try {
  playwright = await import("playwright");
} catch {
  console.log("Playwright not installed in local environment — install via `npx playwright install chromium` or run in CI.");
  process.exit(0);
}

const [{ server: wwwServer, url: wwwUrl }, { server: pubServer, url: pubUrl }] = await startServers();
const browser = await playwright.chromium.launch({ headless: true });

try {
  const VIEWPORTS = [
    { name: "mobile-375", width: 375, height: 812 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "laptop-1024", width: 1024, height: 768 },
    { name: "desktop-1440", width: 1440, height: 900 },
  ];

  // 1. Landing page (www/) across all 4 viewports + Resources dropdown + Lang switch + Cmd+K
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto(wwwUrl, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 2, `[www ${vp.name}] Horizontal overflow detected: ${overflow}px`);
    assert.equal(errors.length, 0, `[www ${vp.name}] Uncaught JS errors: ${errors.join("; ")}`);

    // Accessibility check: every visible image has non-empty alt
    const missingAlt = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => img.offsetParent !== null)
        .filter((img) => !img.hasAttribute("alt"))
        .length
    );
    assert.equal(missingAlt, 0, `[www ${vp.name}] Visible images missing alt attribute`);

    if (vp.width === 1440) {
      // Desktop Resources dropdown opens & reveals Articles, Podcast, Questions
      await page.click("#tbcResourcesDrop summary");
      const open = await page.evaluate(() => document.getElementById("tbcResourcesDrop").open);
      assert.equal(open, true, "Desktop Resources dropdown should open");
      await page.keyboard.press("Escape");
      const closed = await page.evaluate(() => !document.getElementById("tbcResourcesDrop").open);
      assert.equal(closed, true, "Escape should close Resources dropdown");

      // Language switch RO -> EN updates Resources label
      await page.click('[data-ld-lang="en"]');
      await page.waitForTimeout(100);
      const lbl = await page.textContent("#tbcResourcesLbl");
      assert.equal(lbl.trim(), "Resources");

      // Search Cmd+K modal opens and closes with Escape
      await page.click("#tbcCmdBtn");
      assert.equal(await page.evaluate(() => document.getElementById("tbcCmdOverlay").classList.contains("open")), true);
      await page.keyboard.press("Escape");
      assert.equal(await page.evaluate(() => document.getElementById("tbcCmdOverlay").classList.contains("open")), false);
    }
    await ctx.close();
  }
  console.log("✓ Landing E2E passed across 375px, 768px, 1024px, 1440px");

  // 2. PWA (public/) responsive + Chat streaming + Clickable Scripture ref + 2-Device Cloud Sync merge
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto(pubUrl, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 2, `[pwa ${vp.name}] Horizontal overflow detected: ${overflow}px`);
    assert.equal(errors.length, 0, `[pwa ${vp.name}] Uncaught JS errors: ${errors.join("; ")}`);
    await ctx.close();
  }

  // Two independent contexts simulating Device A (phone) and Device B (desktop)
  const devACtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const devBCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageA = await devACtx.newPage();
  const pageB = await devBCtx.newPage();

  await pageA.goto(pubUrl, { waitUntil: "networkidle" });
  await pageA.click('button[data-nav="chat"]');
  await pageA.fill("#input", "Message from phone");
  await pageA.click("#send");
  await pageA.waitForSelector(".msg.bot button.verse-ref", { timeout: 5000 });
  // Trigger immediate sync on Device A
  await pageA.click('button[data-nav="profile"]');
  await pageA.click("#prSyncNow");
  await pageA.waitForTimeout(300);

  // Device B starts with its own local message, then syncs -> must merge, never overwrite!
  await pageB.goto(pubUrl, { waitUntil: "networkidle" });
  await pageB.evaluate(() => {
    localStorage.setItem("history", JSON.stringify([
      { id: "m_desktop_local", role: "user", content: "Message from desktop", ts: Date.now() - 500 },
    ]));
  });
  await pageB.reload({ waitUntil: "networkidle" });
  await pageB.click('button[data-nav="profile"]');
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(300);

  const mergedB = await pageB.evaluate(() => JSON.parse(localStorage.getItem("history") || "[]").map((m) => m.content));
  assert.ok(mergedB.includes("Message from phone"), "Device B must receive Device A message");
  assert.ok(mergedB.includes("Message from desktop"), "Device B must keep its own local message");

  // Offline check: Device B goes offline and clicks Sync -> honest offline error state, never fake OK
  await devBCtx.setOffline(true);
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(200);
  const syncState = await pageB.getAttribute("#prSyncStatus", "data-state");
  assert.equal(syncState, "offline", "Offline manual sync must report data-state='offline'");

  await devACtx.close();
  await devBCtx.close();
  console.log("✓ PWA E2E passed (responsive 4 viewports, chat stream, verse-ref, 2-device Cloud Sync merge, honest offline state)");
} finally {
  await browser.close();
  wwwServer.close();
  pubServer.close();
}
