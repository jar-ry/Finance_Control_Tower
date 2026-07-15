"use client"

interface KpiCardsProps {
  data: {
    TOTAL_REVENUE: number
    TOTAL_WAGES: number
    TOTAL_OPEX: number
    NET_RESULT: number
  }
}

function formatAud(value: number): string {
  if (Math.abs(value) >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(2)}B`
  }
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`
  }
  return `$${(value / 1_000).toFixed(0)}K`
}

export function KpiCards({ data }: KpiCardsProps) {
  const cards = [
    { label: "Total Revenue", value: data.TOTAL_REVENUE, color: "text-emerald-600" },
    { label: "Total Wages", value: data.TOTAL_WAGES, color: "text-amber-600" },
    { label: "Total Opex", value: data.TOTAL_OPEX, color: "text-red-600" },
    { label: "Net Result", value: data.NET_RESULT, color: data.NET_RESULT >= 0 ? "text-emerald-600" : "text-red-600" },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="border rounded-lg p-4">
          <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
          <p className={`text-2xl font-bold mt-1 ${card.color}`}>
            {formatAud(card.value)}
          </p>
        </div>
      ))}
    </div>
  )
}
