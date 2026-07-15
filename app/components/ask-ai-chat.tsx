"use client"

import { useState } from "react"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  sql?: string
  data?: Record<string, any>[] | null
}

export function AskAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  const exampleQuestions = [
    "Why did wages spike in P5?",
    "Which stores have EBIT margin below 8%?",
    "Compare division revenue growth rates",
    "What is the biggest cost variance YTD?",
    "Show me the top 5 stores by revenue",
  ]

  async function handleSubmit(question?: string) {
    const q = question || input
    if (!q.trim()) return

    setMessages((prev) => [...prev, { role: "user", content: q }])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      })
      const data = await res.json()
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer || "I couldn't generate an answer.", sql: data.sql, data: data.data },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "An error occurred. Please try again." },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Example questions */}
      {messages.length === 0 && (
        <div className="border rounded-lg p-4 bg-muted/30">
          <p className="text-xs font-medium mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {exampleQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSubmit(q)}
                className="text-xs px-3 py-1.5 rounded-full border hover:bg-muted transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message thread */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-lg p-3 ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-muted border"
            }`}>
              <p className="text-xs whitespace-pre-wrap">{msg.content}</p>
              {msg.sql && (
                <details className="mt-2">
                  <summary className="text-[10px] cursor-pointer text-muted-foreground">View SQL</summary>
                  <pre className="mt-1 text-[10px] font-mono bg-background p-2 rounded overflow-x-auto">{msg.sql}</pre>
                </details>
              )}
              {msg.data && msg.data.length > 0 && (
                <div className="mt-2 overflow-x-auto border rounded">
                  <table className="w-full text-[10px]">
                    <thead>
                      <tr className="bg-muted/50 border-b">
                        {Object.keys(msg.data[0]).map((col) => (
                          <th key={col} className="px-2 py-1 text-left font-semibold">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {msg.data.slice(0, 10).map((row, ri) => (
                        <tr key={ri} className="border-b border-border/30">
                          {Object.values(row).map((val: any, ci) => (
                            <td key={ci} className="px-2 py-1 font-mono">
                              {typeof val === 'number' ? val.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(val ?? '—')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted border rounded-lg p-3">
              <p className="text-xs animate-pulse">Thinking...</p>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit() }} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your financial data..."
          className="flex-1 border rounded-lg px-3 py-2 text-sm bg-background"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </div>
  )
}
