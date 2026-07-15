"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"

interface WaterfallChartProps {
  data: Array<{
    FISCAL_PERIOD: number
    TOTAL_BASELINE: number
    TOTAL_SCENARIO: number
    TOTAL_DELTA: number
  }>
}

const PERIOD_LABELS = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12"]

export function WaterfallChart({ data }: WaterfallChartProps) {
  const chartData = data.map((row) => ({
    period: PERIOD_LABELS[row.FISCAL_PERIOD - 1] || `P${row.FISCAL_PERIOD}`,
    delta: row.TOTAL_DELTA / 1_000_000,
    positive: row.TOTAL_DELTA >= 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData}>
        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(0)}M`} />
        <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}M`, "Delta"]} />
        <Bar dataKey="delta" radius={[3, 3, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.positive ? "#059669" : "#dc2626"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
