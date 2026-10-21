import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { CATALOG } from "@/lib/catalog";
import { DemoTag, PageHeader } from "@/components/neon/AppShell";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/preferences";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — MAME" },
      { name: "description", content: "Reviews, ratings and activity from the MAME community (demo preview)." },
      { property: "og:title", content: "Community — MAME" },
      { property: "og:description", content: "Reviews, ratings and activity from the MAME community (demo preview)." },
    ],
  }),
  component: Community,
});

interface Review { id: string; user: string; titleId: string; rating: number; body: string; mine?: boolean }
const SEED: Review[] = [
  { id: "r1", user: "demo_user_a", titleId: "frieren", rating: 10, body: "Quiet, patient storytelling that hits harder every episode." },
  { id: "r2", user: "demo_user_b", titleId: "chainsaw-m", rating: 9, body: "Chaotic in the best way. The art direction is wild." },
  { id: "r3", user: "demo_user_c", titleId: "bocchi", rating: 9, body: "Funniest anxiety rep ever animated." },
];
const ACTIVITY = [
  "demo_user_a completed Your Name.",
  "demo_user_b started reading Kagurabachi",
  "demo_user_c added Dandadan to Plan to Watch",
  "demo_user_d rated Berserk 10/10",
];

function Community() {
  const { allowed, visible } = usePrefs();
  const [reviews, setReviews] = useState(SEED);
  const [titleId, setTitleId] = useState("bocchi");
  const [rating, setRating] = useState(8);
  const [body, setBody] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (body.trim().length < 5) { toast.error("Write at least a few words"); return; }
    setReviews((r) => [{ id: crypto.randomUUID(), user: "you", titleId, rating, body: body.trim(), mine: true }, ...r]);
    setBody("");
    toast.success("Review posted locally", { description: "Community posting isn't connected yet — only you can see this." });
  };
  return (
    <div>
      <PageHeader kicker="Starter preview" title="Community"><DemoTag>Seed data — not real users</DemoTag></PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <form onSubmit={submit} className="space-y-3 rounded-xl border bg-card/70 p-4">
            <p className="label-mono text-primary">Write a review</p>
            <div className="flex flex-wrap gap-2">
              <Select value={titleId} onValueChange={setTitleId}>
                <SelectTrigger className="w-60" aria-label="Title"><SelectValue /></SelectTrigger>
                <SelectContent>{visible(CATALOG).map((t) => <SelectItem key={t.id} value={t.id}>{t.title} ({t.kind})</SelectItem>)}</SelectContent>
              </Select>
              <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Rating">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} of 10`} onClick={() => setRating(n)}>
                    <Star className={`h-4 w-4 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you think?" aria-label="Review" />
            <Button type="submit" variant="neon">Post review</Button>
          </form>
          {reviews.map((r) => {
            const t = CATALOG.find((x) => x.id === r.titleId)!;
            if (!allowed(t)) return null;
            return (
              <article key={r.id} className="rounded-xl border bg-card/50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-mono text-muted-foreground">@{r.user}{r.mine && " · local only"}</span>
                  <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-warning text-warning" />{r.rating}/10</span>
                </div>
                <Link to="/title/$id" params={{ id: t.id }} className="mt-1 block font-semibold hover:text-primary">{t.title}</Link>
                <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
              </article>
            );
          })}
        </div>
        <aside className="h-fit space-y-3 rounded-xl border bg-surface p-4">
          <p className="label-mono text-magenta">Activity · sample</p>
          <ul className="space-y-2 text-sm text-muted-foreground">{ACTIVITY.map((a) => <li key={a}>{a}</li>)}</ul>
        </aside>
      </div>
    </div>
  );
}
