import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import { refreshCard, writeProductChildren } from "./lib/products";
import { catalogBrands } from "../src/data/catalog/brands";
import { catalogCategories } from "../src/data/catalog/categories";
import { guides } from "../src/data/catalog/guides";
import { atelierGuides } from "../src/data/catalog/guides-atelier";
import productsJson from "../src/data/catalog/products.json";
import { defaultCollections, defaultHomeSections, defaultSettings, defaultZones } from "../src/data/store-defaults";
import type { Product } from "../src/lib/types";

/**
 * Fills a fresh database, in one step:
 *   npx convex run catalogImport:run
 *
 * Safe to run again: a row that exists (product by SKU, category, brand, guide, SEO text, city, home
 * section, settings) is left exactly as it is, so edits made in Admin are never overwritten. Orders,
 * customers and accounts are never touched.
 */
type ImportProduct = Omit<Product, "id" | "bestSeller" | "compareAtPrice" | "variants" | "updatedAt">;
const catalog = productsJson as unknown as ImportProduct[];
const BATCH = 12;

export const structure = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const added = { categories: 0, brands: 0, guides: 0, seo: 0, collections: 0, homeSections: 0, deliveryZones: 0, settings: 0 };

    const addSeo = async (path: string, meta: { title?: { fr: string; ar: string }; description?: { fr: string; ar: string } }) => {
      if (await ctx.db.query("seoMeta").withIndex("by_path", (q) => q.eq("path", path)).first()) return;
      await ctx.db.insert("seoMeta", { path, ...meta, noindex: false, updatedAt: now });
      added.seo++;
    };

    for (const { seo, ...c } of catalogCategories) {
      if (!(await ctx.db.query("categories").withIndex("by_slug", (q) => q.eq("slug", c.slug)).first())) {
        await ctx.db.insert("categories", { ...c, active: true });
        added.categories++;
      }
      await addSeo(`/categorie/${c.slug}`, seo);
    }
    for (const b of catalogBrands) {
      if (await ctx.db.query("brands").withIndex("by_slug", (q) => q.eq("slug", b.slug)).first()) continue;
      await ctx.db.insert("brands", { ...b, description: { fr: "", ar: "" }, active: true });
      added.brands++;
    }
    for (const g of guides) {
      if (await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", g.slug)).first()) continue;
      await ctx.db.insert("posts", { ...g, updatedAt: now });
      added.guides++;
    }
    for (const { seo, ...g } of atelierGuides) {
      if (!(await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", g.slug)).first())) {
        await ctx.db.insert("posts", { ...g, updatedAt: now });
        added.guides++;
      }
      await addSeo(`/guides/${g.slug}`, seo);
    }
    for (const [order, c] of defaultCollections.entries()) {
      if (await ctx.db.query("collections").withIndex("by_slug", (q) => q.eq("slug", c.slug)).first()) continue;
      await ctx.db.insert("collections", { ...c, active: true, order });
      added.collections++;
    }
    for (const s of defaultHomeSections) {
      if (await ctx.db.query("homeSections").withIndex("by_key", (q) => q.eq("key", s.key)).first()) continue;
      await ctx.db.insert("homeSections", s);
      added.homeSections++;
    }
    // Cities are seeded once: a city removed or renamed by the owner must not come back.
    if (!(await ctx.db.query("deliveryZones").first()))
      for (const [order, { id, ...z }] of defaultZones.entries()) {
        await ctx.db.insert("deliveryZones", { zoneId: id, ...z, order });
        added.deliveryZones++;
      }
    if (!(await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).first())) {
      await ctx.db.insert("settings", { key: "site", value: defaultSettings, updatedAt: now });
      added.settings++;
    }
    return added;
  },
});

export const batch = internalMutation({
  args: { offset: v.number() },
  handler: async (ctx, { offset }) => {
    let added = 0;
    for (const p of catalog.slice(offset, offset + BATCH)) {
      if (await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", p.sku)).first()) continue;
      const slugOwner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
      if (slugOwner) throw new Error(`Adresse déjà utilisée : ${p.slug} (${slugOwner.sku})`);
      const now = Date.now();
      const product: Product = { ...p, id: "", compareAtPrice: null, bestSeller: false, variants: [], updatedAt: now };
      const id = await ctx.db.insert("products", {
        slug: p.slug,
        sku: p.sku,
        modelRef: p.modelRef,
        brand: p.brand,
        category: p.category,
        price: p.price,
        compareAtPrice: null,
        status: p.status,
        isNew: p.isNew ?? false,
        bestSeller: false,
        featured: p.featured ?? false,
        collections: p.collections ?? [],
        attributes: p.attributes as Record<string, number | string>,
        dimensions: p.dimensions,
        warrantyMonths: p.warrantyMonths,
        searchText: "",
        updatedAt: now,
      });
      await writeProductChildren(ctx, id, product);
      await refreshCard(ctx, id);
      added++;
    }
    return added;
  },
});

/**
 * Re-applies the texts, specs, photos and address of ONE product after a correction in products.json:
 *   npx convex run catalogImport:correct '{"sku":"MAK-XXXXXX"}'
 * Price, stock, status and home flags are kept as they are in Admin. A changed address is redirected.
 */
export const correct = internalMutation({
  args: { sku: v.string() },
  handler: async (ctx, { sku }) => {
    const p = catalog.find((x) => x.sku === sku);
    const row = await ctx.db.query("products").withIndex("by_sku", (q) => q.eq("sku", sku)).first();
    if (!p || !row) throw new Error(`Produit introuvable : ${sku}`);
    const owner = await ctx.db.query("products").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
    if (owner && owner._id !== row._id) throw new Error(`Adresse déjà utilisée : ${p.slug}`);
    const stock = (await ctx.db.query("inventory").withIndex("by_product", (q) => q.eq("productId", row._id)).collect()).find((s) => s.sku === sku)?.stock ?? 0;
    const now = Date.now();
    await ctx.db.patch(row._id, {
      slug: p.slug,
      modelRef: p.modelRef,
      attributes: p.attributes as Record<string, number | string>,
      dimensions: p.dimensions,
      warrantyMonths: p.warrantyMonths,
      updatedAt: now,
    });
    await writeProductChildren(ctx, row._id, { ...p, id: "", stock, variants: [], updatedAt: now });
    await refreshCard(ctx, row._id);
    if (row.slug !== p.slug)
      for (const prefix of ["", "/fr"]) {
        const from = `${prefix}/produit/${row.slug}`;
        if (!(await ctx.db.query("redirects").withIndex("by_from", (q) => q.eq("from", from)).first()))
          await ctx.db.insert("redirects", { from, to: `${prefix}/produit/${p.slug}`, statusCode: 301 });
      }
    return { from: row.slug, to: p.slug, price: row.price, stock };
  },
});

type Report = { structure: Record<string, number>; products: number; total: number };

export const run = internalAction({
  args: {},
  handler: async (ctx): Promise<Report> => {
    const structureReport: Report["structure"] = await ctx.runMutation(internal.catalogImport.structure, {});
    let products = 0;
    for (let offset = 0; offset < catalog.length; offset += BATCH) products += await ctx.runMutation(internal.catalogImport.batch, { offset });
    return { structure: structureReport, products, total: catalog.length };
  },
});
