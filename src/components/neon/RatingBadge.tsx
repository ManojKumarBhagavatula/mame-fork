import { LEVEL_LABEL, LEVEL_SHORT, TAG_LABEL } from "@/lib/content-rating";
import type { Title } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const tone = {
  all: "border-primary/50 text-primary",
  teen: "border-violet/60 text-violet",
  mature: "border-magenta/60 text-magenta",
  adult: "border-destructive/70 text-destructive",
} as const;

export function RatingBadge({ title, full, className }: { title: Title; full?: boolean; className?: string }) {
  const sample = title.ratingSource === "sample";
  const label = full ? LEVEL_LABEL[title.rating] : LEVEL_SHORT[title.rating];
  return (
    <span
      title={`${LEVEL_LABEL[title.rating]}${sample ? " — sample rating, not an official classification" : ""}`}
      className={cn("inline-flex items-center gap-1 rounded-md border bg-background/85 px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold backdrop-blur", tone[title.rating], className)}
    >
      {label}
      {sample && <span className="text-muted-foreground">{full ? "· sample rating" : "*"}</span>}
    </span>
  );
}

export function ContentWarnings({ title }: { title: Title }) {
  if (title.contentTags.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Content warnings">
      <span className="label-mono text-muted-foreground">Content notes{title.ratingSource === "sample" && " (sample tags)"}:</span>
      {title.contentTags.map((t) => (
        <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs">{TAG_LABEL[t]}</span>
      ))}
    </div>
  );
}
