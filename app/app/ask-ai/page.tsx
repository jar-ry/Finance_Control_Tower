import { AskAiChat } from "@/components/ask-ai-chat"

export const dynamic = "force-dynamic"

export default function AskAiPage() {
  return (
    <div className="p-6 max-w-[1000px] mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Ask AI</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ask questions about your financial data in plain English — powered by Snowflake Cortex
        </p>
      </div>

      <AskAiChat />
    </div>
  )
}
