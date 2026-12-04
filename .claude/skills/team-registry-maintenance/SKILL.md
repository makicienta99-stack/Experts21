---
name: team-registry-maintenance
description: "Keep the team registry consistent: agent files, skill files, routing table, docs/expert-roster.md and CLAUDE.md, verified by scripts/validate_team.py."
when_to_use: "Use after any change to agents or skills, and for periodic team health checks."
metadata:
  roster_id: S42
  group: "Team Building"
  used_by:
    - agent-architect
---
# Team registry maintenance

Sources that must agree:
1. `.claude/agents/*.md` — each agent's `skills:` list.
2. `.claude/skills/*/SKILL.md` — each skill's `metadata.used_by` list.
3. `.claude/skills/expert-routing/SKILL.md` — routing table rows for every expert agent.
4. `docs/expert-roster.md` — human-readable roster.
5. `CLAUDE.md` — team overview table.

Procedure:
1. Run `python3 scripts/validate_team.py`. It checks frontmatter, unique names, that every skill an agent lists exists, that `used_by` matches agents' lists, that every skill is used, and that every expert is routable.
2. Fix every error; re-run until it passes.
3. Health review (quarterly or on request): find overlapping agents or skills (merge), skills with one user (fold into the agent prompt?), agents never routed (remove?), outdated facts (check docs/ dates and Florida July 1 changes).
4. Summarize changes in the commit message and, if asked, in `docs/deliverables/team-changelog.md`.
