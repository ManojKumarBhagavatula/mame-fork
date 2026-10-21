import { maxUnits, type Kind, type Title } from "@/lib/catalog";

export type AnimeStatus = "watching" | "plan" | "completed" | "on_hold" | "dropped";
export type MangaStatus = "reading" | "plan" | "completed" | "on_hold";
export type LibStatus = AnimeStatus | MangaStatus;

export const STATUS_OPTIONS: Record<Kind, { value: LibStatus; label: string }[]> = {
  anime: [
    { value: "watching", label: "Watching" },
    { value: "plan", label: "Plan to Watch" },
    { value: "completed", label: "Completed" },
    { value: "on_hold", label: "On Hold" },
    { value: "dropped", label: "Dropped" },
  ],
  manga: [
    { value: "reading", label: "Reading" },
    { value: "plan", label: "Plan to Read" },
    { value: "completed", label: "Completed" },
    { value: "on_hold", label: "On Hold" },
  ],
};

export const activeStatus = (k: Kind): LibStatus => (k === "anime" ? "watching" : "reading");
export const statusLabel = (k: Kind, s: LibStatus) =>
  STATUS_OPTIONS[k].find((o) => o.value === s)?.label ?? s;

export interface LibEntry {
  titleId: string;
  kind: Kind;
  status: LibStatus;
  progress: number;
  favorite: boolean;
  updatedAt: string;
}

export function clampProgress(t: Title, n: number) {
  return Math.max(0, Math.min(maxUnits(t), Math.round(n)));
}

/** "Continue": +1 unit; marks completed when the final known unit is reached. */
export function continueEntry(t: Title, e: LibEntry): LibEntry {
  const progress = clampProgress(t, e.progress + 1);
  let status: LibStatus = e.status === "plan" || e.status === "on_hold" ? activeStatus(t.kind) : e.status;
  if (t.units !== null && progress >= t.units) status = "completed";
  return { ...e, progress, status, updatedAt: new Date().toISOString() };
}

export function progressPct(t: Title, e: LibEntry) {
  if (t.units === null) return null;
  return Math.round((e.progress / t.units) * 100);
}
