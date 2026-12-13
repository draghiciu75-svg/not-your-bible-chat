import crypto from "node:crypto";
import { cfg, json, readJson, wrap, HttpError, requireDevice, store, today, ipHash, hashEmail } from "../../lib/common.mjs";

const SUBJECT = {
  en: "Your sign-in link for Not Your Bible Chat",
  ro: "Linkul tău de autentificare pentru Not Your Bible Chat",
  de: "Dein Anmeldelink für Not Your Bible Chat",
};
const BODY = {
  en: (url) => `Tap the link to sign in and restore your Premium access:\n\n${url}\n\nThe link works once and expires in 15 minutes. If you didn't ask for it, just ignore this email.`,
  ro: (url) => `Apasă linkul ca să te autentifici și să-ți recuperezi accesul Premium:\n\n${url}\n\nLinkul funcționează o singură dată și expiră în 15 minute. Dacă nu l-ai cerut tu, ignoră acest email.`,
  de: (url) => `Tippe auf den Link, um dich anzumelden und deinen Premium-Zugang wiederherzustellen:\n\n${url}\n\nDer Link gilt einmal und läuft in 15 Minuten ab. Falls du ihn nicht angefordert hast, ignoriere diese E-Mail.`,
};

async function bump(key, max) {
  const s = store("mlimit");
  const rec = (await s.get(key)) || { n: 0 };
  rec.n += 1;
  await s.setJSON(key, rec);
  return rec.n <= max;
}

// POST /api/login/request {email, lang} — trimite un link de autentificare (valabil o dată, 15 min).
// Răspunde mereu "ok" (nu dezvăluim dacă emailul are abonament).
export default wrap(async (req) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  requireDevice(req);
  const body = await readJson(req);
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, "bad_email");
  const lang = ["en", "ro", "de"].includes(body.lang) ? body.lang : "en";

  const eh = hashEmail(email);
  const d = today();
  if (!(await bump(`e/${eh}/${d}`, 5)) || !(await bump(`i/${ipHash(req)}/${d}`, 20))) {
    throw new HttpError(429, "too_many");
  }

  const { siteUrl } = cfg();
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!siteUrl || !key || !from) throw new HttpError(500, "email_not_configured");

  const token = crypto.randomBytes(32).toString("base64url");
  const th = crypto.createHash("sha256").update(token).digest("hex");
  await store("magic").setJSON(th, { eh, exp: Date.now() + 15 * 60e3 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from, to: [email], subject: SUBJECT[lang],
      text: BODY[lang](`${siteUrl}/?login=${token}`),
    }),
  });
  if (!res.ok) {
    console.error("Email send failed", res.status);
    throw new HttpError(502, "email_failed");
  }
  return json({ ok: true });
});

export const config = { path: "/api/login/request" };
