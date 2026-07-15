"use client"

import { useState } from "react"
import Link from "next/link"
import { ScenarioTuner } from "@/components/scenario-tuner"
import { AdvancedOverrides } from "@/components/advanced-overrides"

type Mode = "simple" | "advanced"

interface AdvancedParams {
  // Finance
  COGS_PCT: number | null
  MARKDOWN_PCT: number | null
  SGA_PCT: number | null
  REVENUE_GROWTH_PCT: number | null
  // People
  PLANNED_FTE_DELTA_PCT: number | null
  AVG_WAGE_RATE_OVERRIDE: number | null
  CASUAL_RATIO_OVERRIDE: number | null
  OVERTIME_BUDGET_PCT_OVERRIDE: number | null
  // Ops
  SHRINKAGE_PCT_OVERRIDE: number | null
  UTILITIES_DELTA_PCT: number | null
  FULFILMENT_COST_OVERRIDE: number | null
  MAINTENANCE_DELTA_PCT: number | null
}

const DEFAULT_ADVANCED: AdvancedParams = {
  COGS_PCT: null,
  MARKDOWN_PCT: null,
  SGA_PCT: null,
  REVENUE_GROWTH_PCT: null,
  PLANNED_FTE_DELTA_PCT: null,
  AVG_WAGE_RATE_OVERRIDE: null,
  CASUAL_RATIO_OVERRIDE: null,
  OVERTIME_BUDGET_PCT_OVERRIDE: null,
  SHRINKAGE_PCT_OVERRIDE: null,
  UTILITIES_DELTA_PCT: null,
  FULFILMENT_COST_OVERRIDE: null,
  MAINTENANCE_DELTA_PCT: null,
}

export default function NewScenarioPage() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [mode, setMode] = useState<Mode>("simple")
  // Simple mode params
  const [wagesDelta, setWagesDelta] = useState(0)
  const [staffingIndex, setStaffingIndex] = useState(0)
  const [revenueUplift, setRevenueUplift] = useState(0)
  // Advanced mode params
  const [advanced, setAdvanced] = useState<AdvancedParams>(DEFAULT_ADVANCED)
  // Scope filters for advanced
  const [scopeDivision, setScopeDivision] = useState<string>("ALL")
  const [scopeRegion, setScopeRegion] = useState<string>("ALL")

  const [status, setStatus] = useState<"idle" | "running" | "complete" | "error">("idle")
  const [result, setResult] = useState("")
  const [resultScenarioId, setResultScenarioId] = useState<string | null>(null)

  const handleAdvancedChange = (key: keyof AdvancedParams, value: number | null) => {
    setAdvanced((prev) => ({ ...prev, [key]: value }))
  }

  const handleRun = async () => {
    if (!name.trim()) return
    setStatus("running")
    try {
      const payload: any = { name, description, mode }

      if (mode === "simple") {
        payload.params = {
          WAGES_DELTA_PCT: wagesDelta,
          STAFFING_INDEX_PCT: staffingIndex,
          REVENUE_UPLIFT_PCT: revenueUplift,
        }
      } else {
        // Advanced: send both macro params AND granular overrides
        payload.params = {
          WAGES_DELTA_PCT: wagesDelta,
          STAFFING_INDEX_PCT: staffingIndex,
          REVENUE_UPLIFT_PCT: revenueUplift,
        }
        payload.advanced_overrides = Object.fromEntries(
          Object.entries(advanced).filter(([, v]) => v !== null)
        )
        payload.scope = {
          division: scopeDivision === "ALL" ? null : scopeDivision,
          region: scopeRegion === "ALL" ? null : scopeRegion,
        }
      }

      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        setStatus("complete")
        setResult(data.message || "Simulation complete")
        setResultScenarioId(data.scenarioId || null)
      } else {
        setStatus("error")
        setResult(data.error || "Simulation failed")
      }
    } catch (e) {
      setStatus("error")
      setResult("Network error")
    }
  }

  return (
    <main className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create New Scenario</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tune parameters to simulate P&L impact. Changes are isolated — team inputs remain untouched.
        </p>
      </div>

      <div className="border rounded-lg p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Scenario Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. FY26 Wage Optimisation"
              className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of what this scenario models"
              className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
            />
          </div>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setMode("simple")}
          className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
            mode === "simple"
              ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]"
              : "bg-background hover:bg-muted"
          }`}
        >
          Simple Tuning
        </button>
        <button
          onClick={() => setMode("advanced")}
          className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
            mode === "advanced"
              ? "bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]"
              : "bg-background hover:bg-muted"
          }`}
        >
          Advanced Customisation
        </button>
      </div>

      {/* Simple Mode: 3 sliders */}
      <ScenarioTuner
        wagesDelta={wagesDelta}
        staffingIndex={staffingIndex}
        revenueUplift={revenueUplift}
        onWagesDeltaChange={setWagesDelta}
        onStaffingIndexChange={setStaffingIndex}
        onRevenueUpliftChange={setRevenueUplift}
      />

      {/* Advanced Mode: Full override panel */}
      {mode === "advanced" && (
        <AdvancedOverrides
          values={advanced}
          onChange={handleAdvancedChange}
          scopeDivision={scopeDivision}
          scopeRegion={scopeRegion}
          onScopeDivisionChange={setScopeDivision}
          onScopeRegionChange={setScopeRegion}
        />
      )}

      <div className="flex items-center gap-4">
        <button
          onClick={handleRun}
          disabled={status === "running" || !name.trim()}
          className="px-6 py-2.5 bg-[var(--brand-primary)] text-white text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50"
        >
          {status === "running" ? "Running Simulation..." : "Run Simulation"}
        </button>
        {status === "error" && (
          <span className="text-sm text-red-600 font-medium">{result}</span>
        )}
      </div>

      {status === "complete" && (
        <div className="border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-800 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-emerald-600 text-lg">&#10003;</span>
            <h3 className="font-semibold text-emerald-800 dark:text-emerald-200">Simulation Complete</h3>
          </div>
          <p className="text-sm text-muted-foreground">{result}</p>
          <div className="flex gap-3 pt-1">
            {resultScenarioId && (
              <Link
                href={`/scenarios/detail?id=${resultScenarioId}`}
                className="px-4 py-2 bg-[var(--brand-primary)] text-white text-sm font-medium rounded-md hover:opacity-90"
              >
                View Results
              </Link>
            )}
            <Link
              href="/scenarios"
              className="px-4 py-2 border text-sm font-medium rounded-md hover:bg-muted"
            >
              All Scenarios
            </Link>
            <button
              onClick={() => { setStatus("idle"); setName(""); setDescription(""); setResultScenarioId(null) }}
              className="px-4 py-2 border text-sm font-medium rounded-md hover:bg-muted"
            >
              Create Another
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
