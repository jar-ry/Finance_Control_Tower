import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const team = searchParams.get("team") || "FINANCE"

    let data
    switch (team.toUpperCase()) {
      case "FINANCE":
        data = await querySnowflake(`SELECT * FROM ${SCHEMA_INPUTS}.FINANCE_PARAMS WHERE IS_CURRENT = TRUE ORDER BY DIVISION, REGION, FISCAL_PERIOD`)
        break
      case "PEOPLE":
        data = await querySnowflake(`SELECT * FROM ${SCHEMA_INPUTS}.PEOPLE_PARAMS WHERE IS_CURRENT = TRUE ORDER BY COST_CENTRE_ID, FISCAL_PERIOD`)
        break
      case "OPS":
        data = await querySnowflake(`SELECT * FROM ${SCHEMA_INPUTS}.OPS_PARAMS WHERE IS_CURRENT = TRUE ORDER BY COST_CENTRE_ID, FISCAL_PERIOD`)
        break
      default:
        return Response.json({ error: "Invalid team" }, { status: 400 })
    }

    return Response.json(data)
  } catch (e) {
    console.error(new Date().toISOString(), "[api/inputs GET]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Failed to fetch inputs" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { team, data } = body

    if (!team || !data) {
      return Response.json({ error: "Missing team or data" }, { status: 400 })
    }

    switch (team.toUpperCase()) {
      case "FINANCE":
        await querySnowflake(`
          INSERT INTO ${SCHEMA_INPUTS}.FINANCE_PARAMS
            (FISCAL_YEAR, FISCAL_PERIOD, DIVISION, REGION, COGS_PCT, MARKDOWN_PCT, SGA_PCT, REVENUE_GROWTH_PCT, SUBMITTED_BY)
          VALUES
            (${data.FISCAL_YEAR}, ${data.FISCAL_PERIOD}, '${data.DIVISION}', '${data.REGION}',
             ${data.COGS_PCT}, ${data.MARKDOWN_PCT}, ${data.SGA_PCT}, ${data.REVENUE_GROWTH_PCT},
             '${data.SUBMITTED_BY || "app-user"}')
        `)
        break
      case "PEOPLE":
        await querySnowflake(`
          INSERT INTO ${SCHEMA_INPUTS}.PEOPLE_PARAMS
            (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, PLANNED_FTE, PLANNED_HEADCOUNT, AVG_WAGE_RATE, CASUAL_RATIO, OVERTIME_BUDGET_PCT, SUBMITTED_BY)
          VALUES
            (${data.FISCAL_YEAR}, ${data.FISCAL_PERIOD}, '${data.COST_CENTRE_ID}',
             ${data.PLANNED_FTE}, ${data.PLANNED_HEADCOUNT}, ${data.AVG_WAGE_RATE},
             ${data.CASUAL_RATIO}, ${data.OVERTIME_BUDGET_PCT}, '${data.SUBMITTED_BY || "app-user"}')
        `)
        break
      case "OPS":
        await querySnowflake(`
          INSERT INTO ${SCHEMA_INPUTS}.OPS_PARAMS
            (FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID, SHRINKAGE_PCT, UTILITIES_AUD, FULFILMENT_COST_PER_UNIT, MAINTENANCE_AUD, SUBMITTED_BY)
          VALUES
            (${data.FISCAL_YEAR}, ${data.FISCAL_PERIOD}, '${data.COST_CENTRE_ID}',
             ${data.SHRINKAGE_PCT}, ${data.UTILITIES_AUD}, ${data.FULFILMENT_COST_PER_UNIT},
             ${data.MAINTENANCE_AUD}, '${data.SUBMITTED_BY || "app-user"}')
        `)
        break
      default:
        return Response.json({ error: "Invalid team" }, { status: 400 })
    }

    // Log submission
    await querySnowflake(`
      INSERT INTO ${SCHEMA_INPUTS}.SUBMISSION_LOG (TEAM, TABLE_NAME, SUBMITTED_BY, ACTION)
      VALUES ('${team.toUpperCase()}', '${team.toUpperCase()}_PARAMS', '${data.SUBMITTED_BY || "app-user"}', 'INSERT')
    `)

    return Response.json({ message: "Parameters submitted successfully" })
  } catch (e) {
    console.error(new Date().toISOString(), "[api/inputs POST]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Failed to submit inputs" }, { status: 500 })
  }
}
