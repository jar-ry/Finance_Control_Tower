import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export default async function OpsInputsPage() {
  const params = await querySnowflake(`
    SELECT PARAM_ID, FISCAL_YEAR, FISCAL_PERIOD, COST_CENTRE_ID,
           SHRINKAGE_PCT, UTILITIES_AUD, FULFILMENT_COST_PER_UNIT, MAINTENANCE_AUD,
           SUBMITTED_BY, SUBMITTED_AT
    FROM ${SCHEMA_INPUTS}.OPS_PARAMS
    WHERE IS_CURRENT = TRUE
    ORDER BY COST_CENTRE_ID, FISCAL_PERIOD
    LIMIT 100
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Operations Parameters</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Store-level cost assumptions: shrinkage, utilities, fulfilment, and maintenance
        </p>
      </div>
      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left">Cost Centre</th>
              <th className="py-2 px-3 text-left">Period</th>
              <th className="py-2 px-3 text-right">Shrinkage %</th>
              <th className="py-2 px-3 text-right">Utilities</th>
              <th className="py-2 px-3 text-right">Fulfilment $/unit</th>
              <th className="py-2 px-3 text-right">Maintenance</th>
            </tr>
          </thead>
          <tbody>
            {params.map((row: any) => (
              <tr key={row.PARAM_ID} className="border-b hover:bg-muted/30">
                <td className="py-1.5 px-3 font-mono">{row.COST_CENTRE_ID}</td>
                <td className="py-1.5 px-3">P{row.FISCAL_PERIOD}</td>
                <td className="py-1.5 px-3 text-right">{(row.SHRINKAGE_PCT * 100).toFixed(2)}%</td>
                <td className="py-1.5 px-3 text-right">${(row.UTILITIES_AUD / 1000).toFixed(0)}K</td>
                <td className="py-1.5 px-3 text-right">${row.FULFILMENT_COST_PER_UNIT?.toFixed(2)}</td>
                <td className="py-1.5 px-3 text-right">${(row.MAINTENANCE_AUD / 1000).toFixed(0)}K</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
