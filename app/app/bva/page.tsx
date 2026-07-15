import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_BUDGETS, SCHEMA_TRADE, CURRENT_FY, PRIOR_FY, FY_LABEL } from "@/lib/constants"
import { BvaTable } from "@/components/bva-table"
import { VarianceWaterfall } from "@/components/variance-waterfall"
import { ExportButton } from "@/components/export-button"
import { buildFilterSQL } from "@/lib/filters"
import { getConfig, configNum } from "@/lib/config"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>
}

export default async function BvaPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { periodClause } = buildFilterSQL(params)
  const config = await getConfig()
  const adverseThreshold = configNum(config, 'BVA_ADVERSE_THRESHOLD', 5)
  const favourableThreshold = configNum(config, 'BVA_FAVOURABLE_THRESHOLD', -5)
  const divFilter = params.division && params.division !== "All"
    ? `AND c.DIVISION = '${params.division}'` : ""
  const regFilter = params.region && params.region !== "All"
    ? `AND c.REGION = '${params.region}'` : ""

  const bvaData = await querySnowflake(`
    SELECT
      ps.GL_CODE,
      ps.GL_NAME,
      ps.PNL_LEVEL_1,
      ps.PNL_LEVEL_2,
      ps.SORT_ORDER,
      ps.SIGN_CONVENTION,
      SUM(b.BUDGET_AMOUNT_AUD) AS BUDGET,
      SUM(a.AMOUNT_AUD) AS ACTUAL,
      SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD) AS VARIANCE,
      CASE WHEN ABS(SUM(b.BUDGET_AMOUNT_AUD)) > 0
        THEN (SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD)) / ABS(SUM(b.BUDGET_AMOUNT_AUD)) * 100
        ELSE 0 END AS VARIANCE_PCT
    FROM ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps
    LEFT JOIN ${SCHEMA_BUDGETS}.ANNUAL_BUDGET b
      ON ps.GL_CODE = b.GL_CODE AND b.FISCAL_YEAR = ${CURRENT_FY}
    LEFT JOIN ${SCHEMA_ACTUALS}.GL_ACTUALS a
      ON ps.GL_CODE = a.GL_CODE AND a.FISCAL_YEAR = ${CURRENT_FY}
      AND a.COST_CENTRE_ID = b.COST_CENTRE_ID
      AND a.FISCAL_PERIOD = b.FISCAL_PERIOD
    LEFT JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c
      ON a.COST_CENTRE_ID = c.COST_CENTRE_ID
    WHERE ps.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
      ${periodClause.replace(/FISCAL_PERIOD/g, 'a.FISCAL_PERIOD')}
      ${divFilter} ${regFilter}
    GROUP BY ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.PNL_LEVEL_2, ps.SORT_ORDER, ps.SIGN_CONVENTION
    ORDER BY ps.SORT_ORDER
  `)

  // Prior Year actuals for comparison
  const pyData = await querySnowflake(`
    SELECT
      ps.PNL_LEVEL_1,
      SUM(a.AMOUNT_AUD) AS PY_AMOUNT
    FROM ${SCHEMA_ACTUALS}.GL_ACTUALS a
    JOIN ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps ON a.GL_CODE = ps.GL_CODE
    JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON a.COST_CENTRE_ID = c.COST_CENTRE_ID
    WHERE a.FISCAL_YEAR = ${PRIOR_FY}
      AND ps.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
      ${periodClause.replace(/FISCAL_PERIOD/g, 'a.FISCAL_PERIOD')}
      ${divFilter} ${regFilter}
    GROUP BY ps.PNL_LEVEL_1
  `)

  // Waterfall data: Revenue budget → volume effect → price/mix → actual
  const waterfallData = (() => {
    const revRows = bvaData.filter((r: any) => r.PNL_LEVEL_1 === 'Revenue')
    const cogsRows = bvaData.filter((r: any) => r.PNL_LEVEL_1 === 'COGS')
    const opexRows = bvaData.filter((r: any) => r.PNL_LEVEL_1 === 'Opex')

    const revBudget = revRows.reduce((s: number, r: any) => s + (r.BUDGET || 0), 0)
    const revActual = revRows.reduce((s: number, r: any) => s + (r.ACTUAL || 0), 0)
    const cogsBudget = cogsRows.reduce((s: number, r: any) => s + (r.BUDGET || 0), 0)
    const cogsActual = cogsRows.reduce((s: number, r: any) => s + (r.ACTUAL || 0), 0)
    const opexBudget = opexRows.reduce((s: number, r: any) => s + (r.BUDGET || 0), 0)
    const opexActual = opexRows.reduce((s: number, r: any) => s + (r.ACTUAL || 0), 0)

    const ebitBudget = revBudget + cogsBudget + opexBudget
    const ebitActual = revActual + cogsActual + opexActual

    return [
      { name: "Budget EBIT", value: ebitBudget, type: "base" },
      { name: "Revenue", value: revActual - revBudget, type: revActual >= revBudget ? "positive" : "negative" },
      { name: "COGS", value: cogsActual - cogsBudget, type: (cogsActual - cogsBudget) >= 0 ? "negative" : "positive" },
      { name: "Opex", value: opexActual - opexBudget, type: (opexActual - opexBudget) >= 0 ? "negative" : "positive" },
      { name: "Actual EBIT", value: ebitActual, type: "result" },
    ]
  })()

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Budget vs Actual</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {FY_LABEL} variance analysis with Prior Year comparison
          </p>
        </div>
        <ExportButton report="bva" />
      </div>

      {/* Summary cards with PY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {(() => {
          const revRow = bvaData.filter((r: any) => r.PNL_LEVEL_1 === 'Revenue')
          const totalBudget = revRow.reduce((s: number, r: any) => s + (r.BUDGET || 0), 0)
          const totalActual = revRow.reduce((s: number, r: any) => s + (r.ACTUAL || 0), 0)
          const revVar = totalBudget !== 0 ? ((totalActual - totalBudget) / Math.abs(totalBudget) * 100) : 0
          const pyRev = pyData.find((r: any) => r.PNL_LEVEL_1 === 'Revenue')?.PY_AMOUNT || 0
          const pyGrowth = pyRev !== 0 ? ((totalActual - pyRev) / Math.abs(pyRev) * 100) : 0

          const cards = [
            { label: "Revenue vs Budget", value: `${revVar >= 0 ? '+' : ''}${revVar.toFixed(1)}%`, rag: revVar >= 0 ? 'green' : 'red' },
            { label: "Revenue vs PY", value: `${pyGrowth >= 0 ? '+' : ''}${pyGrowth.toFixed(1)}%`, rag: pyGrowth >= 0 ? 'green' : 'red' },
            { label: `Lines Adverse (>${adverseThreshold}%)`, value: `${bvaData.filter((r: any) => r.SIGN_CONVENTION === -1 && r.VARIANCE_PCT > adverseThreshold).length}`, rag: 'amber' },
            { label: "Lines Favourable", value: `${bvaData.filter((r: any) => r.SIGN_CONVENTION === -1 && r.VARIANCE_PCT < favourableThreshold).length}`, rag: 'green' },
          ]

          const ragColors: Record<string, string> = { green: 'border-l-green-500', amber: 'border-l-amber-500', red: 'border-l-red-500' }
          return cards.map((c) => (
            <div key={c.label} className={`border rounded-lg p-3 border-l-4 ${ragColors[c.rag]}`}>
              <p className="text-[10px] font-medium text-muted-foreground uppercase">{c.label}</p>
              <p className="text-lg font-bold mt-1">{c.value}</p>
            </div>
          ))
        })()}
      </div>

      {/* Variance Waterfall */}
      <div className="border rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-3">EBIT Variance Bridge — Budget to Actual</h3>
        <VarianceWaterfall data={waterfallData} />
      </div>

      {/* BvA Table */}
      <div className="border rounded-lg overflow-hidden">
        <BvaTable data={bvaData} />
      </div>
    </div>
  )
}
