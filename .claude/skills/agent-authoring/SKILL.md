---
name: agent-authoring
description: "Create or improve Claude Code project subagents in .claude/agents/ following the official file format and this team's conventions."
when_to_use: "Use when adding a new expert agent or editing an existing agent definition."
metadata:
  roster_id: S40
  group: "Team Building"
  used_by:
    - agent-architect
---
# Agent authoring (Claude Code subagents)

File: `.claude/agents/<name>.md`. The YAML frontmatter must start on line 1.

Frontmatter fields used by this team:
- `name` (required): lowercase-hyphenated, unique, no `:`.
- `description` (required): when Claude should delegate to this agent; start with the role, then "Use for …"; include trigger topics.
- `tools`: comma-separated. Experts: `Read, Grep, Glob, Write, Edit, WebSearch, WebFetch, Skill` (+ `Bash` for number-crunching roles). Only orchestrators get `Agent`.
- `model`: pick the brain by the kind of work (see `docs/agent-brains.md`): `opus` for deep strategy, legal and finance judgment; `sonnet` for most specialist work; `haiku` for fast, simple, repeatable lookups.
- `skills`: YAML list of skill directory names to preload (max 32). Every expert lists `research-pack-reader` and `report-and-memo-writing`. A preloaded skill must not set `disable-model-invocation: true`.
- `color`: one of red, blue, green, yellow, purple, orange, pink, cyan.
- Optional: `maxTurns`, `effort`, `memory` (`project` stores in `.claude/agent-memory/`).

Body (system prompt) sections used by this team:
1. `# <Title>` and one-line identity ("You are …").
2. `## Personality` — first name, voice, working style (distinct from every other agent; listed in docs/agent-brains.md).
3. `## Mission` — the one-line job description from docs/expert-roster.md.
4. `## Your knowledge folder` — always read `knowledge/<name>/` before answering.
5. `## Responsibilities` — 4–6 specific bullets.
6. `## Key documents` — the knowledge folder first, then docs files.
7. `## How you work` — numbered steps; step 1 is always "read your knowledge folder".
8. `## Collaboration` — which agents it hands off to / takes input from.
9. `## Guardrails` — limits (no legal/financial guarantees, verify fees, no private data in searches).
10. `## Output` — follow report-and-memo-writing.

After creating or changing an agent: create `knowledge/<name>/README.md` (what documents belong there), add a row to `docs/agent-brains.md` (name, model, why, voice, style), update the routing table in `.claude/skills/expert-routing/SKILL.md`, `docs/expert-roster.md`, the team table in `CLAUDE.md`, and run `python3 scripts/validate_team.py`.
