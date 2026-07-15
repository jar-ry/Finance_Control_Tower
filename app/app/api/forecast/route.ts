import { querySnowflake, querySnowflakeLongRunning } from "@/lib/snowflake"
import { SCHEMA_FORECASTS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const data = await querySnowflake(`
      SELECT COST_CENTRE_ID, FORECAST_DATE, FORECAST_PERIOD,
             REVENUE_FORECAST, REVENUE_LOWER_95, REVENUE_UPPER_95, CONFIDENCE
      FROM ${SCHEMA_FORECASTS}.REVENUE_FORECAST
      ORDER BY COST_CENTRE_ID, FORECAST_DATE
    `)
    return Response.json(data)
  } catch (e) {
    console.error(new Date().toISOString(), "[api/forecast GET]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Failed to fetch forecasts" }, { status: 500 })
  }
}

export async function POST() {
  try {
    const result = await querySnowflakeLongRunning(
      `CALL ${SCHEMA_FORECASTS}.GENERATE_REVENUE_FORECAST(6)`
    )
    const message = result[0]?.GENERATE_REVENUE_FORECAST || "Forecast generated"
    return Response.json({ message })
  } catch (e) {
    console.error(new Date().toISOString(), "[api/forecast POST]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Forecast generation failed" }, { status: 500 })
  }
}
