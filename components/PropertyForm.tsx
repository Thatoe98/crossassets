"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Save, ArrowLeft, MapPin, CheckCircle2, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { Property, BuyerProfile, BuyerProfileSlug } from "@/lib/types"

interface Props {
  initialData?: Property | null
  mode: "create" | "edit"
}

// ── Helpers ──────────────────────────────────────────────

async function upsertLookup(
  supabase: ReturnType<typeof createClient>,
  table: string,
  name: string | null | undefined
): Promise<number | null> {
  if (!name?.trim()) return null
  const { data, error } = await supabase
    .from(table)
    .upsert({ name: name.trim() }, { onConflict: "name" })
    .select("id")
    .single()
  if (error) throw new Error(`upsert ${table}: ${error.message}`)
  return data!.id
}

async function upsertZone(
  supabase: ReturnType<typeof createClient>,
  zoneName: string | null | undefined,
  zoneGroupId: number | null
): Promise<number | null> {
  if (!zoneName?.trim() || !zoneGroupId) return null
  const { data, error } = await supabase
    .from("zones")
    .upsert({ name: zoneName.trim(), zone_group_id: zoneGroupId }, { onConflict: "name,zone_group_id" })
    .select("id")
    .single()
  if (error) throw new Error(`upsert zone: ${error.message}`)
  return data!.id
}

// ── Form state (flat — split into tables on save) ────────

interface FormState {
  // Lookup fields (text — upserted to lookup tables on save)
  source: string; developer: string; zone: string; zone_group: string; property_type: string
  // Core
  project: string; room_type: string; price: string; transaction: string
  status: string; lat: string; lon: string
  yield_rating: string; liquidity: string; price_bucket: string
  room_filter: string; data_status: string; confidence: string; last_checked: string
  map_link: string; coordinate_map_link: string; drive_links: string
  // Details (→ property_details table)
  nearby: string; transport: string; walk: string
  completion: string; total_units: string; common_fee: string
  sinking_fund: string; payment_term: string; building: string
  investment: string; price_sqm: string; rent_sqm: string; gross_yield: string
  discount_potential: string; vacancy_risk: string; best_hold: string; market_position: string
  decision: string; future: string; risks: string; foreign_notes: string
  lifestyle: string; demand_drivers: string; scorecard: string
  recommend: string; dont_recommend: string; myanmar: string; qa: string
  // Scores (→ property_scores junction table)
  score_location: string; score_rental: string; score_resale: string
  score_student: string; score_working: string; score_family: string
  score_investor: string; score_luxury: string; score_car: string
}

const SCORE_SLUGS: { key: keyof FormState; slug: BuyerProfileSlug; label: string }[] = [
  { key: "score_location", slug: "location", label: "Location" },
  { key: "score_rental",   slug: "rental",   label: "Rental" },
  { key: "score_resale",   slug: "resale",   label: "Resale" },
  { key: "score_student",  slug: "student",  label: "Student" },
  { key: "score_working",  slug: "working",  label: "Working" },
  { key: "score_family",   slug: "family",   label: "Family" },
  { key: "score_investor", slug: "investor", label: "Investor" },
  { key: "score_luxury",   slug: "luxury",   label: "Luxury" },
  { key: "score_car",      slug: "car",      label: "Car Owner" },
]

function toFlat(p: Property | null | undefined): Partial<FormState> {
  if (!p) return {}
  const scores = p.scores ?? {}
  return {
    source: p.source ?? "", developer: p.developer ?? "",
    zone: p.zone ?? "", zone_group: p.zone_group ?? "",
    property_type: p.property_type ?? "",
    project: p.project ?? "", room_type: p.room_type ?? "",
    price: p.price ?? "", transaction: p.transaction ?? "",
    status: p.status ?? "", lat: String(p.lat ?? ""),
    lon: String(p.lon ?? ""), yield_rating: p.yield_rating ?? "",
    liquidity: p.liquidity ?? "", price_bucket: p.price_bucket ?? "",
    room_filter: p.room_filter ?? "", data_status: p.data_status ?? "",
    confidence: p.confidence ?? "", last_checked: p.last_checked ?? "",
    map_link: p.map_link ?? "", coordinate_map_link: p.coordinate_map_link ?? "",
    drive_links: p.drive_links ?? "",
    // Details
    nearby: p.nearby ?? "", transport: p.transport ?? "", walk: p.walk ?? "",
    completion: p.completion ?? "", total_units: p.total_units ?? "",
    common_fee: p.common_fee ?? "", sinking_fund: p.sinking_fund ?? "",
    payment_term: p.payment_term ?? "", building: p.building ?? "",
    investment: p.investment ?? "", price_sqm: p.price_sqm ?? "",
    rent_sqm: p.rent_sqm ?? "", gross_yield: p.gross_yield ?? "",
    discount_potential: p.discount_potential ?? "", vacancy_risk: p.vacancy_risk ?? "",
    best_hold: p.best_hold ?? "", market_position: p.market_position ?? "",
    decision: p.decision ?? "", future: p.future ?? "",
    risks: p.risks ?? "", foreign_notes: p.foreign_notes ?? "",
    lifestyle: p.lifestyle ?? "", demand_drivers: p.demand_drivers ?? "",
    scorecard: p.scorecard ?? "", recommend: p.recommend ?? "",
    dont_recommend: p.dont_recommend ?? "", myanmar: p.myanmar ?? "", qa: p.qa ?? "",
    // Scores
    score_location: String(scores.location ?? ""), score_rental: String(scores.rental ?? ""),
    score_resale:   String(scores.resale   ?? ""), score_student: String(scores.student ?? ""),
    score_working:  String(scores.working  ?? ""), score_family:  String(scores.family  ?? ""),
    score_investor: String(scores.investor ?? ""), score_luxury:  String(scores.luxury  ?? ""),
    score_car:      String(scores.car      ?? ""),
  }
}

const EMPTY: FormState = Object.fromEntries([
  "source","developer","zone","zone_group","property_type","project","room_type",
  "price","transaction","status","lat","lon","yield_rating","liquidity",
  "price_bucket","room_filter","data_status","confidence","last_checked",
  "map_link","coordinate_map_link","drive_links","nearby","transport","walk",
  "completion","total_units","common_fee","sinking_fund","payment_term","building",
  "investment","price_sqm","rent_sqm","gross_yield","discount_potential",
  "vacancy_risk","best_hold","market_position","decision","future","risks",
  "foreign_notes","lifestyle","demand_drivers","scorecard","recommend",
  "dont_recommend","myanmar","qa","score_location","score_rental","score_resale",
  "score_student","score_working","score_family","score_investor","score_luxury","score_car",
].map(k => [k, ""])) as unknown as FormState

// ── Field definitions ────────────────────────────────────

const LOOKUP_FIELDS: { key: keyof FormState; label: string }[] = [
  { key: "source",        label: "Source Agent" },
  { key: "developer",     label: "Developer" },
  { key: "zone_group",    label: "Zone Group" },
  { key: "zone",          label: "Zone (specific)" },
  { key: "property_type", label: "Property Type" },
]

type FieldDef = { key: keyof FormState; label: string; multiline?: boolean }

const CORE_FIELDS: FieldDef[] = [
  { key: "room_type",  label: "Room Type" },
  { key: "price",      label: "Price" },
  { key: "transaction",label: "Transaction (Sale / Rent)" },
  { key: "status",     label: "Status" },
  { key: "price_bucket",label: "Price Bucket" },
  { key: "room_filter",label: "Room Filter" },
  { key: "yield_rating",label: "Yield Rating (High / Medium / Low)" },
  { key: "liquidity",  label: "Liquidity" },
  { key: "confidence", label: "Confidence" },
  { key: "last_checked",label: "Last Checked" },
  { key: "data_status",label: "Data Status" },
]

const DETAIL_FIELDS: FieldDef[] = [
  { key: "nearby",            label: "Nearby Landmarks",  multiline: true },
  { key: "transport",         label: "Transport",         multiline: true },
  { key: "walk",              label: "Walking Distance",  multiline: true },
  { key: "completion",        label: "Completion" },
  { key: "total_units",       label: "Total Units" },
  { key: "common_fee",        label: "Common Fee" },
  { key: "sinking_fund",      label: "Sinking Fund" },
  { key: "payment_term",      label: "Payment Terms" },
  { key: "building",          label: "Building Notes",   multiline: true },
  { key: "investment",        label: "Investment Summary", multiline: true },
  { key: "price_sqm",         label: "Price / sqm" },
  { key: "rent_sqm",          label: "Rent / sqm" },
  { key: "gross_yield",       label: "Gross Yield" },
  { key: "discount_potential",label: "Discount Potential", multiline: true },
  { key: "vacancy_risk",      label: "Vacancy Risk" },
  { key: "best_hold",         label: "Best Hold Period" },
  { key: "market_position",   label: "Market Position",  multiline: true },
  { key: "decision",          label: "Decision Guide",   multiline: true },
  { key: "future",            label: "Future Catalysts", multiline: true },
  { key: "risks",             label: "Risks & Caveats",  multiline: true },
  { key: "foreign_notes",     label: "Foreign Ownership Notes", multiline: true },
  { key: "lifestyle",         label: "Lifestyle & Amenities", multiline: true },
  { key: "demand_drivers",    label: "Demand Drivers",   multiline: true },
  { key: "scorecard",         label: "Scorecard (raw text)", multiline: true },
  { key: "recommend",         label: "Recommend When",   multiline: true },
  { key: "dont_recommend",    label: "Do Not Recommend", multiline: true },
  { key: "myanmar",           label: "Myanmar Buyer Angle", multiline: true },
  { key: "qa",                label: "Q&A Notes",        multiline: true },
]

// ── Google Maps URL → lat/lon parser ────────────────────
function parseGoogleMapsUrl(input: string): { lat: number; lon: number } | null {
  const ok = (lat: number, lon: number) =>
    lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180 ? { lat, lon } : null

  // Raw coordinates: "13.7563, 100.5018" or "13.7563,100.5018"
  const raw = input.trim().match(/^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/)
  if (raw) return ok(parseFloat(raw[1]), parseFloat(raw[2]))

  // Standard place/navigation URL: /@lat,lon,zoom
  const at = input.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (at) return ok(parseFloat(at[1]), parseFloat(at[2]))

  // Embed src (pb parameter): !3dlat!4dlon
  const pb = input.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)
  if (pb) return ok(parseFloat(pb[1]), parseFloat(pb[2]))

  // Query-string ?q=lat,lon or ?ll=lat,lon
  const q = input.match(/[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (q) return ok(parseFloat(q[1]), parseFloat(q[2]))

  return null
}

// ── Component ─────────────────────────────────────────────

function Input({ value, onChange, multiline = false, placeholder = "" }: {
  value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string
}) {
  const cls = "w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white placeholder:text-white/25 transition-colors"
  return multiline
    ? <textarea value={value} onChange={e => onChange(e.target.value)} rows={3} placeholder={placeholder} className={`${cls} resize-y`} />
    : <input    value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={cls} />
}

function Section({ title }: { title: string }) {
  return (
    <div className="col-span-full pt-6 pb-1 border-t border-white/8">
      <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">{title}</h3>
    </div>
  )
}

export default function PropertyForm({ initialData, mode }: Props) {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({ ...EMPTY, ...toFlat(initialData) })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [profiles, setProfiles] = useState<BuyerProfile[]>([])

  const set = (key: keyof FormState) => (v: string) => setForm(p => ({ ...p, [key]: v }))

  // Google Maps URL input — drives coordinate extraction
  const [mapsUrl, setMapsUrl] = useState(initialData?.coordinate_map_link ?? "")
  const [coordStatus, setCoordStatus] = useState<"idle" | "ok" | "fail">(() =>
    (initialData?.lat != null && initialData?.lon != null) ? "ok" : "idle"
  )

  const handleMapsUrl = (url: string) => {
    setMapsUrl(url)
    setForm(p => ({ ...p, coordinate_map_link: url }))
    if (!url.trim()) { setCoordStatus("idle"); return }
    const coords = parseGoogleMapsUrl(url)
    if (coords) {
      setForm(p => ({ ...p, lat: String(coords.lat), lon: String(coords.lon) }))
      setCoordStatus("ok")
    } else {
      setCoordStatus("fail")
    }
  }

  useEffect(() => {
    const supabase = createClient()
    supabase.from("buyer_profiles").select("*").order("id")
      .then(({ data }) => { if (data) setProfiles(data as BuyerProfile[]) })
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError("")
    const supabase = createClient()

    try {
      // ── 1. Upsert lookup tables ──
      const sourceId       = await upsertLookup(supabase, "sources",         form.source)
      const developerId    = await upsertLookup(supabase, "developers",      form.developer)
      const propertyTypeId = await upsertLookup(supabase, "property_types",  form.property_type)
      const zoneGroupId    = await upsertLookup(supabase, "zone_groups",      form.zone_group)
      const zoneId         = await upsertZone(supabase, form.zone, zoneGroupId)

      // ── 2. Upsert core properties row ──
      const corePayload = {
        project:             form.project,
        source_id:           sourceId,
        developer_id:        developerId,
        zone_id:             zoneId,
        property_type_id:    propertyTypeId,
        room_type:           form.room_type      || null,
        price:               form.price          || null,
        transaction:         form.transaction    || null,
        status:              form.status         || null,
        lat:                 form.lat ? Number(form.lat) : null,
        lon:                 form.lon ? Number(form.lon) : null,
        yield_rating:        form.yield_rating   || null,
        liquidity:           form.liquidity      || null,
        price_bucket:        form.price_bucket   || null,
        room_filter:         form.room_filter    || null,
        data_status:         form.data_status    || null,
        confidence:          form.confidence     || null,
        last_checked:        form.last_checked   || null,
        map_link:            form.map_link       || null,
        coordinate_map_link: form.coordinate_map_link || null,
        drive_links:         form.drive_links    || null,
      }

      let propertyId: number
      if (mode === "create") {
        const { data, error } = await supabase.from("properties").insert(corePayload).select("id").single()
        if (error) throw error
        propertyId = data!.id
      } else {
        const { error } = await supabase.from("properties").update(corePayload).eq("id", initialData!.id)
        if (error) throw error
        propertyId = initialData!.id
      }

      // ── 3. Upsert property_details ──
      const detailsPayload = {
        property_id:        propertyId,
        nearby:             form.nearby            || null,
        transport:          form.transport          || null,
        walk:               form.walk              || null,
        completion:         form.completion        || null,
        total_units:        form.total_units       || null,
        common_fee:         form.common_fee        || null,
        sinking_fund:       form.sinking_fund      || null,
        payment_term:       form.payment_term      || null,
        building:           form.building          || null,
        investment:         form.investment        || null,
        price_sqm:          form.price_sqm         || null,
        rent_sqm:           form.rent_sqm          || null,
        gross_yield:        form.gross_yield       || null,
        discount_potential: form.discount_potential|| null,
        vacancy_risk:       form.vacancy_risk      || null,
        best_hold:          form.best_hold         || null,
        market_position:    form.market_position   || null,
        decision:           form.decision          || null,
        future:             form.future            || null,
        risks:              form.risks             || null,
        foreign_notes:      form.foreign_notes     || null,
        lifestyle:          form.lifestyle         || null,
        demand_drivers:     form.demand_drivers    || null,
        scorecard:          form.scorecard         || null,
        recommend:          form.recommend         || null,
        dont_recommend:     form.dont_recommend    || null,
        myanmar:            form.myanmar           || null,
        qa:                 form.qa                || null,
      }
      const { error: detErr } = await supabase
        .from("property_details")
        .upsert(detailsPayload, { onConflict: "property_id" })
      if (detErr) throw detErr

      // ── 4. Upsert property_scores ──
      const profileBySlug = Object.fromEntries(profiles.map(p => [p.slug, p.id]))
      const scoreRows = SCORE_SLUGS
        .filter(({ key }) => form[key] !== "")
        .map(({ key, slug }) => ({
          property_id: propertyId,
          profile_id:  profileBySlug[slug],
          score:       Number(form[key]),
        }))
        .filter(r => r.profile_id && r.score >= 1 && r.score <= 5)

      if (scoreRows.length > 0) {
        const { error: scoreErr } = await supabase
          .from("property_scores")
          .upsert(scoreRows, { onConflict: "property_id,profile_id" })
        if (scoreErr) throw scoreErr
      }

      router.push("/admin")
      router.refresh()
    } catch (err: any) {
      setError(err.message ?? "Save failed")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => router.push("/admin")} className="p-2 rounded-lg hover:bg-white/8 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white/50" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-white">
              {mode === "create" ? "Add New Property" : `Edit: ${initialData?.project}`}
            </h1>
            <p className="text-white/45 text-sm mt-0.5">
              Normalized across 5 tables — all resolved via the view
            </p>
          </div>
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#D4B55A] disabled:opacity-50 text-[#080C14] px-5 py-2.5 rounded-xl text-sm font-bold transition-colors">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving…" : "Save Property"}
        </button>
      </div>

      {error && <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm">{error}</div>}

      <div className="bg-white/5 border border-white/8 rounded-2xl p-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">

          {/* Project name */}
          <div className="col-span-full">
            <label className="block text-xs font-semibold text-white/60 mb-1.5">Project Name *</label>
            <input required value={form.project} onChange={e => set("project")(e.target.value)}
              className="w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white font-semibold transition-colors" />
          </div>

          {/* Lookup fields */}
          <Section title="Reference Data (lookup tables)" />
          <div className="col-span-full text-xs text-white/30 -mt-2 mb-1">
            Type any value — new entries are created automatically in their lookup table.
          </div>
          {LOOKUP_FIELDS.map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">{label}</label>
              <Input value={form[key]} onChange={set(key)} />
            </div>
          ))}

          {/* Coordinates — extracted from Google Maps link */}
          <Section title="Location" />
          <div className="col-span-full">
            <label className="block text-xs font-semibold text-white/60 mb-1.5">
              Google Maps Link
              <span className="ml-1.5 font-normal text-white/30">
                — paste any Maps URL, embed src, or plain <code className="text-xs bg-white/10 px-1 rounded text-white/50">lat, lon</code>
              </span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30 pointer-events-none" />
              <input
                value={mapsUrl}
                onChange={e => handleMapsUrl(e.target.value)}
                placeholder="https://www.google.com/maps/place/.../@13.7563,100.5018,17z/..."
                className="w-full pl-9 pr-10 py-2.5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white placeholder:text-white/25 transition-colors"
              />
              {coordStatus === "ok"   && <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none" />}
              {coordStatus === "fail" && <AlertCircle  className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-red-400 pointer-events-none" />}
            </div>
            {coordStatus === "ok" && (
              <p className="mt-1.5 text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3" />
                Extracted → Lat: <strong>{form.lat}</strong> · Lon: <strong>{form.lon}</strong>
              </p>
            )}
            {coordStatus === "fail" && mapsUrl && (
              <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" />
                Couldn&apos;t extract coordinates — use the manual fields below or try a different link format
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/35 mb-1.5">Latitude (manual override)</label>
            <input type="number" step="any" value={form.lat} onChange={e => { set("lat")(e.target.value); setCoordStatus(e.target.value ? "ok" : "idle") }}
              placeholder="13.7563" className="w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white/60 transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/35 mb-1.5">Longitude (manual override)</label>
            <input type="number" step="any" value={form.lon} onChange={e => { set("lon")(e.target.value); setCoordStatus(e.target.value ? "ok" : "idle") }}
              placeholder="100.5018" className="w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white/60 transition-colors" />
          </div>

          {/* Core filterable fields */}
          <Section title="Core Details (properties table)" />
          {CORE_FIELDS.map(({ key, label, multiline }) => (
            <div key={key} className={multiline ? "col-span-full" : ""}>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">{label}</label>
              <Input value={form[key]} onChange={set(key)} multiline={multiline} />
            </div>
          ))}

          {/* Advisory content → property_details */}
          <Section title="Advisory Content (property_details table)" />
          {DETAIL_FIELDS.map(({ key, label, multiline }) => (
            <div key={key} className={multiline ? "col-span-full" : ""}>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">{label}</label>
              <Input value={form[key]} onChange={set(key)} multiline={multiline} />
            </div>
          ))}

          {/* Scores → property_scores junction table */}
          <Section title="Fit Scores — 1 to 5 (property_scores junction table)" />
          <div className="col-span-full text-xs text-white/30 -mt-2 mb-1">
            Each score row is a (property_id, profile_id, score) triple. Add new buyer profiles without altering any table.
          </div>
          {SCORE_SLUGS.map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">{label}</label>
              <input type="number" min={1} max={5} value={form[key]} onChange={e => set(key)(e.target.value)}
                placeholder="1–5" className="w-full px-3 py-2 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-[#C9A84C] bg-white/8 text-white transition-colors" />
            </div>
          ))}

          {/* Links */}
          <Section title="Links" />
          <div className="col-span-full">
            <label className="block text-xs font-semibold text-white/60 mb-1.5">Google Maps Link</label>
            <Input value={form.map_link} onChange={set("map_link")} />
          </div>
          <div className="col-span-full">
            <label className="block text-xs font-semibold text-white/60 mb-1.5">Drive / Document Links</label>
            <Input value={form.drive_links} onChange={set("drive_links")} />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#D4B55A] disabled:opacity-50 text-[#080C14] px-6 py-3 rounded-xl text-sm font-bold transition-colors">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving…" : "Save Property"}
        </button>
      </div>
    </form>
  )
}
