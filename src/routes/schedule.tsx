import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CATALOG, type Weekday } from "@/lib/catalog";
import { useLibrary } from "@/lib/library-store";
import { DemoTag, PageHeader } from "@/components/neon/AppShell";
import { Poster } from "@/components/neon/Poster";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/preferences";
import { RatingBadge } from "@/components/neon/RatingBadge";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [
      { title: "Release Schedule — MAME" },
      { name: "description", content: "Weekly anime episode and manga chapter release schedule." },
      { property: "og:title", content: "Release Schedule — MAME" },
      { property: "og:description", content: "Weekly anime episode and manga chapter release schedule." },
    ],
  }),
  component: Schedule,
});

const DAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMES = ["18:00", "21:30", "23:00", "00:30"];

function Schedule() {
  const today = DAYS[(new Date().getDay() + 6) % 7] ?? "Mon";
  const [day, setDay] = useState<Weekday>(today);
  const lib = useLibrary();
  const { visible } = usePrefs();
  const items = visible(CATALOG.filter((t) => t.airsOn === day));
  return (
    <div>
      <PageHeader kicker="This week" title="New releases"><DemoTag>Seeded schedule — not live</DemoTag></PageHeader>
      <div className="mb-6 grid grid-cols-7 gap-1 rounded-xl border bg-surface p-1" role="tablist" aria-label="Day">
        {DAYS.map((d) => (
          <button key={d} role="tab" aria-selected={d === day} onClick={() => setDay(d)}
            className="rounded-lg py-2 text-sm text-muted-foreground aria-selected:bg-neon aria-selected:font-semibold aria-selected:text-primary-foreground">
            {d}{d === today && <span className="sr-only"> (today)</span>}
          </button>
        ))}
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No releases seeded for {day}.</p>
      ) : (
        <ol className="space-y-3">
          {items.map((t, i) => {
            const e = lib.get(t.id);
            return (
              <li key={t.id} className="flex items-center gap-4 rounded-xl border bg-card/70 p-3">
                <span className="w-14 font-mono text-sm text-primary">{TIMES[i % TIMES.length]}</span>
                <Link to="/title/$id" params={{ id: t.id }} className="w-12 shrink-0"><Poster title={t} size="sm" className="aspect-[2/3]" /></Link>
                <div className="min-w-0 flex-1">
                  <Link to="/title/$id" params={{ id: t.id }} className="block truncate font-semibold hover:text-primary">{t.title}</Link>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground"><RatingBadge title={t} />{t.kind === "anime" ? "New episode" : "New chapter"} · {t.status}</p>
                </div>
                {e ? <span className="label-mono text-primary">Tracking</span> : <Button size="sm" variant="outline" onClick={() => lib.add(t)}>Track</Button>}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
