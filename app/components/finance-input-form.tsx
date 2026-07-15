"use client"

import { useState } from "react"

interface FinanceParam {
  PARAM_ID: string
  FISCAL_YEAR: number
  FISCAL_PERIOD: number
  DIVISION: string
  REGION: string
  COGS_PCT: number
  MARKDOWN_PCT: number
  SGA_PCT: number
  REVENUE_GROWTH_PCT: number
  SUBMITTED_BY: string
  SUBMITTED_AT: string
}

export function FinanceInputForm({ data }: { data: FinanceParam[] }) {
  const [filter, setFilter] = useState<string>("all")
  const divisions = [...new Set(data.map((r) => r.DIVISION))]

  const filtered = filter === "all" ? data : data.filter((r) => r.DIVISION === filter)

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 text-xs rounded-md border ${filter === "all" ? "bg-[var(--brand-primary)] text-white" : ""}`}
        >
          All ({data.length})
        </button>
        {divisions.map((d) => (
          <button
            key={d}
            onClick={() => setFilter(d)}
            className={`px-3 py-1 text-xs rounded-md border ${filter === d ? "bg-[var(--brand-primary)] text-white" : ""}`}
          >
            {d} ({data.filter((r) => r.DIVISION === d).length})
          </button>
        ))}
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left">Division</th>
              <th className="py-2 px-3 text-left">Region</th>
              <th className="py-2 px-3 text-left">Period</th>
              <th className="py-2 px-3 text-right">COGS %</th>
              <th className="py-2 px-3 text-right">Markdown %</th>
              <th className="py-2 px-3 text-right">SG&A %</th>
              <th className="py-2 px-3 text-right">Revenue Growth %</th>
              <th className="py-2 px-3 text-right">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="py-8 text-center text-sm text-muted-foreground">No parameters found for this filter</td></tr>
            )}
            {filtered.slice(0, 50).map((row) => (
              <tr key={row.PARAM_ID} className="border-b hover:bg-muted/30">
                <td className="py-1.5 px-3">{row.DIVISION}</td>
                <td className="py-1.5 px-3">{row.REGION}</td>
                <td className="py-1.5 px-3">P{row.FISCAL_PERIOD}</td>
                <td className="py-1.5 px-3 text-right">{(row.COGS_PCT * 100).toFixed(1)}%</td>
                <td className="py-1.5 px-3 text-right">{(row.MARKDOWN_PCT * 100).toFixed(1)}%</td>
                <td className="py-1.5 px-3 text-right">{(row.SGA_PCT * 100).toFixed(1)}%</td>
                <td className="py-1.5 px-3 text-right">{(row.REVENUE_GROWTH_PCT * 100).toFixed(1)}%</td>
                <td className="py-1.5 px-3 text-right text-muted-foreground">
                  {new Date(row.SUBMITTED_AT).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > 50 && (
        <p className="text-xs text-muted-foreground">Showing 50 of {filtered.length} rows</p>
      )}
    </div>
  )
}
