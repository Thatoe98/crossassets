# Cross Assets Web — Setup Guide

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com), create a new project
2. Run `supabase/schema.sql` in the Supabase SQL editor (Database → SQL editor)
3. Copy your Project URL and Anon Key from Settings → API

## 2. Configure Environment

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...  # Settings → API → service_role key
```

## 3. Seed the 93 Properties

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key \
npx tsx supabase/seed.ts
```

## 4. Create Admin User

In Supabase dashboard → Authentication → Users → Invite User (or Add User).

## 5. Run Locally

```bash
npm run dev
```

- Landing: http://localhost:3000
- Map: http://localhost:3000/map
- Admin: http://localhost:3000/admin

## 6. Deploy to Vercel

```bash
npx vercel
```

Add the same env vars in Vercel → Settings → Environment Variables.

## Architecture

| Route | Description |
|-------|-------------|
| `/` | Landing page with animations |
| `/map` | Interactive Leaflet map with filters & detail panel |
| `/admin` | Protected CRUD dashboard (requires login) |
| `/admin/login` | Supabase email/password auth |
| `/admin/properties/new` | Add new property |
| `/admin/properties/[id]` | Edit existing property |
