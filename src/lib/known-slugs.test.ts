import { describe, expect, test } from "vitest";
import { detailRoute, isUnknownSlug, type KnownSlugs } from "./known-slugs";

const known: KnownSlugs = {
  categorie: new Set(["refrigerateurs"]),
  marques: new Set(["lg"]),
  guides: new Set(["no-frost-ou-froid-statique"]),
  produit: new Set(["bouilloire-k17"]),
};

describe("detailRoute", () => {
  test("matches the four detail routes (locale-neutral path)", () => {
    expect(detailRoute("/categorie/refrigerateurs")).toEqual({ kind: "categorie", slug: "refrigerateurs" });
    expect(detailRoute("/marques/lg/")).toEqual({ kind: "marques", slug: "lg" });
    expect(detailRoute("/guides/x")).toEqual({ kind: "guides", slug: "x" });
    expect(detailRoute("/produit/%D8%AB")).toEqual({ kind: "produit", slug: "ث" });
  });
  test("ignores listings, deeper paths and other routes", () => {
    expect(detailRoute("/categorie")).toBeNull();
    expect(detailRoute("/marques")).toBeNull();
    expect(detailRoute("/categorie/a/b")).toBeNull();
    expect(detailRoute("/boutique")).toBeNull();
    expect(detailRoute("/")).toBeNull();
  });
  test("malformed escape does not throw", () => {
    expect(detailRoute("/produit/%E0%A4%A")).toEqual({ kind: "produit", slug: "%E0%A4%A" });
  });
});

describe("isUnknownSlug", () => {
  test("known slugs pass, unknown slugs are refused", () => {
    expect(isUnknownSlug(known, { kind: "categorie", slug: "refrigerateurs" })).toBe(false);
    expect(isUnknownSlug(known, { kind: "categorie", slug: "zz-test" })).toBe(true);
    expect(isUnknownSlug(known, { kind: "marques", slug: "refrigerateurs" })).toBe(true);
    expect(isUnknownSlug(known, { kind: "produit", slug: "bouilloire-k17" })).toBe(false);
  });
  test("fails open when the list is not loaded", () => {
    expect(isUnknownSlug(null, { kind: "guides", slug: "anything" })).toBe(false);
  });
});
