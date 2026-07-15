import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, CURRENT_FY, FY_LABEL } from "@/lib/constants"
import { WorkforceCharts } from "@/components/workforce-charts"

export const dynamic = "force-dynamic"

export default async function WorkforcePage() {
  let fteByDivision: any[] = []
  let costPerFte: any[] = []
  let overtimeData: any[] = []
  let casualMix: any[] = []
  let error: string | null = null

  try {
    const results = await Promise.all([
      querySnowflake(`
        SELECT
          h.FISCAL_PERIOD,
          c.DIVISION,
          SUM(h.FTE_COUNT) AS TOTAL_FTE,
          SUM(h.HEADCOUNT) AS TOTAL_HEADCOUNT,
          SUM(h.TOTAL_WAGES_AUD) AS TOTAL_WAGES
        FROM ${SCHEMA_ACTUALS}.HEADCOUNT_ACTUALS h
        JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON h.COST_CENTRE_ID = c.COST_CENTRE_ID
        WHERE h.FISCAL_YEAR = ${CURRENT_FY}
        GROUP BY h.FISCAL_PERIOD, c.DIVISION
        ORDER BY h.FISCAL_PERIOD, c.DIVISION
      `),
      querySnowflake(`
        SELECT
          c.DIVISION,
          c.REGION,
          SUM(h.TOTAL_WAGES_AUD) / NULLIF(SUM(h.FTE_COUNT), 0) AS COST_PER_FTE,
          AVG(h.AVG_HOURLY_RATE) AS AVG_RATE,
          AVG(h.CASUAL_RATIO) AS AVG_CASUAL_RATIO
        FROM ${SCHEMA_ACTUALS}.HEADCOUNT_ACTUALS h
        JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON h.COST_CENTRE_ID = c.COST_CENTRE_ID
        WHERE h.FISCAL_YEAR = ${CURRENT_FY}
        GROUP BY c.DIVISION, c.REGION
        ORDER BY c.DIVISION, c.REGION
      `),
      querySnowflake(`
        SELECT
          h.FISCAL_PERIOD,
          c.DIVISION,
          SUM(CASE WHEN h.DEPARTMENT = 'Floor' OR h.DEPARTMENT = 'Checkout' THEN h.TOTAL_WAGES_AUD ELSE 0 END) AS STORE_WAGES,
          SUM(CASE WHEN h.DEPARTMENT = 'Management' THEN h.TOTAL_WAGES_AUD ELSE 0 END) AS MGMT_WAGES,
          AVG(h.CASUAL_RATIO) AS AVG_CASUAL
        FROM ${SCHEMA_ACTUALS}.HEADCOUNT_ACTUALS h
        JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON h.COST_CENTRE_ID = c.COST_CENTRE_ID
        WHERE h.FISCAL_YEAR = ${CURRENT_FY}
        GROUP BY h.FISCAL_PERIOD, c.DIVISION
        ORDER BY h.FISCAL_PERIOD
      `),
      querySnowflake(`
        SELECT
          c.COST_CENTRE_ID,
          c.COST_CENTRE_NAME,
          c.DIVISION,
          c.REGION,
          AVG(h.CASUAL_RATIO) AS AVG_CASUAL_RATIO,
          SUM(h.FTE_COUNT) AS TOTAL_FTE,
          SUM(h.TOTAL_WAGES_AUD) / NULLIF(SUM(h.FTE_COUNT), 0) AS COST_PER_FTE
        FROM ${SCHEMA_ACTUALS}.HEADCOUNT_ACTUALS h
        JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON h.COST_CENTRE_ID = c.COST_CENTRE_ID
        WHERE h.FISCAL_YEAR = ${CURRENT_FY}
        GROUP BY c.COST_CENTRE_ID, c.COST_CENTRE_NAME, c.DIVISION, c.REGION
        ORDER BY AVG(h.CASUAL_RATIO) DESC
        LIMIT 20
      `),
    ])
    fteByDivision = results[0]
    costPerFte = results[1]
    overtimeData = results[2]
    casualMix = results[3]
  } catch (e: any) {
    error = e?.message || "Failed to load workforce data"
    console.error("[workforce]", error)
  }

  if (error) {
    return (
      <div className="p-6 max-w-[1400px] mx-auto">
        <h1 className="text-2xl font-bold">Workforce Analytics</h1>
        <div className="mt-4 p-4 border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 rounded-lg">
          <p className="text-sm text-red-700 dark:text-red-400">Error loading data: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Workforce Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">
          FTE trends, cost analysis, and headcount planning — {FY_LABEL}
        </p>
      </div>

      <WorkforceCharts
        fteByDivision={fteByDivision}
        costPerFte={costPerFte}
        overtimeData={overtimeData}
        casualMix={casualMix}
      />
    </div>
  )
}
