"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Home, Loader2 } from "lucide-react"
import FilterSidebar from "@/components/FilterSidebar"
import PropertyDetailPanel from "@/components/PropertyDetailPanel"
import type { Property, FilterState, BuyerProfileSlug } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"

const PropertyMap = dynamic(() => import("@/components/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-slate-800">
      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
    </div>
  ),
})

const DEFAULT_FILTERS: FilterState = {
  search: "",
  source: "",
  zoneGroup: "",
  propertyType: "",
  developer: "",
  priceBucket: "",
  yieldRating: "",
  buyerFit: "",
  minScore: 0,
}

export default function MapPage() {
  const [allProperties, setAllProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [selected, setSelected] = useState<Property | null>(null)
  const [shortlist, setShortlist] = useState<Property[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from("properties_flat")
      .select("*")
      .order("id")
      .then(({ data, error }) => {
        if (data) setAllProperties(data as Property[])
        if (error) console.error("Failed to load properties:", error.message)
        setLoading(false)
      })
  }, [])

  const visible = useMemo(() => {
    return allProperties.filter(p => {
      const q = filters.search.toLowerCase()
      if (q) {
        const haystack = `${p.project} ${p.zone} ${p.zone_group} ${p.developer} ${p.source}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      if (filters.source       && p.source        !== filters.source)        return false
      if (filters.zoneGroup    && p.zone_group     !== filters.zoneGroup)     return false
      if (filters.propertyType && p.property_type  !== filters.propertyType)  return false
      if (filters.developer    && p.developer      !== filters.developer)      return false
      if (filters.priceBucket  && p.price_bucket   !== filters.priceBucket)   return false
      if (filters.yieldRating  && p.yield_rating   !== filters.yieldRating)   return false

      if (filters.buyerFit && filters.minScore > 0) {
        const slug = filters.buyerFit as BuyerProfileSlug
        const score = p.scores?.[slug] ?? 0
        if (score < filters.minScore) return false
      }
      return true
    })
  }, [allProperties, filters])

  const handleFilterChange = useCallback((f: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...f }))
  }, [])

  const handleReset = useCallback(() => setFilters(DEFAULT_FILTERS), [])

  const handleSelect = useCallback((p: Property) => setSelected(p), [])

  const handleShortlist = useCallback((p: Property) => {
    setShortlist(prev =>
      prev.find(x => x.id === p.id) ? prev.filter(x => x.id !== p.id) : [...prev, p]
    )
  }, [])

  const handleRemoveShortlist = useCallback((id: number) => {
    setShortlist(prev => prev.filter(x => x.id !== id))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#080C14]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-[#C9A84C] animate-spin mx-auto mb-4" />
          <p className="text-white/40 text-sm">Loading properties…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <FilterSidebar
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        properties={allProperties}
        visible={visible.length}
        shortlist={shortlist}
        onRemoveShortlist={handleRemoveShortlist}
      />

      <div className="flex-1 relative">
        <PropertyMap
          properties={visible}
          selectedId={selected?.id ?? null}
          onSelect={handleSelect}
        />

        <Link
          href="/"
          className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-[#080C14]/85 hover:bg-[#080C14] backdrop-blur border border-white/15 px-3 py-2 rounded-lg text-sm font-medium text-white transition-all"
        >
          <Home className="w-4 h-4" />
          <span className="hidden sm:inline">Home</span>
        </Link>

        <div className="absolute bottom-8 left-4 z-10 bg-[#080C14]/85 backdrop-blur border border-white/15 px-3 py-2 rounded-lg">
          <div className="text-xs font-semibold text-white/50 mb-1.5">Yield</div>
          {[
            { color: "#16a34a", label: "High" },
            { color: "#2563eb", label: "Medium" },
            { color: "#f97316", label: "Low" },
            { color: "#64748b", label: "Unknown" },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
              <div className="w-3 h-3 rounded-full border-2 border-white/30" style={{ background: color }} />
              <span className="text-xs text-white/60">{label}</span>
            </div>
          ))}
        </div>

        <PropertyDetailPanel
          property={selected}
          onClose={() => setSelected(null)}
          onShortlist={handleShortlist}
          isShortlisted={!!shortlist.find(x => x.id === selected?.id)}
        />
      </div>
    </div>
  )
}
