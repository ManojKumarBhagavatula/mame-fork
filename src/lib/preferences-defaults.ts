import type { RatingLevel, Region } from "@/lib/content-rating";
import { DEFAULT_PALETTE, type Palette } from "@/lib/theme";

export type ThemeMode = "system" | "dark" | "light";
export type MotionPref = "system" | "reduce" | "full";

export interface Prefs {
  mode: ThemeMode;
  palette: Palette;
  motion: MotionPref;
  contentLevel: RatingLevel;
  region: Region;
  pinHash: string | null; // local only
  onboarded: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  mode: "dark",
  palette: DEFAULT_PALETTE,
  motion: "system",
  contentLevel: "all",
  region: "other",
  pinHash: null,
  onboarded: false,
};

export const PREFS_KEY = "mame.prefs.v1";
/** Cached computed CSS variables per mode, read by the pre-paint script. */
export const THEME_VARS_KEY = "mame.themevars.v1";

/** Inline pre-paint script: applies stored theme before React hydrates (no flash). */
export const PREPAINT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${PREFS_KEY}')||'{}');var d=document.documentElement;var m=p.mode||'dark';var dark=m==='dark'||(m==='system'&&!matchMedia('(prefers-color-scheme: light)').matches);d.dataset.mode=dark?'dark':'light';d.classList.toggle('dark',dark);d.dataset.motion=p.motion||'system';var v=JSON.parse(localStorage.getItem('${THEME_VARS_KEY}')||'{}')[dark?'dark':'light'];if(v){for(var k in v){if(/^--[a-z-]+$/.test(k))d.style.setProperty(k,String(v[k]));}}}catch(e){}})();`;
