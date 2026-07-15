"use client"

import { useRouter, useSearchParams } from "next/navigation"

interface DrillRow {
  DIMENSION_VALUE: string
  SALES_CY: number
  SALES_PY: number
  MARGIN_CY: number
  MARGIN_PY: number
  UNITS_CY: number
  UNITS_PY: number
  ASP_CY: number
  MARGIN_PCT_CY: number
}

interface Level {
  id: string
  label: string
  sql: string
}

interface SiblingGroup {
  level: string
  values: string[]
}

interface DrillHierarchyProps {
  data: DrillRow[]
  currentLevel: Level
  levelIndex: number
  levels: Level[]
  breadcrumb: Array<{ level: string; value: string }>
  siblings: SiblingGroup[]
}

function fmtM(v: number): string {
  if (!v) return "—"
  const abs = Math.abs(v)
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `$${(v / 1e3).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

export function DrillHierarchy({ data, currentLevel, levelIndex, levels, breadcrumb, siblings }: DrillHierarchyProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const drillDown = (value: string) => {
    if (levelIndex >= levels.length - 1) return
    const params = new URLSearchParams(searchParams.toString())
    params.set(`f_${currentLevel.id}`, value)
    params.set("level", levels[levelIndex + 1].id)
    router.push(`/diagnostic?${params.toString()}`)
  }

  const drillUp = (targetIndex: number) => {
    const params = new URLSearchParams(searchParams.toString())
    for (let i = targetIndex; i < levels.length; i++) {
      params.delete(`f_${levels[i].id}`)
    }
    params.set("level", levels[targetIndex].id)
    router.push(`/diagnostic?${params.toString()}`)
  }

  const switchSibling = (levelId: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    const lvlIdx = levels.findIndex(l => l.id === levelId)
    // Set new value for this level
    params.set(`f_${levelId}`, value)
    // Remove all child filters (they're invalid now)
    for (let i = lvlIdx + 1; i < levels.length; i++) {
      params.delete(`f_${levels[i].id}`)
    }
    // Stay at the next level after the switched one
    params.set("level", levels[lvlIdx + 1].id)
    router.push(`/diagnostic?${params.toString()}`)
  }

  // Total row
  const totalSalesCY = data.reduce((s, r) => s + (r.SALES_CY || 0), 0)
  const totalSalesPY = data.reduce((s, r) => s + (r.SALES_PY || 0), 0)
  const totalGrowth = totalSalesPY > 0 ? ((totalSalesCY - totalSalesPY) / totalSalesPY * 100) : 0

  return (
    <div className="space-y-3">
      {/* Breadcrumb with sibling nav */}
      <div className="border rounded-lg overflow-hidden">
        {/* Top-level All reset */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 border-b text-xs">
          <button onClick={() => drillUp(0)} className="text-primary hover:underline font-medium">
            All Divisions
          </button>
          <span className="text-muted-foreground ml-auto text-[10px]">
            {levels.map(l => l.label).join(" → ")}
          </span>
        </div>

        {/* Sibling navigation rows for each breadcrumb level */}
        {breadcrumb.map((b, i) => {
          const siblingGroup = siblings[i]
          const currentVal = b.value
          const levelId = levels[i].id
          return (
            <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 border-b bg-background overflow-x-auto">
              <span className="text-[10px] text-muted-foreground uppercase font-medium shrink-0 w-20">
                {b.level}
              </span>
              <div className="flex gap-1 flex-wrap">
                {siblingGroup?.values.map(val => (
                  <button
                    key={val}
                    onClick={() => val !== currentVal && switchSibling(levelId, val)}
                    className={`px-2 py-0.5 rounded text-[11px] transition-colors ${
                      val === currentVal
                        ? "bg-primary text-primary-foreground font-medium"
                        : "bg-muted/50 hover:bg-muted text-foreground"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          )
        })}

        {/* Current level indicator */}
        <div className="px-3 py-1.5 bg-muted/10 flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground uppercase font-medium w-20">
            {currentLevel.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {data.length} items
          </span>
        </div>
      </div>

      {/* Summary bar */}
      <div className="flex items-center gap-6 border rounded-lg p-3 bg-muted/20">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase">Total Sales</p>
          <p className="text-lg font-bold">{fmtM(totalSalesCY)}</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase">vs PY</p>
          <p className={`text-lg font-bold ${totalGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalGrowth >= 0 ? '+' : ''}{totalGrowth.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Data table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
          <colgroup>
            <col style={{ width: "22%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left px-3 py-2 font-semibold">{currentLevel.label}</th>
              <th className="text-right px-3 py-2 font-semibold">Sales CY</th>
              <th className="text-right px-3 py-2 font-semibold">Sales PY</th>
              <th className="text-right px-3 py-2 font-semibold">Growth %</th>
              <th className="text-right px-3 py-2 font-semibold">Margin $</th>
              <th className="text-right px-3 py-2 font-semibold">GM%</th>
              <th className="text-right px-3 py-2 font-semibold">Units</th>
              <th className="text-right px-3 py-2 font-semibold">ASP</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const growth = row.SALES_PY > 0 ? ((row.SALES_CY - row.SALES_PY) / row.SALES_PY * 100) : 0
              const canDrill = levelIndex < levels.length - 1
              return (
                <tr
                  key={row.DIMENSION_VALUE}
                  className={`border-b border-border/50 hover:bg-muted/20 ${canDrill ? 'cursor-pointer' : ''}`}
                  onClick={() => canDrill && drillDown(row.DIMENSION_VALUE)}
                >
                  <td className="px-3 py-2 font-medium">
                    {canDrill && <span className="text-primary mr-1">▸</span>}
                    {row.DIMENSION_VALUE}
                  </td>
                  <td className="px-3 py-2 text-right font-mono">{fmtM(row.SALES_CY)}</td>
                  <td className="px-3 py-2 text-right font-mono text-muted-foreground">{fmtM(row.SALES_PY)}</td>
                  <td className={`px-3 py-2 text-right font-mono font-medium ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
                  </td>
                  <td className="px-3 py-2 text-right font-mono">{fmtM(row.MARGIN_CY)}</td>
                  <td className="px-3 py-2 text-right font-mono">{(row.MARGIN_PCT_CY || 0).toFixed(1)}%</td>
                  <td className="px-3 py-2 text-right font-mono">{fmtM(row.UNITS_CY)}</td>
                  <td className="px-3 py-2 text-right font-mono">${(row.ASP_CY || 0).toFixed(2)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {levelIndex < levels.length - 1 && (
        <p className="text-[10px] text-muted-foreground text-center">
          Click any row to drill into {levels[levelIndex + 1].label}
        </p>
      )}
    </div>
  )
}
