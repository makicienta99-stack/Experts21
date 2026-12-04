# How to Talk to Your Experts

This guide shows how to ask the expert team for help. Type these prompts in Claude Code from this project folder.

There are three ways to ask:

| Way | When to use it | Who answers |
|---|---|---|
| **1. One expert** | The question belongs to one area (money, menu, permits…) | That expert only |
| **2. Several experts through the orchestrator** | The question touches several areas | The `orchestrator` picks 2–8 experts, makes them work together and gives you **one** combined answer |
| **3. The whole team** | Big questions such as a business plan or a go/no-go decision | The `orchestrator` brings in every expert the question needs |

Tip: add **"and save it"** at the end of any prompt. The answer is then also saved in `docs/deliverables/`.

---

## 1. Ask one expert

Name the agent in plain words:

> Ask the **restaurant-cfo** how many customers a day we need to break even in a fast-casual restaurant with $9,000 a month in rent.

> Ask the **peruvian-executive-chef** for a 20-item lunch menu with 5 "first-time-friendly" dishes, in Spanish and English.

> Ask the **licensing-permits-specialist** for the list of permits we need to open in Sarasota, in order, with fees.

You can also @-mention the agent. Type `@` and pick it from the list:

> @"brand-strategist (agent)" give me 10 restaurant name ideas that connect with my Peruvian cotton clothing brand.

To talk to one expert for a whole session, start Claude Code as that agent:

```bash
claude --agent restaurant-cfo
```

The full list of agents and what each one does is in [`CLAUDE.md`](../CLAUDE.md) and [`expert-roster.md`](expert-roster.md).

---

## 2. Several experts through the orchestrator

Start the prompt with **"Use the orchestrator"**. The orchestrator then does five things:
1. Decides which experts the question needs.
2. Runs the independent experts at the same time.
3. Passes their findings to the experts who depend on them.
4. Settles any disagreements between experts.
5. Gives you one answer. The answer ends with a list of the experts it consulted.

The experts listed under each example are the ones the orchestrator would **probably** call. It decides the final list itself.

### Example A — Concept and location

> Use the orchestrator: Should my first Peruvian restaurant be a fast-casual pollo a la brasa place or a full-service cevichería with a pisco bar? And which area is best for it: Wesley Chapel, South St. Pete, Lakewood Ranch or Port Charlotte? Give me one recommendation with the numbers behind it.

Likely experts:
- `market-research-analyst` and `competitive-intelligence-analyst` (demand and competitors in each area)
- `site-selection-advisor` (spaces and rent)
- `concept-strategy-advisor` (which format fits)
- `restaurant-cfo` (cost and break-even for each option)
- `risk-insurance-advisor` (flood and hurricane risk)
- `lead-consultant` (final review)

### Example B — The money plan

> Use the orchestrator: How much money do I need in total to open a fast-casual Peruvian restaurant in Wesley Chapel, how should I finance it (my savings, an SBA loan, investors), and when would I pay it back? Show a low, base and high case, and save it.

Likely experts:
- `kitchen-buildout-manager` (build-out and equipment cost)
- `site-selection-advisor` (rent and lease terms)
- `restaurant-cfo` (budget, profit and loss (P&L), payback)
- `funding-sba-advisor` (loan options and package)
- `business-attorney` (personal guarantee and lease risks)

### Example C — Menu, drinks and the pisco question

> Use the orchestrator: Design our opening menu and drinks list. I want pisco sours — what license do we need, what does it change in size and cost, and is it worth it at opening or later? Make sure the ceviche is safe and every dish hits our food-cost target.

Likely experts:
- `peruvian-executive-chef` (menu)
- `beverage-pisco-director` (drinks)
- `licensing-permits-specialist` (2COP vs. 4COP-SFS license)
- `restaurant-cfo` (plate costs and margins)
- `food-safety-specialist` (raw-fish rules)
- `supply-chain-specialist` (ingredients and imports)
- `kitchen-buildout-manager` (bar and kitchen space)

### Example D — The launch plan

> Use the orchestrator: Build a 90-day launch plan for the grand opening: name and brand, social media, Google reviews, press, community events with Peruvian groups, catering, and hiring and training the staff on time. Connect it with my Peruvian cotton clothing brand. Give me a week-by-week calendar with a budget.

Likely experts:
- `brand-strategist` (name and brand)
- `social-media-manager` (social media and ads)
- `local-seo-reputation-manager` (Google and review sites)
- `pr-community-events-manager` (press and events)
- `catering-sales-manager` (catering)
- `talent-training-manager` (hiring and training)
- `operations-manager` (soft opening)
- `restaurant-cfo` (budget)

---

## 3. The whole team

To make the orchestrator use every expert a big question needs, say so clearly:

> Use the orchestrator with **the whole expert team**: write a complete business plan for my Peruvian restaurant on Florida's Gulf Coast — concept, market, competitors, location, menu, operations, staffing, permits, costs, financing, marketing, risks and a month-by-month opening timeline. Have the lead-consultant review it and give me a final go/no-go recommendation. Save it.

> Use the orchestrator and **involve every relevant expert**: review our whole plan as if you were a bank deciding whether to lend us $300,000. What are the weak points, and how do we fix each one?

For the longest work, you can make the whole session the orchestrator:

```bash
claude --agent orchestrator
```

Then ask your questions normally. Each one goes through the team.

Notes:
- The orchestrator does **not** call all 25 experts for small questions, because it only uses the ones that add value. For a business plan it uses most of them, so the answer takes longer.
- You can write in Spanish. For example: *"Usa el orquestador: ¿qué necesito para abrir en Tampa?"* The experts answer in the language you ask in.

---

## Tips for better answers

- **Give details:** city or area, concept, budget, timing. For example, "a $250K budget, opening in October 2027".
- **Say what you want back:** a table, a checklist, a calendar, a one-page memo, or something to show a bank.
- **Ask follow-ups.** For example, "Now make the low case more conservative" or "Ask the CFO to redo it with $11,000 rent".
- **Check what matters.** Fees, rents and laws change. The experts mark numbers as *verified* or *estimate*. Confirm the important ones before you sign anything, and have a licensed professional review legal, tax, insurance and loan decisions.
- **Want a new expert?** Ask the agent-architect. For example: *"Use the agent-architect to add a wine and pisco importer expert."*
