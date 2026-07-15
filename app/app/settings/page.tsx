"use client"

import { useEffect, useState } from "react"

interface ConfigItem {
  CONFIG_KEY: string
  CONFIG_VALUE: string
  CONFIG_TYPE: string
  CATEGORY: string
  LABEL: string
  DESCRIPTION: string
}

export default function SettingsPage() {
  const [configs, setConfigs] = useState<ConfigItem[]>([])
  const [edited, setEdited] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/config").then(r => r.json()).then(setConfigs).catch(() => {})
  }, [])

  const handleChange = (key: string, value: string) => {
    setEdited(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    const updates = Object.entries(edited).map(([key, value]) => ({ key, value }))
    if (updates.length === 0) { setSaving(false); return }
    try {
      await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
      setSaved(true)
      setEdited({})
      // Refresh
      const fresh = await fetch("/api/config").then(r => r.json())
      setConfigs(fresh)
    } catch { }
    setSaving(false)
  }

  const categories = [...new Set(configs.map(c => c.CATEGORY))]

  const categoryLabels: Record<string, string> = {
    SIMULATION: "Simulation Bounds",
    DISPLAY: "Display Thresholds",
    FORECAST: "Forecast Settings",
  }

  return (
    <main className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure application parameters. Changes take effect on next page load.
        </p>
      </div>

      {categories.map(cat => (
        <section key={cat} className="border rounded-lg p-5 space-y-4">
          <h2 className="text-lg font-semibold">{categoryLabels[cat] || cat}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {configs.filter(c => c.CATEGORY === cat).map(item => (
              <div key={item.CONFIG_KEY} className="space-y-1">
                <label className="text-xs font-medium">{item.LABEL}</label>
                <p className="text-[10px] text-muted-foreground">{item.DESCRIPTION}</p>
                <input
                  type={item.CONFIG_TYPE === 'NUMBER' ? 'number' : 'text'}
                  step="any"
                  value={edited[item.CONFIG_KEY] ?? item.CONFIG_VALUE}
                  onChange={e => handleChange(item.CONFIG_KEY, e.target.value)}
                  className="w-full px-3 py-1.5 border rounded-md text-sm bg-background font-mono"
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving || Object.keys(edited).length === 0}
          className="px-5 py-2 bg-[var(--brand-primary)] text-white text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">Saved successfully</span>}
        {Object.keys(edited).length > 0 && !saved && (
          <span className="text-sm text-amber-600">{Object.keys(edited).length} unsaved change(s)</span>
        )}
      </div>
    </main>
  )
}
