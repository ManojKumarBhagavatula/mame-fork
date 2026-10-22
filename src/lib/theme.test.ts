import { describe, expect, it } from "vitest";
import { contrastChecks, contrastRatio, DEFAULT_PALETTE, normalizeHex, PRESETS, readableOn, sanitizePalette, themeVars } from "./theme";

describe("theme rules", () => {
  it("validates and normalises HEX", () => {
    expect(normalizeHex("#20C878")).toBe("#20c878");
    expect(normalizeHex("abc")).toBe("#aabbcc");
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("red")).toBeNull();
  });
  it("defaults to MAME Green with surface #202722", () => {
    expect(DEFAULT_PALETTE.accent).toBe("#20c878");
    expect(DEFAULT_PALETTE.dark.surface).toBe("#202722");
  });
  it("migrates legacy neon accents and junk to MAME Green", () => {
    expect(sanitizePalette("cyan").accent).toBe("#20c878");
    expect(sanitizePalette(null).preset).toBe("mame-green");
    expect(sanitizePalette({ accent: "zzz" }).accent).toBe("#20c878");
  });
  it("keeps valid custom colours and repairs invalid neutrals", () => {
    const p = sanitizePalette({ preset: "custom", accent: "#FF0000", dark: { background: "nope", surface: "#111111" } });
    expect(p.accent).toBe("#ff0000");
    expect(p.dark.surface).toBe("#111111");
    expect(p.dark.background).toBe("#141a16");
  });
  it("has all eight presets", () => {
    expect(PRESETS.map((p) => p.name)).toEqual(["MAME Green", "Ocean Blue", "Royal Purple", "Rose", "Amber", "Crimson", "Teal", "Monochrome"]);
  });
  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(readableOn("#20c878")).toBe("#0b0f0c");
    expect(readableOn("#dc2638")).toBe("#ffffff");
  });
  it("flags low-contrast text", () => {
    const bad = { ...DEFAULT_PALETTE, dark: { ...DEFAULT_PALETTE.dark, text: "#2a302c" } };
    expect(contrastChecks(bad, "dark").find((c) => c.id === "text-bg")?.ok).toBe(false);
    expect(contrastChecks(DEFAULT_PALETTE, "dark").every((c) => c.ok)).toBe(true);
  });
  it("auto-picks readable button text for every preset", () => {
    for (const pr of PRESETS) for (const m of ["dark", "light"] as const) {
      const v = themeVars(sanitizePalette({ ...pr, preset: pr.id }), m);
      expect(contrastRatio(v["--primary-foreground"]!, v["--primary"]!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(v["--primary"]!, pr[m].background)).toBeGreaterThanOrEqual(3);
    }
  });
});
