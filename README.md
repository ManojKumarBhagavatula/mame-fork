# MAME

Anime & manga discovery, library and progress tracking. TanStack Start + React + Tailwind v4 + shadcn/ui, with Lovable Cloud for auth and persistence.

## What works now
- Home (hero, continue, trending, recently updated, recommendations), search with Anime/Manga tabs and genre/status/format filters, title details, library lists, schedule, community starter, profile/settings, sign in/up (email + Google).
- Library: status per title, episode/chapter progress, "Continue" (+1, auto-complete at final episode), favorites.
- Persistence: signed-in users → `library_entries` table (RLS, per user, syncs across devices). Signed-out → localStorage "demo mode".

## Demo / placeholder data
- `src/lib/catalog.ts` is a seeded demo catalog. Scores, schedules, "trending" and update dates are illustrative.
- Posters are generated gradient art (`Poster.tsx`); no copyrighted covers.
- Community reviews/activity are seed data; new reviews are local-only.

## Integrations still required
1. **Live metadata** — implement `MetadataProvider` in `src/services/metadata.ts` (e.g. AniList GraphQL, Kitsu, MAL API under their terms) and swap `metadata`. Catalog IDs in the library would need mapping to provider IDs.
2. **Licensed streaming / reading** — implement `MediaProvider.sourcesFor` with an authorized partner. Watch/Read pages currently show an honest "no source connected" state. No scraping or embedding.
3. **Community backend** — reviews/activity tables, moderation, profiles.
4. **Account merge** — importing the demo (local) library into a new account.
5. **Android** — web manifest is included; native packaging (Capacitor/TWA), icons set, and store listing are not done. Offline support is not implemented.

## MAME branding, themes & content safety
- **Logo**: original SVG battle-top logo (`src/components/brand/MameLogo.tsx`) with a slow spin and counter-rotating energy ring; animations stop with "Reduce motion" or the OS reduced-motion setting. Favicon: `public/favicon.svg`.
- **Themes** (Settings → Appearance): System / Dark / Light modes plus Cyber Cyan, Plasma Violet, Neon Sakura, Toxic Lime, Ember. Driven by CSS variables on `<html data-mode data-accent data-motion>`; saved locally and restored before first paint. Signed-in users also sync mode/theme/motion/filter to their account.
- **Content filter** (Settings → Content safety): All ages (default), Teen 13+, Mature 17+, Adults only 18+. Enforced on home, search, recommendations, schedule, community picker, title pages and library (hidden entries stay saved).
- **Ratings are SAMPLE data** for demo titles, set conservatively — not official classifications. Content notes are sample tags.
- **PIN lock** is stored as a hash on the device only. It is a convenience content filter, **not age verification**; MAME never asks for ID.

## Still required for ratings & safety
- A metadata provider that supplies real ratings and content descriptors per region (set `ratingSource: "provider"`).
- Server-enforced parental controls (e.g. supervised accounts, filter applied in server queries) if account-level protection is needed.

## Performance & playback (low RAM, smooth playback)
- Routes are code-split; the onboarding dialog loads only on first visit. The home banner is served as WebP (960/1600 px, 49–110 KB instead of the 266 KB JPEG).
- Search shows 24 results at a time ("Show more"), with debounced typing; long grids/lists skip offscreen layout (`content-visibility`).
- Catalog data is cached for 5 minutes with no refetch on window focus, so there's no background polling.
- Settings → Performance & playback: Effects (Auto/Lite/Full — Auto turns on Lite on ≤4 GB RAM, ≤4 cores, or data saver) and Video quality (Auto, Data saver ≤480p, manual cap). Reduced motion still applies.
- `src/lib/playback.ts` holds the quality rule (highest rendition the source offers that fits 80% of bandwidth, the screen, and smooth hardware decoding via MediaCapabilities) plus capability detection. **No video plays in this build**: it needs a licensed HLS/DASH provider (e.g. via hls.js/Shaka) plugged into `MediaProvider`. 4K is never promised.
- Native Android, iOS and TV apps need separate clients (ExoPlayer/AVPlayer/platform DRM); this web app does not produce them.
