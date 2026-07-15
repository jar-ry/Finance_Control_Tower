import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export default async function PeopleInputsPage() {
  const params = await querySnowflake(`
    SELECT PARAM_ID, FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID,
           PLANNED_FTE, PLANNED_HEADCOUNT, AVG_WAGE_RATE, CASUAL_RATIO, OVERTIME_BUDGET_PCT,
           SUBMITTED_BY, SUBMITTED_AT
    FROM ${SCHEMA_INPUTS}.PEOPLE_PARAMS
    WHERE IS_CURRENT = TRUE
    ORDER BY COST_CENTRE_ID, FISCAL_PERIOD
    LIMIT 100
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold">People & Culture Parameters</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Headcount plans, wage rates, and staffing assumptions for FY2026
        </p>
      </div>
      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left">Cost Centre</th>
              <th className="py-2 px-3 text-left">Period</th>
              <th className="py-2 px-3 text-right">Planned FTE</th>
              <th className="py-2 px-3 text-right">Headcount</th>
              <th className="py-2 px-3 text-right">Avg Wage $/hr</th>
              <th className="py-2 px-3 text-right">Casual Ratio</th>
              <th className="py-2 px-3 text-right">OT Budget %</th>
            </tr>
          </thead>
          <tbody>
            {params.map((row: any) => (
              <tr key={row.PARAM_ID} className="border-b hover:bg-muted/30">
                <td className="py-1.5 px-3 font-mono">{row.COST_CENTRE_ID}</td>
                <td className="py-1.5 px-3">P{row.FISCAL_PERIOD}</td>
                <td className="py-1.5 px-3 text-right">{row.PLANNED_FTE?.toFixed(1)}</td>
                <td className="py-1.5 px-3 text-right">{row.PLANNED_HEADCOUNT}</td>
                <td className="py-1.5 px-3 text-right">${row.AVG_WAGE_RATE?.toFixed(2)}</td>
                <td className="py-1.5 px-3 text-right">{(row.CASUAL_RATIO * 100).toFixed(0)}%</td>
                <td className="py-1.5 px-3 text-right">{(row.OVERTIME_BUDGET_PCT * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
