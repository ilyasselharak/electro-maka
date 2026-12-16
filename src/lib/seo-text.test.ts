import { describe, expect, test } from "vitest";
import { locales } from "./i18n/config";
import { buildMetadata } from "./seo";
import {
  applySeoOverride,
  canonicalPage,
  cutAtWord,
  DESC_MAX,
  DESC_MIN,
  findSeoOverride,
  fitTitle,
  nameHasModel,
  normalizeSeoPath,
  pagedTitle,
  productDescription,
  productLabel,
  productTitle,
  TITLE_MAX,
  type ProductSeoInput,
} from "./seo-text";

/** Invented record for these tests only. The shipped catalogue is checked in data/catalog/catalog.test.ts. */
const kettle: ProductSeoInput = {
  name: { fr: "Bouilloire K17", ar: "غلاية K17" },
  short: { fr: "1,7 L, 2200 W, arrêt automatique et socle pivotant", ar: "1.7 لتر، 2200 واط، توقف تلقائي وقاعدة دوارة" },
  modelRef: "K17",
  brandName: "Marque Test",
  price: 590,
  warrantyMonths: 24,
};

describe("cutAtWord", () => {
  test("never cuts mid-word", () => {
    expect(cutAtWord("Réfrigérateur multiportes", 18)).toBe("Réfrigérateur");
    expect(cutAtWord("un deux trois", 9, true)).toBe("un deux…");
    expect(cutAtWord("court", 10)).toBe("court");
  });
});

describe("model reference", () => {
  test("detects the model already in the name, variants included", () => {
    expect(nameHasModel("Bouilloire K17", "K17")).toBe(true);
    expect(nameHasModel("Réfrigérateur NF640 Édition Bleue", "NF640-BL")).toBe(true);
    expect(nameHasModel("Barre de son SB2.1", "SB21")).toBe(true);
    expect(nameHasModel("Congélateur coffre NC300", "NC300C")).toBe(true);
    expect(nameHasModel("Bouilloire inox", "K17")).toBe(false);
  });
  test("label adds the brand, not a repeated model", () => {
    expect(productLabel(kettle, "fr")).toBe("Bouilloire K17 Marque Test");
    expect(productLabel({ ...kettle, name: { fr: "Bouilloire inox", ar: "غلاية" } }, "fr")).toBe("Bouilloire inox K17 Marque Test");
  });
});

describe("productTitle", () => {
  test("K17 example", () => {
    expect(productTitle(kettle, "fr")).toBe("Bouilloire K17 Marque Test – prix Maroc · Electro Maka");
    expect(productTitle(kettle, "ar")).toBe("غلاية K17 Marque Test – السعر في المغرب · Electro Maka");
  });
  test("drops store name, then price phrase, when too long", () => {
    const mid = { ...kettle, name: { fr: "Réfrigérateur multiportes inox NF640", ar: "x" }, modelRef: "NF640", brandName: "Marque" };
    expect(productTitle(mid, "fr")).toBe("Réfrigérateur multiportes inox NF640 Marque – prix Maroc");
    const long = { ...mid, name: { fr: "Réfrigérateur américain multiportes NF640", ar: "x" } };
    expect(productTitle(long, "fr")).toBe("Réfrigérateur américain multiportes NF640 Marque");
    const longer = { ...long, name: { fr: "Réfrigérateur américain multiportes inox NF640 No Frost", ar: "x" } };
    expect(productTitle(longer, "fr")).toBe("Réfrigérateur américain multiportes inox NF640 No Frost");
    const huge = { ...long, name: { fr: "Réfrigérateur américain multiportes inox brossé NF640 No Frost total", ar: "x" } };
    const t = productTitle(huge, "fr");
    expect(t.length).toBeLessThanOrEqual(TITLE_MAX);
    expect(huge.name.fr.startsWith(t) && huge.name.fr[t.length] === " ").toBe(true);
  });
});

describe("productDescription", () => {
  test("K17 example (FR)", () => {
    const d = productDescription(kettle, "fr");
    expect(d).toBe("Bouilloire K17 Marque Test – 1,7 L, 2200 W, arrêt automatique et socle pivotant. Livraison au Maroc, paiement à la réception.");
  });
  test.each(locales)("length and no invented promise (%s)", (locale) => {
    const d = productDescription(kettle, locale);
    expect(d.length).toBeGreaterThanOrEqual(DESC_MIN - 30);
    expect(d.length).toBeLessThanOrEqual(DESC_MAX);
    expect(d).not.toMatch(/24.?(h|72)|gratuit|partout|مجاني/);
  });
  test("no price when the record has none", () => {
    const d = productDescription({ ...kettle, price: null }, "fr");
    expect(d).not.toMatch(/Prix|DH/);
    expect(d.length).toBeLessThanOrEqual(DESC_MAX);
  });
  test("long benefit is cut at a word boundary and stays ≤160", () => {
    const long = { ...kettle, short: { fr: "Une bouilloire ".repeat(20), ar: "غلاية ".repeat(30) } };
    for (const l of locales) {
      const d = productDescription(long, l);
      expect(d.length).toBeLessThanOrEqual(DESC_MAX);
      expect(d).toMatch(/… /);
    }
  });
});

describe("admin overrides", () => {
  const overrides = [
    { path: "/produit/bouilloire-k17", title: { fr: "Bouilloire K17 – titre admin", ar: "" }, description: { fr: "", ar: "وصف" }, noindex: false },
    { path: "/fr/boutique/", noindex: true },
  ];
  test("paths are locale-neutral", () => {
    expect(normalizeSeoPath("/fr/boutique/?page=2")).toBe("/boutique");
    expect(normalizeSeoPath("/fr")).toBe("/");
    expect(normalizeSeoPath("/ar/produit/x")).toBe("/produit/x");
    expect(normalizeSeoPath("/français")).toBe("/français");
    expect(findSeoOverride(overrides, "/boutique")?.noindex).toBe(true);
  });
  test("override fields win, empty ones fall back", () => {
    const base = { title: "Fallback", description: "Desc", absoluteTitle: true };
    const o = findSeoOverride(overrides, "/produit/bouilloire-k17");
    expect(applySeoOverride(base, o, "fr")).toEqual({ title: "Bouilloire K17 – titre admin", description: "Desc", noindex: false, absoluteTitle: false });
    expect(applySeoOverride(base, o, "ar")).toEqual({ title: "Fallback", description: "وصف", noindex: false, absoluteTitle: true });
    expect(applySeoOverride(base, undefined, "fr")).toBe(base);
  });
  test("admin noindex adds noindex but never removes the page's own", () => {
    expect(applySeoOverride({ title: "t", description: "d" }, findSeoOverride(overrides, "/boutique"), "fr").noindex).toBe(true);
    expect(applySeoOverride({ title: "t", description: "d", noindex: true }, { path: "/x", noindex: false }, "fr").noindex).toBe(true);
  });
});

describe("pagination canonical", () => {
  test("canonicalPage", () => {
    expect(canonicalPage({}, 34, 24)).toBe(1);
    expect(canonicalPage({ page: "2" }, 34, 24)).toBe(2);
    expect(canonicalPage({ page: "9" }, 34, 24)).toBe(2);
    expect(canonicalPage({ page: "abc" }, 34, 24)).toBe(1);
    expect(canonicalPage({ page: "2", brand: "lg" }, 34, 24)).toBe(1);
  });
  test("buildMetadata self-canonical and hreflang include ?page=N", () => {
    const m = buildMetadata({ locale: "fr", path: "/boutique", title: "t", description: "d", page: 2 });
    expect(String(m.alternates?.canonical)).toMatch(/\/fr\/boutique\?page=2$/);
    const langs = m.alternates?.languages as Record<string, string>;
    expect(langs["ar-MA"]).toMatch(/[^r]\/boutique\?page=2$/);
    expect(langs["fr-MA"]).toMatch(/\/fr\/boutique\?page=2$/);
    const p1 = buildMetadata({ locale: "ar", path: "/boutique", title: "t", description: "d", page: 1 });
    expect(String(p1.alternates?.canonical)).toMatch(/\/boutique$/);
  });
  test("absolute title skips the layout template", () => {
    expect(buildMetadata({ locale: "fr", path: "/", title: "T", description: "d", absoluteTitle: true }).title).toEqual({ absolute: "T" });
    expect(buildMetadata({ locale: "fr", path: "/", title: "T", description: "d" }).title).toBe("T");
  });
  test("pagedTitle", () => {
    expect(pagedTitle("Boutique", 1, "fr")).toBe("Boutique");
    expect(pagedTitle("Boutique", 2, "fr")).toBe("Boutique – page 2");
    expect(pagedTitle("المتجر", 3, "ar")).toBe("المتجر – الصفحة 3");
  });
});

describe("fitTitle", () => {
  test("keeps the store suffix when the rendered title fits in 60", () => {
    expect(fitTitle("Fours au meilleur prix au Maroc")).toEqual({ title: "Fours au meilleur prix au Maroc", absoluteTitle: false });
  });
  test("drops the store suffix when it would push the title over 60", () => {
    const t = "Chauffage et climatisation au meilleur prix au Maroc"; // 52 + " · Electro Maka" = 61
    expect(fitTitle(t)).toEqual({ title: t, absoluteTitle: true });
  });
  test("leaves titles that are too long on their own unchanged (no cut)", () => {
    const t = "Tout l'électroménager — réfrigérateurs, lave-linge, fours, climatiseurs";
    expect(fitTitle(t)).toEqual({ title: t, absoluteTitle: false });
  });
  test("an absolute title stays absolute", () => {
    expect(fitTitle("T", true)).toEqual({ title: "T", absoluteTitle: true });
  });
});
