import { describe, expect, it } from "vitest";
import { isAllowed, isValidPin } from "@/lib/content-rating";
import { DEFAULT_PREFS } from "@/lib/preferences-defaults";
import { CATALOG } from "@/lib/catalog";

describe("content filter", () => {
  it("defaults to All ages", () => {
    expect(DEFAULT_PREFS.contentLevel).toBe("all");
  });
  it("All ages hides mature titles", () => {
    expect(isAllowed("mature", "all")).toBe(false);
  });
  it("Teen filter hides adults-only titles", () => {
    expect(isAllowed("adult", "teen")).toBe(false);
  });
  it("Mature 17+ allows teen titles", () => {
    expect(isAllowed("teen", "mature")).toBe(true);
  });
  it("every demo title has a sample rating source", () => {
    expect(CATALOG.every((t) => t.ratingSource === "sample")).toBe(true);
  });
  it("PIN must be 4–8 digits", () => {
    expect(isValidPin("123")).toBe(false);
    expect(isValidPin("1234")).toBe(true);
  });
});
