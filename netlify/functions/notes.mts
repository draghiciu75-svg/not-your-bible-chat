import crypto from "crypto";
import type { Config, Context } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

export interface PastorNote {
  id: string;
  title: string;
  ref: string;
  cat: "ot" | "nt" | "doctrine" | "life";
  lang?: "all" | "ro" | "en" | "de";
  keywords: string;
  joke: string;
  moral: string;
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface DailyReflection {
  id: string;
  date: string;
  lang: "all" | "ro" | "en" | "de";
  ref: string;
  verse: string;
  title: string;
  body: string;
  prompt: string;
  createdAt: string;
}

export interface TabooQA {
  id: string;
  lang: "all" | "ro" | "en" | "de";
  tag: string;
  question: string;
  answer: string;
  moral: string;
  askedCount: number;
  createdAt: string;
}

export interface StudyPlanDay {
  day: number;
  title: string;
  ref: string;
  body: string;
  prompt: string;
}

export interface StudyPlan {
  id: string;
  lang: "all" | "ro" | "en" | "de";
  title: string;
  subtitle: string;
  badge: string;
  days: StudyPlanDay[];
  createdAt: string;
}

export interface FounderConfig {
  aiInstructions: string;
  paymentLinks: {
    ronUrl: string;
    eurUrl: string;
    usdUrl: string;
  };
  supporterCodes: string[];
  updatedAt?: string;
}

const NOTES_KEY = "all-notes";
const DAILY_KEY = "daily-reflections";
const QA_KEY = "taboo-qas";
const PLANS_KEY = "study-plans";
const CONFIG_KEY = "founder-config";

const DEFAULT_CONFIG: FounderConfig = {
  aiInstructions: "",
  paymentLinks: { ronUrl: "", eurUrl: "", usdUrl: "" },
  supporterCodes: []
};

function verifyAdminPassword(provided: string | null): boolean {
  const expected = Netlify.env.get("ADMIN_PASSWORD");
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function checkAdminRateLimit(req: Request, context: Context): Promise<{ allowed: boolean; recordFailure: () => Promise<void> }> {
  const ip =
    context.ip ||
    req.headers.get("x-nf-client-connection-ip") ||
    (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown";
  const secret = Netlify.env.get("TOKEN_SECRET") || Netlify.env.get("ADMIN_PASSWORD") || "nybc-admin";
  const key = "admin-rl-" + crypto.createHash("sha256").update(ip + secret).digest("hex").slice(0, 24);
  const windowMs = 15 * 60 * 1000;
  const maxFails = 5;
  const rlStore = getStore({ name: "admin-rate-limit", consistency: "strong" });
  const now = Date.now();
  const raw: any = await rlStore.get(key, { type: "json" }).catch(() => null);
  const recent: number[] = Array.isArray(raw?.fails) ? raw.fails.filter((ts: number) => now - ts < windowMs) : [];
  return {
    allowed: recent.length < maxFails,
    recordFailure: async () => {
      recent.push(Date.now());
      await rlStore.setJSON(key, { fails: recent }).catch(() => {});
    },
  };
}

function openContentStore(context: Context) {
  const isProd = !context.deploy?.context || context.deploy.context === "production";
  const storeName = isProd ? "pastor-notes-prod" : "pastor-notes-preview";
  return getStore({ name: storeName, consistency: "strong" });
}

function safeLang(val: unknown): "all" | "ro" | "en" | "de" {
  return val === "ro" || val === "en" || val === "de" ? val : "all";
}

function safeUrl(val: unknown): string {
  if (typeof val !== "string") return "";
  const trimmed = val.trim().slice(0, 400);
  if (!trimmed) return "";
  try {
    const u = new URL(trimmed);
    if (u.protocol === "https:" || u.protocol === "http:") return u.toString();
  } catch (_) {}
  return "";
}

async function readAllContent(store: ReturnType<typeof getStore>) {
  const [rawNotes, rawDaily, rawQas, rawPlans, rawCfg] = await Promise.all([
    store.get(NOTES_KEY, { type: "json" }).catch(() => null),
    store.get(DAILY_KEY, { type: "json" }).catch(() => null),
    store.get(QA_KEY, { type: "json" }).catch(() => null),
    store.get(PLANS_KEY, { type: "json" }).catch(() => null),
    store.get(CONFIG_KEY, { type: "json" }).catch(() => null)
  ]);

  const notes: PastorNote[] = Array.isArray(rawNotes) ? rawNotes : [];
  const daily: DailyReflection[] = Array.isArray(rawDaily) ? rawDaily : [];
  const qas: TabooQA[] = Array.isArray(rawQas) ? rawQas : [];
  const plans: StudyPlan[] = Array.isArray(rawPlans) ? rawPlans : [];
  const cfg: FounderConfig = {
    ...DEFAULT_CONFIG,
    ...(rawCfg && typeof rawCfg === "object" ? rawCfg : {}),
    paymentLinks: {
      ...DEFAULT_CONFIG.paymentLinks,
      ...(rawCfg && typeof rawCfg === "object" && (rawCfg as FounderConfig).paymentLinks
        ? (rawCfg as FounderConfig).paymentLinks
        : {})
    },
    supporterCodes: Array.isArray((rawCfg as FounderConfig | null)?.supporterCodes)
      ? (rawCfg as FounderConfig).supporterCodes
      : []
  };

  return { notes, daily, qas, plans, cfg };
}

export default async (req: Request, context: Context) => {
  const store = openContentStore(context);

  if (req.method === "GET") {
    try {
      const { notes, daily, qas, plans, cfg } = await readAllContent(store);
      const paymentLinks = {
        ronUrl: Netlify.env.get("STRIPE_LINK_RON") || cfg.paymentLinks.ronUrl || "",
        eurUrl: Netlify.env.get("STRIPE_LINK_EUR") || cfg.paymentLinks.eurUrl || "",
        usdUrl: Netlify.env.get("STRIPE_LINK_USD") || cfg.paymentLinks.usdUrl || ""
      };
      return Response.json(
        {
          cloudEnabled: true,
          notes,
          daily,
          qas,
          plans,
          publicConfig: {
            paymentLinks,
            stripeApiReady: Boolean(Netlify.env.get("STRIPE_SECRET_KEY")),
            hasPaymentLinks: Boolean(paymentLinks.ronUrl || paymentLinks.eurUrl || paymentLinks.usdUrl)
          }
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    } catch (err) {
      return Response.json({ error: `Failed to read content: ${err}` }, { status: 500 });
    }
  }

  if (req.method === "POST") {
    const rl = await checkAdminRateLimit(req, context);
    if (!rl.allowed) {
      return Response.json(
        { error: "Prea multe încercări eșuate. Încearcă din nou peste 15 minute." },
        { status: 429, headers: { "Retry-After": "900" } }
      );
    }
    const providedPassword = req.headers.get("x-admin-password");
    if (!verifyAdminPassword(providedPassword)) {
      await rl.recordFailure();
      return Response.json({ error: "Parolă de Admin incorectă." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const action = typeof body.action === "string" ? body.action : "add";
    const kind = typeof body.kind === "string" ? body.kind : "note";

    try {
      const { notes, daily, qas, plans, cfg } = await readAllContent(store);

      if (action === "verify") {
        return Response.json({
          ok: true,
          cloudEnabled: true,
          adminConfig: cfg,
          counts: { notes: notes.length, daily: daily.length, qas: qas.length, plans: plans.length }
        });
      }

      if (action === "save_config") {
        const nextConfig: FounderConfig = {
          aiInstructions:
            typeof body.aiInstructions === "string" ? body.aiInstructions.trim().slice(0, 3000) : cfg.aiInstructions,
          paymentLinks: {
            ronUrl: body.paymentLinks ? safeUrl(body.paymentLinks.ronUrl) : cfg.paymentLinks.ronUrl,
            eurUrl: body.paymentLinks ? safeUrl(body.paymentLinks.eurUrl) : cfg.paymentLinks.eurUrl,
            usdUrl: body.paymentLinks ? safeUrl(body.paymentLinks.usdUrl) : cfg.paymentLinks.usdUrl
          },
          supporterCodes: Array.isArray(body.supporterCodes)
            ? body.supporterCodes
                .map((c: unknown) => String(c || "").trim().toUpperCase().slice(0, 40))
                .filter(Boolean)
                .slice(0, 50)
            : cfg.supporterCodes,
          updatedAt: new Date().toISOString()
        };
        await store.setJSON(CONFIG_KEY, nextConfig);
        return Response.json({ ok: true, adminConfig: nextConfig });
      }

      /* ---------- KIND: DAILY REFLECTION / VERSE OF THE DAY ---------- */
      if (kind === "daily") {
        if (action === "delete") {
          const targetId = typeof body.id === "string" ? body.id : "";
          const filtered = daily.filter((d) => d.id !== targetId);
          await store.setJSON(DAILY_KEY, filtered);
          return Response.json({ ok: true, daily: filtered });
        }
        if (action === "add" || action === "edit") {
          const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
          const bodyText = typeof body.body === "string" ? body.body.trim().slice(0, 3000) : "";
          if (!title || !bodyText) {
            return Response.json({ error: "Titlul și reflecția sunt obligatorii." }, { status: 400 });
          }
          const entry: DailyReflection = {
            id:
              action === "edit" && typeof body.id === "string" && body.id
                ? body.id
                : `daily-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
            date:
              typeof body.date === "string" && body.date.trim()
                ? body.date.trim().slice(0, 40)
                : new Date().toISOString().slice(0, 10),
            lang: safeLang(body.lang),
            ref: typeof body.ref === "string" ? body.ref.trim().slice(0, 120) : "",
            verse: typeof body.verse === "string" ? body.verse.trim().slice(0, 600) : "",
            title,
            body: bodyText,
            prompt: typeof body.prompt === "string" ? body.prompt.trim().slice(0, 260) : "",
            createdAt: new Date().toISOString()
          };
          const updated =
            action === "edit"
              ? daily.map((d) => (d.id === entry.id ? entry : d))
              : [entry, ...daily].slice(0, 150);
          await store.setJSON(DAILY_KEY, updated);
          return Response.json({ ok: true, item: entry, daily: updated });
        }
      }

      /* ---------- KIND: TABOO Q&A ---------- */
      if (kind === "qa") {
        if (action === "delete") {
          const targetId = typeof body.id === "string" ? body.id : "";
          const filtered = qas.filter((q) => q.id !== targetId);
          await store.setJSON(QA_KEY, filtered);
          return Response.json({ ok: true, qas: filtered });
        }
        if (action === "add" || action === "edit") {
          const question = typeof body.question === "string" ? body.question.trim().slice(0, 240) : "";
          const answer = typeof body.answer === "string" ? body.answer.trim().slice(0, 3000) : "";
          if (!question || !answer) {
            return Response.json({ error: "Întrebarea și răspunsul sunt obligatorii." }, { status: 400 });
          }
          const entry: TabooQA = {
            id:
              action === "edit" && typeof body.id === "string" && body.id
                ? body.id
                : `qa-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
            lang: safeLang(body.lang),
            tag: typeof body.tag === "string" && body.tag.trim() ? body.tag.trim().slice(0, 40) : "Honest Faith",
            question,
            answer,
            moral: typeof body.moral === "string" ? body.moral.trim().slice(0, 280) : "",
            askedCount: typeof body.askedCount === "number" ? body.askedCount : Math.floor(40 + Math.random() * 180),
            createdAt: new Date().toISOString()
          };
          const updated =
            action === "edit"
              ? qas.map((q) => (q.id === entry.id ? entry : q))
              : [entry, ...qas].slice(0, 150);
          await store.setJSON(QA_KEY, updated);
          return Response.json({ ok: true, item: entry, qas: updated });
        }
      }

      /* ---------- KIND: GUIDED STUDY PLAN ---------- */
      if (kind === "plan") {
        if (action === "delete") {
          const targetId = typeof body.id === "string" ? body.id : "";
          const filtered = plans.filter((p) => p.id !== targetId);
          await store.setJSON(PLANS_KEY, filtered);
          return Response.json({ ok: true, plans: filtered });
        }
        if (action === "add" || action === "edit") {
          const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
          const rawDays = Array.isArray(body.days) ? body.days : [];
          const cleanDays: StudyPlanDay[] = rawDays
            .map((d: any, idx: number) => ({
              day: idx + 1,
              title: typeof d?.title === "string" ? d.title.trim().slice(0, 140) : `Day ${idx + 1}`,
              ref: typeof d?.ref === "string" ? d.ref.trim().slice(0, 100) : "",
              body: typeof d?.body === "string" ? d.body.trim().slice(0, 2000) : "",
              prompt: typeof d?.prompt === "string" ? d.prompt.trim().slice(0, 260) : ""
            }))
            .filter((d) => d.body);

          if (!title || !cleanDays.length) {
            return Response.json({ error: "Titlul planului și cel puțin o zi sunt obligatorii." }, { status: 400 });
          }

          const entry: StudyPlan = {
            id:
              action === "edit" && typeof body.id === "string" && body.id
                ? body.id
                : `plan-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
            lang: safeLang(body.lang),
            title,
            subtitle: typeof body.subtitle === "string" ? body.subtitle.trim().slice(0, 240) : "",
            badge: typeof body.badge === "string" ? body.badge.trim().slice(0, 40) : `${cleanDays.length} Days`,
            days: cleanDays.slice(0, 14),
            createdAt: new Date().toISOString()
          };
          const updated =
            action === "edit"
              ? plans.map((p) => (p.id === entry.id ? entry : p))
              : [entry, ...plans].slice(0, 40);
          await store.setJSON(PLANS_KEY, updated);
          return Response.json({ ok: true, item: entry, plans: updated });
        }
      }

      /* ---------- DEFAULT KIND: BIBLE / DOCTRINE LESSON NOTE ---------- */
      if (action === "delete") {
        const targetId = typeof body.id === "string" ? body.id : "";
        if (!targetId) {
          return Response.json({ error: "Missing note id." }, { status: 400 });
        }
        const filtered = notes.filter((n) => n.id !== targetId);
        await store.setJSON(NOTES_KEY, filtered);
        return Response.json({ ok: true, notes: filtered });
      }

      if (action === "add" || action === "edit") {
        const title = typeof body.title === "string" ? body.title.trim().slice(0, 160) : "";
        const joke = typeof body.joke === "string" ? body.joke.trim().slice(0, 3000) : "";
        if (!title || !joke) {
          return Response.json({ error: "Titlul și conținutul sunt obligatorii." }, { status: 400 });
        }

        const rawCat = body.cat;
        const cat: PastorNote["cat"] =
          rawCat === "ot" || rawCat === "nt" || rawCat === "doctrine" || rawCat === "life" ? rawCat : "doctrine";

        const note: PastorNote = {
          id:
            action === "edit" && typeof body.id === "string" && body.id
              ? body.id
              : `cloud-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
          title,
          ref: typeof body.ref === "string" ? body.ref.trim().slice(0, 120) : "",
          cat,
          lang: safeLang(body.lang),
          keywords: typeof body.keywords === "string" ? body.keywords.trim().slice(0, 300) : "",
          joke,
          moral: typeof body.moral === "string" ? body.moral.trim().slice(0, 320) : "",
          featured: Boolean(body.featured),
          createdAt:
            action === "edit" && typeof body.createdAt === "string" ? body.createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const updated =
          action === "edit"
            ? notes.map((n) => (n.id === note.id ? note : n))
            : [note, ...notes].slice(0, 300);
        await store.setJSON(NOTES_KEY, updated);
        return Response.json({ ok: true, note, notes: updated });
      }

      return Response.json({ error: "Unsupported action." }, { status: 400 });
    } catch (err) {
      return Response.json({ error: `Failed to update content: ${err}` }, { status: 500 });
    }
  }

  return Response.json({ error: "Method not allowed." }, { status: 405 });
};

export const config: Config = {
  path: "/api/notes",
  method: ["GET", "POST"]
};
