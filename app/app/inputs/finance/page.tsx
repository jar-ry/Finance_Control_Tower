import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"
import { FinanceInputForm } from "@/components/finance-input-form"

export const dynamic = "force-dynamic"

export default async function FinanceInputsPage() {
  const params = await querySnowflake(`
    SELECT PARAM_ID, FISCAL_YEAR, FISCAL_PERIOD, DIVISION, REGION,
           COGS_PCT, MARKDOWN_PCT, SGA_PCT, REVENUE_GROWTH_PCT,
           SUBMITTED_BY, SUBMITTED_AT
    FROM ${SCHEMA_INPUTS}.FINANCE_PARAMS
    WHERE IS_CURRENT = TRUE
    ORDER BY DIVISION, REGION, FISCAL_PERIOD
  `)

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Finance Parameters</h1>
        <p className="text-sm text-muted-foreground mt-1">
          COGS%, markdown%, SG&A%, and revenue growth assumptions for FY2026
        </p>
      </div>
      <FinanceInputForm data={params} />
    </main>
  )
}
