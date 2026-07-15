"use client"

interface ScenarioSummaryTableProps {
  data: Array<{
    SCENARIO_ID: string
    SCENARIO_NAME: string
    STATUS: string
    CREATED_BY: string
    CREATED_AT: string
    FORECAST_PERIODS: number
  }>
}

export function ScenarioSummaryTable({ data }: ScenarioSummaryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 pr-3 font-medium">Name</th>
            <th className="py-2 pr-3 font-medium">Status</th>
            <th className="py-2 pr-3 font-medium">Created By</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.SCENARIO_ID} className="border-b last:border-0">
              <td className="py-2 pr-3 font-medium">{row.SCENARIO_NAME}</td>
              <td className="py-2 pr-3">
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  row.STATUS === "COMPLETE" ? "bg-emerald-100 text-emerald-700" :
                  row.STATUS === "RUNNING" ? "bg-blue-100 text-blue-700" :
                  row.STATUS === "FAILED" ? "bg-red-100 text-red-700" :
                  "bg-gray-100 text-gray-700"
                }`}>
                  {row.STATUS}
                </span>
              </td>
              <td className="py-2 pr-3 text-muted-foreground">{row.CREATED_BY?.split("@")[0]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
