import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_ACTUALS, SCHEMA_BUDGETS, SCHEMA_FORECASTS, CURRENT_FY } from "@/lib/constants"
import { RollingForecastTable } from "@/components/rolling-forecast-table"
import { buildFilterSQL } from "@/lib/filters"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>
}

export default async function RollingForecastPage({ searchParams }: PageProps) {
  const params = await searchParams
  const divFilter = params.division && params.division !== "All"
    ? `AND c.DIVISION = '${params.division}'` : ""

  // Actuals for P1-P12 (elapsed periods)
  const actualsData = await querySnowflake(`
    SELECT
      ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.SORT_ORDER, ps.SIGN_CONVENTION,
      a.FISCAL_PERIOD,
      SUM(a.AMOUNT_AUD) AS ACTUAL,
      SUM(b.BUDGET_AMOUNT_AUD) AS BUDGET
    FROM ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps
    LEFT JOIN ${SCHEMA_ACTUALS}.GL_ACTUALS a
      ON ps.GL_CODE = a.GL_CODE AND a.FISCAL_YEAR = ${CURRENT_FY}
    LEFT JOIN ${SCHEMA_BUDGETS}.ANNUAL_BUDGET b
      ON ps.GL_CODE = b.GL_CODE AND b.FISCAL_YEAR = ${CURRENT_FY}
      AND b.COST_CENTRE_ID = a.COST_CENTRE_ID AND b.FISCAL_PERIOD = a.FISCAL_PERIOD
    LEFT JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON a.COST_CENTRE_ID = c.COST_CENTRE_ID
    WHERE ps.GL_CODE NOT IN ('GM-001', 'EBIT-001', 'TAX-001', 'NPAT-001')
      ${divFilter}
    GROUP BY ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.SORT_ORDER, ps.SIGN_CONVENTION, a.FISCAL_PERIOD
    ORDER BY ps.SORT_ORDER, a.FISCAL_PERIOD
  `)

  // Forecast for P13-P18 (future periods)
  const forecastData = await querySnowflake(`
    SELECT
      ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.SORT_ORDER,
      f.FORECAST_PERIOD,
      SUM(f.COST_FORECAST) AS FORECAST
    FROM ${SCHEMA_FORECASTS}.COST_FORECAST f
    JOIN ${SCHEMA_ACTUALS}.PNL_STRUCTURE ps ON f.GL_CODE = ps.GL_CODE
    JOIN ${SCHEMA_ACTUALS}.COST_CENTRE_HIER c ON f.COST_CENTRE_ID = c.COST_CENTRE_ID
    WHERE 1=1
      ${divFilter}
    GROUP BY ps.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.SORT_ORDER, f.FORECAST_PERIOD
    ORDER BY ps.SORT_ORDER, f.FORECAST_PERIOD
  `)

  // Forecast version info
  const versionInfo = await querySnowflake(`
    SELECT VERSION_NUMBER, GENERATED_AT, STATUS, NOTES, GL_CODES_COVERED, FORECAST_PERIODS
    FROM ${SCHEMA_FORECASTS}.FORECAST_VERSIONS
    WHERE STATUS = 'CURRENT'
    ORDER BY GENERATED_AT DESC LIMIT 1
  `)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Rolling Forecast</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Full P&L — Actuals (P1–P12) + Forecast (P13–P18)
          </p>
        </div>
        {versionInfo[0] && (
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground">Forecast Version</p>
            <p className="text-xs font-mono">v{versionInfo[0].VERSION_NUMBER} — {versionInfo[0].STATUS}</p>
            <p className="text-[10px] text-muted-foreground">{versionInfo[0].GL_CODES_COVERED} GL lines × {versionInfo[0].FORECAST_PERIODS} periods</p>
          </div>
        )}
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <RollingForecastTable data={actualsData} forecastData={forecastData} />
      </div>
    </div>
  )
}
