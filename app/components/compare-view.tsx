"use client"

import { useState } from "react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend, ReferenceLine, Cell } from "recharts"

interface Scenario {
  SCENARIO_ID: string
  SCENARIO_NAME: string
  STATUS: string
  CREATED_AT: string
  DESCRIPTION: string
  FORECAST_PERIODS: number
}

interface Comparison {
  SCENARIO_A_ID: string
  SCENARIO_A_NAME: string
  SCENARIO_B_ID: string | null
  SCENARIO_B_NAME: string | null
  TOTAL_A: number
  TOTAL_B: number
  TOTAL_DELTA: number
}

interface DetailRow {
  SCENARIO_A_ID: string
  GL_CODE: string
  GL_NAME: string
  PNL_LEVEL_1: string
  PNL_LEVEL_2: string
  SORT_ORDER: number
  SIGN_CONVENTION: number
  FISCAL_PERIOD: number
  AMOUNT_A: number
  AMOUNT_B: number
  DELTA: number
  DELTA_PCT: number
}

interface ScenarioParam {
  SCENARIO_ID: string
  PARAM_NAME: string
  PARAM_VALUE: number
  PARAM_UNIT: string
  DIVISION: string | null
  REGION: string | null
}

interface CompareViewProps {
  scenarios: Scenario[]
  comparisons: Comparison[]
  detailedResults: DetailRow[]
  scenarioParams: ScenarioParam[]
}

function formatM(v: number): string {
  if (!v) return "—"
  const abs = Math.abs(v)
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `$${(v / 1e3).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

function paramLabel(name: string): string {
  const map: Record<string, string> = {
    REVENUE_GROWTH_PCT: "Revenue Growth",
    COGS_PCT: "COGS %",
    MARKDOWN_PCT: "Markdown %",
    SGA_PCT: "SG&A %",
    WAGES_DELTA_PCT: "Wages Change",
    STAFFING_INDEX_PCT: "Staffing Index",
    CASUAL_RATIO: "Casual Ratio",
    OVERTIME_BUDGET_PCT: "Overtime Budget",
    SHRINKAGE_PCT: "Shrinkage",
    UTILITIES_AUD: "Utilities",
    FULFILMENT_COST: "Fulfilment Cost",
    MAINTENANCE_AUD: "Maintenance",
  }
  return map[name] || name.replace(/_/g, ' ')
}

export function CompareView({ scenarios, comparisons, detailedResults, scenarioParams }: CompareViewProps) {
  const [scenarioA, setScenarioA] = useState("")
  const [scenarioB, setScenarioB] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"summary" | "pnl" | "periods">("summary")

  const handleCompare = async () => {
    if (!scenarioA) return
    setLoading(true)
    try {
      const res = await fetch(`/api/compare?a=${scenarioA}&b=${scenarioB || ""}`)
      const data = await res.json()
      setResult(data.message || "Comparison generated")
      if (data.message?.includes("success")) {
        window.location.reload()
      }
    } catch {
      setResult("Error generating comparison")
    }
    setLoading(false)
  }

  // Group detailed results by GL line (aggregate across periods)
  const glSummary = detailedResults.reduce((acc, row) => {
    const key = row.GL_CODE
    if (!acc[key]) {
      acc[key] = {
        GL_CODE: row.GL_CODE,
        GL_NAME: row.GL_NAME,
        PNL_LEVEL_1: row.PNL_LEVEL_1,
        PNL_LEVEL_2: row.PNL_LEVEL_2,
        SORT_ORDER: row.SORT_ORDER,
        SIGN_CONVENTION: row.SIGN_CONVENTION,
        AMOUNT_A: 0,
        AMOUNT_B: 0,
        DELTA: 0,
      }
    }
    acc[key].AMOUNT_A += row.AMOUNT_A || 0
    acc[key].AMOUNT_B += row.AMOUNT_B || 0
    acc[key].DELTA += row.DELTA || 0
    return acc
  }, {} as Record<string, any>)

  const glRows = Object.values(glSummary).sort((a: any, b: any) => a.SORT_ORDER - b.SORT_ORDER)
  const pnlLevels = [...new Set(glRows.map((r: any) => r.PNL_LEVEL_1))]

  // Period-level summary
  const periodSummary = detailedResults.reduce((acc, row) => {
    const key = row.FISCAL_PERIOD
    if (!acc[key]) acc[key] = { period: key, AMOUNT_A: 0, AMOUNT_B: 0, DELTA: 0 }
    acc[key].AMOUNT_A += row.AMOUNT_A || 0
    acc[key].AMOUNT_B += row.AMOUNT_B || 0
    acc[key].DELTA += row.DELTA || 0
    return acc
  }, {} as Record<number, any>)

  const periodRows = Object.values(periodSummary).sort((a: any, b: any) => a.period - b.period)

  // Get params for displayed scenarios
  const displayedScenarioId = comparisons[0]?.SCENARIO_A_ID
  const activeParams = scenarioParams.filter((p) => p.SCENARIO_ID === displayedScenarioId)

  const hasDetail = detailedResults.length > 0

  return (
    <div className="space-y-6">
      {/* Generate comparison form */}
      <div className="border rounded-lg p-5 space-y-4">
        <h2 className="text-sm font-semibold">Generate New Comparison</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Scenario A</label>
            <select
              value={scenarioA}
              onChange={(e) => setScenarioA(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="">Select scenario...</option>
              {scenarios.map((s) => (
                <option key={s.SCENARIO_ID} value={s.SCENARIO_ID}>{s.SCENARIO_NAME}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Scenario B (blank = baseline)</label>
            <select
              value={scenarioB}
              onChange={(e) => setScenarioB(e.target.value)}
              className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="">Current State (baseline)</option>
              {scenarios.map((s) => (
                <option key={s.SCENARIO_ID} value={s.SCENARIO_ID}>{s.SCENARIO_NAME}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleCompare}
              disabled={loading || !scenarioA}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Generating..." : "Compare Scenarios"}
            </button>
          </div>
        </div>
        {result && <p className="text-xs text-muted-foreground">{result}</p>}
      </div>

      {/* Comparison Report */}
      {comparisons.length > 0 && (
        <div className="space-y-6">
          {/* Report header */}
          <div className="border rounded-lg p-5 bg-muted/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold">Comparison Report</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {comparisons[0].SCENARIO_A_NAME} vs {comparisons[0].SCENARIO_B_NAME || "Baseline"}
                </p>
              </div>
              <div className={`text-right`}>
                <p className="text-[10px] text-muted-foreground uppercase">Net Impact</p>
                <p className={`text-2xl font-bold ${comparisons[0].TOTAL_DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {comparisons[0].TOTAL_DELTA >= 0 ? '+' : ''}{formatM(comparisons[0].TOTAL_DELTA)}
                </p>
              </div>
            </div>

            {/* Key metrics summary */}
            <div className="grid grid-cols-3 gap-4">
              <div className="border rounded p-3 bg-background">
                <p className="text-[10px] text-muted-foreground uppercase">Scenario A Total</p>
                <p className="text-lg font-bold">{formatM(comparisons[0].TOTAL_A)}</p>
              </div>
              <div className="border rounded p-3 bg-background">
                <p className="text-[10px] text-muted-foreground uppercase">Scenario B / Baseline</p>
                <p className="text-lg font-bold">{formatM(comparisons[0].TOTAL_B)}</p>
              </div>
              <div className="border rounded p-3 bg-background">
                <p className="text-[10px] text-muted-foreground uppercase">Variance %</p>
                <p className={`text-lg font-bold ${comparisons[0].TOTAL_DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {comparisons[0].TOTAL_B !== 0
                    ? `${((comparisons[0].TOTAL_DELTA / Math.abs(comparisons[0].TOTAL_B)) * 100).toFixed(1)}%`
                    : '—'}
                </p>
              </div>
            </div>
          </div>

          {/* Scenario parameters used */}
          {activeParams.length > 0 && (
            <div className="border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-3">Parameters Applied</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {activeParams.map((p, i) => (
                  <div key={i} className="border rounded p-2 bg-muted/20">
                    <p className="text-[10px] text-muted-foreground">{paramLabel(p.PARAM_NAME)}</p>
                    <p className="text-sm font-mono font-medium">
                      {p.PARAM_VALUE}{p.PARAM_UNIT === 'PCT' ? '%' : p.PARAM_UNIT === 'AUD' ? ' AUD' : ''}
                    </p>
                    {(p.DIVISION || p.REGION) && (
                      <p className="text-[9px] text-muted-foreground mt-0.5">
                        {p.DIVISION || 'All'} / {p.REGION || 'All'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Charts */}
          {hasDetail && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Variance by P&L category */}
              <div className="border rounded-lg p-4">
                <h3 className="text-sm font-semibold mb-3">Variance by Category</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={pnlLevels.map((level) => {
                    const items = glRows.filter((r: any) => r.PNL_LEVEL_1 === level)
                    const delta = items.reduce((s: number, r: any) => s + r.DELTA, 0)
                    return { name: level, delta: Math.round(delta / 1e6) }
                  })} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}M`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} />
                    <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => [`$${v}M`, 'Variance']} />
                    <ReferenceLine x={0} stroke="#94a3b8" />
                    <Bar dataKey="delta" radius={[0, 3, 3, 0]}>
                      {pnlLevels.map((level, i) => {
                        const items = glRows.filter((r: any) => r.PNL_LEVEL_1 === level)
                        const delta = items.reduce((s: number, r: any) => s + r.DELTA, 0)
                        return <Cell key={i} fill={delta >= 0 ? '#16a34a' : '#dc2626'} />
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Period-over-period comparison */}
              <div className="border rounded-lg p-4">
                <h3 className="text-sm font-semibold mb-3">Net Result by Period</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={periodRows.map((r: any) => ({
                    period: `P${r.period}`,
                    'Scenario A': Math.round(r.AMOUNT_A / 1e6),
                    'Baseline': Math.round(r.AMOUNT_B / 1e6),
                  }))} margin={{ right: 20 }}>
                    <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}M`} />
                    <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => `$${v}M`} />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Line type="monotone" dataKey="Scenario A" stroke="#1a237e" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="Baseline" stroke="#94a3b8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tab navigation */}
          {hasDetail && (
            <>
              <div className="flex gap-1 border-b">
                {[
                  { id: "summary" as const, label: "P&L Summary" },
                  { id: "pnl" as const, label: "Full P&L Breakdown" },
                  { id: "periods" as const, label: "Period View" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Summary tab — P&L level totals */}
              {activeTab === "summary" && (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
                    <colgroup>
                      <col style={{ width: "30%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "19%" }} />
                    </colgroup>
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2 font-semibold">Category</th>
                        <th className="text-right px-3 py-2 font-semibold">Scenario A</th>
                        <th className="text-right px-3 py-2 font-semibold">Baseline</th>
                        <th className="text-right px-3 py-2 font-semibold">Variance</th>
                        <th className="text-right px-3 py-2 font-semibold">Var %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pnlLevels.map((level) => {
                        const levelItems = glRows.filter((r: any) => r.PNL_LEVEL_1 === level)
                        const totalA = levelItems.reduce((s: number, r: any) => s + r.AMOUNT_A, 0)
                        const totalB = levelItems.reduce((s: number, r: any) => s + r.AMOUNT_B, 0)
                        const totalDelta = totalA - totalB
                        const varPct = totalB !== 0 ? (totalDelta / Math.abs(totalB) * 100) : 0

                        return (
                          <tr key={level} className="border-b font-medium hover:bg-muted/20">
                            <td className="px-3 py-2.5">{level}</td>
                            <td className="px-3 py-2.5 text-right font-mono">{formatM(totalA)}</td>
                            <td className="px-3 py-2.5 text-right font-mono">{formatM(totalB)}</td>
                            <td className={`px-3 py-2.5 text-right font-mono ${totalDelta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {totalDelta >= 0 ? '+' : ''}{formatM(totalDelta)}
                            </td>
                            <td className={`px-3 py-2.5 text-right font-mono ${varPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {varPct !== 0 ? `${varPct > 0 ? '+' : ''}${varPct.toFixed(1)}%` : '—'}
                            </td>
                          </tr>
                        )
                      })}
                      {/* Grand total */}
                      <tr className="border-t-2 font-bold bg-muted/30">
                        <td className="px-3 py-2.5">NET RESULT</td>
                        <td className="px-3 py-2.5 text-right font-mono">{formatM(comparisons[0].TOTAL_A)}</td>
                        <td className="px-3 py-2.5 text-right font-mono">{formatM(comparisons[0].TOTAL_B)}</td>
                        <td className={`px-3 py-2.5 text-right font-mono ${comparisons[0].TOTAL_DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {comparisons[0].TOTAL_DELTA >= 0 ? '+' : ''}{formatM(comparisons[0].TOTAL_DELTA)}
                        </td>
                        <td className={`px-3 py-2.5 text-right font-mono ${comparisons[0].TOTAL_DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {comparisons[0].TOTAL_B !== 0
                            ? `${((comparisons[0].TOTAL_DELTA / Math.abs(comparisons[0].TOTAL_B)) * 100).toFixed(1)}%`
                            : '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Full P&L breakdown tab */}
              {activeTab === "pnl" && (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
                    <colgroup>
                      <col style={{ width: "30%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "19%" }} />
                    </colgroup>
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2 font-semibold">GL Line</th>
                        <th className="text-right px-3 py-2 font-semibold">Scenario A</th>
                        <th className="text-right px-3 py-2 font-semibold">Baseline</th>
                        <th className="text-right px-3 py-2 font-semibold">Variance</th>
                        <th className="text-right px-3 py-2 font-semibold">Var %</th>
                      </tr>
                    </thead>
                    {pnlLevels.map((level) => {
                      const levelItems = glRows.filter((r: any) => r.PNL_LEVEL_1 === level)
                      return (
                        <tbody key={level}>
                          <tr className="bg-muted/30 border-t">
                            <td colSpan={5} className="px-3 py-1.5 font-semibold text-[10px] uppercase tracking-wide text-muted-foreground">
                              {level}
                            </td>
                          </tr>
                          {levelItems.map((row: any) => {
                            const varPct = row.AMOUNT_B !== 0 ? ((row.DELTA / Math.abs(row.AMOUNT_B)) * 100) : 0
                            const favourable = row.DELTA * row.SIGN_CONVENTION >= 0
                            return (
                              <tr key={row.GL_CODE} className="border-b border-border/50 hover:bg-muted/10">
                                <td className="px-3 py-1.5 pl-6">{row.GL_NAME}</td>
                                <td className="px-3 py-1.5 text-right font-mono">{formatM(row.AMOUNT_A)}</td>
                                <td className="px-3 py-1.5 text-right font-mono">{formatM(row.AMOUNT_B)}</td>
                                <td className={`px-3 py-1.5 text-right font-mono ${favourable ? 'text-green-600' : 'text-red-600'}`}>
                                  {row.DELTA >= 0 ? '+' : ''}{formatM(row.DELTA)}
                                </td>
                                <td className={`px-3 py-1.5 text-right font-mono ${favourable ? 'text-green-600' : 'text-red-600'}`}>
                                  {varPct !== 0 ? `${varPct > 0 ? '+' : ''}${varPct.toFixed(1)}%` : '—'}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      )
                    })}
                  </table>
                </div>
              )}

              {/* Period view tab */}
              {activeTab === "periods" && (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
                    <colgroup>
                      <col style={{ width: "12%" }} />
                      <col style={{ width: "22%" }} />
                      <col style={{ width: "22%" }} />
                      <col style={{ width: "22%" }} />
                      <col style={{ width: "22%" }} />
                    </colgroup>
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left px-3 py-2 font-semibold">Period</th>
                        <th className="text-right px-3 py-2 font-semibold">Scenario A</th>
                        <th className="text-right px-3 py-2 font-semibold">Baseline</th>
                        <th className="text-right px-3 py-2 font-semibold">Variance</th>
                        <th className="text-right px-3 py-2 font-semibold">Var %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {periodRows.map((row: any) => {
                        const varPct = row.AMOUNT_B !== 0 ? ((row.DELTA / Math.abs(row.AMOUNT_B)) * 100) : 0
                        return (
                          <tr key={row.period} className="border-b hover:bg-muted/10">
                            <td className="px-3 py-2 font-medium">P{row.period}</td>
                            <td className="px-3 py-2 text-right font-mono">{formatM(row.AMOUNT_A)}</td>
                            <td className="px-3 py-2 text-right font-mono">{formatM(row.AMOUNT_B)}</td>
                            <td className={`px-3 py-2 text-right font-mono ${row.DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {row.DELTA >= 0 ? '+' : ''}{formatM(row.DELTA)}
                            </td>
                            <td className={`px-3 py-2 text-right font-mono ${varPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {varPct !== 0 ? `${varPct > 0 ? '+' : ''}${varPct.toFixed(1)}%` : '—'}
                            </td>
                          </tr>
                        )
                      })}
                      {/* Total row */}
                      {periodRows.length > 0 && (
                        <tr className="border-t-2 font-bold bg-muted/30">
                          <td className="px-3 py-2">TOTAL</td>
                          <td className="px-3 py-2 text-right font-mono">
                            {formatM(periodRows.reduce((s: number, r: any) => s + r.AMOUNT_A, 0))}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">
                            {formatM(periodRows.reduce((s: number, r: any) => s + r.AMOUNT_B, 0))}
                          </td>
                          <td className={`px-3 py-2 text-right font-mono ${comparisons[0].TOTAL_DELTA >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {comparisons[0].TOTAL_DELTA >= 0 ? '+' : ''}{formatM(comparisons[0].TOTAL_DELTA)}
                          </td>
                          <td></td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* If no detailed results yet, show the basic table */}
          {!hasDetail && (
            <div className="border rounded-lg overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="py-2 px-3 text-left">Scenario A</th>
                    <th className="py-2 px-3 text-left">vs</th>
                    <th className="py-2 px-3 text-right">Net A</th>
                    <th className="py-2 px-3 text-right">Net B</th>
                    <th className="py-2 px-3 text-right">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((row, i) => (
                    <tr key={i} className="border-b">
                      <td className="py-2 px-3 font-medium">{row.SCENARIO_A_NAME}</td>
                      <td className="py-2 px-3 text-muted-foreground">{row.SCENARIO_B_NAME || "Baseline"}</td>
                      <td className="py-2 px-3 text-right font-mono">{formatM(row.TOTAL_A)}</td>
                      <td className="py-2 px-3 text-right font-mono">{formatM(row.TOTAL_B)}</td>
                      <td className={`py-2 px-3 text-right font-mono font-medium ${row.TOTAL_DELTA >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {row.TOTAL_DELTA >= 0 ? "+" : ""}{formatM(row.TOTAL_DELTA)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {comparisons.length === 0 && (
        <div className="border rounded-lg p-8 text-center">
          <p className="text-sm text-muted-foreground">No comparisons generated yet. Select two scenarios above and click Compare.</p>
        </div>
      )}
    </div>
  )
}
