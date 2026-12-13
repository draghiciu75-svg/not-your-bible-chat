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

test("login: email fără abonament → found:false; link expirat respins; email invalid respins", async () => {
  const t = await newDevice();
  const sent = mockResend();
  assert.equal((await loginReq(req("/api/login/request", { token: t, body: { email: "nu-e-email" } }))).status, 400);
  await loginReq(req("/api/login/request", { token: t, body: { email: "nimeni@example.com" } }));
  const j = await (await loginVerify(req("/api/login/verify", { token: t, body: { token: linkFrom(sent[0]) } }))).json();
  assert.deepEqual([j.found, j.premium], [false, false]);

  // expirat: forțăm timpul
  await loginReq(req("/api/login/request", { token: t, body: { email: "nimeni@example.com" } }));
  const realNow = Date.now;
  Date.now = () => realNow() + 16 * 60e3;
  try {
    const r = await loginVerify(req("/api/login/verify", { token: t, body: { token: linkFrom(sent[1]) } }));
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
