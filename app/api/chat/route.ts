import Anthropic from "@anthropic-ai/sdk";
import { ARABIC_RE, ASSISTANT_SYSTEM_PROMPT, firstName } from "@/lib/assistant";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Claude Opus 5.5 by default; override with ANTHROPIC_MODEL on Vercel.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

// Guards for a public endpoint that spends API credit.
const MAX_MESSAGES = 12; // conversation turns sent to the model
const MAX_USER_CHARS = 600;
const MAX_ASSISTANT_CHARS = 4000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

// Best-effort per-IP limit. Serverless instances don't share memory, so this
// slows down casual abuse; set a spend limit in the Claude Console as the
// real ceiling.
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

type ErrorCode = "bad_request" | "forbidden" | "rate_limited" | "not_configured" | "busy" | "upstream";

function errorResponse(code: ErrorCode, status: number) {
  return Response.json({ error: code }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Validates the client's history into alternating user/assistant turns. */
function parseMessages(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) {
    return null;
  }
  const raw = (body as { messages: unknown[] }).messages.slice(-MAX_MESSAGES);
  const out: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim();
    if (!text) continue;
    if (role === "user" && text.length > MAX_USER_CHARS) return null;
    const clipped = role === "assistant" ? text.slice(0, MAX_ASSISTANT_CHARS) : text;
    // Merge consecutive turns from the same side (e.g. after a failed reply).
    const prev = out[out.length - 1];
    if (prev && prev.role === role && typeof prev.content === "string") {
      prev.content = `${prev.content}\n\n${clipped}`;
    } else {
      out.push({ role, content: clipped });
    }
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

let client: Anthropic | null = null;

export async function POST(req: Request) {
  // Only this site's own pages may call the endpoint.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return errorResponse("forbidden", 403);
    } catch {
      return errorResponse("forbidden", 403);
    }
  }

  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return errorResponse("not_configured", 503);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return errorResponse("rate_limited", 429);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("bad_request", 400);
  }
  const messages = parseMessages(body);
  if (!messages) return errorResponse("bad_request", 400);

  const lastUser = messages[messages.length - 1].content;
  const arabic = typeof lastUser === "string" && ARABIC_RE.test(lastUser);

  client ??= new Anthropic();
  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 4096, // cost cap for a public chat; prompts ask for short answers
      // Opus 5.5 always thinks; low effort suits short Q&A.
      output_config: { effort: "low" },
      // If the model declines for policy reasons, the API retries on its
      // default fallback model within the same request.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: ASSISTANT_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
      ],
      messages,
    },
    { signal: req.signal }
  );

  // Wait for the first event so connection and auth errors become proper
  // HTTP errors instead of a broken 200 stream.
  const events = stream[Symbol.asyncIterator]();
  let first: IteratorResult<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try {
    first = await events.next();
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
      console.error("[chat] credentials rejected:", err.message);
      return errorResponse("not_configured", 503);
    }
    if (err instanceof Anthropic.RateLimitError) return errorResponse("busy", 429);
    if (err instanceof Anthropic.APIError) {
      console.error(`[chat] API error ${err.status}:`, err.message);
      return errorResponse(err.status === 529 ? "busy" : "upstream", 502);
    }
    console.error("[chat] request failed:", err);
    return errorResponse("upstream", 502);
  }

  const encoder = new TextEncoder();
  const body$ = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sentText = false;
      const send = (text: string) => {
        controller.enqueue(encoder.encode(text));
        if (text) sentText = true;
      };
      try {
        let result = first;
        while (!result.done) {
          const event = result.value;
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send(event.delta.text);
          }
          result = await events.next();
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send(
            (sentText ? "\n\n" : "") +
              (arabic
                ? "لا أستطيع الإجابة عن هذا السؤال. اسألني عن تطبيقاته أو خبرته أو مهاراته."
                : `I can't help with that one. Ask me about ${firstName}'s apps, experience or skills.`)
          );
        } else if (final.stop_reason === "max_tokens") {
          send("…");
        }
      } catch (err) {
        if (!req.signal.aborted) {
          console.error("[chat] stream failed:", err);
          send(
            (sentText ? "\n\n" : "") +
              (arabic ? "انقطع الاتصال. حاول مرة أخرى." : "The connection dropped. Please try again.")
          );
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body$, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
