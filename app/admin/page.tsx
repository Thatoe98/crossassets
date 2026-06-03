"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Plus, Search, Edit2, Trash2, MapPin, TrendingUp, Loader2, Filter, ChevronUp, ChevronDown, AlertTriangle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Property } from "@/lib/types"

type SortKey = "project" | "zone_group" | "price" | "yield_rating" | "created_at"

export default function AdminDashboard() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("id" as SortKey)
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")
  const [deleting, setDeleting] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  const fetchProperties = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("properties_flat")
      .select("id,project,zone_group,price,yield_rating,property_type,source,created_at")
      .order("id")
    if (data) setProperties(data as Property[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchProperties() }, [fetchProperties])

  const filtered = properties.filter(p => {
    const q = search.toLowerCase()
    return !q || `${p.project} ${p.zone_group} ${p.source}`.toLowerCase().includes(q)
  })

  const sorted = [...filtered].sort((a, b) => {
    const va = String(a[sortKey] ?? "")
    const vb = String(b[sortKey] ?? "")
    return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va)
  })

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc")
    else { setSortKey(key); setSortDir("asc") }
  }

  const handleDelete = async (id: number) => {
    setDeleting(id)
    const supabase = createClient()
    await supabase.from("properties").delete().eq("id", id)
    setProperties(prev => prev.filter(p => p.id !== id))
    setDeleting(null)
    setConfirmDelete(null)
  }

  const yieldColor = (y: string) => {
    if (y === "High")   return "text-emerald-400 bg-emerald-500/15"
    if (y === "Medium") return "text-blue-400 bg-blue-500/15"
    if (y === "Low")    return "text-orange-400 bg-orange-500/15"
    return "text-white/40 bg-white/8"
  }

  const SortIcon = ({ k }: { k: SortKey }) =>
    sortKey === k
      ? sortDir === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
      : <ChevronUp className="w-3.5 h-3.5 opacity-20" />

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">Properties</h1>
          <p className="text-white/45 text-sm mt-1">{properties.length} total listings</p>
        </div>
        <Link
          href="/admin/properties/new"
          className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#D4B55A] text-[#080C14] px-4 py-2.5 rounded-xl text-sm font-bold transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total",     value: properties.length,                                           icon: MapPin,    color: "text-[#C9A84C]" },
          { label: "High Yield",value: properties.filter(p => p.yield_rating === "High").length,   icon: TrendingUp, color: "text-emerald-400" },
          { label: "For Sale",  value: properties.filter(p => p.transaction === "Sale").length,    icon: Filter,    color: "text-violet-400" },
        ].map(stat => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 border border-white/8 rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <div>
                <div className="text-2xl font-black text-white">{stat.value}</div>
                <div className="text-xs text-white/45">{stat.label}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by project, zone, or source…"
          className="w-full pl-10 pr-4 py-2.5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-[#C9A84C] bg-white/5 text-white placeholder:text-white/25"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-[#C9A84C] animate-spin" />
        </div>
      ) : (
        <div className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/8 bg-white/5">
                <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide w-8">#</th>
                {([
                  { key: "project",      label: "Project" },
                  { key: "zone_group",   label: "Zone" },
                  { key: "price",        label: "Price" },
                  { key: "yield_rating", label: "Yield" },
                ] as { key: SortKey; label: string }[]).map(col => (
                  <th
                    key={col.key}
                    className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide cursor-pointer hover:text-white transition-colors"
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <SortIcon k={col.key} />
                    </div>
                  </th>
                ))}
                <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Type</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.01 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="px-4 py-3 text-white/25 text-xs">{p.id}</td>
                  <td className="px-4 py-3 font-semibold text-white max-w-[220px]">
                    <div className="truncate">{p.project}</div>
                  </td>
                  <td className="px-4 py-3 text-white/50 text-xs max-w-[160px]">
                    <div className="truncate">{p.zone_group}</div>
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs max-w-[140px]">
                    <div className="truncate">{p.price}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${yieldColor(p.yield_rating ?? "")}`}>
                      {p.yield_rating || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/45 text-xs max-w-[140px]">
                    <div className="truncate">{p.property_type}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/properties/${p.id}`}
                        className="p-1.5 rounded-lg text-white/35 hover:text-[#C9A84C] hover:bg-[#C9A84C]/10 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Link>
                      {confirmDelete === p.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(p.id)}
                            disabled={deleting === p.id}
                            className="text-xs font-semibold text-red-400 hover:text-red-300 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-colors"
                          >
                            {deleting === p.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Yes"}
                          </button>
                          <button onClick={() => setConfirmDelete(null)} className="text-xs text-white/35 px-2 py-1 rounded-lg hover:bg-white/8 transition-colors">
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(p.id)}
                          className="p-1.5 rounded-lg text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>

          {sorted.length === 0 && (
            <div className="text-center py-16 text-white/25">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No properties found</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
