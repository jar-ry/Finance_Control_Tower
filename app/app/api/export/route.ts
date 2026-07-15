import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_BUDGETS, SCHEMA_TRADE, CURRENT_FY, FY_LABEL } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const report = searchParams.get("report") || "bva"
  const format = searchParams.get("format") || "csv"

  let data: any[] = []
  let filename = "export"

  try {
    switch (report) {
      case "bva":
        filename = `budget_vs_actual_${FY_LABEL.toLowerCase()}`
        data = await querySnowflake(`
          SELECT ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.PNL_LEVEL_2,
            SUM(b.BUDGET_AMOUNT_AUD) AS BUDGET_AUD,
            SUM(a.AMOUNT_AUD) AS ACTUAL_AUD,
            SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD) AS VARIANCE_AUD,
            CASE WHEN ABS(SUM(b.BUDGET_AMOUNT_AUD)) > 0
              THEN ROUND((SUM(a.AMOUNT_AUD) - SUM(b.BUDGET_AMOUNT_AUD)) / ABS(SUM(b.BUDGET_AMOUNT_AUD)) * 100, 1)
              ELSE 0 END AS VARIANCE_PCT
          FROM ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps
          LEFT JOIN ${SCHEMA_BUDGETS}.ANNUAL_BUDGET b ON ps.GL_CODE = b.GL_CODE AND b.FISCAL_YEAR = ${CURRENT_FY}
          LEFT JOIN ${SCHEMA_ACTUALS}.GL_ACTUALS a ON ps.GL_CODE = a.GL_CODE AND a.FISCAL_YEAR = ${CURRENT_FY}
            AND a.COST_CENTRE_ID = b.COST_CENTRE_ID AND a.FISCAL_PERIOD = b.FISCAL_PERIOD
          WHERE ps.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
          GROUP BY ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.PNL_LEVEL_2, ps.SORT_ORDER
          ORDER BY ps.SORT_ORDER
        `)
        break

      case "trade":
        filename = `trade_performance_${FY_LABEL.toLowerCase()}`
        data = await querySnowflake(`
          SELECT c.DIVISION, c.REGION, c.COST_CENTRE_NAME, ch.CHANNEL_NAME, p.RBU, p.DEPARTMENT,
            SUM(s.SALES_AUD) AS SALES_AUD, SUM(s.MARGIN_AUD) AS MARGIN_AUD,
            ROUND(SUM(s.MARGIN_AUD) / NULLIF(SUM(s.SALES_AUD), 0) * 100, 1) AS MARGIN_PCT,
            SUM(s.UNITS) AS UNITS, SUM(s.TRANSACTIONS) AS TRANSACTIONS,
            ROUND(SUM(s.SALES_AUD) / NULLIF(SUM(s.UNITS), 0), 2) AS ASP
          FROM ${SCHEMA_TRADE}.SALES_FACT s
          JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
          JOIN ${SCHEMA_TRADE}.CHANNEL_DIM ch ON s.CHANNEL_ID = ch.CHANNEL_ID
          JOIN ${SCHEMA_TRADE}.PRODUCT_HIERARCHY p ON s.PRODUCT_ID = p.PRODUCT_ID
          WHERE s.FISCAL_YEAR = ${CURRENT_FY}
          GROUP BY c.DIVISION, c.REGION, c.COST_CENTRE_NAME, ch.CHANNEL_NAME, p.RBU, p.DEPARTMENT
          ORDER BY c.DIVISION, c.REGION, SALES_AUD DESC
        `)
        break

      case "stores":
        filename = `store_performance_${FY_LABEL.toLowerCase()}`
        data = await querySnowflake(`
          SELECT c.COST_CENTRE_ID, c.COST_CENTRE_NAME, c.DIVISION, c.REGION, c.STORE_COUNT,
            SUM(sp.REVENUE_AUD) AS REVENUE, SUM(sp.TRANSACTIONS) AS TRANSACTIONS,
            ROUND(AVG(sp.AVG_BASKET_SIZE), 2) AS AVG_BASKET,
            ROUND(AVG(sp.NPS_SCORE), 1) AS NPS,
            ROUND(AVG(sp.SHRINKAGE_PCT) * 100, 2) AS SHRINKAGE_PCT
          FROM ${SCHEMA_ACTUALS}.STORE_PERFORMANCE sp
          JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON sp.COST_CENTRE_ID = c.COST_CENTRE_ID
          WHERE sp.FISCAL_YEAR = ${CURRENT_FY}
          GROUP BY c.COST_CENTRE_ID, c.COST_CENTRE_NAME, c.DIVISION, c.REGION, c.STORE_COUNT
          ORDER BY REVENUE DESC
        `)
        break

      default:
        return new Response("Unknown report type", { status: 400 })
    }

    if (data.length === 0) {
      return new Response("No data available", { status: 404 })
    }

    // Generate CSV
    const headers = Object.keys(data[0])
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((h) => {
          const val = row[h]
          if (val === null || val === undefined) return ""
          if (typeof val === "string" && val.includes(",")) return `"${val}"`
          return String(val)
        }).join(",")
      ),
    ]
    const csv = csvRows.join("\n")

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}.csv"`,
      },
    })
  } catch (error: any) {
    return new Response(`Export failed: ${error.message}`, { status: 500 })
  }
}
