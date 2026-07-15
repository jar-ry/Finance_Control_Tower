"use client"

import { useEffect, useState } from "react"

interface AdvancedParams {
  COGS_PCT: number | null
  MARKDOWN_PCT: number | null
  SGA_PCT: number | null
  REVENUE_GROWTH_PCT: number | null
  PLANNED_FTE_DELTA_PCT: number | null
  AVG_WAGE_RATE_OVERRIDE: number | null
  CASUAL_RATIO_OVERRIDE: number | null
  OVERTIME_BUDGET_PCT_OVERRIDE: number | null
  SHRINKAGE_PCT_OVERRIDE: number | null
  UTILITIES_DELTA_PCT: number | null
  FULFILMENT_COST_OVERRIDE: number | null
  MAINTENANCE_DELTA_PCT: number | null
}

interface AdvancedOverridesProps {
  values: AdvancedParams
  onChange: (key: keyof AdvancedParams, value: number | null) => void
  scopeDivision: string
  scopeRegion: string
  onScopeDivisionChange: (v: string) => void
  onScopeRegionChange: (v: string) => void
}

function NumberInput({
  label,
  hint,
  value,
  unit,
  onChange,
}: {
  label: string
  hint: string
  value: number | null
  unit: string
  onChange: (v: number | null) => void
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium">{label}</label>
      <p className="text-[10px] text-muted-foreground leading-tight">{hint}</p>
      <div className="flex items-center gap-2">
        <input
          type="number"
          step="0.1"
          value={value ?? ""}
          onChange={(e) => {
            const v = e.target.value
            onChange(v === "" ? null : parseFloat(v))
          }}
          placeholder="—"
          className="w-full px-2 py-1.5 border rounded-md text-sm bg-background tabular-nums"
        />
        <span className="text-xs text-muted-foreground shrink-0 w-8">{unit}</span>
      </div>
    </div>
  )
}

export function AdvancedOverrides({
  values,
  onChange,
  scopeDivision,
  scopeRegion,
  onScopeDivisionChange,
  onScopeRegionChange,
}: AdvancedOverridesProps) {
  const [divisions, setDivisions] = useState<string[]>(["ALL"])
  const [regions, setRegions] = useState<string[]>(["ALL"])

  useEffect(() => {
    fetch("/api/filters")
      .then(r => r.json())
      .then(data => {
        setDivisions(["ALL", ...(data.divisions || [])])
        setRegions(["ALL", ...(data.regions || [])])
      })
      .catch(() => {})
  }, [])

  return (
    <div className="border rounded-lg p-5 space-y-6 border-amber-300 bg-amber-50/30 dark:bg-amber-950/10">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold">Advanced Customisation</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Override any team-submitted parameter for this scenario. Leave blank to use team defaults.
          </p>
        </div>
        <span className="text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-medium">
          ADVANCED
        </span>
      </div>

      {/* Scope selectors */}
      <div className="grid grid-cols-2 gap-4 pb-4 border-b border-amber-200">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Apply to Division</label>
          <select
            value={scopeDivision}
            onChange={(e) => onScopeDivisionChange(e.target.value)}
            className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
          >
            {divisions.map((d) => (
              <option key={d} value={d}>{d === "ALL" ? "All Divisions" : d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Apply to Region</label>
          <select
            value={scopeRegion}
            onChange={(e) => onScopeRegionChange(e.target.value)}
            className="mt-1 w-full px-3 py-2 border rounded-md text-sm bg-background"
          >
            {regions.map((r) => (
              <option key={r} value={r}>{r === "ALL" ? "All Regions" : r}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Finance Parameters */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Finance Parameters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <NumberInput
            label="COGS %"
            hint="Cost of goods sold as % of revenue"
            value={values.COGS_PCT}
            unit="%"
            onChange={(v) => onChange("COGS_PCT", v)}
          />
          <NumberInput
            label="Markdown %"
            hint="Planned markdown allowance"
            value={values.MARKDOWN_PCT}
            unit="%"
            onChange={(v) => onChange("MARKDOWN_PCT", v)}
          />
          <NumberInput
            label="SG&A %"
            hint="Selling, general & admin as % of revenue"
            value={values.SGA_PCT}
            unit="%"
            onChange={(v) => onChange("SGA_PCT", v)}
          />
          <NumberInput
            label="Revenue Growth %"
            hint="Expected YoY growth rate"
            value={values.REVENUE_GROWTH_PCT}
            unit="%"
            onChange={(v) => onChange("REVENUE_GROWTH_PCT", v)}
          />
        </div>
      </div>

      {/* People Parameters */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          People & Culture Parameters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <NumberInput
            label="FTE Delta %"
            hint="Change in planned FTE vs team input"
            value={values.PLANNED_FTE_DELTA_PCT}
            unit="%"
            onChange={(v) => onChange("PLANNED_FTE_DELTA_PCT", v)}
          />
          <NumberInput
            label="Avg Wage Rate"
            hint="Override hourly rate ($/hr)"
            value={values.AVG_WAGE_RATE_OVERRIDE}
            unit="$/hr"
            onChange={(v) => onChange("AVG_WAGE_RATE_OVERRIDE", v)}
          />
          <NumberInput
            label="Casual Ratio"
            hint="Override casual:permanent ratio"
            value={values.CASUAL_RATIO_OVERRIDE}
            unit="ratio"
            onChange={(v) => onChange("CASUAL_RATIO_OVERRIDE", v)}
          />
          <NumberInput
            label="Overtime Budget %"
            hint="Overtime as % of base wages"
            value={values.OVERTIME_BUDGET_PCT_OVERRIDE}
            unit="%"
            onChange={(v) => onChange("OVERTIME_BUDGET_PCT_OVERRIDE", v)}
          />
        </div>
      </div>

      {/* Operations Parameters */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Operations Parameters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <NumberInput
            label="Shrinkage %"
            hint="Override shrinkage/loss rate"
            value={values.SHRINKAGE_PCT_OVERRIDE}
            unit="%"
            onChange={(v) => onChange("SHRINKAGE_PCT_OVERRIDE", v)}
          />
          <NumberInput
            label="Utilities Delta %"
            hint="Change in utility costs vs team input"
            value={values.UTILITIES_DELTA_PCT}
            unit="%"
            onChange={(v) => onChange("UTILITIES_DELTA_PCT", v)}
          />
          <NumberInput
            label="Fulfilment $/unit"
            hint="Override click & collect cost per unit"
            value={values.FULFILMENT_COST_OVERRIDE}
            unit="$/u"
            onChange={(v) => onChange("FULFILMENT_COST_OVERRIDE", v)}
          />
          <NumberInput
            label="Maintenance Delta %"
            hint="Change in maintenance budget vs team input"
            value={values.MAINTENANCE_DELTA_PCT}
            unit="%"
            onChange={(v) => onChange("MAINTENANCE_DELTA_PCT", v)}
          />
        </div>
      </div>

      <div className="bg-amber-100/50 dark:bg-amber-900/20 rounded-md p-3 text-xs text-muted-foreground">
        <strong>Note:</strong> Advanced overrides are applied on top of the macro sliders above. Leave a field blank to use the team's submitted value. Values entered here override the team inputs for this scenario only.
      </div>
    </div>
  )
}
