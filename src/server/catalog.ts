import "server-only";
import { fetchQuery } from "convex/nextjs";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "../../convex/_generated/api";
import type { SearchDoc } from "@/lib/search";
import type { BlogPost, Brand, Category, Collection, DeliveryZone, HomeSection, Product, SiteSettings } from "@/lib/types";
import { convexUrl } from "./convex";

/**
 * Storefront data access. Reads the store's Convex deployment through Next's cache (tag "catalog",
 * refreshed every 5 minutes and on every admin save). There is no bundled fallback: a failed read
 * throws, so Next keeps serving the last good page instead of a price that may be out of date.
 */

export type Bootstrap = {
  categories: Category[];
  brands: Brand[];
  deliveryZones: DeliveryZone[];
  collections: Collection[];
  homeSections: (HomeSection & { items: string[] })[];
  settings: SiteSettings;
};

function life() {
  cacheTag("catalog");
  cacheLife({ stale: 60, revalidate: 300, expire: 86_400 });
}

function options() {
  if (!convexUrl) throw new Error("NEXT_PUBLIC_CONVEX_URL is missing: start the Convex deployment first (see README.md).");
  return { url: convexUrl };
}

export async function getBootstrap(): Promise<Bootstrap> {
  "use cache";
  life();
  return (await fetchQuery(api.catalog.bootstrap, {}, options())) as unknown as Bootstrap;
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  life();
  return (await fetchQuery(api.catalog.products, {}, options())) as Product[];
}

export type Review = { author: string; rating: number; text: string; locale: string; verified: boolean; createdAt: number };

export async function getProduct(slug: string): Promise<{ product: Product; reviews: Review[] } | null> {
  "use cache";
  life();
  return (await fetchQuery(api.catalog.product, { slug }, options())) as { product: Product; reviews: Review[] } | null;
}

export async function getSearchIndex(): Promise<SearchDoc[]> {
  "use cache";
  life();
  return fetchQuery(api.catalog.searchIndex, {}, options());
}

export async function getPosts(): Promise<BlogPost[]> {
  "use cache";
  life();
  return (await fetchQuery(api.catalog.posts, {}, options())) as BlogPost[];
}

export type SeoOverride = { path: string; title?: { fr: string; ar: string }; description?: { fr: string; ar: string }; noindex: boolean };

export async function getSeoOverrides(): Promise<SeoOverride[]> {
  "use cache";
  life();
  return (await fetchQuery(api.catalog.seoOverrides, {}, options())) as SeoOverride[];
}

// Derived helpers ------------------------------------------------------------------------------

export async function getCategory(slug: string) {
  const { categories } = await getBootstrap();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getBrand(slug: string) {
  const { brands } = await getBootstrap();
  return brands.find((b) => b.slug === slug) ?? null;
}
