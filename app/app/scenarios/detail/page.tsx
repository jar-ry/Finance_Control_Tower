import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_SCENARIOS } from "@/lib/constants"
import { WaterfallChart } from "@/components/waterfall-chart"

export const dynamic = "force-dynamic"

export default async function ScenarioDetailPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams

  if (!id) {
    return <main className="p-6"><p>No scenario ID provided. Go back to <a href="/scenarios" className="text-[var(--brand-primary)] underline">scenarios list</a>.</p></main>
  }

  const [meta, results, scenarioParams] = await Promise.all([
    querySnowflake(`
      SELECT SCENARIO_ID, SCENARIO_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_AT
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_RUNS
      WHERE SCENARIO_ID = '${id}'
    `),
    querySnowflake(`
      SELECT FISCAL_PERIOD,
             SUM(BASELINE_AMOUNT) AS TOTAL_BASELINE,
             SUM(SCENARIO_AMOUNT) AS TOTAL_SCENARIO,
             SUM(DELTA_AMOUNT) AS TOTAL_DELTA
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_RESULTS
      WHERE SCENARIO_ID = '${id}'
      GROUP BY FISCAL_PERIOD
      ORDER BY FISCAL_PERIOD
    `),
    querySnowflake(`
      SELECT PARAM_NAME, PARAM_VALUE, PARAM_UNIT
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_PARAMS
      WHERE SCENARIO_ID = '${id}'
    `),
  ])

  const scenario = meta[0]
  if (!scenario) {
    return <main className="p-6"><p>Scenario not found.</p></main>
  }

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{scenario.SCENARIO_NAME}</h1>
        <p className="text-sm text-muted-foreground mt-1">{scenario.DESCRIPTION}</p>
        <p className="text-xs text-muted-foreground mt-1">
          Created by {scenario.CREATED_BY} · {new Date(scenario.CREATED_AT).toLocaleDateString()}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {scenarioParams.map((p: any) => (
          <div key={p.PARAM_NAME} className="border rounded-lg p-3">
            <p className="text-xs text-muted-foreground">{p.PARAM_NAME.replace(/_/g, " ")}</p>
            <p className="text-lg font-bold">
              {p.PARAM_VALUE != null ? `${p.PARAM_VALUE > 0 ? "+" : ""}${p.PARAM_VALUE}${p.PARAM_UNIT === "PCT" ? "%" : ""}` : "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="border rounded-lg p-4">
        <h2 className="text-sm font-semibold mb-3">EBIT Impact by Period (Scenario vs Baseline)</h2>
        <WaterfallChart data={results} />
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left">Period</th>
              <th className="py-2 px-3 text-right">Baseline EBIT</th>
              <th className="py-2 px-3 text-right">Scenario EBIT</th>
              <th className="py-2 px-3 text-right">Delta</th>
              <th className="py-2 px-3 text-right">Delta %</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row: any) => (
              <tr key={row.FISCAL_PERIOD} className="border-b">
                <td className="py-1.5 px-3">P{row.FISCAL_PERIOD}</td>
                <td className="py-1.5 px-3 text-right">${(row.TOTAL_BASELINE / 1_000_000).toFixed(1)}M</td>
                <td className="py-1.5 px-3 text-right">${(row.TOTAL_SCENARIO / 1_000_000).toFixed(1)}M</td>
                <td className={`py-1.5 px-3 text-right font-medium ${row.TOTAL_DELTA >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {row.TOTAL_DELTA >= 0 ? "+" : ""}${(row.TOTAL_DELTA / 1_000_000).toFixed(1)}M
                </td>
                <td className={`py-1.5 px-3 text-right ${row.TOTAL_DELTA >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {row.TOTAL_BASELINE !== 0 ? `${((row.TOTAL_DELTA / row.TOTAL_BASELINE) * 100).toFixed(1)}%` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
