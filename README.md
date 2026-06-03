# Cross Assets — Bangkok Property Intelligence Platform

A full-stack real estate intelligence platform built for **Cross Assets**, an independent property agency based in Bangkok. The platform lets agents and buyers explore, filter, and analyse 93+ curated Bangkok properties on a live map — with full investment scoring, risk notes, and buyer-profile matching.

---

## Features

- **Interactive Property Map** — 93+ pins across Bangkok, clustered and colour-coded by yield rating. Click any pin to open a full advisory panel with scores, risks, price data, and a decision guide.
- **Smart Filter Sidebar** — Filter by zone, source agent, property type, yield rating, buyer profile, and minimum fit score. Results update on the map in real time.
- **Shortlist** — Add properties to a session shortlist for side-by-side comparison.
- **Admin Panel** — Authenticated CRUD interface for managing all properties. Paste a Google Maps link to auto-extract coordinates; no manual lat/lon entry.
- **3NF Normalised Database** — Nine Supabase tables with a `properties_flat` view that flattens everything for the frontend. Zero schema migration needed when adding new buyer profiles.
- **Landing Page** — Agency-facing landing page with animated sections, stats, service cards, and zone coverage — built with Framer Motion.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Map | Leaflet + leaflet.markercluster |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| ORM/Client | @supabase/ssr |
| Deployment | Vercel |

---

## Database Architecture

The database is normalised to **Third Normal Form (3NF)** across nine tables:

```
sources            — data source agents
zone_groups        — macro Bangkok areas (Sukhumvit, CBD, Bang Na…)
zones              — specific sub-zones, FK → zone_groups
developers         — property developers
property_types     — condo, house, villa…
buyer_profiles     — location · rental · resale · student · working · family · investor · luxury · car
properties         — core listing (lat, lon, price, yield_rating…)
property_details   — advisory content (investment thesis, risks, decision guide…)
property_scores    — junction table: (property_id, profile_id, score 1–5)
```

A `properties_flat` VIEW joins all nine tables and aggregates scores into a JSONB column, so the frontend makes a single query with no client-side joins.

Row-Level Security is enabled on every table: public read, authenticated write.

---

## Project Structure

```
app/
  page.tsx              # Landing page
  map/page.tsx          # Interactive map page
  admin/
    page.tsx            # Property list dashboard
    layout.tsx          # Admin sidebar layout
    login/page.tsx      # Supabase auth login
    properties/
      new/page.tsx      # Create property
      [id]/page.tsx     # Edit property

components/
  PropertyMap.tsx        # Leaflet map (SSR-safe static imports)
  FilterSidebar.tsx      # Filter + shortlist panel
  PropertyDetailPanel.tsx # Slide-in property detail drawer
  PropertyForm.tsx        # Unified create/edit form

lib/
  types.ts              # TypeScript interfaces for all DB types
  supabase/             # Server + client Supabase helpers

supabase/
  schema.sql            # Full 3NF schema with RLS + indexes + VIEW
  seed.ts               # One-time seeder script (93 properties)
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project with the schema applied

### 1. Clone and install

```bash
git clone https://github.com/Thatoe98/crossassets.git
cd crossassets
npm install
```

### 2. Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Apply the database schema

Run `supabase/schema.sql` in your Supabase SQL editor. This creates all nine tables, the `properties_flat` view, indexes, and RLS policies.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

The app is configured for zero-config deployment on **Vercel**. Add the three environment variables in your Vercel project settings and deploy from this repo.

For Supabase auth to work in production, add your Vercel domain to the **Allowed Redirect URLs** list in the Supabase Auth settings.

---

## Design System

The UI uses a consistent dark navy + gold palette:

| Token | Value | Usage |
|---|---|---|
| Background | `#080C14` | All page backgrounds |
| Surface | `rgba(255,255,255,0.05)` | Cards, panels |
| Border | `rgba(255,255,255,0.08)` | All borders |
| Gold accent | `#C9A84C` | CTAs, icons, active states |
| Text primary | `#ffffff` | Headings |
| Text secondary | `rgba(255,255,255,0.55)` | Body copy |

Map tiles: **CartoDB Voyager** (light, legible, no dark-mode inversion).

---

## License

MIT — built as a portfolio project demonstrating full-stack Next.js + Supabase development.
