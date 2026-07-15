import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_TRADE, CURRENT_FY, PRIOR_FY } from "@/lib/constants"
import { DrillHierarchy } from "@/components/drill-hierarchy"
import { buildFilterSQL } from "@/lib/filters"

export const dynamic = "force-dynamic"

interface PageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>
}

// Hierarchy levels and their SQL grouping
const LEVELS = [
  { id: "division", label: "Division", sql: "c.DIVISION" },
  { id: "channel", label: "Channel", sql: "ch.CHANNEL_NAME" },
  { id: "region", label: "Region", sql: "c.REGION" },
  { id: "store", label: "Store", sql: "c.COST_CENTRE_NAME" },
  { id: "rbu", label: "RBU", sql: "p.RBU" },
  { id: "department", label: "Department", sql: "p.DEPARTMENT" },
  { id: "class", label: "Class", sql: "p.CLASS" },
]

export default async function DiagnosticPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { periodClause, channelClause } = buildFilterSQL(params)

  // Current drill level (default: division)
  const drillLevel = params.level || "division"
  const levelIndex = LEVELS.findIndex((l) => l.id === drillLevel)
  const currentLevel = LEVELS[levelIndex] || LEVELS[0]

  // Build WHERE filters from breadcrumb path
  const breadcrumbFilters: string[] = []
  const breadcrumb: Array<{ level: string; value: string }> = []

  for (let i = 0; i < levelIndex; i++) {
    const filterVal = params[`f_${LEVELS[i].id}`]
    if (filterVal) {
      breadcrumbFilters.push(`${LEVELS[i].sql} = '${filterVal}'`)
      breadcrumb.push({ level: LEVELS[i].label, value: filterVal })
    }
  }

  const whereFilters = breadcrumbFilters.length > 0 ? `AND ${breadcrumbFilters.join(' AND ')}` : ""

  // Query sibling values for each breadcrumb level (for lateral navigation)
  const siblings: Array<{ level: string; values: string[] }> = []
  for (let i = 0; i < levelIndex; i++) {
    const parentFilters: string[] = []
    for (let j = 0; j < i; j++) {
      const fv = params[`f_${LEVELS[j].id}`]
      if (fv) parentFilters.push(`${LEVELS[j].sql} = '${fv}'`)
    }
    const parentWhere = parentFilters.length > 0 ? `AND ${parentFilters.join(' AND ')}` : ""
    const siblingData = await querySnowflake(`
      SELECT DISTINCT ${LEVELS[i].sql} AS VAL
      FROM ${SCHEMA_TRADE}.SALES_FACT s
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
      JOIN ${SCHEMA_TRADE}.CHANNEL_DIM ch ON s.CHANNEL_ID = ch.CHANNEL_ID
      JOIN ${SCHEMA_TRADE}.PRODUCT_HIERARCHY p ON s.PRODUCT_ID = p.PRODUCT_ID
      WHERE s.FISCAL_YEAR = ${CURRENT_FY} ${periodClause} ${channelClause} ${parentWhere}
      ORDER BY VAL
    `)
    siblings.push({
      level: LEVELS[i].id,
      values: siblingData.map((r: any) => r.VAL)
    })
  }

  // Query data at current level with CY and PY
  const data = await querySnowflake(`
    SELECT
      ${currentLevel.sql} AS DIMENSION_VALUE,
      SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_CY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.SALES_AUD ELSE 0 END) AS SALES_PY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.MARGIN_AUD ELSE 0 END) AS MARGIN_CY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.MARGIN_AUD ELSE 0 END) AS MARGIN_PY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.UNITS ELSE 0 END) AS UNITS_CY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${PRIOR_FY} THEN s.UNITS ELSE 0 END) AS UNITS_PY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END) /
        NULLIF(SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.UNITS ELSE 0 END), 0) AS ASP_CY,
      SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.MARGIN_AUD ELSE 0 END) /
        NULLIF(SUM(CASE WHEN s.FISCAL_YEAR = ${CURRENT_FY} THEN s.SALES_AUD ELSE 0 END), 0) * 100 AS MARGIN_PCT_CY
    FROM ${SCHEMA_TRADE}.SALES_FACT s
    JOIN FINANCE_CONTROL_TOWER.ACTUALS.COST_CENTRE_HIER c ON s.COST_CENTRE_ID = c.COST_CENTRE_ID
    JOIN ${SCHEMA_TRADE}.CHANNEL_DIM ch ON s.CHANNEL_ID = ch.CHANNEL_ID
    JOIN ${SCHEMA_TRADE}.PRODUCT_HIERARCHY p ON s.PRODUCT_ID = p.PRODUCT_ID
    WHERE s.FISCAL_YEAR IN (${PRIOR_FY}, ${CURRENT_FY}) ${periodClause} ${channelClause} ${whereFilters}
    GROUP BY ${currentLevel.sql}
    ORDER BY SALES_CY DESC
  `)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Diagnostic Drill-Down</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Navigate: Division → Channel → Region → Store → RBU → Department → Class
        </p>
      </div>

      <DrillHierarchy
        data={data}
        currentLevel={currentLevel}
        levelIndex={levelIndex}
        levels={LEVELS}
        breadcrumb={breadcrumb}
        siblings={siblings}
      />
    </div>
  )
}
