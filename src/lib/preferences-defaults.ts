import type { RatingLevel, Region } from "@/lib/content-rating";

export type ThemeMode = "system" | "dark" | "light";
export type Accent = "cyan" | "violet" | "sakura" | "lime" | "ember";
export type MotionPref = "system" | "reduce" | "full";

export interface Prefs {
  mode: ThemeMode;
  accent: Accent;
  motion: MotionPref;
  contentLevel: RatingLevel;
  region: Region;
  pinHash: string | null; // local only
  onboarded: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  mode: "system",
  accent: "cyan",
  motion: "system",
  contentLevel: "all",
  region: "other",
  pinHash: null,
  onboarded: false,
};

export const PREFS_KEY = "mame.prefs.v1";

export const ACCENTS: { id: Accent; name: string; hues: [number, number, number] }[] = [
  { id: "cyan", name: "Cyber Cyan", hues: [200, 350, 295] },
  { id: "violet", name: "Plasma Violet", hues: [295, 340, 250] },
  { id: "sakura", name: "Neon Sakura", hues: [350, 320, 15] },
  { id: "lime", name: "Toxic Lime", hues: [135, 190, 100] },
  { id: "ember", name: "Ember", hues: [55, 25, 85] },
];

/** Inline pre-paint script: applies stored theme before React hydrates (no flash). */
export const PREPAINT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${PREFS_KEY}')||'{}');var d=document.documentElement;var m=p.mode||'system';var dark=m==='dark'||(m==='system'&&!matchMedia('(prefers-color-scheme: light)').matches);d.dataset.mode=dark?'dark':'light';d.classList.toggle('dark',dark);d.dataset.accent=p.accent||'cyan';d.dataset.motion=p.motion||'system';}catch(e){}})();`;
