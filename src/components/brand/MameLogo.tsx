import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Original MAME symbol: a top-down battle-top with three swept blades,
 * a hub, and a counter-rotating energy ring with a fading trail.
 */
export function MameMark({ size = 36, animated = true, className }: { size?: number; animated?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = `mg-${id}`;
  const t = `mt-${id}`;
  const blade = "M32 8 C45 8 56 18 56 31 C50 24 42 20.5 33 21.5 C31.5 17 31.2 12.5 32 8 Z";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0", animated && "mame-animated", className)} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--primary)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--violet)" }} />
          <stop offset="1" style={{ stopColor: "var(--magenta)" }} />
        </linearGradient>
        <linearGradient id={t} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--primary)", stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: "var(--primary)", stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <g className="mame-ring">
        <circle cx="32" cy="32" r="29" fill="none" stroke={`url(#${g})`} strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M32 3 A29 29 0 0 1 61 32" fill="none" stroke={`url(#${t})`} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M32 61 A29 29 0 0 1 3 32" fill="none" stroke="var(--magenta)" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 5" />
      </g>
      <g className="mame-top">
        {[0, 120, 240].map((r) => (
          <path key={r} d={blade} fill={`url(#${g})`} transform={`rotate(${r} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="10" fill="var(--background)" stroke={`url(#${g})`} strokeWidth="2.5" />
        <path d="M27 36 L27 28 L32 32.5 L37 28 L37 36" fill="none" stroke="var(--foreground)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function MameLogo({ size = 34, animated = true, className }: { size?: number; animated?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <MameMark size={size} animated={animated} />
      <span className="font-display text-xl font-black tracking-[0.12em] text-foreground">MAME</span>
    </span>
  );
}
