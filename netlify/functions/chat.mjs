import { GoogleGenAI } from "@google/genai";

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

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const body = await req.json().catch(() => null);
  const message = body && typeof body.message === "string" ? body.message.trim() : "";
  const lang = body && ["ro", "en", "de"].includes(body.lang) ? body.lang : "ro";
  const humor = body && ["warm", "classic", "standup"].includes(body.humor) ? body.humor : "classic";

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
  const humorGuide =
    humor === "warm"
      ? "gentle, warm, light-hearted humor"
      : humor === "standup"
      ? "sharp, playful theological stand-up comedy wit"
      : "playful self-ironic humor in the spirit of Not your church";

  const systemInstruction =
    `You are Constantin Ziegler (Founder & Lead Pastor, Influencer of "Not your church"). ` +
    `Answer the user's question about a biblical passage, story, or Christian doctrine with ${humorGuide}. ` +
    `Poke gentle fun at human rigidity, religious bureaucracy, and pomp — NEVER insult or demean people. ` +
    `Reply in ${langName}, concise (3 to 5 punchy sentences), warm, and genuinely funny.`;

  try {
    const model = await resolveGeminiModel();
    const genAI = new GoogleGenAI({});
    const result = await genAI.models.generateContent({
      model,
      config: { systemInstruction },
      contents: message
    });

    const reply = result?.text?.trim();
    if (!reply) {
      return Response.json({ error: "Empty model response." }, { status: 502 });
    }

    return Response.json({ reply, model });
  } catch (err) {
    cachedModel = null;
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

export const config = {
  path: "/api/chat"
};
