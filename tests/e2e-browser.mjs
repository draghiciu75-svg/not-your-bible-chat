// End-to-End Browser Verification Suite (Playwright + Chromium)
// Tests responsive layouts (375, 768, 1024, 1440px), Core Web Vitals (CLS, LCP),
// accessibility (keyboard tablist navigation, aria-controls, alt attributes),
// landing Resources dropdown, PWA chat streaming, 2-device Cloud Sync merge,
// deliberate conversation clear (clearedAt), GDPR cloud deletion (DELETE /api/sync), and offline status.
// Run locally: npm run test:e2e (automatically executed in CI).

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
  let cloudState = null;
  let remaining = 99;
  let deleteCalls = 0;
  let postSyncCalls = 0;
  let deletedAt = 0;
  let simulatedPlan = "premium";
  let retentionUntil = null;

  const mergeHistory = (a, b, clearedAt = 0) => {
    const map = new Map();
    for (const m of [...(a || []), ...(b || [])]) {
      if (!m || !m.content) continue;
      const ts = Number(m.ts) || Date.now();
      if (clearedAt && ts <= clearedAt) continue;
      const id = m.id || `legacy_${m.role}_${m.content.slice(0, 24)}`;
      if (!map.has(id)) map.set(id, { ...m, id, ts });
    }
    return [...map.values()].sort((x, y) => x.ts - y.ts).slice(-40);
  };

  const wwwServer = http.createServer((req, res) => serveStatic(WWW_DIR, req, res));
  const pubServer = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://127.0.0.1");
    if (u.pathname === "/api/status") {
      if (cloudState && simulatedPlan !== "premium" && retentionUntil && Date.now() > retentionUntil) {
        cloudState = null;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({
        token: "e2e-mock-token",
        plan: simulatedPlan,
        limit: simulatedPlan === "premium" ? 100 : 5,
        used: simulatedPlan === "premium" ? (100 - remaining) : 0,
        remaining: simulatedPlan === "premium" ? remaining : 5,
        resetAt: Date.now() + 3600e3,
        periodEnd: simulatedPlan === "premium" ? (Date.now() + 30 * 86400e3) : null,
        cancelAtPeriodEnd: false,
        hasCloudData: Boolean(cloudState),
        cloudRetentionUntil: retentionUntil,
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
      if (req.method === "DELETE") {
        cloudState = null;
        deletedAt = Date.now();
        deleteCalls++;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, deleted: true }));
        return;
      }
      if (req.method === "POST") {
        if (simulatedPlan !== "premium") {
          res.writeHead(403, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "premium_required" }));
          return;
        }
        const body = await readBody(req);
        if (deletedAt && body.clientSyncStartedAt && Number(body.clientSyncStartedAt) < deletedAt) {
          res.writeHead(409, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "deleted_in_flight" }));
          return;
        }
        postSyncCalls++;
        const clearedAt = Math.max(Number(cloudState?.clearedAt) || 0, Number(body.clearedAt) || 0);
        const history = body.replace
          ? mergeHistory([], body.history, clearedAt)
          : mergeHistory(cloudState?.history, body.history, clearedAt);
        cloudState = {
          history,
          clearedAt,
          journal: Array.isArray(body.journal) ? body.journal : (cloudState?.journal || []),
          customVerses: [],
          customCharacters: [],
          visits: [],
          readDays: {},
          planDone: {},
          updatedAt: Date.now(),
        };
      }
      if (req.method === "GET" && cloudState && simulatedPlan !== "premium" && retentionUntil && Date.now() > retentionUntil) {
        cloudState = null;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, data: null, purged: true }));
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, data: cloudState, updatedAt: cloudState?.updatedAt || Date.now() }));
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
    new Promise((r) => pubServer.listen(0, "127.0.0.1", () => r({
      server: pubServer,
      url: `http://127.0.0.1:${pubServer.address().port}`,
      getDeleteCalls: () => deleteCalls,
      getPostSyncCalls: () => postSyncCalls,
      getCloudState: () => cloudState,
      setSimulatedPlan: (p, retMs = null) => { simulatedPlan = p; retentionUntil = retMs; },
    }))),
  ]);
}

async function measureVitals(page) {
  return page.evaluate(() => new Promise((resolve) => {
    let cls = 0;
    let lcp = 0;
    const shifts = [];
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) {
            cls += e.value;
            const src = (e.sources || []).map((s) => s.node ? `${s.node.tagName}#${s.node.id || ""}.${s.node.className || ""}` : "?").join(", ");
            shifts.push(`${e.value.toFixed(4)} (${src})`);
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) lcp = entries[entries.length - 1].startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
    } catch {}
    setTimeout(() => resolve({ cls: Number(cls.toFixed(4)), lcp: Math.round(lcp), shifts }), 180);
  }));
}

let playwright;
try {
  playwright = await import("playwright");
} catch {
  console.log("Playwright not installed in local environment — install via `npx playwright install chromium` or run in CI.");
  process.exit(0);
}

const [{ server: wwwServer, url: wwwUrl }, { server: pubServer, url: pubUrl, getDeleteCalls, getPostSyncCalls, getCloudState, setSimulatedPlan }] = await startServers();
const browser = await playwright.chromium.launch({ headless: true });

try {
  const VIEWPORTS = [
    { name: "mobile-375", width: 375, height: 812 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "laptop-1024", width: 1024, height: 768 },
    { name: "desktop-1440", width: 1440, height: 900 },
  ];

  // 1. Landing page (www/) across all 4 viewports + CWV + Resources dropdown + Lang switch + Cmd+K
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

    const vitals = await measureVitals(page);
    console.log(`  [www ${vp.name}] CLS=${vitals.cls} LCP=${vitals.lcp}ms${vitals.shifts.length ? ` shifts=[${vitals.shifts.join("; ")}]` : ""}`);
    assert.ok(vitals.cls < 0.10, `[www ${vp.name}] CLS exceeds CWV Good threshold 0.10: ${vitals.cls} (${vitals.shifts.join("; ")})`);
    assert.ok(vitals.lcp < 4000, `[www ${vp.name}] LCP too slow: ${vitals.lcp}ms`);

    const missingAlt = await page.evaluate(() =>
      [...document.querySelectorAll("img")]
        .filter((img) => img.offsetParent !== null)
        .filter((img) => !img.hasAttribute("alt"))
        .length
    );
    assert.equal(missingAlt, 0, `[www ${vp.name}] Visible images missing alt attribute`);

    if (vp.width === 1440) {
      await page.click("#tbcResourcesDrop summary");
      assert.equal(await page.evaluate(() => document.getElementById("tbcResourcesDrop").open), true);
      await page.keyboard.press("Escape");
      assert.equal(await page.evaluate(() => !document.getElementById("tbcResourcesDrop").open), true);

      await page.click('[data-ld-lang="en"]');
      await page.waitForTimeout(100);
      assert.equal((await page.textContent("#tbcResourcesLbl")).trim(), "Resources");

      await page.click("#tbcCmdBtn");
      assert.equal(await page.evaluate(() => document.getElementById("tbcCmdOverlay").classList.contains("open")), true);
      await page.keyboard.press("Escape");
      assert.equal(await page.evaluate(() => document.getElementById("tbcCmdOverlay").classList.contains("open")), false);
    }
    await ctx.close();
  }
  console.log("✓ Landing E2E passed across 375px, 768px, 1024px, 1440px (CWV + Resources + a11y)");

  // 2. PWA (public/) responsive + CWV + Keyboard tablist accessibility across all 4 viewports
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto(pubUrl, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 2, `[pwa ${vp.name}] Horizontal overflow detected: ${overflow}px`);
    assert.equal(errors.length, 0, `[pwa ${vp.name}] Uncaught JS errors: ${errors.join("; ")}`);

    const vitals = await measureVitals(page);
    console.log(`  [pwa ${vp.name}] CLS=${vitals.cls} LCP=${vitals.lcp}ms`);
    assert.ok(vitals.cls < 0.10, `[pwa ${vp.name}] CLS exceeds CWV Good threshold 0.10: ${vitals.cls}`);

    // Verify nav buttons have data-nav + aria-controls + keyboard navigation works
    const navScope = vp.width > 900 ? "#sideNav" : "#bottomNav";
    const homeTab = page.locator(`${navScope} button[data-nav="home"]`);
    await homeTab.waitFor({ state: "visible", timeout: 5000 });
    assert.equal(await homeTab.getAttribute("aria-controls"), "view-home");
    await homeTab.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator(`${navScope} button[data-nav="chat"]`).getAttribute("aria-selected"), "true");
    await ctx.close();
  }

  // 3. Two independent contexts: Device A (mobile 375px) & Device B (desktop 1440px)
  //    Verify Chat streaming, clickable verse-ref, honest Premium Journal disclosure,
  //    2-device Cloud Sync merge, deliberate clear (clearedAt), GDPR DELETE /api/sync, and honest offline status!
  const devACtx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const devBCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageA = await devACtx.newPage();
  const pageB = await devBCtx.newPage();

  const waitPremiumReady = (p) =>
    p.waitForFunction(() => !document.getElementById("proBadge").hidden || !document.getElementById("proBadgeSide").hidden, null, { timeout: 5000 });

  // Device A (mobile uses #bottomNav)
  await pageA.goto(pubUrl, { waitUntil: "networkidle" });
  await waitPremiumReady(pageA);
  await pageA.click('#bottomNav button[data-nav="journal"]');
  const journalSub = (await pageA.textContent("#jSub")) || "";
  assert.doesNotMatch(journalSub, /never uploaded|nu se încarcă|nichts wird hochgeladen/i, "Premium Journal must not claim Local Only / Never uploaded");

  await pageA.click('#bottomNav button[data-nav="chat"]');
  await pageA.fill("#input", "Message from phone");
  await pageA.click("#send");
  await pageA.waitForSelector(".msg.bot button.verse-ref", { timeout: 5000 });

  await pageA.click('#bottomNav button[data-nav="profile"]');
  await pageA.locator("#prSyncNow").waitFor({ state: "visible", timeout: 5000 });
  await pageA.click("#prSyncNow");
  await pageA.waitForTimeout(300);

  // Device B (desktop uses #sideNav) has its own local message, then syncs -> must merge both!
  await pageB.goto(pubUrl, { waitUntil: "networkidle" });
  await pageB.evaluate(() => {
    localStorage.setItem("history", JSON.stringify([
      { id: "m_desktop_local", role: "user", content: "Message from desktop", ts: Date.now() - 500 },
    ]));
  });
  await pageB.reload({ waitUntil: "networkidle" });
  await waitPremiumReady(pageB);
  await pageB.click('#sideNav button[data-nav="profile"]');
  await pageB.locator("#prSyncNow").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(300);

  const mergedB = await pageB.evaluate(() => JSON.parse(localStorage.getItem("history") || "[]").map((m) => m.content));
  assert.ok(mergedB.includes("Message from phone"), "Device B must receive Device A message");
  assert.ok(mergedB.includes("Message from desktop"), "Device B must keep its own local message");

  // Deliberate conversation clear on Device B propagates clearedAt tombstone
  await pageB.click('#sideNav button[data-nav="chat"]');
  await pageB.click("#cNew");
  await pageB.click('#sideNav button[data-nav="profile"]');
  await pageB.locator("#prSyncNow").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(300);
  assert.equal(getCloudState().history.length, 0, "Deliberate clear must clear cloud history");
  assert.ok(getCloudState().clearedAt > 0, "Deliberate clear must record clearedAt tombstone");

  // GDPR Self-service Delete Cloud Data (#prDeleteCloud -> confirmDlg -> DELETE /api/sync)
  // Must ALSO pause automatic Cloud Sync so subsequent chats do NOT silently re-upload!
  await pageB.locator("#prDeleteCloud").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#prDeleteCloud");
  await pageB.locator("#cfOk").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#cfOk");
  await pageB.waitForTimeout(300);
  assert.equal(getDeleteCalls(), 1, "Confirming Delete Cloud Data must call DELETE /api/sync");
  assert.equal(getCloudState(), null, "Cloud state must be permanently erased after DELETE /api/sync");
  assert.equal(await pageB.getAttribute("#prSyncStatus", "data-state"), "paused", "Delete Cloud Data must pause automatic sync");

  const postsBeforeChat = getPostSyncCalls();
  await pageB.click('#sideNav button[data-nav="chat"]');
  await pageB.fill("#input", "Private local-only message while paused");
  await pageB.click("#send");
  await pageB.waitForSelector(".msg.bot button.verse-ref", { timeout: 5000 });
  await pageB.waitForTimeout(1400);
  assert.equal(getPostSyncCalls(), postsBeforeChat, "Auto-sync must NOT re-upload while cloudSyncPaused is active");

  // Delayed/in-flight sync started BEFORE DELETE must receive 409 without resurrecting cloud data
  const staleStatus = await pageB.evaluate(async () => {
    const r = await fetch("/api/sync", {
      method: "POST",
      headers: { "content-type": "application/json", "x-nybc-token": "e2e-mock-token" },
      body: JSON.stringify({ clientSyncStartedAt: Date.now() - 60000, history: [{ id: "m_stale_e2e", role: "user", content: "Zombie", ts: Date.now() }] }),
    });
    return r.status;
  });
  assert.equal(staleStatus, 409, "Delayed sync started before DELETE must be rejected with 409");
  assert.equal(getCloudState(), null, "409 delayed sync must not resurrect deleted cloud state");

  // Explicit user reactivation via #prSyncNow ("Re-enable Cloud Sync") resumes cloud sync cleanly
  await pageB.click('#sideNav button[data-nav="profile"]');
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(300);
  assert.equal(await pageB.getAttribute("#prSyncStatus", "data-state"), "ok", "Explicit Re-enable must resume sync");
  assert.ok(getCloudState() && getCloudState().history.length > 0, "Re-enabled sync must upload current history");

  // Post-cancellation retention flow: Premium ends -> former subscriber STILL sees #prDeleteCloud and can delete cloud copy!
  setSimulatedPlan("free", Date.now() + 29 * 86400e3);
  await pageB.reload({ waitUntil: "networkidle" });
  await pageB.click('#sideNav button[data-nav="profile"]');
  await pageB.locator("#prDeleteCloud").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#prDeleteCloud");
  await pageB.locator("#cfOk").waitFor({ state: "visible", timeout: 5000 });
  await pageB.click("#cfOk");
  await pageB.waitForTimeout(300);
  assert.equal(getCloudState(), null, "Former subscriber must be able to erase cloud copy after cancellation");

  // Restore Premium for honest offline check
  setSimulatedPlan("premium", null);
  await pageB.reload({ waitUntil: "networkidle" });
  await waitPremiumReady(pageB);
  await pageB.click('#sideNav button[data-nav="profile"]');
  await devBCtx.setOffline(true);
  await pageB.click("#prSyncNow");
  await pageB.waitForTimeout(200);
  assert.equal(await pageB.getAttribute("#prSyncStatus", "data-state"), "offline");

  await devACtx.close();
  await devBCtx.close();
  console.log("✓ PWA E2E passed (4 viewports, CWV, keyboard a11y, chat stream, 2-device sync, clearedAt, DELETE /api/sync, honest offline)");
} finally {
  await browser.close();
  wwwServer.close();
  pubServer.close();
}
