import { querySnowflake, querySnowflakeLongRunning } from "@/lib/snowflake"
import { SCHEMA_SCENARIOS, CURRENT_FY } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const data = await querySnowflake(`
      SELECT SCENARIO_ID, SCENARIO_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_AT,
             BASELINE_YEAR, FORECAST_PERIODS
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_RUNS
      ORDER BY CREATED_AT DESC
    `)
    return Response.json(data)
  } catch (e) {
    console.error(new Date().toISOString(), "[api/scenarios GET]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Failed to fetch scenarios" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, params, advanced_overrides, scope, mode } = body

    if (!name) {
      return Response.json({ error: "Scenario name is required" }, { status: 400 })
    }

    // Generate a scenario ID
    const idResult = await querySnowflake(`SELECT UUID_STRING() AS ID`)
    const scenarioId = idResult[0].ID

    // Create scenario run
    await querySnowflake(`
      INSERT INTO ${SCHEMA_SCENARIOS}.SCENARIO_RUNS
        (SCENARIO_ID, SCENARIO_NAME, DESCRIPTION, CREATED_BY, STATUS, BASELINE_YEAR, BASELINE_PERIOD, FORECAST_PERIODS)
      VALUES
        ('${scenarioId}', '${name.replace(/'/g, "''")}', '${(description || "").replace(/'/g, "''")}',
         CURRENT_USER(), 'DRAFT', ${CURRENT_FY}, 12, 6)
    `)

    // Insert macro scenario parameters (simple mode knobs)
    if (params) {
      const paramEntries = Object.entries(params).filter(([, v]) => v !== null && v !== undefined)
      for (const [paramName, paramValue] of paramEntries) {
        const division = scope?.division ? `'${scope.division}'` : "NULL"
        const region = scope?.region ? `'${scope.region}'` : "NULL"
        await querySnowflake(`
          INSERT INTO ${SCHEMA_SCENARIOS}.SCENARIO_PARAMS (SCENARIO_ID, PARAM_NAME, PARAM_VALUE, PARAM_UNIT, DIVISION, REGION)
          VALUES ('${scenarioId}', '${paramName}', ${paramValue}, 'PCT', ${division}, ${region})
        `)
      }
    }

    // Insert advanced overrides (granular team parameter overrides)
    if (mode === "advanced" && advanced_overrides) {
      const overrideEntries = Object.entries(advanced_overrides).filter(([, v]) => v !== null && v !== undefined)
      for (const [paramName, paramValue] of overrideEntries) {
        const division = scope?.division ? `'${scope.division}'` : "NULL"
        const region = scope?.region ? `'${scope.region}'` : "NULL"
        // Determine unit based on param name
        const unit = paramName.includes("RATE") || paramName.includes("COST") ? "AUD" : "PCT"
        await querySnowflake(`
          INSERT INTO ${SCHEMA_SCENARIOS}.SCENARIO_PARAMS (SCENARIO_ID, PARAM_NAME, PARAM_VALUE, PARAM_UNIT, DIVISION, REGION)
          VALUES ('${scenarioId}', '${paramName}', ${paramValue}, '${unit}', ${division}, ${region})
        `)
      }
    }

    // Run simulation via stored procedure (long-running)
    const result = await querySnowflakeLongRunning(
      `CALL ${SCHEMA_SCENARIOS}.RUN_SIMULATION('${scenarioId}')`
    )

    const message = result[0]?.RUN_SIMULATION || "Simulation complete"

    return Response.json({ scenarioId, message })
  } catch (e) {
    console.error(new Date().toISOString(), "[api/scenarios POST]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Failed to run scenario" }, { status: 500 })
  }
}
