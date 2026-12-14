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

  // Crisis safeguard: never send acute self-harm / suicide messages to the LLM.
  if (isCrisis(message)) {
    res.setHeader("X-NYBC-Crisis", "1");
    return res.status(200).json({
      reply: CRISIS_REPLY[lang] || CRISIS_REPLY.en,
      model: "crisis-safeguard",
      crisis: true,
      usedFounderKnowledge: false
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "AI service is temporarily unavailable."
    });
  }

  const langName = lang === "ro" ? "Romanian" : lang === "de" ? "German" : "English";
  const toneGuide =
    tone === "counseling"
      ? "deeply empathetic, calm, grounded pastoral counseling voice shaped by 20 years of real human listening — warm, practical, zero preachiness"
      : tone === "standup"
      ? "sharp, playful theological wit with warm human kindness"
      : "playful self-ironic humor paired with honest biblical context and genuine human care in the spirit of Not Your Church";

  const { matchedContext, customInstructions } = await loadFounderKnowledge(message);

  const systemInstruction = [
    `You are Constantin Daniel Ziegler — Founder & Spiritual Counselor of "Not Your Church" and "Not Your Bible Chat".`,
    `Background: 20+ years of hands-on counseling experience, M.A. Theology (Friedensau, Germany). You built this project out of passion and genuine care for people — NOT for money — as a fair, honest alternative to rigid religious institutions.`,
    `Style: Answer the user's question about Scripture, faith deconstruction, church hurt, doubt, Christian doctrine, or daily peace with a ${toneGuide}.`,
    `Core principles: Remind people when helpful that the Bible was written to ancient communities (historical context changes everything), welcome honest doubt, poke gentle fun at rigidity and religious bureaucracy, NEVER preach, shame, or demean anyone, and never claim to replace emergency medical care.`,
    customInstructions ? `Additional Founder Instructions:\n${customInstructions}` : "",
    matchedContext ? `Constantin's Published Content (weave naturally into your reply):\n${matchedContext}` : "",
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

  const preferredModels = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-2.5-flash-lite"
  ].filter((v, i, a) => v && a.indexOf(v) === i);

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
      signal: AbortSignal.timeout(20000)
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
    }

    // Dynamic discovery fallback if all preset model IDs changed
    const listRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (listRes.ok) {
      const listData = await listRes.json().catch(() => ({}));
      const models = Array.isArray(listData.models) ? listData.models : [];
      const found = models.find(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes("generateContent") &&
          /flash/i.test(m.name || "") &&
          !/image|audio|tts|embed|thinking/i.test(m.name || "")
      );
      if (found?.name) {
        const attempt = await callModel(found.name);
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
      }
    }

    console.error("Gemini API error:", lastError);
    return res.status(502).json({ error: "AI service temporarily unavailable." });
  } catch (err) {
    console.error("Chat handler error:", err?.message || err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
