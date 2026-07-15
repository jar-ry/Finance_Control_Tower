import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_SCENARIOS } from "@/lib/constants"
import { CompareView } from "@/components/compare-view"

export const dynamic = "force-dynamic"

export default async function ComparePage() {
  const [scenarios, comparisons, detailedResults] = await Promise.all([
    querySnowflake(`
      SELECT SCENARIO_ID, SCENARIO_NAME, STATUS, CREATED_AT, DESCRIPTION, FORECAST_PERIODS
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_RUNS
      WHERE STATUS = 'COMPLETE'
      ORDER BY CREATED_AT DESC
    `),
    querySnowflake(`
      SELECT
        sc.SCENARIO_A_ID,
        sa.SCENARIO_NAME AS SCENARIO_A_NAME,
        sc.SCENARIO_B_ID,
        sb.SCENARIO_NAME AS SCENARIO_B_NAME,
        SUM(sc.AMOUNT_A) AS TOTAL_A,
        SUM(sc.AMOUNT_B) AS TOTAL_B,
        SUM(sc.DELTA) AS TOTAL_DELTA
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_COMPARE sc
      JOIN ${SCHEMA_SCENARIOS}.SCENARIO_RUNS sa ON sc.SCENARIO_A_ID = sa.SCENARIO_ID
      LEFT JOIN ${SCHEMA_SCENARIOS}.SCENARIO_RUNS sb ON sc.SCENARIO_B_ID = sb.SCENARIO_ID
      GROUP BY sc.SCENARIO_A_ID, sa.SCENARIO_NAME, sc.SCENARIO_B_ID, sb.SCENARIO_NAME
    `),
    // Full P&L breakdown for the most recent comparison
    querySnowflake(`
      SELECT
        sc.SCENARIO_A_ID,
        sc.GL_CODE,
        ps.GL_NAME,
        ps.PNL_LEVEL_1,
        ps.PNL_LEVEL_2,
        ps.SORT_ORDER,
        ps.SIGN_CONVENTION,
        sc.FISCAL_PERIOD,
        SUM(sc.AMOUNT_A) AS AMOUNT_A,
        SUM(sc.AMOUNT_B) AS AMOUNT_B,
        SUM(sc.DELTA) AS DELTA,
        AVG(sc.DELTA_PCT) AS DELTA_PCT
      FROM ${SCHEMA_SCENARIOS}.SCENARIO_COMPARE sc
      JOIN FINANCE_CONTROL_TOWER.ACTUALS.PNL_STRUCTURE ps ON sc.GL_CODE = ps.GL_CODE
      GROUP BY sc.SCENARIO_A_ID, sc.GL_CODE, ps.GL_NAME, ps.PNL_LEVEL_1, ps.PNL_LEVEL_2, ps.SORT_ORDER, ps.SIGN_CONVENTION, sc.FISCAL_PERIOD
      ORDER BY ps.SORT_ORDER, sc.FISCAL_PERIOD
    `),
  ])

  // Also get scenario params for display
  const scenarioParams = await querySnowflake(`
    SELECT
      sp.SCENARIO_ID,
      sp.PARAM_NAME,
      sp.PARAM_VALUE,
      sp.PARAM_UNIT,
      sp.DIVISION,
      sp.REGION
    FROM ${SCHEMA_SCENARIOS}.SCENARIO_PARAMS sp
    JOIN ${SCHEMA_SCENARIOS}.SCENARIO_RUNS sr ON sp.SCENARIO_ID = sr.SCENARIO_ID
    WHERE sr.STATUS = 'COMPLETE'
    ORDER BY sp.SCENARIO_ID, sp.PARAM_NAME
  `)

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Scenario Comparison</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Full P&L comparison report — compare scenarios side-by-side with variance analysis
        </p>
      </div>
      <CompareView
        scenarios={scenarios}
        comparisons={comparisons}
        detailedResults={detailedResults}
        scenarioParams={scenarioParams}
      />
    </div>
  )
}
