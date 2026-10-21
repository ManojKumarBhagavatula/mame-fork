import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Cloud, HardDrive } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLibrary } from "@/lib/library-store";
import { metadata } from "@/services/metadata";
import { PageHeader } from "@/components/neon/AppShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — MAME" },
      { name: "description", content: "Your account, sync status, stats and app settings." },
      { property: "og:title", content: "Profile & Settings — MAME" },
      { property: "og:description", content: "Your account, sync status, stats and app settings." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const lib = useLibrary();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const all = Object.values(lib.entries);
  const stats = [
    ["Anime tracked", all.filter((e) => e.kind === "anime").length],
    ["Manga tracked", all.filter((e) => e.kind === "manga").length],
    ["Episodes logged", all.filter((e) => e.kind === "anime").reduce((s, e) => s + e.progress, 0)],
    ["Chapters logged", all.filter((e) => e.kind === "manga").reduce((s, e) => s + e.progress, 0)],
    ["Favorites", all.filter((e) => e.favorite).length],
  ] as const;

  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast("Signed out — back to demo mode");
    navigate({ to: "/auth", replace: true });
  };
  const resetDemo = () => {
    localStorage.removeItem("neonverse.demo-library.v1");
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader kicker="Account" title={lib.user?.email ?? "Guest player"} />
      <section className="rounded-xl border bg-card/70 p-5">
        <div className="flex flex-wrap items-center gap-3">
          {lib.mode === "cloud" ? <Cloud className="h-6 w-6 text-primary" /> : <HardDrive className="h-6 w-6 text-warning" />}
          <div className="flex-1">
            <p className="font-semibold">{lib.mode === "cloud" ? "Account sync on" : "Demo mode"}</p>
            <p className="text-sm text-muted-foreground">
              {lib.mode === "cloud" ? "Your library and progress are saved to your account and available on any device." : "Your library is stored in this browser only. Sign in to sync across devices."}
            </p>
          </div>
          {lib.user ? <Button variant="outline" onClick={signOut}>Sign out</Button> : <Button variant="neon" asChild><Link to="/auth">Sign in / Sign up</Link></Button>}
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5" aria-label="Stats">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-surface p-4"><p className="label-mono text-muted-foreground">{k}</p><p className="mt-1 font-display text-2xl font-bold">{v}</p></div>
        ))}
      </section>
      <section className="space-y-2 rounded-xl border bg-card/70 p-5 text-sm">
        <p className="label-mono text-magenta">Integrations</p>
        <p>Metadata: <span className="text-muted-foreground">{metadata.name}{metadata.isDemo && " (sample data)"}</span></p>
        <p>Streaming / reading: <span className="text-muted-foreground">No licensed provider connected</span></p>
        <p>Android: <span className="text-muted-foreground">Installable web app manifest included; native packaging not done yet</span></p>
        <Button variant="outline" size="sm" className="mt-2 mr-2" asChild><Link to="/settings">Appearance & content settings</Link></Button>
        {!lib.user && <Button variant="ghost" size="sm" className="mt-2" onClick={resetDemo}>Reset demo library</Button>}
      </section>
    </div>
  );
}
