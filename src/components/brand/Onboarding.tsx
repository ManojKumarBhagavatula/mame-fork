import { Link } from "@tanstack/react-router";
import { usePrefs } from "@/lib/preferences";
import { MameMark } from "./MameLogo";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function Onboarding() {
  const { prefs, hydrated, update } = usePrefs();
  const open = hydrated && !prefs.onboarded;
  const done = () => update({ onboarded: true });
  return (
    <Dialog open={open} onOpenChange={(o) => !o && done()}>
      <DialogContent className="max-w-md overflow-hidden border-primary/30 bg-card">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
        <div className="relative space-y-4 text-center">
          <MameMark size={88} className="mx-auto" />
          <DialogTitle className="font-display text-3xl font-black tracking-[0.12em]">MAME</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Anime and manga discovery, library and progress tracking — in one place.
          </DialogDescription>
          <ul className="space-y-2 text-left text-sm">
            <li>• Track episodes and chapters with one-tap <b>Continue</b>.</li>
            <li>• The content filter starts at <b>All ages</b>. Mature titles stay hidden until you change it in Settings.</li>
            <li>• Signed out, everything is saved on this device only (demo mode). Sign in to sync.</li>
            <li>• Titles and ratings are sample demo data for now.</li>
          </ul>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="neon" className="flex-1" onClick={done}>Start exploring</Button>
            <Button variant="outline" className="flex-1" asChild onClick={done}>
              <Link to="/settings">Set up preferences</Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
