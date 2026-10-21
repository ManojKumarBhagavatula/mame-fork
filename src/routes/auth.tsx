import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — NEONVERSE" },
      { name: "description", content: "Sign in to sync your anime and manga library across devices." },
      { property: "og:title", content: "Sign in — NEONVERSE" },
      { property: "og:description", content: "Sign in to sync your anime and manga library across devices." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success("Signed in — your library now syncs");
      navigate({ to: "/library" });
    }
  };

  const google = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) toast.error("Google sign-in failed");
  };

  return (
    <div className="mx-auto max-w-sm space-y-6 py-8">
      <div className="text-center">
        <h1 className="text-3xl font-black text-neon">Sync your verse</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to save progress to your account. Without an account, your library stays on this device only.</p>
      </div>
      {sent ? (
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="font-semibold">Check your inbox</p>
          <p className="mt-1 text-sm text-muted-foreground">Confirm {email} to finish creating your account, then sign in.</p>
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border bg-card/70 p-6">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "in" | "up")}>
            <TabsList className="w-full"><TabsTrigger value="in" className="flex-1">Sign in</TabsTrigger><TabsTrigger value="up" className="flex-1">Sign up</TabsTrigger></TabsList>
          </Tabs>
          <Button variant="outline" className="w-full" onClick={google}>Continue with Google</Button>
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="space-y-1"><Label htmlFor="pw">Password</Label><Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <Button type="submit" variant="neon" className="w-full" disabled={busy}>{busy ? "Working…" : mode === "in" ? "Sign in" : "Create account"}</Button>
          </form>
          <p className="text-xs text-muted-foreground">Note: your demo library on this device isn't merged into a new account automatically.</p>
        </div>
      )}
    </div>
  );
}
