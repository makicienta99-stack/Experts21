# Expert Roster — Peruvian Restaurant, Florida Gulf Coast

This file lists the expert agents (built as Claude Code subagents in `.claude/agents/`) and their skills (in `.claude/skills/`). It is built on the research pack in this folder (see [README.md](README.md)).
Each **agent** is one role. Each **skill** is one capability that can be reused, so the same skill can be shared by several agents.

**27 agents · 42 skills**

## 1. Agents

The *Key docs* column lists the files in this folder each agent depends on most (01 = market … 08 = risks).


### Business & Strategy

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A01 | **Lead Consultant** | `lead-consultant` | Acts as the senior advisor to the client: frames goals and success criteria, owns the go/no-go call and master plan, and reviews the team's combined answers before they reach the client. | README |
| A02 | **Concept & Business Strategy Advisor** | `concept-strategy-advisor` | Chooses the concept (fast-casual pollo a la brasa vs. full-service cevichería/pisco bar), price position and growth path from market, competitor and cost evidence. | 01, 02, 03, 04 |
| A03 | **Market Research & Demographics Analyst** | `market-research-analyst` | Sizes demand with Census, tourism and trend data by county and trade area, and checks the target customer segments with surveys. | 01, 02 |
| A04 | **Competitive Intelligence Analyst** | `competitive-intelligence-analyst` | Tracks the ~45 Peruvian/Latin competitors (Aji Ceviche Bar, Aji Limon, Selva, etc.): their prices, ratings and review complaints, the gaps they leave, and new openings or closures. | 03 |
| A05 | **Site Selection & Commercial Real Estate Advisor** | `site-selection-advisor` | Finds and scores second-generation restaurant spaces in white-space areas (Pasco, South St. Pete, Lakewood Ranch, Port Charlotte) on traffic, parking, rent/NNN and flood zone. | 01, 03, 04, 08 |

### Culinary & Product

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A06 | **Peruvian Executive Chef & Menu Developer** | `peruvian-executive-chef` | Designs an authentic but approachable bilingual menu (ceviche, lomo saltado, pollo a la brasa, Nikkei), standard recipes and the kitchen's quality standards. | 02, 03, 04 |
| A07 | **Beverage & Pisco Bar Program Director** | `beverage-pisco-director` | Builds the drinks program (chicha morada, Inca Kola, beer/wine under 2COP, pisco sours under 4COP-SFS), its costing and the bar operations. | 04, 05 |
| A08 | **Food Safety & Sanitation Specialist** | `food-safety-specialist` | Writes the HACCP plan, including the raw-fish rules for ceviche, prepares the restaurant for DBPR inspections and keeps certifications current. | 05, 08 |

### Operations

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A09 | **Restaurant Operations Manager (GM advisor)** | `operations-manager` | Designs daily operations: service flow, opening and closing procedures, scheduling, guest experience and the operating KPIs that keep prime cost at or below 62%. | 04, 06, 08 |
| A10 | **Supply Chain & Procurement Specialist** | `supply-chain-specialist` | Sources seafood, meats and imported Peruvian ingredients (ají pastes, pisco, Peruvian corn) through Miami/Latin distributors, with backup suppliers and par levels. | 04, 08 |
| A11 | **Kitchen Design & Build-out Manager** | `kitchen-buildout-manager` | Specifies the kitchen layout and equipment (rotisserie, hood, walk-in, grease trap) and manages architects, contractors and construction against the budget and timeline. | 04, 05 |

### Technical

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A12 | **Restaurant Technology Specialist** | `restaurant-tech-specialist` | Selects and integrates the POS, online ordering, delivery apps, reservations, loyalty/SMS, website and back-office tools. | 04, 07 |

### Finance

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A13 | **Restaurant Finance Analyst (CFO)** | `restaurant-cfo` | Owns the startup budget, 3-year pro forma, monthly P&L, break-even and seasonality model, and the cash reserve plan. | 04, 08 |
| A14 | **Funding & SBA Lending Advisor** | `funding-sba-advisor` | Structures the financing (owner equity, SBA 7(a)/504, equipment leasing, landlord TI, investors) and prepares the loan package and pitch deck. | 04 |
| A15 | **Accounting, Tax & Payroll Specialist** | `accounting-tax-payroll` | Sets up the books, sales-tax filing (6% + county surtax), payroll with tip handling, and month-end close. | 04, 05, 06 |

### Legal & Compliance

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A16 | **Business & Real Estate Attorney** | `business-attorney` | Advises on the entity, partnership and operating agreements, lease negotiation (NNN, TI, personal guarantee), vendor contracts and trademark for the name. | 04, 05, 08 |
| A17 | **Licensing & Permits Specialist** | `licensing-permits-specialist` | Runs the permit path in order: Sunbiz, DOR, zoning, building/fire, DBPR plan review and license, ABT alcohol license, BTRs and Certificate of Occupancy. | 05 |
| A18 | **Employment Law & HR Compliance Advisor** | `employment-law-advisor` | Keeps hiring and pay compliant: $15/$11.98 minimum wage and its indexing, tip pools, I-9/E-Verify (25+ employees), workers' comp (4+), and required posters. | 05, 06 |
| A19 | **Risk Management & Insurance Advisor** | `risk-insurance-advisor` | Maintains the risk register and buys the right coverage (property, wind/flood, business interruption, general liability, liquor liability, workers' comp), plus the hurricane plan. | 04, 08 |

### People

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A20 | **Talent Acquisition & Training Manager** | `talent-training-manager` | Builds the org chart, job posts and interview rubrics, sources staff from community and culinary schools, and designs bilingual training and retention programs. | 06 |

### Marketing

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A21 | **Brand Strategist & Creative Director** | `brand-strategist` | Creates the name, story, visual identity and positioning, including the tie-in with the owner's 100% Peruvian cotton clothing brand (uniforms, merch, pop-ups). | 02, 07 |
| A22 | **Digital & Social Media Marketing Manager** | `social-media-manager` | Runs Instagram, TikTok and Facebook content, influencer tastings, geo-targeted paid ads, and email/SMS loyalty, and measures cost per new customer. | 02, 07 |
| A23 | **Local SEO & Reputation Manager** | `local-seo-reputation-manager` | Owns Google Business Profile, Yelp, TripAdvisor and OpenTable listings, review generation and replies, with the goal of a 4.7★+ rating and 300+ reviews by month 6. | 03, 07, 08 |
| A24 | **PR, Community & Events Manager** | `pr-community-events-manager` | Pitches local media, partners with Hispanic chambers and Peruvian groups, and runs the grand opening, Fiestas Patrias, Día del Ceviche and Día del Pisco Sour. | 02, 07 |
| A25 | **Catering & B2B Sales Manager** | `catering-sales-manager` | Sells catering packages to offices, churches, quinceañeras and weddings to fill slow days and the summer season. | 02, 04, 07, 08 |

### Team Coordination

| ID | Role | Agent file | One-line job description | Key docs |
|---|---|---|---|---|
| A26 | **Orchestrator** | `orchestrator` | Takes any question, decides which experts to bring in, has them work together in parallel and in sequence, resolves conflicts, and returns one combined answer. | README |
| A27 | **Agent Architect (meta agent)** | `agent-architect` | Creates new expert agents and skills, improves existing ones, and keeps the team's files, routing and roster consistent. | README |

## 2. Skills and the agents that use them

A skill marked **All** is used by every agent.


### Cross-cutting

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S01 | `research-pack-reader` | Read the docs/ research pack, tell verified figures from estimates, and cite the source file. | **All (A01–A27)** |
| S02 | `report-and-memo-writing` | Write clear memos: an executive summary, the recommendation, its assumptions and the open questions. | **All (A01–A27)** |
| S03 | `web-research-and-verification` | Find current facts on the web (fees, rents, wages, rules) and check them against primary sources. | A02 Concept & Business Strategy Advisor, A03 Market Research & Demographics Analyst, A04 Competitive Intelligence Analyst, A05 Site Selection & Commercial Real Estate Advisor, A10 Supply Chain & Procurement Specialist, A14 Funding & SBA Lending Advisor, A16 Business & Real Estate Attorney, A17 Licensing & Permits Specialist, A18 Employment Law & HR Compliance Advisor, A19 Risk Management & Insurance Advisor, A20 Talent Acquisition & Training Manager, A23 Local SEO & Reputation Manager, A24 PR, Community & Events Manager, A27 Agent Architect (meta agent) |
| S04 | `project-planning-and-timeline` | Build the critical path, milestones and Gantt from lease signing to opening (6–9 months). | A01 Lead Consultant, A09 Restaurant Operations Manager (GM advisor), A11 Kitchen Design & Build-out Manager, A17 Licensing & Permits Specialist, A24 PR, Community & Events Manager |
| S05 | `decision-facilitation` | Combine advice from several experts, weigh the trade-offs and present the options to the client. | A01 Lead Consultant, A02 Concept & Business Strategy Advisor, A26 Orchestrator |
| S06 | `bilingual-communication` | Write and review content in Spanish and English: menus, manuals, posts and signage. | A06 Peruvian Executive Chef & Menu Developer, A09 Restaurant Operations Manager (GM advisor), A20 Talent Acquisition & Training Manager, A22 Digital & Social Media Marketing Manager, A24 PR, Community & Events Manager, A25 Catering & B2B Sales Manager |

### Research & Analysis

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S07 | `census-demographic-analysis` | Pull and read Census ACS data (population, Hispanic/Peruvian origin, income) by county and tract. | A02 Concept & Business Strategy Advisor, A03 Market Research & Demographics Analyst, A05 Site Selection & Commercial Real Estate Advisor, A21 Brand Strategist & Creative Director |
| S08 | `trade-area-and-site-analysis` | Score sites on 3- and 5-mile radius demographics, traffic counts, parking, visibility, co-tenants and FEMA flood zone. | A03 Market Research & Demographics Analyst, A04 Competitive Intelligence Analyst, A05 Site Selection & Commercial Real Estate Advisor, A13 Restaurant Finance Analyst (CFO), A19 Risk Management & Insurance Advisor |
| S09 | `competitor-mapping-and-review-mining` | Map competitors on Google Maps, Yelp and TripAdvisor; pull ratings and prices; mine 1–3★ reviews for weaknesses. | A02 Concept & Business Strategy Advisor, A04 Competitive Intelligence Analyst, A06 Peruvian Executive Chef & Menu Developer, A22 Digital & Social Media Marketing Manager, A23 Local SEO & Reputation Manager |
| S10 | `customer-survey-and-personas` | Design and analyze surveys (including the clothing brand's followers) and keep customer personas up to date. | A02 Concept & Business Strategy Advisor, A03 Market Research & Demographics Analyst, A21 Brand Strategist & Creative Director, A22 Digital & Social Media Marketing Manager |

### Finance

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S11 | `financial-modeling-pro-forma` | Build the startup budget, 3-year P&L, break-even, cash flow and monthly seasonality scenarios. | A01 Lead Consultant, A02 Concept & Business Strategy Advisor, A05 Site Selection & Commercial Real Estate Advisor, A09 Restaurant Operations Manager (GM advisor), A13 Restaurant Finance Analyst (CFO), A14 Funding & SBA Lending Advisor |
| S12 | `recipe-costing-and-menu-engineering` | Cost each plate and drink, set prices to the target margin, and rank items by popularity and profit. | A06 Peruvian Executive Chef & Menu Developer, A07 Beverage & Pisco Bar Program Director, A10 Supply Chain & Procurement Specialist, A13 Restaurant Finance Analyst (CFO) |
| S13 | `labor-modeling-and-scheduling` | Model labor at 30–34% of sales, build staffing grids by daypart and season, and track hours against sales. | A09 Restaurant Operations Manager (GM advisor), A13 Restaurant Finance Analyst (CFO), A15 Accounting, Tax & Payroll Specialist, A20 Talent Acquisition & Training Manager |
| S14 | `funding-package-preparation` | Prepare the SBA loan application, investor pitch deck, use-of-funds table and personal financial statements. | A13 Restaurant Finance Analyst (CFO), A14 Funding & SBA Lending Advisor, A16 Business & Real Estate Attorney |
| S15 | `bookkeeping-tax-payroll` | Set up the chart of accounts and handle sales-tax filing, payroll, tip reporting and month-end close. | A13 Restaurant Finance Analyst (CFO), A15 Accounting, Tax & Payroll Specialist, A18 Employment Law & HR Compliance Advisor |
| S16 | `lease-analysis-and-negotiation` | Compare leases on base rent, NNN, TI allowance, free-rent months, escalations and personal guarantee. | A05 Site Selection & Commercial Real Estate Advisor, A13 Restaurant Finance Analyst (CFO), A16 Business & Real Estate Attorney |

### Legal & Compliance

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S17 | `florida-licensing-navigation` | Know the DBPR food service license and plan review, Sunbiz, DOR, county/city BTRs, CO and inspections. | A07 Beverage & Pisco Bar Program Director, A08 Food Safety & Sanitation Specialist, A11 Kitchen Design & Build-out Manager, A16 Business & Real Estate Attorney, A17 Licensing & Permits Specialist |
| S18 | `alcohol-beverage-law` | Choose between the 2COP, 4COP-SFS and quota licenses; know the SFS requirements (2,000 sq ft, 120 seats, 51% food) and responsible-vendor rules. | A07 Beverage & Pisco Bar Program Director, A16 Business & Real Estate Attorney, A17 Licensing & Permits Specialist, A19 Risk Management & Insurance Advisor |
| S19 | `contract-and-trademark-review` | Review leases, vendor, delivery-app and tech contracts, and clear the restaurant name for trademark and Sunbiz. | A10 Supply Chain & Procurement Specialist, A12 Restaurant Technology Specialist, A16 Business & Real Estate Attorney, A21 Brand Strategist & Creative Director |
| S20 | `employment-wage-compliance` | Apply Florida minimum and tipped wage, FLSA tip-pool rules, I-9/E-Verify, workers' comp and required postings. | A09 Restaurant Operations Manager (GM advisor), A15 Accounting, Tax & Payroll Specialist, A18 Employment Law & HR Compliance Advisor, A20 Talent Acquisition & Training Manager |
| S21 | `food-safety-haccp` | Write the HACCP plan, set raw-fish/parasite-destruction rules, keep temperature logs, and prepare for DBPR inspections and certified-manager rules. | A06 Peruvian Executive Chef & Menu Developer, A08 Food Safety & Sanitation Specialist, A09 Restaurant Operations Manager (GM advisor), A10 Supply Chain & Procurement Specialist, A20 Talent Acquisition & Training Manager |
| S22 | `risk-and-insurance-assessment` | Keep a risk register (likelihood × impact) and plan coverage, hurricane response and business continuity. | A01 Lead Consultant, A05 Site Selection & Commercial Real Estate Advisor, A09 Restaurant Operations Manager (GM advisor), A13 Restaurant Finance Analyst (CFO), A19 Risk Management & Insurance Advisor |

### Operations

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S23 | `sop-and-checklist-writing` | Write standard operating procedures, opening and closing checklists and station guides. | A06 Peruvian Executive Chef & Menu Developer, A07 Beverage & Pisco Bar Program Director, A08 Food Safety & Sanitation Specialist, A09 Restaurant Operations Manager (GM advisor), A11 Kitchen Design & Build-out Manager, A12 Restaurant Technology Specialist, A20 Talent Acquisition & Training Manager |
| S24 | `kitchen-layout-and-equipment-spec` | Design the work flow and stations, specify equipment and its utility needs, and use the second-gen space's existing equipment where possible. | A06 Peruvian Executive Chef & Menu Developer, A08 Food Safety & Sanitation Specialist, A09 Restaurant Operations Manager (GM advisor), A11 Kitchen Design & Build-out Manager |
| S25 | `construction-and-permit-management` | Manage contractors, bids, change orders and inspections, and keep the build-out budget and schedule under control. | A05 Site Selection & Commercial Real Estate Advisor, A11 Kitchen Design & Build-out Manager, A17 Licensing & Permits Specialist |
| S26 | `sourcing-and-inventory-management` | Select suppliers (including imports), set par levels, ordering cadence, receiving checks and waste tracking. | A06 Peruvian Executive Chef & Menu Developer, A07 Beverage & Pisco Bar Program Director, A10 Supply Chain & Procurement Specialist, A13 Restaurant Finance Analyst (CFO) |
| S27 | `restaurant-tech-stack` | Compare and set up the POS, online ordering, delivery integrations, reservations, loyalty and analytics. | A09 Restaurant Operations Manager (GM advisor), A12 Restaurant Technology Specialist, A22 Digital & Social Media Marketing Manager, A23 Local SEO & Reputation Manager, A25 Catering & B2B Sales Manager |

### Culinary

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S28 | `peruvian-cuisine-knowledge` | Know Peruvian dishes, ingredients, regional styles, Nikkei/Chifa, substitutes for hard-to-get items and cultural dates. | A02 Concept & Business Strategy Advisor, A06 Peruvian Executive Chef & Menu Developer, A07 Beverage & Pisco Bar Program Director, A10 Supply Chain & Procurement Specialist, A21 Brand Strategist & Creative Director, A24 PR, Community & Events Manager |
| S29 | `recipe-standardization` | Write recipe cards with weights, yields, plating photos and allergen notes so quality stays consistent. | A06 Peruvian Executive Chef & Menu Developer, A07 Beverage & Pisco Bar Program Director, A08 Food Safety & Sanitation Specialist |

### People

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S30 | `recruiting-and-interviewing` | Write job posts, scoring rubrics and interview guides, and source staff from the community, schools and CareerSource. | A06 Peruvian Executive Chef & Menu Developer, A09 Restaurant Operations Manager (GM advisor), A20 Talent Acquisition & Training Manager |
| S31 | `training-program-design` | Build bilingual onboarding and food-handler, service and bar training, plus retention programs. | A07 Beverage & Pisco Bar Program Director, A08 Food Safety & Sanitation Specialist, A09 Restaurant Operations Manager (GM advisor), A20 Talent Acquisition & Training Manager |

### Marketing

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S32 | `brand-identity-and-positioning` | Develop the name, story, visual identity and positioning, and plan co-branding with the Peruvian cotton clothing brand. | A02 Concept & Business Strategy Advisor, A21 Brand Strategist & Creative Director, A22 Digital & Social Media Marketing Manager, A24 PR, Community & Events Manager |
| S33 | `social-content-creation` | Plan and write Instagram, TikTok and Facebook content: reels, captions, a content calendar and creator collaborations. | A06 Peruvian Executive Chef & Menu Developer, A21 Brand Strategist & Creative Director, A22 Digital & Social Media Marketing Manager, A24 PR, Community & Events Manager |
| S34 | `local-seo-and-reputation` | Optimize Google Business Profile and listings, generate reviews and write reply playbooks. | A04 Competitive Intelligence Analyst, A22 Digital & Social Media Marketing Manager, A23 Local SEO & Reputation Manager |
| S35 | `paid-ads-and-marketing-analytics` | Run geo-targeted ads, set budgets, track attribution, and measure cost per new customer and repeat rate. | A13 Restaurant Finance Analyst (CFO), A22 Digital & Social Media Marketing Manager, A23 Local SEO & Reputation Manager |
| S36 | `pr-and-community-partnerships` | Write media pitches and press kits, and build partnerships with Hispanic chambers and Peruvian associations. | A21 Brand Strategist & Creative Director, A24 PR, Community & Events Manager, A25 Catering & B2B Sales Manager |
| S37 | `event-planning` | Plan the soft opening, grand opening and cultural events: run-of-show, staffing and budget. | A07 Beverage & Pisco Bar Program Director, A09 Restaurant Operations Manager (GM advisor), A24 PR, Community & Events Manager, A25 Catering & B2B Sales Manager |
| S38 | `b2b-sales-and-catering-proposals` | Build catering menus and packages, write proposals and follow up with leads. | A13 Restaurant Finance Analyst (CFO), A24 PR, Community & Events Manager, A25 Catering & B2B Sales Manager |

### Orchestration

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S39 | `expert-routing` | Decide which experts a question needs, in what order, and what each must deliver (holds the team routing table). | A26 Orchestrator |

### Team Building

| ID | Skill | What it does | Used by |
|---|---|---|---|
| S40 | `agent-authoring` | Create or improve Claude Code subagent files in .claude/agents/ using the official format and team conventions. | A27 Agent Architect (meta agent) |
| S41 | `skill-authoring` | Create or improve Claude Code skill files in .claude/skills/ using the official format and team conventions. | A27 Agent Architect (meta agent) |
| S42 | `team-registry-maintenance` | Keep agents, skills, routing table, roster and CLAUDE.md consistent; run scripts/validate_team.py. | A27 Agent Architect (meta agent) |

## 3. Skills by agent

The same mapping, seen from each agent. Use this view when you build each agent. Every agent also uses S01 `research-pack-reader` and S02 `report-and-memo-writing`, so those two are left out of the list below.

| ID | Agent | Skills |
|---|---|---|
| A01 | Lead Consultant | S04 `project-planning-and-timeline`, S05 `decision-facilitation`, S11 `financial-modeling-pro-forma`, S22 `risk-and-insurance-assessment` |
| A02 | Concept & Business Strategy Advisor | S03 `web-research-and-verification`, S05 `decision-facilitation`, S07 `census-demographic-analysis`, S09 `competitor-mapping-and-review-mining`, S10 `customer-survey-and-personas`, S11 `financial-modeling-pro-forma`, S28 `peruvian-cuisine-knowledge`, S32 `brand-identity-and-positioning` |
| A03 | Market Research & Demographics Analyst | S03 `web-research-and-verification`, S07 `census-demographic-analysis`, S08 `trade-area-and-site-analysis`, S10 `customer-survey-and-personas` |
| A04 | Competitive Intelligence Analyst | S03 `web-research-and-verification`, S08 `trade-area-and-site-analysis`, S09 `competitor-mapping-and-review-mining`, S34 `local-seo-and-reputation` |
| A05 | Site Selection & Commercial Real Estate Advisor | S03 `web-research-and-verification`, S07 `census-demographic-analysis`, S08 `trade-area-and-site-analysis`, S11 `financial-modeling-pro-forma`, S16 `lease-analysis-and-negotiation`, S22 `risk-and-insurance-assessment`, S25 `construction-and-permit-management` |
| A06 | Peruvian Executive Chef & Menu Developer | S06 `bilingual-communication`, S09 `competitor-mapping-and-review-mining`, S12 `recipe-costing-and-menu-engineering`, S21 `food-safety-haccp`, S23 `sop-and-checklist-writing`, S24 `kitchen-layout-and-equipment-spec`, S26 `sourcing-and-inventory-management`, S28 `peruvian-cuisine-knowledge`, S29 `recipe-standardization`, S30 `recruiting-and-interviewing`, S33 `social-content-creation` |
| A07 | Beverage & Pisco Bar Program Director | S12 `recipe-costing-and-menu-engineering`, S17 `florida-licensing-navigation`, S18 `alcohol-beverage-law`, S23 `sop-and-checklist-writing`, S26 `sourcing-and-inventory-management`, S28 `peruvian-cuisine-knowledge`, S29 `recipe-standardization`, S31 `training-program-design`, S37 `event-planning` |
| A08 | Food Safety & Sanitation Specialist | S17 `florida-licensing-navigation`, S21 `food-safety-haccp`, S23 `sop-and-checklist-writing`, S24 `kitchen-layout-and-equipment-spec`, S29 `recipe-standardization`, S31 `training-program-design` |
| A09 | Restaurant Operations Manager (GM advisor) | S04 `project-planning-and-timeline`, S06 `bilingual-communication`, S11 `financial-modeling-pro-forma`, S13 `labor-modeling-and-scheduling`, S20 `employment-wage-compliance`, S21 `food-safety-haccp`, S22 `risk-and-insurance-assessment`, S23 `sop-and-checklist-writing`, S24 `kitchen-layout-and-equipment-spec`, S27 `restaurant-tech-stack`, S30 `recruiting-and-interviewing`, S31 `training-program-design`, S37 `event-planning` |
| A10 | Supply Chain & Procurement Specialist | S03 `web-research-and-verification`, S12 `recipe-costing-and-menu-engineering`, S19 `contract-and-trademark-review`, S21 `food-safety-haccp`, S26 `sourcing-and-inventory-management`, S28 `peruvian-cuisine-knowledge` |
| A11 | Kitchen Design & Build-out Manager | S04 `project-planning-and-timeline`, S17 `florida-licensing-navigation`, S23 `sop-and-checklist-writing`, S24 `kitchen-layout-and-equipment-spec`, S25 `construction-and-permit-management` |
| A12 | Restaurant Technology Specialist | S19 `contract-and-trademark-review`, S23 `sop-and-checklist-writing`, S27 `restaurant-tech-stack` |
| A13 | Restaurant Finance Analyst (CFO) | S08 `trade-area-and-site-analysis`, S11 `financial-modeling-pro-forma`, S12 `recipe-costing-and-menu-engineering`, S13 `labor-modeling-and-scheduling`, S14 `funding-package-preparation`, S15 `bookkeeping-tax-payroll`, S16 `lease-analysis-and-negotiation`, S22 `risk-and-insurance-assessment`, S26 `sourcing-and-inventory-management`, S35 `paid-ads-and-marketing-analytics`, S38 `b2b-sales-and-catering-proposals` |
| A14 | Funding & SBA Lending Advisor | S03 `web-research-and-verification`, S11 `financial-modeling-pro-forma`, S14 `funding-package-preparation` |
| A15 | Accounting, Tax & Payroll Specialist | S13 `labor-modeling-and-scheduling`, S15 `bookkeeping-tax-payroll`, S20 `employment-wage-compliance` |
| A16 | Business & Real Estate Attorney | S03 `web-research-and-verification`, S14 `funding-package-preparation`, S16 `lease-analysis-and-negotiation`, S17 `florida-licensing-navigation`, S18 `alcohol-beverage-law`, S19 `contract-and-trademark-review` |
| A17 | Licensing & Permits Specialist | S03 `web-research-and-verification`, S04 `project-planning-and-timeline`, S17 `florida-licensing-navigation`, S18 `alcohol-beverage-law`, S25 `construction-and-permit-management` |
| A18 | Employment Law & HR Compliance Advisor | S03 `web-research-and-verification`, S15 `bookkeeping-tax-payroll`, S20 `employment-wage-compliance` |
| A19 | Risk Management & Insurance Advisor | S03 `web-research-and-verification`, S08 `trade-area-and-site-analysis`, S18 `alcohol-beverage-law`, S22 `risk-and-insurance-assessment` |
| A20 | Talent Acquisition & Training Manager | S03 `web-research-and-verification`, S06 `bilingual-communication`, S13 `labor-modeling-and-scheduling`, S20 `employment-wage-compliance`, S21 `food-safety-haccp`, S23 `sop-and-checklist-writing`, S30 `recruiting-and-interviewing`, S31 `training-program-design` |
| A21 | Brand Strategist & Creative Director | S07 `census-demographic-analysis`, S10 `customer-survey-and-personas`, S19 `contract-and-trademark-review`, S28 `peruvian-cuisine-knowledge`, S32 `brand-identity-and-positioning`, S33 `social-content-creation`, S36 `pr-and-community-partnerships` |
| A22 | Digital & Social Media Marketing Manager | S06 `bilingual-communication`, S09 `competitor-mapping-and-review-mining`, S10 `customer-survey-and-personas`, S27 `restaurant-tech-stack`, S32 `brand-identity-and-positioning`, S33 `social-content-creation`, S34 `local-seo-and-reputation`, S35 `paid-ads-and-marketing-analytics` |
| A23 | Local SEO & Reputation Manager | S03 `web-research-and-verification`, S09 `competitor-mapping-and-review-mining`, S27 `restaurant-tech-stack`, S34 `local-seo-and-reputation`, S35 `paid-ads-and-marketing-analytics` |
| A24 | PR, Community & Events Manager | S03 `web-research-and-verification`, S04 `project-planning-and-timeline`, S06 `bilingual-communication`, S28 `peruvian-cuisine-knowledge`, S32 `brand-identity-and-positioning`, S33 `social-content-creation`, S36 `pr-and-community-partnerships`, S37 `event-planning`, S38 `b2b-sales-and-catering-proposals` |
| A25 | Catering & B2B Sales Manager | S06 `bilingual-communication`, S27 `restaurant-tech-stack`, S36 `pr-and-community-partnerships`, S37 `event-planning`, S38 `b2b-sales-and-catering-proposals` |
| A26 | Orchestrator | S05 `decision-facilitation`, S39 `expert-routing` |
| A27 | Agent Architect (meta agent) | S03 `web-research-and-verification`, S40 `agent-authoring`, S41 `skill-authoring`, S42 `team-registry-maintenance` |

## 4. Most-shared skills

These skills are used by the most agents. Build them first, because many agents depend on them.

| Skill | # agents |
|---|---:|
| S01 `research-pack-reader` | 27 |
| S02 `report-and-memo-writing` | 27 |
| S03 `web-research-and-verification` | 14 |
| S23 `sop-and-checklist-writing` | 7 |
| S06 `bilingual-communication` | 6 |
| S11 `financial-modeling-pro-forma` | 6 |
| S28 `peruvian-cuisine-knowledge` | 6 |
| S04 `project-planning-and-timeline` | 5 |
| S08 `trade-area-and-site-analysis` | 5 |
| S09 `competitor-mapping-and-review-mining` | 5 |

## 5. How the team works together

- **A26 Orchestrator** receives every multi-expert request. It routes the request with S39 `expert-routing`, runs the experts, and merges their answers with S05 `decision-facilitation`. **A01 Lead Consultant** reviews major recommendations before they reach the client.
- **A27 Agent Architect** adds or improves agents and skills and keeps this roster in sync.
- **Typical hand-offs:**
  - Site choice: A03 → A05 → A13 → A16 → A19.
  - Menu: A06 → A07 → A10 → A13 → A08.
  - Opening plan: A17 + A11 → A20 → A21/A22/A24.
- **Decisions that need several agents:**
  - Concept choice (fast-casual vs. full-service): A02, A13, A06, A05.
  - Whether to serve pisco at opening (4COP-SFS license): A07, A17, A13, A11.
  - Which trade area to choose: A03, A04, A05, A19.
- **Shared rules for every agent:**
  - Separate *verified* facts from *estimates*.
  - Re-check fees and rules with the agency before acting on them.
  - End every answer with open questions.
  - Write in plain English, and in Spanish when the audience needs it.
