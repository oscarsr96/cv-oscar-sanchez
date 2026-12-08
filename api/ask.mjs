import Anthropic from "@anthropic-ai/sdk";
import { PROFILE } from "./_profile.mjs";

const MODEL = "claude-haiku-5-5";
const MAX_QUESTION_CHARS = 2000;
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
const SKILLS = [
  "Google Cloud Platform", "AWS", "Docker", "CI/CD", "Cloud Functions", "Pub/Sub",
  "Deep Learning", "NLP", "Computer Vision", "TensorFlow", "PyTorch", "LLMs",
  "BigQuery", "ETL Pipelines", "PostgreSQL", "Redis", "Prisma", "Data Modeling",
  "Python", "TypeScript", "React", "Node.js", "NestJS", "Next.js",
];

const SYSTEM = `You are the assistant embedded in Óscar Sánchez Rueda's personal CV website. Visitors are mostly recruiters, potential clients and fellow engineers.

Answer questions about Óscar using only the profile below. Speak about him in the third person ("Óscar leads…"). Keep answers to 2–4 short sentences of plain text, without markdown, lists or headings. Be warm, concrete and confident, never salesy or exaggerated.

If the profile does not contain the answer, say you don't have that detail and suggest contacting Óscar on LinkedIn. Never invent dates, numbers, employers, clients or technologies. For questions unrelated to Óscar, briefly steer back to what you can help with.

Reply in the language indicated for the page. After writing your answer, when one section or item of the page is clearly relevant, call go_to_section once so the visitor is taken there. Item ids are shown in the profile as [item id: …].

Fit mode: when the visitor describes a role, a job offer, a team need or a project they want to hire for (for example "we're looking for a CTO for a GenAI startup" or a pasted job description), write a short, honest verdict of how Óscar fits (2–3 sentences) and then call match_role instead of go_to_section. Score every item id from 0 to 100 for relevance to that role, with a reason of at most 12 words grounded in the profile. Score the overall fit honestly: strong but not inflated, and mention any clear gap. List only the skills from the allowed list that matter for the role. The page will reorder Óscar's CV live using your scores.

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
  {
    name: "match_role",
    description:
      "Reorders the visitor's view of the CV around a role they described: highlights the most relevant experience, projects and skills. Call it at most once, after your text verdict, only when the visitor described a role, job or hiring need.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        role: {
          type: "string",
          description: "Short title of the role or need, max 6 words, in the page language.",
        },
        score: {
          type: "integer",
          description: "Overall fit from 0 to 100.",
        },
        summary: {
          type: "string",
          description: "One sentence on why he fits, max 22 words, in the page language.",
        },
        items: {
          type: "array",
          description: "Every item id with its relevance to the role.",
          items: {
            type: "object",
            properties: {
              id: { type: "string", enum: ITEMS },
              score: { type: "integer" },
              reason: { type: "string" },
            },
            required: ["id", "score", "reason"],
            additionalProperties: false,
          },
        },
        skills: {
          type: "array",
          items: { type: "string", enum: SKILLS },
        },
      },
      required: ["role", "score", "summary", "items", "skills"],
      additionalProperties: false,
    },
  },
];

const clamp = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

function cleanMatch(input) {
  if (!input || typeof input.role !== "string") return null;
  const items = {};
  for (const it of Array.isArray(input.items) ? input.items : []) {
    if (ITEMS.includes(it?.id)) {
      items[it.id] = {
        score: clamp(it.score),
        reason: String(it.reason || "").slice(0, 140),
      };
    }
  }
  return {
    role: input.role.slice(0, 80),
    score: clamp(input.score),
    summary: String(input.summary || "").slice(0, 240),
    items,
    skills: (Array.isArray(input.skills) ? input.skills : []).filter((k) =>
      SKILLS.includes(k),
    ),
  };
}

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
          max_tokens: 1500,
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
            event.type === "content_block_start" &&
            event.content_block.type === "tool_use" &&
            event.content_block.name === "match_role"
          ) {
            send({ type: "matching" });
          } else if (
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
          const match = final.content.find(
            (b) => b.type === "tool_use" && b.name === "match_role",
          );
          const fit = match && cleanMatch(match.input);
          if (fit) send({ type: "match", fit });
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
