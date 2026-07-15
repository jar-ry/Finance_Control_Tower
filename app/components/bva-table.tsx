"use client"

interface BvaRow {
  GL_CODE: string
  GL_NAME: string
  PNL_LEVEL_1: string
  PNL_LEVEL_2: string
  SORT_ORDER: number
  SIGN_CONVENTION: number
  BUDGET: number
  ACTUAL: number
  VARIANCE: number
  VARIANCE_PCT: number
}

function formatM(value: number): string {
  if (value === 0 || value === null) return "—"
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${(value / 1_000).toFixed(0)}K`
  return value.toFixed(0)
}

function ragStatus(variancePct: number, signConvention: number): { color: string; label: string } {
  // For costs (sign_convention = -1), spending MORE than budget is adverse
  // For revenue (sign_convention = 1), earning LESS than budget is adverse
  const effectiveVar = variancePct * signConvention
  const absVar = Math.abs(variancePct)

  if (effectiveVar >= 0 && absVar <= 5) return { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", label: "●" }
  if (effectiveVar >= 0) return { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", label: "●" }
  if (absVar <= 5) return { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", label: "●" }
  if (absVar <= 15) return { color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400", label: "●" }
  return { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", label: "●" }
}

export function BvaTable({ data }: { data: BvaRow[] }) {
  // Group by PNL Level 1
  const groups = data.reduce((acc, row) => {
    if (!acc[row.PNL_LEVEL_1]) acc[row.PNL_LEVEL_1] = []
    acc[row.PNL_LEVEL_1].push(row)
    return acc
  }, {} as Record<string, BvaRow[]>)

  const levelOrder = ["Revenue", "COGS", "Opex"]

  return (
    <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
      <colgroup>
        <col style={{ width: "30%" }} />
        <col style={{ width: "15%" }} />
        <col style={{ width: "15%" }} />
        <col style={{ width: "15%" }} />
        <col style={{ width: "12%" }} />
        <col style={{ width: "13%" }} />
      </colgroup>
      <thead>
        <tr className="border-b bg-muted/50">
          <th className="text-left px-3 py-2 font-semibold">P&L Line</th>
          <th className="text-right px-3 py-2 font-semibold">Budget</th>
          <th className="text-right px-3 py-2 font-semibold">Actual</th>
          <th className="text-right px-3 py-2 font-semibold">Variance</th>
          <th className="text-right px-3 py-2 font-semibold">Var %</th>
          <th className="text-center px-3 py-2 font-semibold">RAG</th>
        </tr>
      </thead>
      {levelOrder.map((level) => {
        const rows = groups[level] || []
        const subtotalBudget = rows.reduce((s, r) => s + (r.BUDGET || 0), 0)
        const subtotalActual = rows.reduce((s, r) => s + (r.ACTUAL || 0), 0)
        const subtotalVar = subtotalActual - subtotalBudget
        const subtotalPct = subtotalBudget !== 0 ? (subtotalVar / Math.abs(subtotalBudget)) * 100 : 0

        return (
          <tbody key={level}>
            {/* Section header */}
            <tr className="bg-muted/30 border-t">
              <td colSpan={6} className="px-3 py-1.5 font-semibold text-xs uppercase tracking-wide text-muted-foreground">
                {level}
              </td>
            </tr>
            {rows.map((row) => {
              const rag = ragStatus(row.VARIANCE_PCT, row.SIGN_CONVENTION)
              return (
                <tr key={row.GL_CODE} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-3 py-2 pl-6">{row.GL_NAME}</td>
                  <td className="px-3 py-2 text-right font-mono">{formatM(row.BUDGET)}</td>
                  <td className="px-3 py-2 text-right font-mono">{formatM(row.ACTUAL)}</td>
                  <td className={`px-3 py-2 text-right font-mono ${row.VARIANCE * row.SIGN_CONVENTION >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatM(row.VARIANCE)}
                  </td>
                  <td className={`px-3 py-2 text-right font-mono ${row.VARIANCE_PCT * row.SIGN_CONVENTION >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {row.VARIANCE_PCT !== 0 ? `${row.VARIANCE_PCT > 0 ? '+' : ''}${row.VARIANCE_PCT.toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`inline-block w-5 h-5 rounded-full text-center leading-5 text-[10px] ${rag.color}`}>
                      {rag.label}
                    </span>
                  </td>
                </tr>
              )
            })}
            {/* Subtotal */}
            <tr className="border-b bg-muted/20 font-semibold">
              <td className="px-3 py-2">Total {level}</td>
              <td className="px-3 py-2 text-right font-mono">{formatM(subtotalBudget)}</td>
              <td className="px-3 py-2 text-right font-mono">{formatM(subtotalActual)}</td>
              <td className={`px-3 py-2 text-right font-mono ${subtotalVar >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatM(subtotalVar)}
              </td>
              <td className={`px-3 py-2 text-right font-mono ${subtotalPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {subtotalPct !== 0 ? `${subtotalPct > 0 ? '+' : ''}${subtotalPct.toFixed(1)}%` : '—'}
              </td>
              <td></td>
            </tr>
          </tbody>
        )
      })}
    </table>
  )
}
