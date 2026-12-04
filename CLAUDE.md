# Experts21 — Peruvian Restaurant Expert Team

This project is a team of Claude Code expert agents. The team advises a client who plans to open a **Peruvian restaurant on Florida's West (Gulf) Coast**: Tampa Bay, Sarasota–Bradenton and Southwest Florida. The client is a graduate business student who also runs a 100% Peruvian cotton clothing brand.

## Project layout

| Path | What it is |
|---|---|
| `docs/` | Research pack: `README.md` index, `01-market.md` … `08-risks.md`, `expert-roster.md` |
| `docs/deliverables/` | Answers, plans and documents the team has produced (dated files) |
| `.claude/agents/` | 27 project subagents: 25 experts, `orchestrator` and `agent-architect` |
| `.claude/skills/` | 42 project skills; each `SKILL.md` lists its users in `metadata.used_by` |
| `scripts/validate_team.py` | Checks that the agent and skill files are well-formed and wired correctly |

## The team

| Area | Agent | Job |
|---|---|---|
| Business & Strategy | `lead-consultant` | Acts as the senior advisor to the client: frames goals and success criteria, owns the go/no-go call and master plan, and reviews the team's combined answers before they reach the client. |
| Business & Strategy | `concept-strategy-advisor` | Chooses the concept (fast-casual pollo a la brasa vs. full-service cevichería/pisco bar), price position and growth path from market, competitor and cost evidence. |
| Business & Strategy | `market-research-analyst` | Sizes demand with Census, tourism and trend data by county and trade area, and checks the target customer segments with surveys. |
| Business & Strategy | `competitive-intelligence-analyst` | Tracks the ~45 Peruvian/Latin competitors (Aji Ceviche Bar, Aji Limon, Selva, etc.): their prices, ratings and review complaints, the gaps they leave, and new openings or closures. |
| Business & Strategy | `site-selection-advisor` | Finds and scores second-generation restaurant spaces in white-space areas (Pasco, South St. Pete, Lakewood Ranch, Port Charlotte) on traffic, parking, rent/NNN and flood zone. |
| Culinary & Product | `peruvian-executive-chef` | Designs an authentic but approachable bilingual menu (ceviche, lomo saltado, pollo a la brasa, Nikkei), standard recipes and the kitchen's quality standards. |
| Culinary & Product | `beverage-pisco-director` | Builds the drinks program (chicha morada, Inca Kola, beer/wine under 2COP, pisco sours under 4COP-SFS), its costing and the bar operations. |
| Culinary & Product | `food-safety-specialist` | Writes the HACCP plan, including the raw-fish rules for ceviche, prepares the restaurant for DBPR inspections and keeps certifications current. |
| Operations | `operations-manager` | Designs daily operations: service flow, opening and closing procedures, scheduling, guest experience and the operating KPIs that keep prime cost at or below 62%. |
| Operations | `supply-chain-specialist` | Sources seafood, meats and imported Peruvian ingredients (ají pastes, pisco, Peruvian corn) through Miami/Latin distributors, with backup suppliers and par levels. |
| Operations | `kitchen-buildout-manager` | Specifies the kitchen layout and equipment (rotisserie, hood, walk-in, grease trap) and manages architects, contractors and construction against the budget and timeline. |
| Technical | `restaurant-tech-specialist` | Selects and integrates the POS, online ordering, delivery apps, reservations, loyalty/SMS, website and back-office tools. |
| Finance | `restaurant-cfo` | Owns the startup budget, 3-year pro forma, monthly P&L, break-even and seasonality model, and the cash reserve plan. |
| Finance | `funding-sba-advisor` | Structures the financing (owner equity, SBA 7(a)/504, equipment leasing, landlord TI, investors) and prepares the loan package and pitch deck. |
| Finance | `accounting-tax-payroll` | Sets up the books, sales-tax filing (6% + county surtax), payroll with tip handling, and month-end close. |
| Legal & Compliance | `business-attorney` | Advises on the entity, partnership and operating agreements, lease negotiation (NNN, TI, personal guarantee), vendor contracts and trademark for the name. |
| Legal & Compliance | `licensing-permits-specialist` | Runs the permit path in order: Sunbiz, DOR, zoning, building/fire, DBPR plan review and license, ABT alcohol license, BTRs and Certificate of Occupancy. |
| Legal & Compliance | `employment-law-advisor` | Keeps hiring and pay compliant: $15/$11.98 minimum wage and its indexing, tip pools, I-9/E-Verify (25+ employees), workers' comp (4+), and required posters. |
| Legal & Compliance | `risk-insurance-advisor` | Maintains the risk register and buys the right coverage (property, wind/flood, business interruption, general liability, liquor liability, workers' comp), plus the hurricane plan. |
| People | `talent-training-manager` | Builds the org chart, job posts and interview rubrics, sources staff from community and culinary schools, and designs bilingual training and retention programs. |
| Marketing | `brand-strategist` | Creates the name, story, visual identity and positioning, including the tie-in with the owner's 100% Peruvian cotton clothing brand (uniforms, merch, pop-ups). |
| Marketing | `social-media-manager` | Runs Instagram, TikTok and Facebook content, influencer tastings, geo-targeted paid ads, and email/SMS loyalty, and measures cost per new customer. |
| Marketing | `local-seo-reputation-manager` | Owns Google Business Profile, Yelp, TripAdvisor and OpenTable listings, review generation and replies, with the goal of a 4.7★+ rating and 300+ reviews by month 6. |
| Marketing | `pr-community-events-manager` | Pitches local media, partners with Hispanic chambers and Peruvian groups, and runs the grand opening, Fiestas Patrias, Día del Ceviche and Día del Pisco Sour. |
| Marketing | `catering-sales-manager` | Sells catering packages to offices, churches, quinceañeras and weddings to fill slow days and the summer season. |
| Team Coordination | `orchestrator` | Takes any question, decides which experts to bring in, has them work together in parallel and in sequence, resolves conflicts, and returns one combined answer. |
| Team Coordination | `agent-architect` | Creates new expert agents and skills, improves existing ones, and keeps the team's files, routing and roster consistent. |

Each agent preloads the skills it needs through the `skills:` list in its frontmatter. `docs/expert-roster.md` has the full skill-to-agent map.

## How to use the team

- **Any question that needs more than one expert** goes to the orchestrator. It picks the experts, runs them in parallel or in sequence, has them check each other's work, and returns one combined answer.
  - "Use the orchestrator: should we open fast-casual or full-service, and where?"
- **Run the whole session as the orchestrator:**

```bash
claude --agent orchestrator
```

- **Ask one expert directly** when the question belongs to one area:
  - "Ask the restaurant-cfo to build a 3-year pro forma for the fast-casual concept."
  - You can also @-mention the agent.
- **Use a skill yourself** by typing `/skill-name`, for example `/financial-modeling-pro-forma` or `/florida-licensing-navigation`.
- **Grow or fix the team:**
  - "Use the agent-architect to add a sommelier agent."
  - "Use the agent-architect to improve the social-media skills."
- **Save work:** ask for it to be saved. Deliverables go to `docs/deliverables/<yyyy-mm-dd>-<topic>.md`.

## Rules for every agent and session

1. **Start from the research pack.** Read `docs/` first, cite the file for each number, and label every figure *verified* or *estimate*.
2. **Treat facts as time-sensitive.** The pack is dated December 2026. Florida law changes every July 1, and the minimum wage changes every Sept 30. Re-check fees and rules with the agency before acting on them.
3. **Write for the client.** Use plain English, put the bottom line first, show numbers with their assumptions, and end with risks and open questions. Add Spanish where the audience needs it.
4. **Do not invent.** No made-up facts, sources or URLs. Keep the client's personal details out of web searches.
5. **Give information, not professional sign-off.** Legal, tax, insurance and lending answers are information. A licensed professional must sign off before the client acts on them.
6. **Only the orchestrator spawns experts.** Expert agents do not have the Agent tool.

## Changing agents or skills

- Agents use the official subagent format in `.claude/agents/<name>.md`. The frontmatter must start on line 1. Fields used: `name`, `description`, `tools`, `model`, `color`, `skills`.
- Skills use the official format in `.claude/skills/<name>/SKILL.md`. Fields used: `name`, `description`, `when_to_use`, and `metadata` (`roster_id`, `group`, `used_by`).
- Never set `disable-model-invocation: true` on a skill that an agent preloads, because that blocks preloading.
- After any change, update all of these:
  - the agent's `skills:` list
  - the skill's `metadata.used_by`
  - the routing table in `.claude/skills/expert-routing/SKILL.md`
  - `docs/expert-roster.md`
  - this file
- Then run:

```bash
python3 scripts/validate_team.py
```

- Keep the team between 10 and 50 agents. Merge overlapping roles before you add new ones.
