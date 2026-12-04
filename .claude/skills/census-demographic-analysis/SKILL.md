---
name: census-demographic-analysis
description: "Pull and interpret U.S. Census ACS data (population, Hispanic and Peruvian origin, income) by county, place or tract."
when_to_use: "Use for market sizing, trade-area demographics and segment estimates."
metadata:
  roster_id: S07
  group: "Research & Analysis"
  used_by:
    - concept-strategy-advisor
    - market-research-analyst
    - site-selection-advisor
    - brand-strategist
---
# Census demographic analysis

Key ACS 5-year tables:
- B03001 — Hispanic origin by specific origin (B03001_003E Hispanic; _016E South American; _023E Peruvian).
- B19013 — Median household income. B01003 — Total population. B01002 — Median age.
- B25003 — Owner/renter; B08301 — commuting (daytime population proxy).

API pattern: `https://api.census.gov/data/2023/acs/acs5?get=NAME,B03001_023E&for=county:057&in=state:12` (Florida = 12; Hillsborough 057, Pinellas 103, Pasco 101, Manatee 081, Sarasota 115, Charlotte 015, Lee 071, Collier 021). Use `for=tract:*&in=state:12 county:057` for tracts.

Baseline (docs/01-market.md, verified): 8 counties ≈ 5.28M people, 1.08M Hispanic, 142.6K South American, 19.3K Peruvian.

Rules: report margins of error for small groups (Peruvian counts at tract level are noisy); state the vintage; combine with growth (Census PEP) for fast-growing Pasco/Lee.
