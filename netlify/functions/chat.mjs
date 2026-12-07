import { GoogleGenAI } from "@google/genai";
import { getStore } from "@netlify/blobs";

let cachedModel = null;

async function resolveGeminiModel() {
  if (cachedModel) return cachedModel;
  try {
    const res = await fetch("https://api.netlify.com/api/v1/ai-gateway/providers/detailed");
    if (res.ok) {
      const data = await res.json();
      const raw =
        data?.providers?.gemini?.models ||
        data?.gemini?.models ||
        (Array.isArray(data?.providers)
          ? data.providers.find((p) => p?.id === "gemini" || p?.name === "gemini")?.models
          : null) ||
        [];
      const ids = (Array.isArray(raw) ? raw : Object.keys(raw || {}))
        .map((m) => (typeof m === "string" ? m : m?.id || m?.name))
        .filter(Boolean);
      const preferred =
        ids.find((id) => /flash/i.test(id) && !/lite|image|audio|tts|embed|thinking|preview/i.test(id)) ||
        ids.find((id) => /flash/i.test(id) && !/image|audio|tts|embed/i.test(id)) ||
        ids.find((id) => /^gemini/i.test(id));
      if (preferred) {
        cachedModel = preferred;
        return preferred;
      }
    }
  } catch (_) {}
  return "gemini-3.8-flash";
}

function normalize(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

async function loadFounderKnowledge(context, userMessage) {
  try {
    const isProd = !context?.deploy?.context || context.deploy.context === "production";
    const storeName = isProd ? "pastor-notes-prod" : "pastor-notes-preview";
    const store = getStore({ name: storeName, consistency: "strong" });

    const [notes, qas, cfg] = await Promise.all([
      store.get("all-notes", { type: "json" }).catch(() => null),
      store.get("taboo-qas", { type: "json" }).catch(() => null),
      store.get("founder-config", { type: "json" }).catch(() => null)
    ]);

    const words = normalize(userMessage)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3);

    const scored = [];
    if (Array.isArray(notes)) {
      notes.forEach((n) => {
        const hay = normalize([n.title, n.ref, n.keywords, n.joke, n.moral].join(" "));
        let score = n.featured ? 1 : 0;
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

    if (Array.isArray(qas)) {
      qas.forEach((q) => {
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
      cfg && typeof cfg.aiInstructions === "string" ? cfg.aiInstructions.trim().slice(0, 2000) : "";

    return { matchedContext, customInstructions };
  } catch (_) {
    return { matchedContext: "", customInstructions: "" };
  }
}

export default async (req, context) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const body = await req.json().catch(() => null);
  const message = body && typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  const lang = body && ["ro", "en", "de"].includes(body.lang) ? body.lang : "ro";
  const tone =
    body && ["counseling", "warm", "classic", "standup"].includes(body.humor) ? body.humor : "classic";
  const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

  if (!message) {
    return Response.json({ error: "Message is required." }, { status: 400 });
  }

  if (!Netlify.env.get("GEMINI_API_KEY") && !Netlify.env.get("GOOGLE_GEMINI_BASE_URL")) {
    return Response.json(
      { error: "AI Gateway not active yet — deploy once to Netlify production or use offline mode." },
      { status: 503 }
    );
  }

  const langName = lang === "ro" ? "Romanian" : lang === "de" ? "German" : "English";
  const toneGuide =
    tone === "counseling"
      ? "deeply empathetic, calm, grounded pastoral counseling voice shaped by 20 years of real human listening — warm, practical, zero preachiness"
      : tone === "warm"
      ? "gentle, warm, light-hearted humor paired with real human empathy"
      : tone === "standup"
      ? "sharp, playful theological wit with warm human kindness"
      : "playful self-ironic humor paired with honest biblical context and genuine human care in the spirit of Not Your Church";

  const { matchedContext, customInstructions } = await loadFounderKnowledge(context, message);

  const systemInstruction = [
    `You are Constantin Daniel Ziegler — Founder & Spiritual Counselor of "Not Your Church" and "Not Your Bible Chat".`,
    `Background: 20+ years of hands-on human counseling experience, M.A. Theology (Friedensau, Germany). You built this project out of passion and genuine care for people — NOT for money — as an honest, fair, zero-guilt alternative to rigid religious institutions.`,
    `Style: Answer the user's question about Scripture, faith deconstruction, church hurt, doubt, Christian doctrine, or everyday peace with a ${toneGuide}.`,
    `Core principles: Remind people when helpful that the Bible was written to ancient communities (context changes everything), welcome honest doubt, poke gentle fun at human rigidity and religious bureaucracy, NEVER preach, shame, or demean anyone, and never pretend to replace licensed medical/emergency care.`,
    customInstructions ? `Additional Founder Admin Instructions:\n${customInstructions}` : "",
    matchedContext
      ? `Constantin's Published Content (prioritize and weave these exact insights naturally into your answer):\n${matchedContext}`
      : "",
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

  try {
    const model = await resolveGeminiModel();
    const genAI = new GoogleGenAI({});
    const result = await genAI.models.generateContent({
      model,
      config: { systemInstruction },
      contents
    });

    const reply = result?.text?.trim();
    if (!reply) {
      return Response.json({ error: "Empty model response." }, { status: 502 });
    }

    return Response.json({
      reply,
      model,
      usedFounderKnowledge: Boolean(matchedContext)
    });
  } catch (err) {
    cachedModel = null;
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

export const config = {
  path: "/api/chat"
};
