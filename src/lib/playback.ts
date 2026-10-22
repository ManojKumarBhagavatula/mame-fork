/**
 * Playback quality policy (pure, testable) + browser capability probing.
 * No media is played by this build: these rules are applied by a licensed
 * provider's adaptive player (HLS/DASH) once one is configured.
 */

export interface Rendition {
  height: number; // 360, 480, 720, 1080, 1440, 2160
  bitrateKbps: number;
  codec?: string | undefined; // e.g. 'avc1.640028', 'hvc1', 'av01'
}

export type QualityMode = "auto" | "data-saver" | number; // number = manual max height

export interface PlaybackEnv {
  /** Estimated sustained throughput (kbps). null = unknown. */
  bandwidthKbps: number | null;
  /** Physical screen height in device pixels. */
  screenHeightPx: number;
  /** Highest height the device can decode smoothly (from MediaCapabilities). null = unknown. */
  maxSmoothHeight: number | null;
  saveData: boolean;
}

/** Fraction of measured bandwidth we allow a rendition to use, leaving headroom to avoid stalls. */
export const BANDWIDTH_HEADROOM = 0.8;
export const DATA_SAVER_MAX_HEIGHT = 480;

/**
 * Pick the highest rendition the source, device, screen and network can actually sustain.
 * Never invents a rendition that the source doesn't provide; returns null when the source has none.
 */
export function selectRendition(renditions: Rendition[], env: PlaybackEnv, mode: QualityMode = "auto"): Rendition | null {
  if (renditions.length === 0) return null;
  const sorted = [...renditions].sort((a, b) => b.height - a.height || b.bitrateKbps - a.bitrateKbps);
  const lowest = sorted[sorted.length - 1]!;

  let cap = Infinity;
  if (typeof mode === "number") cap = mode;
  else if (mode === "data-saver" || env.saveData) cap = DATA_SAVER_MAX_HEIGHT;

  // Automatic limits only apply in auto/data-saver; manual choice is respected up to what decodes smoothly.
  if (env.maxSmoothHeight) cap = Math.min(cap, env.maxSmoothHeight);
  if (typeof mode !== "number") {
    // No point fetching more pixels than the screen shows (allow one rung up for sharpness).
    cap = Math.min(cap, Math.max(720, Math.ceil(env.screenHeightPx * 1.25)));
  }
  const budget = env.bandwidthKbps == null || typeof mode === "number" ? Infinity : env.bandwidthKbps * BANDWIDTH_HEADROOM;

  return sorted.find((r) => r.height <= cap && r.bitrateKbps <= budget) ?? lowest;
}

export interface PlaybackCapabilities {
  adaptiveStreaming: "native-hls" | "mse" | "none";
  /** Heights confirmed smooth (and whether power-efficient = hardware decoding likely). */
  decode: { height: number; smooth: boolean; powerEfficient: boolean }[];
  maxSmoothHeight: number | null;
  bandwidthKbps: number | null;
  saveData: boolean;
  screenHeightPx: number;
}

const PROBES = [
  { height: 720, width: 1280, bitrate: 3_000_000 },
  { height: 1080, width: 1920, bitrate: 6_000_000 },
  { height: 2160, width: 3840, bitrate: 16_000_000 },
];

type NetInfo = { downlink?: number; saveData?: boolean };

/** Browser-only. Probes H.264 decode via MediaCapabilities; safe no-op values when unsupported. */
export async function detectPlaybackCapabilities(): Promise<PlaybackCapabilities> {
  const conn = (navigator as Navigator & { connection?: NetInfo }).connection;
  const video = document.createElement("video");
  const adaptiveStreaming = video.canPlayType("application/vnd.apple.mpegurl")
    ? "native-hls"
    : typeof window.MediaSource !== "undefined"
      ? "mse"
      : "none";
  const decode: PlaybackCapabilities["decode"] = [];
  if (navigator.mediaCapabilities?.decodingInfo) {
    for (const p of PROBES) {
      try {
        const r = await navigator.mediaCapabilities.decodingInfo({
          type: adaptiveStreaming === "mse" ? "media-source" : "file",
          video: { contentType: 'video/mp4; codecs="avc1.640028"', width: p.width, height: p.height, bitrate: p.bitrate, framerate: 30 },
        });
        decode.push({ height: p.height, smooth: r.supported && r.smooth, powerEfficient: r.powerEfficient });
      } catch {
        /* probe unsupported */
      }
    }
  }
  const smooth = decode.filter((d) => d.smooth).map((d) => d.height);
  return {
    adaptiveStreaming,
    decode,
    maxSmoothHeight: smooth.length ? Math.max(...smooth) : null,
    bandwidthKbps: conn?.downlink ? Math.round(conn.downlink * 1000) : null,
    saveData: !!conn?.saveData,
    screenHeightPx: Math.round(screen.height * (window.devicePixelRatio || 1)),
  };
}
