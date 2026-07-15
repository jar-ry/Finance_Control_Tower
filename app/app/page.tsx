import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_SCENARIOS, SCHEMA_INTELLIGENCE, SCHEMA_CAPEX, SCHEMA_BUDGETS, CURRENT_FY, FY_LABEL } from "@/lib/constants"
import { DashboardKpis } from "@/components/dashboard-kpis"
import { AlertsFeed } from "@/components/alerts-feed"
import { RevenueChart } from "@/components/revenue-chart"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const [kpis, alerts, anomalies, revenueByPeriod, capexSummary] = await Promise.all([
    querySnowflake(`
      SELECT
        SUM(CASE WHEN gl.GL_CODE IN ('REV-001','REV-002','REV-003') THEN gl.AMOUNT_AUD ELSE 0 END) AS TOTAL_REVENUE,
        SUM(gl.AMOUNT_AUD) AS NET_RESULT,
        COUNT(DISTINCT gl.COST_CENTRE_ID) AS ACTIVE_CENTRES
      FROM ${SCHEMA_ACTUALS}.GL_ACTUALS gl
      WHERE gl.FISCAL_YEAR = ${CURRENT_FY}
    `),
    querySnowflake(`
      SELECT ALERT_ID, ALERT_TYPE, METRIC_NAME, SEVERITY, DIVISION, AI_RECOMMENDATION, PREDICTED_BREACH_DATE
      FROM ${SCHEMA_INTELLIGENCE}.PREDICTIVE_ALERTS
      WHERE STATUS = 'ACTIVE'
      ORDER BY CASE SEVERITY WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END
      LIMIT 5
    `),
    querySnowflake(`
      SELECT COUNT(*) AS ANOMALY_COUNT,
        SUM(CASE WHEN SEVERITY = 'HIGH' THEN 1 ELSE 0 END) AS HIGH_COUNT
      FROM ${SCHEMA_INTELLIGENCE}.ANOMALIES
      WHERE STATUS IN ('NEW', 'ACKNOWLEDGED')
    `),
    querySnowflake(`
      SELECT
        FISCAL_PERIOD,
        SUM(CASE WHEN GL_CODE IN ('REV-001','REV-002','REV-003') THEN AMOUNT_AUD ELSE 0 END) AS REVENUE
      FROM ${SCHEMA_ACTUALS}.GL_ACTUALS
      WHERE FISCAL_YEAR = ${CURRENT_FY}
      GROUP BY FISCAL_PERIOD
      ORDER BY FISCAL_PERIOD
    `),
    querySnowflake(`
      SELECT
        COUNT(*) AS TOTAL_PROJECTS,
        SUM(APPROVED_BUDGET_AUD) AS TOTAL_BUDGET,
        SUM(SPENT_TO_DATE_AUD) AS TOTAL_SPENT,
        SUM(CASE WHEN STATUS = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS ACTIVE_PROJECTS
      FROM ${SCHEMA_CAPEX}.PROJECTS
    `),
  ])

  // Calculate BvA variance
  const bvaData = await querySnowflake(`
    SELECT
      SUM(b.BUDGET_AMOUNT_AUD) AS TOTAL_BUDGET,
      SUM(a.AMOUNT_AUD) AS TOTAL_ACTUAL,
      (SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD)) / NULLIF(ABS(SUM(b.BUDGET_AMOUNT_AUD)), 0) * 100 AS VARIANCE_PCT
    FROM ${SCHEMA_BUDGETS}.ANNUAL_BUDGET b
    JOIN ${SCHEMA_ACTUALS}.GL_ACTUALS a
      ON b.FISCAL_YEAR = a.FISCAL_YEAR
      AND b.FISCAL_PERIOD = a.FISCAL_PERIOD
      AND b.COST_CENTRE_ID = a.COST_CENTRE_ID
      AND b.GL_CODE = a.GL_CODE
    WHERE b.GL_CODE IN ('REV-001','REV-002','REV-003')
  `)

  const kpiData = {
    revenue: kpis[0]?.TOTAL_REVENUE || 0,
    netResult: kpis[0]?.NET_RESULT || 0,
    activeCentres: kpis[0]?.ACTIVE_CENTRES || 0,
    anomalyCount: anomalies[0]?.ANOMALY_COUNT || 0,
    highAnomalies: anomalies[0]?.HIGH_COUNT || 0,
    capexBudget: capexSummary[0]?.TOTAL_BUDGET || 0,
    capexSpent: capexSummary[0]?.TOTAL_SPENT || 0,
    activeProjects: capexSummary[0]?.ACTIVE_PROJECTS || 0,
    bvaVariancePct: bvaData[0]?.VARIANCE_PCT || 0,
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header with quick actions */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">CFO Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            ${FY_LABEL} — Consolidated
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/forecast"
            className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:opacity-90"
          >
            Reforecast
          </Link>
          <Link
            href="/scenarios/new"
            className="px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:opacity-80"
          >
            New Scenario
          </Link>
          <Link
            href="/board-pack"
            className="px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-md hover:opacity-80"
          >
            Board Pack
          </Link>
        </div>
      </div>

      {/* KPI Tiles */}
      <DashboardKpis data={kpiData} />

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart - spans 2 columns */}
        <div className="lg:col-span-2 border rounded-lg p-4">
          <h2 className="text-sm font-semibold mb-3">Revenue by Period ({FY_LABEL})</h2>
          <RevenueChart data={revenueByPeriod} />
        </div>

        {/* Alerts feed */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Active Alerts</h2>
            <Link href="/alerts" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <AlertsFeed alerts={alerts} />
        </div>
      </div>
    </div>
  )
}
