import { querySnowflakeLongRunning } from "@/lib/snowflake"
import { SCHEMA_SCENARIOS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const scenarioA = searchParams.get("a")
    const scenarioB = searchParams.get("b") || null

    if (!scenarioA) {
      return Response.json({ error: "Scenario A is required" }, { status: 400 })
    }

    // Run comparison procedure
    const bArg = scenarioB ? `'${scenarioB}'` : "NULL"
    await querySnowflakeLongRunning(
      `CALL ${SCHEMA_SCENARIOS}.COMPARE_SCENARIOS('${scenarioA}', ${bArg})`
    )

    return Response.json({ message: "Comparison generated successfully" })
  } catch (e) {
    console.error(new Date().toISOString(), "[api/compare]", e)
    return Response.json({ error: e instanceof Error ? e.message : "Comparison failed" }, { status: 500 })
  }
}
