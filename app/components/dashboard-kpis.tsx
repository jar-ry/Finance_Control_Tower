"use client"

interface DashboardKpiProps {
  data: {
    revenue: number
    netResult: number
    activeCentres: number
    anomalyCount: number
    highAnomalies: number
    capexBudget: number
    capexSpent: number
    activeProjects: number
    bvaVariancePct: number
  }
}

function formatCurrency(value: number): string {
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `$${(value / 1_000).toFixed(0)}K`
  return `$${value.toFixed(0)}`
}

export function DashboardKpis({ data }: DashboardKpiProps) {
  const ebitMargin = data.revenue > 0 ? ((data.netResult / data.revenue) * 100) : 0
  const capexUtil = data.capexBudget > 0 ? ((data.capexSpent / data.capexBudget) * 100) : 0

  const tiles = [
    {
      label: "Revenue YTD",
      value: formatCurrency(data.revenue),
      sub: "All divisions",
      color: "text-foreground",
    },
    {
      label: "EBIT Margin",
      value: `${ebitMargin.toFixed(1)}%`,
      sub: ebitMargin >= 8 ? "On track" : "Below target",
      color: ebitMargin >= 8 ? "text-green-600" : "text-amber-600",
    },
    {
      label: "BvA Revenue",
      value: `${data.bvaVariancePct >= 0 ? "+" : ""}${data.bvaVariancePct.toFixed(1)}%`,
      sub: data.bvaVariancePct >= 0 ? "Favourable" : "Adverse",
      color: data.bvaVariancePct >= 0 ? "text-green-600" : "text-red-600",
    },
    {
      label: "Active Anomalies",
      value: `${data.anomalyCount}`,
      sub: `${data.highAnomalies} high severity`,
      color: data.highAnomalies > 0 ? "text-red-600" : "text-foreground",
    },
    {
      label: "Capex Utilisation",
      value: `${capexUtil.toFixed(0)}%`,
      sub: `${data.activeProjects} active projects`,
      color: capexUtil > 90 ? "text-amber-600" : "text-foreground",
    },
    {
      label: "Cost Centres",
      value: `${data.activeCentres}`,
      sub: "3 divisions",
      color: "text-foreground",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{tile.label}</p>
          <p className={`text-xl font-bold mt-1 ${tile.color}`}>{tile.value}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{tile.sub}</p>
        </div>
      ))}
    </div>
  )
}
