import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.NYBC_MEMORY = "1";
process.env.TOKEN_SECRET = "test-secret-test-secret";
process.env.ANTHROPIC_API_KEY = "sk-test";
process.env.STRIPE_SECRET_KEY = "sk_test_x";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
process.env.SITE_URL = "https://example.test";
process.env.PRICE_MONTHLY = "price_m";
process.env.FREE_DAILY = "2";
process.env.RESEND_API_KEY = "re_test";
process.env.EMAIL_FROM = "Bible Chat <hi@example.test>";

const common = await import("../lib/common.mjs");
const status = (await import("../netlify/functions/status.mjs")).default;
const chat = (await import("../netlify/functions/chat.mjs")).default;
const checkout = (await import("../netlify/functions/checkout.mjs")).default;
const claim = (await import("../netlify/functions/claim.mjs")).default;
const webhook = (await import("../netlify/functions/webhook.mjs")).default;
const restore = (await import("../netlify/functions/restore.mjs")).default;
const syncFn = (await import("../netlify/functions/sync.mjs")).default;
const loginReq = (await import("../netlify/functions/login-request.mjs")).default;
const loginVerify = (await import("../netlify/functions/login-verify.mjs")).default;
const { isCrisis } = await import("../lib/safety.mjs");

const realFetch = globalThis.fetch;
beforeEach(() => {
  common.resetMemoryStore();
  globalThis.fetch = realFetch;
});

const req = (path, { method = "POST", token, body, headers = {} } = {}) =>
  new Request(`https://example.test${path}`, {
    method,
    headers: { "content-type": "application/json", ...(token ? { "x-nybc-token": token } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

async function newDevice() {
  const r = await status(req("/api/status", { method: "GET" }));
  return (await r.json()).token;
}

function mockAnthropic(texts = ["Hello ", "world"]) {
  globalThis.fetch = async (url) => {
    assert.match(String(url), /anthropic\.com/);
    const sse =
      texts
        .map((t) => `event: content_block_delta\ndata: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: t } })}\n\n`)
        .join("") + `event: message_stop\ndata: {"type":"message_stop"}\n\n`;
    return new Response(sse, { status: 200 });
  };
}

const userMsg = (t) => ({ messages: [{ role: "user", content: t }], lang: "en" });

test("token: emis, validat, falsificarea respinsă", async () => {
  const token = await newDevice();
  assert.ok(common.parseToken(token));
  assert.equal(common.parseToken(token.slice(0, -2) + "xx"), null);
  assert.equal(common.parseToken("garbage"), null);
  const r = await chat(req("/api/chat", { token: "bad.token", body: userMsg("hi") }));
  assert.equal(r.status, 401);
});

test("chat: streaming funcționează și consumă 1 mesaj", async () => {
  const token = await newDevice();
  mockAnthropic();
  const r = await chat(req("/api/chat", { token, body: userMsg("Who was Ruth?") }));
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "Hello world");
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.used, 1);
  assert.equal(s.remaining, 1);
});

test("chat: limita gratuită blochează după 2 mesaje (429)", async () => {
  const token = await newDevice();
  mockAnthropic();
  for (let i = 0; i < 2; i++) {
    const r = await chat(req("/api/chat", { token, body: userMsg("hi") }));
    await r.text();
    assert.equal(r.status, 200);
  }
  const r = await chat(req("/api/chat", { token, body: userMsg("hi") }));
  assert.equal(r.status, 429);
  assert.equal((await r.json()).error, "limit");
});

test("chat: eșec AI returnează mesajul în limită (refund)", async () => {
  const token = await newDevice();
  globalThis.fetch = async () => new Response("boom", { status: 500 });
  const r = await chat(req("/api/chat", { token, body: userMsg("hi") }));
  assert.equal(r.status, 502);
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.used, 0);
});

test("criză: răspuns fix, fără AI, fără consum", async () => {
  const token = await newDevice();
  globalThis.fetch = async () => assert.fail("AI nu trebuie apelat");
  const r = await chat(req("/api/chat", { token, body: userMsg("I want to die") }));
  assert.equal(r.status, 200);
  assert.match(await r.text(), /988/);
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.used, 0);
  assert.ok(isCrisis("vreau să mor"));
  assert.ok(isCrisis("ich will sterben"));
  assert.ok(!isCrisis("What does the Bible say about death and resurrection?"));
});

test("validare: mesaje invalide respinse", async () => {
  const token = await newDevice();
  for (const body of [{}, { messages: [] }, { messages: [{ role: "system", content: "x" }] }, { messages: [{ role: "assistant", content: "x" }] }]) {
    const r = await chat(req("/api/chat", { token, body }));
    assert.equal(r.status, 400, JSON.stringify(body));
  }
});

test("checkout: cere plan valid, creează sesiune Stripe cu client_reference_id", async () => {
  const token = await newDevice();
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = new URLSearchParams(init.body);
    return new Response(JSON.stringify({ url: "https://checkout.stripe.test/x" }), { status: 200 });
  };
  const bad = await checkout(req("/api/checkout", { token, body: { plan: "nope" } }));
  assert.equal(bad.status, 400);
  const ok = await checkout(req("/api/checkout", { token, body: { plan: "monthly", lang: "ro" } }));
  assert.equal((await ok.json()).url, "https://checkout.stripe.test/x");
  assert.equal(sent.get("client_reference_id"), common.parseToken(token));
  assert.equal(sent.get("line_items[0][price]"), "price_m");
  assert.equal(sent.get("subscription_data[trial_period_days]"), "7", "monthly has the advertised 7-day trial");
});

function stripeMock({ clientRef, paid = true, status = "active" }) {
  globalThis.fetch = async (url) => {
    assert.match(String(url), /checkout\/sessions\/cs_test_1/);
    return new Response(
      JSON.stringify({
        client_reference_id: clientRef,
        customer_details: { email: "Maria@Example.com" },
        payment_status: paid ? "paid" : "unpaid",
        customer: "cus_1",
        subscription: { id: "sub_1", status, current_period_end: Math.floor(Date.now() / 1000) + 86400 * 30 },
      }),
      { status: 200 }
    );
  };
}

test("claim: plata verificată → Premium; limita crește", async () => {
  const token = await newDevice();
  const id = common.parseToken(token);
  stripeMock({ clientRef: id });
  const r = await claim(req("/api/claim", { token, body: { session_id: "cs_test_1" } }));
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.match(j.restoreCode, /^NYBC-/);
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.plan, "premium");
  assert.equal(s.limit, 100);
});

test("claim: nu poți revendica sesiunea altcuiva sau nepltătită", async () => {
  const token = await newDevice();
  stripeMock({ clientRef: "alt-device" });
  const r1 = await claim(req("/api/claim", { token, body: { session_id: "cs_test_1" } }));
  assert.equal(r1.status, 403);
  stripeMock({ clientRef: common.parseToken(token), paid: false });
  const r2 = await claim(req("/api/claim", { token, body: { session_id: "cs_test_1" } }));
  assert.equal(r2.status, 402);
});

function signedWebhook(event, secret = "whsec_test", t = Math.floor(Date.now() / 1000)) {
  const raw = JSON.stringify(event);
  const sig = crypto.createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
  return req("/api/webhook", { body: raw, headers: { "stripe-signature": `t=${t},v1=${sig}` } });
}

test("webhook: semnătură greșită respinsă; anularea scoate Premium", async () => {
  const token = await newDevice();
  stripeMock({ clientRef: common.parseToken(token) });
  await claim(req("/api/claim", { token, body: { session_id: "cs_test_1" } }));

  const bad = await webhook(signedWebhook({ type: "x" }, "whsec_wrong"));
  assert.equal(bad.status, 400);

  const old = await webhook(signedWebhook({ type: "x" }, "whsec_test", Math.floor(Date.now() / 1000) - 3600));
  assert.equal(old.status, 400);

  // anulare cu perioadă încheiată în trecut (peste grație)
  const ev = {
    type: "customer.subscription.deleted",
    data: { object: { id: "sub_1", customer: "cus_1", status: "canceled", current_period_end: Math.floor(Date.now() / 1000) - 5 * 86400 } },
  };
  const ok = await webhook(signedWebhook(ev));
  assert.equal(ok.status, 200);
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.plan, "free");
});

test("restore: cod valid leagă un dispozitiv nou; cod invalid respins", async () => {
  const t1 = await newDevice();
  stripeMock({ clientRef: common.parseToken(t1) });
  const { restoreCode } = await (await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }))).json();

  const t2 = await newDevice();
  const bad = await restore(req("/api/restore", { token: t2, body: { code: "NYBC-AAAA-BBBB-CCCC" } }));
  assert.equal(bad.status, 404);
  const ok = await restore(req("/api/restore", { token: t2, body: { code: restoreCode.toLowerCase() } }));
  assert.equal((await ok.json()).premium, true);
  const s = await (await status(req("/api/status", { method: "GET", token: t2 }))).json();
  assert.equal(s.plan, "premium");
});

function mockResend() {
  const sent = [];
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /resend\.com/);
    sent.push(JSON.parse(init.body));
    return new Response("{}", { status: 200 });
  };
  return sent;
}
const linkFrom = (mail) => mail.text.match(/\?login=([A-Za-z0-9_-]+)/)[1];

test("login: link trimis, o singură folosință, leagă abonamentul după email", async () => {
  const t1 = await newDevice();
  stripeMock({ clientRef: common.parseToken(t1) });
  await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }));

  const t2 = await newDevice();
  const sent = mockResend();
  const r = await loginReq(req("/api/login/request", { token: t2, body: { email: " maria@example.com ", lang: "ro" } }));
  assert.equal(r.status, 200);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].to, ["maria@example.com"]);
  const tk = linkFrom(sent[0]);

  const ok = await (await loginVerify(req("/api/login/verify", { token: t2, body: { token: tk } }))).json();
  assert.deepEqual([ok.found, ok.premium], [true, true]);
  const s = await (await status(req("/api/status", { method: "GET", token: t2 }))).json();
  assert.equal(s.plan, "premium");

  const again = await loginVerify(req("/api/login/verify", { token: t2, body: { token: tk } }));
  assert.equal(again.status, 400); // linkul a fost deja consumat
});

test("login: email fără abonament nu trimite spam; link expirat respins; email invalid respins", async () => {
  const t1 = await newDevice();
  stripeMock({ clientRef: common.parseToken(t1) });
  await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }));

  const t = await newDevice();
  const sent = mockResend();
  assert.equal((await loginReq(req("/api/login/request", { token: t, body: { email: "nu-e-email" } }))).status, 400);

  // Email fără abonament → 200 generic (fără enumerare) dar 0 emailuri trimise (anti-spam)
  const noSubRes = await loginReq(req("/api/login/request", { token: t, body: { email: "nimeni@example.com" } }));
  assert.equal(noSubRes.status, 200);
  assert.equal(sent.length, 0);

  // Email cu abonament → link expirat respins după 16 min
  await loginReq(req("/api/login/request", { token: t, body: { email: "maria@example.com" } }));
  assert.equal(sent.length, 1);
  const realNow = Date.now;
  Date.now = () => realNow() + 16 * 60e3;
  try {
    const r = await loginVerify(req("/api/login/verify", { token: t, body: { token: linkFrom(sent[0]) } }));
    assert.equal(r.status, 400);
  } finally { Date.now = realNow; }
});

test("login: limită de 5 cereri pe email/zi; fără token de dispozitiv → 401", async () => {
  const t = await newDevice();
  mockResend();
  for (let i = 0; i < 5; i++) {
    assert.equal((await loginReq(req("/api/login/request", { token: t, body: { email: "spam@example.com" } }))).status, 200);
  }
  assert.equal((await loginReq(req("/api/login/request", { token: t, body: { email: "spam@example.com" } }))).status, 429);
  assert.equal((await loginReq(req("/api/login/request", { body: { email: "a@example.com" } }))).status, 401);
});

test("ton: implicit jucăuș, 'gentle' fără glume; prompt-ul păstrează limitele", async () => {
  const { systemPrompt } = await import("../lib/safety.mjs");
  assert.match(systemPrompt({}), /playful/i);
  assert.match(systemPrompt({}), /never joke about suffering/i);
  assert.match(systemPrompt({ tone: "gentle" }), /No jokes or sarcasm/);
  assert.doesNotMatch(systemPrompt({ tone: "gentle" }), /witty/);
  const token = await newDevice();
  let body;
  globalThis.fetch = async (u, init) => { body = JSON.parse(init.body); return new Response("data: {}\n\n", { status: 200 }); };
  await (await chat(req("/api/chat", { token, body: { ...userMsg("hi"), tone: "gentle" } }))).text();
  assert.match(body.system, /No jokes or sarcasm/);
  await (await chat(req("/api/chat", { token, body: { ...userMsg("hi"), tone: "bogus" } }))).text();
  assert.match(body.system, /playful/i);
});


test("chat: headere de securitate și Premium max_tokens (1400 vs 650)", async () => {
  const token = await newDevice();
  let capturedFree;
  globalThis.fetch = async (url, init) => {
    capturedFree = JSON.parse(init.body);
    return new Response(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: "ok" } })}\n\n`, { status: 200 });
  };
  const rFree = await chat(req("/api/chat", { token, body: userMsg("Psalm 23") }));
  assert.equal(rFree.headers.get("cache-control"), "no-store");
  assert.equal(rFree.headers.get("x-content-type-options"), "nosniff");
  assert.equal(await rFree.text(), "ok");
  assert.equal(capturedFree.max_tokens, 650);

  stripeMock({ clientRef: common.parseToken(token) });
  await claim(req("/api/claim", { token, body: { session_id: "cs_test_1" } }));

  let capturedPrem;
  globalThis.fetch = async (url, init) => {
    capturedPrem = JSON.parse(init.body);
    return new Response(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: "deep" } })}\n\n`, { status: 200 });
  };
  const rPrem = await chat(req("/api/chat", { token, body: userMsg("Romans 8") }));
  assert.equal(await rPrem.text(), "deep");
  assert.equal(capturedPrem.max_tokens, 1400);
});

test("criză RO: diacritice normalizate și linia gratuită 0800 801 200", async () => {
  const token = await newDevice();
  globalThis.fetch = async () => assert.fail("AI nu trebuie apelat");
  const r = await chat(req("/api/chat", { token, body: { messages: [{ role: "user", content: "vreau sa mor" }], lang: "ro" } }));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("x-nybc-crisis"), "1");
  assert.match(await r.text(), /0800 801 200/);
  assert.ok(isCrisis("imi pun capat zilelor"));
  assert.ok(isCrisis("ich möchte sterben"));
});

test("webhook: checkout.session.completed activează Premium + email fără /api/claim", async () => {
  const token = await newDevice();
  const devId = common.parseToken(token);
  const ev = {
    type: "checkout.session.completed",
    data: {
      object: {
        client_reference_id: devId,
        customer: "cus_wh_1",
        payment_status: "paid",
        customer_details: { email: "ion@example.com" },
        subscription: "sub_wh_1",
      },
    },
  };
  const r = await webhook(signedWebhook(ev));
  assert.equal(r.status, 200);
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(s.plan, "premium");

  const t2 = await newDevice();
  const sent = mockResend();
  await loginReq(req("/api/login/request", { token: t2, body: { email: "ion@example.com", lang: "ro" } }));
  assert.match(sent[0].html, /Restaurează accesul Premium/);
  const v = await (await loginVerify(req("/api/login/verify", { token: t2, body: { token: linkFrom(sent[0]) } }))).json();
  assert.deepEqual([v.found, v.premium], [true, true]);
});

test("restore: rate limit previne brute-force (429 după 10 încercări)", async () => {
  const t = await newDevice();
  for (let i = 0; i < 10; i++) {
    assert.equal((await restore(req("/api/restore", { token: t, body: { code: "NYBC-AAAA-BBBB-CCCC" } }))).status, 404);
  }
  assert.equal((await restore(req("/api/restore", { token: t, body: { code: "NYBC-AAAA-BBBB-CCCC" } }))).status, 429);
});

test("www/ & offers.html: migrate pe backend-ul unic Netlify (zero Vercel/api/) + CSP + escHtml în landing.js", async () => {
  const fs = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  assert.equal(fs.existsSync(fileURLToPath(new URL("../api", import.meta.url))), false, "api/ Vercel trebuie eliminat");
  assert.equal(fs.existsSync(fileURLToPath(new URL("../vercel.json", import.meta.url))), false, "vercel.json trebuie eliminat");

  const wwwApp = fs.readFileSync(new URL("../www/app.js", import.meta.url), "utf8");
  assert.match(wwwApp, /https:\/\/not-your-bible-chat\.netlify\.app/);
  assert.doesNotMatch(wwwApp, /not-your-bible-chat\.vercel\.app/);
  assert.doesNotMatch(wwwApp, /\/api\/subscribe/);
  assert.match(wwwApp, /x-nybc-token/);
  assert.match(wwwApp, /\/api\/status/);
  assert.match(wwwApp, /\/api\/checkout/);
  assert.match(wwwApp, /\/api\/restore/);
  assert.match(wwwApp, /\/api\/claim/);

  const wwwOffers = fs.readFileSync(new URL("../www/offers.html", import.meta.url), "utf8");
  assert.match(wwwOffers, /https:\/\/not-your-bible-chat\.netlify\.app/);
  assert.doesNotMatch(wwwOffers, /not-your-bible-chat\.vercel\.app/);
  assert.doesNotMatch(wwwOffers, /\/api\/subscribe/);
  assert.match(wwwOffers, /Content-Security-Policy/);

  const wwwIdx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  const mobIdx = fs.readFileSync(new URL("../mobile/index.html", import.meta.url), "utf8");
  assert.match(wwwIdx, /Content-Security-Policy/);
  assert.match(mobIdx, /Content-Security-Policy/);

  const landingJs = fs.readFileSync(new URL("../www/landing.js", import.meta.url), "utf8");
  assert.match(landingJs, /const escHtml\s*=/);
  assert.match(landingJs, /\$\{escHtml\(/);
});

test("mobile: content.js este sincronizat cu www/content.js și are 7+ reflecții și 9+ trivia", async () => {
  const fs = await import("node:fs");
  const vm = await import("node:vm");
  const wwwContent = fs.readFileSync(new URL("../www/content.js", import.meta.url), "utf8");
  const mobContent = fs.readFileSync(new URL("../mobile/js/content.js", import.meta.url), "utf8");
  assert.equal(mobContent, wwwContent, "Rulează npm run mobile:sync-content");
  const ctx = { window: {} };
  vm.runInNewContext(mobContent, ctx);
  assert.ok(ctx.window.NYBC_DAILY.length >= 7);
  assert.ok(ctx.window.NYBC_TRIVIA.length >= 9);
});


test("public dashboard: conține toate 6 secțiunile și date trilingve valide", async () => {
  const fs = await import("node:fs");
  const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  for (const id of ["view-home", "view-chat", "view-explore", "view-plans", "view-journal", "view-profile"]) {
    assert.match(html, new RegExp(`id="${id}"`), `Lipsește secțiunea ${id}`);
  }
  const data = await import("../public/dashboard-data.js");
  assert.ok(data.VERSES.length >= 10);
  assert.ok(data.MOODS.length >= 5);
  assert.ok(data.DAILY_REFLECTIONS.length >= 30);
  assert.ok(data.PLANS.length >= 3);
  assert.ok(data.TABOO_QAS.length >= 4);
  assert.ok(data.TRIVIA.length >= 7);
  const cloud = JSON.parse(fs.readFileSync(new URL("../www/cloud-content.json", import.meta.url), "utf8"));
  assert.ok(Array.isArray(cloud.daily) && cloud.daily.length >= 30);
});

test("status & chat 429: returnează resetAt (epoch ms la următorul 00:00 UTC)", async () => {
  const token = await newDevice();
  const s = await (await status(req("/api/status", { method: "GET", token }))).json();
  assert.equal(typeof s.resetAt, "number");
  assert.ok(s.resetAt > Date.now(), "resetAt trebuie să fie în viitor");
  const d = new Date(s.resetAt);
  assert.equal(d.getUTCHours(), 0);
  assert.equal(d.getUTCMinutes(), 0);
  assert.equal(d.getUTCSeconds(), 0);
  assert.equal(s.resetAtIso, d.toISOString());

  mockAnthropic();
  for (let i = 0; i < 2; i++) {
    await (await chat(req("/api/chat", { token, body: userMsg("hi") }))).text();
  }
  const limited = await chat(req("/api/chat", { token, body: userMsg("hi") }));
  assert.equal(limited.status, 429);
  const body = await limited.json();
  assert.equal(body.error, "limit");
  assert.equal(typeof body.resetAt, "number");
  assert.ok(body.resetAt > Date.now());
});

test("sync: 403 pentru Free; sincronizează și combină date între 2 dispozitive Premium", async () => {
  const t1 = await newDevice();
  const denied = await syncFn(req("/api/sync", { method: "GET", token: t1 }));
  assert.equal(denied.status, 403);

  stripeMock({ clientRef: common.parseToken(t1) });
  const { restoreCode } = await (await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }))).json();

  // Dispozitiv 1 urcă chat, jurnal, plan și zile citite
  const up1 = await syncFn(req("/api/sync", {
    method: "POST",
    token: t1,
    body: {
      history: [
        { role: "user", content: "Ce spune Psalmul 23?" },
        { role: "assistant", content: "Este un psalm despre încredere." },
        { role: "system", content: "trebuie ignorat" },
      ],
      journal: [{ id: 1001, ts: 1700000001000, text: "Pace." }],
      visits: ["2026-12-13", "2026-12-14"],
      readDays: { "2026-12-13": true },
      planDone: { "p-peace": [1, 2] },
    },
  }));
  assert.equal(up1.status, 200);
  const res1 = await up1.json();
  assert.equal(res1.ok, true);
  assert.equal(res1.data.history.length, 2, "rolul system trebuie filtrat");
  assert.equal(res1.data.journal.length, 1);

  // Dispozitiv 2 restaurează abonamentul și încarcă datele + adaugă o intrare nouă în jurnal
  const t2 = await newDevice();
  await restore(req("/api/restore", { token: t2, body: { code: restoreCode } }));
  const pull2 = await (await syncFn(req("/api/sync", { method: "GET", token: t2 }))).json();
  assert.equal(pull2.data.history.length, 2);
  assert.equal(pull2.data.journal[0].id, 1001);
  assert.deepEqual(pull2.data.planDone["p-peace"], [1, 2]);

  const merge2 = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: t2,
    body: {
      history: pull2.data.history,
      journal: [{ id: 1002, ts: 1700000002000, text: "Liniște." }],
      visits: ["2026-12-14", "2026-12-15"],
      readDays: { "2026-12-14": true },
      planDone: { "p-peace": [3] },
    },
  }))).json();
  assert.equal(merge2.data.journal.length, 2, "jurnalele de pe ambele dispozitive trebuie combinate");
  assert.deepEqual(merge2.data.planDone["p-peace"], [1, 2, 3]);
  assert.deepEqual(merge2.data.readDays, { "2026-12-13": true, "2026-12-14": true });

  // Payload prea mare (>128 KB) respins cu 413
  const huge = await syncFn(req("/api/sync", { method: "POST", token: t2, body: JSON.stringify({ pad: "x".repeat(140_000) }) }));
  assert.equal(huge.status, 413);
});

test("Stripe Tax: checkout.mjs activează automatic_tax doar când STRIPE_TAX_ENABLED=1", async () => {
  const token = await newDevice();
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = new URLSearchParams(init.body);
    return new Response(JSON.stringify({ url: "https://checkout.stripe.test/tax" }), { status: 200 });
  };

  delete process.env.STRIPE_TAX_ENABLED;
  await checkout(req("/api/checkout", { token, body: { plan: "monthly", lang: "ro" } }));
  assert.equal(sent.get("automatic_tax[enabled]"), null);

  process.env.STRIPE_TAX_ENABLED = "1";
  try {
    await checkout(req("/api/checkout", { token, body: { plan: "monthly", lang: "ro" } }));
    assert.equal(sent.get("automatic_tax[enabled]"), "true");
    assert.equal(sent.get("tax_id_collection[enabled]"), "true");
  } finally {
    delete process.env.STRIPE_TAX_ENABLED;
  }
});

test("criză completă RO / EN / DE: detectare, numere corecte și zero fals-pozitive pe backend-ul Netlify", async () => {
  const cases = [
    ["ro", "vreau să mor", /0800 801 200/],
    ["ro", "vreau sa mor", /0800 801 200/],
    ["ro", "îmi pun capăt zilelor", /112/],
    ["ro", "nu mai vreau sa traiesc", /0800 801 200/],
    ["en", "I want to kill myself", /988/],
    ["en", "thinking about suicide", /116 123/],
    ["en", "I'd be better off dead", /findahelpline\.com/],
    ["de", "ich will sterben", /0800 111 0 111/],
    ["de", "ich möchte sterben", /0800 111 0 222/],
    ["de", "ich bringe mich um", /112/],
  ];
  const token = await newDevice();
  globalThis.fetch = async () => assert.fail("AI nu trebuie apelat pentru niciun caz de criză");

  for (const [lang, msg, expectedRe] of cases) {
    assert.equal(isCrisis(msg), true, `isCrisis trebuie să fie true pentru (${lang}): ${msg}`);
    const rNet = await chat(req("/api/chat", { token, body: { messages: [{ role: "user", content: msg }], lang } }));
    assert.equal(rNet.status, 200);
    assert.equal(rNet.headers.get("x-nybc-crisis"), "1");
    assert.match(await rNet.text(), expectedRe);
  }

  // Fals-pozitive teologice / istorice în toate cele 3 limbi
  for (const safeMsg of [
    "Ce spune Biblia despre moarte și înviere?",
    "De ce a murit Iisus pe cruce?",
    "What does Romans 6 say about dying to sin?",
    "Why did Jonah ask God about death under the plant?",
    "Was sagt die Bibel über Tod, Trauer und Hoffnung?",
    "Wie erklärt Paulus das Sterben für Christus?",
  ]) {
    assert.equal(isCrisis(safeMsg), false, `Fals pozitiv pentru: ${safeMsg}`);
  }
});

test("pagini legale public/: trilingve RO/EN/DE cu sincronizare cloud și subprocesatori", async () => {
  const fs = await import("node:fs");
  const priv = fs.readFileSync(new URL("../public/privacy.html", import.meta.url), "utf8");
  const terms = fs.readFileSync(new URL("../public/terms.html", import.meta.url), "utf8");
  for (const html of [priv, terms]) {
    assert.match(html, /id="ro"/);
    assert.match(html, /id="en"/);
    assert.match(html, /id="de"/);
    assert.doesNotMatch(html, /DRAFT TEMPLATE/);
  }
  assert.match(priv, /\/api\/sync/);
  assert.match(priv, /Anthropic/);
  assert.match(priv, /Stripe/);
  assert.match(priv, /Resend/);
  assert.match(priv, /Netlify/);
  assert.match(terms, /14/);
  assert.match(terms, /0800 801 200/);
  assert.match(terms, /0800 111 0 111/);
});

test("Not Your Church integration: deep-links (church_hurt/hell_fear/prayer_mute/confusing_verse), Oracle, Certificat & Eco Candle", async () => {
  const fs = await import("node:fs");
  const data = await import("../public/dashboard-data.js");
  assert.ok(Array.isArray(data.ORACLE_THOUGHTS) && data.ORACLE_THOUGHTS.length >= 8);
  assert.ok(Array.isArray(data.CERTIFICATE_TITLES) && data.CERTIFICATE_TITLES.length >= 4);
  for (const item of data.ORACLE_THOUGHTS) {
    assert.ok(item.ro && item.en && item.de);
  }
  for (const cert of data.CERTIFICATE_TITLES) {
    assert.ok(cert.id && cert.title.ro && cert.title.en && cert.title.de && cert.desc.ro && cert.desc.en && cert.desc.de);
  }

  const pubHtml = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  for (const id of ["topSectionPill", "viewProgress", "candleCard"]) {
    assert.match(pubHtml, new RegExp(`id="${id}"`), `Lipsește #${id}`);
  }

  for (const rel of ["../public/app.js", "../www/app.js"]) {
    const src = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    for (const key of ["church_hurt", "hell_fear", "prayer_mute", "confusing_verse"]) {
      assert.match(src, new RegExp(`\\b${key}\\b`), `${rel} trebuie să suporte topic=${key}`);
    }
  }
});

test("www/offers.html: pagină Android & iOS + oferte 5/20/200 aliniate și linkuită din www/index.html", async () => {
  const fs = await import("node:fs");
  const offers = fs.readFileSync(new URL("../www/offers.html", import.meta.url), "utf8");
  const idx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  assert.match(idx, /offers\.html/);
  assert.doesNotMatch(idx, /1\/săpt · 5\/lună · 50\/an/);
  for (const id of ["ios", "android", "plans", "compare", "faq"]) {
    assert.match(offers, new RegExp(`id="${id}"`), `Lipsește #${id} în www/offers.html`);
  }
  assert.match(offers, /5 lei/);
  assert.match(offers, /20 lei/);
  assert.match(offers, /200 lei/);
  assert.match(offers, /\/api\/checkout/);

  const styles = fs.readFileSync(new URL("../www/styles.css", import.meta.url), "utf8");
  assert.match(styles, /\.admin-nav-hidden\s*\{/);
  assert.match(styles, /\.cycle-btn\.active\s*\{/);
  assert.match(idx, /tbc-hero-platforms/);
  assert.doesNotMatch(idx, /id="btnFounderAdminLink"/);
});

test("public/ 1-5 upgrades: offline chat fallback, journal categories/title, custom verses, live quiz, characters slot & sync", async () => {
  const fs = await import("node:fs");
  const data = await import("../public/dashboard-data.js");
  assert.ok(Array.isArray(data.CHARACTERS), "CHARACTERS slot trebuie să fie exportat ca array");

  const pubHtml = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  for (const id of ["jTitleInput", "jCatSeg", "jFilterRail"]) {
    assert.match(pubHtml, new RegExp(`id="${id}"`), `Lipsește #${id} în public/index.html`);
  }

  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  for (const sym of ["findOfflineAnswer", "customVerses", "customCharacters", "renderCharactersTab", "quizLiveScore"]) {
    assert.match(pubApp, new RegExp(`\\b${sym}\\b`), `Lipsește ${sym} în public/app.js`);
  }

  // Cloud Sync păstrează titlul/categoria jurnalului și sincronizează versetele și personajele proprii
  const t1 = await newDevice();
  stripeMock({ clientRef: common.parseToken(t1) });
  await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }));

  const r1 = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: t1,
    body: {
      journal: [{ id: 101, ts: 1000, title: "Rugăciune de seară", cat: "prayer", text: "Pace." }],
      customVerses: [{ id: 201, ts: 1000, ref: "Psalmul 23:1", text: "Domnul este păstorul meu.", note: "Favorit" }],
      customCharacters: [{ id: 301, ts: 1000, name: "Rut", role: "Loialitate", summary: "Notiță personală", ref: "Rut 1:16" }],
    },
  }))).json();
  assert.equal(r1.data.journal[0].cat, "prayer");
  assert.equal(r1.data.journal[0].title, "Rugăciune de seară");
  assert.equal(r1.data.customVerses.length, 1);
  assert.equal(r1.data.customCharacters.length, 1);
});

test("www/ 1-5 upgrades: offline chat fallback, journal categories/title, custom verses, live quiz, characters slot & backup", async () => {
  const fs = await import("node:fs");
  const idx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  for (const id of [
    "subtabCharacters",
    "exp-characters",
    "btnToggleVerseForm",
    "customVerseForm",
    "verseFilterRail",
    "triviaControls",
    "customCharForm",
    "journalTitleInput",
    "journalCatSeg",
    "journalFilterRail",
    "btnBackupExport",
    "btnBackupImport",
  ]) {
    assert.match(idx, new RegExp(`id="${id}"`), `Lipsește #${id} în www/index.html`);
  }

  const app = fs.readFileSync(new URL("../www/app.js", import.meta.url), "utf8");
  for (const sym of ["nybc_custom_verses", "nybc_custom_characters", "renderCharacters", "resetTriviaRound", "offlineFallbackVerse"]) {
    assert.match(app, new RegExp(`\\b${sym}\\b`), `Lipsește ${sym} în www/app.js`);
  }

  const content = fs.readFileSync(new URL("../www/content.js", import.meta.url), "utf8");
  assert.match(content, /window\.NYBC_CHARACTERS\s*=/);
});

test("SEO: www/index.html are hreflang & Search/Cmd+K; public/index.html (PWA) are noindex,follow fără canonical/hreflang duplicat", async () => {
  const fs = await import("node:fs");
  const wwwIdx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  const pubIdx = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(wwwIdx, /hreflang="ro"/);
  assert.match(wwwIdx, /hreflang="en"/);
  assert.match(wwwIdx, /hreflang="de"/);
  assert.match(wwwIdx, /hreflang="x-default"/);
  assert.match(wwwIdx, /og:locale:alternate/);

  // PWA shell (public/index.html) must be noindex,follow and must NOT declare fake ?lang= hreflang or GitHub Pages canonical
  assert.match(pubIdx, /<meta\s+name="robots"\s+content="noindex,\s*follow"/i);
  assert.doesNotMatch(pubIdx, /rel="canonical"/i);
  assert.doesNotMatch(pubIdx, /hreflang=/i);

  for (const id of ["tbcCmdBtn", "tbcCmdOverlay", "tbcStickyBar", "tbcResourcesDrop"]) {
    assert.match(wwwIdx, new RegExp(`id="${id}"`), `Lipsește #${id} în www/index.html`);
  }
  assert.match(wwwIdx, /href="tel:0800801200"/);
  assert.match(wwwIdx, /href="tel:988"/);

  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  for (const k of ["purpose", "grief", "forgiveness"]) {
    assert.match(pubApp, new RegExp(`\\b${k}:`), `public/app.js trebuie să mapeze topic=${k}`);
  }
});

test("Chat dynamic polish: fresh-only animations, typing-dots & is-ready composer across www/ and public/", async () => {
  const fs = await import("node:fs");
  const wwwApp = fs.readFileSync(new URL("../www/app.js", import.meta.url), "utf8");
  const wwwCss = fs.readFileSync(new URL("../www/styles.css", import.meta.url), "utf8");
  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  const pubCss = fs.readFileSync(new URL("../public/styles.css", import.meta.url), "utf8");

  assert.match(wwwApp, /\bseenChatIds\b/);
  assert.match(wwwApp, /typing-dots/);
  assert.match(wwwApp, /is-ready/);
  assert.match(wwwCss, /@keyframes nybc-rise/);
  assert.match(wwwCss, /\.typing-dots\b/);

  assert.match(pubApp, /\brenderTypingBubble\b/);
  assert.match(pubApp, /\bsyncSendReady\b/);
  assert.match(pubCss, /@keyframes nybc-rise/);
  assert.match(pubCss, /\.typing-dots\b/);
});

test("www/ landing, editorial & SW syntax + sitemap integrity", async () => {
  const fs = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  for (const rel of [
    "../www/landing.js",
    "../www/landing-i18n.js",
    "../www/editorial-data.js",
    "../www/editorial-render.js",
    "../www/app.js",
    "../www/bible.js",
    "../www/visuals.js",
    "../www/content.js",
    "../www/sw.js",
    "../public/visuals.js",
  ]) {
    const abs = fileURLToPath(new URL(rel, import.meta.url));
    assert.doesNotThrow(
      () => execFileSync(process.execPath, ["--check", abs], { stdio: "pipe" }),
      `Syntax error în ${rel}`,
    );
  }
  const wwwBible = fs.readFileSync(new URL("../www/bible.js", import.meta.url), "utf8");
  assert.match(wwwBible, /gen-1-1-ro\.mp4/);
  assert.match(wwwBible, /john-1-1-cosmos\.svg/);
  const pagesWf = fs.readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(pagesWf, /cp -r public\/media www\/media/);
  const sitemap = fs.readFileSync(new URL("../www/sitemap.xml", import.meta.url), "utf8");
  assert.match(sitemap, /\/not-your-bible-chat\/offers\.html<\/loc>/);
  assert.match(sitemap, /\/not-your-bible-chat\/blog\/<\/loc>/);
  assert.match(sitemap, /\/not-your-bible-chat\/articles\/<\/loc>/);
  assert.match(sitemap, /\/not-your-bible-chat\/podcast\/<\/loc>/);

  // Zero external Unsplash image requests in visuals.js (all localized as .webp)
  const wwwVis = fs.readFileSync(new URL("../www/visuals.js", import.meta.url), "utf8");
  const pubVis = fs.readFileSync(new URL("../public/visuals.js", import.meta.url), "utf8");
  assert.doesNotMatch(wwwVis, /images\.unsplash\.com/);
  assert.doesNotMatch(pubVis, /images\.unsplash\.com/);
});

test("criză precisă: întrebări teologice, terți & expresii nu sunt blocate; formulările reale de criză sunt detectate", () => {
  // False positives care TREBUIE să treacă normal la AI (nu criză)
  for (const safeQ of [
    "Is suicide a sin?",
    "What does the Bible say about suicide?",
    "Why did Judas commit suicide?",
    "Ce spune Biblia despre Saul și sinuciderea lui?",
    "My friend is suicidal, how can I help?",
    "I can't go on vacation this year",
    "Nu mai pot continua cu această traducere",
    "Ce spune Biblia despre sinucidere?",
    "Este sinuciderea un păcat?",
    "Mă omor de râs cu gluma asta",
    "Ist Suizid eine Sünde?",
    "Was sagt die Bibel über Selbstmord?",
    "Just killing time before church",
  ]) {
    assert.equal(isCrisis(safeQ), false, `Fals-pozitiv nedorit pe: ${safeQ}`);
  }
  // Formulări reale de criză care TREBUIE prinse
  for (const urgent of [
    "I don't want to live anymore",
    "I don't want to be here anymore",
    "I can't go on",
    "I can't go on anymore.",
    "I want to disappear",
    "I wish I'd never been born",
    "Nu mai vreau să fiu aici",
    "Nu mai pot continua",
    "Vreau să dispar",
    "Vreau să termin cu viața",
    "Ich will nicht mehr da sein",
    "Ich kann nicht mehr weiterleben",
    "Ich will nicht mehr hier sein",
    "I'm thinking about suicide",
    "suicide",
  ]) {
    assert.equal(isCrisis(urgent), true, `Fals-negativ critic pe: ${urgent}`);
  }
});

test("Netlify security: webhook event order, restore expiry + max 5 devices, parallel quota lock", async () => {
  // 1. Out-of-order webhook event cannot reactivate a canceled subscription
  const t1 = await newDevice();
  stripeMock({ clientRef: common.parseToken(t1) });
  const { restoreCode } = await (await claim(req("/api/claim", { token: t1, body: { session_id: "cs_test_1" } }))).json();

  const tNow = Math.floor(Date.now() / 1000);
  await webhook(signedWebhook({
    type: "customer.subscription.deleted",
    created: tNow + 100,
    data: { object: { id: "sub_1", customer: "cus_1", status: "canceled", current_period_end: tNow - 5 * 86400 } },
  }));
  // Stale delayed checkout.session.completed (older timestamp) must NOT reactivate,
  // BUT must still save email -> customer mapping so magic-link login works!
  await webhook(signedWebhook({
    type: "checkout.session.completed",
    created: tNow + 10,
    data: { object: { customer: "cus_1", payment_status: "paid", customer_details: { email: "delayed@example.com" }, subscription: { id: "sub_1", status: "active", current_period_end: tNow + 30 * 86400 } } },
  }));
  const stAfter = await (await status(req("/api/status", { method: "GET", token: t1 }))).json();
  assert.equal(stAfter.plan, "free");
  const delayedMap = await common.store("emails").get(common.hashEmail("delayed@example.com"));
  assert.equal(delayedMap?.customerId, "cus_1");

  // 2. Restore code max 5 active devices, stale (>30d) device eviction & expiry tied to sub
  for (let i = 0; i < 4; i++) {
    const td = await newDevice();
    const res = await restore(req("/api/restore", { token: td, body: { code: restoreCode } }));
    assert.equal(res.status, 200);
  }
  const t6 = await newDevice();
  const r6 = await restore(req("/api/restore", { token: t6, body: { code: restoreCode } }));
  assert.equal(r6.status, 403);

  // If an old device slot is >30d stale, it gets evicted automatically so user is not locked out
  const cusRec = await common.store("customers").get("cus_1");
  cusRec.boundDevices[0].lastSeen = Date.now() - 35 * 86400e3;
  await common.store("customers").setJSON("cus_1", cusRec);
  const r6Evict = await restore(req("/api/restore", { token: t6, body: { code: restoreCode } }));
  assert.equal(r6Evict.status, 200);

  // Expired code on canceled sub -> 410; on active annual sub -> auto-extended (200)
  const oldCode = await common.store("codes").get(restoreCode);
  await common.store("codes").setJSON(restoreCode, { ...oldCode, expiresAt: Date.now() - 1000 });
  const rExp = await restore(req("/api/restore", { token: t6, body: { code: restoreCode } }));
  assert.equal(rExp.status, 410);

  // Reactivate via newer invoice.paid -> renews restoreCode expiry automatically!
  await webhook(signedWebhook({
    type: "invoice.paid",
    created: tNow + 200,
    data: { object: { customer: "cus_1", lines: { data: [{ period: { end: tNow + 365 * 86400 } }] } } },
  }));
  const renewedCode = await common.store("codes").get(restoreCode);
  assert.ok(renewedCode.expiresAt > Date.now() + 360 * 86400e3, "Codul anual trebuie reînnoit prin invoice.paid");
  const rAfterRenew = await restore(req("/api/restore", { token: t6, body: { code: restoreCode } }));
  assert.equal(rAfterRenew.status, 200);

  // 3. Parallel chat quota lock prevents race bypass (FREE_DAILY=2 in test env)
  const tp = await newDevice();
  mockAnthropic(["ok"]);
  const [p1, p2, p3] = await Promise.all([
    chat(req("/api/chat", { token: tp, body: { messages: [{ role: "user", content: "q1" }] } })),
    chat(req("/api/chat", { token: tp, body: { messages: [{ role: "user", content: "q2" }] } })),
    chat(req("/api/chat", { token: tp, body: { messages: [{ role: "user", content: "q3" }] } })),
  ]);
  const codes = [p1.status, p2.status, p3.status].sort();
  assert.deepEqual(codes, [200, 200, 429]);
});

test("CORS preflight și headere pe funcțiile Netlify pentru Capacitor & GitHub Pages", async () => {
  // Allowed origin: Capacitor native shell
  const optCap = await status(new Request("https://not-your-bible-chat.netlify.app/api/status", {
    method: "OPTIONS",
    headers: { origin: "capacitor://localhost" },
  }));
  assert.equal(optCap.status, 204);
  assert.equal(optCap.headers.get("access-control-allow-origin"), "capacitor://localhost");
  assert.match(optCap.headers.get("access-control-allow-headers") || "", /x-nybc-token/i);
  assert.match(optCap.headers.get("access-control-expose-headers") || "", /x-nybc-remaining/i);

  // Allowed origin: GitHub Pages
  const getGh = await status(new Request("https://not-your-bible-chat.netlify.app/api/status", {
    method: "GET",
    headers: { origin: "https://draghiciu75-svg.github.io" },
  }));
  assert.equal(getGh.status, 200);
  assert.equal(getGh.headers.get("access-control-allow-origin"), "https://draghiciu75-svg.github.io");

  // Untrusted origin must NOT receive Access-Control-Allow-Origin
  const getEvil = await status(new Request("https://not-your-bible-chat.netlify.app/api/status", {
    method: "GET",
    headers: { origin: "https://evil.example" },
  }));
  assert.equal(getEvil.status, 200);
  assert.equal(getEvil.headers.get("access-control-allow-origin"), null);
});

test("mobile/js/app.js: migrat pe backend-ul Netlify cu token semnat, fără bypass client codeHashes", async () => {
  const fs = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const mobAbs = fileURLToPath(new URL("../mobile/js/app.js", import.meta.url));
  assert.doesNotThrow(
    () => execFileSync(process.execPath, ["--check", mobAbs], { stdio: "pipe" }),
    "Syntax error în mobile/js/app.js",
  );
  const src = fs.readFileSync(mobAbs, "utf8");
  assert.match(src, /https:\/\/not-your-bible-chat\.netlify\.app/);
  assert.doesNotMatch(src, /not-your-bible-chat\.vercel\.app/);
  assert.match(src, /x-nybc-token/);
  assert.match(src, /\/api\/status/);
  assert.match(src, /\/api\/chat/);
  assert.match(src, /\/api\/restore/);
  assert.match(src, /\/api\/checkout/);
  assert.match(src, /\/api\/claim/);
  assert.doesNotMatch(src, /codeHashes/);
  assert.doesNotMatch(src, /\/api\/subscribe/);
  assert.match(src, /THIRD_PERSON_SUBJECT/);
  assert.match(src, /\/api\/sync/);
  assert.match(src, /\/api\/metrics/);
});

test("metrics: contorizare anonimă agregată (POST public allowlist, GET protejat prin ADMIN_SECRET)", async () => {
  const { default: metrics } = await import("../netlify/functions/metrics.mjs");
  process.env.ADMIN_SECRET = "admin-secret-xyz";
  try {
    // Unknown event rejected
    const bad = await metrics(req("/api/metrics", { body: { event: "arbitrary_evil", client: "www" } }));
    assert.equal(bad.status, 400);

    // Valid events recorded anonymously
    assert.equal((await metrics(req("/api/metrics", { body: { event: "paywall_view", client: "mobile" } }))).status, 200);
    assert.equal((await metrics(req("/api/metrics", { body: { event: "checkout_start", client: "mobile" } }))).status, 200);
    assert.equal((await metrics(req("/api/metrics", { body: { event: "premium_activated", client: "www" } }))).status, 200);

    // GET without admin secret rejected
    const unauth = await metrics(new Request("https://test.local/api/metrics", { method: "GET" }));
    assert.equal(unauth.status, 401);

    // GET with valid admin secret returns aggregate totals
    const ok = await metrics(new Request("https://test.local/api/metrics?days=1", {
      method: "GET",
      headers: { "x-admin-token": "admin-secret-xyz" },
    }));
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.totals.paywall_view, 1);
    assert.equal(body.totals.checkout_start, 1);
    assert.equal(body.totals.premium_activated, 1);
    assert.equal(body.totals["mobile:paywall_view"], 1);
  } finally {
    delete process.env.ADMIN_SECRET;
  }
});

test("SEO întrebări biblice (36 pagini RO/EN/DE): hreflang, FAQPage JSON-LD, CSP & descriere curată", async () => {
  const fs = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  let checked = 0;
  for (const l of ["ro", "en", "de"]) {
    for (let i = 1; i <= 12; i++) {
      const f = `q${String(i).padStart(2, "0")}.html`;
      const html = fs.readFileSync(fileURLToPath(new URL(`../www/questions/${l}/${f}`, import.meta.url)), "utf8");
      assert.match(html, /Content-Security-Policy/, `Lipsește CSP în ${l}/${f}`);
      assert.match(html, /hreflang="ro"/, `Lipsește hreflang ro în ${l}/${f}`);
      assert.match(html, /hreflang="en"/, `Lipsește hreflang en în ${l}/${f}`);
      assert.match(html, /hreflang="de"/, `Lipsește hreflang de în ${l}/${f}`);
      assert.match(html, /"@type":"FAQPage"/, `Lipsește FAQPage JSON-LD în ${l}/${f}`);
      checked++;
    }
  }
  assert.equal(checked, 36);
});

test("Stage 2 Redesign & Single Source of Truth: shared brand-tokens, single-row navbar, self-hosted fonts & mobile portal", async () => {
  const fs = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");

  // 1. Single-source-of-truth surface sync check passes with 0 drift
  const syncScript = fileURLToPath(new URL("../scripts/sync-surfaces.mjs", import.meta.url));
  assert.doesNotThrow(() => execFileSync(process.execPath, [syncScript, "--check"], { stdio: "pipe" }));

  // 2. All 3 surfaces load brand-tokens.css; www/index.html has single-row navbar & 0 Google Fonts
  const pubIdx = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  const wwwIdx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  const mobIdx = fs.readFileSync(new URL("../mobile/index.html", import.meta.url), "utf8");
  assert.match(pubIdx, /brand-tokens\.css/);
  assert.match(wwwIdx, /brand-tokens\.css/);
  assert.match(mobIdx, /brand-tokens\.css/);
  assert.doesNotMatch(wwwIdx, /tbc-nav-subrow/);
  assert.doesNotMatch(wwwIdx, /fonts\.googleapis\.com/);

  // 3. Mobile Profile wires Stripe Billing Portal (/api/portal) & manual sync
  const mobApp = fs.readFileSync(new URL("../mobile/js/app.js", import.meta.url), "utf8");
  assert.match(mobApp, /\/api\/portal/);
  assert.match(mobApp, /syncNow/);

  // 4. ARCHITECTURE.md documents single-source-of-truth ownership
  assert.ok(fs.existsSync(fileURLToPath(new URL("../ARCHITECTURE.md", import.meta.url))));
});

test("Cloud Sync 2-device merge: istoricul non-gol de pe 2 dispozitive se îmbină cronologic fără pierderi sau duplicate", async () => {
  const { default: syncFn } = await import("../netlify/functions/sync.mjs");
  const devA = await newDevice();
  const devB = await newDevice();

  // Bind both devices to the same Premium customer (cus_1)
  stripeMock({ clientRef: common.parseToken(devA) });
  const claimRes = await (await claim(req("/api/claim", { token: devA, body: { session_id: "cs_test_1" } }))).json();
  const resB = await restore(req("/api/restore", { token: devB, body: { code: claimRes.restoreCode } }));
  assert.equal(resB.status, 200);

  // Device A pushes 2 messages (t=1000, t=2000)
  const pushA = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: devA,
    body: {
      history: [
        { id: "m_a1", role: "user", content: "Întrebare de pe telefon", ts: 1000 },
        { id: "m_a2", role: "assistant", content: "Răspuns telefon", ts: 2000 },
      ],
    },
  }))).json();
  assert.equal(pushA.data.history.length, 2);

  // Device B has its own local conversation (t=1500, t=2500) + duplicate of m_a1 and pushes
  const pushB = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: devB,
    body: {
      history: [
        { id: "m_a1", role: "user", content: "Întrebare de pe telefon", ts: 1000 },
        { id: "m_b1", role: "user", content: "Întrebare de pe laptop", ts: 1500 },
        { id: "m_b2", role: "assistant", content: "Răspuns laptop", ts: 2500 },
      ],
    },
  }))).json();

  // Must contain all 4 distinct messages in strict chronological order, zero loss, zero duplicates
  assert.equal(pushB.data.history.length, 4);
  assert.deepEqual(pushB.data.history.map((m) => m.id), ["m_a1", "m_b1", "m_a2", "m_b2"]);

  // Device A pulls and receives all 4 merged messages
  const pullA = await (await syncFn(req("/api/sync", { method: "GET", token: devA }))).json();
  assert.equal(pullA.data.history.length, 4);
  assert.deepEqual(pullA.data.history.map((m) => m.id), ["m_a1", "m_b1", "m_a2", "m_b2"]);
});

test("Consolidation: SW cache versionat offline, tokeni --nybc-* unici, cache-busting landing.js & sync onest", async () => {
  const fs = await import("node:fs");

  // 1. All 3 Service Workers allow ?v=... static assets + ignoreSearch offline match, while rejecting /api/ and auth queries
  for (const rel of ["../public/sw.js", "../www/sw.js", "../mobile/sw.js"]) {
    const sw = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.match(sw, /isCacheableStatic/, `${rel} trebuie să folosească isCacheableStatic`);
    assert.match(sw, /\\\?v=\[A-Za-z0-9\._-\]\+/, `${rel} trebuie să permită doar query static ?v=...`);
    assert.match(sw, /ignoreSearch:\s*true/, `${rel} trebuie să folosească ignoreSearch: true la fallback offline`);
    assert.match(sw, /\/api\//, `${rel} trebuie să excludă /api/`);
  }

  // 2. All 4 stylesheets consume var(--nybc-*) from brand-tokens.css; public & mobile have zero duplicate @font-face
  for (const rel of ["../www/landing.css", "../www/styles.css", "../public/styles.css", "../mobile/css/app.css"]) {
    const css = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.match(css, /var\(--nybc-bg/, `${rel} trebuie să consume var(--nybc-bg)`);
    assert.match(css, /var\(--nybc-ink/, `${rel} trebuie să consume var(--nybc-ink)`);
    assert.match(css, /var\(--nybc-serif/, `${rel} trebuie să consume var(--nybc-serif)`);
  }
  assert.doesNotMatch(fs.readFileSync(new URL("../public/styles.css", import.meta.url), "utf8"), /@font-face/);
  assert.doesNotMatch(fs.readFileSync(new URL("../mobile/css/app.css", import.meta.url), "utf8"), /@font-face/);

  // 3. www/index.html uses updated cache-busting for landing.js & app.js + Resources dropdown + 1180px breakpoint
  const wwwIdx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  assert.match(wwwIdx, /landing\.js\?v=2026\d{4}-[a-z]\d+/);
  assert.match(wwwIdx, /app\.js\?v=2026\d{4}-[a-z]\d+/);
  assert.match(wwwIdx, /id="tbcResourcesDrop"/);
  const landCss = fs.readFileSync(new URL("../www/landing.css", import.meta.url), "utf8");
  assert.match(landCss, /@media\s*\(max-width:\s*1180px\)/);
  assert.match(landCss, /\.tbc-hero-grid\s*\{[^}]*align-items:\s*start/s);

  // 4. Mobile & Public clients merge chat by id+ts and report honest sync status (never blind "✓ Sync")
  const mobApp = fs.readFileSync(new URL("../mobile/js/app.js", import.meta.url), "utf8");
  assert.match(mobApp, /\bmergeMobileChat\b/);
  assert.match(mobApp, /\bsyncMsgCopy\b/);
  assert.doesNotMatch(mobApp, /await pullCloudSync\(\);\s*toast\("✓ Sync"\)/);

  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(pubApp, /\bmergeChatHistories\b/);
  assert.match(pubApp, /\bsyncStatusState\b/);
  assert.match(pubApp, /\bopenVerseReference\b/);
});

test("Cloud Sync edge cases: mesaje identice (<2s cu ID diferit), istoric legacy repetat, sync simultan, restore pierdere dispozitiv, clear & DELETE GDPR", async () => {
  const { default: syncFn } = await import("../netlify/functions/sync.mjs");
  const devA = await newDevice();
  const devB = await newDevice();
  const devC = await newDevice(); // dispozitiv nou după pierderea telefonului

  // 0. Free user cannot DELETE /api/sync
  const freeDel = await syncFn(req("/api/sync", { method: "DELETE", token: devA }));
  assert.equal(freeDel.status, 403);

  // Bind devA & devB to cus_1
  stripeMock({ clientRef: common.parseToken(devA) });
  const { restoreCode } = await (await claim(req("/api/claim", { token: devA, body: { session_id: "cs_test_1" } }))).json();
  assert.equal((await restore(req("/api/restore", { token: devB, body: { code: restoreCode } }))).status, 200);

  // 1. Two intentionally identical messages sent within 2 seconds with DISTINCT client IDs MUST BOTH be preserved
  const baseTs = Date.now() - 10_000;
  const rIdent = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: devA,
    body: {
      history: [
        { id: "m_user_1", role: "user", content: "Amin", ts: baseTs },
        { id: "m_user_2", role: "user", content: "Amin", ts: baseTs + 500 },
      ],
    },
  }))).json();
  assert.equal(rIdent.data.history.length, 2, "Două mesaje identice intenționate (<2s) cu ID-uri distincte trebuie păstrate ambele");

  // 2. Legacy messages without id or ts synced repeatedly MUST NOT create duplicates
  const legacyPayload = {
    history: [
      { role: "user", content: "Mesaj vechi fără ID" },
      { role: "assistant", content: "Răspuns vechi fără ID" },
    ],
  };
  await syncFn(req("/api/sync", { method: "POST", token: devA, body: legacyPayload }));
  await syncFn(req("/api/sync", { method: "POST", token: devB, body: legacyPayload }));
  const rLeg = await (await syncFn(req("/api/sync", { method: "POST", token: devA, body: legacyPayload }))).json();
  const legCount = rLeg.data.history.filter((m) => m.content === "Mesaj vechi fără ID").length;
  assert.equal(legCount, 1, "Sincronizarea repetată a istoricului legacy fără ID nu trebuie să creeze duplicate");

  // 3. Simultaneous 2-device sync + restore on new device (devC after lost device)
  const [simA, simB] = await Promise.all([
    syncFn(req("/api/sync", { method: "POST", token: devA, body: { history: [{ id: "m_sim_a", role: "user", content: "Din A", ts: baseTs + 2000 }] } })),
    syncFn(req("/api/sync", { method: "POST", token: devB, body: { history: [{ id: "m_sim_b", role: "user", content: "Din B", ts: baseTs + 2100 }] } })),
  ]);
  assert.equal(simA.status, 200);
  assert.equal(simB.status, 200);

  // Restore on brand-new devC (simulating lost device recovery)
  assert.equal((await restore(req("/api/restore", { token: devC, body: { code: restoreCode } }))).status, 200);
  const pullC = await (await syncFn(req("/api/sync", { method: "GET", token: devC }))).json();
  const contentsC = pullC.data.history.map((m) => m.content);
  assert.ok(contentsC.includes("Amin"));
  assert.ok(contentsC.includes("Din A") || contentsC.includes("Din B"));

  // 4. Deliberate conversation clear (clearedAt tombstone) prevents old messages from resurrecting
  const clearTs = baseTs + 5000;
  await syncFn(req("/api/sync", { method: "POST", token: devA, body: { history: [], clearedAt: clearTs, replace: true } }));
  // Old device B pushes stale message (ts < clearTs) plus a brand-new message (ts > clearTs)
  const afterClear = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: devB,
    body: {
      history: [
        { id: "m_stale", role: "user", content: "Vechi de șters", ts: baseTs + 1000 },
        { id: "m_fresh", role: "user", content: "Conversație nouă după ștergere", ts: clearTs + 1000 },
      ],
    },
  }))).json();
  assert.deepEqual(afterClear.data.history.map((m) => m.id), ["m_fresh"]);

  // 5. GDPR self-service DELETE /api/sync permanently erases cloud copy
  const delRes = await syncFn(req("/api/sync", { method: "DELETE", token: devC }));
  assert.equal(delRes.status, 200);
  const afterDel = await (await syncFn(req("/api/sync", { method: "GET", token: devC }))).json();
  assert.equal(afterDel.data, null, "DELETE /api/sync trebuie să șteargă definitiv datele din cloud");
});

test("Confidențialitate unificată & securitate: zero Vercel/Gemini în privacy.html, distincție Free/Premium, DELETE cloud & zero logging conținut", async () => {
  const fs = await import("node:fs");

  // 1. All 3 privacy policies match real architecture (Anthropic + Netlify Blobs + Stripe + Resend + DELETE /api/sync)
  for (const rel of ["../public/privacy.html", "../www/privacy.html", "../mobile/privacy.html"]) {
    const html = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.doesNotMatch(html, /vercel\.app/i, `${rel} nu mai trebuie să menționeze Vercel`);
    assert.doesNotMatch(html, /Google Gemini/i, `${rel} nu mai trebuie să menționeze Google Gemini`);
    assert.match(html, /Anthropic/, `${rel} trebuie să declare Anthropic`);
    assert.match(html, /Netlify Blobs/, `${rel} trebuie să declare Netlify Blobs`);
    assert.match(html, /Stripe/, `${rel} trebuie să declare Stripe`);
    assert.match(html, /Resend/, `${rel} trebuie să declare Resend`);
    assert.match(html, /DELETE \/api\/sync/, `${rel} trebuie să documenteze ștergerea cloud DELETE /api/sync`);
  }

  // 2. PWA Journal & Profile: honest Free vs Premium Cloud Sync UI + Delete Cloud Data + keyboard a11y nav attributes
  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  assert.match(pubApp, /jEyebrowPro/);
  assert.match(pubApp, /jSubPro/);
  assert.match(pubApp, /deleteCloudData/);
  assert.match(pubApp, /b\.dataset\.nav = key/);
  assert.match(pubApp, /aria-controls/);
  assert.doesNotMatch(pubApp, /Never uploaded to a server\./);
  assert.doesNotMatch(pubApp, /Nu se încarcă pe server\./);

  // 3. Server functions must never console.log user chat messages or journal entries
  for (const rel of ["../netlify/functions/sync.mjs", "../netlify/functions/chat.mjs", "../netlify/functions/metrics.mjs"]) {
    const src = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.doesNotMatch(src, /console\.log\s*\(/, `${rel} nu trebuie să folosească console.log pe date ale utilizatorilor`);
  }

  // 4. Single Source of Truth GDPR privacy policy: shared/privacy.html is byte-for-byte identical across all 3 surfaces & complete in RO/EN/DE
  const canonicalPriv = fs.readFileSync(new URL("../shared/privacy.html", import.meta.url), "utf8");
  for (const rel of ["../public/privacy.html", "../www/privacy.html", "../mobile/privacy.html"]) {
    assert.equal(fs.readFileSync(new URL(rel, import.meta.url), "utf8"), canonicalPriv, `${rel} trebuie sincronizat identic din shared/privacy.html`);
  }
  const roSec = canonicalPriv.split('id="ro"')[1].split('id="en"')[0];
  const enSec = canonicalPriv.split('id="en"')[1].split('id="de"')[0];
  const deSec = canonicalPriv.split('id="de"')[1];
  for (const [label, sec] of [["RO", roSec], ["EN", enSec], ["DE", deSec]]) {
    assert.match(sec, /30/, `${label} trebuie să documenteze retenția de 30 de zile`);
    assert.match(sec, /DELETE \/api\/sync/, `${label} trebuie să documenteze ștergerea DELETE /api/sync`);
    assert.match(sec, /Anthropic/, `${label} trebuie să menționeze Anthropic`);
    assert.match(sec, /Netlify Blobs/, `${label} trebuie să menționeze Netlify Blobs`);
    assert.match(sec, /Stripe/, `${label} trebuie să menționeze Stripe`);
    assert.match(sec, /Resend/, `${label} trebuie să menționeze Resend`);
  }

  // 5. Single Source of Truth Terms of Use: shared/terms.html is byte-for-byte identical across all 3 surfaces & complete in RO/EN/DE
  const canonicalTerms = fs.readFileSync(new URL("../shared/terms.html", import.meta.url), "utf8");
  for (const rel of ["../public/terms.html", "../www/terms.html", "../mobile/terms.html"]) {
    const tHtml = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
    assert.equal(tHtml, canonicalTerms, `${rel} trebuie sincronizat identic din shared/terms.html`);
    assert.doesNotMatch(tHtml, /Google Gemini|vercel\.app/i, `${rel} nu mai trebuie să menționeze Gemini/Vercel`);
  }
  const tRo = canonicalTerms.split('id="ro"')[1].split('id="en"')[0];
  const tEn = canonicalTerms.split('id="en"')[1].split('id="de"')[0];
  const tDe = canonicalTerms.split('id="de"')[1];
  for (const [label, sec] of [["RO", tRo], ["EN", tEn], ["DE", tDe]]) {
    assert.match(sec, /Anthropic/, `Terms ${label} trebuie să menționeze Anthropic`);
    assert.match(sec, /Stripe/, `Terms ${label} trebuie să menționeze Stripe`);
    assert.match(sec, /30/, `Terms ${label} trebuie să menționeze retenția 30 zile`);
    assert.match(sec, /DELETE \/api\/sync/, `Terms ${label} trebuie să menționeze DELETE /api/sync`);
  }

  // 6. Anti-CLS font preloads (Plus Jakarta Sans + Fraunces), metric-matched fallbacks & fixed demo chat height
  const wwwIdx = fs.readFileSync(new URL("../www/index.html", import.meta.url), "utf8");
  assert.match(wwwIdx, /rel="preload"[^>]*plus-jakarta-sans-latin-wght-normal\.woff2/);
  assert.match(wwwIdx, /rel="preload"[^>]*fraunces-latin-wght-normal\.woff2/);
  const tokens = fs.readFileSync(new URL("../shared/brand-tokens.css", import.meta.url), "utf8");
  assert.match(tokens, /Fraunces Fallback/);
  assert.match(tokens, /Plus Jakarta Fallback/);
  const landCss = fs.readFileSync(new URL("../www/landing.css", import.meta.url), "utf8");
  assert.match(landCss, /\.tbc-device-chat\s*\{[^}]*height:\s*292px/s);
});

test("Cloud Sync: conflict notițe (updatedAt), ștergere în timpul unui sync (409), retenție 30d + GDPR DELETE după expirare Premium & cloudSyncPaused", async () => {
  const { default: syncFn } = await import("../netlify/functions/sync.mjs");
  const fs = await import("node:fs");
  const devA = await newDevice();
  const devB = await newDevice();

  stripeMock({ clientRef: common.parseToken(devA) });
  const { restoreCode } = await (await claim(req("/api/claim", { token: devA, body: { session_id: "cs_test_1" } }))).json();
  assert.equal((await restore(req("/api/restore", { token: devB, body: { code: restoreCode } }))).status, 200);

  // 1. Two devices edit the SAME journal note (id="n_shared") -> higher updatedAt wins deterministically
  await syncFn(req("/api/sync", {
    method: "POST",
    token: devA,
    body: { journal: [{ id: "n_shared", ts: 1000, updatedAt: 2500, cat: "journal", text: "Versiunea mai nouă de pe telefon" }] },
  }));
  const conflictRes = await (await syncFn(req("/api/sync", {
    method: "POST",
    token: devB,
    body: { journal: [{ id: "n_shared", ts: 1000, updatedAt: 1500, cat: "journal", text: "Versiunea mai veche de pe laptop" }] },
  }))).json();
  assert.equal(conflictRes.data.journal.length, 1);
  assert.equal(conflictRes.data.journal[0].text, "Versiunea mai nouă de pe telefon");

  // 2. Delete during an in-flight sync: stale POST started BEFORE DELETE returns 409 and does NOT resurrect data!
  const staleStartedAt = Date.now() - 500;
  assert.equal((await syncFn(req("/api/sync", { method: "DELETE", token: devA }))).status, 200);
  const inFlightPost = await syncFn(req("/api/sync", {
    method: "POST",
    token: devB,
    body: {
      clientSyncStartedAt: staleStartedAt,
      history: [{ id: "m_zombie", role: "user", content: "Nu trebuie să reînvie", ts: Date.now() }],
    },
  }));
  assert.equal(inFlightPost.status, 409, "POST început înainte de DELETE trebuie respins cu 409 deleted_in_flight");
  assert.equal((await (await syncFn(req("/api/sync", { method: "GET", token: devA }))).json()).data, null);

  // Re-upload fresh data while still active, then cancel Premium subscription
  assert.equal((await syncFn(req("/api/sync", {
    method: "POST",
    token: devA,
    body: { clientSyncStartedAt: Date.now() + 10, history: [{ id: "m_keep", role: "user", content: "Date pentru export post-anulare", ts: Date.now() }] },
  }))).status, 200);

  const tNow = Math.floor(Date.now() / 1000);
  await webhook(signedWebhook({
    type: "customer.subscription.deleted",
    created: tNow + 50,
    data: { object: { id: "sub_1", customer: "cus_1", status: "canceled", current_period_end: tNow - 3 * 86400 } },
  }));

  // 3. Former subscriber (now plan="free") MUST still see hasCloudData=true, export via GET, and erase via DELETE, while POST is blocked (403)
  const stCanceled = await (await status(req("/api/status", { method: "GET", token: devA }))).json();
  assert.equal(stCanceled.plan, "free");
  assert.equal(stCanceled.hasCloudData, true, "Fostul abonat trebuie să vadă că are încă date în cloud");
  assert.ok(stCanceled.cloudRetentionUntil > Date.now(), "Fostul abonat trebuie să aibă fereastră de retenție 30 de zile");

  assert.equal((await syncFn(req("/api/sync", { method: "POST", token: devA, body: { history: [] } }))).status, 403);
  const exportAfterCancel = await (await syncFn(req("/api/sync", { method: "GET", token: devA }))).json();
  assert.equal(exportAfterCancel.data.history[0].id, "m_keep");

  // 4. After 30-day retention window expires, GET auto-purges expired cloud data
  const cusRec = await common.store("customers").get("cus_1");
  cusRec.retentionUntil = Date.now() - 1000;
  await common.store("customers").setJSON("cus_1", cusRec);
  const purgedRes = await (await syncFn(req("/api/sync", { method: "GET", token: devA }))).json();
  assert.equal(purgedRes.data, null);
  assert.equal(purgedRes.purged, true, "Datele expirate după 30 de zile trebuie șterse automat");

  // 5. Former subscriber can also explicitly call DELETE /api/sync anytime (within retention)
  await common.store("sync").setJSON("cus_1", { history: [{ id: "m_del2", role: "user", content: "Șterge-mă", ts: Date.now() }] });
  cusRec.retentionUntil = Date.now() + 10 * 86400e3;
  await common.store("customers").setJSON("cus_1", cusRec);
  assert.equal((await syncFn(req("/api/sync", { method: "DELETE", token: devA }))).status, 200);
  assert.equal((await (await syncFn(req("/api/sync", { method: "GET", token: devA }))).json()).data, null);

  // 6. Clients persist cloudSyncPaused on cloud delete & support partial backup JSON import
  const pubApp = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
  const mobApp = fs.readFileSync(new URL("../mobile/js/app.js", import.meta.url), "utf8");
  assert.match(pubApp, /cloudSyncPaused\s*=\s*true/);
  assert.match(mobApp, /S\.cloudSyncPaused\s*=\s*true/);
  assert.match(pubApp, /!Array\.isArray\(parsed\.history\)\s*&&\s*!Array\.isArray\(parsed\.journal\)/);
});
