interface Alert {
  ALERT_ID: string
  ALERT_TYPE: string
  METRIC_NAME: string
  SEVERITY: string
  DIVISION: string
  AI_RECOMMENDATION: string
  PREDICTED_BREACH_DATE: string
}

export function AlertsFeed({ alerts }: { alerts: Alert[] }) {
  if (!alerts || alerts.length === 0) {
    return <p className="text-xs text-muted-foreground">No active alerts</p>
  }

  const severityColor = (s: string) => {
    switch (s) {
      case "HIGH": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
      case "MEDIUM": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
      default: return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
    }
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => (
        <div key={alert.ALERT_ID} className="border rounded-md p-2.5">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${severityColor(alert.SEVERITY)}`}>
              {alert.SEVERITY}
            </span>
            <span className="text-[10px] text-muted-foreground">{alert.DIVISION}</span>
          </div>
          <p className="text-xs font-medium">{alert.METRIC_NAME}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
            {alert.AI_RECOMMENDATION}
          </p>
        </div>
      ))}
    </div>
  )
}
