import { querySnowflake } from "@/lib/snowflake"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { question, history } = await request.json()

    if (!question) {
      return NextResponse.json({ error: "No question provided" }, { status: 400 })
    }

    // Build messages array in the Cortex Agent format
    const messages: Array<{role: string, content: Array<{type: string, text: string}>}> = []
    
    // Add conversation history if provided
    if (history && Array.isArray(history)) {
      for (const msg of history.slice(-4)) {
        messages.push({
          role: msg.role,
          content: [{ type: "text", text: msg.content }]
        })
      }
    }
    
    // Add the current question
    messages.push({
      role: "user",
      content: [{ type: "text", text: question }]
    })

    // Build the request body for DATA_AGENT_RUN
    const requestBody = JSON.stringify({ messages })
    // Escape $$ in case it appears in user input
    const safeBody = requestBody.replace(/\$\$/g, '$ $')
    
    const result = await querySnowflake(`
      SELECT SNOWFLAKE.CORTEX.DATA_AGENT_RUN(
        'FINANCE_CONTROL_TOWER.ANALYTICS.FINANCE_AGENT',
        $$${safeBody}$$
      ) AS RESPONSE
    `)

    const response = result[0]?.RESPONSE
    
    if (!response) {
      return NextResponse.json({ error: "No response from agent" }, { status: 500 })
    }

    // Parse the agent response
    let parsed: any
    try {
      parsed = typeof response === 'string' ? JSON.parse(response) : response
    } catch {
      parsed = { text: response }
    }

    // Check for error responses
    if (parsed?.code && parsed?.message) {
      return NextResponse.json({ error: parsed.message, source: "agent-error" }, { status: 500 })
    }

    // Extract text from the new response format:
    // { role: "assistant", content: [...items...] }
    const contentItems = parsed?.content || []
    
    // Get text content
    const textParts = contentItems
      .filter((item: any) => item.type === 'text')
      .map((item: any) => item.text || item.tool_result?.content?.[0]?.text || '')
    
    // Get table/data from tool results - convert result_set to row objects
    let formattedRows: Record<string, any>[] = []
    for (const item of contentItems) {
      if (item.type !== 'tool_result') continue
      const toolContent = item.tool_result?.content || []
      for (const c of toolContent) {
        if (c.type !== 'json' || !c.json?.result_set?.data) continue
        const rs = c.json.result_set
        const columns = rs.resultSetMetaData?.rowType?.map((r: any) => r.name) || []
        const rows = rs.data || []
        for (const row of rows) {
          const obj: Record<string, any> = {}
          columns.forEach((col: string, idx: number) => {
            obj[col] = row[idx]
          })
          formattedRows.push(obj)
        }
      }
    }

    const agentText = textParts.join('\n') || String(response)

    return NextResponse.json({
      answer: agentText,
      data: formattedRows.length > 0 ? formattedRows : null,
      source: "cortex-agent"
    })
  } catch (e: any) {
    console.error(new Date().toISOString(), "[api/ask-ai]", e)
    
    return NextResponse.json(
      { error: e.message || "Agent request failed", source: "error" },
      { status: 500 }
    )
  }
}
