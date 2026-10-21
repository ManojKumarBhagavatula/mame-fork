import { Minus, Plus, Play } from "lucide-react";
import { unitLabel, type Title } from "@/lib/catalog";
import { useLibrary } from "@/lib/library-store";
import { progressPct, STATUS_OPTIONS, type LibStatus } from "@/lib/library-rules";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function StatusSelect({ title }: { title: Title }) {
  const lib = useLibrary();
  const entry = lib.get(title.id);
  return (
    <Select value={entry?.status ?? ""} onValueChange={(v) => (entry ? lib.setStatus(title, v as LibStatus) : lib.add(title, v as LibStatus))}>
      <SelectTrigger className="w-44" aria-label="Library status">
        <SelectValue placeholder="Add to list…" />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS[title.kind].map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ProgressControl({ title, compact }: { title: Title; compact?: boolean }) {
  const lib = useLibrary();
  const entry = lib.get(title.id);
  const progress = entry?.progress ?? 0;
  const pct = entry ? progressPct(title, entry) : 0;
  const label = unitLabel(title.kind);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="label-mono text-muted-foreground">{label} progress</span>
        <span className="font-mono">{progress}{title.units ? ` / ${title.units}` : " · ongoing"}</span>
      </div>
      <Progress value={pct ?? Math.min(100, progress / 2)} className="h-1.5" />
      <div className="flex items-center gap-2">
        <Button size="icon" variant="outline" className="h-8 w-8" aria-label={`Previous ${label.toLowerCase()}`} disabled={progress <= 0} onClick={() => lib.setProgress(title, progress - 1)}>
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <Button size="icon" variant="outline" className="h-8 w-8" aria-label={`Next ${label.toLowerCase()}`} disabled={!!title.units && progress >= title.units} onClick={() => lib.setProgress(title, progress + 1)}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="neon" className="ml-auto" disabled={!!title.units && progress >= title.units} onClick={() => lib.continueTitle(title)}>
          <Play className="h-3.5 w-3.5" /> {compact ? "Continue" : `Continue · ${label} ${progress + 1}`}
        </Button>
      </div>
    </div>
  );
}
