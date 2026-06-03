"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X, MapPin, ExternalLink, TrendingUp, AlertTriangle, CheckCircle2, Star, Building2, DollarSign } from "lucide-react"
import type { Property, BuyerProfileSlug } from "@/lib/types"

interface Props {
  property: Property | null
  onClose: () => void
  onShortlist: (p: Property) => void
  isShortlisted: boolean
}

function ScoreBar({ value }: { value: number | null | undefined }) {
  const pct = value ? (value / 5) * 100 : 0
  const color = pct >= 80 ? "#16a34a" : pct >= 50 ? "#2563eb" : "#f97316"
  return (
    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "green" | "orange" | "red" | "blue" }) {
  const cls = {
    default: "bg-white/10 text-white/60",
    green:   "bg-emerald-500/15 text-emerald-400",
    orange:  "bg-orange-500/15 text-orange-400",
    red:     "bg-red-500/15 text-red-400",
    blue:    "bg-blue-500/15 text-blue-400",
  }[variant]
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{children}</span>
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value || value === "Need check" || value === "Need Check") return null
  return (
    <div className="flex flex-col gap-0.5 py-2 border-b border-white/6 last:border-0">
      <span className="text-xs font-semibold text-white/35 uppercase tracking-wide">{label}</span>
      <span className="text-sm text-white/75 leading-snug">{value}</span>
    </div>
  )
}

const SCORE_LABELS: { slug: BuyerProfileSlug; label: string }[] = [
  { slug: "location", label: "Location" },
  { slug: "rental",   label: "Rental" },
  { slug: "resale",   label: "Resale" },
  { slug: "student",  label: "Student" },
  { slug: "working",  label: "Working" },
  { slug: "family",   label: "Family" },
  { slug: "investor", label: "Investor" },
  { slug: "luxury",   label: "Luxury" },
  { slug: "car",      label: "Car Owner" },
]

export default function PropertyDetailPanel({ property, onClose, onShortlist, isShortlisted }: Props) {
  return (
    <AnimatePresence>
      {property && (
        <motion.div
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed right-0 top-0 h-screen w-[440px] max-w-full bg-[#0D1220] border-l border-white/10 shadow-2xl z-[9999] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-[#0D1220] border-b border-white/10 z-10 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-white text-base leading-tight truncate">{property.project}</h2>
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-white/35 shrink-0" />
                  <span className="text-xs text-white/45 truncate">{property.zone}</span>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0">
                <X className="w-4 h-4 text-white/50" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {property.property_type && <Badge variant="blue">{property.property_type}</Badge>}
              {property.yield_rating && (
                <Badge variant={property.yield_rating === "High" ? "green" : property.yield_rating === "Medium" ? "blue" : "orange"}>
                  {property.yield_rating} Yield
                </Badge>
              )}
              {property.transaction && <Badge>{property.transaction}</Badge>}
            </div>
          </div>

          <div className="px-5 py-4 space-y-5">
            {/* Price */}
            <div className="bg-[#C9A84C]/10 border border-[#C9A84C]/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-4 h-4 text-[#C9A84C]" />
                <span className="text-xs font-semibold text-[#C9A84C] uppercase tracking-wide">Price</span>
              </div>
              <div className="text-xl font-black text-white">{property.price || "—"}</div>
              {property.price_sqm && <div className="text-sm text-white/45 mt-1">{property.price_sqm} / sqm</div>}
            </div>

            {/* Scores */}
            {Object.keys(property.scores ?? {}).length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#C9A84C]" />
                  Fit Scores
                </h3>
                <div className="space-y-2.5">
                  {SCORE_LABELS.filter(({ slug }) => property.scores?.[slug] != null).map(({ slug, label }) => (
                    <div key={slug} className="flex items-center gap-3">
                      <span className="text-xs text-white/45 w-20 shrink-0">{label}</span>
                      <div className="flex-1"><ScoreBar value={property.scores[slug]} /></div>
                      <span className="text-xs font-bold text-white/70 w-6 text-right">{property.scores[slug]}/5</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Investment */}
            {property.investment && (
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Investment Analysis
                </h3>
                <p className="text-sm text-white/60 leading-relaxed">{property.investment}</p>
                <div className="grid grid-cols-2 gap-0 mt-2">
                  <InfoRow label="Gross Yield"   value={property.gross_yield} />
                  <InfoRow label="Best Hold"     value={property.best_hold} />
                  <InfoRow label="Liquidity"     value={property.liquidity} />
                  <InfoRow label="Vacancy Risk"  value={property.vacancy_risk} />
                </div>
              </div>
            )}

            {/* Decision */}
            {property.decision && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-bold text-emerald-400">Decision Guide</span>
                </div>
                <p className="text-sm text-emerald-300/80 leading-relaxed">{property.decision}</p>
              </div>
            )}

            {/* Risks */}
            {property.risks && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  <span className="text-sm font-bold text-orange-400">Risks & Caveats</span>
                </div>
                <p className="text-sm text-orange-300/80 leading-relaxed">{property.risks}</p>
              </div>
            )}

            {/* Building */}
            <div>
              <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-white/40" />
                Building Details
              </h3>
              <InfoRow label="Developer"    value={property.developer} />
              <InfoRow label="Room Type"    value={property.room_type} />
              <InfoRow label="Completion"   value={property.completion} />
              <InfoRow label="Total Units"  value={property.total_units} />
              <InfoRow label="Common Fee"   value={property.common_fee} />
              <InfoRow label="Sinking Fund" value={property.sinking_fund} />
              <InfoRow label="Payment"      value={property.payment_term} />
            </div>

            {property.future && (
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Future Catalysts</h3>
                <p className="text-sm text-white/55 leading-relaxed">{property.future}</p>
              </div>
            )}

            {property.myanmar && (
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                <div className="text-sm font-bold text-purple-400 mb-1">Myanmar Buyer Angle</div>
                <p className="text-sm text-purple-300/80 leading-relaxed">{property.myanmar}</p>
              </div>
            )}

            {property.lifestyle && (
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Lifestyle & Amenities</h3>
                <p className="text-sm text-white/55 leading-relaxed">{property.lifestyle}</p>
              </div>
            )}

            <div className="text-xs text-white/25">
              Source: {property.source}
              {property.last_checked && ` · Last checked: ${property.last_checked}`}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 sticky bottom-0 bg-[#0D1220] pt-3 pb-2 border-t border-white/10">
              <button
                onClick={() => onShortlist(property)}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
                  isShortlisted
                    ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    : "bg-[#C9A84C] text-[#080C14] hover:bg-[#D4B55A]"
                }`}
              >
                {isShortlisted ? "Remove from Shortlist" : "Add to Shortlist"}
              </button>
              {property.map_link && (
                <a
                  href={property.map_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-white/8 text-white/65 hover:bg-white/12 transition-colors text-center flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Google Maps
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
