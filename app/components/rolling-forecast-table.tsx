"use client"

interface ForecastRow {
  GL_CODE: string
  GL_NAME: string
  PNL_LEVEL_1: string
  SORT_ORDER: number
  SIGN_CONVENTION?: number
  FISCAL_PERIOD: number
  ACTUAL?: number
  BUDGET?: number
  FORECAST_PERIOD?: number
  FORECAST?: number
}

function formatCompact(v: number): string {
  if (!v) return "—"
  const abs = Math.abs(v)
  if (abs >= 1e9) return `${(v / 1e9).toFixed(1)}B`
  if (abs >= 1e6) return `${(v / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `${(v / 1e3).toFixed(0)}K`
  return v.toFixed(0)
}

export function RollingForecastTable({ data, forecastData }: { data: ForecastRow[]; forecastData?: ForecastRow[] }) {
  // Build unique GL codes
  const glCodes = [...new Set(data.map((r) => r.GL_CODE))]
  const actualPeriods = [...new Set(data.map((r) => r.FISCAL_PERIOD).filter(Boolean))].sort((a, b) => a - b)
  const fcPeriods = forecastData
    ? [...new Set(forecastData.map((r) => r.FORECAST_PERIOD).filter(Boolean))].sort((a, b) => a - b)
    : []

  const rows = glCodes.map((code) => {
    const codeRows = data.filter((r) => r.GL_CODE === code)
    const first = codeRows[0]
    const actuals = actualPeriods.map((p) => {
      const match = codeRows.find((r) => r.FISCAL_PERIOD === p)
      return { period: p, actual: match?.ACTUAL || 0, budget: match?.BUDGET || 0 }
    })
    const forecasts = fcPeriods.map((p) => {
      const match = (forecastData || []).find((r) => r.GL_CODE === code && r.FORECAST_PERIOD === p)
      return { period: p, forecast: match?.FORECAST || 0 }
    })
    return { ...first, actuals, forecasts }
  })

  const levels = [...new Set(rows.map((r) => r.PNL_LEVEL_1))]

  return (
    <table className="w-full text-[10px]">
      <thead className="sticky top-0 bg-background z-10">
        <tr className="border-b bg-muted/50">
          <th className="text-left px-2 py-2 font-semibold min-w-[130px] sticky left-0 bg-muted/50">P&L Line</th>
          {actualPeriods.map((p) => (
            <th key={`a${p}`} className="text-right px-1 py-2 font-semibold min-w-[55px]">P{p}</th>
          ))}
          {fcPeriods.map((p) => (
            <th key={`f${p}`} className="text-right px-1 py-2 font-semibold min-w-[55px] text-blue-600">P{p}</th>
          ))}
          <th className="text-right px-2 py-2 font-semibold min-w-[60px]">YTD</th>
        </tr>
      </thead>
      {levels.map((level) => {
        const levelRows = rows.filter((r) => r.PNL_LEVEL_1 === level)
        return (
          <tbody key={level}>
            <tr className="bg-muted/30 border-t">
              <td colSpan={actualPeriods.length + fcPeriods.length + 2} className="px-2 py-1 font-semibold text-[10px] uppercase tracking-wide text-muted-foreground">
                {level}
              </td>
            </tr>
            {levelRows.map((row) => {
              const ytdActual = row.actuals.reduce((s, p) => s + p.actual, 0)
              return (
                <tr key={row.GL_CODE} className="border-b border-border/30 hover:bg-muted/10">
                  <td className="px-2 py-1.5 pl-4 truncate sticky left-0 bg-background">{row.GL_NAME}</td>
                  {row.actuals.map((pd) => (
                    <td key={pd.period} className="px-1 py-1.5 text-right font-mono">
                      {formatCompact(pd.actual)}
                    </td>
                  ))}
                  {row.forecasts.map((pd) => (
                    <td key={pd.period} className="px-1 py-1.5 text-right font-mono text-blue-600 bg-blue-50/30 dark:bg-blue-950/20">
                      {formatCompact(pd.forecast)}
                    </td>
                  ))}
                  <td className="px-2 py-1.5 text-right font-mono font-medium">
                    {formatCompact(ytdActual)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        )
      })}
    </table>
  )
}
