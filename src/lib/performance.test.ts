import { describe, expect, it } from "vitest";
import { selectRendition, type PlaybackEnv, type Rendition } from "./playback";
import { resolveLite } from "./device-profile";

const LADDER: Rendition[] = [
  { height: 360, bitrateKbps: 800 },
  { height: 480, bitrateKbps: 1400 },
  { height: 720, bitrateKbps: 3000 },
  { height: 1080, bitrateKbps: 6000 },
  { height: 2160, bitrateKbps: 16000 },
];
const fast: PlaybackEnv = { bandwidthKbps: 50000, screenHeightPx: 2160, maxSmoothHeight: 2160, saveData: false };

describe("selectRendition", () => {
  it("picks the highest rung when device, screen and network allow", () => {
    expect(selectRendition(LADDER, fast)?.height).toBe(2160);
  });
  it("keeps 20% bandwidth headroom (7 Mbps → 1080p, not 4K)", () => {
    expect(selectRendition(LADDER, { ...fast, bandwidthKbps: 7600 })?.height).toBe(1080);
    expect(selectRendition(LADDER, { ...fast, bandwidthKbps: 7000 })?.height).toBe(720);
  });
  it("never exceeds what the device decodes smoothly", () => {
    expect(selectRendition(LADDER, { ...fast, maxSmoothHeight: 1080 })?.height).toBe(1080);
  });
  it("doesn't fetch 4K for a 1080p screen", () => {
    expect(selectRendition(LADDER, { ...fast, screenHeightPx: 1080 })?.height).toBe(1080);
  });
  it("data saver caps at 480p", () => {
    expect(selectRendition(LADDER, fast, "data-saver")?.height).toBe(480);
    expect(selectRendition(LADDER, { ...fast, saveData: true })?.height).toBe(480);
  });
  it("manual choice is honored up to the smooth-decode limit", () => {
    expect(selectRendition(LADDER, { ...fast, bandwidthKbps: 1000 }, 1080)?.height).toBe(1080);
    expect(selectRendition(LADDER, { ...fast, maxSmoothHeight: 720 }, 2160)?.height).toBe(720);
  });
  it("never invents a rendition", () => {
    expect(selectRendition([], fast)).toBeNull();
    expect(selectRendition([{ height: 720, bitrateKbps: 3000 }], fast)?.height).toBe(720);
  });
  it("falls back to the lowest rung on very slow networks", () => {
    expect(selectRendition(LADDER, { ...fast, bandwidthKbps: 300 })?.height).toBe(360);
  });
});

describe("resolveLite", () => {
  it("auto turns lite on for ≤4 GB RAM, ≤4 cores or data saver", () => {
    expect(resolveLite("auto", { deviceMemoryGb: 4, cores: 8 })).toBe(true);
    expect(resolveLite("auto", { deviceMemoryGb: 8, cores: 4 })).toBe(true);
    expect(resolveLite("auto", { saveData: true, deviceMemoryGb: 8, cores: 8 })).toBe(true);
    expect(resolveLite("auto", { deviceMemoryGb: 8, cores: 8 })).toBe(false);
  });
  it("explicit choices win", () => {
    expect(resolveLite("full", { deviceMemoryGb: 2 })).toBe(false);
    expect(resolveLite("lite", { deviceMemoryGb: 16 })).toBe(true);
  });
});
