"use client"

function fmt(v: number, type: "currency" | "pct" | "number" = "currency"): string {
  if (!v && v !== 0) return "—"
  if (type === "pct") return `${v.toFixed(1)}%`
  if (type === "number") {
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1)}M`
    if (Math.abs(v) >= 1e3) return `${(v / 1e3).toFixed(0)}K`
    return v.toFixed(0)
  }
  const abs = Math.abs(v)
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `$${(v / 1e3).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

interface TradeKpisProps {
  kpis: any
  kpisPY: any
  salesGrowth: number
}

export function TradeKpis({ kpis, kpisPY, salesGrowth }: TradeKpisProps) {
  const tiles = [
    { label: "Sales", value: fmt(kpis?.SALES), change: `${salesGrowth >= 0 ? '+' : ''}${salesGrowth.toFixed(1)}% vs PY`, positive: salesGrowth >= 0 },
    { label: "Gross Margin", value: fmt(kpis?.MARGIN), change: `${(kpis?.MARGIN_PCT || 0).toFixed(1)}%`, positive: true },
    { label: "Units", value: fmt(kpis?.UNITS, "number"), change: kpisPY?.UNITS > 0 ? `${(((kpis?.UNITS - kpisPY?.UNITS) / kpisPY?.UNITS) * 100).toFixed(1)}% vs PY` : '—', positive: (kpis?.UNITS || 0) >= (kpisPY?.UNITS || 0) },
    { label: "ASP", value: `$${(kpis?.ASP || 0).toFixed(2)}`, change: "Avg selling price", positive: true },
    { label: "Transactions", value: fmt(kpis?.TRANSACTIONS, "number"), change: kpisPY?.TRANSACTIONS > 0 ? `${(((kpis?.TRANSACTIONS - kpisPY?.TRANSACTIONS) / kpisPY?.TRANSACTIONS) * 100).toFixed(1)}% vs PY` : '—', positive: (kpis?.TRANSACTIONS || 0) >= (kpisPY?.TRANSACTIONS || 0) },
    { label: "Basket Value", value: `$${(kpis?.BASKET_VALUE || 0).toFixed(0)}`, change: `${(kpis?.ITEMS_PER_BASKET || 0).toFixed(1)} items/basket`, positive: true },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {tiles.map((t) => (
        <div key={t.label} className="border rounded-lg p-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{t.label}</p>
          <p className="text-lg font-bold mt-1">{t.value}</p>
          <p className={`text-[11px] mt-0.5 ${t.positive ? 'text-green-600' : 'text-red-600'}`}>{t.change}</p>
        </div>
      ))}
    </div>
  )
}
