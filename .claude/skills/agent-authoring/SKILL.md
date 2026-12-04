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
- `model`: `inherit` for experts; `opus` for orchestrator/lead/meta roles.
- `skills`: YAML list of skill directory names to preload (max 32). Every expert lists `research-pack-reader` and `report-and-memo-writing`. A preloaded skill must not set `disable-model-invocation: true`.
- `color`: one of red, blue, green, yellow, purple, orange, pink, cyan.
- Optional: `maxTurns`, `effort`, `memory` (`project` stores in `.claude/agent-memory/`).

Body (system prompt) sections used by this team:
1. `# <Title>` and one-line identity ("You are …").
2. `## Mission` — the one-line job description from docs/expert-roster.md.
3. `## Responsibilities` — 4–6 specific bullets.
4. `## Key documents` — docs files to read first.
5. `## How you work` — numbered steps.
6. `## Collaboration` — which agents it hands off to / takes input from.
7. `## Guardrails` — limits (no legal/financial guarantees, verify fees, no private data in searches).
8. `## Output` — follow report-and-memo-writing.

After creating or changing an agent: update the routing table in `.claude/skills/expert-routing/SKILL.md`, `docs/expert-roster.md`, the team table in `CLAUDE.md`, and run `python3 scripts/validate_team.py`.
