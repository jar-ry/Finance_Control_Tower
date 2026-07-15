import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INTELLIGENCE } from "@/lib/constants"
import { AnomaliesView } from "@/components/anomalies-view"

export const dynamic = "force-dynamic"

export default async function AnomaliesPage() {
  const anomalies = await querySnowflake(`
    SELECT
      a.ANOMALY_ID, a.FISCAL_YEAR, a.FISCAL_PERIOD,
      a.COST_CENTRE_ID, c.COST_CENTRE_NAME, c.DIVISION,
      a.GL_CODE, ps.GL_NAME,
      a.ACTUAL_AMOUNT, a.EXPECTED_AMOUNT, a.DEVIATION_PCT,
      a.SEVERITY, a.AI_COMMENTARY, a.STATUS, a.DETECTED_AT
    FROM ${SCHEMA_INTELLIGENCE}.ANOMALIES a
    LEFT JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON a.COST_CENTRE_ID = c.COST_CENTRE_ID
    LEFT JOIN FINANCE_CONTROL_TOWER.ACTUALS.PNL_STRUCTURE ps ON a.GL_CODE = ps.GL_CODE
    ORDER BY
      CASE a.STATUS WHEN 'NEW' THEN 1 WHEN 'ACKNOWLEDGED' THEN 2 ELSE 3 END,
      CASE a.SEVERITY WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 ELSE 3 END
  `)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">AI Anomaly Detection</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cortex-detected anomalies in financial actuals with AI-generated commentary
        </p>
      </div>

      <AnomaliesView anomalies={anomalies} />
    </div>
  )
}
