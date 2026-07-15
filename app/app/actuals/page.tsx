import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, CURRENT_FY, FY_LABEL } from "@/lib/constants"
import { PnlTable } from "@/components/pnl-table"

export const dynamic = "force-dynamic"

export default async function ActualsPage() {
  const pnlData = await querySnowflake(`
    SELECT
      pnl.PNL_LEVEL_1,
      pnl.PNL_LEVEL_2,
      pnl.GL_CODE,
      pnl.GL_NAME,
      pnl.SORT_ORDER,
      cc.DIVISION,
      gl.FISCAL_PERIOD,
      SUM(gl.AMOUNT_AUD) AS AMOUNT
    FROM ${SCHEMA_ACTUALS}.GL_ACTUALS gl
    JOIN ${SCHEMA_ACTUALS}.PNL_STRUCTURE pnl ON gl.GL_CODE = pnl.GL_CODE
    JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER cc ON gl.COST_CENTRE_ID = cc.COST_CENTRE_ID
    WHERE gl.FISCAL_YEAR = ${CURRENT_FY}
    GROUP BY pnl.PNL_LEVEL_1, pnl.PNL_LEVEL_2, pnl.GL_CODE, pnl.GL_NAME, pnl.SORT_ORDER, cc.DIVISION, gl.FISCAL_PERIOD
    ORDER BY pnl.SORT_ORDER, cc.DIVISION, gl.FISCAL_PERIOD
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold">P&L Actuals — {FY_LABEL}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          General ledger actuals by division, sourced from SAP
        </p>
      </div>
      <PnlTable data={pnlData} />
    </main>
  )
}
