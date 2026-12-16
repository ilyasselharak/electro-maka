import type { MetadataRoute } from "next";
import { BRAND_INDEX_MIN } from "@/lib/brand-text";
import { localePath } from "@/lib/i18n/config";
import { genuineDiscount } from "@/lib/money";
import { absoluteUrl } from "@/lib/site";
import { getBootstrap, getPosts, getProducts } from "@/server/catalog";

/** Dynamic XML sitemap: every public URL in both languages with reciprocal hreflang. Brands below the index minimum and an empty offers page are noindex, so they are left out. */
/** Last edit of the pages whose text lives in the code. Change it when you change them. */
const TEXT_UPDATED = Date.parse("2026-12-16");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [boot, products, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const entry = (path: string, lastModified?: number, priority = 0.6, images?: string[]): MetadataRoute.Sitemap => {
    const languages = { "ar-MA": absoluteUrl(localePath("ar", path)), "fr-MA": absoluteUrl(localePath("fr", path)), "x-default": absoluteUrl(localePath("ar", path)) };
    return (["ar", "fr"] as const).map((l) => ({
      url: absoluteUrl(localePath(l, path)),
      lastModified: new Date(lastModified || TEXT_UPDATED),
      changeFrequency: "weekly" as const,
      priority,
      alternates: { languages },
      images: images?.map((i) => absoluteUrl(i)),
    }));
  };
  const latest = (list: { updatedAt: number }[]) => (list.length ? Math.max(...list.map((p) => p.updatedAt)) : undefined);
  const hasOffers = products.some((p) => genuineDiscount(p.price, p.compareAtPrice));
  const brands = boot.brands.map((b) => ({ slug: b.slug, items: products.filter((p) => p.brand === b.slug) })).filter((b) => b.items.length >= BRAND_INDEX_MIN);
  return [
    ...entry("/", latest(products), 1, ["/images/atelier/washer-closed.webp", "/images/atelier/washer-open.webp"]),
    ...entry("/boutique", latest(products), 0.8),
    ...(hasOffers ? entry("/offres", latest(products), 0.7) : []),
    ...entry("/voir-dedans", TEXT_UPDATED, 0.6, ["washer", "ac", "fridge", "heater"].map((m) => `/images/atelier/${m}-open.webp`)),
    ...entry("/marques", latest(products), 0.5),
    ...entry("/guides", posts.length ? Math.max(...posts.map((p) => p.publishedAt)) : undefined, 0.6),
    ...entry("/livraison-garantie", TEXT_UPDATED, 0.4),
    ...boot.categories.flatMap((c) => entry(`/categorie/${c.slug}`, latest(products.filter((p) => p.category === c.slug)), 0.8, [c.image])),
    ...brands.flatMap((b) => entry(`/marques/${b.slug}`, latest(b.items), 0.5)),
    ...products.flatMap((p) => entry(`/produit/${p.slug}`, p.updatedAt, 0.9, p.images.slice(0, 2).map((i) => i.src))),
    ...posts.flatMap((p) => entry(`/guides/${p.slug}`, p.publishedAt, 0.6, [p.cover])),
  ];
}
