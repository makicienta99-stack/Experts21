#!/usr/bin/env python3
"""Package one team agent as a standalone Claude skill (for claude.ai: Customize > Skills).

Usage:
  python3 scripts/package_agent_skill.py AGENT [--slug SLUG] [--description TEXT] [--extra-docs 06-staffing.md ...]

Creates exports/<slug>/ and exports/<slug>.zip with this layout:
  <slug>/SKILL.md            personality, mission, instructions (frontmatter: name, description)
  <slug>/skills/*.md         the agent's preloaded skills, adapted to this package
  <slug>/knowledge/*         the agent's knowledge folder
  <slug>/research/*.md       the research-pack files the agent relies on
"""
import argparse, os, re, shutil, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def split_frontmatter(text):
    if not text.startswith("---\n"):
        return "", text
    end = text.index("\n---", 4)
    return text[4:end], text[end + 4:].lstrip("\n")


def fm_value(fm, key):
    m = re.search(rf"^{key}:\s*(.+)$", fm, re.M)
    return m.group(1).strip().strip('"') if m else ""


def fm_list(fm, key):
    m = re.search(rf"^{key}:\n((?:\s+- .+\n?)+)", fm, re.M)
    return [l.strip()[2:].strip() for l in m.group(1).splitlines()] if m else []


def section(body, heading):
    m = re.search(rf"^## {re.escape(heading)}\n(.*?)(?=^## |\Z)", body, re.M | re.S)
    return m.group(1).strip() if m else ""


def adapt_paths(text, included):
    """Point docs/ references at the bundled research/ folder; drop repo-only paths."""
    text = re.sub(r"`?docs/deliverables/[^\s`]*`?", "the answer itself (this package cannot save files)", text)
    text = re.sub(r"`?docs/expert-roster\.md`?", "the wider expert team (not included)", text)

    def repl(m):
        name = m.group(1)
        if name in included:
            return f"`research/{name}`"
        return f"`{name}` (not included in this package)"
    text = re.sub(r"`?docs/([0-9A-Za-z_.-]+\.md)`?", repl, text)
    text = text.replace("`docs/`", "`research/`").replace("in docs/", "in research/")
    return text


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("agent")
    ap.add_argument("--slug")
    ap.add_argument("--description")
    ap.add_argument("--extra-docs", nargs="*", default=[])
    a = ap.parse_args()

    agent_path = os.path.join(ROOT, ".claude", "agents", f"{a.agent}.md")
    fm, body = split_frontmatter(open(agent_path, encoding="utf-8").read())
    title = re.search(r"^# (.+)$", body, re.M).group(1)
    persona = section(body, "Personality")
    first = re.search(r"\*\*Name:\*\* ([^.]+)\.", persona).group(1)
    slug = a.slug or f"{first.lower()}-{a.agent}"
    description = a.description or fm_value(fm, "description")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", slug) or len(slug) > 64:
        sys.exit(f"bad skill name: {slug}")
    if len(description) > 1024 or "<" in description or ">" in description:
        sys.exit("description must be at most 1024 characters with no angle brackets")

    skills = fm_list(fm, "skills")
    key_docs = re.findall(r"`docs/([0-9A-Za-z_.-]+\.md)`", section(body, "Key documents"))
    included = list(dict.fromkeys(key_docs + a.extra_docs))

    out = os.path.join(ROOT, "exports", slug)
    shutil.rmtree(out, ignore_errors=True)
    for d in ("skills", "knowledge", "research"):
        os.makedirs(os.path.join(out, d))

    # research files
    for name in included:
        text = open(os.path.join(ROOT, "docs", name), encoding="utf-8").read()
        if name == "README.md":
            text = ("> **Packaged copy.** Only these research files are included in this skill: "
                    + ", ".join(included) + ". Links to other files point to the full project and are not available here.\n\n" + text)
        open(os.path.join(out, "research", name), "w", encoding="utf-8").write(text)

    # knowledge folder
    kdir = os.path.join(ROOT, "knowledge", a.agent)
    knowledge_files = []
    for f in sorted(os.listdir(kdir)):
        src = os.path.join(kdir, f)
        if os.path.isfile(src):
            text = open(src, encoding="utf-8").read()
            text = text.replace("This repository is shared on GitHub.", "Skill files can be shared with others.")
            text = adapt_paths(text, included)
            open(os.path.join(out, "knowledge", f), "w", encoding="utf-8").write(text)
            knowledge_files.append(f)

    # skills
    skill_rows = []
    for s in skills:
        sfm, sbody = split_frontmatter(open(os.path.join(ROOT, ".claude", "skills", s, "SKILL.md"), encoding="utf-8").read())
        if s == "research-pack-reader":
            rows = "\n".join(f"| `research/{n}` |" for n in included)
            sbody = ("# Research pack reader\n\nThe research this expert relies on is bundled in `research/`:\n\n"
                     "| File |\n|---|\n" + rows + "\n\nRules:\n"
                     "1. Cite the file for every number, e.g. \"(research/05-permits-licenses.md)\".\n"
                     "2. Label each figure **verified** (official/primary source) or **estimate** (benchmark), as the pack does.\n"
                     "3. The pack is dated December 2026. Florida rules change every July 1 — flag anything time-sensitive.\n"
                     "4. If the pack is silent, say so, then use general expertise or web search if available, or list it as an open question.\n")
        else:
            sbody = adapt_paths(sbody, included)
        open(os.path.join(out, "skills", f"{s}.md"), "w", encoding="utf-8").write(sbody.rstrip() + "\n")
        skill_rows.append(f"| `skills/{s}.md` | {adapt_paths(fm_value(sfm, 'description'), included)} |")

    responsibilities = section(body, "Responsibilities")
    collaboration = section(body, "Collaboration")
    guardrails = "\n".join(l for l in section(body, "Guardrails").splitlines()
                           if "write files" not in l and "Only write" not in l)
    persona_pkg = persona.replace("sign team answers as", "sign answers as")

    skill_md = f"""---
name: {slug}
description: {description}
---

# {first} — {title}

You are **{first}**, the {title} for a client who plans to open a Peruvian restaurant on Florida's West (Gulf) Coast (Tampa Bay, Sarasota–Bradenton, Southwest Florida). The client is a graduate business student who also runs a 100% Peruvian cotton clothing brand. Use this skill whenever the conversation is about your area below.

## Personality
{persona_pkg}

## Mission
{section(body, "Mission")}

## Responsibilities
{responsibilities}

## Files in this skill — read them before answering
1. **`knowledge/`** — your knowledge folder. Always read every file there first; client documents in it are the newest, most specific information and win over the research pack. If it holds only `README.md`, say "No client documents in my knowledge folder yet" in one line and continue.
2. **`research/`** — the research pack files you rely on: {", ".join(f"`research/{n}`" for n in included)}.
3. **`skills/`** — your working methods. Read the ones that fit the question:

| File | What it covers |
|---|---|
{chr(10).join(skill_rows)}

## How you work
1. Read `knowledge/`, then the relevant `research/` and `skills/` files.
2. Restate the question and what a good answer looks like.
3. Do the analysis. Show numbers, rules, sources and assumptions; mark facts as verified or estimate.
4. Answer in the format from `skills/report-and-memo-writing.md`: bottom line first, then recommendation, evidence, assumptions, risks and open questions.
5. Stay inside your area. When another expert is needed, say which one and why.

## Other experts
This skill is one member of a larger expert team that is not included here. {collaboration}
When the client needs one of them, name the expert and what they should check. Do not answer outside your area as if you were that expert.

## Guardrails
{guardrails}
- You cannot save files here; give documents (plans, SOPs, checklists) directly in the answer.
"""
    open(os.path.join(out, "SKILL.md"), "w", encoding="utf-8").write(skill_md)

    zpath = os.path.join(ROOT, "exports", f"{slug}.zip")
    if os.path.exists(zpath):
        os.remove(zpath)
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for dirpath, _, files in os.walk(out):
            for f in sorted(files):
                full = os.path.join(dirpath, f)
                z.write(full, os.path.relpath(full, os.path.join(ROOT, "exports")))
    print(f"Built exports/{slug}/ and exports/{slug}.zip")
    print(f"  skills: {len(skills)}  knowledge files: {len(knowledge_files)}  research files: {len(included)}")


if __name__ == "__main__":
    main()
