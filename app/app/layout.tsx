import type { Metadata } from "next"
import type React from "react"
import { Suspense } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { FilterBar } from "@/components/filter-bar"
import { ThemeProvider } from "@/components/theme-provider"
import { APP_TITLE, LOGO_SRC } from "@/lib/constants"
import "./globals.css"

export const metadata: Metadata = {
  title: APP_TITLE,
  description: "Finance Control Tower — CFO planning, forecasting, and AI-powered insights",
  icons: { icon: LOGO_SRC },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <div className="flex min-h-screen">
            <AppSidebar />
            <div className="flex-1 flex flex-col overflow-y-auto">
              <Suspense>
                <FilterBar />
              </Suspense>
              <main className="flex-1">
                {children}
              </main>
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
