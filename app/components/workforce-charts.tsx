"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from "recharts"

interface WorkforceChartsProps {
  fteByDivision: any[]
  costPerFte: any[]
  overtimeData: any[]
  casualMix: any[]
}

export function WorkforceCharts({ fteByDivision, costPerFte, overtimeData, casualMix }: WorkforceChartsProps) {
  // Transform FTE data for chart
  const periods = [...new Set(fteByDivision.map((r) => r.FISCAL_PERIOD))].sort((a, b) => a - b)
  const divisions = [...new Set(fteByDivision.map((r) => r.DIVISION))]

  const fteChartData = periods.map((p) => {
    const row: any = { period: `P${p}` }
    divisions.forEach((d) => {
      const match = fteByDivision.find((r) => r.FISCAL_PERIOD === p && r.DIVISION === d)
      row[d] = match?.TOTAL_FTE || 0
    })
    return row
  })

  const colors = ["#1a237e", "#d32f2f", "#ff9800"]

  return (
    <div className="space-y-6">
      {/* FTE Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">FTE by Division (Monthly)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={fteChartData}>
              <XAxis dataKey="period" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              {divisions.map((d, i) => (
                <Line key={d} type="monotone" dataKey={d} stroke={colors[i]} strokeWidth={2} dot={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Cost per FTE by region */}
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Cost per FTE by Region</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={costPerFte.map((r) => ({ name: `${r.DIVISION.slice(0, 5)}-${r.REGION}`, cost: Math.round(r.COST_PER_FTE || 0) }))}>
              <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => `$${v.toLocaleString()}`} />
              <Bar dataKey="cost" fill="#1a237e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Casual mix table */}
      <div className="border rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-3">Highest Casual Ratio — Top 20 Cost Centres</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left px-3 py-2">Cost Centre</th>
                <th className="text-left px-3 py-2">Division</th>
                <th className="text-left px-3 py-2">Region</th>
                <th className="text-right px-3 py-2">FTE</th>
                <th className="text-right px-3 py-2">Casual %</th>
                <th className="text-right px-3 py-2">Cost/FTE</th>
              </tr>
            </thead>
            <tbody>
              {casualMix.map((row: any) => (
                <tr key={row.COST_CENTRE_ID} className="border-b border-border/50">
                  <td className="px-3 py-1.5">{row.COST_CENTRE_NAME}</td>
                  <td className="px-3 py-1.5">{row.DIVISION}</td>
                  <td className="px-3 py-1.5">{row.REGION}</td>
                  <td className="px-3 py-1.5 text-right font-mono">{row.TOTAL_FTE?.toFixed(0)}</td>
                  <td className={`px-3 py-1.5 text-right font-mono ${(row.AVG_CASUAL_RATIO || 0) > 0.35 ? 'text-red-600' : ''}`}>
                    {((row.AVG_CASUAL_RATIO || 0) * 100).toFixed(1)}%
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono">
                    ${(row.COST_PER_FTE || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
