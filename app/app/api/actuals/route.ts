import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, CURRENT_FY } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const division = searchParams.get("division")
    const period = searchParams.get("period")

    let whereClause = `WHERE gl.FISCAL_YEAR = ${CURRENT_FY}`
    if (division) whereClause += ` AND cc.DIVISION = '${division}'`
    if (period) whereClause += ` AND gl.FISCAL_PERIOD = ${parseInt(period)}`

    const data = await querySnowflake(`
      SELECT
        pnl.PNL_LEVEL_1,
        pnl.GL_CODE,
        pnl.GL_NAME,
        cc.DIVISION,
        gl.FISCAL_PERIOD,
        SUM(gl.AMOUNT_AUD) AS AMOUNT
      FROM ${SCHEMA_ACTUALS}.GL_ACTUALS gl
      JOIN ${SCHEMA_ACTUALS}.PNL_STRUCTURE pnl ON gl.GL_CODE = pnl.GL_CODE
      JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER cc ON gl.COST_CENTRE_ID = cc.COST_CENTRE_ID
      ${whereClause}
      GROUP BY pnl.PNL_LEVEL_1, pnl.GL_CODE, pnl.GL_NAME, cc.DIVISION, gl.FISCAL_PERIOD
      ORDER BY pnl.GL_CODE, cc.DIVISION, gl.FISCAL_PERIOD
    `)

    return Response.json(data)
  } catch (e) {
    console.error(new Date().toISOString(), "[api/actuals]", e)
    return Response.json(
      { error: e instanceof Error ? e.message : "Failed to fetch actuals" },
      { status: 500 }
    )
  }
}
