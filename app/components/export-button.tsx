"use client"

interface ExportButtonProps {
  report: "bva" | "trade" | "stores"
  label?: string
}

export function ExportButton({ report, label = "Export CSV" }: ExportButtonProps) {
  const handleExport = () => {
    window.open(`/api/export?report=${report}&format=csv`, "_blank")
  }

  return (
    <button
      onClick={handleExport}
      className="px-3 py-1.5 text-xs font-medium border rounded-md hover:bg-muted transition-colors"
    >
      ↓ {label}
    </button>
  )
}
