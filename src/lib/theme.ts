/** Pure MAME theme rules: HEX validation, contrast, presets, legacy migration, CSS variable output. */

export interface Neutrals {
  background: string;
  surface: string;
  text: string;
  border: string;
}
export interface Palette {
  preset: PresetId | "custom";
  accent: string;
  dark: Neutrals;
  light: Neutrals;
}
export type PresetId = "mame-green" | "ocean" | "royal" | "rose" | "amber" | "crimson" | "teal" | "mono";

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Returns normalised "#rrggbb" (lowercase) or null when invalid. */
export function normalizeHex(input: string): string | null {
  const m = HEX_RE.exec(input.trim());
  if (!m) return null;
  let h = (m[1] ?? "").toLowerCase();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return `#${h}`;
}
export const isValidHex = (s: string) => normalizeHex(s) !== null;

function rgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex) ?? "#000000";
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
export function luminance(hex: string) {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = rgb(hex);
  const r = lin(R), g = lin(G), b = lin(B);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a: string, b: string) {
  const la = luminance(a), lb = luminance(b);
  const x = Math.max(la, lb), y = Math.min(la, lb);
  return (x + 0.05) / (y + 0.05);
}
/** Near-black or white, whichever reads better on the given colour. */
export function readableOn(bg: string) {
  const dark = "#0b0f0c";
  return contrastRatio(bg, dark) >= contrastRatio(bg, "#ffffff") ? dark : "#ffffff";
}
function mixHex(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b);
  return "#" + A.map((v, i) => Math.round(v + ((B[i] ?? 0) - v) * t).toString(16).padStart(2, "0")).join("");
}
/** Accent nudged until it reaches 3:1 against the background (for text/links using the accent). */
export function legibleAccent(accent: string, bg: string) {
  const toward = luminance(bg) < 0.5 ? "#ffffff" : "#000000";
  let c = normalizeHex(accent) ?? DEFAULT_ACCENT;
  for (let i = 1; i <= 10 && contrastRatio(c, bg) < 3; i++) c = mixHex(accent, toward, i * 0.1);
  return c;
}

export const DEFAULT_ACCENT = "#20c878";
const GREEN_DARK: Neutrals = { background: "#141a16", surface: "#202722", text: "#e8f0ea", border: "#34403a" };
const GREEN_LIGHT: Neutrals = { background: "#f4f8f5", surface: "#ffffff", text: "#132019", border: "#cdd9d1" };
const SLATE_DARK: Neutrals = { background: "#12151c", surface: "#1d2230", text: "#e8ecf4", border: "#323a4c" };
const SLATE_LIGHT: Neutrals = { background: "#f5f7fb", surface: "#ffffff", text: "#141a26", border: "#d0d6e2" };
const MONO_DARK: Neutrals = { background: "#121212", surface: "#1f1f1f", text: "#ededed", border: "#3a3a3a" };
const MONO_LIGHT: Neutrals = { background: "#f6f6f6", surface: "#ffffff", text: "#151515", border: "#d4d4d4" };

export const PRESETS: { id: PresetId; name: string; accent: string; dark: Neutrals; light: Neutrals }[] = [
  { id: "mame-green", name: "MAME Green", accent: "#20c878", dark: GREEN_DARK, light: GREEN_LIGHT },
  { id: "ocean", name: "Ocean Blue", accent: "#2e8bff", dark: SLATE_DARK, light: SLATE_LIGHT },
  { id: "royal", name: "Royal Purple", accent: "#8b5cf6", dark: SLATE_DARK, light: SLATE_LIGHT },
  { id: "rose", name: "Rose", accent: "#f43f7a", dark: SLATE_DARK, light: SLATE_LIGHT },
  { id: "amber", name: "Amber", accent: "#f5a524", dark: SLATE_DARK, light: SLATE_LIGHT },
  { id: "crimson", name: "Crimson", accent: "#dc2638", dark: SLATE_DARK, light: SLATE_LIGHT },
  { id: "teal", name: "Teal", accent: "#14b8a6", dark: GREEN_DARK, light: GREEN_LIGHT },
  { id: "mono", name: "Monochrome", accent: "#a3a3a3", dark: MONO_DARK, light: MONO_LIGHT },
];

export function presetPalette(id: PresetId): Palette {
  const p = PRESETS.find((x) => x.id === id) ?? PRESETS[0]!;
  return { preset: p.id, accent: p.accent, dark: { ...p.dark }, light: { ...p.light } };
}
export const DEFAULT_PALETTE: Palette = presetPalette("mame-green");

function cleanNeutrals(v: unknown, fallback: Neutrals): Neutrals {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const pick = (k: keyof Neutrals) => (typeof o[k] === "string" && normalizeHex(o[k] as string)) || fallback[k];
  return { background: pick("background"), surface: pick("surface"), text: pick("text"), border: pick("border") };
}

/**
 * Accepts anything (stored JSON, legacy neon accent ids like "cyan", null) and returns a valid palette.
 * Legacy neon themes and invalid data fall back to MAME Green.
 */
export function sanitizePalette(v: unknown): Palette {
  if (!v || typeof v !== "object") return presetPalette("mame-green");
  const o = v as Record<string, unknown>;
  const accent = typeof o["accent"] === "string" ? normalizeHex(o["accent"]) : null;
  if (!accent) return presetPalette("mame-green");
  const known = PRESETS.some((p) => p.id === o["preset"]);
  return {
    preset: known ? (o["preset"] as PresetId) : "custom",
    accent,
    dark: cleanNeutrals(o["dark"], GREEN_DARK),
    light: cleanNeutrals(o["light"], GREEN_LIGHT),
  };
}

export interface ContrastCheck { id: string; label: string; ratio: number; min: number; ok: boolean }
export function contrastChecks(p: Palette, mode: "dark" | "light"): ContrastCheck[] {
  const n = p[mode];
  const rows: [string, string, string, string, number][] = [
    ["text-bg", "Text on background", n.text, n.background, 4.5],
    ["text-surface", "Text on cards", n.text, n.surface, 4.5],
    ["accent-bg", "Accent on background", p.accent, n.background, 3],
    ["button", "Button label on accent", readableOn(p.accent), p.accent, 4.5],
  ];
  return rows.map(([id, label, a, b, min]) => {
    const ratio = contrastRatio(a, b);
    return { id, label, ratio, min, ok: ratio >= min };
  });
}

/** CSS custom properties for one mode. Derived tokens use color-mix so every component stays on tokens. */
export function themeVars(p: Palette, mode: "dark" | "light"): Record<string, string> {
  const n = p[mode];
  const primary = legibleAccent(p.accent, n.background);
  const mix = (a: string, b: string, pct: number) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;
  return {
    "--background": n.background,
    "--foreground": n.text,
    "--surface": n.surface,
    "--card": n.surface,
    "--card-foreground": n.text,
    "--popover": n.surface,
    "--popover-foreground": n.text,
    "--primary": primary,
    "--primary-foreground": readableOn(primary),
    "--magenta": mix(primary, mode === "dark" ? "#ffffff" : "#000000", 70),
    "--magenta-foreground": readableOn(primary),
    "--violet": mix(primary, n.text, 55),
    "--secondary": mix(n.surface, n.text, 90),
    "--secondary-foreground": n.text,
    "--muted": mix(n.surface, n.text, 90),
    "--muted-foreground": mix(n.text, n.background, 68),
    "--accent": mix(n.surface, primary, 85),
    "--accent-foreground": n.text,
    "--border": n.border,
    "--input": n.border,
    "--ring": primary,
    "--sidebar": mix(n.background, n.surface, 60),
    "--sidebar-foreground": n.text,
    "--sidebar-accent": mix(n.surface, primary, 85),
    "--sidebar-accent-foreground": n.text,
    "--sidebar-border": n.border,
  };
}
