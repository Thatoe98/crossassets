-- ============================================================
-- Cross Assets — 3NF Schema
-- Run this entire file in Supabase SQL Editor (fresh project)
-- ============================================================

-- ── Lookup / reference tables ─────────────────────────────

CREATE TABLE IF NOT EXISTS public.sources (
  id   serial PRIMARY KEY,
  name text   NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.zone_groups (
  id   serial PRIMARY KEY,
  name text   NOT NULL UNIQUE
);

-- Zones belong to a zone_group — eliminates the transitive dependency
-- property → zone → zone_group that existed in the flat table.
CREATE TABLE IF NOT EXISTS public.zones (
  id            serial PRIMARY KEY,
  name          text   NOT NULL,
  zone_group_id int    NOT NULL REFERENCES public.zone_groups(id) ON DELETE RESTRICT,
  UNIQUE (name, zone_group_id)
);

CREATE TABLE IF NOT EXISTS public.developers (
  id   serial PRIMARY KEY,
  name text   NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.property_types (
  id   serial PRIMARY KEY,
  name text   NOT NULL UNIQUE
);

-- Buyer profiles: pre-seeded set of scoring dimensions.
-- Adding a new profile (e.g. "digital_nomad") requires only an INSERT here
-- and new rows in property_scores — no ALTER TABLE on properties.
CREATE TABLE IF NOT EXISTS public.buyer_profiles (
  id    serial PRIMARY KEY,
  slug  text   NOT NULL UNIQUE,  -- machine key used in code
  label text   NOT NULL          -- display name
);

-- ── Core properties ───────────────────────────────────────
-- Only filterable / map columns live here.
-- Advisory content → property_details (one-to-one).
-- Buyer scores     → property_scores   (many-to-one junction).
CREATE TABLE IF NOT EXISTS public.properties (
  id               bigserial PRIMARY KEY,
  project          text NOT NULL,

  source_id        int  REFERENCES public.sources(id)        ON DELETE SET NULL,
  developer_id     int  REFERENCES public.developers(id)     ON DELETE SET NULL,
  zone_id          int  REFERENCES public.zones(id)          ON DELETE SET NULL,
  property_type_id int  REFERENCES public.property_types(id) ON DELETE SET NULL,

  room_type    text,
  price        text,
  transaction  text,
  status       text,
  lat          double precision,
  lon          double precision,
  yield_rating text,
  liquidity    text,
  price_bucket text,
  room_filter  text,
  data_status  text,

  map_link            text,
  coordinate_map_link text,
  drive_links         text,

  confidence   text,
  last_checked text,

  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ── Buyer-fit scores (junction table) ─────────────────────
-- Replaces the 9 separate score_* smallint columns.
-- Each row is one (property, profile) score pair.
CREATE TABLE IF NOT EXISTS public.property_scores (
  property_id bigint NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  profile_id  int    NOT NULL REFERENCES public.buyer_profiles(id) ON DELETE CASCADE,
  score       smallint NOT NULL CHECK (score BETWEEN 1 AND 5),
  PRIMARY KEY (property_id, profile_id)
);

-- ── Advisory content (one-to-one with properties) ─────────
-- Separated to keep the main table narrow and fast to scan.
-- All columns are nullable — not every property has every field.
CREATE TABLE IF NOT EXISTS public.property_details (
  property_id bigint PRIMARY KEY REFERENCES public.properties(id) ON DELETE CASCADE,

  -- Location
  nearby    text,
  transport text,
  walk      text,

  -- Building
  completion   text,
  total_units  text,
  common_fee   text,
  sinking_fund text,
  payment_term text,
  building     text,

  -- Investment
  investment         text,
  price_sqm          text,
  rent_sqm           text,
  gross_yield        text,
  discount_potential text,
  vacancy_risk       text,
  best_hold          text,
  market_position    text,

  -- Advisory
  decision       text,
  future         text,
  risks          text,
  foreign_notes  text,
  lifestyle      text,
  demand_drivers text,
  scorecard      text,
  recommend      text,
  dont_recommend text,
  myanmar        text,
  qa             text,
  sources_text   text
);

-- ── Flat read view ────────────────────────────────────────
-- Clients query this — no JOINs needed on the frontend.
-- Scores are aggregated into a JSONB object: { "family": 5, "luxury": 4, … }
CREATE OR REPLACE VIEW public.properties_flat AS
SELECT
  p.id,
  p.project,

  -- Resolved lookup names
  s.name  AS source,
  d.name  AS developer,
  z.name  AS zone,
  zg.name AS zone_group,
  pt.name AS property_type,

  -- FK IDs (needed by admin edit forms)
  p.source_id,
  p.developer_id,
  p.zone_id,
  p.property_type_id,

  -- Filterable core
  p.room_type,
  p.price,
  p.transaction,
  p.status,
  p.lat,
  p.lon,
  p.yield_rating,
  p.liquidity,
  p.price_bucket,
  p.room_filter,
  p.data_status,
  p.map_link,
  p.coordinate_map_link,
  p.drive_links,
  p.confidence,
  p.last_checked,

  -- Scores as JSONB (subquery avoids GROUP BY on all other columns)
  COALESCE(
    (
      SELECT jsonb_object_agg(bp.slug, ps.score ORDER BY bp.slug)
      FROM   public.property_scores ps
      JOIN   public.buyer_profiles  bp ON ps.profile_id = bp.id
      WHERE  ps.property_id = p.id
    ),
    '{}'::jsonb
  ) AS scores,

  -- Details (all advisory columns, flattened)
  pd.nearby,
  pd.transport,
  pd.walk,
  pd.completion,
  pd.total_units,
  pd.common_fee,
  pd.sinking_fund,
  pd.payment_term,
  pd.building,
  pd.investment,
  pd.price_sqm,
  pd.rent_sqm,
  pd.gross_yield,
  pd.discount_potential,
  pd.vacancy_risk,
  pd.best_hold,
  pd.market_position,
  pd.decision,
  pd.future,
  pd.risks,
  pd.foreign_notes,
  pd.lifestyle,
  pd.demand_drivers,
  pd.scorecard,
  pd.recommend,
  pd.dont_recommend,
  pd.myanmar,
  pd.qa,

  p.created_at,
  p.updated_at

FROM  public.properties      p
LEFT JOIN public.sources       s  ON p.source_id       = s.id
LEFT JOIN public.developers    d  ON p.developer_id    = d.id
LEFT JOIN public.zones         z  ON p.zone_id         = z.id
LEFT JOIN public.zone_groups   zg ON z.zone_group_id   = zg.id
LEFT JOIN public.property_types pt ON p.property_type_id = pt.id
LEFT JOIN public.property_details pd ON pd.property_id  = p.id;

-- Grant view to API roles
GRANT SELECT ON public.properties_flat TO anon, authenticated;

-- ── Seed buyer profiles (static reference data) ───────────
INSERT INTO public.buyer_profiles (slug, label) VALUES
  ('location', 'Location'),
  ('rental',   'Rental'),
  ('resale',   'Resale'),
  ('student',  'Student'),
  ('working',  'Working Professional'),
  ('family',   'Family'),
  ('investor', 'Investor'),
  ('luxury',   'Luxury'),
  ('car',      'Car Owner')
ON CONFLICT (slug) DO NOTHING;

-- ── Row Level Security ────────────────────────────────────
ALTER TABLE public.properties      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_scores  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sources          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zone_groups      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developers       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_types   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_profiles   ENABLE ROW LEVEL SECURITY;

-- Public read on all tables
CREATE POLICY "Public read" ON public.properties      FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.property_details FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.property_scores  FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.sources          FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.zone_groups      FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.zones            FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.developers       FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.property_types   FOR SELECT USING (true);
CREATE POLICY "Public read" ON public.buyer_profiles   FOR SELECT USING (true);

-- Authenticated users can write (admin)
CREATE POLICY "Auth write" ON public.properties      FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.property_details FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.property_scores  FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.sources          FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.zone_groups      FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.zones            FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.developers       FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.property_types   FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write" ON public.buyer_profiles   FOR ALL USING (auth.role() = 'authenticated');

-- ── Indexes ───────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_properties_source_id       ON public.properties(source_id);
CREATE INDEX IF NOT EXISTS idx_properties_developer_id    ON public.properties(developer_id);
CREATE INDEX IF NOT EXISTS idx_properties_zone_id         ON public.properties(zone_id);
CREATE INDEX IF NOT EXISTS idx_properties_property_type_id ON public.properties(property_type_id);
CREATE INDEX IF NOT EXISTS idx_properties_yield_rating    ON public.properties(yield_rating);
CREATE INDEX IF NOT EXISTS idx_properties_lat_lon         ON public.properties(lat, lon);
CREATE INDEX IF NOT EXISTS idx_property_scores_property   ON public.property_scores(property_id);
CREATE INDEX IF NOT EXISTS idx_zones_zone_group           ON public.zones(zone_group_id);

-- ── Auto-update updated_at ────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS properties_updated_at ON public.properties;
CREATE TRIGGER properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
