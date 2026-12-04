---
name: skill-authoring
description: "Create or improve Claude Code project skills in .claude/skills/[name]/SKILL.md following the official format and this team's conventions."
when_to_use: "Use when adding a new skill, splitting or merging skills, or improving a skill's content."
metadata:
  roster_id: S41
  group: "Team Building"
  used_by:
    - agent-architect
---
# Skill authoring (Claude Code skills)

Location: `.claude/skills/<skill-name>/SKILL.md` (directory name = command name `/skill-name`). Supporting files (templates, data) can sit beside SKILL.md and be referenced from it.

Frontmatter used by this team (YAML, starting on line 1):
- `name`: same as the directory name; lowercase-hyphenated; no `<` `>`.
- `description`: what it does, key use case first (description + when_to_use are cut at 1,536 characters in listings).
- `when_to_use`: trigger situations.
- `metadata`: map with `roster_id` (e.g., S12), `group`, and `used_by` (list of agent names) — kept in sync with the agents' `skills:` lists.
- Do NOT set `disable-model-invocation: true` on skills that agents preload (it blocks preloading). Use it only for manual-only workflows.
- Optional: `allowed-tools`, `context: fork` + `agent` to run as a subagent, `paths`.

Body rules (from the official docs): keep it concise — once loaded it stays in context; state what to do, not why; use checklists, tables and templates; include project-specific facts with their source file and verified/estimate label.

A good skill is reusable by several agents. Before creating one, check whether an existing skill can be extended instead.

After changes: add the skill to each user agent's `skills:` list, update `metadata.used_by`, update docs/expert-roster.md, and run `python3 scripts/validate_team.py`.
