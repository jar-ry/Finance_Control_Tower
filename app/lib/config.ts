import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"

export async function getConfig(): Promise<Record<string, string>> {
  const rows = await querySnowflake(`
    SELECT CONFIG_KEY, CONFIG_VALUE FROM ${SCHEMA_INPUTS}.APP_CONFIG
  `)
  const config: Record<string, string> = {}
  for (const row of rows) {
    config[row.CONFIG_KEY] = row.CONFIG_VALUE
  }
  return config
}

export function configNum(config: Record<string, string>, key: string, fallback: number): number {
  const val = config[key]
  if (val === undefined) return fallback
  const n = parseFloat(val)
  return isNaN(n) ? fallback : n
}
