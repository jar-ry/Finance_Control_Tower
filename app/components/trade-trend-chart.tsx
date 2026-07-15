"use client"

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"

interface TradeTrendProps {
  dataCY: Array<{ FISCAL_PERIOD: number; SALES: number; MARGIN: number }>
  dataPY: Array<{ FISCAL_PERIOD: number; SALES: number; MARGIN: number }>
}

export function TradeTrendChart({ dataCY, dataPY }: TradeTrendProps) {
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const period = i + 1
    const cy = dataCY.find((r) => r.FISCAL_PERIOD === period)
    const py = dataPY.find((r) => r.FISCAL_PERIOD === period)
    return {
      period: `P${period}`,
      "FY25 Sales": cy ? Math.round(cy.SALES / 1e6) : null,
      "FY24 Sales": py ? Math.round(py.SALES / 1e6) : null,
    }
  })

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={chartData} margin={{ right: 20 }}>
        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}M`} />
        <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => `$${v}M`} />
        <Legend wrapperStyle={{ fontSize: 10 }} />
        <Line type="monotone" dataKey="FY25 Sales" stroke="#1a237e" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="FY24 Sales" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
