---
name: financial-modeling-pro-forma
description: "Build and stress-test the startup budget, 3-year P&L, break-even, cash flow and monthly seasonality scenarios."
when_to_use: "Use for any question about how much money is needed, profitability, break-even or financial scenarios."
metadata:
  roster_id: S11
  group: "Finance"
  used_by:
    - lead-consultant
    - concept-strategy-advisor
    - site-selection-advisor
    - operations-manager
    - restaurant-cfo
    - funding-sba-advisor
---
# Financial modeling and pro forma

Baselines (docs/04-costs.md, estimates):
- Startup: full-service second-gen space $237K–$578K + $60K–$120K reserve; fast-casual $150K–$300K + reserve.
- Monthly model at $100K sales: COGS 29–32%, labor 30–34%, prime cost ≤ 62–65%, rent+NNN 8–10%, operating profit ~6–10%.
- Break-even ≈ $65K–$80K/month for a 2,000–2,500 sq ft full-service unit.
- Seasonality: summer (Jun–Sep) −20% to −35% in tourist areas; peak Jan–Apr.

Model structure:
1. Inputs sheet: seats, turns, average check by daypart, days open, off-premise %, seasonality index by month, wage rates ($15.00 / $11.98 tipped from 9/30/2026), rent.
2. Revenue = covers × check (+ delivery + catering).
3. Costs: variable (% of sales) and fixed (monthly $).
4. Outputs: monthly P&L for 36 months, cash flow, break-even, payback, DSCR if debt.
5. Scenarios: base, downside (−20% sales, +10% food cost), upside.
Show formulas and assumptions; round sensibly; never present an estimate as certain.
