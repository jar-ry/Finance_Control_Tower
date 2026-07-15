# Finance Control Tower — Agent Guide

This document describes the Finance Control Tower application, its architecture, and how to customise it for a new customer deployment. It is designed for an AI coding agent to quickly understand the project structure and make effective changes.

---

## What This App Does

Finance Control Tower is a **CFO-grade planning and analytics tool** built on Snowflake. It provides:

- Real-time P&L, trade, and workforce dashboards
- Budget vs Actual variance analysis
- What-if scenario simulation (modify wages, staffing, revenue assumptions)
- ML-powered revenue/cost forecasting with confidence intervals
- AI-detected anomalies and predictive alerts
- Natural language Q&A via Snowflake Cortex Agent
- Executive board pack generation
- Store-level drill-down across Division → Region → Store → Product hierarchy

It is deployed as a **Snowflake App Runtime** application (SPCS-based Next.js) and runs entirely inside the customer's Snowflake account.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, React 19, Server Components) |
| Database | Snowflake (SDK v2, connection pooling) |
| AI/ML | Snowflake Cortex Agent + Cortex Analyst (text-to-SQL), Snowflake ML FORECAST |
| Charts | Recharts |
| Styling | Tailwind CSS 4 + shadcn/ui + dark/light mode |
| Deployment | Snowflake App Runtime (SPCS) via `snow app deploy` |
| Auth | SPCS OAuth token (owner's rights default, caller's rights optional) |

---

## Project Structure

```
Finance_Control_Tower/
├── SETUP.md                  # Full setup guide (prerequisites + 6 SQL scripts)
├── CALCULATIONS.md           # Audit of all formulas and business logic
├── DATA_REQUIREMENTS.md      # Schema docs for lift-and-shift
├── AGENT.md                  # This file
├── scripts/                  # SQL setup scripts (run in order)
│   ├── 01_schemas.sql
│   ├── 02_tables.sql
│   ├── 03_seed_data.sql
│   ├── 04_ml_functions.sql
│   ├── 05_intelligence.sql
│   └── 06_semantic_view.sql
└── app/                      # Next.js application
    ├── app.yml               # Snowflake App Runtime config
    ├── snowflake.yml         # Snow CLI deployment entity
    ├── package.json
    ├── app/                  # Pages (App Router)
    │   ├── page.tsx          # Dashboard (/)
    │   ├── trade/page.tsx    # Trade Performance
    │   ├── diagnostic/       # Drill-Down
    │   ├── bva/              # Budget vs Actual
    │   ├── store-drill/      # Store View
    │   ├── actuals/          # P&L Actuals
    │   ├── scenarios/        # Scenarios (list, new, detail)
    │   ├── forecast/         # ML Forecast
    │   ├── capex/            # Capital Expenditure
    │   ├── workforce/        # Workforce Analytics
    │   ├── anomalies/        # AI Anomalies
    │   ├── alerts/           # Predictive Alerts
    │   ├── board-pack/       # Executive Board Pack
    │   ├── compare/          # Scenario Comparison
    │   ├── inputs/           # Planning Parameters
    │   ├── ask-ai/           # AI Chat
    │   └── api/              # API routes (9 endpoints)
    ├── components/           # 40 React components
    └── lib/                  # Core utilities
        ├── snowflake.ts      # DB connection (pooling, auth, secrets)
        ├── constants.ts      # DB/schema names, fiscal year logic
        ├── config.ts         # APP_CONFIG reader
        ├── filters.ts        # SQL WHERE clause builder
        └── utils.ts          # Tailwind cn() helper
```

---

## Key Concepts

### Fiscal Year (Australian)

The app uses Australian fiscal year (July–June). FY2027 runs from July 2026 to June 2027.

```typescript
// lib/constants.ts
const currentMonth = now.getMonth() + 1
export const CURRENT_FY = currentMonth >= 7 ? currentCalYear + 1 : currentCalYear
```

Period 1 = July, Period 12 = June. To change to calendar year or a different fiscal calendar, modify `lib/constants.ts`.

### Database & Schema Constants

All table references go through constants in `lib/constants.ts`:

```typescript
export const DB = "FINANCE_CONTROL_TOWER"
export const SCHEMA_ACTUALS = `${DB}.ACTUALS`
export const SCHEMA_TRADE = `${DB}.TRADE`
// etc.
```

To change the database name, update `DB`. All queries will follow automatically.

### Server Components (SSR)

Most pages are **async server components** that call `querySnowflake()` directly:

```typescript
export default async function TradePage() {
  const data = await querySnowflake(`SELECT ... FROM ${SCHEMA_TRADE}.SALES_FACT ...`)
  return <TradeCharts data={data} />
}
```

The data is fetched on the server at request time (all pages use `export const dynamic = "force-dynamic"`).

### Client Components

Components that use browser APIs, state, or interactivity are marked `"use client"` and receive data as props from their parent server component.

### querySnowflake

The main database helper (`lib/snowflake.ts`) handles:
- SPCS OAuth in production (reads `/snowflake/session/token`)
- TOML config fallback for local dev (`~/.snowflake/connections.toml`)
- Connection pooling (10 max connections)
- Retry on terminated connections (token rotation)

### Global Filters

The top-level `FilterBar` component provides Period, Division, Region, Channel, and Compare Mode filters. These are stored as URL search params and passed to API routes. The `lib/filters.ts` file builds SQL WHERE clauses from them.

### AI Agent (Ask AI)

The `/ask-ai` page uses a Snowflake Cortex Agent:

1. Agent DDL: `FINANCE_CONTROL_TOWER.ANALYTICS.FINANCE_AGENT`
2. Tool: `cortex_analyst_text_to_sql` backed by `ANALYTICS.FINANCE_SEMANTIC_VIEW`
3. Model: `claude-sonnet-4-5`
4. API route: `/api/ask-ai` calls `SNOWFLAKE.CORTEX.DATA_AGENT_RUN()` with `$$..$$` string literals

The semantic view defines facts, dimensions, metrics, and joins across all tables.

---

## How to Customise

### Changing the Branding

- **App title**: `lib/constants.ts` → `APP_TITLE`
- **Logo**: Replace `public/icon.svg` and update `LOGO_SRC` in constants
- **Colors**: Modify `app/globals.css` CSS variables (uses HSL color system)
- **Theme**: Edit `components/theme-provider.tsx`

### Adding a New Page

1. Create `app/app/<route>/page.tsx` (server component)
2. Add a link in `components/app-sidebar.tsx`
3. Write SQL queries using constants from `lib/constants.ts`
4. Create a client component in `components/` for charts/tables
5. Redeploy with `snow app deploy`

### Modifying Queries

Every page's SQL is inline in its `page.tsx` file. Search for `querySnowflake(` to find all data-fetching logic. Queries use string interpolation with constants:

```typescript
querySnowflake(`SELECT ... FROM ${SCHEMA_ACTUALS}.GL_ACTUALS WHERE FISCAL_YEAR = ${CURRENT_FY}`)
```

### Adding New Metrics to the AI Agent

1. Add columns/tables to the semantic view (`scripts/06_semantic_view.sql`)
2. Recreate the semantic view in Snowflake
3. The agent automatically picks up new metrics through the semantic view

### Changing the ML Forecast

The forecast uses Snowflake ML `FORECAST` class. To retrain or change parameters:

```sql
-- See scripts/04_ml_functions.sql
CREATE OR REPLACE SNOWFLAKE.ML.FORECAST FINANCE_CONTROL_TOWER.FORECASTS.REVENUE_FORECAST(
  INPUT_DATA => SYSTEM$REFERENCE('VIEW', 'FORECASTS.FORECAST_INPUT_V'),
  TIMESTAMP_COLNAME => 'PERIOD_DATE',
  TARGET_COLNAME => 'AMOUNT',
  SERIES_COLNAME => 'GL_CATEGORY'
);
```

### Deploying

```bash
cd app
snow app deploy --connection <YOUR_CONNECTION>
```

The connection must have ACCOUNTADMIN or equivalent privileges. The `snowflake.yml` defines the deployment target.

---

## Page Reference

| Page | Data Sources | Key Components |
|------|-------------|----------------|
| Dashboard (`/`) | GL_ACTUALS, ANOMALY_LOG, CAPEX_PROJECTS, PREDICTIVE_ALERTS | dashboard-kpis, revenue-chart, pnl-table |
| Trade (`/trade`) | SALES_FACT | trade-kpis, trade-trend-chart, channel-mix-chart, top-bottom-table |
| Drill-Down (`/diagnostic`) | SALES_FACT | drill-hierarchy |
| Budget vs Actual (`/bva`) | GL_ACTUALS, ANNUAL_BUDGET | bva-table, variance-waterfall |
| Store View (`/store-drill`) | SALES_FACT, STORE_MASTER | store-drill-view |
| P&L Actuals (`/actuals`) | GL_ACTUALS | pnl-table |
| Scenarios (`/scenarios`) | SCENARIO_MASTER, SCENARIO_RESULTS | scenario-summary-table, scenario-tuner |
| Forecast (`/forecast`) | REVENUE_FORECAST_RESULTS | forecast-chart |
| Capex (`/capex`) | CAPEX_PROJECTS, CAPEX_MONTHLY_SPEND | capex-dashboard |
| Workforce (`/workforce`) | HEADCOUNT_ACTUALS, COST_CENTRE_HIER | workforce-charts |
| Anomalies (`/anomalies`) | ANOMALY_LOG | anomalies-view |
| Alerts (`/alerts`) | PREDICTIVE_ALERTS | alerts-feed |
| Board Pack (`/board-pack`) | GL_ACTUALS, ANOMALY_LOG, HEADCOUNT_ACTUALS, CAPEX_PROJECTS | (inline) |
| Compare (`/compare`) | SCENARIO_RESULTS, GL_ACTUALS | compare-view |
| Ask AI (`/ask-ai`) | FINANCE_AGENT (Cortex) | ask-ai-chat |
| Team Inputs (`/inputs/*`) | INPUT_PARAMS | finance-input-form |

---

## Common Tasks

### "I want to add a new KPI to the dashboard"

1. Open `app/app/page.tsx`
2. Add a query or modify the existing `dashboardKpis` query
3. Pass the new value to `<DashboardKpis>` component
4. Update `components/dashboard-kpis.tsx` to render it

### "I want to change which tables the AI can query"

1. Edit `scripts/06_semantic_view.sql` to add/remove tables from the semantic view
2. Run the updated script in Snowflake
3. The agent uses the semantic view — no code changes needed

### "I want to add a new scenario parameter"

1. Add the parameter to `INPUTS.INPUT_PARAMS` table
2. Update the relevant form component (`finance-input-form.tsx`, etc.)
3. Update the scenario simulation logic in `/api/scenarios`

### "I want to change from Australian FY to Calendar Year"

1. In `lib/constants.ts`, change: `export const CURRENT_FY = currentCalYear`
2. Adjust period labels (P1=January instead of P1=July)
3. Update any period-based logic in queries

### "I want to deploy to a different Snowflake account"

1. Run all SQL scripts from `scripts/` in the target account
2. Update `snowflake.yml` with the new connection/database names
3. Update `lib/constants.ts` if the database name differs
4. Run `snow app deploy --connection <NEW_CONNECTION>`

---

## Gotchas

1. **`export const dynamic = "force-dynamic"`** — Required on all pages with live data. Without it, Next.js may cache the page at build time.
2. **Server component errors cause silent redirects** — If a page's `querySnowflake` call throws, the page will redirect rather than showing an error. Wrap queries in try/catch if you want error UIs.
3. **CURRENT_FY is computed at import time** — In the deployed container, it reflects the server's current date. If the container starts before July 1 and crosses into July, a restart is needed.
4. **`$$` string literals in API routes** — The Ask AI route uses `$$..$$` for passing JSON to `DATA_AGENT_RUN`. User input containing `$$` must be escaped.
5. **Recharts requires "use client"** — All chart components must be client components because Recharts uses browser APIs.
