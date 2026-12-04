#!/usr/bin/env python3
"""Validate the expert team: agents in .claude/agents, skills in .claude/skills.

Checks:
  - every file has frontmatter starting on line 1 with required fields
  - agent and skill names are unique, lowercase-hyphenated, and skill name == directory name
  - every skill an agent preloads exists and does not set disable-model-invocation
  - each skill's metadata.used_by matches the agents that preload it
  - every skill is used by at least one agent
  - every expert agent appears in the expert-routing table
  - every agent has a model (opus, sonnet, haiku, fable or inherit)
  - every agent has knowledge/<name>/README.md and its prompt tells it to read that folder
  - every agent has a ## Personality section with a first name unique in the team
  - docs/agent-brains.md lists every agent with the same model as its file
  - team size is between 10 and 50 agents
Run:  python3 scripts/validate_team.py      (exit code 1 on errors)
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AGENTS = os.path.join(ROOT, ".claude", "agents")
SKILLS = os.path.join(ROOT, ".claude", "skills")
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
COORDINATORS = {"orchestrator", "agent-architect"}
MODELS = {"opus", "sonnet", "haiku", "fable", "inherit"}
KNOWLEDGE = os.path.join(ROOT, "knowledge")
BRAINS = os.path.join(ROOT, "docs", "agent-brains.md")

def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end == -1:
        return None
    raw = text[4:end]
    try:
        import yaml  # PyYAML if available
        return yaml.safe_load(raw) or {}
    except ImportError:
        return mini_yaml(raw)

def mini_yaml(raw):
    """Tiny parser for the subset used here: scalars, lists, one level of nested maps."""
    data, key, sub = {}, None, None
    for line in raw.splitlines():
        if not line.strip():
            continue
        indent = len(line) - len(line.lstrip())
        s = line.strip()
        if s.startswith("- "):
            item = s[2:].strip().strip('"')
            target = data[key] if sub is None else data[key][sub]
            if not isinstance(target, list):
                target = []
                if sub is None: data[key] = target
                else: data[key][sub] = target
            target.append(item)
            continue
        k, _, v = s.partition(":")
        v = v.strip()
        if indent == 0:
            key, sub = k, None
            data[key] = v.strip('"') if v else {}
        else:
            sub = k
            data[key][sub] = v.strip('"') if v else []
    return data

errors, warnings = [], []
agents, skills, models, first_names = {}, {}, {}, {}

for f in sorted(os.listdir(AGENTS)):
    if not f.endswith(".md"):
        continue
    fm = frontmatter(os.path.join(AGENTS, f))
    if fm is None:
        errors.append(f"agent {f}: missing frontmatter on line 1"); continue
    name = fm.get("name")
    if not name or not fm.get("description"):
        errors.append(f"agent {f}: needs name and description"); continue
    if not NAME_RE.match(name):
        errors.append(f"agent {f}: bad name '{name}'")
    if name in agents:
        errors.append(f"agent name '{name}' is duplicated")
    tools = fm.get("tools", "")
    tools = tools if isinstance(tools, str) else ", ".join(tools)
    if "Agent" in [t.strip() for t in tools.split(",")] and name not in COORDINATORS:
        warnings.append(f"agent {name}: has the Agent tool but is not a coordinator")
    agents[name] = fm.get("skills") or []
    models[name] = fm.get("model")
    if fm.get("model") not in MODELS:
        errors.append(f"agent {name}: model '{fm.get('model')}' should be one of {sorted(MODELS)}")
    body = open(os.path.join(AGENTS, f), encoding="utf-8").read()
    if not os.path.isfile(os.path.join(KNOWLEDGE, name, "README.md")):
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")
    if f"knowledge/{name}/" not in body:
        errors.append(f"agent {name}: prompt does not tell it to read knowledge/{name}/")
    m = re.search(r"## Personality\n- \*\*Name:\*\* ([^.]+)\.", body)
    if not m:
        errors.append(f"agent {name}: missing ## Personality section with a Name")
    elif m.group(1) in first_names.values():
        errors.append(f"agent {name}: first name '{m.group(1)}' is already used")
    else:
        first_names[name] = m.group(1)

for d in sorted(os.listdir(SKILLS)):
    p = os.path.join(SKILLS, d, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skill dir {d}: missing SKILL.md"); continue
    fm = frontmatter(p)
    if fm is None:
        errors.append(f"skill {d}: missing frontmatter on line 1"); continue
    if fm.get("name", d) != d:
        errors.append(f"skill {d}: name '{fm.get('name')}' differs from directory")
    if not NAME_RE.match(d):
        errors.append(f"skill {d}: bad directory name")
    if not fm.get("description"):
        errors.append(f"skill {d}: missing description")
    if len(str(fm.get("description", "")) + str(fm.get("when_to_use", ""))) > 1536:
        warnings.append(f"skill {d}: description + when_to_use over 1,536 chars (truncated in listings)")
    skills[d] = fm

users = {s: [] for s in skills}
for a, sks in agents.items():
    if len(sks) > 32:
        errors.append(f"agent {a}: preloads {len(sks)} skills (max 32)")
    for s in sks:
        if s not in skills:
            errors.append(f"agent {a}: skill '{s}' does not exist")
            continue
        if str(skills[s].get("disable-model-invocation", "false")).lower() in ("true", "yes", "on", "1"):
            errors.append(f"agent {a}: preloads '{s}' which sets disable-model-invocation")
        users[s].append(a)

for s, fm in skills.items():
    declared = sorted(((fm.get("metadata") or {}).get("used_by")) or [])
    actual = sorted(users[s])
    if not actual:
        warnings.append(f"skill {s}: not preloaded by any agent")
    if declared != actual:
        errors.append(f"skill {s}: metadata.used_by {declared} != agents preloading it {actual}")

routing = os.path.join(SKILLS, "expert-routing", "SKILL.md")
if os.path.isfile(routing):
    table = open(routing, encoding="utf-8").read()
    for a in agents:
        if a != "orchestrator" and f"| {a} |" not in table and f" {a}" not in table:
            errors.append(f"agent {a}: not in the expert-routing table")
else:
    errors.append("expert-routing skill is missing")

if os.path.isfile(BRAINS):
    brains = open(BRAINS, encoding="utf-8").read()
    for a, mdl in models.items():
        row = re.search(r"^\| `" + re.escape(a) + r"` \|.*$", brains, re.M)
        if not row:
            errors.append(f"agent {a}: missing from docs/agent-brains.md")
        elif f"`{mdl}`" not in row.group(0):
            errors.append(f"agent {a}: docs/agent-brains.md model differs from the agent file ({mdl})")
else:
    errors.append("docs/agent-brains.md is missing")
if os.path.isdir(KNOWLEDGE):
    for d in os.listdir(KNOWLEDGE):
        if os.path.isdir(os.path.join(KNOWLEDGE, d)) and d not in agents:
            warnings.append(f"knowledge/{d}/ has no matching agent")

if not 10 <= len(agents) <= 50:
    errors.append(f"team has {len(agents)} agents; keep it between 10 and 50")

print(f"Agents: {len(agents)}   Skills: {len(skills)}")
for w in warnings: print("WARN ", w)
for e in errors: print("ERROR", e)
print("OK" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
