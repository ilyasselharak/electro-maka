import type { Metadata } from "next";
import { InsideStory } from "@/components/atelier/hero";
import { ShopHero } from "@/components/home/shop-hero";
import { BrandsSection, CategoryIndex, CollectionsSection, GuidesSection, InsideSection, NewsletterSection, ProductSection, ServicesSection, type CategoryStat } from "@/components/home/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { rankBrands } from "@/lib/brand-text";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { genuineDiscount } from "@/lib/money";
import { organizationLd, websiteLd } from "@/lib/structured-data";
import { getBootstrap, getPosts, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

/** Locale-specific shell (ar/fr are both prerendered at build): allowed to block on navigation. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/", title: dict.meta.homeTitle, absoluteTitle: true, description: dict.meta.homeDescription });
}

export default async function HomePage() {
  const lang = await getLocale();
  const dict = getDictionary(lang);
  const [boot, products, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const stats = products.reduce<Record<string, CategoryStat>>((m, p) => {
    const s = m[p.category];
    m[p.category] = { count: (s?.count ?? 0) + 1, from: Math.min(s?.from ?? Infinity, p.price) };
    return m;
  }, {});
  const base = { locale: lang, dict };
  const shop = { ...base, brands: boot.brands, whatsapp: boot.settings.whatsapp, cod: boot.settings.codEnabled };
  const pick = (f: (p: (typeof products)[number]) => unknown) => products.filter(f).slice(0, 8);

  const render: Record<string, React.ReactNode> = {
    hero: <ShopHero key="hero" {...base} products={products} categories={boot.categories} brands={boot.brands} settings={boot.settings} />,
    categories: <CategoryIndex key="categories" {...base} categories={boot.categories} stats={stats} />,
    featured: <ProductSection key="featured" {...shop} title={dict.home.featuredTitle} products={pick((p) => p.featured)} listName="featured" viewAll="/boutique" />,
    inside: (
      <div key="inside">
        <InsideStory />
        <InsideSection {...base} categories={boot.categories} />
      </div>
    ),
    collections: <CollectionsSection key="collections" {...base} collections={boot.collections} products={products} />,
    bestsellers: <ProductSection key="bestsellers" {...shop} title={dict.home.bestSellersTitle} products={pick((p) => p.bestSeller)} listName="best_sellers" />,
    new: <ProductSection key="new" {...shop} title={dict.home.newArrivalsTitle} products={pick((p) => p.isNew)} listName="new_arrivals" viewAll="/boutique?sort=new" />,
    offers: <ProductSection key="offers" {...shop} title={dict.home.offersTitle} text={dict.home.offersText} products={pick((p) => genuineDiscount(p.price, p.compareAtPrice))} listName="offers" viewAll="/offres" />,
    guides: <GuidesSection key="guides" {...base} posts={posts} />,
    brands: <BrandsSection key="brands" {...base} brands={rankBrands(boot.brands, products).slice(0, 18)} />,
    services: <ServicesSection key="services" {...base} whatsapp={boot.settings.whatsapp} cod={boot.settings.codEnabled} />,
    newsletter: <NewsletterSection key="newsletter" {...base} />,
  };

  const order = boot.homeSections.length ? boot.homeSections.filter((s) => s.enabled).map((s) => s.key) : Object.keys(render).filter((k) => k !== "newsletter");
  return (
    <div className="pt-[var(--header-h)]">
      <JsonLd data={[organizationLd(boot.settings), websiteLd(lang)]} />
      {/* The page must keep its h1 even when the hero is switched off in Admin. */}
      {!order.includes("hero") && <h1 className="container-x pt-12 text-display font-semibold text-ink">{dict.shop.title}</h1>}
      {order.map((k) => render[k])}
    </div>
  );
}
