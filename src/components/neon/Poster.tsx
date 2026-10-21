import type { Title } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/** Built-in generative poster art — no copyrighted cover images are used. */
export function Poster({ title, className, size = "md" }: { title: Title; className?: string; size?: "sm" | "md" | "lg" }) {
  const [a, b] = title.hue;
  return (
    <div
      role="img"
      aria-label={`${title.title} poster art`}
      className={cn("relative isolate overflow-hidden rounded-xl border border-border", className)}
      style={{
        background: `radial-gradient(120% 80% at 20% 10%, oklch(0.62 0.2 ${a} / 0.9), transparent 60%), radial-gradient(100% 90% at 90% 100%, oklch(0.55 0.24 ${b} / 0.85), transparent 60%), oklch(0.16 0.03 270)`,
      }}
    >
      <div className="absolute inset-0 bg-grid opacity-40 mix-blend-overlay" />
      <div className="absolute -right-6 top-4 font-display text-[7rem] font-black leading-none opacity-15 select-none" aria-hidden>
        {title.native?.[0] ?? title.title[0]}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3">
        <span className="label-mono text-primary">{title.format}</span>
        <p className={cn("font-display font-bold leading-tight text-foreground", size === "lg" ? "text-2xl" : size === "sm" ? "text-xs" : "text-sm")}>
          {title.title}
        </p>
      </div>
    </div>
  );
}
