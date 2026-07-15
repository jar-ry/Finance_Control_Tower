"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

const PERIODS = Array.from({ length: 12 }, (_, i) => ({ value: `${i + 1}`, label: `P${i + 1}` }))
const COMPARISONS = ["vs Budget", "vs Prior Year", "vs Forecast"]

export function FilterBar() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [divisions, setDivisions] = useState<string[]>([])
  const [regions, setRegions] = useState<string[]>([])
  const [channels, setChannels] = useState<string[]>([])

  useEffect(() => {
    fetch("/api/filters")
      .then(r => r.json())
      .then(data => {
        setDivisions(data.divisions || [])
        setRegions(data.regions || [])
        setChannels(data.channels || [])
      })
      .catch(() => {})
  }, [])

  const currentPeriod = searchParams.get("period") || "ytd"
  const currentDivision = searchParams.get("division") || "All"
  const currentRegion = searchParams.get("region") || "All"
  const currentChannel = searchParams.get("channel") || "All"
  const currentComparison = searchParams.get("compare") || "vs Budget"

  const updateFilter = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "All" || value === "ytd") {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }, [router, pathname, searchParams])

  const fyLabel = (() => { const m = new Date().getMonth() + 1; const y = new Date().getFullYear(); return `FY${m >= 7 ? y + 1 : y}` })()

  return (
    <div className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur px-4 py-2">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Period */}
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-medium text-muted-foreground uppercase">Period</label>
          <select
            value={currentPeriod}
            onChange={(e) => updateFilter("period", e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            <option value="ytd">YTD</option>
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
            <option value="q1">Q1 (P1-P3)</option>
            <option value="q2">Q2 (P4-P6)</option>
            <option value="q3">Q3 (P7-P9)</option>
            <option value="q4">Q4 (P10-P12)</option>
          </select>
        </div>

        {/* Division */}
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-medium text-muted-foreground uppercase">Division</label>
          <select
            value={currentDivision}
            onChange={(e) => updateFilter("division", e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            <option value="All">All</option>
            {divisions.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Region */}
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-medium text-muted-foreground uppercase">Region</label>
          <select
            value={currentRegion}
            onChange={(e) => updateFilter("region", e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            <option value="All">All</option>
            {regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Channel */}
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-medium text-muted-foreground uppercase">Channel</label>
          <select
            value={currentChannel}
            onChange={(e) => updateFilter("channel", e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            <option value="All">All</option>
            {channels.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Comparison */}
        <div className="flex items-center gap-1.5">
          <label className="text-[10px] font-medium text-muted-foreground uppercase">Compare</label>
          <select
            value={currentComparison}
            onChange={(e) => updateFilter("compare", e.target.value)}
            className="text-xs border rounded px-2 py-1 bg-background"
          >
            {COMPARISONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* FY indicator */}
        <span className="ml-auto text-[10px] text-muted-foreground font-mono">{fyLabel}</span>
      </div>
    </div>
  )
}
