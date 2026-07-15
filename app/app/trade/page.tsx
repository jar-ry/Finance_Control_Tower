import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_TRADE, CURRENT_FY, PRIOR_FY, FY_LABEL } from "@/lib/constants"
import { TradeKpis } from "@/components/trade-kpis"
import { TradeTrendChart } from "@/components/trade-trend-chart"
import { ChannelMixChart } from "@/components/channel-mix-chart"
import { TopBottomTable } from "@/components/top-bottom-table"
import { buildFilterSQL } from "@/lib/filters"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>
}

export default async function TradePage({ searchParams }: PageProps) {
  const params = await searchParams
  const { periodClause, divisionClause, channelClause } = buildFilterSQL(params)

  // Need to join with cost centre hier for division/region filters
  const divFilter = params.division && params.division !== "All"
    ? `AND c.DIVISION = '${params.division}'` : ""
  const regFilter = params.region && params.region !== "All"
    ? `AND c.REGION = '${params.region}'` : ""

  const [kpis, kpisPY, trendCY, trendPY, channelMix, topStores, bottomStores] = await Promise.all([
    // Current year KPIs
    querySnowflake(`
      SELECT
        SUM(s.SALES_AUD) AS SALES,
        SUM(s.MARGIN_AUD) AS MARGIN,
        SUM(s.MARGIN_AUD) / NULLIF(SUM(s.SALES_AUD), 0) * 100 AS MARGIN_PCT,
        SUM(s.UNITS) AS UNITS,
        SUM(s.SALES_AUD) / NULLIF(SUM(s.UNITS), 0) AS ASP,
        SUM(s.TRANSACTIONS) AS TRANSACTIONS,
        SUM(s.UNITS) / NULLIF(SUM(s.TRANSACTIONS), 0)::FLOAT AS ITEMS_PER_BASKET,
        SUM(s.SALES_AUD) / NULLIF(SUM(s.TRANSACTIONS), 0) AS BASKET_VALUE
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR = ${CURRENT_FY} ${periodClause} ${divFilter} ${regFilter} ${channelClause}
    `),
    // Prior year KPIs
    querySnowflake(`
      SELECT
        SUM(s.SALES_AUD) AS SALES,
        SUM(s.MARGIN_AUD) AS MARGIN,
        SUM(s.UNITS) AS UNITS,
        SUM(s.TRANSACTIONS) AS TRANSACTIONS
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR = ${PRIOR_FY} ${periodClause} ${divFilter} ${regFilter} ${channelClause}
    `),
    // Trend by period - current year
    querySnowflake(`
      SELECT s.FISCAL_PERIOD, SUM(s.SALES_AUD) AS SALES, SUM(s.MARGIN_AUD) AS MARGIN
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR = ${CURRENT_FY} ${divFilter} ${regFilter} ${channelClause}
      GROUP BY s.FISCAL_PERIOD ORDER BY s.FISCAL_PERIOD
    `),
    // Trend by period - prior year
    querySnowflake(`
      SELECT s.FISCAL_PERIOD, SUM(s.SALES_AUD) AS SALES, SUM(s.MARGIN_AUD) AS MARGIN
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR = ${PRIOR_FY} ${divFilter} ${regFilter} ${channelClause}
      GROUP BY s.FISCAL_PERIOD ORDER BY s.FISCAL_PERIOD
    `),
    // Channel mix
    querySnowflake(`
      SELECT ch.CHANNEL_NAME, SUM(s.SALES_AUD) AS SALES, SUM(s.MARGIN_AUD) AS MARGIN, SUM(s.UNITS) AS UNITS
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN ${SCHEMA_TRADE}.CHANNEL_DIM ch ON s.CHANNEL_ID = ch.CHANNEL_ID
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR = ${CURRENT_FY} ${periodClause} ${divFilter} ${regFilter}
      GROUP BY ch.CHANNEL_NAME ORDER BY SALES DESC
    `),
    // Top 5 stores by growth
    querySnowflake(`
      SELECT c.COST_CENTRE_NAME, c.DIVISION, c.REGION,
        SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_CY,
        SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_PY,
        (SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) -
         SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END)) /
         NULLIF(SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END), 0) * 100 AS GROWTH_PCT
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR IN (${PRIOR_FY}, ${CURRENT_FY}) ${periodClause} ${divFilter} ${regFilter} ${channelClause}
      GROUP BY c.COST_CENTRE_NAME, c.DIVISION, c.REGION
      ORDER BY GROWTH_PCT DESC
      LIMIT 5
    `),
    // Bottom 5 stores by growth
    querySnowflake(`
      SELECT c.COST_CENTRE_NAME, c.DIVISION, c.REGION,
        SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_CY,
        SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_PY,
        (SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) -
         SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END)) /
         NULLIF(SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END), 0) * 100 AS GROWTH_PCT
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      WHERE s.FISCAL_YEAR IN (${PRIOR_FY}, ${CURRENT_FY}) ${periodClause} ${divFilter} ${regFilter} ${channelClause}
      GROUP BY c.COST_CENTRE_NAME, c.DIVISION, c.REGION
      ORDER BY GROWTH_PCT ASC
      LIMIT 5
    `),
  ])

  const salesGrowth = kpisPY[0]?.SALES > 0
    ? ((kpis[0]?.SALES - kpisPY[0]?.SALES) / kpisPY[0]?.SALES * 100) : 0

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Trade Performance</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sales, Margin, Units & Transactions — {FY_LABEL} vs Prior Year
        </p>
      </div>

      <TradeKpis kpis={kpis[0]} kpisPY={kpisPY[0]} salesGrowth={salesGrowth} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Sales Trend — CY vs PY</h3>
          <TradeTrendChart dataCY={trendCY} dataPY={trendPY} />
        </div>
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Channel Mix</h3>
          <ChannelMixChart data={channelMix} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3 text-green-600">Top 5 — Highest Growth</h3>
          <TopBottomTable data={topStores} type="top" />
        </div>
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3 text-red-600">Bottom 5 — Lowest Growth</h3>
          <TopBottomTable data={bottomStores} type="bottom" />
        </div>
      </div>
    </div>
  )
}
