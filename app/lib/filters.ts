// Helper to parse filter params into SQL WHERE clauses
// Used by server components — must not be in a "use client" file
export function buildFilterSQL(searchParams: { [key: string]: string | undefined }): {
  periodClause: string
  divisionClause: string
  regionClause: string
  channelClause: string
} {
  const period = searchParams.period || "ytd"
  const division = searchParams.division || "All"
  const region = searchParams.region || "All"
  const channel = searchParams.channel || "All"

  let periodClause = ""
  if (period === "ytd") {
    periodClause = ""
  } else if (period.startsWith("q")) {
    const q = parseInt(period.slice(1))
    const start = (q - 1) * 3 + 1
    periodClause = `AND FISCAL_PERIOD BETWEEN ${start} AND ${start + 2}`
  } else {
    periodClause = `AND FISCAL_PERIOD = ${parseInt(period)}`
  }

  const divisionClause = division !== "All" ? `AND DIVISION = '${division}'` : ""
  const regionClause = region !== "All" ? `AND REGION = '${region}'` : ""

  const channelMap: Record<string, string> = {
    "In-Store": "INSTORE", "Online": "ONLINE", "Click & Collect": "CC", "Home Delivery": "HD"
  }
  const channelClause = channel !== "All" ? `AND CHANNEL_ID = '${channelMap[channel] || channel}'` : ""

  return { periodClause, divisionClause, regionClause, channelClause }
}
