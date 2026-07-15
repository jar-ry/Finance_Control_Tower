"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

interface RevenueChartProps {
  data: Array<{ FISCAL_PERIOD: number; REVENUE: number }>
}

const PERIOD_LABELS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"]

export function RevenueChart({ data }: RevenueChartProps) {
  const chartData = data.map((row) => ({
    period: PERIOD_LABELS[row.FISCAL_PERIOD - 1] || `P${row.FISCAL_PERIOD}`,
    revenue: row.REVENUE / 1_000_000,
  }))

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={chartData}>
        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(0)}M`} />
        <Tooltip formatter={(value: number) => [`$${value.toFixed(1)}M`, "Revenue"]} />
        <Bar dataKey="revenue" fill="var(--brand-primary)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
