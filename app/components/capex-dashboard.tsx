"use client"

interface Project {
  PROJECT_ID: string
  PROJECT_NAME: string
  PROJECT_TYPE: string
  DIVISION: string
  REGION: string
  APPROVED_BUDGET_AUD: number
  SPENT_TO_DATE_AUD: number
  FORECAST_TOTAL_AUD: number
  STATUS: string
  START_DATE: string
  TARGET_COMPLETE: string
  EXPECTED_ROI_PCT: number
  PAYBACK_MONTHS: number
  APPROVED_BY: string
  NOTES: string
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    IN_PROGRESS: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    APPROVED: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    PROPOSED: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    COMPLETE: "bg-muted text-muted-foreground",
    ON_HOLD: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  }
  return map[status] || "bg-muted text-muted-foreground"
}

function typeBadge(type: string) {
  const map: Record<string, string> = {
    NEW_STORE: "🏬 New Store",
    REFURB: "🔧 Refurb",
    TECHNOLOGY: "💻 Technology",
    ANKO_EXPANSION: "🌏 Anko Expansion",
  }
  return map[type] || type
}

export function CapexDashboard({ projects, monthlySpend }: { projects: Project[]; monthlySpend: any[] }) {
  return (
    <div className="space-y-6">
      {/* Projects table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-xs" style={{ tableLayout: "fixed" }}>
          <colgroup>
            <col style={{ width: "22%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "8%" }} />
            <col style={{ width: "8%" }} />
            <col style={{ width: "8%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left px-3 py-2 font-semibold">Project</th>
              <th className="text-left px-3 py-2 font-semibold">Type</th>
              <th className="text-left px-3 py-2 font-semibold">Status</th>
              <th className="text-right px-3 py-2 font-semibold">Budget</th>
              <th className="text-right px-3 py-2 font-semibold">Spent</th>
              <th className="text-right px-3 py-2 font-semibold">ROI</th>
              <th className="text-right px-3 py-2 font-semibold">Payback</th>
              <th className="text-right px-3 py-2 font-semibold">Util %</th>
              <th className="text-left px-3 py-2 font-semibold">Target</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p: Project) => {
              const util = p.APPROVED_BUDGET_AUD > 0 ? (p.SPENT_TO_DATE_AUD / p.APPROVED_BUDGET_AUD * 100) : 0
              return (
                <tr key={p.PROJECT_ID} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-3 py-2 font-medium truncate" title={p.NOTES}>{p.PROJECT_NAME}</td>
                  <td className="px-3 py-2 text-[10px]">{typeBadge(p.PROJECT_TYPE)}</td>
                  <td className="px-3 py-2">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${statusBadge(p.STATUS)}`}>
                      {p.STATUS.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono">${(p.APPROVED_BUDGET_AUD / 1e6).toFixed(1)}M</td>
                  <td className="px-3 py-2 text-right font-mono">${(p.SPENT_TO_DATE_AUD / 1e6).toFixed(1)}M</td>
                  <td className="px-3 py-2 text-right font-mono text-green-600">{p.EXPECTED_ROI_PCT}%</td>
                  <td className="px-3 py-2 text-right font-mono">{p.PAYBACK_MONTHS}mo</td>
                  <td className={`px-3 py-2 text-right font-mono ${util > 90 ? 'text-amber-600' : ''}`}>
                    {util.toFixed(0)}%
                  </td>
                  <td className="px-3 py-2 text-[10px]">{p.TARGET_COMPLETE}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ROI ranking */}
      <div className="border rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-3">ROI Ranking — Capital Allocation Priority</h3>
        <div className="space-y-2">
          {[...projects]
            .sort((a, b) => b.EXPECTED_ROI_PCT - a.EXPECTED_ROI_PCT)
            .slice(0, 5)
            .map((p, i) => (
              <div key={p.PROJECT_ID} className="flex items-center gap-3">
                <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium">{p.PROJECT_NAME}</span>
                    <span className="text-xs font-mono text-green-600">{p.EXPECTED_ROI_PCT}% ROI</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.min(100, p.EXPECTED_ROI_PCT / 35 * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
