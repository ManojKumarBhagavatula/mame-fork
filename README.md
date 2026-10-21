# NEONVERSE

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
