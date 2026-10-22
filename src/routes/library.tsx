import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { CATALOG_BY_ID, type Kind } from "@/lib/catalog";
import { useLibrary } from "@/lib/library-store";
import { STATUS_OPTIONS, type LibStatus } from "@/lib/library-rules";
import { PageHeader } from "@/components/neon/AppShell";
import { Poster } from "@/components/neon/Poster";
import { ProgressControl, StatusSelect } from "@/components/neon/ProgressControl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePrefs } from "@/lib/preferences";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "My Library — MAME" },
      { name: "description", content: "Your anime watchlist and manga reading list with progress." },
      { property: "og:title", content: "My Library — MAME" },
      { property: "og:description", content: "Your anime watchlist and manga reading list with progress." },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const lib = useLibrary();
  const [kind, setKind] = useState<Kind>("anime");
  const [status, setStatus] = useState<LibStatus | "favorites">("watching");
  const { allowed } = usePrefs();
  const all = Object.values(lib.entries).filter((e) => e.kind === kind);
  const entries = all.filter((e) => {
    const t = CATALOG_BY_ID.get(e.titleId);
    return t && allowed(t);
  });
  const hidden = all.length - entries.length;
  const shown = entries
    .filter((e) => (status === "favorites" ? e.favorite : e.status === status))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const count = (s: LibStatus) => entries.filter((e) => e.status === s).length;

  return (
    <div>
      <PageHeader kicker={lib.mode === "cloud" ? "Synced to your account" : "Demo mode · saved on this device"} title="Library">
        {lib.mode === "demo" && <Button variant="outline" size="sm" asChild><Link to="/auth">Sign in to sync</Link></Button>}
      </PageHeader>
      <Tabs value={kind} onValueChange={(v) => { setKind(v as Kind); setStatus(v === "anime" ? "watching" : "reading"); }}>
        <TabsList><TabsTrigger value="anime">Anime</TabsTrigger><TabsTrigger value="manga">Manga</TabsTrigger></TabsList>
      </Tabs>
      <div className="no-scrollbar my-4 flex gap-2 overflow-x-auto" role="tablist" aria-label="List">
        {STATUS_OPTIONS[kind].map((o) => (
          <button key={o.value} role="tab" aria-selected={status === o.value} onClick={() => setStatus(o.value)}
            className="shrink-0 rounded-full border px-3 py-1.5 text-sm text-muted-foreground aria-selected:border-primary aria-selected:bg-primary/10 aria-selected:text-primary">
            {o.label} <span className="ml-1 font-mono text-xs">{count(o.value)}</span>
          </button>
        ))}
        <button role="tab" aria-selected={status === "favorites"} onClick={() => setStatus("favorites")}
          className="shrink-0 rounded-full border px-3 py-1.5 text-sm text-muted-foreground aria-selected:border-magenta aria-selected:bg-magenta/10 aria-selected:text-magenta">
          <Heart className="mr-1 inline h-3.5 w-3.5" />Favorites
        </button>
      </div>

      {hidden > 0 && (
        <p className="mb-3 text-sm text-muted-foreground">
          {hidden} saved {kind} hidden by your content filter (still saved). <Link to="/settings" hash="safety" className="text-primary underline">Adjust filter</Link>
        </p>
      )}
      {lib.loading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          <p className="font-semibold text-foreground">This list is empty</p>
          <Button className="mt-3" variant="outline" asChild><Link to="/search" search={{ kind }}>Browse {kind}</Link></Button>
        </div>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((e) => {
            const t = CATALOG_BY_ID.get(e.titleId);
            if (!t) return null;
            return (
              <li key={e.titleId} className="cv-auto flex gap-4 rounded-xl border bg-card/70 p-3 [contain-intrinsic-size:auto_150px]">
                <Link to="/title/$id" params={{ id: t.id }} className="w-20 shrink-0"><Poster title={t} size="sm" className="aspect-[2/3]" /></Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link to="/title/$id" params={{ id: t.id }} className="truncate font-semibold hover:text-primary">{t.title}</Link>
                    <div className="flex">
                      <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Toggle favorite" onClick={() => lib.toggleFavorite(t)}>
                        <Heart className={e.favorite ? "fill-magenta text-magenta" : ""} />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={`Remove ${t.title}`} onClick={() => lib.remove(t)}><Trash2 /></Button>
                    </div>
                  </div>
                  <StatusSelect title={t} />
                  <ProgressControl title={t} compact />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
