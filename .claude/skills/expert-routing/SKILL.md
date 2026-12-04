---
name: expert-routing
description: "Decide which expert agents a question needs, in what order, and what each must deliver; includes the full routing table for the team."
when_to_use: "Use when receiving any question for the expert team, before delegating."
metadata:
  roster_id: S39
  group: "Orchestration"
  used_by:
    - orchestrator
---
# Expert routing

Routing table (agent → covers):
| Topic keywords | Primary agent | Usually also |
|---|---|---|
| overall plan, go/no-go, client advice | lead-consultant | concept-strategy-advisor, restaurant-cfo |
| concept, format, positioning, growth | concept-strategy-advisor | market-research-analyst, restaurant-cfo |
| demographics, demand, survey | market-research-analyst | competitive-intelligence-analyst |
| competitors, reviews, benchmarks | competitive-intelligence-analyst | local-seo-reputation-manager |
| location, site, lease terms | site-selection-advisor | restaurant-cfo, business-attorney, risk-insurance-advisor |
| menu, recipes, dishes | peruvian-executive-chef | restaurant-cfo, food-safety-specialist, supply-chain-specialist |
| drinks, bar, pisco, alcohol program | beverage-pisco-director | licensing-permits-specialist |
| food safety, HACCP, inspections | food-safety-specialist | peruvian-executive-chef |
| daily operations, service, SOPs, KPIs | operations-manager | talent-training-manager |
| suppliers, imports, inventory | supply-chain-specialist | peruvian-executive-chef |
| kitchen design, equipment, construction | kitchen-buildout-manager | licensing-permits-specialist |
| POS, online ordering, apps, website tech | restaurant-tech-specialist | social-media-manager |
| budget, P&L, break-even, pricing math | restaurant-cfo | concept-strategy-advisor |
| loans, SBA, investors | funding-sba-advisor | restaurant-cfo, business-attorney |
| bookkeeping, sales tax, payroll | accounting-tax-payroll | employment-law-advisor |
| entity, contracts, lease law, trademark | business-attorney | site-selection-advisor |
| permits, licenses, DBPR, ABT | licensing-permits-specialist | kitchen-buildout-manager |
| wages, tips, HR law, E-Verify | employment-law-advisor | talent-training-manager |
| insurance, hurricanes, risk register | risk-insurance-advisor | restaurant-cfo |
| hiring, training, retention | talent-training-manager | employment-law-advisor |
| name, brand, logo, clothing-brand tie-in | brand-strategist | social-media-manager |
| social media, ads, influencers | social-media-manager | brand-strategist |
| Google reviews, listings, SEO | local-seo-reputation-manager | social-media-manager |
| press, community, events | pr-community-events-manager | catering-sales-manager |
| catering, corporate, private events | catering-sales-manager | peruvian-executive-chef |
| new agent or skill, improve the team | agent-architect | — |

Rules:
1. Pick the fewest experts that fully cover the question (usually 2–5); never call all 25.
2. Order by dependency: facts first (research), then design (chef, site), then numbers (CFO), then legal/risk checks, then marketing.
3. Independent experts run in parallel; dependent ones get the earlier outputs in their prompt.
4. Give each expert a self-contained brief: the client question, its sub-question, relevant docs files, constraints, required output format, and other experts' findings it must consider.
