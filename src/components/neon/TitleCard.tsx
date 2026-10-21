import { Link } from "@tanstack/react-router";
import { Heart, Plus, Check, Star } from "lucide-react";
import type { Title } from "@/lib/catalog";
import { useLibrary } from "@/lib/library-store";
import { progressPct, statusLabel } from "@/lib/library-rules";
import { Poster } from "./Poster";
import { RatingBadge } from "./RatingBadge";
import { usePrefs } from "@/lib/preferences";
import { Progress } from "@/components/ui/progress";

export function TitleCard({ title }: { title: Title }) {
  const lib = useLibrary();
  const entry = lib.get(title.id);
  const pct = entry ? progressPct(title, entry) : null;
  return (
    <div className="group relative w-full">
      <Link to="/title/$id" params={{ id: title.id }} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Poster title={title} className="aspect-[2/3] transition duration-300 group-hover:-translate-y-1 group-hover:glow-cyan" />
      </Link>
      <RatingBadge title={title} className="pointer-events-none absolute left-2 top-2" />
      <div className="absolute right-2 top-2 flex flex-col gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition">
        <button
          type="button"
          aria-label={entry?.favorite ? "Remove favorite" : "Add favorite"}
          aria-pressed={!!entry?.favorite}
          onClick={() => lib.toggleFavorite(title)}
          className="grid h-8 w-8 place-items-center rounded-full bg-background/80 backdrop-blur hover:text-magenta"
        >
          <Heart className={entry?.favorite ? "h-4 w-4 fill-magenta text-magenta" : "h-4 w-4"} />
        </button>
        <button
          type="button"
          aria-label={entry ? "In library — remove" : "Add to library"}
          onClick={() => (entry ? lib.remove(title) : lib.add(title))}
          className="grid h-8 w-8 place-items-center rounded-full bg-background/80 backdrop-blur hover:text-primary"
        >
          {entry ? <Check className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">{title.year} · {title.genres[0]}</span>
        <span className="flex items-center gap-1" title="Sample score (demo data)">
          <Star className="h-3 w-3 text-warning" />{title.demoScore.toFixed(1)}
        </span>
      </div>
      {entry && (
        <div className="mt-1.5 space-y-1">
          <span className="label-mono text-primary">{statusLabel(title.kind, entry.status)}</span>
          {pct !== null && <Progress value={pct} className="h-1" aria-label={`${pct}% complete`} />}
        </div>
      )}
    </div>
  );
}

export function Rail({ heading, kicker, items: raw, empty }: { heading: string; kicker?: string; items: Title[]; empty?: string }) {
  const items = usePrefs().visible(raw);
  return (
    <section className="space-y-3" aria-label={heading}>
      <div>
        {kicker && <p className="label-mono text-magenta">{kicker}</p>}
        <h2 className="text-lg md:text-xl font-bold">{heading}</h2>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">{empty ?? "Nothing here yet."}</p>
      ) : (
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
          {items.map((t) => (
            <div key={t.id} className="w-36 shrink-0 snap-start md:w-44">
              <TitleCard title={t} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
