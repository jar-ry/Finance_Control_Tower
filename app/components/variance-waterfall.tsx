"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts"

interface WaterfallItem {
  name: string
  value: number
  type: string
}

export function VarianceWaterfall({ data }: { data: WaterfallItem[] }) {
  // Build proper waterfall data with invisible spacers
  let runningTotal = 0
  const chartData = data.map((item) => {
    if (item.type === "base") {
      runningTotal = item.value / 1e6
      return { name: item.name, spacer: 0, bar: runningTotal, fill: "#1e3a5f" }
    }
    if (item.type === "result") {
      const resultVal = item.value / 1e6
      return { name: item.name, spacer: 0, bar: resultVal, fill: "#1e3a5f" }
    }
    // Bridge bars float from running total
    const delta = item.value / 1e6
    const isPositive = delta >= 0
    const spacer = isPositive ? runningTotal : runningTotal + delta
    runningTotal += delta
    return {
      name: item.name,
      spacer: spacer,
      bar: Math.abs(delta),
      fill: isPositive ? "#16a34a" : "#dc2626",
    }
  })

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ left: 10, right: 20, top: 10 }} barCategoryGap="20%">
        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v.toFixed(0)}M`} domain={['auto', 'auto']} />
        <Tooltip
          contentStyle={{ fontSize: 11 }}
          formatter={(value: number, name: string) => {
            if (name === "spacer") return [null, null]
            return [`$${value.toFixed(1)}M`, ""]
          }}
          labelFormatter={(label) => label}
        />
        <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="3 3" />
        {/* Invisible spacer bar to position the visible bar */}
        <Bar dataKey="spacer" stackId="waterfall" fill="transparent" radius={0} />
        {/* Visible bar showing the value or delta */}
        <Bar dataKey="bar" stackId="waterfall" radius={[3, 3, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
