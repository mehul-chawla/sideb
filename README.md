# Sideb — Spotify Listening Personality

Connect your Spotify account, get an archetype ("The Cartographer", "The Time Traveler"…), a five-trait readout, your genre DNA, era, and listening clock — then share it with a permanent public link and a generated Open Graph card.

**Stack:** Next.js 14 (App Router, TypeScript) · NextAuth (Spotify OAuth) · Prisma + PostgreSQL · Tailwind CSS

---

## How it works

1. **OAuth** — NextAuth's Spotify provider runs the Authorization Code flow with the scopes `user-top-read`, `user-read-recently-played`, `user-read-email`. Access tokens live in an encrypted JWT session and are auto-refreshed when they expire (`src/lib/auth.ts`).
2. **Data pull** — `POST /api/analyze` fetches your top artists (4-week and all-time), top tracks (6-month), and recently-played history in parallel (`src/lib/spotify.ts`).
3. **Personality engine** — `src/lib/personality.ts` scores five traits (mainstream, adventurousness, nostalgia, loyalty, intensity) from genres, popularity, release years, and artist overlap, then picks the best-fitting of 8 archetypes. No deprecated audio-features endpoints are used, so it works on any new Spotify app.
4. **Persistence** — The full report is saved as JSON in Postgres via Prisma, giving every result a permanent id.
5. **Sharing** — `/share/[id]` is a public page that reads straight from Postgres, and `/api/og/[id]` renders a 1200×630 social card so links unfurl nicely.

---

## Setup

### 1. Create a Spotify app

1. Go to https://developer.spotify.com/dashboard and create an app.
2. Add this Redirect URI (exactly):
   ```
   http://localhost:3000/api/auth/callback/spotify
   ```
3. Copy the **Client ID** and **Client Secret**.
4. While your app is in *Development Mode*, add your Spotify account's email under **User Management** — only listed users can log in until you request extension.

### 2. Set up PostgreSQL

Any Postgres works. Two easy options:

**Local (Docker):**
```bash
docker run --name sideb-pg -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=spotify_personality -p 5432:5432 -d postgres:16
```

**Hosted:** create a free database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy the connection string.

### 3. Configure environment

```bash
cp .env.example .env
```

Fill in `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `DATABASE_URL`, and set `NEXTAUTH_SECRET` to the output of:

```bash
openssl rand -base64 32
```

### 4. Install, migrate, run

```bash
npm install
npx prisma db push      # creates the User + Analysis tables
npm run dev
```

Open http://localhost:3000, connect Spotify, and you'll land on your card at `/results`. Hit **Share this card** to get your public `/share/<id>` link.

---

## Deploying (Vercel)

1. Push the repo to GitHub and import it in Vercel.
2. Add all env vars from `.env` in the Vercel project settings, but set:
   - `NEXTAUTH_URL=https://your-app.vercel.app`
   - `NEXT_PUBLIC_APP_URL=https://your-app.vercel.app`
3. Add the production redirect URI in the Spotify dashboard:
   ```
   https://your-app.vercel.app/api/auth/callback/spotify
   ```
4. Use a hosted Postgres (Neon/Supabase/Vercel Postgres) for `DATABASE_URL`.
5. The build script already runs `prisma generate`; run `npx prisma db push` once against the production database.

---

## Project map

```
prisma/schema.prisma                 User + Analysis models
src/lib/auth.ts                      NextAuth + Spotify OAuth + token refresh
src/lib/spotify.ts                   Typed Spotify Web API client (with 429 retry)
src/lib/personality.ts               Trait scoring + 8 archetypes + report builder
src/lib/prisma.ts                    Prisma client singleton
src/app/page.tsx                     Landing page (spinning record hero)
src/app/results/page.tsx             Runs the analysis, shows your card
src/app/share/[id]/page.tsx          Public shareable result page
src/app/api/analyze/route.ts         Pull data → build report → save to Postgres
src/app/api/auth/[...nextauth]/      OAuth route handler
src/app/api/og/[id]/route.tsx        Dynamic Open Graph image for shared links
src/components/PersonalityCard.tsx   The card UI
```

## Ideas to extend

- Compare two share links ("music compatibility")
- History view: track how your archetype shifts month to month (the data model already supports multiple analyses per user)
- Download-as-image button using `html-to-image`
