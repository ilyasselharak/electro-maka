import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CatalogResults, CatalogSkeleton, PageIntro } from "@/components/catalog/catalog-view";
import { isLocale, localePath } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { JsonLd } from "@/components/seo/json-ld";
import { RichText } from "@/components/ui/rich-text";
import { PAGE_SIZE, parseFilters } from "@/lib/catalog-filter";
import { ExplodedFigure } from "@/components/atelier/figure";
import { machineForCategory } from "@/lib/atelier/machines";
import { itemListLd } from "@/lib/structured-data";
import { truncate } from "@/lib/seo";
import { canonicalPage } from "@/lib/seo-text";
import { getBootstrap, getCategory, getPosts, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateStaticParams() {
  const { categories } = await getBootstrap();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/categorie/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const c = await getCategory(slug);
  if (!c) notFound();
  const title = locale === "ar" ? `${c.name.ar} في المغرب: الأثمنة والموديلات` : `${c.name.fr} au Maroc : prix et modèles`;
  const [sp, all] = await Promise.all([searchParams, getProducts()]);
  const page = canonicalPage(sp, all.filter((p) => p.category === c.slug).length, PAGE_SIZE);
  return pageMetadata({ locale, path: `/categorie/${c.slug}`, page, title, description: truncate(c.description[locale], 160), image: c.image });
}

export default function CategoryPage(props: PageProps<"/[lang]/categorie/[slug]">) {
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <Suspense fallback={<><div className="skeleton h-3 w-48" /><div className="skeleton mb-12 mt-10 h-24" /><CatalogSkeleton /></>}>
        <Category {...props} />
      </Suspense>
    </div>
  );
}

async function Category({ params, searchParams }: PageProps<"/[lang]/categorie/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, all, posts] = await Promise.all([getBootstrap(), getProducts(), getPosts()]);
  const c = boot.categories.find((x) => x.slug === slug);
  if (!c) notFound();
  const products = all.filter((p) => p.category === c.slug);
  const guide = posts.find((p) => p.category === c.slug);
  const page = parseFilters(await searchParams).page;
  const advice = page === 1 ? c.guide?.[locale]?.trim() : "";
  const machine = page === 1 ? machineForCategory(c.slug) : null;
  const others = boot.categories.filter((x) => x.slug !== c.slug && Math.abs(x.order - c.order) <= 3).slice(0, 6);
  return (
    <>
      {products.length > 0 && <JsonLd data={itemListLd(c.name[locale], products.slice(0, PAGE_SIZE), locale)} />}
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.shop, path: "/boutique" }, { name: c.name[locale], path: `/categorie/${c.slug}` }]} />
      <div className="mt-8">
        <PageIntro title={c.name[locale]} text={c.description[locale]} />
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults products={products} searchParams={searchParams as Promise<Record<string, string>>} locale={locale} dict={dict} brands={boot.brands} whatsapp={boot.settings.whatsapp} attributeKeys={c.filters} basePath={`/categorie/${c.slug}`} listName={`category_${c.slug}`} />
      </Suspense>
      {machine && <ExplodedFigure machine={machine} className="mt-20 sm:mt-28" />}
      {advice && (
        <section className="mt-16 grid gap-6 border-t border-line pt-12 md:grid-cols-[1fr_2fr]" aria-labelledby="advice-title">
          <h2 id="advice-title" className="text-title font-semibold text-navy">{dict.catalog.advice}</h2>
          <div className="prose-maka max-w-2xl">
            <RichText text={advice} as="h3" />
          </div>
        </section>
      )}
      {guide && (
        <aside className="mt-16 grid gap-6 border-t border-line pt-12 md:grid-cols-[1fr_2fr]">
          <p className="label">{dict.home.guides}</p>
          <div>
            <Link href={localePath(locale, `/guides/${guide.slug}`)} className="text-title font-semibold text-navy hover:underline">{guide.title[locale]}</Link>
            <p className="mt-3 max-w-xl text-ink-600">{guide.excerpt[locale]}</p>
          </div>
        </aside>
      )}
      {others.length > 0 && (
        <nav className="mt-16 border-t border-line pt-10" aria-label={dict.nav.categories}>
          <p className="label">{dict.catalog.seeAlso}</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {others.map((x) => (
              <li key={x.slug}>
                <Link href={localePath(locale, `/categorie/${x.slug}`)} className="inline-flex h-11 items-center rounded-[4px] border border-line-strong bg-white px-4 text-[0.95rem] text-navy hover:border-cobalt hover:text-cobalt">{x.name[locale]}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
