import crypto from "node:crypto";
import { isCrisis, CRISIS_REPLY } from "../lib/safety.mjs";

const GH_CLOUD_JSON = "https://draghiciu75-svg.github.io/not-your-bible-chat/cloud-content.json";
const ALLOWED_ORIGINS = [
  "https://draghiciu75-svg.github.io",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost:3000",
  "http://localhost:8888",
  "http://localhost:8899",
  "http://127.0.0.1:8080"
];

// Per-IP sliding-window rate limiter (in-memory per serverless instance; reduces curl/abuse).
const ipWindows = new Map();
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "";
  return String(fwd).split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(req) {
  const hourlyMax = Math.max(1, parseInt(process.env.CHAT_RATE_HOURLY || "40", 10) || 40);
  const dailyMax = Math.max(hourlyMax, parseInt(process.env.CHAT_RATE_DAILY || "100", 10) || 100);
  const key = crypto.createHash("sha256").update(getClientIp(req)).digest("hex").slice(0, 24);
  const now = Date.now();
  const prev = (ipWindows.get(key) || []).filter((ts) => now - ts < DAY_MS);
  const lastHour = prev.filter((ts) => now - ts < HOUR_MS);
  if (lastHour.length >= hourlyMax || prev.length >= dailyMax) {
    ipWindows.set(key, prev);
    const oldest = lastHour.length >= hourlyMax ? lastHour[0] : prev[0];
    const retryAfterSec = Math.max(60, Math.ceil(((lastHour.length >= hourlyMax ? HOUR_MS : DAY_MS) - (now - oldest)) / 1000));
    return { ok: false, retryAfterSec };
  }
  prev.push(now);
  ipWindows.set(key, prev);
  if (ipWindows.size > 2000) {
    for (const [k, list] of ipWindows) {
      if (!list.length || now - list[list.length - 1] > DAY_MS) ipWindows.delete(k);
    }
  }
  return { ok: true, remainingDay: Math.max(0, dailyMax - prev.length) };
}

export function __resetChatRateLimitsForTest() {
  ipWindows.clear();
}

// Lightweight in-memory cache (5 min TTL) so we don't fetch GitHub Pages on every chat message.
let founderCache = { doc: null, fetchedAt: 0 };
const FOUNDER_TTL_MS = 5 * 60 * 1000;

function setSecurityAndCors(req, res) {
  const origin = req.headers.origin || "";
  if (ALLOWED_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else {
    res.setHeader("Access-Control-Allow-Origin", "https://draghiciu75-svg.github.io");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

async function getFounderDoc() {
  const now = Date.now();
  if (founderCache.doc && now - founderCache.fetchedAt < FOUNDER_TTL_MS) {
    return founderCache.doc;
  }
  try {
    const r = await fetch(GH_CLOUD_JSON, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return founderCache.doc;
    const doc = await r.json();
    founderCache = { doc, fetchedAt: now };
    return doc;
  } catch {
    return founderCache.doc;
  }
}

async function loadFounderKnowledge(userMessage) {
  try {
    const doc = await getFounderDoc();
    if (!doc) return { matchedContext: "", customInstructions: "" };
    const words = normalize(userMessage)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3);

    const scored = [];
    if (Array.isArray(doc.notes)) {
      doc.notes.forEach((n) => {
        const hay = normalize([n.title, n.ref, n.keywords, n.joke, n.moral].join(" "));
        let score = 0;
        words.forEach((w) => {
          if (hay.includes(w)) score += 2;
        });
        if (score >= 2) {
          scored.push({
            score,
            snippet: `[Founder Lesson: ${n.title}${n.ref ? " · " + n.ref : ""}] ${n.joke}${n.moral ? " Takeaway: " + n.moral : ""}`
          });
        }
      });
    }
    if (Array.isArray(doc.qas)) {
      doc.qas.forEach((q) => {
        const hay = normalize([q.question, q.tag, q.answer, q.moral].join(" "));
        let score = 0;
        words.forEach((w) => {
          if (hay.includes(w)) score += 2;
        });
        if (score >= 2) {
          scored.push({
            score,
            snippet: `[Founder Q&A: ${q.question}] ${q.answer}${q.moral ? " Takeaway: " + q.moral : ""}`
          });
        }
      });
    }
    scored.sort((a, b) => b.score - a.score);
    const matchedContext = scored.slice(0, 3).map((s) => s.snippet).join("\n");
    const customInstructions =
      typeof doc?.publicConfig?.aiInstructions === "string"
        ? doc.publicConfig.aiInstructions.trim().slice(0, 2000)
        : "";
    return { matchedContext, customInstructions };
  } catch {
    return { matchedContext: "", customInstructions: "" };
  }
}

export default async function handler(req, res) {
  setSecurityAndCors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  const lang = ["ro", "en", "de"].includes(body.lang) ? body.lang : "ro";
  const tone = ["counseling", "warm", "classic", "standup"].includes(body.humor) ? body.humor : "classic";
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

  if (!message) return res.status(400).json({ error: "Message is required." });

  // Crisis safeguard: never send acute self-harm / suicide messages to the LLM (no quota consumed).
  if (isCrisis(message)) {
    res.setHeader("X-NYBC-Crisis", "1");
    return res.status(200).json({
      reply: CRISIS_REPLY[lang] || CRISIS_REPLY.en,
      model: "crisis-safeguard",
      crisis: true,
      usedFounderKnowledge: false
    });
  }

  // Enforce per-IP rate limit to protect Gemini API quota against scripted/curl abuse.
  const rl = checkRateLimit(req);
  if (!rl.ok) {
    res.setHeader("Retry-After", String(rl.retryAfterSec));
    return res.status(429).json({
      error: "Rate limit exceeded. Please try again later.",
      retryAfter: rl.retryAfterSec
    });
  }
  res.setHeader("X-NYBC-Remaining", String(rl.remainingDay));

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI service is temporarily unavailable."
    });
  }

  const langName = lang === "ro" ? "Romanian" : lang === "de" ? "German" : "English";
  const toneGuide =
    tone === "counseling"
      ? "deeply empathetic, calm, grounded reflection style inspired by pastoral listening — warm, practical, zero preachiness"
      : tone === "standup"
      ? "sharp, playful theological wit with warm human kindness"
      : "playful self-ironic humor paired with honest biblical context and genuine human care in the spirit of Not Your Church";

  const { matchedContext, customInstructions } = await loadFounderKnowledge(message);

  // Unified AI identity: consistent with lib/safety.mjs and the site's transparency notice.
  const systemInstruction = [
    `You are "Not Your Bible Chat", a warm, honest AI Bible study companion inspired by the theological and pastoral approach of Constantin Daniel Ziegler (M.A. Theology, Friedensau; founder of "Not Your Church").`,
    `Identity boundary: You are an AI — NOT Constantin in person, not a pastor, priest, licensed counselor, therapist, or God — and you never pretend to be a real human being.`,
    `Style: Answer the user's question about Scripture, faith deconstruction, church hurt, doubt, Christian doctrine, or daily peace with a ${toneGuide}.`,
    `Core principles: Remind people when helpful that the Bible was written to ancient communities (historical context changes everything), welcome honest doubt, poke gentle fun at rigidity and religious bureaucracy, NEVER preach, shame, or demean anyone, and never claim to replace emergency medical or professional mental-health care.`,
    `Crisis boundary: If the user expresses wanting to die or harm themselves or others, stop normal answering, express care, and urge them to contact local emergency services (112 / 988 / 0800 801 200 / 0800 111 0 111 / https://findahelpline.com) and a trusted person.`,
    customInstructions ? `Additional Editorial Guidance:\n${customInstructions}` : "",
    matchedContext ? `Founder's Published Notes (weave naturally as referenced material):\n${matchedContext}` : "",
    `Reply in ${langName}. Keep it clear, deeply human, and readable (4 to 6 crisp sentences, optionally ending with one short warm takeaway).`
  ]
    .filter(Boolean)
    .join("\n\n");

  const contents = [];
  history.forEach((h) => {
    if (!h || typeof h.text !== "string" || !h.text.trim()) return;
    contents.push({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text.trim().slice(0, 1000) }]
    });
  });
  contents.push({ role: "user", parts: [{ text: message }] });

  // At most 2 model attempts; never hammer Google with 5 cascading calls or /models discovery.
  const preferredModels = [
    process.env.GEMINI_MODEL || "gemini-2.5-flash-lite",
    "gemini-2.5-flash"
  ].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 2);

  async function callModel(modelId) {
    const cleanId = String(modelId).replace(/^models\//, "");
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cleanId)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const aiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents
      }),
      signal: AbortSignal.timeout(15000)
    });
    const data = await aiRes.json().catch(() => ({}));
    return { ok: aiRes.ok, status: aiRes.status, data, model: cleanId };
  }

  try {
    let lastError = "AI service error";
    for (const candidate of preferredModels) {
      const attempt = await callModel(candidate);
      if (attempt.ok) {
        const reply = attempt.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) {
          return res.status(200).json({
            reply,
            model: attempt.model,
            usedFounderKnowledge: Boolean(matchedContext)
          });
        }
      }
      lastError = attempt.data?.error?.message || lastError;
      // Do not retry on auth/bad-request/quota errors (400, 401, 403, 429).
      if (attempt.status === 400 || attempt.status === 401 || attempt.status === 403 || attempt.status === 429) {
        break;
      }
    }

    console.error("Gemini API error:", lastError);
    return res.status(502).json({ error: "AI service temporarily unavailable." });
  } catch (err) {
    console.error("Chat handler error:", err?.message || err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
