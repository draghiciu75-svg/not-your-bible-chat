import crypto from "node:crypto";
import {
  env, resolveSiteUrl, json, readJson, wrap, HttpError, requireDevice, store, today, ipHash, hashEmail, bumpRateLimit,
} from "../../lib/common.mjs";

const COPY = {
  en: {
    subject: "Your sign-in link — Not Your Bible Chat",
    heading: "Restore your Premium access",
    intro: "Tap the button below to sign in on this device and restore your Premium subscription. No password needed.",
    cta: "Restore Premium Access",
    expiry: "This one-time link expires in 15 minutes. If you didn't request it, you can safely ignore this email.",
    text: (url) => `Tap the link to sign in and restore your Premium access:\n\n${url}\n\nThe link works once and expires in 15 minutes. If you didn't ask for it, just ignore this email.`,
  },
  ro: {
    subject: "Linkul tău de autentificare — Not Your Bible Chat",
    heading: "Recuperează accesul Premium",
    intro: "Apasă butonul de mai jos ca să te autentifici pe acest dispozitiv și să-ți recuperezi abonamentul Premium. Nu ai nevoie de parolă.",
    cta: "Restaurează accesul Premium",
    expiry: "Acest link de unică folosință expiră în 15 minute. Dacă nu l-ai cerut tu, poți ignora liniștit acest email.",
    text: (url) => `Apasă linkul ca să te autentifici și să-ți recuperezi accesul Premium:\n\n${url}\n\nLinkul funcționează o singură dată și expiră în 15 minute. Dacă nu l-ai cerut tu, ignoră acest email.`,
  },
  de: {
    subject: "Dein Anmeldelink — Not Your Bible Chat",
    heading: "Premium-Zugang wiederherstellen",
    intro: "Tippe unten auf den Button, um dich auf diesem Gerät anzumelden und dein Premium-Abo wiederherzustellen. Kein Passwort nötig.",
    cta: "Premium wiederherstellen",
    expiry: "Dieser Einmal-Link läuft in 15 Minuten ab. Falls du ihn nicht angefordert hast, kannst du diese E-Mail einfach ignorieren.",
    text: (url) => `Tippe auf den Link, um dich anzumelden und deinen Premium-Zugang wiederherzustellen:\n\n${url}\n\nDer Link gilt einmal und läuft in 15 Minuten ab. Falls du ihn nicht angefordert hast, ignoriere diese E-Mail.`,
  },
};

function buildEmailHtml(copy, url) {
  return `<!doctype html>
<html>
<body style="margin:0;padding:32px 16px;background:#faf7f2;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1a2421;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e6dfd2;border-radius:18px;overflow:hidden;">
    <tr>
      <td style="padding:28px 28px 12px;text-align:center;">
        <div style="font-family:Georgia,serif;font-size:18px;color:#1a2421;">
          Not Your <em style="color:#b84a2d;">Bible Chat</em>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 28px 28px;">
        <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:500;font-size:22px;color:#1a2421;text-align:center;">${copy.heading}</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#2e3b36;text-align:center;">${copy.intro}</p>
        <div style="text-align:center;margin:24px 0;">
          <a href="${url}" style="display:inline-block;padding:13px 26px;background:#b84a2d;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;border-radius:999px;">${copy.cta}</a>
        </div>
        <p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#586660;text-align:center;">${copy.expiry}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// POST /api/login/request {email, lang} — sends a one-time magic sign-in link (15 min TTL).
export default wrap(async (req, context) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  requireDevice(req);
  const body = await readJson(req);
  const email = String(body.email || "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, "bad_email");
  }
  const lang = COPY[body.lang] ? body.lang : "en";

  const eh = hashEmail(email);
  const d = today();
  if (
    !(await bumpRateLimit("mlimit", `e/${eh}/${d}`, 5)) ||
    !(await bumpRateLimit("mlimit", `i/${ipHash(req, context)}/${d}`, 20))
  ) {
    throw new HttpError(429, "too_many");
  }

  // Only send emails to addresses with an existing subscription (prevents domain spam abuse).
  // Always return { ok: true } to prevent account enumeration.
  const emailRec = await store("emails").get(eh);
  if (!emailRec?.customerId) {
    return json({ ok: true });
  }

  const siteUrl = resolveSiteUrl(req);
  const key = env("RESEND_API_KEY");
  const from = env("EMAIL_FROM");
  if (!key || !from) throw new HttpError(500, "email_not_configured");

  const token = crypto.randomBytes(32).toString("base64url");
  const th = crypto.createHash("sha256").update(token).digest("hex");
  await store("magic").setJSON(th, { eh, exp: Date.now() + 15 * 60e3 });

  const link = `${siteUrl}/?login=${token}`;
  const copy = COPY[lang];

  let res;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        subject: copy.subject,
        text: copy.text(link),
        html: buildEmailHtml(copy, link),
      }),
      signal: AbortSignal.timeout(12000),
    });
  } catch (e) {
    console.error("Email network error:", e?.message || e);
    throw new HttpError(502, "email_failed");
  }

  if (!res.ok) {
    console.error("Email send failed:", res.status);
    throw new HttpError(502, "email_failed");
  }
  return json({ ok: true });
});

export const config = { path: "/api/login/request", method: ["POST", "OPTIONS"] };
