import { createFileRoute, Link } from "@tanstack/react-router";
import { Info, Play } from "lucide-react";
import hero from "@/assets/hero.jpg";
import hero1600 from "@/assets/hero-1600.webp";
import hero960 from "@/assets/hero-960.webp";
import { CATALOG } from "@/lib/catalog";
import { useLibrary } from "@/lib/library-store";
import { Rail } from "@/components/neon/TitleCard";
import { ProgressControl } from "@/components/neon/ProgressControl";
import { Poster } from "@/components/neon/Poster";
import { Button } from "@/components/ui/button";
import { DemoTag } from "@/components/neon/AppShell";
import { usePrefs } from "@/lib/preferences";
import { RatingBadge } from "@/components/neon/RatingBadge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MAME — Discover & Track Anime and Manga" },
      { name: "description", content: "Trending anime and manga, continue where you left off, and personal recommendations." },
      { property: "og:title", content: "MAME — Discover & Track Anime and Manga" },
      { property: "og:description", content: "Trending anime and manga, continue where you left off, and personal recommendations." },
    ],
  }),
  component: Home,
});

function Home() {
  const lib = useLibrary();
  const { visible, prefs } = usePrefs();
  const pool = visible(CATALOG);
  const featured = pool.find((t) => t.status === "Airing") ?? [...pool].sort((a, b) => b.demoScore - a.demoScore)[0]!;
  const hiddenCount = CATALOG.length - pool.length;
  const inProgress = Object.values(lib.entries)
    .filter((e) => e.status === "watching" || e.status === "reading")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((e) => CATALOG.find((t) => t.id === e.titleId)!)
    .filter((t) => t && pool.includes(t));
  const favGenres = new Set(
    Object.values(lib.entries).flatMap((e) => CATALOG.find((t) => t.id === e.titleId)?.genres ?? []),
  );
  const recs = CATALOG.filter((t) => !lib.entries[t.id] && t.genres.some((g) => favGenres.has(g)))
    .sort((a, b) => b.demoScore - a.demoScore)
    .slice(0, 10);
  const recent = CATALOG.filter((t) => t.updatedDaysAgo !== undefined).sort((a, b) => a.updatedDaysAgo! - b.updatedDaysAgo!);

  return (
    <div className="space-y-10">
      <section className="relative -mx-4 -mt-6 overflow-hidden md:mx-0 md:mt-0 md:rounded-2xl md:border">
        <picture>
          <source type="image/webp" srcSet={`${hero960} 960w, ${hero1600} 1600w`} sizes="(min-width: 768px) calc(100vw - 15rem), 100vw" />
          <img src={hero} alt="" width={1920} height={896} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        <div className="relative max-w-xl space-y-4 px-6 py-16 md:px-10 md:py-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-2"><span className="label-mono text-primary">Featured</span><RatingBadge title={featured} /><DemoTag /></div>
          <h1 className="text-3xl md:text-5xl font-black leading-[1.05]">{featured.title}</h1>
          <p className="text-sm md:text-base text-muted-foreground">{featured.synopsis}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="neon" onClick={() => lib.continueTitle(featured)}><Play /> Continue · {featured.kind === "anime" ? "Ep" : "Ch"} {(lib.get(featured.id)?.progress ?? 0) + 1}</Button>
            <Button variant="glass" asChild><Link to="/title/$id" params={{ id: featured.id }}><Info /> Details</Link></Button>
          </div>
        </div>
      </section>

      {hiddenCount > 0 && (
        <p className="rounded-xl border bg-surface px-4 py-3 text-sm text-muted-foreground">
          {hiddenCount} titles are hidden by your content filter ({prefs.contentLevel === "all" ? "All ages" : prefs.contentLevel}).{" "}
          <Link to="/settings" hash="safety" className="text-primary underline">Change in settings</Link>
        </p>
      )}

      <section aria-label="Continue watching and reading" className="space-y-3">
        <div>
          <p className="label-mono text-magenta">Pick up where you left off</p>
          <h2 className="text-lg md:text-xl font-bold">Continue watching & reading</h2>
        </div>
        {inProgress.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
            Nothing in progress. <Link to="/search" className="text-primary underline">Find something</Link> and set it to Watching or Reading.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {inProgress.slice(0, 6).map((t) => (
              <div key={t.id} className="flex gap-4 rounded-xl border bg-card/70 p-3 backdrop-blur">
                <Link to="/title/$id" params={{ id: t.id }} className="w-20 shrink-0"><Poster title={t} size="sm" className="aspect-[2/3]" /></Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <Link to="/title/$id" params={{ id: t.id }} className="block truncate font-semibold hover:text-primary">{t.title}</Link>
                  <ProgressControl title={t} compact />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Rail kicker="Hot this week · demo ranking" heading="Trending anime" items={CATALOG.filter((t) => t.kind === "anime" && t.trending)} />
      <Rail kicker="Hot this week · demo ranking" heading="Trending manga" items={CATALOG.filter((t) => t.kind === "manga" && t.trending)} />
      <Rail kicker="Fresh drops" heading="Recently updated" items={recent} />
      <Rail kicker="Based on your library genres" heading="Recommended for you" items={recs} empty="Add a few titles to your library to get recommendations." />
    </div>
  );
}
