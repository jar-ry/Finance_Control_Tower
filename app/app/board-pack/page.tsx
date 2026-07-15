import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_BUDGETS, SCHEMA_CAPEX, SCHEMA_INTELLIGENCE, CURRENT_FY, FY_LABEL } from "@/lib/constants"
import { getConfig, configNum } from "@/lib/config"

export const dynamic = "force-dynamic"

export default async function BoardPackPage() {
  const [pnlSummary, alerts, anomalies, capex, headcount] = await Promise.all([
    querySnowflake(`
      SELECT
        ps.PNL_LEVEL_1,
        SUM(a.AMOUNT_AUD) AS ACTUAL,
        SUM(b.BUDGET_AMOUNT_AUD) AS BUDGET
      FROM ${SCHEMA_ACTUALS}.GL_ACTUALS a
      JOIN ${SCHEMA_BUDGETS}.ANNUAL_BUDGET b
        ON a.FISCAL_YEAR = b.FISCAL_YEAR AND a.FISCAL_PERIOD = b.FISCAL_PERIOD
        AND a.COST_CENTRE_ID = b.COST_CENTRE_ID AND a.GL_CODE = b.GL_CODE
      JOIN ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps ON a.GL_CODE = ps.GL_CODE
      WHERE a.FISCAL_YEAR = ${CURRENT_FY}
      GROUP BY ps.PNL_LEVEL_1
      ORDER BY MIN(ps.SORT_ORDER)
    `),
    querySnowflake(`
      SELECT METRIC_NAME, SEVERITY, AI_RECOMMENDATION, DIVISION
      FROM ${SCHEMA_INTELLIGENCE}.PREDICTIVE_ALERTS
      WHERE STATUS = 'ACTIVE' AND SEVERITY IN ('HIGH', 'MEDIUM')
      ORDER BY CASE SEVERITY WHEN 'HIGH' THEN 1 ELSE 2 END
      LIMIT 3
    `),
    querySnowflake(`
      SELECT COUNT(*) AS TOTAL, SUM(CASE WHEN SEVERITY = 'HIGH' THEN 1 ELSE 0 END) AS HIGH_SEV
      FROM ${SCHEMA_INTELLIGENCE}.ANOMALIES
      WHERE STATUS IN ('NEW', 'ACKNOWLEDGED')
    `),
    querySnowflake(`
      SELECT
        SUM(APPROVED_BUDGET_AUD) AS TOTAL_BUDGET,
        SUM(SPENT_TO_DATE_AUD) AS TOTAL_SPENT,
        COUNT(CASE WHEN STATUS = 'IN_PROGRESS' THEN 1 END) AS ACTIVE,
        COUNT(CASE WHEN STATUS = 'PROPOSED' THEN 1 END) AS PROPOSED
      FROM ${SCHEMA_CAPEX}.PROJECTS
    `),
    querySnowflake(`
      SELECT
        SUM(FTE_COUNT) AS TOTAL_FTE,
        SUM(TOTAL_WAGES_AUD) AS TOTAL_WAGES,
        COUNT(DISTINCT FISCAL_PERIOD) AS PERIODS_WITH_DATA
      FROM ${SCHEMA_ACTUALS}.HEADCOUNT_ACTUALS
      WHERE FISCAL_YEAR = ${CURRENT_FY}
    `),
  ])

  const config = await getConfig()
  const ebitTarget = configNum(config, 'EBIT_MARGIN_TARGET', 8.0)

  const revData = pnlSummary.find((r: any) => r.PNL_LEVEL_1 === 'Revenue')
  const cogsData = pnlSummary.find((r: any) => r.PNL_LEVEL_1 === 'COGS')
  const opexData = pnlSummary.find((r: any) => r.PNL_LEVEL_1 === 'Opex')

  const totalRevActual = revData?.ACTUAL || 0
  const totalRevBudget = revData?.BUDGET || 0
  const revVar = totalRevBudget !== 0 ? ((totalRevActual - totalRevBudget) / Math.abs(totalRevBudget) * 100) : 0

  const ebitActual = (revData?.ACTUAL || 0) + (cogsData?.ACTUAL || 0) + (opexData?.ACTUAL || 0)
  const ebitBudget = (revData?.BUDGET || 0) + (cogsData?.BUDGET || 0) + (opexData?.BUDGET || 0)

  const capexUtil = capex[0]?.TOTAL_BUDGET > 0 ? (capex[0].TOTAL_SPENT / capex[0].TOTAL_BUDGET * 100) : 0

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-8">
      {/* Header */}
      <div className="text-center border-b pb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-widest">Executive Summary</p>
        <h1 className="text-3xl font-bold mt-2">Executive Board Pack</h1>
        <p className="text-sm text-muted-foreground mt-1">{FY_LABEL} Year-to-Date Summary</p>
      </div>

      {/* P&L Summary */}
      <section>
        <h2 className="text-lg font-semibold mb-3 border-b pb-1">Financial Performance</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="border rounded-lg p-4">
            <p className="text-xs text-muted-foreground">Revenue YTD</p>
            <p className="text-2xl font-bold">${(totalRevActual / 1_000_000_000).toFixed(2)}B</p>
            <p className={`text-xs mt-1 ${revVar >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {revVar >= 0 ? '+' : ''}{revVar.toFixed(1)}% vs budget
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-xs text-muted-foreground">EBIT YTD</p>
            <p className="text-2xl font-bold">${(ebitActual / 1_000_000).toFixed(0)}M</p>
            <p className="text-xs mt-1 text-muted-foreground">
              Budget: ${(ebitBudget / 1_000_000).toFixed(0)}M
            </p>
          </div>
          <div className="border rounded-lg p-4">
            <p className="text-xs text-muted-foreground">EBIT Margin</p>
            <p className="text-2xl font-bold">{totalRevActual !== 0 ? (ebitActual / totalRevActual * 100).toFixed(1) : 0}%</p>
            <p className="text-xs mt-1 text-muted-foreground">Target: {ebitTarget.toFixed(1)}%</p>
          </div>
        </div>
      </section>

      {/* Risks & Alerts */}
      <section>
        <h2 className="text-lg font-semibold mb-3 border-b pb-1">Key Risks & Alerts</h2>
        <div className="space-y-2">
          {alerts.map((a: any, i: number) => (
            <div key={i} className="flex gap-3 items-start border rounded-md p-3">
              <span className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                a.SEVERITY === 'HIGH' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
              }`}>{a.SEVERITY}</span>
              <div>
                <p className="text-xs font-medium">{a.METRIC_NAME} ({a.DIVISION})</p>
                <p className="text-xs text-muted-foreground mt-0.5">{a.AI_RECOMMENDATION}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Headcount & Capex */}
      <section className="grid grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-semibold mb-3 border-b pb-1">Workforce</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total FTE (YTD avg)</span>
              <span className="font-mono font-medium">{((headcount[0]?.TOTAL_FTE || 0) / (headcount[0]?.PERIODS_WITH_DATA || 12)).toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Wages YTD</span>
              <span className="font-mono font-medium">${((headcount[0]?.TOTAL_WAGES || 0) / 1_000_000).toFixed(0)}M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Open anomalies</span>
              <span className="font-mono font-medium">{anomalies[0]?.TOTAL || 0} ({anomalies[0]?.HIGH_SEV || 0} high)</span>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold mb-3 border-b pb-1">Capital Expenditure</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Budget</span>
              <span className="font-mono font-medium">${(capex[0]?.TOTAL_BUDGET / 1_000_000).toFixed(0)}M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Spent</span>
              <span className="font-mono font-medium">${(capex[0]?.TOTAL_SPENT / 1_000_000).toFixed(0)}M ({capexUtil.toFixed(0)}%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active / Proposed</span>
              <span className="font-mono font-medium">{capex[0]?.ACTIVE || 0} / {capex[0]?.PROPOSED || 0}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Decisions Required */}
      <section>
        <h2 className="text-lg font-semibold mb-3 border-b pb-1">Decisions Required</h2>
        <div className="space-y-2">
          <div className="flex items-start gap-2 border-l-4 border-l-red-500 pl-3 py-1">
            <p className="text-xs"><span className="font-medium">Capital Allocation:</span> FY25 capex {capexUtil.toFixed(0)}% committed. Board must prioritise Rockingham (ROI 14%) vs Anko UK (ROI 15%, higher risk). Recommend defer UK to FY26.</p>
          </div>
          <div className="flex items-start gap-2 border-l-4 border-l-amber-500 pl-3 py-1">
            <p className="text-xs"><span className="font-medium">Headcount:</span> VIC casual ratio at 42% exceeds 35% target. Recommend converting 180 casuals to part-time. Net cost: $700K/year.</p>
          </div>
          <div className="flex items-start gap-2 border-l-4 border-l-amber-500 pl-3 py-1">
            <p className="text-xs"><span className="font-medium">Cost Optimisation:</span> Target QLD stores declining. Accelerate Chadstone conversion and evaluate 2 additional QLD conversions for FY26.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
