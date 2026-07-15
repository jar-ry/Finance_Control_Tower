"use client"

interface ScenarioTunerProps {
  wagesDelta: number
  staffingIndex: number
  revenueUplift: number
  onWagesDeltaChange: (v: number) => void
  onStaffingIndexChange: (v: number) => void
  onRevenueUpliftChange: (v: number) => void
}

function SliderControl({
  label,
  value,
  min,
  max,
  onChange,
  unit = "%",
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
  unit?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium" htmlFor={`slider-${label.replace(/\s/g, "-")}`}>{label}</label>
        <input
          type="number"
          step={0.1}
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const v = parseFloat(e.target.value)
            if (!isNaN(v) && v >= min && v <= max) onChange(v)
          }}
          className={`w-20 px-2 py-0.5 border rounded text-sm text-right font-bold tabular-nums bg-background ${
            value > 0 ? "text-emerald-600" : value < 0 ? "text-red-600" : ""
          }`}
          aria-label={`${label} value`}
        />
      </div>
      <input
        id={`slider-${label.replace(/\s/g, "-")}`}
        type="range"
        min={min}
        max={max}
        step={0.5}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-[var(--brand-primary)]"
      />
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>{min}{unit}</span>
        <span>0{unit}</span>
        <span>+{max}{unit}</span>
      </div>
    </div>
  )
}

export function ScenarioTuner({
  wagesDelta,
  staffingIndex,
  revenueUplift,
  onWagesDeltaChange,
  onStaffingIndexChange,
  onRevenueUpliftChange,
}: ScenarioTunerProps) {
  return (
    <div className="border rounded-lg p-5 space-y-6">
      <h2 className="text-sm font-semibold">Executive Parameter Tuning</h2>
      <p className="text-xs text-muted-foreground -mt-4">
        Adjust macro parameters to model their flow-through impact on EBIT and NPAT.
        Business rules enforce bounds.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SliderControl
          label="Wages Delta"
          value={wagesDelta}
          min={-15}
          max={20}
          onChange={onWagesDeltaChange}
        />
        <SliderControl
          label="Staffing Index"
          value={staffingIndex}
          min={-20}
          max={15}
          onChange={onStaffingIndexChange}
        />
        <SliderControl
          label="Revenue Uplift"
          value={revenueUplift}
          min={-10}
          max={20}
          onChange={onRevenueUpliftChange}
        />
      </div>

      <div className="bg-muted/50 rounded-md p-3 text-xs text-muted-foreground">
        <strong>Business Rules:</strong> Wages Delta bounded [-15%, +20%] · Staffing Index bounded [-20%, +15%] · Revenue Uplift bounded [-10%, +20%]
      </div>
    </div>
  )
}
