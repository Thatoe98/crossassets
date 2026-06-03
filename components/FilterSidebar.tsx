"use client"

import { motion } from "framer-motion"
import { Search, X, SlidersHorizontal, Building2 } from "lucide-react"
import type { Property, FilterState } from "@/lib/types"

interface Props {
  filters: FilterState
  onFilterChange: (f: Partial<FilterState>) => void
  onReset: () => void
  properties: Property[]
  visible: number
  shortlist: Property[]
  onRemoveShortlist: (id: number) => void
}

function getUnique(props: Property[], key: keyof Property): string[] {
  const vals = props.map(p => String(p[key] ?? "")).filter(Boolean)
  return [...new Set(vals)].sort()
}

const selectCls = "w-full bg-white/8 border border-white/10 rounded-lg px-2 py-2 text-white text-xs focus:outline-none focus:border-[#C9A84C] transition-colors"

export default function FilterSidebar({ filters, onFilterChange, onReset, properties, visible, shortlist, onRemoveShortlist }: Props) {
  const sources       = getUnique(properties, "source")
  const zoneGroups    = getUnique(properties, "zone_group")
  const propertyTypes = getUnique(properties, "property_type")
  const yieldRatings  = ["High", "Medium", "Low"]

  return (
    <aside className="w-[300px] shrink-0 bg-[#080C14] border-r border-white/8 text-white flex flex-col h-full overflow-y-auto">
      {/* Logo */}
      <div className="px-4 pt-4 pb-3 border-b border-white/8">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 bg-[#C9A84C] rounded-lg flex items-center justify-center shrink-0">
            <Building2 className="w-3.5 h-3.5 text-[#080C14]" />
          </div>
          <span className="font-bold text-sm">Cross Assets</span>
        </div>
        <p className="text-white/35 text-xs leading-snug">Property Intelligence Map</p>
      </div>

      {/* Filters */}
      <div className="px-4 py-3 space-y-3 border-b border-white/8">
        <div className="flex items-center gap-2 text-white/50 text-xs font-semibold uppercase tracking-wide">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30 pointer-events-none" />
          <input
            value={filters.search}
            onChange={e => onFilterChange({ search: e.target.value })}
            placeholder="Search project, zone, developer…"
            className="w-full pl-8 pr-3 py-2 bg-white/8 border border-white/10 rounded-lg text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-[#C9A84C] transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select value={filters.source} onChange={e => onFilterChange({ source: e.target.value })} className={selectCls}>
            <option value="">All Sources</option>
            {sources.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select value={filters.zoneGroup} onChange={e => onFilterChange({ zoneGroup: e.target.value })} className={selectCls}>
            <option value="">All Zones</option>
            {zoneGroups.map(z => <option key={z} value={z}>{z}</option>)}
          </select>

          <select value={filters.propertyType} onChange={e => onFilterChange({ propertyType: e.target.value })} className={selectCls}>
            <option value="">All Types</option>
            {propertyTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select value={filters.yieldRating} onChange={e => onFilterChange({ yieldRating: e.target.value })} className={selectCls}>
            <option value="">Any Yield</option>
            {yieldRatings.map(r => <option key={r} value={r}>{r} Yield</option>)}
          </select>

          <select value={filters.buyerFit} onChange={e => onFilterChange({ buyerFit: e.target.value })} className={selectCls}>
            <option value="">Any Buyer</option>
            <option value="student">Student</option>
            <option value="working">Working</option>
            <option value="family">Family</option>
            <option value="investor">Investor</option>
            <option value="luxury">Luxury</option>
            <option value="car">Car Owner</option>
            <option value="myanmar">Myanmar Buyer</option>
          </select>

          <select value={String(filters.minScore)} onChange={e => onFilterChange({ minScore: Number(e.target.value) })} className={selectCls}>
            <option value="0">Any Score</option>
            <option value="3">3+ score</option>
            <option value="4">4+ score</option>
            <option value="5">5 only</option>
          </select>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-lg font-black text-[#C9A84C]">{visible}</div>
              <div className="text-white/35 text-xs">visible</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-black text-white/40">{properties.length}</div>
              <div className="text-white/35 text-xs">total</div>
            </div>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors bg-white/8 hover:bg-white/12 px-3 py-2 rounded-lg"
          >
            <X className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Shortlist */}
      <div className="px-4 py-3 flex-1">
        <div className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-2">
          Shortlist ({shortlist.length})
        </div>
        {shortlist.length === 0 ? (
          <p className="text-white/25 text-xs">Click a property then &quot;Add to Shortlist&quot;</p>
        ) : (
          <div className="space-y-2">
            {shortlist.map(p => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-start justify-between gap-2 bg-white/8 border border-white/8 rounded-lg p-2.5"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{p.project}</div>
                  <div className="text-xs text-white/40 truncate">{p.price}</div>
                </div>
                <button onClick={() => onRemoveShortlist(p.id)} className="text-white/30 hover:text-red-400 transition-colors shrink-0 mt-0.5">
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="px-4 py-3 border-t border-white/8">
        <p className="text-white/25 text-xs leading-relaxed">
          Verify price, availability, foreign quota and exact terms before booking.
        </p>
      </div>
    </aside>
  )
}
