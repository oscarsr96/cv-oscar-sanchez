import Anthropic from "@anthropic-ai/sdk";
import { PROFILE } from "./_profile.mjs";

const MODEL = "claude-haiku-5-5";
const MAX_QUESTION_CHARS = 500;
const MAX_HISTORY = 6;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;

const SECTIONS = [
  "about",
  "experience",
  "skills",
  "education",
  "projects",
  "recommendations",
];
const ITEMS = [
  "ai2-solutions",
  "unir",
  "cunef-universidad",
  "ego-cogito",
  "boston-consulting-group",
  "control-tower",
  "vkb-academy",
  "fbm-designaciones",
  "sites-platform",
];

const SYSTEM = `You are the assistant embedded in Óscar Sánchez Rueda's personal CV website. Visitors are mostly recruiters, potential clients and fellow engineers.

Answer questions about Óscar using only the profile below. Speak about him in the third person ("Óscar leads…"). Keep answers to 2–4 short sentences of plain text, without markdown, lists or headings. Be warm, concrete and confident, never salesy or exaggerated.

If the profile does not contain the answer, say you don't have that detail and suggest contacting Óscar on LinkedIn. Never invent dates, numbers, employers, clients or technologies. For questions unrelated to Óscar, briefly steer back to what you can help with.

Reply in the language indicated for the page. After writing your answer, when one section or item of the page is clearly relevant, call go_to_section once so the visitor is taken there. Item ids are shown in the profile as [item id: …].

<profile>
${PROFILE}
</profile>`;

const TOOLS = [
  {
    name: "go_to_section",
    description:
      "Scrolls the visitor's page to the section (and optionally the specific experience or project card) that supports your answer. Call it at most once, after your text answer.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        section: { type: "string", enum: SECTIONS },
        item: { type: "string", enum: ITEMS },
      },
      required: ["section"],
      additionalProperties: false,
    },
  },
];

// Best-effort only: serverless instances don't share memory, so the real
// spend cap is the monthly limit configured in the Anthropic console.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const { hostname, host } = new URL(origin);
    return host === request.headers.get("host") || hostname === "localhost";
  } catch {
    return false;
  }
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function parseMessages(body) {
  const lang = body?.lang === "en" ? "en" : "es";
  const raw = Array.isArray(body?.messages) ? body.messages : [];
  const messages = raw
    .filter(
      (m) =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim(),
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, MAX_QUESTION_CHARS),
    }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  const last = messages.at(-1);
  if (!last || last.role !== "user") return null;
  return { lang, messages };
}

export async function POST(request) {
  if (!sameOrigin(request)) return json(403, { error: "forbidden" });
  if (!process.env.ANTHROPIC_API_KEY) {
    return json(503, { error: "not_configured" });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (rateLimited(ip)) return json(429, { error: "rate_limited" });

  let parsed;
  try {
    parsed = parseMessages(await request.json());
  } catch {
    parsed = null;
  }
  if (!parsed) return json(400, { error: "bad_request" });

  const client = new Anthropic();
  const encoder = new TextEncoder();
  const language = parsed.lang === "en" ? "English" : "Spanish";

  const body = new ReadableStream({
    async start(controller) {
      const send = (obj) =>
        controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      try {
        const stream = client.messages.stream({
          model: MODEL,
          max_tokens: 600,
          output_config: { effort: "low" },
          system: [
            {
              type: "text",
              text: SYSTEM,
              cache_control: { type: "ephemeral" },
            },
          ],
          tools: TOOLS,
          tool_choice: { type: "auto" },
          messages: [
            ...parsed.messages,
            { role: "system", content: `Page language: ${language}.` },
          ],
        });

        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            send({ type: "text", text: event.delta.text });
          }
        }

        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ type: "error", code: "refusal" });
        } else {
          const call = final.content.find(
            (b) => b.type === "tool_use" && b.name === "go_to_section",
          );
          const section = call?.input?.section;
          if (SECTIONS.includes(section)) {
            const item = ITEMS.includes(call.input.item)
              ? call.input.item
              : null;
            send({ type: "navigate", section, item });
          }
        }
        send({ type: "done" });
      } catch (error) {
        let code = "upstream";
        if (error instanceof Anthropic.RateLimitError) code = "rate_limited";
        else if (error instanceof Anthropic.AuthenticationError)
          code = "not_configured";
        console.error("ask failed:", error?.status, error?.message);
        send({ type: "error", code });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
