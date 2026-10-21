import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BookOpen, Heart, Play, Star, Trash2 } from "lucide-react";
import { CATALOG, unitLabel } from "@/lib/catalog";
import { metadata } from "@/services/metadata";
import { useLibrary } from "@/lib/library-store";
import { Poster } from "@/components/neon/Poster";
import { ProgressControl, StatusSelect } from "@/components/neon/ProgressControl";
import { DemoTag } from "@/components/neon/AppShell";
import { Rail } from "@/components/neon/TitleCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/title/$id")({
  loader: async ({ params }) => {
    const t = await metadata.get(params.id);
    if (!t) throw notFound();
    return t;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — NEONVERSE` },
          { name: "description", content: loaderData.synopsis },
          { property: "og:title", content: `${loaderData.title} — NEONVERSE` },
          { property: "og:description", content: loaderData.synopsis },
        ]
      : [{ title: "Unavailable — NEONVERSE" }, { name: "robots", content: "noindex" }],
  }),
  component: Details,
});

function Details() {
  const t = Route.useLoaderData();
  const lib = useLibrary();
  const entry = lib.get(t.id);
  const related = CATALOG.filter((x) => x.id !== t.id && x.genres.some((g) => t.genres.includes(g))).slice(0, 10);
  const meta: [string, string][] = [
    ["Format", t.format],
    ["Year", String(t.year)],
    ["Status", t.status],
    [`${unitLabel(t.kind)}s`, t.units ? String(t.units) : "Ongoing"],
    [t.kind === "anime" ? "Studio" : "Author", (t.studio ?? t.author) || "—"],
  ];
  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-[260px_1fr]">
        <Poster title={t} size="lg" className="aspect-[2/3] w-48 md:w-full glow-cyan" />
        <div className="space-y-5">
          <div>
            <p className="label-mono text-primary">{t.kind} · {t.native}</p>
            <h1 className="mt-1 text-3xl md:text-5xl font-black">{t.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {t.genres.map((g) => (
              <Link key={g} to="/search" search={{ genre: g }} className="rounded-full border px-2.5 py-0.5 text-xs hover:border-primary hover:text-primary">{g}</Link>
            ))}
            <span className="ml-1 flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-warning text-warning" />{t.demoScore.toFixed(1)}</span>
            <DemoTag>Sample score</DemoTag>
          </div>
          <p className="max-w-2xl text-muted-foreground">{t.synopsis}</p>
          <dl className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-5">
            {meta.map(([k, v]) => (
              <div key={k} className="rounded-lg border bg-surface p-3"><dt className="label-mono text-muted-foreground">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-2">
            <StatusSelect title={t} />
            <Button variant="outline" aria-pressed={!!entry?.favorite} onClick={() => lib.toggleFavorite(t)}>
              <Heart className={entry?.favorite ? "fill-magenta text-magenta" : ""} /> {entry?.favorite ? "Favorited" : "Favorite"}
            </Button>
            {t.kind === "anime" ? (
              <Button variant="glass" asChild><Link to="/watch/$id" params={{ id: t.id }}><Play /> Watch sources</Link></Button>
            ) : (
              <Button variant="glass" asChild><Link to="/read/$id" params={{ id: t.id }}><BookOpen /> Read sources</Link></Button>
            )}
            {entry && <Button variant="ghost" onClick={() => lib.remove(t)}><Trash2 /> Remove</Button>}
          </div>
          {entry && <div className="max-w-md rounded-xl border bg-card/70 p-4"><ProgressControl title={t} /></div>}
        </div>
      </div>
      <Rail heading="More like this" kicker="Shared genres" items={related} />
    </div>
  );
}
