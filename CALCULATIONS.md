# Finance Control Tower — Calculations, Assumptions & Business Logic

> **Purpose**: Complete audit of every formula, derived metric, hardcoded constant, and business
> assumption in this application. Use this document when reviewing the solution for accuracy,
> presenting to a customer, or scoping further development.
>
> **Last audited**: 2026-07-15

---

## Table of Contents

1. [Fiscal Year Computation](#1-fiscal-year-computation)
2. [Simulation Engine (RUN_SIMULATION)](#2-simulation-engine)
3. [ML Forecasting](#3-ml-forecasting)
4. [Dashboard KPIs](#4-dashboard-kpis)
5. [Budget vs Actual (BvA)](#5-budget-vs-actual)
6. [Trade Performance](#6-trade-performance)
7. [Diagnostic Drill-Down](#7-diagnostic-drill-down)
8. [Workforce Analytics](#8-workforce-analytics)
9. [Rolling Forecast](#9-rolling-forecast)
10. [Board Pack](#10-board-pack)
11. [Capex](#11-capex)
12. [Waterfall Chart](#12-waterfall-chart)
13. [Seed Data Generation](#13-seed-data-generation)
14. [Known Limitations & Risks](#14-known-limitations--risks)

---

## 1. Fiscal Year Computation

**Location**: `app/lib/constants.ts:19-24`

```typescript
const currentMonth = now.getMonth() + 1 // 1-12
CURRENT_FY = currentMonth >= 7 ? currentCalYear + 1 : currentCalYear
PRIOR_FY = CURRENT_FY - 1
```

| Assumption | Detail |
|-----------|--------|
| FY boundary | Month 7 (July) starts new FY. July 2025 = FY2026. |
| Timezone | Uses server clock `new Date()`. No explicit timezone — a UTC server could compute wrong FY on Jun 30 / Jul 1 boundary. |
| Evaluation | Computed at module import time. With `force-dynamic` pages, this is per-request. |

---

## 2. Simulation Engine

**Location**: `sql/03_procedures.sql` — `SCENARIOS.RUN_SIMULATION`

### 2.1 Revenue Projection (line 94)

```sql
SCENARIO_REVENUE = BASELINE_REVENUE × (1 + REVENUE_GROWTH_PCT) × (1 + revenue_uplift/100)
```

- **BASELINE_REVENUE**: Sum of REV-001, REV-002, REV-003 from GL_ACTUALS for the baseline year
- **REVENUE_GROWTH_PCT**: From `INPUTS.FINANCE_PARAMS` (submitted by finance team). Default: 3%
- **revenue_uplift**: Executive override parameter. No bounds validation.
- **Assumption**: Growth is uniform across all periods and all revenue lines. No seasonal adjustment.

### 2.2 COGS Projection (line 95-96)

```sql
BASELINE_COGS = BASELINE_REVENUE × COGS_PCT
SCENARIO_COGS = SCENARIO_REVENUE × COGS_PCT
```

- **COGS_PCT**: From `INPUTS.FINANCE_PARAMS`. Default: 60%
- **Assumption**: COGS is modeled as **100% variable** (pure percentage of revenue). No fixed-cost component.
- **Limitation**: Real COGS includes fixed components (warehouse rent, depreciation) that don't scale with revenue. This model overstates COGS sensitivity to revenue changes.
- **Inconsistency**: The seed data implies COGS ≈ 67% of revenue ($1.2M/$1.8M), but finance inputs assume 58%. The simulation uses the input value, creating a discontinuity between historical patterns and projections.

### 2.3 EBIT — Baseline (line 106)

```sql
BASELINE_EBIT = (BASELINE_REVENUE - BASELINE_COGS) × 0.25
```

- **0.25 factor**: Hardcoded. Means 25% of gross margin flows to EBIT.
- **Assumption**: 75% of gross margin is consumed by opex + SGA + wages, treated as a fixed ratio regardless of scale.
- **Limitation**: No individual cost line (wages, utilities, rent) is modeled separately in the baseline. The entire cost structure below gross margin is collapsed into a single multiplier.

### 2.4 EBIT — Scenario (line 107)

```sql
SCENARIO_EBIT = (SCENARIO_REVENUE - SCENARIO_COGS) × 0.25
    × (1 - wages_delta/100 × 0.6)
    × (1 - staffing_index/100 × 0.3)
```

- **0.6 (wage sensitivity)**: A +5% wage increase reduces EBIT by 3%. Implies wages ≈ 60% of the 75% opex share = 45% of gross margin.
- **0.3 (staffing sensitivity)**: A +10% staffing increase reduces EBIT by 3%. Implies staffing costs ≈ 30% of opex.
- **Limitation**: These factors are hardcoded with no documented basis. They don't interact with actual wage/headcount data. A scenario with both max wage increase (+20%) and max staffing increase (+15%) would compute: `0.25 × (1 - 0.12) × (1 - 0.045) = 0.25 × 0.88 × 0.955 = 0.21` — a 16% EBIT reduction from baseline flow-through.

### 2.5 Business Rule Validation (lines 47-55)

| Parameter | Allowed Range | Validation |
|-----------|--------------|------------|
| WAGES_DELTA_PCT | -15% to +20% | Validated |
| STAFFING_INDEX_PCT | -20% to +15% | Validated |
| REVENUE_UPLIFT_PCT | Unbounded | **Not validated** |

### 2.6 Delta Calculation (lines 113-114)

```sql
DELTA_PCT = (SCENARIO_AMOUNT - BASELINE_AMOUNT) / BASELINE_AMOUNT
```

Returns 0 when baseline = 0. Uses signed division (not absolute value).

---

## 3. ML Forecasting

**Location**: `sql/03_procedures.sql` — `FORECASTS.GENERATE_REVENUE_FORECAST`

### 3.1 Training Data

| Model | Series definition | Target | Training periods |
|-------|------------------|--------|-----------------|
| REVENUE_MODEL | COST_CENTRE_ID | SUM(revenue GL codes) per month | 12 (minimum for ML FORECAST) |
| COST_MODEL | COST_CENTRE_ID\|GL_CODE | SUM(AMOUNT_AUD) per month | 12 per series |

### 3.2 Model Configuration

```sql
CONFIG_OBJECT => {'frequency': '1 month', 'ON_ERROR': 'SKIP'}
```

- **Assumption**: Monthly frequency, skip series that fail to train (e.g., insufficient data)
- **Prediction interval**: 95% (set at forecast generation time, not training)

### 3.3 Limitations

| Limitation | Impact |
|-----------|--------|
| Only 12 training points per series | ML model cannot reliably decompose trend vs seasonality vs noise. One full cycle is the absolute minimum. |
| `ON_ERROR: 'SKIP'` | Series that fail silently disappear from output. No alerting. |
| Revenue filter: `AMOUNT_AUD > 0` | Credit notes / reversals excluded from training. Could bias forecast upward. |
| No hierarchical reconciliation | Store-level forecasts don't sum to division totals. No top-down adjustment. |
| Forecast is flat when no trend detected | With limited data and noise, many series produce constant forecasts. |

---

## 4. Dashboard KPIs

**Location**: `app/app/page.tsx`

| KPI | Formula | Source |
|-----|---------|--------|
| Total Revenue | `SUM(AMOUNT_AUD) WHERE GL_CODE IN ('REV-001','REV-002','REV-003')` | GL_ACTUALS |
| Net Result | `SUM(AMOUNT_AUD)` (all GL codes) | GL_ACTUALS |
| BvA Variance % | `(actual - budget) / ABS(budget) × 100` (revenue lines only) | GL_ACTUALS JOIN ANNUAL_BUDGET |
| EBIT Margin | `Net Result / Total Revenue × 100` | Derived |
| Capex Utilisation | `SPENT_TO_DATE / APPROVED_BUDGET × 100` | CAPEX.PROJECTS |

**Assumptions**:
- "Net Result" = sum of ALL GL lines (revenue positive, costs negative). This is effectively pre-tax EBIT since no tax lines exist in seed data.
- BvA Variance uses only revenue codes — does not show total P&L variance.

---

## 5. Budget vs Actual

**Location**: `app/app/bva/page.tsx`

### 5.1 Variance per GL Line (lines 22-50)

```sql
VARIANCE = SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD)
VARIANCE_PCT = VARIANCE / ABS(SUM(b.BUDGET_AMOUNT_AUD)) × 100
```

- Uses `ABS()` on budget to ensure correct sign direction for cost lines.
- LEFT JOIN from PNL_STRUCTURE — GL codes with no data show NULL.

### 5.2 Waterfall Bridge (lines 68-90)

```
Budget EBIT = revBudget + cogsBudget + opexBudget  (signed: costs are negative)
Revenue bar = revActual - revBudget
COGS bar    = cogsActual - cogsBudget
Opex bar    = opexActual - opexBudget
Actual EBIT = revActual + cogsActual + opexActual
```

**Sign convention for colour coding** (line 86-87):
- Revenue: positive delta = green (more revenue than budget)
- COGS: more negative actual than budget = red (overspend). Coded as `>= 0 ? "negative" : "positive"` since COGS values are negative.
- Opex: same as COGS logic.

### 5.3 Adverse/Favourable Counts (lines 117-118)

Only counts **cost lines** (SIGN_CONVENTION = -1). Revenue variances not counted. Threshold: 5% (hardcoded).

---

## 6. Trade Performance

**Location**: `app/app/trade/page.tsx`

| Metric | Formula |
|--------|---------|
| Margin % | `SUM(MARGIN_AUD) / NULLIF(SUM(SALES_AUD), 0) × 100` |
| ASP | `SUM(SALES_AUD) / NULLIF(SUM(UNITS), 0)` |
| Items per Basket | `SUM(UNITS) / NULLIF(SUM(TRANSACTIONS), 0)` |
| Basket Value | `SUM(SALES_AUD) / NULLIF(SUM(TRANSACTIONS), 0)` |
| Sales Growth % | `(CY_SALES - PY_SALES) / PY_SALES × 100` |
| Store Growth Ranking | `(CY - PY) / NULLIF(PY, 0) × 100` — top/bottom 5 |

**Assumptions**:
- Growth = 0% when PY = 0 (not NULL/infinite)
- New stores with no PY data are excluded from growth ranking (NULLIF)
- All metrics are unweighted (simple ratio of totals, not store-weighted averages)

---

## 7. Diagnostic Drill-Down

**Location**: `app/app/diagnostic/page.tsx`, `app/components/drill-hierarchy.tsx`

| Metric | Formula |
|--------|---------|
| Growth % (per row) | `(SALES_CY - SALES_PY) / SALES_PY × 100` (0 when PY=0) |
| Total Growth (summary) | `(totalSalesCY - totalSalesPY) / totalSalesPY × 100` |
| ASP | `SUM(SALES) / NULLIF(SUM(UNITS), 0)` |
| GM% | `SUM(MARGIN) / NULLIF(SUM(SALES), 0) × 100` |

**Assumption**: Drill hierarchy levels are fixed: Division → Channel → Region → Store → RBU → Department → Class. No dynamic hierarchy.

---

## 8. Workforce Analytics

**Location**: `app/app/workforce/page.tsx`

| Metric | Formula | Limitation |
|--------|---------|-----------|
| Cost per FTE | `SUM(TOTAL_WAGES_AUD) / NULLIF(SUM(FTE_COUNT), 0)` | Annual sum ÷ annual FTE — not monthly average |
| Avg Casual Ratio | `AVG(h.CASUAL_RATIO)` | **Simple average** — not weighted by headcount. Small stores count equally with large stores. |

**Seed data formula for wages**: `FTE_COUNT × AVG_HOURLY_RATE × 173`
- 173 = standard monthly hours (40hrs × 52wks / 12 months)
- Assumes all FTE work identical hours

---

## 9. Rolling Forecast

**Location**: `app/app/rolling-forecast/page.tsx`

| Component | Source | Filter |
|-----------|--------|--------|
| Actuals (P1–P12) | GL_ACTUALS + ANNUAL_BUDGET | `FISCAL_YEAR = CURRENT_FY` |
| Forecast (P13–P18) | COST_FORECAST | `MODEL_VERSION = 'v1.0-trend'` |

**Known issue**: The procedure generates version strings like `ml-forecast-2026-07-14`, but this page filters on `'v1.0-trend'`. For the page to show ML forecast data, the seed data must use that exact version string — which it does (the original seed used this). After regeneration, the page will show empty forecast columns unless the version filter is updated.

---

## 10. Board Pack

**Location**: `app/app/board-pack/page.tsx`

| Metric | Formula | Notes |
|--------|---------|-------|
| EBIT | `revActual + cogsActual + opexActual` | Costs are signed negative |
| EBIT Margin | `ebitActual / totalRevActual × 100` | |
| Target | 8.0% | Hardcoded display value |
| FTE Average | `TOTAL_FTE / 12` | **Bug**: Assumes 12 months of data. If YTD, undercounts. |
| Capex Utilisation | `TOTAL_SPENT / TOTAL_BUDGET × 100` | |
| Decisions Required | Static text (lines 159-166) | Only `capexUtil%` is dynamic |

---

## 11. Capex

**Location**: `app/app/capex/page.tsx`

| Metric | Formula |
|--------|---------|
| Total Budget | `SUM(APPROVED_BUDGET_AUD)` across all projects (all statuses) |
| Utilisation | `totalSpent / totalBudget × 100` |

**Assumption**: Includes PROPOSED projects (which have $0 spent) in the denominator, diluting utilisation compared to active-only view.

---

## 12. Waterfall Chart

**Location**: `app/components/variance-waterfall.tsx`

**Implementation**: Uses Recharts `<BarChart>` with individual bars coloured green/red/navy.

**Limitation**: This is NOT a true waterfall chart. All bars render from Y=0 (the axis baseline). A proper waterfall should:
- Start the "Revenue" bar at the top of "Budget EBIT"
- Float intermediate bars between running totals
- End with "Actual EBIT" landing at the final value

The current implementation shows correct values but as independent bars, not a connected bridge.

---

## 13. Seed Data Generation

**Location**: `sql/02_seed_data.sql`, `sql/05_expansion_seed.sql`

### 13.1 Revenue Formula (per cost centre per period)

| GL Code | Base Rate (per store) | Noise | Seasonal Pattern |
|---------|----------------------|-------|-----------------|
| REV-001 (In-Store) | $1,800,000 | ±$200K uniform | P5,6: ×1.35 (Christmas). P7: ×1.15 (Jan sales) |
| REV-002 (Online) | $320,000 | -$50K to +$80K | P5,6: ×1.50 |
| REV-003 (Wholesale) | $5,500,000 (Anko only) | -$500K to +$1M | None. International: ×0.40 |

### 13.2 Cost Formula

| GL Code | Base Rate (per store) | Noise | Seasonal |
|---------|----------------------|-------|----------|
| COGS-001 | -$1,200,000 | ±$100K | P5,6: ×1.35 |
| COGS-002 (Freight) | -$180,000 | -$20K to +$30K | None |
| COGS-003 (Markdown) | -$95,000 | -$10K to +$40K | P7: ×1.80 (clearance) |
| WAGE-001 (Store) | -$420,000 | -$30K to +$50K | P5,6: ×1.25 |
| WAGE-002 (Mgmt) | -$85,000 | -$5K to +$10K | None |
| WAGE-003 (OT) | -$35,000 | -$5K to +$15K | P5,6: ×1.60 |
| OPEX-001 (Utilities) | -$28,000 | -$3K to +$5K | P1,2,12: ×1.20 (summer) |
| OPEX-002 (Maintenance) | -$15,000 | -$2K to +$5K | None |
| OPEX-003 (Shrinkage) | -$32,000 | -$5K to +$10K | None |
| OPEX-004 (Fulfilment) | -$45,000 | -$5K to +$15K | None |
| SGA-001 (Marketing) | -$22,000 | -$3K to +$8K | P4,5,6: ×1.40 |
| SGA-002 (Corporate) | -$18,000 | -$2K to +$3K | None |
| SGA-003 (Technology) | -$12,000 | -$1K to +$3K | None |

### 13.3 Budget Formula

Budgets use **fixed rates** (no UNIFORM randomness) set ~5% above actual base rates:
- REV-001 Kmart budget: $1,900,000/store (vs $1,800,000 actual base)
- This guarantees some favourable/unfavourable variance in the demo

### 13.4 Headcount Formula

```
FTE = STORE_COUNT × base_per_dept ± UNIFORM(noise)
WAGES = FTE × AVG_HOURLY_RATE × 173 (monthly hours constant)
```

### 13.5 Capex Monthly Spend

```
NEW_STORE:  budget/10 × (0.8 + UNIFORM(0, 0.4))
TECHNOLOGY: budget/12 × (0.7 + UNIFORM(0, 0.6))
OTHER:      budget/14 × (0.6 + UNIFORM(0, 0.8))
```

Category cycling: `MOD(period, 5)` — mechanical, not project-phase-aware.

---

## 14. Known Limitations & Risks

### Critical

| # | Issue | Impact | Location |
|---|-------|--------|----------|
| 1 | SQL Injection | User input from URL params interpolated directly into SQL | `lib/filters.ts`, `diagnostic/page.tsx:39`, `api/scenarios/route.ts` |
| 2 | Simulation EBIT is 25% of gross margin (hardcoded) | All scenario EBIT outcomes are dominated by a single arbitrary multiplier | `03_procedures.sql:106` |
| 3 | COGS % inconsistency | Inputs assume 58%, actuals imply 67%. Simulation diverges from history. | Seed data vs FINANCE_PARAMS |
| 4 | Pre-seeded scenario results don't match formula | sc-002 shows 8% uplift; formula would compute ~3% | `02_seed_data.sql:350` |

### Moderate

| # | Issue | Impact | Location |
|---|-------|--------|----------|
| 5 | Rolling forecast version filter mismatch | Page may show empty forecast data after ML regeneration | `rolling-forecast/page.tsx:46` |
| 6 | Board Pack FTE divides by 12 always | Undercounts average if data is YTD | `board-pack/page.tsx:124` |
| 7 | Waterfall not a true waterfall | Bars render from zero, not floating from previous | `variance-waterfall.tsx` |
| 8 | Casual ratio uses simple AVG | Should be weighted by headcount | `workforce/page.tsx:28` |
| 9 | ML forecast trains on 12 points | Insufficient for reliable seasonal decomposition | `03_procedures.sql:135-143` |
| 10 | No timezone in FY computation | Could flip wrong on Jun 30 / Jul 1 boundary on UTC server | `lib/constants.ts:19` |

### Minor

| # | Issue | Impact | Location |
|---|-------|--------|----------|
| 11 | Capex utilisation includes PROPOSED projects | Dilutes the metric vs active-only | `capex/page.tsx:37-38` |
| 12 | Revenue_uplift has no bounds check | Could create unrealistic scenarios | `03_procedures.sql` |
| 13 | Currency formatting: negative values show `$-X.XM` | Non-standard (should be `-$X.XM` or `($X.XM)`) | `drill-hierarchy.tsx:37` |
| 14 | Anomalies/Alerts are pre-seeded static data | No live detection pipeline; data never updates | `05_expansion_seed.sql` |

---

## Glossary of Constants

| Constant | Value | Used In | Meaning |
|----------|-------|---------|---------|
| 0.25 | Gross margin → EBIT flow-through | Simulation | 75% of GM consumed by opex |
| 0.6 | Wage sensitivity to EBIT | Simulation | Wages = 60% of opex |
| 0.3 | Staffing sensitivity to EBIT | Simulation | Staffing = 30% of opex |
| 173 | Monthly hours per FTE | Seed data | 40hrs × 52wks ÷ 12 months |
| 1.35 | Christmas revenue multiplier | Seed data | P5/P6 uplift |
| 1.15 | January sales multiplier | Seed data | P7 uplift |
| 1.80 | January markdown multiplier | Seed data | P7 clearance spike |
| 8.0% | EBIT margin target | Board pack | Display only |
| 5% | BvA adverse/favourable threshold | BvA page | Hardcoded |
| 12 | FTE average divisor | Board pack | Should be dynamic |
