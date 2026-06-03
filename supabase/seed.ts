/**
 * Seed 93 properties into the normalized 3NF schema.
 *
 * Run:
 *   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=eyJ... \
 *   npx tsx supabase/seed.ts
 *
 * Uses service-role key so RLS is bypassed for bulk insert.
 */
import { createClient, SupabaseClient } from "@supabase/supabase-js"
import rawData from "../properties_data.json" assert { type: "json" }

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
const data = rawData as any[]

// ── Helpers ────────────────────────────────────────────────

/** Upsert a single name into a lookup table, return its id. */
async function upsertLookup(
  client: SupabaseClient,
  table: string,
  name: string | null | undefined
): Promise<number | null> {
  if (!name || name.trim() === "" || name === "Need check") return null
  const { data, error } = await client
    .from(table)
    .upsert({ name: name.trim() }, { onConflict: "name" })
    .select("id")
    .single()
  if (error) throw new Error(`upsert ${table} "${name}": ${error.message}`)
  return data.id
}

/** Upsert a zone, ensuring its zone_group exists first. */
async function upsertZone(
  client: SupabaseClient,
  zoneName: string | null | undefined,
  zoneGroupId: number | null
): Promise<number | null> {
  if (!zoneName || zoneName.trim() === "" || zoneName === "Need check") return null
  const payload: Record<string, unknown> = { name: zoneName.trim() }
  if (zoneGroupId) payload.zone_group_id = zoneGroupId

  // zones has UNIQUE(name, zone_group_id) — match on both
  const { data, error } = await client
    .from("zones")
    .upsert(payload, { onConflict: "name,zone_group_id" })
    .select("id")
    .single()
  if (error) throw new Error(`upsert zone "${zoneName}": ${error.message}`)
  return data.id
}

/** Parse scorecard string "Location 3/5 | Rental 1/5 | …" into slug → score map. */
function parseScorecardString(scorecard: string): Record<string, number> {
  const map: Record<string, string> = {
    "Location": "location",
    "Rental":   "rental",
    "Resale":   "resale",
    "Student":  "student",
    "Working":  "working",
    "Family":   "family",
    "Luxury":   "luxury",
    "Car Owner":"car",
    "Investor": "investor",
  }
  const result: Record<string, number> = {}
  for (const part of scorecard.split("|")) {
    const trimmed = part.trim()
    for (const [label, slug] of Object.entries(map)) {
      if (trimmed.startsWith(label)) {
        const m = trimmed.match(/(\d)\/5/)
        if (m) result[slug] = parseInt(m[1])
      }
    }
  }
  return result
}

/** Build score map from the raw property object (prefers explicit fields). */
function buildScores(p: any): Record<string, number> {
  const slugMap: Record<string, string> = {
    location: "location",
    rental:   "rental",
    resale:   "resale",
    student:  "student",
    working:  "working",
    family:   "family",
    investor: "investor",
    luxury:   "luxury",
    car:      "car",
  }
  const scores: Record<string, number> = {}

  // Use explicit score fields if present
  for (const [field, slug] of Object.entries(slugMap)) {
    const v = p[field]
    if (typeof v === "number" && v >= 1 && v <= 5) scores[slug] = v
  }

  // Fall back to parsing scorecard string for any missing slugs
  if (p.scorecard && Object.keys(scores).length < 9) {
    const parsed = parseScorecardString(String(p.scorecard))
    for (const [slug, val] of Object.entries(parsed)) {
      if (!(slug in scores)) scores[slug] = val
    }
  }

  return scores
}

// ── Main ──────────────────────────────────────────────────

async function seed() {
  console.log(`Seeding ${data.length} properties into 3NF schema…\n`)

  // Load buyer_profiles (pre-seeded by schema.sql)
  const { data: profiles, error: profErr } = await supabase
    .from("buyer_profiles")
    .select("id, slug")
  if (profErr) throw new Error(`Failed to load buyer_profiles: ${profErr.message}`)
  const profileBySlug = Object.fromEntries(profiles!.map(p => [p.slug, p.id]))
  console.log("Loaded buyer profiles:", Object.keys(profileBySlug).join(", "))

  let ok = 0, failed = 0

  for (const p of data) {
    try {
      // ── 1. Upsert lookup values ──
      const sourceId       = await upsertLookup(supabase, "sources",         p.source)
      const developerName  = p.developer === "Need check" ? null : p.developer
      const developerId    = await upsertLookup(supabase, "developers",      developerName)
      const propertyTypeId = await upsertLookup(supabase, "property_types",  p.propertyType)
      const zoneGroupId    = await upsertLookup(supabase, "zone_groups",      p.zoneGroup)
      const zoneId         = await upsertZone(supabase,   p.zone,             zoneGroupId)

      // ── 2. Insert core property row ──
      const { data: inserted, error: propErr } = await supabase
        .from("properties")
        .insert({
          project:             p.project,
          source_id:           sourceId,
          developer_id:        developerId,
          zone_id:             zoneId,
          property_type_id:    propertyTypeId,
          room_type:           p.roomType           || null,
          price:               p.price              || null,
          transaction:         p.transaction        || null,
          status:              p.status             || null,
          lat:                 p.lat,
          lon:                 p.lon,
          yield_rating:        p.yieldRating        || null,
          liquidity:           p.liquidity          || null,
          price_bucket:        p.priceBucket        || null,
          room_filter:         p.roomFilter         || null,
          data_status:         p.dataStatus         || null,
          map_link:            p.mapLink            || null,
          coordinate_map_link: p.coordinateMapLink  || null,
          drive_links:         p.driveLinks === "Need check" ? null : (p.driveLinks || null),
          confidence:          p.confidence         || null,
          last_checked:        p.lastChecked        || null,
        })
        .select("id")
        .single()
      if (propErr) throw new Error(`properties insert: ${propErr.message}`)
      const propertyId = inserted!.id

      // ── 3. Insert property_details ──
      const clean = (v: any) => {
        if (!v || v === "Need check" || v === "Need Check") return null
        if (typeof v === "object") return JSON.stringify(v)
        return String(v).trim() || null
      }

      const { error: detErr } = await supabase
        .from("property_details")
        .insert({
          property_id:        propertyId,
          nearby:             clean(p.nearby),
          transport:          clean(p.transport),
          walk:               clean(p.walk),
          completion:         clean(p.completion),
          total_units:        clean(p.totalUnits),
          common_fee:         clean(p.commonFee),
          sinking_fund:       clean(p.sinkingFund),
          payment_term:       clean(p.paymentTerm),
          building:           clean(p.building),
          investment:         clean(p.investment),
          price_sqm:          clean(p.priceSqm),
          rent_sqm:           clean(p.rentSqm),
          gross_yield:        clean(p.grossYield),
          discount_potential: clean(p.discountPotential),
          vacancy_risk:       clean(p.vacancyRisk),
          best_hold:          clean(p.bestHold),
          market_position:    clean(p.marketPosition),
          decision:           clean(p.decision),
          future:             clean(p.future),
          risks:              clean(p.risks),
          foreign_notes:      clean(p.foreign),
          lifestyle:          clean(p.lifestyle),
          demand_drivers:     clean(p.demandDrivers),
          scorecard:          clean(p.scorecard),
          recommend:          clean(p.recommend),
          dont_recommend:     clean(p.dontRecommend),
          myanmar:            clean(p.myanmar),
          qa:                 clean(p.qa),
          sources_text:       clean(p.sources),
        })
      if (detErr) throw new Error(`property_details insert: ${detErr.message}`)

      // ── 4. Insert property_scores ──
      const scores = buildScores(p)
      const scoreRows = Object.entries(scores)
        .filter(([slug]) => slug in profileBySlug)
        .map(([slug, score]) => ({
          property_id: propertyId,
          profile_id:  profileBySlug[slug],
          score,
        }))

      if (scoreRows.length > 0) {
        const { error: scoreErr } = await supabase
          .from("property_scores")
          .insert(scoreRows)
        if (scoreErr) throw new Error(`property_scores insert: ${scoreErr.message}`)
      }

      ok++
      process.stdout.write(`\r[${ok}/${data.length}] ${p.project.substring(0, 40)}`)
    } catch (err: any) {
      failed++
      console.error(`\n✗ Property "${p.project}": ${err.message}`)
    }
  }

  console.log(`\n\nDone! ✓ ${ok} seeded  ✗ ${failed} failed`)
}

seed().catch(err => { console.error(err); process.exit(1) })
