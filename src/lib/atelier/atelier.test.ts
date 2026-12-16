import { describe, expect, test } from "vitest";
import { catalogCategories } from "@/data/catalog/categories";
import markers from "@/data/atelier-markers.json";
import { MACHINES, machineForCategory } from "./machines";
import { activePart, HOLD, partOpen, partProgress, phaseOf } from "./timeline";

describe("exploded drawing timeline", () => {
  const n = 7;
  test("closed at both ends, fully open in the hold", () => {
    for (let i = 0; i < n; i++) {
      expect(partOpen(0, i, n)).toBe(0);
      expect(partOpen(1, i, n)).toBe(0);
      expect(partOpen(HOLD, i, n)).toBe(1);
    }
  });
  test("each jump lands on its own part, already out", () => {
    for (let i = 0; i < n; i++) {
      expect(activePart(partProgress(i, n), n)).toBe(i);
      expect(partOpen(partProgress(i, n), i, n)).toBeGreaterThan(0.99);
    }
  });
  test("phases", () => {
    expect([0, 0.3, HOLD, 0.95].map(phaseOf)).toEqual(["closed", "part", "open", "closing"]);
    expect(activePart(0, n)).toBeNull();
    expect(activePart(HOLD, n)).toBeNull();
  });
});

describe("machines", () => {
  const all = Object.values(MACHINES);
  test("every part is explained in both languages, in one short sentence", () => {
    for (const p of all.flatMap((m) => m.parts))
      for (const l of ["fr", "ar"] as const) {
        expect(p.name[l].length).toBeGreaterThan(2);
        expect(p.text[l].length).toBeGreaterThan(20);
        expect(p.text[l].length, p.text[l]).toBeLessThanOrEqual(110);
      }
  });
  test("each drawing belongs to a real category and has one marker per part", () => {
    const slugs = new Set<string>(catalogCategories.map((c) => c.slug));
    for (const m of all) {
      for (const c of m.categories) expect(slugs.has(c)).toBe(true);
      expect(Object.keys((markers as Record<string, object>)[m.id]).sort()).toEqual(m.parts.map((p) => p.id).sort());
    }
    expect(machineForCategory("climatiseurs")?.id).toBe("ac");
    expect(machineForCategory("tv-multimedia")).toBeNull();
  });
});
