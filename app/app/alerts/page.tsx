import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INTELLIGENCE } from "@/lib/constants"

export const dynamic = "force-dynamic"

export default async function AlertsPage() {
  const alerts = await querySnowflake(`
    SELECT
      ALERT_ID, ALERT_TYPE, METRIC_NAME, CURRENT_VALUE, THRESHOLD_VALUE,
      PREDICTED_BREACH_DATE, SEVERITY, DIVISION, REGION, AI_RECOMMENDATION, STATUS
    FROM ${SCHEMA_INTELLIGENCE}.PREDICTIVE_ALERTS
    ORDER BY
      CASE STATUS WHEN 'ACTIVE' THEN 1 ELSE 2 END,
      CASE SEVERITY WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END
  `)

  const severityColor = (s: string) => {
    switch (s) {
      case "HIGH": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "MEDIUM": return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
      default: return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
    }
  }

  const typeLabel = (t: string) => {
    switch (t) {
      case "THRESHOLD_BREACH": return "Threshold Breach"
      case "TREND_REVERSAL": return "Trend Reversal"
      case "FORECAST_MISS": return "Forecast Miss"
      default: return t
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Predictive Alerts</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI-generated predictive alerts — KPIs trending toward threshold breaches
        </p>
      </div>

      <div className="space-y-4">
        {alerts.map((alert: any) => (
          <div key={alert.ALERT_ID} className="border rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${severityColor(alert.SEVERITY)}`}>
                {alert.SEVERITY}
              </span>
              <span className="text-xs text-muted-foreground">{typeLabel(alert.ALERT_TYPE)}</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{alert.DIVISION}{alert.REGION ? ` / ${alert.REGION}` : ''}</span>
              {alert.STATUS !== 'ACTIVE' && (
                <span className="ml-auto text-[10px] bg-muted px-2 py-0.5 rounded">{alert.STATUS}</span>
              )}
            </div>

            <h3 className="text-sm font-semibold">{alert.METRIC_NAME}</h3>

            <div className="flex gap-4 mt-2 text-xs">
              <div>
                <span className="text-muted-foreground">Current:</span>{' '}
                <span className="font-mono font-medium">{alert.CURRENT_VALUE}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Threshold:</span>{' '}
                <span className="font-mono font-medium">{alert.THRESHOLD_VALUE}</span>
              </div>
              {alert.PREDICTED_BREACH_DATE && (
                <div>
                  <span className="text-muted-foreground">Predicted breach:</span>{' '}
                  <span className="font-mono font-medium">{alert.PREDICTED_BREACH_DATE}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              {alert.AI_RECOMMENDATION}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
