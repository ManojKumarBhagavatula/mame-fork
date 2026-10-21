import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ShieldCheck, Tv, BookOpen } from "lucide-react";
import type { Title } from "@/lib/catalog";
import { media } from "@/services/metadata";
import { ProgressControl } from "./ProgressControl";
import { useLibrary } from "@/lib/library-store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function SourcePanel({ title }: { title: Title }) {
  const lib = useLibrary();
  const { data, isLoading } = useQuery({ queryKey: ["sources", title.id], queryFn: () => media.sourcesFor(title.id) });
  const Icon = title.kind === "anime" ? Tv : BookOpen;
  const verb = title.kind === "anime" ? "Watch" : "Read";
  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild><Link to="/title/$id" params={{ id: title.id }}><ArrowLeft /> {title.title}</Link></Button>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl border bg-surface bg-grid">
          <div className="max-w-sm space-y-3 p-6 text-center">
            <Icon className="mx-auto h-10 w-10 text-primary" />
            <h1 className="text-xl font-bold">No licensed {title.kind === "anime" ? "stream" : "chapters"} connected</h1>
            <p className="text-sm text-muted-foreground">
              NEONVERSE doesn't host or embed media. {verb} on an official service, then log your progress here.
            </p>
          </div>
        </div>
        <aside className="space-y-4 rounded-2xl border bg-card/70 p-4" aria-label="Sources">
          <p className="label-mono text-magenta">Sources</p>
          {isLoading ? <Skeleton className="h-16" /> : data && data.length > 0 ? (
            data.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="block rounded-lg border p-3 hover:border-primary">{s.name}</a>)
          ) : (
            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              <ShieldCheck className="mb-2 h-5 w-5 text-primary" />
              No authorized provider configured. Integrations plug in via the media service layer.
            </div>
          )}
          <div className="border-t pt-4">
            {lib.get(title.id) ? <ProgressControl title={title} /> : (
              <Button variant="neon" className="w-full" onClick={() => lib.add(title, title.kind === "anime" ? "watching" : "reading")}>Start tracking</Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
