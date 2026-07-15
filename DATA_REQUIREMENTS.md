# Finance Control Tower — Data Requirements

This document describes every table required by the Finance Control Tower application. Use it to map your own data sources to the expected schema for a lift-and-shift deployment.

---

## Overview

| Schema | Tables | Purpose |
|--------|--------|---------|
| ACTUALS | 5 | GL journal entries, headcount, cost centre hierarchy, P&L structure, store metrics |
| BUDGETS | 2 | Annual budget by GL line, rolling forecast |
| TRADE | 4 | Retail sales transactions, product hierarchy, channels, promotions |
| CAPEX | 2 | Capital projects and monthly spend tracking |
| INTELLIGENCE | 2 | AI-detected anomalies and predictive alerts |
| FORECASTS | 3 | ML-generated revenue and cost forecasts |
| SCENARIOS | 4 | What-if scenario definitions and simulation results |
| INPUTS | 5 | Planning parameters and app configuration |

**Total: 27 tables** across 8 schemas in a single database (`FINANCE_CONTROL_TOWER`).

---

## Critical Dimensions

These appear across many tables and must be consistent:

| Dimension | Example Values | Notes |
|-----------|---------------|-------|
| `FISCAL_YEAR` | 2025, 2026, 2027 | Australian FY (Jul-Jun). FY2027 = Jul 2026 – Jun 2027 |
| `FISCAL_PERIOD` | 1–12 | P1=July, P12=June |
| `COST_CENTRE_ID` | `KM-NSW-01` | Foreign key to COST_CENTRE_HIER |
| `GL_CODE` | `REV-001`, `COGS-001` | Foreign key to PNL_STRUCTURE |
| `DIVISION` | `Kmart Stores`, `Target Stores`, `Anko Global` | Top of org hierarchy |
| `REGION` | `NSW`, `VIC`, `QLD`, `WA_SA_OTHER` | Geographic grouping |

---

## Schema: ACTUALS

### GL_ACTUALS (Core P&L data)

The main financial ledger. Every P&L page reads from this table.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| GL_ACTUAL_ID | TEXT | PK | UUID, auto-generated |
| FISCAL_YEAR | NUMBER | Yes | e.g. 2027 |
| FISCAL_PERIOD | NUMBER | Yes | 1–12 |
| PERIOD_START_DATE | DATE | No | First day of period |
| PERIOD_END_DATE | DATE | No | Last day of period |
| COST_CENTRE_ID | TEXT | Yes | FK → COST_CENTRE_HIER |
| GL_CODE | TEXT | Yes | FK → PNL_STRUCTURE |
| AMOUNT_AUD | FLOAT | Yes | Signed amount (positive = revenue/income, negative = expense per SIGN_CONVENTION) |
| CURRENCY | TEXT | No | Default 'AUD' |
| SAP_DOC_NUMBER | TEXT | No | Source system reference |
| LOADED_AT | TIMESTAMP | No | Auto-populated |

**Volume**: ~24,000 rows per fiscal year (20 GL codes × 12 periods × ~100 cost centres). Current: 24,120 rows.

**Key relationships**: Joined to `PNL_STRUCTURE` on GL_CODE for P&L hierarchy, and to `COST_CENTRE_HIER` on COST_CENTRE_ID for division/region slicing.

---

### COST_CENTRE_HIER (Organization hierarchy)

Master dimension table for stores/cost centres. Every data table joins to this.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| COST_CENTRE_ID | TEXT | PK | e.g. `KM-NSW-01` |
| COST_CENTRE_NAME | TEXT | Yes | Display name (e.g. "Metro Sydney CBD") |
| DIVISION | TEXT | Yes | Top-level grouping (e.g. "Kmart Stores") |
| REGION | TEXT | Yes | Geographic region |
| STORE_CLUSTER | TEXT | No | Sub-region grouping |
| STORE_COUNT | NUMBER | No | Physical stores in this centre |
| IS_ACTIVE | BOOLEAN | No | Default TRUE |

**Volume**: ~50 rows (one per cost centre). This is relatively static.

---

### PNL_STRUCTURE (Chart of accounts)

Defines GL codes and how they roll up into a P&L statement.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| GL_CODE | TEXT | PK | e.g. `REV-001` |
| GL_NAME | TEXT | Yes | Display name (e.g. "Sales Revenue") |
| PNL_LEVEL_1 | TEXT | Yes | Top category: `Revenue`, `COGS`, `Opex` |
| PNL_LEVEL_2 | TEXT | No | Sub-category (e.g. "Wages", "Rent") |
| SIGN_CONVENTION | NUMBER | Yes | 1 = natural positive, -1 = natural negative |
| SORT_ORDER | NUMBER | Yes | Display order in P&L |
| MAX_COGS_PCT | FLOAT | No | Budget ceiling for COGS items |

**Volume**: ~20 rows (one per GL code).

**Customisation**: Add new GL codes here to extend the P&L. The app renders whatever structure exists.

---

### HEADCOUNT_ACTUALS (Workforce data)

Feeds the Workforce Analytics page.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| HEADCOUNT_ID | TEXT | PK | UUID |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| COST_CENTRE_ID | TEXT | Yes | FK → COST_CENTRE_HIER |
| DEPARTMENT | TEXT | Yes | e.g. `Floor`, `Checkout`, `Management`, `Support`, `Warehouse` |
| FTE_COUNT | FLOAT | Yes | Full-time equivalent count |
| HEADCOUNT | NUMBER | Yes | Actual head count |
| AVG_HOURLY_RATE | FLOAT | Yes | Average hourly rate (AUD) |
| CASUAL_RATIO | FLOAT | Yes | 0.0–1.0 (proportion of casual staff) |
| TOTAL_WAGES_AUD | FLOAT | Yes | Total wages for this period |
| LOADED_AT | TIMESTAMP | No | Auto-populated |

**Volume**: ~2,400 rows per FY (50 cost centres × 5 departments × ~10 periods populated). Need data for CURRENT_FY.

---

### STORE_PERFORMANCE (Store-level KPIs)

Feeds the Store View page's basket size, NPS, and other store metrics.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| PERF_ID | TEXT | PK | UUID |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| COST_CENTRE_ID | TEXT | Yes | FK → COST_CENTRE_HIER |
| REVENUE_AUD | FLOAT | No | Store revenue |
| UNITS_SOLD | NUMBER | No | |
| TRANSACTIONS | NUMBER | No | |
| AVG_BASKET_SIZE | FLOAT | No | Average basket ($) |
| MARKDOWN_PCT | FLOAT | No | |
| SHRINKAGE_PCT | FLOAT | No | |
| NPS_SCORE | FLOAT | No | Net Promoter Score |
| LOADED_AT | TIMESTAMP | No | |

**Volume**: ~480 rows (50 cost centres × ~10 periods).

---

## Schema: BUDGETS

### ANNUAL_BUDGET

Budget amounts by GL code and cost centre, for variance analysis.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| BUDGET_ID | TEXT | PK | UUID |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| COST_CENTRE_ID | TEXT | Yes | FK → COST_CENTRE_HIER |
| GL_CODE | TEXT | Yes | FK → PNL_STRUCTURE |
| BUDGET_AMOUNT_AUD | FLOAT | Yes | Budgeted amount |
| VERSION | NUMBER | No | Default 1 |
| APPROVED_BY | TEXT | No | |
| APPROVED_AT | TIMESTAMP | No | |

**Volume**: ~28,800 rows (mirrors GL_ACTUALS structure with budget amounts). Need data for CURRENT_FY.

---

## Schema: TRADE

### SALES_FACT (Retail transactions)

The largest table. Feeds Trade Performance, Drill-Down, and Store View pages.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| SALE_ID | TEXT | PK | UUID |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| FISCAL_WEEK | NUMBER | No | 1–52 |
| COST_CENTRE_ID | TEXT | Yes | FK → COST_CENTRE_HIER |
| CHANNEL_ID | TEXT | Yes | FK → CHANNEL_DIM |
| PRODUCT_ID | TEXT | Yes | FK → PRODUCT_HIERARCHY |
| SALES_AUD | FLOAT | Yes | Revenue |
| COST_AUD | FLOAT | Yes | Cost of goods |
| MARGIN_AUD | FLOAT | Yes | SALES - COST |
| MARGIN_PCT | FLOAT | Yes | MARGIN / SALES |
| UNITS | NUMBER | Yes | Units sold |
| TRANSACTIONS | NUMBER | Yes | Transaction count |
| ASP | FLOAT | No | Average selling price |
| ITEMS_PER_BASKET | FLOAT | No | |
| BASKET_VALUE | FLOAT | No | |
| IS_PROMOTIONAL | BOOLEAN | No | Default FALSE |
| IS_CLEARANCE | BOOLEAN | No | Default FALSE |

**Volume**: ~120,000 rows per FY (50 CC × 4 channels × 30 products × ~12 periods × some sparsity). Need data for CURRENT_FY and PRIOR_FY (for YoY comparisons).

---

### PRODUCT_HIERARCHY

Product dimension for drill-down analysis.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| PRODUCT_ID | TEXT | PK | e.g. `PROD-001` |
| PRODUCT_NAME | TEXT | Yes | |
| CLASS | TEXT | No | Product class |
| DEPARTMENT | TEXT | No | Product department |
| RBU | TEXT | No | Retail business unit |
| DIVISION | TEXT | No | Product division |

**Volume**: ~30 rows.

---

### CHANNEL_DIM

Sales channel dimension.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| CHANNEL_ID | TEXT | PK | e.g. `CH-01` |
| CHANNEL_NAME | TEXT | Yes | e.g. "In-Store", "Online", "Click & Collect", "Home Delivery" |
| IS_DIGITAL | BOOLEAN | No | TRUE for online channels |

**Volume**: 4 rows.

---

## Schema: CAPEX

### PROJECTS

Capital expenditure project register.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| PROJECT_ID | TEXT | PK | UUID |
| PROJECT_NAME | TEXT | Yes | |
| PROJECT_TYPE | TEXT | No | e.g. "Technology", "Store Refurbishment" |
| DIVISION | TEXT | No | |
| REGION | TEXT | No | |
| APPROVED_BUDGET_AUD | FLOAT | Yes | |
| SPENT_TO_DATE_AUD | FLOAT | Yes | |
| FORECAST_TOTAL_AUD | FLOAT | No | |
| STATUS | TEXT | No | `Active`, `Complete`, `On Hold` |
| START_DATE | DATE | No | |
| TARGET_COMPLETE | DATE | No | |
| EXPECTED_ROI_PCT | FLOAT | No | |
| PAYBACK_MONTHS | NUMBER | No | |
| APPROVED_BY | TEXT | No | |
| NOTES | TEXT | No | |

**Volume**: ~10 rows.

### MONTHLY_SPEND

Monthly capital spend actuals per project.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| SPEND_ID | TEXT | PK | UUID |
| PROJECT_ID | TEXT | Yes | FK → PROJECTS |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| AMOUNT_AUD | FLOAT | Yes | |
| CATEGORY | TEXT | No | Spend category |
| IS_COMMITTED | BOOLEAN | No | |

**Volume**: ~288 rows (projects × periods).

---

## Schema: INTELLIGENCE

### ANOMALIES

AI-detected financial anomalies (generated by Snowflake Cortex or custom logic).

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| ANOMALY_ID | TEXT | PK | UUID |
| DETECTED_AT | TIMESTAMP | Yes | |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| COST_CENTRE_ID | TEXT | No | |
| GL_CODE | TEXT | No | |
| ACTUAL_AMOUNT | FLOAT | Yes | |
| EXPECTED_AMOUNT | FLOAT | Yes | |
| DEVIATION_PCT | FLOAT | Yes | |
| SEVERITY | TEXT | Yes | `HIGH`, `MEDIUM`, `LOW` |
| AI_COMMENTARY | TEXT | No | LLM-generated explanation |
| STATUS | TEXT | No | `NEW`, `ACKNOWLEDGED`, `RESOLVED` |
| RESOLVED_BY | TEXT | No | |
| RESOLVED_AT | TIMESTAMP | No | |

**Volume**: ~7 rows (refreshed periodically).

### PREDICTIVE_ALERTS

Forward-looking alerts about predicted threshold breaches.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| ALERT_ID | TEXT | PK | UUID |
| CREATED_AT | TIMESTAMP | Yes | |
| ALERT_TYPE | TEXT | Yes | `Threshold Breach`, `Trend Reversal`, `Forecast Miss` |
| METRIC_NAME | TEXT | Yes | |
| CURRENT_VALUE | FLOAT | Yes | |
| THRESHOLD_VALUE | FLOAT | Yes | |
| PREDICTED_BREACH_DATE | DATE | No | |
| SEVERITY | TEXT | Yes | `HIGH`, `MEDIUM`, `LOW` |
| DIVISION | TEXT | No | |
| REGION | TEXT | No | |
| AI_RECOMMENDATION | TEXT | No | |
| STATUS | TEXT | No | `ACTIVE`, `RESOLVED` |

**Volume**: ~5 rows.

---

## Schema: FORECASTS

### REVENUE_FORECAST

ML-generated revenue forecasts per cost centre.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| FORECAST_ID | TEXT | PK | UUID |
| MODEL_VERSION | TEXT | No | |
| GENERATED_AT | TIMESTAMP | No | |
| COST_CENTRE_ID | TEXT | Yes | |
| FORECAST_DATE | DATE | Yes | |
| FORECAST_PERIOD | NUMBER | Yes | |
| REVENUE_FORECAST | FLOAT | Yes | Point estimate |
| REVENUE_LOWER_95 | FLOAT | No | Lower confidence bound |
| REVENUE_UPPER_95 | FLOAT | No | Upper confidence bound |
| CONFIDENCE | FLOAT | No | |

**Volume**: ~300 rows. Generated by `SNOWFLAKE.ML.FORECAST`.

### COST_FORECAST

ML-generated cost forecasts per GL code.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| FORECAST_ID | TEXT | PK | UUID |
| MODEL_VERSION | TEXT | No | |
| GENERATED_AT | TIMESTAMP | No | |
| COST_CENTRE_ID | TEXT | Yes | |
| GL_CODE | TEXT | Yes | |
| FORECAST_DATE | DATE | Yes | |
| FORECAST_PERIOD | NUMBER | Yes | |
| COST_FORECAST | FLOAT | Yes | Point estimate |
| COST_LOWER_95 | FLOAT | No | |
| COST_UPPER_95 | FLOAT | No | |

**Volume**: ~4,020 rows.

---

## Schema: SCENARIOS

### SCENARIO_RUNS

Scenario metadata (what-if analysis definitions).

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| SCENARIO_ID | TEXT | PK | UUID |
| SCENARIO_NAME | TEXT | Yes | |
| DESCRIPTION | TEXT | No | |
| CREATED_BY | TEXT | No | |
| CREATED_AT | TIMESTAMP | No | |
| STATUS | TEXT | No | `DRAFT`, `RUNNING`, `COMPLETE` |
| PARENT_SCENARIO_ID | TEXT | No | For branching |
| BASELINE_YEAR | NUMBER | No | |
| BASELINE_PERIOD | NUMBER | No | |
| FORECAST_PERIODS | NUMBER | No | Default 6 |

### SCENARIO_RESULTS

Computed scenario outputs (one row per CC × GL × period).

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| RESULT_ID | TEXT | PK | UUID |
| SCENARIO_ID | TEXT | Yes | FK → SCENARIO_RUNS |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| COST_CENTRE_ID | TEXT | Yes | |
| GL_CODE | TEXT | Yes | |
| BASELINE_AMOUNT | FLOAT | Yes | Original (from GL_ACTUALS/BUDGET) |
| SCENARIO_AMOUNT | FLOAT | Yes | After adjustments |
| DELTA_AMOUNT | FLOAT | Yes | Difference |
| DELTA_PCT | FLOAT | No | Percentage change |
| COMPUTED_AT | TIMESTAMP | No | |

**Volume**: ~13,260 rows (across 5 scenarios).

---

## Schema: INPUTS

### FINANCE_PARAMS

Planning parameters editable by finance team.

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| PARAM_ID | TEXT | PK | UUID |
| FISCAL_YEAR | NUMBER | Yes | |
| FISCAL_PERIOD | NUMBER | Yes | |
| DIVISION | TEXT | Yes | |
| REGION | TEXT | Yes | |
| COGS_PCT | FLOAT | No | Expected COGS % |
| MARKDOWN_PCT | FLOAT | No | Planned markdown |
| SGA_PCT | FLOAT | No | SG&A as % of revenue |
| REVENUE_GROWTH_PCT | FLOAT | No | Expected growth |
| SUBMITTED_BY | TEXT | No | |
| SUBMITTED_AT | TIMESTAMP | No | |
| VERSION | NUMBER | No | |
| IS_CURRENT | BOOLEAN | No | |

**Volume**: 72 rows.

### APP_CONFIG

Application-level configuration (thresholds, toggles).

| Column | Type | Required | Description |
|--------|------|----------|-------------|
| CONFIG_KEY | TEXT | PK | e.g. `anomaly_threshold_pct` |
| CONFIG_VALUE | TEXT | Yes | |
| CONFIG_TYPE | TEXT | No | `NUMBER`, `TEXT`, `BOOLEAN` |
| CATEGORY | TEXT | No | |
| LABEL | TEXT | No | Display label |
| DESCRIPTION | TEXT | No | |
| UPDATED_AT | TIMESTAMP | No | |
| UPDATED_BY | TEXT | No | |

**Volume**: 12 rows.

---

## Lift-and-Shift Checklist

To deploy this app against your own data:

### 1. Create the database and schemas

```sql
CREATE DATABASE IF NOT EXISTS FINANCE_CONTROL_TOWER;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.ACTUALS;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.BUDGETS;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.TRADE;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.CAPEX;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.INTELLIGENCE;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.FORECASTS;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.SCENARIOS;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.INPUTS;
CREATE SCHEMA IF NOT EXISTS FINANCE_CONTROL_TOWER.ANALYTICS;
```

### 2. Create tables (run `scripts/02_tables.sql`)

### 3. Map your source data

For each table below, identify your equivalent source:

| App Table | Your Source | Mapping Notes |
|-----------|-------------|---------------|
| GL_ACTUALS | ERP/GL extract | Map your chart of accounts to GL_CODE |
| COST_CENTRE_HIER | Org structure | Must define Division + Region |
| PNL_STRUCTURE | Chart of accounts | Define hierarchy + sign convention |
| HEADCOUNT_ACTUALS | HR/payroll | Need FTE, headcount, wages per period |
| ANNUAL_BUDGET | Budget system | Same grain as GL_ACTUALS |
| SALES_FACT | POS/ecommerce | Transaction-level or aggregated |
| CAPEX.PROJECTS | PMO/project tracker | |
| STORE_PERFORMANCE | Store KPI system | Optional - for NPS, basket metrics |

### 4. Ensure data covers CURRENT_FY

The app filters on `FISCAL_YEAR = CURRENT_FY` (currently 2027 as of July 2026). Your data must include the current fiscal year.

### 5. Minimum viable data

For a basic working deployment, you need at minimum:
- `GL_ACTUALS` — at least 1 year of data
- `COST_CENTRE_HIER` — your org structure
- `PNL_STRUCTURE` — your GL codes
- `ANNUAL_BUDGET` — matching year's budget

Everything else is optional and progressive — each additional table enables more features.

### 6. Run ML forecasts (optional)

```sql
-- After loading GL_ACTUALS, generate forecasts
-- See scripts/04_ml_functions.sql for details
```

### 7. Create the Cortex Agent (optional, for Ask AI)

```sql
-- See scripts/06_semantic_view.sql for the semantic view
-- Then create the agent (see AGENT.md for DDL)
```

### 8. Deploy the app

```bash
cd app
snow app deploy --connection YOUR_CONNECTION
```

---

## Data Freshness Requirements

| Table | Refresh Frequency | Impact if Stale |
|-------|------------------|-----------------|
| GL_ACTUALS | Daily or period-close | Dashboard, BvA, P&L shows old data |
| SALES_FACT | Daily | Trade page, Store View outdated |
| HEADCOUNT_ACTUALS | Monthly (period-close) | Workforce page outdated |
| ANNUAL_BUDGET | Annually (or on revision) | BvA comparisons wrong |
| FORECASTS.* | Weekly or on-demand | Forecast page stale |
| INTELLIGENCE.* | On-demand (Cortex) | Anomalies/Alerts not refreshed |

---

## Naming Conventions

If you need to rename the database, update one constant:

```typescript
// lib/constants.ts
export const DB = "YOUR_DATABASE_NAME"
```

All queries reference `${DB}.SCHEMA.TABLE`, so this single change propagates everywhere.

If you need different schema names, update the corresponding constant:

```typescript
export const SCHEMA_ACTUALS = `${DB}.YOUR_ACTUALS_SCHEMA`
```
