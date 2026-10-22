import { useEffect, useState } from "react";
import { usePrefs } from "@/lib/preferences";
import { readDeviceHints, resolveLite, type DeviceHints, type PerfPref } from "@/lib/device-profile";
import type { QualityMode } from "@/lib/playback";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const QUALITY_OPTIONS: { value: string; label: string }[] = [
  { value: "auto", label: "Auto — best your device & network sustain" },
  { value: "data-saver", label: "Data saver — up to 480p" },
  { value: "720", label: "Up to 720p" },
  { value: "1080", label: "Up to 1080p" },
  { value: "2160", label: "Up to 4K (only if source & device support it)" },
];

const toQuality = (v: string): QualityMode => (v === "auto" || v === "data-saver" ? v : Number(v));

export function PerformanceSettings() {
  const { prefs, update } = usePrefs();
  const [hints, setHints] = useState<DeviceHints | null>(null);
  useEffect(() => setHints(readDeviceHints()), []);
  const lite = hints ? resolveLite(prefs.performance, hints) : null;

  return (
    <section id="performance" aria-labelledby="perf-h" className="scroll-mt-24 space-y-6">
      <div>
        <h2 id="perf-h" className="text-xl font-bold">Performance & playback</h2>
        <p className="text-sm text-muted-foreground">Saved on this device only, because the right choice depends on the device and network.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="perf" className="label-mono text-muted-foreground">Effects</Label>
          <Select value={prefs.performance} onValueChange={(v) => update({ performance: v as PerfPref })}>
            <SelectTrigger id="perf" className="w-72"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Auto (lite on low-end devices)</SelectItem>
              <SelectItem value="lite">Lite — no blur, glow or animation</SelectItem>
              <SelectItem value="full">Full effects</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {lite === null ? "Checking device…" : `Currently ${lite ? "lite" : "full"}.`}
            {hints && ` Device reports ${hints.deviceMemoryGb ?? "unknown"} GB memory, ${hints.cores ?? "unknown"} cores${hints.saveData ? ", data saver on" : ""}.`}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="quality" className="label-mono text-muted-foreground">Video quality</Label>
          <Select value={String(prefs.quality)} onValueChange={(v) => update({ quality: toQuality(v) })}>
            <SelectTrigger id="quality" className="w-80"><SelectValue /></SelectTrigger>
            <SelectContent>
              {QUALITY_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            Applies once a licensed streaming provider is connected. MAME never raises quality beyond what the source offers or your device decodes smoothly.
          </p>
        </div>
      </div>
    </section>
  );
}
