import Link from "next/link"
import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_SCENARIOS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export default async function ScenariosPage() {
  const scenarios = await querySnowflake(`
    SELECT SCENARIO_ID, SCENARIO_NAME, DESCRIPTION, STATUS, CREATED_BY, CREATED_AT,
           BASELINE_YEAR, FORECAST_PERIODS
    FROM ${SCHEMA_SCENARIOS}.SCENARIO_RUNS
    ORDER BY CREATED_AT DESC
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scenarios</h1>
          <p className="text-sm text-muted-foreground mt-1">
            All simulation runs — tune parameters and model P&L impact
          </p>
        </div>
        <Link
          href="/scenarios/new"
          className="px-4 py-2 bg-[var(--brand-primary)] text-white text-sm font-medium rounded-md hover:opacity-90"
        >
          + New Scenario
        </Link>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left">Name</th>
              <th className="py-2 px-3 text-left">Description</th>
              <th className="py-2 px-3 text-left">Status</th>
              <th className="py-2 px-3 text-left">Created By</th>
              <th className="py-2 px-3 text-left">Date</th>
              <th className="py-2 px-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((row: any) => (
              <tr key={row.SCENARIO_ID} className="border-b hover:bg-muted/30">
                <td className="py-2 px-3 font-medium">{row.SCENARIO_NAME}</td>
                <td className="py-2 px-3 text-muted-foreground max-w-xs truncate">{row.DESCRIPTION}</td>
                <td className="py-2 px-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    row.STATUS === "COMPLETE" ? "bg-emerald-100 text-emerald-700" :
                    row.STATUS === "RUNNING" ? "bg-blue-100 text-blue-700" :
                    row.STATUS === "FAILED" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {row.STATUS}
                  </span>
                </td>
                <td className="py-2 px-3">{row.CREATED_BY?.split("@")[0]}</td>
                <td className="py-2 px-3">{new Date(row.CREATED_AT).toLocaleDateString()}</td>
                <td className="py-2 px-3">
                  {row.STATUS === "COMPLETE" && (
                    <Link href={`/scenarios/detail?id=${row.SCENARIO_ID}`} className="text-[var(--brand-primary)] hover:underline">
                      View Results
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
