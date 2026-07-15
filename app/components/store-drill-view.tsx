"use client"

interface StoreRow {
  COST_CENTRE_ID: string
  COST_CENTRE_NAME: string
  DIVISION: string
  REGION: string
  STORE_CLUSTER: string
  STORE_COUNT: number
  REVENUE: number
  NET_RESULT: number
  EBIT_PROXY: number
}

interface StoreKpi {
  COST_CENTRE_ID: string
  AVG_BASKET: number
  AVG_NPS: number
  AVG_SHRINKAGE: number
  TOTAL_TRANSACTIONS: number
}

import { useState } from "react"

function formatM(v: number): string {
  if (!v) return "—"
  const abs = Math.abs(v)
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(1)}B`
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `$${(v / 1e3).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

export function StoreDrillView({ storeData, storeKpis }: { storeData: StoreRow[]; storeKpis: StoreKpi[] }) {
  const [divisionFilter, setDivisionFilter] = useState<string>("all")
  const divisions = [...new Set(storeData.map((s) => s.DIVISION))]

  const filtered = divisionFilter === "all" ? storeData : storeData.filter((s) => s.DIVISION === divisionFilter)

  const kpiMap = new Map(storeKpis.map((k) => [k.COST_CENTRE_ID, k]))

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex gap-2">
        <button
          onClick={() => setDivisionFilter("all")}
          className={`px-3 py-1 text-xs rounded-md ${divisionFilter === "all" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
        >All ({storeData.length})</button>
        {divisions.map((d) => (
          <button
            key={d}
            onClick={() => setDivisionFilter(d)}
            className={`px-3 py-1 text-xs rounded-md ${divisionFilter === d ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >{d} ({storeData.filter((s) => s.DIVISION === d).length})</button>
        ))}
      </div>

      {/* Store cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((store) => {
          const kpi = kpiMap.get(store.COST_CENTRE_ID)
          const margin = store.REVENUE > 0 ? (store.EBIT_PROXY / store.REVENUE * 100) : 0
          const marginColor = margin >= 10 ? "text-green-600" : margin >= 5 ? "text-amber-600" : "text-red-600"

          return (
            <div key={store.COST_CENTRE_ID} className="border rounded-lg p-3 hover:border-primary/50 transition-colors">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold">{store.COST_CENTRE_NAME}</p>
                  <p className="text-[10px] text-muted-foreground">{store.REGION} • {store.STORE_COUNT} stores</p>
                </div>
                <span className={`text-sm font-bold ${marginColor}`}>{margin.toFixed(1)}%</span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div>
                  <p className="text-[9px] text-muted-foreground">Revenue</p>
                  <p className="text-xs font-mono font-medium">{formatM(store.REVENUE)}</p>
                </div>
                <div>
                  <p className="text-[9px] text-muted-foreground">Basket</p>
                  <p className="text-xs font-mono font-medium">${kpi?.AVG_BASKET?.toFixed(0) || '—'}</p>
                </div>
                <div>
                  <p className="text-[9px] text-muted-foreground">NPS</p>
                  <p className="text-xs font-mono font-medium">{kpi?.AVG_NPS?.toFixed(0) || '—'}</p>
                </div>
              </div>

              {kpi && (
                <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                  <span>Shrinkage: {(kpi.AVG_SHRINKAGE * 100).toFixed(1)}%</span>
                  <span>Txns: {((kpi.TOTAL_TRANSACTIONS || 0) / 1000).toFixed(0)}K</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
