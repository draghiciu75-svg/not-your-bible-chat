import {
  env, cfg, json, readJson, wrap, HttpError, requireDevice, quotaFor, addUsage, addIpUsage, nextResetAtMs, withDeviceLock, API_HEADERS,
} from "../../lib/common.mjs";
import { isCrisis, CRISIS_REPLY, systemPrompt } from "../../lib/safety.mjs";

const LANGS = ["en", "ro", "de"];
const MAX_MSGS = 16;
const MAX_CHARS = 2000;

export function validate(body) {
  const lang = LANGS.includes(body.lang) ? body.lang : "en";
  if (!Array.isArray(body.messages) || body.messages.length === 0) throw new HttpError(400, "no_messages");
  const msgs = body.messages.slice(-MAX_MSGS).map((m) => {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") {
      throw new HttpError(400, "bad_message");
    }
    return { role: m.role, content: m.content.slice(0, MAX_CHARS) };
  });
  // Anthropic requires starting with a user turn and alternating user/assistant roles.
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const clean = [];
  for (const m of msgs) {
    if (clean.length && clean[clean.length - 1].role === m.role) clean[clean.length - 1] = m;
    else clean.push(m);
  }
  if (!clean.length || clean[clean.length - 1].role !== "user") throw new HttpError(400, "last_must_be_user");
  if (!clean[clean.length - 1].content.trim()) throw new HttpError(400, "empty");
  const str = (v, n) => (typeof v === "string" ? v.replace(/[^\p{L}\p{N} .'\-/]/gu, "").trim().slice(0, n) : "");
  return {
    lang,
    tone: body.tone === "gentle" ? "gentle" : "playful",
    messages: clean,
    denomination: str(body.denomination, 40),
    translation: str(body.translation, 40),
  };
}

const crisisResponse = (text) =>
  new Response(text, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      ...API_HEADERS,
      "x-nybc-crisis": "1",
    },
  });

// POST /api/chat — streaming plain-text response.
export default wrap(async (req, context) => {
  if (req.method !== "POST") throw new HttpError(405, "method");
  const deviceId = requireDevice(req);
  const body = validate(await readJson(req));
  const last = body.messages[body.messages.length - 1].content;

  // Crisis safeguard: fixed compassionate response, zero AI call, zero quota consumed.
  if (isCrisis(last)) return crisisResponse(CRISIS_REPLY[body.lang]);

  const c = cfg();
  const resetAt = nextResetAtMs();
  const key = env("ANTHROPIC_API_KEY");
  if (!key) throw new HttpError(500, "ai_not_configured");

  // Serialize quota reservation per device to prevent parallel race-condition bypasses.
  const reservation = await withDeviceLock(deviceId, async () => {
    const q = await quotaFor(deviceId);
    if (q.remaining <= 0) {
      return { blocked: true, q };
    }
    if (!q.plan.premium) {
      const ipN = await addIpUsage(req, 1, context);
      if (ipN > c.freeIpDaily) {
        await addIpUsage(req, -1, context);
        return { blocked: true, q };
      }
    }
    await addUsage(deviceId, 1);
    return { blocked: false, q };
  });

  const q = reservation.q;
  if (reservation.blocked) {
    return json({ error: "limit", plan: q.plan.premium ? "premium" : "free", limit: q.limit, resetAt }, 429);
  }
  let refunded = false;
  const refund = async () => {
    if (refunded) return;
    refunded = true;
    await withDeviceLock(deviceId, async () => {
      await addUsage(deviceId, -1);
      if (!q.plan.premium) await addIpUsage(req, -1, context);
    });
  };

  const maxTokens = q.plan.premium ? c.premiumMaxTokens : c.freeMaxTokens;

  let upstream;
  try {
    upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: c.model,
        max_tokens: maxTokens,
        stream: true,
        system: systemPrompt({ ...body, premium: q.plan.premium }),
        messages: body.messages,
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch {
    await refund();
    throw new HttpError(502, "ai_unreachable");
  }

  if (!upstream.ok || !upstream.body) {
    console.error("Anthropic error:", upstream.status);
    await refund();
    throw new HttpError(502, "ai_error");
  }

  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const stream = new ReadableStream({
    async start(controller) {
      let buf = "";
      let sent = false;
      try {
        for await (const chunk of upstream.body) {
          buf += dec.decode(chunk, { stream: true });
          let i;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const ev = JSON.parse(data);
              if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) {
                controller.enqueue(enc.encode(ev.delta.text));
                sent = true;
              }
            } catch {}
          }
        }
        if (!sent) await refund();
      } catch {
        if (!sent) await refund();
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      ...API_HEADERS,
      "x-nybc-remaining": String(Math.max(0, q.remaining - 1)),
    },
  });
});

export const config = { path: "/api/chat", method: ["POST", "OPTIONS"] };
