"use client"

interface Anomaly {
  ANOMALY_ID: string
  FISCAL_PERIOD: number
  COST_CENTRE_NAME: string
  DIVISION: string
  GL_NAME: string
  ACTUAL_AMOUNT: number
  EXPECTED_AMOUNT: number
  DEVIATION_PCT: number
  SEVERITY: string
  AI_COMMENTARY: string
  STATUS: string
}

export function AnomaliesView({ anomalies }: { anomalies: Anomaly[] }) {
  const severityColor = (s: string) => {
    switch (s) {
      case "HIGH": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "MEDIUM": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
      default: return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
    }
  }

  const statusColor = (s: string) => {
    switch (s) {
      case "NEW": return "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      case "ACKNOWLEDGED": return "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
      default: return "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
    }
  }

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="border rounded-lg p-3 border-l-4 border-l-red-500">
          <p className="text-[10px] text-muted-foreground uppercase">High Severity</p>
          <p className="text-xl font-bold text-red-600">{anomalies.filter((a) => a.SEVERITY === 'HIGH').length}</p>
        </div>
        <div className="border rounded-lg p-3 border-l-4 border-l-amber-500">
          <p className="text-[10px] text-muted-foreground uppercase">Medium</p>
          <p className="text-xl font-bold text-amber-600">{anomalies.filter((a) => a.SEVERITY === 'MEDIUM').length}</p>
        </div>
        <div className="border rounded-lg p-3 border-l-4 border-l-green-500">
          <p className="text-[10px] text-muted-foreground uppercase">Resolved</p>
          <p className="text-xl font-bold text-green-600">{anomalies.filter((a) => a.STATUS === 'RESOLVED').length}</p>
        </div>
      </div>

      {/* Anomaly cards */}
      <div className="space-y-3">
        {anomalies.map((a) => (
          <div key={a.ANOMALY_ID} className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${severityColor(a.SEVERITY)}`}>
                {a.SEVERITY}
              </span>
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${statusColor(a.STATUS)}`}>
                {a.STATUS}
              </span>
              <span className="text-[10px] text-muted-foreground ml-auto">Period {a.FISCAL_PERIOD}</span>
            </div>

            <h3 className="text-sm font-semibold">
              {a.GL_NAME} — {a.COST_CENTRE_NAME}
            </h3>
            <p className="text-xs text-muted-foreground">{a.DIVISION}</p>

            <div className="grid grid-cols-3 gap-4 mt-3 text-xs">
              <div>
                <span className="text-muted-foreground">Actual</span>
                <p className="font-mono font-medium">${(Math.abs(a.ACTUAL_AMOUNT) / 1e6).toFixed(2)}M</p>
              </div>
              <div>
                <span className="text-muted-foreground">Expected</span>
                <p className="font-mono font-medium">${(Math.abs(a.EXPECTED_AMOUNT) / 1e6).toFixed(2)}M</p>
              </div>
              <div>
                <span className="text-muted-foreground">Deviation</span>
                <p className={`font-mono font-medium ${Math.abs(a.DEVIATION_PCT) > 30 ? 'text-red-600' : 'text-amber-600'}`}>
                  {a.DEVIATION_PCT > 0 ? '+' : ''}{a.DEVIATION_PCT.toFixed(1)}%
                </p>
              </div>
            </div>

            {a.AI_COMMENTARY && (
              <div className="mt-3 p-2 rounded bg-muted/50 border border-border/50">
                <p className="text-[10px] font-semibold text-muted-foreground mb-1">AI Analysis</p>
                <p className="text-xs leading-relaxed">{a.AI_COMMENTARY}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
