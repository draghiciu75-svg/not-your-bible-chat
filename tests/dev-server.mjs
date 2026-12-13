// Server local de test: servește /public + funcțiile /api, cu AI și Stripe simulate.
// Rulează: node tests/dev-server.mjs  (portul 8899)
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
process.env.EMAIL_FROM = "Test <t@example.test>";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes("anthropic.com")) {
    const words = "Doubt is not the opposite of faith. In John 20:24-29, Thomas asks to see before he believes, and Jesus meets him there without scolding. Many traditions read this as an invitation, not a rebuke.".split(" ");
    const enc = new TextEncoder();
    return new Response(new ReadableStream({
      async start(c) {
        for (const w of words) {
          c.enqueue(enc.encode(`data: ${JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: w + " " } })}\n\n`));
          await new Promise((r) => setTimeout(r, 25));
        }
        c.close();
      },
    }));
  }
  if (String(url).includes("resend.com")) { console.log("EMAIL:", JSON.parse(init.body).text); return new Response("{}"); }
  return realFetch(url, init);
};

const routes = {};
for (const f of ["status", "chat", "checkout", "claim", "restore", "portal", "webhook"]) {
  routes[`/api/${f}`] = (await import(`../netlify/functions/${f}.mjs`)).default;
}
routes["/api/login/request"] = (await import("../netlify/functions/login-request.mjs")).default;
routes["/api/login/verify"] = (await import("../netlify/functions/login-verify.mjs")).default;
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:8899");
  if (routes[url.pathname]) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = new Request(url, { method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const out = await routes[url.pathname](r, {});
    res.writeHead(out.status, Object.fromEntries(out.headers));
    if (out.body) for await (const c of out.body) res.write(c);
    return res.end();
  }
  let p = path.join(root, "public", url.pathname === "/" ? "index.html" : url.pathname);
  if (!p.startsWith(path.join(root, "public")) || !fs.existsSync(p)) { res.writeHead(404); return res.end("nf"); }
  res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
}).listen(8899, () => console.log("http://localhost:8899"));
