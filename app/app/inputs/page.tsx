import Link from "next/link"
import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS, FY_NEXT_LABEL } from "@/lib/constants"

export const dynamic = "force-dynamic"

export default async function InputsPage() {
  const [financeCount, peopleCount, opsCount] = await Promise.all([
    querySnowflake(`SELECT COUNT(*) AS CNT FROM ${SCHEMA_INPUTS}.FINANCE_PARAMS WHERE IS_CURRENT = TRUE`),
    querySnowflake(`SELECT COUNT(*) AS CNT FROM ${SCHEMA_INPUTS}.PEOPLE_PARAMS WHERE IS_CURRENT = TRUE`),
    querySnowflake(`SELECT COUNT(*) AS CNT FROM ${SCHEMA_INPUTS}.OPS_PARAMS WHERE IS_CURRENT = TRUE`),
  ])

  const teams = [
    { name: "Finance", href: "/inputs/finance", count: financeCount[0]?.CNT ?? 0, desc: "COGS%, markdown, SG&A, revenue growth assumptions" },
    { name: "People & Culture", href: "/inputs/people", count: peopleCount[0]?.CNT ?? 0, desc: "Headcount plans, wage rates, casual ratios, overtime" },
    { name: "Operations", href: "/inputs/ops", count: opsCount[0]?.CNT ?? 0, desc: "Shrinkage, utilities, fulfilment, maintenance" },
  ]

  return (
    <main className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team Inputs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {FY_NEXT_LABEL} planning parameters submitted by each team
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {teams.map((team) => (
          <Link key={team.name} href={team.href} className="block border rounded-lg p-5 hover:border-[var(--brand-primary)] transition-colors">
            <h2 className="font-semibold text-lg">{team.name}</h2>
            <p className="text-xs text-muted-foreground mt-1">{team.desc}</p>
            <p className="text-sm mt-3 font-medium">{team.count} active parameter sets</p>
          </Link>
        ))}
      </div>
    </main>
  )
}
