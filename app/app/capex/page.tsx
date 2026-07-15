import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_CAPEX, CURRENT_FY } from "@/lib/constants"
import { CapexDashboard } from "@/components/capex-dashboard"

export const dynamic = "force-dynamic"

export default async function CapexPage() {
  const [projects, monthlySpend] = await Promise.all([
    querySnowflake(`
      SELECT
        PROJECT_ID, PROJECT_NAME, PROJECT_TYPE, DIVISION, REGION,
        APPROVED_BUDGET_AUD, SPENT_TO_DATE_AUD, FORECAST_TOTAL_AUD,
        STATUS, START_DATE, TARGET_COMPLETE, EXPECTED_ROI_PCT,
        PAYBACK_MONTHS, APPROVED_BY, NOTES
      FROM ${SCHEMA_CAPEX}.PROJECTS
      ORDER BY CASE STATUS
        WHEN 'IN_PROGRESS' THEN 1
        WHEN 'APPROVED' THEN 2
        WHEN 'PROPOSED' THEN 3
        ELSE 4 END,
        EXPECTED_ROI_PCT DESC
    `),
    querySnowflake(`
      SELECT
        ms.FISCAL_PERIOD,
        p.PROJECT_NAME,
        p.PROJECT_TYPE,
        SUM(ms.AMOUNT_AUD) AS SPEND
      FROM ${SCHEMA_CAPEX}.MONTHLY_SPEND ms
      JOIN ${SCHEMA_CAPEX}.PROJECTS p ON ms.PROJECT_ID = p.PROJECT_ID
      WHERE ms.FISCAL_YEAR = ${CURRENT_FY}
      GROUP BY ms.FISCAL_PERIOD, p.PROJECT_NAME, p.PROJECT_TYPE
      ORDER BY ms.FISCAL_PERIOD
    `),
  ])

  const totalBudget = projects.reduce((s: number, p: any) => s + (p.APPROVED_BUDGET_AUD || 0), 0)
  const totalSpent = projects.reduce((s: number, p: any) => s + (p.SPENT_TO_DATE_AUD || 0), 0)
  const activeCount = projects.filter((p: any) => p.STATUS === 'IN_PROGRESS').length

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Capital Expenditure</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Project pipeline, spend tracking, and ROI analysis
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase">Total Budget</p>
          <p className="text-xl font-bold">${(totalBudget / 1_000_000).toFixed(1)}M</p>
        </div>
        <div className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase">Spent to Date</p>
          <p className="text-xl font-bold">${(totalSpent / 1_000_000).toFixed(1)}M</p>
        </div>
        <div className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase">Utilisation</p>
          <p className="text-xl font-bold">{((totalSpent / totalBudget) * 100).toFixed(0)}%</p>
        </div>
        <div className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase">Active Projects</p>
          <p className="text-xl font-bold">{activeCount}</p>
        </div>
      </div>

      <CapexDashboard projects={projects} monthlySpend={monthlySpend} />
    </div>
  )
}
