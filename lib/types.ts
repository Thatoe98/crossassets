// Lookup table types (used in admin dropdowns)
export interface Source       { id: number; name: string }
export interface ZoneGroup    { id: number; name: string }
export interface Zone         { id: number; name: string; zone_group_id: number }
export interface Developer    { id: number; name: string }
export interface PropertyType { id: number; name: string }
export interface BuyerProfile { id: number; slug: string; label: string }

// Scores from the property_scores junction table, aggregated to JSONB by the view.
// Keys match buyer_profiles.slug. Add new profiles without schema changes.
export type PropertyScores = Partial<Record<
  'location' | 'rental' | 'resale' | 'student' | 'working' |
  'family' | 'investor' | 'luxury' | 'car',
  number
>>

// What the properties_flat VIEW returns — flat, no JOINs needed on the client.
// The DB is fully normalized (9 tables); the view surfaces it as one clean row.
export interface Property {
  // Core
  id: number
  project: string

  // Resolved lookup names (from JOINed tables)
  source: string
  developer: string
  zone: string
  zone_group: string
  property_type: string

  // FK IDs (needed by admin edit forms)
  source_id: number | null
  developer_id: number | null
  zone_id: number | null
  property_type_id: number | null

  // Filterable columns
  room_type: string | null
  price: string | null
  transaction: string | null
  status: string | null
  lat: number
  lon: number
  yield_rating: string | null
  liquidity: string | null
  price_bucket: string | null
  room_filter: string | null
  data_status: string | null
  map_link: string | null
  coordinate_map_link: string | null
  drive_links: string | null
  confidence: string | null
  last_checked: string | null

  // Scores JSONB (aggregated from property_scores junction table)
  scores: PropertyScores

  // Advisory content (from property_details — flat in the view)
  nearby: string | null
  transport: string | null
  walk: string | null
  completion: string | null
  total_units: string | null
  common_fee: string | null
  sinking_fund: string | null
  payment_term: string | null
  building: string | null
  investment: string | null
  price_sqm: string | null
  rent_sqm: string | null
  gross_yield: string | null
  discount_potential: string | null
  vacancy_risk: string | null
  best_hold: string | null
  market_position: string | null
  decision: string | null
  future: string | null
  risks: string | null
  foreign_notes: string | null
  lifestyle: string | null
  demand_drivers: string | null
  scorecard: string | null
  recommend: string | null
  dont_recommend: string | null
  myanmar: string | null
  qa: string | null

  created_at: string
  updated_at: string
}

export interface FilterState {
  search: string
  source: string
  zoneGroup: string
  propertyType: string
  developer: string
  priceBucket: string
  yieldRating: string
  buyerFit: string
  minScore: number
}

export const BUYER_PROFILE_SLUGS = [
  'location', 'rental', 'resale', 'student',
  'working', 'family', 'investor', 'luxury', 'car',
] as const

export type BuyerProfileSlug = typeof BUYER_PROFILE_SLUGS[number]
