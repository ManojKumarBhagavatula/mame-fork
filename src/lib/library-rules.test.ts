import { describe, expect, it } from "vitest";
import { CATALOG } from "@/lib/catalog";
import { continueEntry, clampProgress, STATUS_OPTIONS, type LibEntry } from "@/lib/library-rules";

const bocchi = CATALOG.find((t) => t.id === "bocchi")!; // 12 eps
const op = CATALOG.find((t) => t.id === "onepiece-m")!; // ongoing
const entry = (p: Partial<LibEntry>): LibEntry => ({ titleId: "x", kind: "anime", status: "watching", progress: 0, favorite: false, updatedAt: "", ...p });

describe("library rules", () => {
  it("continue adds one episode", () => {
    expect(continueEntry(bocchi, entry({ progress: 3 })).progress).toBe(4);
  });
  it("reaching the final episode marks completed", () => {
    expect(continueEntry(bocchi, entry({ progress: 11 })).status).toBe("completed");
  });
  it("continuing a planned manga moves it to reading", () => {
    expect(continueEntry(op, entry({ kind: "manga", status: "plan" })).status).toBe("reading");
  });
  it("progress cannot exceed episode count", () => {
    expect(clampProgress(bocchi, 50)).toBe(12);
  });
  it("anime has 5 lists, manga has 4", () => {
    expect(STATUS_OPTIONS.anime).toHaveLength(5);
    expect(STATUS_OPTIONS.manga).toHaveLength(4);
  });
});
