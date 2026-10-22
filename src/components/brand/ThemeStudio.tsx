import { useEffect, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Cloud, HardDrive, Loader2, RotateCcw, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { usePrefs } from "@/lib/preferences";
import { contrastChecks, normalizeHex, PRESETS, presetPalette, readableOn, type Neutrals, type Palette } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const invalid = normalizeHex(draft) === null;
  const commit = (v: string) => {
    setDraft(v);
    const hex = normalizeHex(v);
    if (hex) onChange(hex);
  };
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="label-mono text-muted-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label} colour picker`} value={normalizeHex(draft) ?? value} onChange={(e) => commit(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-md border bg-transparent p-1" />
        <Input id={id} value={draft} onChange={(e) => commit(e.target.value)} spellCheck={false} maxLength={7}
          aria-invalid={invalid} aria-describedby={invalid ? `${id}-err` : undefined} className="font-mono uppercase" />
      </div>
      {invalid && <p id={`${id}-err`} className="text-xs text-destructive">Use a HEX colour like #20C878</p>}
    </div>
  );
}

const FIELDS: { key: keyof Neutrals; label: string }[] = [
  { key: "background", label: "Background" },
  { key: "surface", label: "Surfaces & cards" },
  { key: "text", label: "Text" },
  { key: "border", label: "Borders" },
];

export function ThemeStudio() {
  const p = usePrefs();
  const pal = p.prefs.palette;
  const mode = p.resolvedMode;
  const checks = contrastChecks(pal, mode);
  const set = (next: Palette) => p.setPalette(next);
  const setAccent = (accent: string) => set({ ...pal, preset: "custom", accent });
  const setNeutral = (k: keyof Neutrals, v: string) => set({ ...pal, preset: "custom", [mode]: { ...pal[mode], [k]: v } });
  const fixText = () => {
    const n = pal[mode];
    setNeutral("text", readableOn(n.background));
    toast.success("Text colour set for best readability");
  };

  return (
    <div className="space-y-6">
      <SaveStatus />
      <div>
        <p className="mb-2 label-mono text-muted-foreground">Preset palettes</p>
        <div role="radiogroup" aria-label="Preset palette" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PRESETS.map((pr) => {
            const sel = pal.preset === pr.id;
            const n = pr[mode];
            return (
              <button key={pr.id} type="button" role="radio" aria-checked={sel}
                onClick={() => { set(presetPalette(pr.id)); toast.success(`${pr.name} applied`); }}
                className={cn("relative rounded-xl border bg-card p-3 text-left transition hover:border-primary/60", sel && "border-primary glow-cyan")}>
                {sel && <Check className="absolute right-2 top-2 h-4 w-4 text-primary" />}
                <div className="mb-2 flex h-9 overflow-hidden rounded-lg border" aria-hidden>
                  <span className="flex-1" style={{ background: n.background }} />
                  <span className="flex-1" style={{ background: n.surface }} />
                  <span className="flex-[2]" style={{ background: pr.accent }} />
                </div>
                <p className="text-sm font-semibold">{pr.name}</p>
                <p className="font-mono text-[0.65rem] uppercase text-muted-foreground">{pr.accent}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="label-mono text-primary">Custom palette · {mode} mode</p>
            {pal.preset === "custom" && <span className="label-mono text-muted-foreground">Custom</span>}
          </div>
          <ColorField id="c-accent" label="Accent" value={pal.accent} onChange={setAccent} />
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <ColorField key={f.key + mode} id={`c-${f.key}`} label={f.label} value={pal[mode][f.key]} onChange={(v) => setNeutral(f.key, v)} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Background, surface, text and border are kept separately for dark and light, so each mode stays readable.</p>
        </div>

        <div className="space-y-4">
          <div className="space-y-3 rounded-2xl border bg-card p-5" aria-label="Live preview">
            <p className="label-mono text-magenta">Live preview</p>
            <div className="rounded-xl border bg-background p-4">
              <p className="font-display text-lg font-bold">Frieren: Beyond Journey's End</p>
              <p className="text-sm text-muted-foreground">Episode 8 of 28 · Watching</p>
              <Progress value={30} className="mt-3 h-1.5" />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm">Continue · Ep 9</Button>
                <Button variant="outline" size="sm">Add to list</Button>
                <span className="rounded-full border border-primary/60 px-2 py-0.5 text-xs text-primary">Fantasy</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-5" aria-live="polite">
            <p className="mb-3 label-mono text-muted-foreground">Contrast checks</p>
            <ul className="space-y-2">
              {checks.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    {c.ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <AlertTriangle className="h-4 w-4 text-warning" />}
                    {c.label}
                  </span>
                  <span className={cn("font-mono text-xs", c.ok ? "text-muted-foreground" : "text-warning")}>
                    {c.ratio.toFixed(2)}:1 {c.ok ? "pass" : `needs ${c.min}:1`}
                  </span>
                </li>
              ))}
            </ul>
            {checks.some((c) => !c.ok) && (
              <p className="mt-3 text-xs text-muted-foreground">
                Some colours are hard to read. Button labels and accent text are adjusted automatically; text colour is your choice.
              </p>
            )}
            {!checks.find((c) => c.id === "text-bg")?.ok && (
              <Button variant="outline" size="sm" className="mt-3" onClick={fixText}><Wand2 className="h-4 w-4" />Make text readable</Button>
            )}
          </div>

          <Button variant="outline" onClick={() => { p.resetAppearance(); toast.success("Appearance reset to MAME Green, dark"); }}>
            <RotateCcw className="h-4 w-4" />Reset to defaults
          </Button>
        </div>
      </div>
    </div>
  );
}

function SaveStatus() {
  const { saveState } = usePrefs();
  const map = {
    idle: { icon: Cloud, text: "Synced with your account", cls: "text-muted-foreground" },
    saving: { icon: Loader2, text: "Saving to your account…", cls: "text-muted-foreground" },
    saved: { icon: Cloud, text: "Saved to your account", cls: "text-primary" },
    local: { icon: HardDrive, text: "Saved on this device. Sign in to keep it on every device.", cls: "text-muted-foreground" },
    error: { icon: AlertTriangle, text: "Couldn't save to your account — kept on this device for now", cls: "text-warning" },
  }[saveState];
  return (
    <p role="status" className={cn("flex items-center gap-2 text-sm", map.cls)}>
      <map.icon className={cn("h-4 w-4", saveState === "saving" && "animate-spin")} />{map.text}
    </p>
  );
}
