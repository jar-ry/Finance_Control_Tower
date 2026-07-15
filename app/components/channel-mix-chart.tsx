"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

interface ChannelMixProps {
  data: Array<{ CHANNEL_NAME: string; SALES: number; MARGIN: number; UNITS: number }>
}

export function ChannelMixChart({ data }: ChannelMixProps) {
  const chartData = data.map((r) => ({
    name: r.CHANNEL_NAME,
    Sales: Math.round(r.SALES / 1e6),
  }))

  const total = data.reduce((s, r) => s + r.SALES, 0)

  return (
    <div className="space-y-3">
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 5, right: 20 }}>
          <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v}M`} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
          <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => `$${v}M`} />
          <Bar dataKey="Sales" fill="#1a237e" radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
      {/* Mix percentages */}
      <div className="space-y-1">
        {data.map((r) => (
          <div key={r.CHANNEL_NAME} className="flex justify-between text-[11px]">
            <span className="text-muted-foreground">{r.CHANNEL_NAME}</span>
            <span className="font-mono">{total > 0 ? ((r.SALES / total) * 100).toFixed(1) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
