import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { buttonClass } from "@/components/ui/button";
import { MACHINES } from "@/lib/atelier/machines";
import { isRealPhone } from "@/lib/contact";
import { localePath, type Locale } from "@/lib/i18n/config";
import { fill, isFew, type Dictionary } from "@/lib/i18n/dictionaries";
import { formatMAD } from "@/lib/money";
import type { BlogPost, Brand, Category, Collection, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

type Base = { locale: Locale; dict: Dictionary };
export type CategoryStat = { count: number; from: number };

const more = "shrink-0 font-semibold text-cobalt underline decoration-cobalt/35 underline-offset-[0.32em] hover:decoration-cobalt";

function Head({ title, text, action }: { title: string; text?: string; action?: { label: string; href: string } }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 sm:mb-10">
      <div>
        <h2 className="text-headline font-semibold text-navy">{title}</h2>
        {text && <p className="mt-3 max-w-[56ch] text-[1.05rem] leading-relaxed text-ink-600">{text}</p>}
      </div>
      {action && (
        <Link href={action.href} className={more}>
          {action.label}
        </Link>
      )}
    </div>
  );
}

export const countLabel = (n: number, dict: Dictionary) => (n === 1 ? dict.home.product1 : `${n} ${isFew(n) ? dict.home.productsFew : dict.home.products}`);

/** The departments laid out like the parts table of a manual: ruled cells, whole photo, name, count, first price. */
export function CategoryIndex({ locale, dict, categories, stats }: Base & { categories: Category[]; stats: Record<string, CategoryStat> }) {
  const shown = categories.filter((c) => stats[c.slug]?.count);
  if (!shown.length) return null;
  const total = shown.reduce((n, c) => n + stats[c.slug].count, 0);
  return (
    <section className="container-x py-16 sm:py-24">
      <Head title={dict.home.categories} text={fill(dict.home.categoriesText, { c: shown.length, n: total })} />
      <ul className="grid grid-cols-2 border-s border-t border-line bg-white sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((c) => (
          <li key={c.slug} className="border-b border-e border-line">
            <Link href={localePath(locale, `/categorie/${c.slug}`)} className="group flex h-full flex-col p-3 transition-colors hover:bg-cobalt sm:p-4">
              <span className="relative block aspect-square w-full bg-white">
                <Image src={c.image} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 15vw" className="object-contain p-2" />
              </span>
              <span className="mt-3 block font-semibold leading-snug text-navy group-hover:text-porcelain">{c.name[locale]}</span>
              <span className="mt-1 block text-[0.85rem] text-ink-600 group-hover:text-porcelain/85">
                {countLabel(stats[c.slug].count, dict)}
                {locale === "ar" ? "، " : ", "}
                {fill(dict.home.from, { price: formatMAD(stats[c.slug].from, locale) })}
              </span>
            </Link>
          </li>
        ))}
        {shown.length % 6 === 5 && (
          <li className="border-b border-e border-line bg-cobalt">
            <Link href={localePath(locale, "/boutique")} className="on-cobalt flex h-full min-h-40 items-end p-4 text-[1.25rem] font-semibold leading-tight text-porcelain hover:bg-cobalt-700">
              {dict.nav.allProducts}
            </Link>
          </li>
        )}
      </ul>
    </section>
  );
}

export function ProductSection({ locale, dict, title, text, products, brands, whatsapp, listName, viewAll }: Base & { title: string; text?: string; products: Product[]; brands: Brand[]; whatsapp: string; listName: string; viewAll?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-x py-12 sm:py-16">
      <Head title={title} text={text} action={viewAll ? { label: dict.home.viewAll, href: localePath(locale, viewAll) } : undefined} />
      <ProductGrid products={products} brands={brands} whatsapp={whatsapp} listName={listName} rail />
    </section>
  );
}

/** The other opened appliances. Posters only: the live drawings are on the category pages. */
export function InsideSection({ locale, dict, categories }: Base & { categories: Category[] }) {
  const list = [MACHINES.ac, MACHINES.fridge, MACHINES.heater];
  return (
    <section className="on-cobalt my-10 bg-cobalt py-16 text-porcelain sm:my-14 sm:py-24">
      <div className="container-x">
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <h2 className="text-headline font-semibold">{dict.home.insideTitle}</h2>
          <p className="max-w-[52ch] text-[1.05rem] leading-relaxed text-porcelain/90">{dict.home.insideText}</p>
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3">
          {list.map((m) => {
            const c = categories.find((x) => m.categories.includes(x.slug));
            return (
              <li key={m.id} className="flex flex-col">
                <Image src={`/images/atelier/${m.id}-open.webp`} alt={`${m.title[locale]} : ${dict.inside.view}`} width={900} height={900} sizes="(max-width: 768px) 92vw, 31vw" className="aspect-square w-full object-contain" />
                <h3 className="mt-5 text-title font-semibold">{m.title[locale]}</h3>
                <p className="mb-5 mt-2 leading-relaxed text-porcelain/90">{m.intro[locale]}</p>
                {c && (
                  <Link href={localePath(locale, `/categorie/${c.slug}`)} className={buttonClass("onCobalt", "md", "mt-auto self-start")}>
                    {c.name[locale]}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-10 text-[0.85rem] text-porcelain/80">{dict.inside.note}</p>
      </div>
    </section>
  );
}

export function CollectionsSection({ locale, dict, collections, products }: Base & { collections: Collection[]; products: Product[] }) {
  const shown = collections.map((c) => ({ c, items: products.filter((p) => p.collections?.includes(c.slug)) })).filter((x) => x.items.length);
  if (!shown.length) return null;
  return (
    <section className="container-x py-12 sm:py-16">
      <Head title={dict.home.collectionsTitle} />
      <ul className="grid gap-4 lg:grid-cols-3">
        {shown.map(({ c, items }) => (
          <li key={c.slug}>
            <Link href={`${localePath(locale, "/boutique")}?collection=${c.slug}`} className="group grid h-full grid-cols-[1fr_38%] overflow-hidden rounded-[6px] border border-line bg-white hover:border-cobalt">
              <span className="flex flex-col p-5 sm:p-6">
                <span className="text-title font-semibold text-navy group-hover:text-cobalt">{c.title[locale]}</span>
                <span className="mt-2 text-ink-600">{c.text[locale]}</span>
                <span className="mt-auto pt-5 text-[0.9rem] font-medium text-cobalt">{countLabel(items.length, dict)}</span>
              </span>
              <span className="relative min-h-44">
                <Image src={items[0].images[0]?.src ?? c.image} alt="" fill sizes="(max-width: 1024px) 35vw, 12vw" className="object-contain p-3" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BrandsSection({ locale, dict, brands }: Base & { brands: Brand[] }) {
  if (!brands.length) return null;
  return (
    <section className="container-x py-12 sm:py-16">
      <Head title={dict.home.brandsTitle} action={{ label: dict.home.viewAll, href: localePath(locale, "/marques") }} />
      <ul className="flex flex-wrap gap-x-8 gap-y-1 border-y border-line-strong py-6 sm:gap-x-12" dir="ltr">
        {brands.map((b) => (
          <li key={b.slug}>
            <Link href={localePath(locale, `/marques/${b.slug}`)} className="font-wide block py-2 text-[1.3rem] font-semibold text-navy hover:text-cobalt sm:text-[1.7rem]">
              {b.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function GuidesSection({ locale, dict, posts }: Base & { posts: BlogPost[] }) {
  if (!posts.length) return null;
  return (
    <section className="container-x py-12 sm:py-16">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 className="text-headline font-semibold text-navy">{dict.home.guidesTitle}</h2>
          <p className="mt-3 max-w-[42ch] text-[1.05rem] leading-relaxed text-ink-600">{dict.home.guidesText}</p>
          <Link href={localePath(locale, "/guides")} className={cn(more, "mt-5 inline-block")}>
            {dict.home.guides}
          </Link>
        </div>
        <ul className="border-t border-line-strong">
          {posts.slice(0, 4).map((p) => (
            <li key={p.slug} className="border-b border-line">
              <Link href={localePath(locale, `/guides/${p.slug}`)} className="group block py-5">
                <h3 className="text-[1.2rem] font-semibold leading-snug text-navy group-hover:text-cobalt">{p.title[locale]}</h3>
                <p className="mt-1.5 max-w-[64ch] leading-relaxed text-ink-600">{p.excerpt[locale]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ServicesSection({ locale, dict, whatsapp, cod }: Base & { whatsapp: string; cod: boolean }) {
  const services = dict.services.filter((_, i) => (i !== 0 || cod) && (i !== 3 || isRealPhone(whatsapp)));
  return (
    <section className="mt-10 border-t border-line bg-porcelain-200" aria-label={dict.home.services}>
      <ul className="container-x grid gap-x-12 gap-y-8 py-12 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
        {services.map((s) => (
          <li key={s.t}>
            <p className="text-[1.15rem] font-semibold text-navy">{s.t}</p>
            <p className="mt-1.5 max-w-[40ch] leading-relaxed text-ink-600">{s.d}</p>
          </li>
        ))}
        <li className="sm:self-center">
          <Link href={localePath(locale, "/livraison-garantie")} className={more}>
            {dict.footer.delivery}
          </Link>
        </li>
      </ul>
    </section>
  );
}

export function NewsletterSection({ dict }: Base) {
  return (
    <section className="container-x grid gap-8 py-16 lg:grid-cols-2 lg:items-end">
      <h2 className="text-headline font-semibold text-navy">{dict.home.newsletterTitle}</h2>
      <div className="w-full max-w-lg lg:justify-self-end">
        <NewsletterForm />
      </div>
    </section>
  );
}
