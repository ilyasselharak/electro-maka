import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { RichText } from "@/components/ui/rich-text";
import { isLocale, localePath } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { absoluteUrl, SITE } from "@/lib/site";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap, getPosts, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/guides/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const p = (await getPosts()).find((x) => x.slug === slug);
  if (!p) notFound();
  return pageMetadata({ locale, path: `/guides/${p.slug}`, title: p.title[locale], description: p.excerpt[locale], image: p.cover, type: "article" });
}

export default function GuidePage(props: PageProps<"/[lang]/guides/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x pt-[calc(var(--header-h)+2.25rem)]"><div className="skeleton h-96" /></div>}>
      <Guide {...props} />
    </Suspense>
  );
}

async function Guide({ params }: PageProps<"/[lang]/guides/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [posts, boot, products] = await Promise.all([getPosts(), getBootstrap(), getProducts()]);
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = products.filter((x) => x.category === p.category).slice(0, 4);
  const cat = boot.categories.find((c) => c.slug === p.category);
  return (
    <article className="pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title[locale],
          description: p.excerpt[locale],
          image: absoluteUrl(p.cover),
          datePublished: new Date(p.publishedAt).toISOString(),
          inLanguage: locale === "ar" ? "ar-MA" : "fr-MA",
          author: { "@type": "Organization", name: SITE.name },
          publisher: { "@id": `${SITE.url}/#organization` },
          mainEntityOfPage: absoluteUrl(localePath(locale, `/guides/${p.slug}`)),
        }}
      />
      <div className="container-x">
        <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.nav.guides, path: "/guides" }, { name: p.title[locale], path: `/guides/${p.slug}` }]} />
        <header className="mt-8 grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h1 className="text-headline font-semibold text-navy">{p.title[locale]}</h1>
          <p className="mt-5 max-w-[56ch] text-[1.15rem] leading-relaxed text-ink-600">{p.excerpt[locale]}</p>
            <p className="label mt-4">{p.readingMinutes} {dict.home.minutes}</p>
          </div>
          <div className={`relative aspect-[4/3] overflow-hidden rounded-[6px] ${p.cover.startsWith("/images/atelier/") ? "plaque" : "border border-line bg-white"}`}>
          <Image src={p.cover} alt="" fill preload sizes="(max-width: 1024px) 100vw, 42vw" className="object-contain p-4" />
          </div>
        </header>
        <div className="prose-maka mt-12 max-w-[68ch] text-[1.08rem]">
          <RichText text={p.body[locale]} />
        </div>
        {cat && (
          <p className="mt-8">
            <Link href={localePath(locale, `/categorie/${cat.slug}`)} className="font-semibold text-cobalt hover:underline">{fill(dict.inside.shop, { c: cat.name[locale] })}</Link>
          </p>
        )}
      </div>
      {related.length > 0 && (
        <section className="container-x mt-24">
          <h2 className="mb-10 text-title font-semibold text-navy">{dict.product.related}</h2>
          <ProductGrid products={related} brands={boot.brands} whatsapp={boot.settings.whatsapp} listName={`guide_${p.slug}`} rail />
        </section>
      )}
    </article>
  );
}
