"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Building2, Map, Plus, LogOut, Home, LayoutDashboard } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState("")

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserEmail(data.user.email ?? "")
    })
  }, [])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/properties/new", label: "Add Property", icon: Plus },
    { href: "/map", label: "View Map", icon: Map },
    { href: "/", label: "Landing Page", icon: Home },
  ]

  return (
    <div className="min-h-screen bg-[#080C14] flex">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-[#070B12] border-r border-white/8 flex flex-col">
        <div className="px-4 py-5 border-b border-white/8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#C9A84C] rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-[#080C14]" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Cross Assets</div>
              <div className="text-xs text-white/35">Admin Panel</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#C9A84C]/15 text-[#C9A84C] border border-[#C9A84C]/25"
                    : "text-white/45 hover:text-white hover:bg-white/8 border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="px-3 py-4 border-t border-white/8">
          <div className="text-xs text-white/25 truncate mb-3 px-3">{userEmail}</div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/45 hover:text-white hover:bg-white/8 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
