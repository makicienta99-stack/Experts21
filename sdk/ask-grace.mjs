#!/usr/bin/env node
// Ask Grace (food-safety-specialist) a question with the Claude Agent SDK.
//
//   node ask-grace.mjs "What temperature must rotisserie chicken reach?"
//   node ask-grace.mjs --dry-run "Any question"   # check loading, no API call
//
// Grace is loaded from ../.claude/agents/food-safety-specialist.md. Her preloaded
// skills (../.claude/skills/*) and every file in her knowledge folder
// (../knowledge/food-safety-specialist/) are added to her system prompt. She then
// runs as the main agent of the session (the SDK equivalent of `claude --agent`),
// so the text printed is her own answer.

import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { query } from "@anthropic-ai/claude-agent-sdk";

const AGENT = "food-safety-specialist";
const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const AGENT_FILE = join(PROJECT_ROOT, ".claude", "agents", `${AGENT}.md`);
const SKILLS_DIR = join(PROJECT_ROOT, ".claude", "skills");
const KNOWLEDGE_DIR = join(PROJECT_ROOT, "knowledge", AGENT);
// The script only reads and researches; it never writes files or runs commands.
const READ_ONLY_TOOLS = ["Read", "Grep", "Glob", "WebSearch", "WebFetch"];

// ---------- load the agent file ----------
function parseAgentFile(path) {
  const text = readFileSync(path, "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path}: no YAML frontmatter on line 1`);
  const [, fm, body] = m;
  const scalar = (key) => {
    const v = fm.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
    if (!v) return undefined;
    const raw = v[1].trim();
    return raw.startsWith('"') ? JSON.parse(raw) : raw;
  };
  const list = (key) => {
    const v = fm.match(new RegExp(`^${key}:\\n((?:[ \\t]+- .+\\n?)+)`, "m"));
    return v ? v[1].split("\n").map((l) => l.trim().replace(/^- /, "")).filter(Boolean) : [];
  };
  const tools = (scalar("tools") || "").split(",").map((t) => t.trim()).filter(Boolean);
  return {
    name: scalar("name"),
    description: scalar("description"),
    model: scalar("model"),
    tools,
    skills: list("skills"),
    body: body.trim(),
  };
}

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n?/, "").trim();
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function loadGrace() {
  const agent = parseAgentFile(AGENT_FILE);
  if (agent.name !== AGENT) throw new Error(`expected name ${AGENT}, got ${agent.name}`);

  const skillTexts = agent.skills.map((s) => {
    const p = join(SKILLS_DIR, s, "SKILL.md");
    if (!existsSync(p)) throw new Error(`skill ${s} listed by ${AGENT} not found at ${p}`);
    return { name: s, text: stripFrontmatter(readFileSync(p, "utf8")) };
  });

  const knowledgeFiles = walk(KNOWLEDGE_DIR).filter((p) => /\.(md|txt|csv)$/i.test(p));
  const knowledgeTexts = knowledgeFiles.map((p) => ({
    path: p.slice(PROJECT_ROOT.length + 1),
    text: readFileSync(p, "utf8").trim(),
  }));

  const prompt = [
    agent.body,
    "",
    "## Preloaded skills (loaded by sdk/ask-grace.mjs)",
    ...skillTexts.map((s) => `\n### Skill: ${s.name}\n\n${s.text}`),
    "",
    `## Knowledge folder contents (loaded by sdk/ask-grace.mjs from knowledge/${AGENT}/)`,
    "These files are already in your context, so you do not need to read them again.",
    ...knowledgeTexts.map((k) => `\n### File: ${k.path}\n\n${k.text}`),
    "",
    "## Running from the SDK script",
    "You are answering one question from the command line. You cannot write files or run commands: give any plan, SOP or checklist directly in your answer.",
  ].join("\n");

  const definition = {
    description: agent.description,
    prompt,
    tools: agent.tools.filter((t) => READ_ONLY_TOOLS.includes(t)),
    model: agent.model,
    maxTurns: 20,
  };
  return { agent, definition, skillTexts, knowledgeTexts };
}

// Start an SDK session without sending any message, ask it which agents it has,
// and confirm Grace is registered with the right model. No model call is made.
async function checkSdkRegistration(options) {
  async function* noMessages() { await new Promise(() => {}); }
  const q = query({ prompt: noMessages(), options });
  const timer = setTimeout(() => {
    console.log("  SDK check     : timed out (is Claude Code able to start here?)");
    process.exit(2);
  }, 60000);
  try {
    const agents = await q.supportedAgents();
    const grace = agents.find((a) => a.name === AGENT);
    if (!grace) throw new Error(`${AGENT} is not in the SDK's agent list`);
    console.log(`  SDK check     : OK — the SDK session lists ${AGENT} (model ${grace.model}) among ${agents.length} agents`);
  } catch (err) {
    console.log(`  SDK check     : FAILED — ${err.message || err}`);
    process.exitCode = 1;
  } finally {
    clearTimeout(timer);
    q.close();
  }
}

// ---------- main ----------
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const question = args.filter((a) => a !== "--dry-run").join(" ").trim();
  if (!question) {
    console.error('Usage: node ask-grace.mjs [--dry-run] "your food-safety question"');
    process.exit(1);
  }

  const { agent, definition, skillTexts, knowledgeTexts } = loadGrace();
  const options = {
    cwd: PROJECT_ROOT,
    agent: AGENT, // run Grace as the main agent (like `claude --agent food-safety-specialist`)
    agents: { [AGENT]: definition },
    model: definition.model,
    settingSources: ["project"], // loads the project's CLAUDE.md (team rules)
    allowedTools: definition.tools,
    disallowedTools: ["Write", "Edit", "NotebookEdit", "Bash", "Agent"],
    permissionMode: "dontAsk", // anything not in allowedTools is denied, never prompted
    maxTurns: definition.maxTurns,
  };

  if (dryRun) {
    console.log("Dry run: Grace loaded, no question sent to the model.\n");
    console.log(`  agent file    : ${AGENT_FILE.slice(PROJECT_ROOT.length + 1)}`);
    console.log(`  name          : ${agent.name}`);
    console.log(`  persona       : ${(agent.body.match(/\*\*Name:\*\* ([^.]+)\./) || [])[1]}`);
    console.log(`  model         : ${definition.model}`);
    console.log(`  tools         : ${definition.tools.join(", ")}`);
    console.log(`  skills        : ${skillTexts.map((s) => s.name).join(", ")}`);
    console.log(`  knowledge     : ${knowledgeTexts.map((k) => k.path).join(", ") || "(none)"}`);
    console.log(`  prompt length : ${definition.prompt.length} characters`);
    console.log(`  question      : ${question}`);
    console.log(`  API key set   : ${process.env.ANTHROPIC_API_KEY ? "yes" : "no"}`);
    await checkSdkRegistration(options);
    return;
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("ANTHROPIC_API_KEY is not set. See sdk/README.md.");
    process.exit(1);
  }

  let answer = "";
  for await (const message of query({ prompt: question, options })) {
    if (message.type === "result") {
      if (message.subtype === "success") answer = message.result;
      else {
        console.error(`Grace could not finish (${message.subtype}).`);
        process.exit(1);
      }
    }
  }
  console.log(answer);
}

// Run main() only when this file is run directly (not imported). Compare real paths,
// case-insensitively on Windows, so a drive-letter or folder-case difference
// (e.g. "c:\\users" vs "C:\\Users") does not make the script silently do nothing.
function isMainModule() {
  if (!process.argv[1]) return false;
  const norm = (p) => {
    const r = realpathSync(resolve(p));
    return process.platform === "win32" ? r.toLowerCase() : r;
  };
  try { return norm(process.argv[1]) === norm(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isMainModule()) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
