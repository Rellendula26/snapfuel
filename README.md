# SnapFuel

SnapFuel makes calorie tracking dramatically easier: snap a food photo (or enter manually), get a fast calorie/macronutrient estimate, correct it yourself, and compare intake against Garmin calories burned.

**We do not claim perfect accuracy.** SnapFuel is built for:

- Fast calorie estimation
- Manual confirmation for better accuracy
- Low-friction food logging
- Garmin-aware net calorie tracking
- Transparent confidence scoring (low / medium / high)

## Stack

| Layer | Technology |
|-------|------------|
| App | Next.js 16, TypeScript, Tailwind CSS |
| Auth & DB | Supabase (Auth, Postgres, Storage) |
| AI | OpenAI vision (`gpt-4o-mini` by default) |
| Garmin | Manual MVP via `GarminService` (API-ready) |
| Deploy | Vercel |

## Project structure

```
src/
  app/                 # Pages & API routes
  components/        # UI (upload, review, manual form, dashboard)
  lib/
    ai/                # analyzeMealImage.ts
    garmin/            # GarminService.ts
    supabase/          # client, server, admin, middleware
  types/               # Shared TypeScript types
supabase/
  schema.sql           # Fresh database setup
  migration_v2.sql     # Upgrade from v1 schema
  storage.sql          # Storage bucket policies
```

## Setup (local)

### 1. Clone and install

```bash
cd snapfuel
npm install
cp .env.example .env.local
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor** → run `supabase/schema.sql` (new) or `supabase/migration_v2.sql` (existing DB).
3. **Storage** → create a **public** bucket `meal-images`.
4. Run `supabase/storage.sql` for RLS policies.
5. **Authentication** → enable Email provider.

### 3. Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public anon key (client + RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes* | Service role (server admin tasks; set in Vercel) |
| `OPENAI_API_KEY` | Yes | OpenAI API key for meal vision |
| `OPENAI_VISION_MODEL` | No | Default: `gpt-4o-mini` |

\* Required for production deploy; reserved for future admin/cron use. User routes use the anon client with RLS.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database schema

### `meals`

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | |
| `user_id` | uuid | FK → `auth.users` |
| `image_url` | text | Nullable (manual logs) |
| `meal_name` | text | |
| `log_method` | text | `photo_ai` \| `manual` |
| `ai_estimated_calories` | int | Nullable; set for photo AI |
| `confirmed_calories` | int | User-confirmed (dashboard totals) |
| `protein_g` | numeric | |
| `carbs_g` | numeric | |
| `fat_g` | numeric | |
| `confidence` | text | `low` \| `medium` \| `high` (photo AI) |
| `notes` | text | |
| `created_at` | timestamptz | |

### `meal_items`

Line items for photo AI meals (optional for simple manual entries).

### `garmin_daily_summary`

Daily burn: `active_calories`, `resting_calories`, `total_calories_burned`, `steps`.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing — product promise & feature cards |
| `/login` | Supabase email auth |
| `/dashboard` | Net calories, macros, meal history |
| `/log` | **Photo log** or **Manual log** |
| `/garmin` | Manual Garmin daily entry |

## API routes

- `POST /api/analyze-meal` — Vision JSON estimate
- `POST /api/meals` — Save meal (`log_method`, `ai_estimated_calories`, `confirmed_calories`)
- `GET /api/dashboard/today` — Today’s summary (uses `confirmed_calories`)
- `POST /api/garmin/manual` — Manual Garmin sync

## Deploy to Vercel

1. Push the repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) → Import repository.
3. Framework preset: **Next.js** (auto-detected).
4. Add environment variables (Production + Preview):

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
   - `OPENAI_VISION_MODEL` (optional)

5. Deploy.

### Post-deploy checklist

- Supabase **Authentication** → URL configuration: add your Vercel domain to redirect URLs.
- Confirm storage bucket `meal-images` and policies are active.
- Test sign-up, photo log, manual log, and Garmin entry on a phone.

### CLI deploy (optional)

```bash
npm i -g vercel
vercel link
vercel env pull .env.local
vercel --prod
```

## Limitations (MVP)

- **AI calories are estimates**, not lab measurements. Confidence scores indicate uncertainty.
- **Garmin** uses manual daily entry; no OAuth or Connect API yet.
- **No barcode search**, restaurant database, or meal templates.
- **Timezone**: “today” uses the server UTC date; edge cases near midnight may differ by locale.
- **Service role key** is configured but not required for normal user flows (RLS + anon client).

## Future: Garmin API integration

`lib/garmin/GarminService.ts` exposes:

- `getDailySummary(userId, date)`
- `saveManualDailySummary(userId, data)`

To integrate Garmin Connect:

1. Implement OAuth 2.0 (or a server-side `garminconnect` wrapper).
2. Add `syncFromGarmin(userId, date)` that fetches wellness/calorie APIs.
3. Keep `saveManualDailySummary` as fallback.
4. Store OAuth tokens in a new `garmin_connections` table (encrypted).

## License

Private / MVP — adjust as needed.
