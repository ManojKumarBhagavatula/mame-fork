import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { SearchX } from "lucide-react";
import { GENRES } from "@/lib/catalog";
import { metadata } from "@/services/metadata";
import { TitleCard } from "@/components/neon/TitleCard";
import { PageHeader } from "@/components/neon/AppShell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/preferences";
import { Link } from "@tanstack/react-router";
import { CATALOG } from "@/lib/catalog";

type S = { q?: string | undefined; kind?: "anime" | "manga" | undefined; genre?: string | undefined; status?: string | undefined; format?: string | undefined };

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): S => ({
    q: typeof s["q"] === "string" ? s["q"] : undefined,
    kind: s["kind"] === "anime" || s["kind"] === "manga" ? s["kind"] : undefined,
    genre: typeof s["genre"] === "string" ? s["genre"] : undefined,
    status: typeof s["status"] === "string" ? s["status"] : undefined,
    format: typeof s["format"] === "string" ? s["format"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Search anime & manga — MAME" },
      { name: "description", content: "Search and filter anime and manga by genre, status and format." },
      { property: "og:title", content: "Search anime & manga — MAME" },
      { property: "og:description", content: "Search and filter anime and manga by genre, status and format." },
    ],
  }),
  component: SearchPage,
});

const ALL = "__all";
const PAGE = 24;
function FilterSelect({ label, value, options, onChange }: { label: string; value?: string | undefined; options: string[]; onChange: (v?: string) => void }) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : v)}>
      <SelectTrigger className="w-40" aria-label={label}><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>Any {label.toLowerCase()}</SelectItem>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function SearchPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const set = (patch: Partial<S>) => navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  const { visible } = usePrefs();
  const { data: raw, isLoading, isError, refetch } = useQuery({
    queryKey: ["search", search],
    queryFn: () => metadata.search(search),
    placeholderData: keepPreviousData,
  });
  // Render results in pages so huge provider result sets don't mount thousands of cards at once.
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [search.q, search.kind, search.genre, search.status, search.format]);
  // Debounce typing so each keystroke doesn't trigger a URL update + query.
  const [draft, setDraft] = useState(search.q ?? "");
  useEffect(() => setDraft(search.q ?? ""), [search.q]);
  useEffect(() => {
    const t = setTimeout(() => { if ((draft || undefined) !== search.q) set({ q: draft || undefined }); }, 250);
    return () => clearTimeout(t);
  }, [draft]); // eslint-disable-line react-hooks/exhaustive-deps
  const data = raw ? visible(raw) : raw;
  const hidden = raw && data ? raw.length - data.length : 0;

  return (
    <div>
      <PageHeader kicker={`Source: ${metadata.name}`} title="Search" />
      <div className="mb-6 space-y-4">
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Title, Japanese name, or genre…" aria-label="Search query" className="max-w-xl bg-surface" />
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={search.kind ?? "all"} onValueChange={(v) => set({ kind: v === "all" ? undefined : (v as S["kind"]) })}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="anime">Anime</TabsTrigger>
              <TabsTrigger value="manga">Manga</TabsTrigger>
            </TabsList>
          </Tabs>
          <FilterSelect label="Genre" value={search.genre} options={[...GENRES]} onChange={(genre) => set({ genre })} />
          <FilterSelect label="Status" value={search.status} options={["Airing", "Finished", "Publishing", "Upcoming", "Hiatus"]} onChange={(status) => set({ status })} />
          <FilterSelect label="Format" value={search.format} options={["TV", "Movie", "Manga", "Manhwa"]} onChange={(format) => set({ format })} />
          {(search.genre || search.status || search.format || search.q || search.kind) && (
            <Button variant="ghost" size="sm" onClick={() => navigate({ search: {} })}>Clear all</Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-xl" />)}
        </div>
      ) : isError ? (
        <div className="rounded-xl border p-8 text-center">
          <p>Search failed.</p>
          <Button className="mt-3" variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <>
        {hidden > 0 && <p className="mb-3 text-sm text-muted-foreground">{hidden} result{hidden > 1 ? "s" : ""} hidden by your content filter. <Link to="/settings" hash="safety" className="text-primary underline">Adjust filter</Link></p>}
        {data!.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center text-muted-foreground">
          <SearchX className="h-10 w-10 text-magenta" />
          <p className="font-semibold text-foreground">No titles match</p>
          <p className="text-sm">Try fewer filters. The demo catalog only has {CATALOG.length} titles.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 label-mono text-muted-foreground">{data!.length} results</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
            {data!.slice(0, limit).map((t) => <div key={t.id} className="cv-auto"><TitleCard title={t} /></div>)}
          </div>
          {data!.length > limit && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>Show more ({data!.length - limit} left)</Button>
            </div>
          )}
        </>
      )}
        </>
      )}
    </div>
  );
}
