"use client"

import { useState } from "react"

interface ConfigField {
  key: string
  label: string
  value: string
  type?: string
}

export function PageConfig({ fields, onSave }: { fields: ConfigField[], onSave: (updates: Array<{key: string, value: string}>) => void }) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map(f => [f.key, f.value]))
  )

  const handleSave = () => {
    const updates = Object.entries(values)
      .filter(([k, v]) => v !== fields.find(f => f.key === k)?.value)
      .map(([key, value]) => ({ key, value }))
    if (updates.length > 0) onSave(updates)
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        title="Page settings"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
        </svg>
      </button>
    )
  }

  return (
    <div className="absolute right-0 top-8 z-50 border rounded-lg bg-background shadow-lg p-4 space-y-3 w-72">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold">Page Settings</h4>
        <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-xs">Close</button>
      </div>
      {fields.map(f => (
        <div key={f.key} className="space-y-1">
          <label className="text-[10px] font-medium">{f.label}</label>
          <input
            type={f.type || "number"}
            step="any"
            value={values[f.key] ?? ""}
            onChange={e => setValues(prev => ({ ...prev, [f.key]: e.target.value }))}
            className="w-full px-2 py-1 border rounded text-xs bg-background font-mono"
          />
        </div>
      ))}
      <button onClick={handleSave} className="w-full px-3 py-1.5 bg-[var(--brand-primary)] text-white text-xs font-medium rounded-md">
        Save
      </button>
    </div>
  )
}
