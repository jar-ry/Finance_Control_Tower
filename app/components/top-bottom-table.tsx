interface StoreGrowth {
  COST_CENTRE_NAME: string
  DIVISION: string
  REGION: string
  SALES_CY: number
  SALES_PY: number
  GROWTH_PCT: number
}

export function TopBottomTable({ data, type }: { data: StoreGrowth[]; type: "top" | "bottom" }) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="border-b bg-muted/50">
          <th className="text-left px-2 py-1.5 font-semibold">Store</th>
          <th className="text-right px-2 py-1.5 font-semibold">Sales CY</th>
          <th className="text-right px-2 py-1.5 font-semibold">Growth</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} className="border-b border-border/50">
            <td className="px-2 py-1.5">
              <p className="font-medium">{row.COST_CENTRE_NAME}</p>
              <p className="text-[10px] text-muted-foreground">{row.DIVISION} • {row.REGION}</p>
            </td>
            <td className="px-2 py-1.5 text-right font-mono">
              ${(row.SALES_CY / 1e6).toFixed(1)}M
            </td>
            <td className={`px-2 py-1.5 text-right font-mono font-medium ${
              type === "top" ? "text-green-600" : "text-red-600"
            }`}>
              {row.GROWTH_PCT >= 0 ? "+" : ""}{row.GROWTH_PCT?.toFixed(1)}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
