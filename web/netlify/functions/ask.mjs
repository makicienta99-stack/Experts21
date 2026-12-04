// Netlify Function: the only place that talks to the Claude API.
// The API key comes from the ANTHROPIC_API_KEY environment variable set in Netlify;
// it never reaches the browser.
//
// POST /api/ask with a JSON body, one of:
//   { mode: "agent", agent: "<agent-id>", messages: [{ role, content }, ...] }
//       Chat with one expert. `messages` is the conversation so far, ending with the user.
//   { mode: "plan", question, history? }
//       "Ask the whole team", step 1: the orchestrator picks the experts and writes a brief for each.
//   { mode: "expert", agent, question, brief }
//       Step 2: one expert answers its brief (the browser runs these in parallel).
//   { mode: "synthesize", question, plan, findings: [{ agent, answer }], history? }
//       Step 3: the orchestrator combines the experts' answers into one answer.
//
// The reply is a stream of JSON lines (NDJSON):
//   {"t":"text","v":"..."}   a piece of the answer
//   {"t":"done","stop":"end_turn","model":"..."}
//   {"t":"error","v":"message"}
// Each call is one Claude request, so it fits inside Netlify's 60-second limit for
// streaming functions. The browser drives the three team steps.

import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";
import { team, prompts, research } from "../../server/generated/team-data.mjs";

export const config = { path: "/api/ask" };

const MODELS = {
  opus: process.env.MODEL_OPUS || "claude-opus-5-5",
  sonnet: process.env.MODEL_SONNET || "claude-sonnet-5-5",
  haiku: process.env.MODEL_HAIKU || "claude-haiku-5-5",
};
// Models that accept server-side refusal fallbacks (fallbacks: "default").
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5"]);
const TIME_LIMIT_MS = 55_000; // stop just before Netlify's 60 s limit and say so
const MAX_MESSAGES = 40;
const MAX_CHARS = 120_000;

const agentsById = Object.fromEntries(team.agents.map((a) => [a.id, a]));
const EXPERT_IDS = team.agents.map((a) => a.id).filter((id) => id !== "orchestrator");

const RESEARCH_BLOCK = `# Research pack (docs/), dated December 2026\nCite the file for each number and label figures verified or estimate, as the research-pack-reader skill says.\n\n${research}`;

const TEAM_LIST = team.agents
  .filter((a) => a.id !== "orchestrator")
  .map((a) => `- \`${a.id}\` — ${a.name}, ${a.title} (${a.area}). ${a.description}`)
  .join("\n");

const PLAN_NOTE = `## Web app: step 1 of a team answer — plan the team
In the web app you cannot spawn subagents yourself. The app runs a fixed three-step version of your process:
1. **Now:** you plan the team (Process steps 1–3).
2. The app sends each expert you chose its brief, in parallel. Each expert sees only the client's question and your brief, plus its own agent file, knowledge folder and the research pack.
3. You receive all of their answers and write the combined answer.

Pick the fewest experts that cover the question: usually 2–4, at most 6. For major decisions (concept, location, financing, go/no-go) include \`lead-consultant\`. Each brief must be self-contained: the sub-question, the decision at stake, assumptions to use, and what to return (about 300 words). Questions about creating or changing agents or skills go to \`agent-architect\`.

The experts you can choose from:
${TEAM_LIST}

Return only the JSON object the schema asks for.`;

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    restated: { type: "string", description: "The client's question restated in one sentence, with the decision behind it." },
    experts: {
      type: "array",
      description: "The experts to bring in, 1 to 6, most important first.",
      items: {
        type: "object",
        properties: {
          agent: { type: "string", enum: EXPERT_IDS },
          brief: { type: "string", description: "Self-contained brief for this expert." },
        },
        required: ["agent", "brief"],
        additionalProperties: false,
      },
    },
    assumptions: { type: "array", items: { type: "string" }, description: "Assumptions the team will use." },
  },
  required: ["restated", "experts", "assumptions"],
  additionalProperties: false,
};

const SYNTH_NOTE = `## Web app: step 3 of a team answer — combine
The experts you chose have answered. Their answers are in the user message. Now do Process steps 6–7 (synthesize and quality check) and deliver the answer in your Answer format.
- Base the answer on the experts' findings and the research pack. Resolve conflicts with evidence and keep the numbers consistent.
- In "Experts consulted", list only the experts whose answers you received.
- If an expert's answer is missing or was cut off, say so under Risks or open questions.
- Keep it to about 900 words; it must finish within one minute. You cannot save files.`;

// ---------- helpers ----------
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

function accessOk(req) {
  const expected = process.env.APP_ACCESS_CODE;
  if (!expected) return true;
  const given = req.headers.get("x-access-code") || "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function modelFor(agentId) {
  return MODELS[agentsById[agentId]?.model] || MODELS.sonnet;
}

function systemFor(agentId, extra) {
  // Stable text first and identical between requests, so prompt caching works.
  const blocks = [
    { type: "text", text: prompts[agentId] },
    { type: "text", text: RESEARCH_BLOCK },
  ];
  if (extra) blocks.push({ type: "text", text: extra });
  return blocks;
}

function cleanMessages(list) {
  if (!Array.isArray(list) || list.length === 0) throw new Error("messages must be a non-empty list");
  const msgs = list.slice(-MAX_MESSAGES).map((m) => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: String(m?.content ?? "").trim(),
  })).filter((m) => m.content);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") throw new Error("the last message must be from the user");
  return msgs;
}

function historyText(history) {
  if (!Array.isArray(history) || history.length === 0) return "";
  const lines = history.slice(-4).map((h) => `**${h.role === "assistant" ? "Team answer" : "Client"}:** ${String(h.content ?? "").slice(0, 6000)}`);
  return `Earlier in this conversation:\n\n${lines.join("\n\n")}\n\n---\n\n`;
}

const str = (v, name, max = 20_000) => {
  const s = String(v ?? "").trim();
  if (!s) throw new Error(`${name} is required`);
  return s.slice(0, max);
};

// Build the Claude request for each mode.
function buildRequest(body) {
  const mode = body?.mode;
  if (mode === "agent") {
    const agent = body.agent;
    if (!prompts[agent]) throw new Error(`unknown agent: ${agent}`);
    return {
      model: modelFor(agent),
      max_tokens: 8000,
      output_config: { effort: "medium" },
      system: systemFor(agent),
      messages: cleanMessages(body.messages),
    };
  }
  if (mode === "plan") {
    const question = str(body.question, "question");
    return {
      model: modelFor("orchestrator"),
      max_tokens: 4000,
      output_config: { effort: "low", format: { type: "json_schema", schema: PLAN_SCHEMA } },
      system: systemFor("orchestrator", PLAN_NOTE),
      messages: [{ role: "user", content: `${historyText(body.history)}Client's question:\n\n${question}` }],
      noFallback: true, // keep the structured-output request simple
    };
  }
  if (mode === "expert") {
    const agent = body.agent;
    if (!prompts[agent] || agent === "orchestrator") throw new Error(`unknown expert: ${agent}`);
    const question = str(body.question, "question");
    const brief = str(body.brief, "brief", 6000);
    return {
      model: modelFor(agent),
      max_tokens: 4000,
      output_config: { effort: "low" },
      system: systemFor(agent),
      messages: [{
        role: "user",
        content:
          `Marco (orchestrator) is bringing you into a team answer.\n\n` +
          `**The client's question:**\n${question}\n\n**Your brief from Marco:**\n${brief}\n\n` +
          `Answer within your area in about 300 words: bottom line first, then the key facts and numbers (cite the docs file, verified or estimate), risks, and what other experts must check. ` +
          `Introduce yourself in a few words only; this answer goes to Marco, who will combine it with the other experts' answers.`,
      }],
    };
  }
  if (mode === "synthesize") {
    const question = str(body.question, "question");
    const findings = Array.isArray(body.findings) ? body.findings : [];
    if (!findings.length) throw new Error("findings are required");
    const restated = body.plan?.restated ? `**Your restatement:** ${String(body.plan.restated).slice(0, 2000)}\n\n` : "";
    const assumptions = Array.isArray(body.plan?.assumptions) && body.plan.assumptions.length
      ? `**Assumptions you set:**\n${body.plan.assumptions.slice(0, 12).map((a) => `- ${String(a).slice(0, 500)}`).join("\n")}\n\n`
      : "";
    const answers = findings.slice(0, 8).map((f) => {
      const a = agentsById[f.agent];
      const who = a ? `${a.name} (${a.id}) — ${a.title}` : String(f.agent);
      const note = f.status && f.status !== "done" ? ` [answer ${f.status}]` : "";
      return `### ${who}${note}\n\n**Brief:** ${String(f.brief ?? "").slice(0, 3000)}\n\n${String(f.answer ?? "(no answer)").slice(0, 12000)}`;
    }).join("\n\n---\n\n");
    return {
      model: modelFor("orchestrator"),
      max_tokens: 8000,
      output_config: { effort: "low" },
      system: systemFor("orchestrator", SYNTH_NOTE),
      messages: [{
        role: "user",
        content: `${historyText(body.history)}**The client's question:**\n${question}\n\n${restated}${assumptions}## The experts' answers\n\n${answers}\n\nNow write the combined team answer.`,
      }],
    };
  }
  throw new Error(`unknown mode: ${mode}`);
}

function friendlyError(err) {
  if (err instanceof Anthropic.AuthenticationError) return "The Claude API key in Netlify (ANTHROPIC_API_KEY) is invalid. Check it in Site configuration → Environment variables, then redeploy.";
  if (err instanceof Anthropic.PermissionDeniedError) return "The Claude API key does not have access to this model.";
  if (err instanceof Anthropic.RateLimitError) return "The Claude API rate limit was reached. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The Claude API rejected the request: ${err.message}`;
  if (err instanceof Anthropic.APIError) return `Claude API error${err.status ? ` ${err.status}` : ""}: ${err.message}`;
  return err?.message || String(err);
}

// ---------- handler ----------
export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  if (!accessOk(req)) return json(401, { error: "Wrong or missing access code." });
  if (!process.env.ANTHROPIC_API_KEY) {
    return json(500, { error: "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration → Environment variables, then redeploy." });
  }

  let request;
  try {
    const raw = await req.text();
    if (raw.length > MAX_CHARS * 2) throw new Error("request too large");
    request = buildRequest(JSON.parse(raw));
    const total = JSON.stringify(request.messages).length;
    if (total > MAX_CHARS) throw new Error("the conversation is too long; start a new chat");
  } catch (err) {
    return json(400, { error: err.message || "bad request" });
  }

  const { noFallback, ...params } = request;
  const client = new Anthropic({ maxRetries: 1, timeout: TIME_LIMIT_MS });
  const useFallback = !noFallback && FALLBACK_MODELS.has(params.model);

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      const send = (obj) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      let stream;
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        send({ t: "cut", v: "time limit" });
        stream?.abort();
      }, TIME_LIMIT_MS);
      try {
        stream = useFallback
          ? client.beta.messages.stream({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
          : client.messages.stream(params);
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            send({ t: "text", v: event.delta.text });
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ t: "error", v: "Claude declined to answer this request. Try rephrasing the question." });
        }
        send({ t: "done", stop: final.stop_reason, model: final.model });
      } catch (err) {
        if (!timedOut) send({ t: "error", v: friendlyError(err) });
      } finally {
        clearTimeout(timer);
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
};
