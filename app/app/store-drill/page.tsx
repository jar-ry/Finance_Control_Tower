import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, CURRENT_FY } from "@/lib/constants"
import { StoreDrillView } from "@/components/store-drill-view"

export const dynamic = "force-dynamic"

export default async function StoreDrillPage() {
  const storeData = await querySnowflake(`
    SELECT
      c.COST_CENTRE_ID,
      c.COST_CENTRE_NAME,
      c.DIVISION,
      c.REGION,
      c.STORE_CLUSTER,
      c.STORE_COUNT,
      SUM(CASE WHEN gl.GL_CODE IN ('REV-001','REV-002','REV-003') THEN gl.AMOUNT_AUD ELSE 0 END) AS REVENUE,
      SUM(gl.AMOUNT_AUD) AS NET_RESULT,
      SUM(CASE WHEN gl.GL_CODE IN ('REV-001','REV-002','REV-003') THEN gl.AMOUNT_AUD ELSE 0 END) +
        SUM(CASE WHEN gl.GL_CODE NOT IN ('REV-001','REV-002','REV-003') THEN gl.AMOUNT_AUD ELSE 0 END) AS EBIT_PROXY
    FROM ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c
    LEFT JOIN ${SCHEMA_ACTUALS}.GL_ACTUALS gl
      ON c.COST_CENTRE_ID = gl.COST_CENTRE_ID AND gl.FISCAL_YEAR = ${CURRENT_FY}
    WHERE c.IS_ACTIVE = TRUE
    GROUP BY c.COST_CENTRE_ID, c.COST_CENTRE_NAME, c.DIVISION, c.REGION, c.STORE_CLUSTER, c.STORE_COUNT
    ORDER BY c.DIVISION, REVENUE DESC
  `)

  const storeKpis = await querySnowflake(`
    SELECT
      sp.COST_CENTRE_ID,
      AVG(sp.AVG_BASKET_SIZE) AS AVG_BASKET,
      AVG(sp.NPS_SCORE) AS AVG_NPS,
      AVG(sp.SHRINKAGE_PCT) AS AVG_SHRINKAGE,
      SUM(sp.TRANSACTIONS) AS TOTAL_TRANSACTIONS
    FROM ${SCHEMA_ACTUALS}.STORE_PERFORMANCE sp
    WHERE sp.FISCAL_YEAR = ${CURRENT_FY}
    GROUP BY sp.COST_CENTRE_ID
  `)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Store Drill-Down</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Store-level P&L and KPI analysis — click any store for detail
        </p>
      </div>

      <StoreDrillView storeData={storeData} storeKpis={storeKpis} />
    </div>
  )
}
