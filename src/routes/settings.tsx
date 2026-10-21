import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { Check, Lock, LockOpen, Monitor, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { usePrefs } from "@/lib/preferences";
import { useLibrary } from "@/lib/library-store";
import { ACCENTS, type MotionPref, type ThemeMode } from "@/lib/preferences-defaults";
import { isValidPin, LEVEL_LABEL, LEVELS, REGION_HINT, REGION_LABEL, type RatingLevel, type Region } from "@/lib/content-rating";
import { MameLogo } from "@/components/brand/MameLogo";
import { PageHeader } from "@/components/neon/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Appearance & Content Settings — MAME" },
      { name: "description", content: "Choose themes, motion, and content filters with an optional PIN lock." },
      { property: "og:title", content: "Appearance & Content Settings — MAME" },
      { property: "og:description", content: "Choose themes, motion, and content filters with an optional PIN lock." },
    ],
  }),
  component: SettingsPage,
});

const MODES: { id: ThemeMode; label: string; icon: typeof Sun; note: string }[] = [
  { id: "system", label: "System default", icon: Monitor, note: "Follows your device" },
  { id: "dark", label: "Dark", icon: Moon, note: "Dedicated dark mode" },
  { id: "light", label: "Light", icon: Sun, note: "Bright surfaces" },
];

function Choice({ selected, onClick, children, className, label }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string; label?: string }) {
  return (
    <button type="button" role="radio" aria-checked={selected} aria-label={label} onClick={onClick}
      className={cn("relative rounded-xl border bg-card/70 p-4 text-left transition hover:border-primary/60 aria-checked:border-primary aria-checked:glow-cyan", className)}>
      {selected && <Check className="absolute right-3 top-3 h-4 w-4 text-primary" />}
      {children}
    </button>
  );
}

function SettingsPage() {
  const p = usePrefs();
  const { user } = useLibrary();
  const { prefs } = p;
  const [unlockPin, setUnlockPin] = useState("");
  const [verifiedPin, setVerifiedPin] = useState<string | null>(null);
  const unlocked = verifiedPin !== null;
  const [newPin, setNewPin] = useState("");
  const [curPin, setCurPin] = useState("");
  const locked = !!prefs.pinHash && !unlocked;

  const unlock = async (e: FormEvent) => {
    e.preventDefault();
    if (await p.verifyPin(unlockPin)) {
      setVerifiedPin(unlockPin);
      setUnlockPin("");
      toast.success("Content settings unlocked");
    } else toast.error("Incorrect PIN");
  };
  const chooseLevel = async (l: RatingLevel) => {
    if (locked) return;
    const ok = await p.setContentLevel(l, verifiedPin ?? "");
    if (!ok) return void toast.error("Unlock with your PIN first");
    if (ok) toast.success(`Content filter: ${LEVEL_LABEL[l]}`);
  };
  const savePin = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidPin(newPin)) return void toast.error("PIN must be 4–8 digits");
    const ok = await p.setPin(newPin, curPin);
    if (!ok) return void toast.error("Current PIN is incorrect");
    setNewPin("");
    setCurPin("");
    setVerifiedPin(null);
  };
  const removePin = async () => {
    const ok = await p.setPin(null, curPin);
    if (!ok) return void toast.error("Enter your current PIN to remove it");
    setCurPin("");
  };

  return (
    <div className="space-y-10">
      <PageHeader kicker="Settings" title="Appearance & safety">
        <p className="max-w-xs text-xs text-muted-foreground">
          {user && p.synced ? "Theme and content filter sync to your account. PIN stays on this device." : "Saved on this device. Sign in to sync theme and filter across devices."}
        </p>
      </PageHeader>

      <section aria-labelledby="appearance" className="space-y-6">
        <h2 id="appearance" className="text-xl font-bold">Appearance</h2>
        <div>
          <p className="mb-2 label-mono text-muted-foreground">Mode</p>
          <div role="radiogroup" aria-label="Theme mode" className="grid gap-3 sm:grid-cols-3">
            {MODES.map((m) => (
              <Choice key={m.id} selected={prefs.mode === m.id} onClick={() => p.update({ mode: m.id })}>
                <m.icon className="mb-2 h-5 w-5 text-primary" />
                <p className="font-semibold">{m.label}</p>
                <p className="text-xs text-muted-foreground">{m.id === "system" ? `${m.note} · now ${p.resolvedMode}` : m.note}</p>
              </Choice>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 label-mono text-muted-foreground">Neon theme</p>
          <div role="radiogroup" aria-label="Neon theme" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ACCENTS.map((a) => (
              <Choice key={a.id} selected={prefs.accent === a.id} onClick={() => p.update({ accent: a.id })} className="p-3">
                <div className="mb-2 flex h-10 overflow-hidden rounded-lg" aria-hidden>
                  {a.hues.map((h, i) => (
                    <span key={i} className="flex-1" style={{ background: `oklch(${i === 0 ? 0.8 : 0.65} 0.2 ${h})` }} />
                  ))}
                </div>
                <p className="text-sm font-semibold">{a.name}</p>
              </Choice>
            ))}
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="motion" className="label-mono text-muted-foreground">Motion</Label>
            <Select value={prefs.motion} onValueChange={(v) => p.update({ motion: v as MotionPref })}>
              <SelectTrigger id="motion" className="w-60"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="system">Follow system setting</SelectItem>
                <SelectItem value="reduce">Reduce motion</SelectItem>
                <SelectItem value="full">Full motion</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Reduce motion stops the logo spin and page animations.</p>
          </div>
          <div className="space-y-3 rounded-2xl border bg-card/70 p-5" aria-label="Live preview">
            <p className="label-mono text-magenta">Live preview</p>
            <MameLogo />
            <p className="text-sm text-muted-foreground">Cards, text, borders and glow update instantly.</p>
            <Progress value={62} className="h-1.5" />
            <div className="flex flex-wrap gap-2">
              <Button variant="neon" size="sm">Continue · Ep 8</Button>
              <Button variant="outline" size="sm">Secondary</Button>
              <span className="rounded-full border border-magenta/60 px-2 py-0.5 text-xs text-magenta">Accent</span>
              <span className="rounded-full border border-violet/60 px-2 py-0.5 text-xs text-violet">Violet</span>
            </div>
          </div>
        </div>
      </section>

      <section id="safety" aria-labelledby="safety-h" className="scroll-mt-24 space-y-6">
        <div>
          <h2 id="safety-h" className="text-xl font-bold">Content safety & parental controls</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Choose the highest rating you want to see. Titles above it are hidden in discovery, search, recommendations, schedule and your library.
            Rating systems vary by country, and demo titles use <b>sample ratings</b>, not official classifications.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2">
            <Label htmlFor="region" className="label-mono text-muted-foreground">Region wording</Label>
            <Select value={prefs.region} onValueChange={(v) => p.update({ region: v as Region })}>
              <SelectTrigger id="region" className="w-52"><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(REGION_LABEL) as Region[]).map((r) => <SelectItem key={r} value={r}>{REGION_LABEL[r]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {prefs.pinHash && (
            locked ? (
              <form onSubmit={unlock} className="flex items-end gap-2">
                <div className="space-y-2">
                  <Label htmlFor="unlock" className="label-mono text-muted-foreground"><Lock className="mr-1 inline h-3 w-3" />Locked — enter PIN</Label>
                  <Input id="unlock" inputMode="numeric" type="password" value={unlockPin} onChange={(e) => setUnlockPin(e.target.value)} className="w-36" />
                </div>
                <Button type="submit" variant="outline">Unlock</Button>
              </form>
            ) : (
              <p className="flex items-center gap-1 text-sm text-primary"><LockOpen className="h-4 w-4" /> Unlocked for this visit</p>
            )
          )}
        </div>

        <div role="radiogroup" aria-label="Content filter" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((l) => (
            <Choice key={l} selected={prefs.contentLevel === l} onClick={() => void chooseLevel(l)} className={cn(locked && "cursor-not-allowed opacity-60")}>
              <p className="font-semibold">{LEVEL_LABEL[l]}</p>
              <p className="mt-1 text-xs text-muted-foreground">{REGION_HINT[prefs.region][l]}</p>
            </Choice>
          ))}
        </div>

        <div className="max-w-xl space-y-3 rounded-2xl border bg-card/70 p-5">
          <p className="font-semibold">PIN lock (optional)</p>
          <p className="text-xs text-muted-foreground">
            A PIN stops casual changes to the content filter on this device. It is a content filter, not age verification — MAME never asks for ID documents.
          </p>
          <form onSubmit={savePin} className="flex flex-wrap items-end gap-2">
            {prefs.pinHash && (
              <div className="space-y-1">
                <Label htmlFor="cur">Current PIN</Label>
                <Input id="cur" type="password" inputMode="numeric" value={curPin} onChange={(e) => setCurPin(e.target.value)} className="w-32" />
              </div>
            )}
            <div className="space-y-1">
              <Label htmlFor="newpin">{prefs.pinHash ? "New PIN" : "Set PIN (4–8 digits)"}</Label>
              <Input id="newpin" type="password" inputMode="numeric" value={newPin} onChange={(e) => setNewPin(e.target.value)} className="w-32" />
            </div>
            <Button type="submit" variant="neon">{prefs.pinHash ? "Change PIN" : "Enable PIN"}</Button>
            {prefs.pinHash && <Button type="button" variant="ghost" onClick={removePin}>Remove PIN</Button>}
          </form>
        </div>
        <p className="text-xs text-muted-foreground">
          Need account-level protection? Settings are stored per account when signed in; server-enforced parental controls are not built yet. <Link to="/profile" className="text-primary underline">Account</Link>
        </p>
      </section>
    </div>
  );
}
