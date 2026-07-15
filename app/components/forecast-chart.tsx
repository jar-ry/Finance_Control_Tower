"use client"

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

interface ForecastChartProps {
  data: Array<{
    FORECAST_DATE: string
    TOTAL_FORECAST: number
    TOTAL_LOWER: number
    TOTAL_UPPER: number
  }>
}

export function ForecastChart({ data }: ForecastChartProps) {
  const chartData = data.map((row) => ({
    date: row.FORECAST_DATE?.substring(0, 7), // YYYY-MM
    forecast: row.TOTAL_FORECAST / 1_000_000_000,
    lower: row.TOTAL_LOWER / 1_000_000_000,
    upper: row.TOTAL_UPPER / 1_000_000_000,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData}>
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(1)}B`} />
        <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}B`]} />
        <Area type="monotone" dataKey="upper" stroke="none" fill="#d32f2f" fillOpacity={0.1} />
        <Area type="monotone" dataKey="lower" stroke="none" fill="#ffffff" fillOpacity={1} />
        <Area type="monotone" dataKey="forecast" stroke="#d32f2f" fill="#d32f2f" fillOpacity={0.2} strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
