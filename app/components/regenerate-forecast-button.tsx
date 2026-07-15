"use client"

import { useState } from "react"

export function RegenerateForecastButton() {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle")

  const handleRegenerate = async () => {
    setStatus("running")
    try {
      const res = await fetch("/api/forecast", { method: "POST" })
      if (res.ok) {
        setStatus("done")
        setTimeout(() => window.location.reload(), 1500)
      } else {
        setStatus("error")
      }
    } catch {
      setStatus("error")
    }
  }

  return (
    <button
      onClick={handleRegenerate}
      disabled={status === "running"}
      className="px-4 py-2 bg-[var(--brand-primary)] text-white text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50"
    >
      {status === "running" ? "Regenerating..." : status === "done" ? "Done — Refreshing..." : "Regenerate Forecast"}
    </button>
  )
}
