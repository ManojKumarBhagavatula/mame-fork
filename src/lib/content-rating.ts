/**
 * Content ratings used by MAME's in-app content filter.
 * IMPORTANT: Demo titles carry SAMPLE ratings chosen conservatively — they are not
 * official classifications. Real ratings must come from a metadata provider.
 */
export type RatingLevel = "all" | "teen" | "mature" | "adult";
export type Region = "us" | "jp" | "eu" | "other";
export type ContentTag = "violence" | "gore" | "sexual" | "nudity" | "language" | "horror";

export const LEVEL_ORDER: Record<RatingLevel, number> = { all: 0, teen: 1, mature: 2, adult: 3 };
export const LEVELS: RatingLevel[] = ["all", "teen", "mature", "adult"];

export const LEVEL_LABEL: Record<RatingLevel, string> = {
  all: "All ages",
  teen: "Teen 13+",
  mature: "Mature 17+",
  adult: "Adults only 18+",
};
export const LEVEL_SHORT: Record<RatingLevel, string> = { all: "ALL", teen: "13+", mature: "17+", adult: "18+" };

export const REGION_LABEL: Record<Region, string> = { us: "United States", jp: "Japan", eu: "UK / Europe", other: "Other / not set" };

/** Rough examples only — systems differ and do not map 1:1. */
export const REGION_HINT: Record<Region, Record<RatingLevel, string>> = {
  us: { all: "roughly TV-Y7 / TV-G / PG", teen: "roughly TV-14 / PG-13", mature: "roughly TV-MA / R", adult: "adults only content" },
  jp: { all: "roughly G", teen: "roughly PG12", mature: "roughly R15+", adult: "roughly R18+" },
  eu: { all: "roughly U / PEGI 7 style", teen: "roughly 12 / 15", mature: "roughly 15 / 16", adult: "roughly 18" },
  other: { all: "suitable for most viewers", teen: "may contain action violence or mild language", mature: "strong violence, gore or language", adult: "explicit or adult-only material" },
};

export const TAG_LABEL: Record<ContentTag, string> = {
  violence: "Violence",
  gore: "Gore",
  sexual: "Sexual content",
  nudity: "Nudity",
  language: "Strong language",
  horror: "Horror themes",
};

export function isAllowed(rating: RatingLevel, maxAllowed: RatingLevel) {
  return LEVEL_ORDER[rating] <= LEVEL_ORDER[maxAllowed];
}

/** Pin hashing (SHA-256). This is a convenience lock, not age verification. */
export async function hashPin(pin: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`mame-pin:${pin}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const isValidPin = (pin: string) => /^\d{4,8}$/.test(pin);
