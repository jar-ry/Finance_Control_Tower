import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_FORECASTS } from "@/lib/constants"
import { ForecastChart } from "@/components/forecast-chart"
import { RegenerateForecastButton } from "@/components/regenerate-forecast-button"

export const dynamic = "force-dynamic"

export default async function ForecastPage() {
  const forecasts = await querySnowflake(`
    SELECT
      FORECAST_DATE,
      SUM(REVENUE_FORECAST) AS TOTAL_FORECAST,
      SUM(REVENUE_LOWER_95) AS TOTAL_LOWER,
      SUM(REVENUE_UPPER_95) AS TOTAL_UPPER
    FROM ${SCHEMA_FORECASTS}.REVENUE_FORECAST
    GROUP BY FORECAST_DATE
    ORDER BY FORECAST_DATE
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Revenue Forecast</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Cortex ML time-series forecast with 95% confidence intervals
          </p>
        </div>
        <RegenerateForecastButton />
      </div>

      <div className="border rounded-lg p-4">
        <ForecastChart data={forecasts} />
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="py-2 px-3 text-left font-medium">Date</th>
              <th className="py-2 px-3 text-right font-medium">Forecast</th>
              <th className="py-2 px-3 text-right font-medium">Lower 95%</th>
              <th className="py-2 px-3 text-right font-medium">Upper 95%</th>
              <th className="py-2 px-3 text-right font-medium">Range Width</th>
            </tr>
          </thead>
          <tbody>
            {forecasts.map((row: any) => (
              <tr key={row.FORECAST_DATE} className="border-b">
                <td className="py-2 px-3">{row.FORECAST_DATE}</td>
                <td className="py-2 px-3 text-right font-medium">${(row.TOTAL_FORECAST / 1_000_000_000).toFixed(2)}B</td>
                <td className="py-2 px-3 text-right text-muted-foreground">${(row.TOTAL_LOWER / 1_000_000_000).toFixed(2)}B</td>
                <td className="py-2 px-3 text-right text-muted-foreground">${(row.TOTAL_UPPER / 1_000_000_000).toFixed(2)}B</td>
                <td className="py-2 px-3 text-right">${((row.TOTAL_UPPER - row.TOTAL_LOWER) / 1_000_000).toFixed(0)}M</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
