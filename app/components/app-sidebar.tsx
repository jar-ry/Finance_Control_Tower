"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { APP_TITLE, LOGO_SRC } from "@/lib/constants"
import { ThemeToggle } from "@/components/theme-toggle"
import { useState } from "react"

const NAV_SECTIONS = [
  {
    label: "OVERVIEW",
    items: [
      { href: "/", label: "Dashboard", icon: "📊" },
      { href: "/trade", label: "Trade Performance", icon: "🛒" },
    ],
  },
  {
    label: "DIAGNOSTICS",
    items: [
      { href: "/diagnostic", label: "Drill-Down", icon: "🔍" },
      { href: "/bva", label: "Budget vs Actual", icon: "📋" },
      { href: "/store-drill", label: "Store View", icon: "🏬" },
      { href: "/actuals", label: "P&L Actuals", icon: "💰" },
    ],
  },
  {
    label: "PLANNING",
    items: [
      { href: "/scenarios", label: "Scenarios", icon: "🔀" },
      { href: "/forecast", label: "Forecast", icon: "📈" },
      { href: "/capex", label: "Capex", icon: "🏗️" },
      { href: "/workforce", label: "Workforce", icon: "👥" },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { href: "/anomalies", label: "Anomalies", icon: "⚠️" },
      { href: "/ask-ai", label: "Ask AI", icon: "🤖" },
      { href: "/alerts", label: "Alerts", icon: "🔔" },
    ],
  },
  {
    label: "EXECUTIVE",
    items: [
      { href: "/board-pack", label: "Board Pack", icon: "📑" },
      { href: "/compare", label: "Compare", icon: "⚖️" },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { href: "/inputs", label: "Team Inputs", icon: "⚙️" },
      { href: "/settings", label: "App Config", icon: "🔧" },
    ],
  },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <aside
      className={`sticky top-0 h-screen flex flex-col border-r border-border bg-[var(--brand-nav-bg)] text-white transition-all duration-200 ${
        collapsed ? "w-16" : "w-56"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 h-14 border-b border-white/10 shrink-0">
        {LOGO_SRC && (
          <Image src={LOGO_SRC} alt={`${APP_TITLE} logo`} width={24} height={24} className="shrink-0" />
        )}
        {!collapsed && (
          <span className="text-xs font-semibold tracking-tight truncate">{APP_TITLE}</span>
        )}
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-4" aria-label="Main navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-2 mb-1 text-[10px] font-semibold tracking-widest text-white/40 uppercase">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      isActive(item.href)
                        ? "bg-white/20 text-white"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="text-sm shrink-0">{item.icon}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-white/10 px-2 py-2 flex items-center justify-between">
        <ThemeToggle />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-white/60 hover:text-white text-xs p-1"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>
    </aside>
  )
}
