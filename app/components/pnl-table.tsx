"use client"

import { useState } from "react"

interface PnlRow {
  PNL_LEVEL_1: string
  PNL_LEVEL_2: string
  GL_CODE: string
  GL_NAME: string
  SORT_ORDER: number
  DIVISION: string
  FISCAL_PERIOD: number
  AMOUNT: number
}

interface PnlTableProps {
  data: PnlRow[]
}

function formatAmount(value: number): string {
  if (value === 0) return "—"
  const abs = Math.abs(value)
  const formatted = abs >= 1_000_000
    ? `$${(abs / 1_000_000).toFixed(1)}M`
    : `$${(abs / 1_000).toFixed(0)}K`
  return value < 0 ? `(${formatted})` : formatted
}

export function PnlTable({ data }: PnlTableProps) {
  const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set(["Revenue", "Opex"]))

  const divisions = [...new Set(data.map((r) => r.DIVISION))].sort()
  const pnlLevels = [...new Set(data.map((r) => r.PNL_LEVEL_1))].sort(
    (a, b) => (data.find((r) => r.PNL_LEVEL_1 === a)?.SORT_ORDER ?? 0) - (data.find((r) => r.PNL_LEVEL_1 === b)?.SORT_ORDER ?? 0)
  )

  const toggleLevel = (level: string) => {
    setExpandedLevels((prev) => {
      const next = new Set(prev)
      if (next.has(level)) next.delete(level)
      else next.add(level)
      return next
    })
  }

  const getTotalForDivision = (level1: string, division: string): number => {
    return data
      .filter((r) => r.PNL_LEVEL_1 === level1 && r.DIVISION === division)
      .reduce((sum, r) => sum + r.AMOUNT, 0)
  }

  const getLineItemForDivision = (glCode: string, division: string): number => {
    return data
      .filter((r) => r.GL_CODE === glCode && r.DIVISION === division)
      .reduce((sum, r) => sum + r.AMOUNT, 0)
  }

  return (
    <div className="border rounded-lg overflow-x-auto">
      <table className="text-xs w-full border-collapse" style={{ tableLayout: 'fixed' }}>
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="py-2 px-3 text-left font-semibold">Line Item</th>
            {divisions.map((d) => (
              <th key={d} className="py-2 px-4 text-right font-semibold" style={{ width: '150px' }}>{d}</th>
            ))}
            <th className="py-2 px-4 text-right font-semibold" style={{ width: '150px' }}>Total</th>
          </tr>
        </thead>
          {pnlLevels.map((level) => {
            const lineItems = [...new Set(data.filter((r) => r.PNL_LEVEL_1 === level).map((r) => r.GL_CODE))]
            const isExpanded = expandedLevels.has(level)
            const totalAll = divisions.reduce((s, d) => s + getTotalForDivision(level, d), 0)

            return (
              <tbody key={level}>
                <tr
                  className="border-b bg-muted/30 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleLevel(level)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isExpanded}
                  aria-label={`Toggle ${level} details`}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleLevel(level) } }}
                >
                  <td className="py-2 px-3 font-semibold">
                    <span className="mr-2">{isExpanded ? "▼" : "▶"}</span>
                    {level}
                  </td>
                  {divisions.map((d) => (
                    <td key={d} className="py-2 px-3 text-right font-semibold">
                      {formatAmount(getTotalForDivision(level, d))}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right font-bold">{formatAmount(totalAll)}</td>
                </tr>
                {isExpanded && lineItems.map((glCode) => {
                  const glName = data.find((r) => r.GL_CODE === glCode)?.GL_NAME ?? glCode
                  const lineTotal = divisions.reduce((s, d) => s + getLineItemForDivision(glCode, d), 0)
                  return (
                    <tr key={glCode} className="border-b">
                      <td className="py-1.5 px-3 pl-8 text-muted-foreground">{glName}</td>
                      {divisions.map((d) => (
                        <td key={d} className="py-1.5 px-3 text-right">
                          {formatAmount(getLineItemForDivision(glCode, d))}
                        </td>
                      ))}
                      <td className="py-1.5 px-3 text-right font-medium">{formatAmount(lineTotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            )
          })}
      </table>
    </div>
  )
}
