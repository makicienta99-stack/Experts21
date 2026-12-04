#!/usr/bin/env node
// Build step: read the expert team from this repository and write two files.
//
//   src/generated/team.json          public data for the browser: each agent's name,
//                                     persona, voice, style, model, area and color.
//   server/generated/team-data.mjs   server-only data for the Netlify Function: each
//                                     agent's full system prompt (agent file + preloaded
//                                     skills + knowledge folder + research pack).
//
// Sources (relative to the repository root):
//   .claude/agents/*.md, .claude/skills/<name>/SKILL.md, knowledge/<agent>/*,
//   docs/README.md, docs/0*.md, docs/deliverables/*.md, CLAUDE.md (areas)
//
// Runs automatically before `npm run build` (the "prebuild" script).

import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(WEB, "..");
const AGENTS_DIR = join(ROOT, ".claude", "agents");
const SKILLS_DIR = join(ROOT, ".claude", "skills");
const KNOWLEDGE_DIR = join(ROOT, "knowledge");
const DOCS_DIR = join(ROOT, "docs");

const TEXT_FILE = /\.(md|markdown|txt|csv|json|ya?ml)$/i;
const MAX_FILE_CHARS = 60000; // one knowledge file larger than this is cut, with a note

// ---------- helpers ----------
function splitFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  return m ? { fm: m[1], body: m[2].trim() } : { fm: "", body: text.trim() };
}
function fmScalar(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
  if (!m) return undefined;
  const raw = m[1].trim();
  if (raw.startsWith('"')) {
    try { return JSON.parse(raw); } catch { return raw.slice(1, -1); }
  }
  return raw;
}
function fmList(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\r?\\n((?:[ \\t]+- .+\\r?\\n?)+)`, "m"));
  return m ? m[1].split(/\r?\n/).map((l) => l.trim().replace(/^- /, "")).filter(Boolean) : [];
}
function section(body, heading) {
  const m = body.match(new RegExp(`^## ${heading}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
  return m ? m[1].trim() : "";
}
function bullet(text, label) {
  const m = text.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*(.+)`));
  return m ? m[1].trim() : "";
}
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((f) => {
    if (f.startsWith(".")) return [];
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
function readText(p) {
  let t = readFileSync(p, "utf8").trim();
  if (t.length > MAX_FILE_CHARS) t = t.slice(0, MAX_FILE_CHARS) + `\n\n[... file cut at ${MAX_FILE_CHARS} characters by the web build ...]`;
  return t;
}
const rel = (p) => relative(ROOT, p).split("\\").join("/");

// ---------- areas from the CLAUDE.md team table ----------
const areas = {};
const claudeMd = existsSync(join(ROOT, "CLAUDE.md")) ? readFileSync(join(ROOT, "CLAUDE.md"), "utf8") : "";
for (const m of claudeMd.matchAll(/^\|\s*([^|]+?)\s*\|\s*`([a-z0-9-]+)`\s*\|/gm)) areas[m[2]] = m[1];
const AREA_ORDER = [
  "Team Coordination", "Business & Strategy", "Culinary & Product", "Operations", "Technical",
  "Finance", "Legal & Compliance", "People", "Marketing",
];

// ---------- research pack (shared by every agent) ----------
const researchFiles = [
  join(DOCS_DIR, "README.md"),
  ...readdirSync(DOCS_DIR).filter((f) => /^0\d.*\.md$/.test(f)).sort().map((f) => join(DOCS_DIR, f)),
  ...walk(join(DOCS_DIR, "deliverables")).filter((p) => TEXT_FILE.test(p)),
].filter(existsSync);
const research = researchFiles.map((p) => `### File: ${rel(p)}\n\n${readText(p)}`).join("\n\n---\n\n");

// ---------- skills (each stored once) ----------
const skills = {};
for (const name of readdirSync(SKILLS_DIR).sort()) {
  const p = join(SKILLS_DIR, name, "SKILL.md");
  if (existsSync(p)) skills[name] = splitFrontmatter(readFileSync(p, "utf8")).body;
}

// ---------- agents ----------
const WEB_NOTE = `## Running in the web app
You are answering in a chat window of the Experts21 web app, not in Claude Code.
- You have no tools here: you cannot read or write files, run commands, search the web or call other agents. Everything you know about this project is in this prompt: your agent file, your preloaded skills, your knowledge folder and the research pack below. Where those instructions tell you to read a file, use the copy below. Do not claim to have looked anything up.
- Your knowledge folder and the research pack are already below, so do not list them as steps. If your knowledge folder has only its README, say "No client documents in my knowledge folder yet" in one line.
- You cannot save files: give documents, plans and checklists directly in your answer.
- Answers must finish within about one minute. Keep them focused: about 700 words or less unless the client asks for more depth. Use headings, short lists and tables in Markdown.
- If the question belongs mainly to another expert, say which expert (name and agent id) the client should ask, and answer only your part.`;

const agents = [];
const prompts = {};
for (const file of readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort()) {
  const { fm, body } = splitFrontmatter(readFileSync(join(AGENTS_DIR, file), "utf8"));
  const id = fmScalar(fm, "name");
  if (!id) throw new Error(`${file}: no name in frontmatter`);
  const persona = section(body, "Personality");
  const title = (body.match(/^# (.+)$/m) || [])[1] || id;
  const skillNames = fmList(fm, "skills");
  for (const s of skillNames) if (!skills[s]) throw new Error(`${id}: skill ${s} not found`);

  const kFiles = walk(join(KNOWLEDGE_DIR, id)).filter((p) => TEXT_FILE.test(p));
  const knowledge = kFiles.map((p) => `### File: ${rel(p)}\n\n${readText(p)}`).join("\n\n---\n\n");

  agents.push({
    id,
    name: bullet(persona, "Name").replace(/\..*$/, "") || id,
    title,
    area: areas[id] || "Other",
    model: fmScalar(fm, "model") || "sonnet",
    color: fmScalar(fm, "color") || "gray",
    voice: bullet(persona, "Voice"),
    style: bullet(persona, "Working style"),
    description: fmScalar(fm, "description") || "",
    skills: skillNames,
    knowledgeFiles: kFiles.map(rel),
  });

  // Stable order, so the prompt is identical between requests and can be cached.
  prompts[id] = [
    body,
    WEB_NOTE,
    `## Your knowledge folder: knowledge/${id}/ (${kFiles.length} file${kFiles.length === 1 ? "" : "s"})\n\n${knowledge || "(empty)"}`,
    skillNames.length ? `## Your preloaded skills\n\n${skillNames.map((s) => `### Skill: ${s}\n\n${skills[s]}`).join("\n\n---\n\n")}` : "",
  ].filter(Boolean).join("\n\n");
}

agents.sort((a, b) => {
  const d = AREA_ORDER.indexOf(a.area) - AREA_ORDER.indexOf(b.area);
  return d || a.name.localeCompare(b.name);
});
if (!agents.find((a) => a.id === "orchestrator")) throw new Error("orchestrator agent not found");

// ---------- write ----------
const builtAt = new Date().toISOString();
const team = {
  builtAt,
  researchFiles: researchFiles.map(rel),
  areas: AREA_ORDER.filter((a) => agents.some((x) => x.area === a)).concat(agents.some((x) => x.area === "Other") ? ["Other"] : []),
  agents,
};
mkdirSync(join(WEB, "src", "generated"), { recursive: true });
mkdirSync(join(WEB, "server", "generated"), { recursive: true });
writeFileSync(join(WEB, "src", "generated", "team.json"), JSON.stringify(team, null, 2) + "\n");
writeFileSync(
  join(WEB, "server", "generated", "team-data.mjs"),
  `// Generated by web/scripts/build-team.mjs at ${builtAt}. Do not edit by hand.\n` +
    `export const team = ${JSON.stringify(team)};\n` +
    `export const prompts = ${JSON.stringify(prompts)};\n` +
    `export const research = ${JSON.stringify(research)};\n`,
);

const sizes = Object.values(prompts).map((p) => p.length);
console.log(`Team built: ${agents.length} agents, ${Object.keys(skills).length} skills, ${researchFiles.length} research files`);
console.log(`  knowledge files: ${agents.reduce((n, a) => n + a.knowledgeFiles.length, 0)}`);
console.log(`  prompt size: ${Math.min(...sizes)}–${Math.max(...sizes)} characters per agent + ${research.length} characters of research`);
