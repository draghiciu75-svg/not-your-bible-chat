import crypto from "crypto";
import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

interface PastorNote {
  id: string;
  title: string;
  ref: string;
  cat: "ot" | "nt" | "doctrine";
  keywords: string;
  joke: string;
  moral: string;
  createdAt: string;
}

const NOTES_KEY = "all-notes";

function verifyAdminPassword(provided: string | null): boolean {
  const expected = Netlify.env.get("ADMIN_PASSWORD");
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function openNotesStore(context: Context) {
  const isProd = !context.deploy?.context || context.deploy.context === "production";
  const storeName = isProd ? "pastor-notes-prod" : "pastor-notes-preview";
  return getStore({ name: storeName, consistency: "strong" });
}

export default async (req: Request, context: Context) => {
  const store = openNotesStore(context);

  if (req.method === "GET") {
    try {
      const saved = await store.get(NOTES_KEY, { type: "json" });
      const notes = Array.isArray(saved) ? saved : [];
      return Response.json(
        { cloudEnabled: true, notes },
        { headers: { "Cache-Control": "no-store" } }
      );
    } catch (err) {
      return Response.json({ error: `Failed to read notes: ${err}` }, { status: 500 });
    }
  }

  if (req.method === "POST") {
    const providedPassword = req.headers.get("x-admin-password");
    if (!verifyAdminPassword(providedPassword)) {
      return Response.json({ error: "Parolă de Admin incorectă." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const action = typeof body.action === "string" ? body.action : "add";

    if (action === "verify") {
      return Response.json({ ok: true, cloudEnabled: true });
    }

    try {
      const existing = await store.get(NOTES_KEY, { type: "json" });
      const notes: PastorNote[] = Array.isArray(existing) ? existing : [];

      if (action === "delete") {
        const targetId = typeof body.id === "string" ? body.id : "";
        if (!targetId) {
          return Response.json({ error: "Missing note id." }, { status: 400 });
        }
        const filtered = notes.filter((n) => n.id !== targetId);
        await store.setJSON(NOTES_KEY, filtered);
        return Response.json({ ok: true, notes: filtered });
      }

      if (action === "add") {
        const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
        const joke = typeof body.joke === "string" ? body.joke.trim().slice(0, 2000) : "";
        if (!title || !joke) {
          return Response.json({ error: "Titlul și interpretarea sunt obligatorii." }, { status: 400 });
        }

        const rawCat = body.cat;
        const cat: PastorNote["cat"] = rawCat === "ot" || rawCat === "nt" || rawCat === "doctrine" ? rawCat : "doctrine";

        const note: PastorNote = {
          id: `cloud-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
          title,
          ref: typeof body.ref === "string" ? body.ref.trim().slice(0, 120) : "",
          cat,
          keywords: typeof body.keywords === "string" ? body.keywords.trim().slice(0, 240) : "",
          joke,
          moral: typeof body.moral === "string" ? body.moral.trim().slice(0, 280) : "",
          createdAt: new Date().toISOString()
        };

        const updated = [note, ...notes].slice(0, 200);
        await store.setJSON(NOTES_KEY, updated);
        return Response.json({ ok: true, note, notes: updated });
      }

      return Response.json({ error: "Unsupported action." }, { status: 400 });
    } catch (err) {
      return Response.json({ error: `Failed to update notes: ${err}` }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: "/api/notes",
  method: ["GET", "POST"]
};
