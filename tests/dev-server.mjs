// Local dev server: serves /public + /api Netlify functions with AI, Stripe, and Resend mocks.
// Run: npm run dev:mock  (http://localhost:8899)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.NYBC_MEMORY = "1";
process.env.TOKEN_SECRET = "dev-secret-dev-secret";
process.env.ANTHROPIC_API_KEY = "x";
process.env.STRIPE_SECRET_KEY = "x";
process.env.SITE_URL = "http://localhost:8899";
process.env.PRICE_YEARLY = process.env.PRICE_MONTHLY = process.env.PRICE_WEEKLY = "price_x";
process.env.FREE_DAILY = "3";
process.env.RESEND_API_KEY = "x";
process.env.EMAIL_FROM = "Not Your Bible Chat <hi@example.test>";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const realFetch = globalThis.fetch;
const mockSessions = new Map();

globalThis.fetch = async (url, init) => {
  const sUrl = String(url);
  if (sUrl.includes("anthropic.com")) {
    const words = "Doubt is not the opposite of faith. In **John 20:24-29**, Thomas asks to see before he believes, and Jesus meets him there without scolding.\n\n> \"I believe; help my unbelief.\" — Mark 9:24\n\nMany traditions read this as an invitation, not a rebuke.".split(" ");
    const enc = new TextEncoder();
    return new Response(new ReadableStream({
      async start(c) {
        for (const w of words) {
          c.enqueue(enc.encode(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: w + " " } })}\n\n`));
          await new Promise((r) => setTimeout(r, 20));
        }
        c.close();
      },
    }));
  }
  if (sUrl.includes("api.stripe.com/v1/checkout/sessions") && init?.method === "POST") {
    const params = new URLSearchParams(init.body);
    const sid = `cs_dev_${Date.now()}`;
    mockSessions.set(sid, {
      client_reference_id: params.get("client_reference_id"),
      customer: `cus_dev_${Date.now()}`,
      customer_details: { email: "dev@example.test" },
      payment_status: "paid",
      subscription: { id: `sub_dev_${Date.now()}`, status: "active", current_period_end: Math.floor(Date.now() / 1000) + 86400 * 30 },
    });
    return new Response(JSON.stringify({ url: `http://localhost:8899/?session_id=${sid}` }), { status: 200 });
  }
  if (sUrl.includes("api.stripe.com/v1/checkout/sessions/")) {
    const sid = sUrl.split("checkout/sessions/")[1].split("?")[0];
    const sess = mockSessions.get(sid);
    return new Response(JSON.stringify(sess || { error: { message: "not found" } }), { status: sess ? 200 : 404 });
  }
  if (sUrl.includes("api.stripe.com/v1/billing_portal/sessions")) {
    return new Response(JSON.stringify({ url: "http://localhost:8899/?portal=mock" }), { status: 200 });
  }
  if (sUrl.includes("resend.com")) {
    console.log("EMAIL:", JSON.parse(init.body).text);
    return new Response("{}");
  }
  return realFetch(url, init);
};

const routes = {};
for (const f of ["status", "chat", "checkout", "claim", "restore", "portal", "webhook", "sync"]) {
  routes[`/api/${f}`] = (await import(`../netlify/functions/${f}.mjs`)).default;
}
routes["/api/login/request"] = (await import("../netlify/functions/login-request.mjs")).default;
routes["/api/login/verify"] = (await import("../netlify/functions/login-verify.mjs")).default;

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:8899");
  if (routes[url.pathname]) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const out = await routes[url.pathname](r, { ip: req.socket.remoteAddress || "127.0.0.1" });
    res.writeHead(out.status, Object.fromEntries(out.headers));
    if (out.body) for await (const c of out.body) res.write(c);
    return res.end();
  }
  const safePath = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\/+/, "");
  const p = path.resolve(root, "public", safePath);
  if (!p.startsWith(path.resolve(root, "public")) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404); return res.end("nf");
  }
  res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(8899, () => console.log("http://localhost:8899"));
