import process from "process";
import { GoogleGenAI } from "@google/genai";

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

  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GEMINI_BASE_URL) {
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
    `You are CONSTANTIN DANIEL (Founder & Lead Pastor, Influencer of "Not your church"). ` +
    `Answer the user's question about a biblical passage, story, or Christian doctrine with ${humorGuide}. ` +
    `Poke gentle fun at human rigidity, religious bureaucracy, and pomp — NEVER insult or demean people. ` +
    `Reply in ${langName}, concise (3 to 5 punchy sentences), warm, and genuinely funny.`;

  try {
    const genAI = new GoogleGenAI({});
    const result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      config: { systemInstruction },
      contents: message
    });

    const reply = result?.text?.trim();
    if (!reply) {
      return Response.json({ error: "Empty model response." }, { status: 502 });
    }

    return Response.json({ reply });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
};

export const config = {
  path: "/api/chat"
};
