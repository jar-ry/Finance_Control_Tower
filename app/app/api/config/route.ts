import { querySnowflake } from "@/lib/snowflake"
import { SCHEMA_INPUTS } from "@/lib/constants"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const data = await querySnowflake(`
      SELECT CONFIG_KEY, CONFIG_VALUE, CONFIG_TYPE, CATEGORY, LABEL, DESCRIPTION
      FROM ${SCHEMA_INPUTS}.APP_CONFIG
      ORDER BY CATEGORY, CONFIG_KEY
    `)
    return Response.json(data)
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const updates = await request.json()

    if (!Array.isArray(updates) || updates.length === 0) {
      return Response.json({ error: "Expected array of {key, value} objects" }, { status: 400 })
    }

    for (const { key, value } of updates) {
      if (!key || value === undefined) continue
      const safeKey = key.replace(/'/g, "''")
      const safeValue = String(value).replace(/'/g, "''")
      await querySnowflake(`
        UPDATE ${SCHEMA_INPUTS}.APP_CONFIG
        SET CONFIG_VALUE = '${safeValue}', UPDATED_AT = CURRENT_TIMESTAMP(), UPDATED_BY = CURRENT_USER()
        WHERE CONFIG_KEY = '${safeKey}'
      `)
    }

    return Response.json({ success: true, updated: updates.length })
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 })
  }
}
