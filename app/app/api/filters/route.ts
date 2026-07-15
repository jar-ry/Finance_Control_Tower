import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_TRADE } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const [divisions, regions, channels] = await Promise.all([
      querySnowflake(`
        SELECT DISTINCT DIVISION FROM ${SCHEMA_ACTUALS}.COST_CENTRE_HIER
        WHERE IS_ACTIVE = TRUE ORDER BY DIVISION
      `),
      querySnowflake(`
        SELECT DISTINCT REGION FROM ${SCHEMA_ACTUALS}.COST_CENTRE_HIER
        WHERE IS_ACTIVE = TRUE ORDER BY REGION
      `),
      querySnowflake(`
        SELECT DISTINCT CHANNEL_NAME FROM ${SCHEMA_TRADE}.CHANNEL_DIM ORDER BY CHANNEL_NAME
      `),
    ])

    return Response.json({
      divisions: divisions.map((r: any) => r.DIVISION),
      regions: regions.map((r: any) => r.REGION),
      channels: channels.map((r: any) => r.CHANNEL_NAME),
    })
  } catch (e) {
    return Response.json({ divisions: [], regions: [], channels: [] }, { status: 500 })
  }
}
