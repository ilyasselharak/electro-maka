import { Check, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/product/actions";
import { buttonClass } from "@/components/ui/button";
import { displayPhone, isRealPhone } from "@/lib/contact";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { genuineDiscount } from "@/lib/money";
import { MAD } from "@/components/product/price";
import type { Brand, Category, Product, SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = { locale: Locale; dict: Dictionary; products: Product[]; categories: Category[]; brands: Pick<Brand, "slug" | "name">[]; settings: SiteSettings };

/**
 * Home first screen, "Bon de livraison": what the shop is, real products with their DH price,
 * the cash-on-delivery stamp and WhatsApp, before anything else. The 3D story comes further down.
 * Everything shown comes from the store records: no delay, fee or city is invented.
 */
export function ShopHero({ locale, dict, products, categories, brands, settings }: Props) {
  const s = dict.shop;
  const href = (p: string) => localePath(locale, p);
  const wa = isRealPhone(settings.whatsapp) ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : null;
  const names = new Map(brands.map((b) => [b.slug, b.name]));
  const shown = categories.filter((c) => products.some((p) => p.category === c.slug));
  const picks = [...products.filter((p) => p.stock > 0 && p.bestSeller), ...products.filter((p) => p.stock > 0 && p.featured && !p.bestSeller)].slice(0, 8);
  const rail = picks.length >= 4 ? picks : products.filter((p) => p.stock > 0).slice(0, 8);

  return (
    <section aria-labelledby="home-title" className="pb-6 sm:pb-10">
      {/* Trust strip: one line, real facts only. */}
      <div className="border-b border-line bg-menthe text-[0.86rem] font-medium text-fes">
        <div className="container-x no-scrollbar flex h-9 items-center gap-5 overflow-x-auto whitespace-nowrap">
          {settings.codEnabled && (
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4" strokeWidth={2.4} aria-hidden /> {s.strip}
            </span>
          )}
          <span>{s.stripDelivery}</span>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1.5 underline-offset-4 hover:underline">
              <WhatsAppIcon className="h-4 w-4" /> {s.whatsapp} <bdi dir="ltr" className="font-price">{displayPhone(settings.whatsapp)}</bdi>
            </a>
          )}
        </div>
      </div>

      <div className="container-x grid gap-x-14 pt-5 sm:pt-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:pt-14">
        <div className="min-w-0">
          <h1 id="home-title" className="max-w-[20ch] text-display font-bold text-ink">
            {s.title}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[1rem] leading-relaxed text-ink-600 sm:mt-4 sm:text-[1.1rem]">{s.subtitle}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-6">
            {settings.codEnabled && <span className="stamp text-[0.95rem] sm:text-[1.05rem] lg:hidden">{s.stamp}</span>}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "md", "h-11 px-4 sm:h-12 sm:px-5")}>
                <WhatsAppIcon className="h-[18px] w-[18px]" /> WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* The slip: the real order steps, in the order they happen. Desktop: beside the words. Phone: after the products. */}
        <Slip className="hidden lg:block" dict={dict} cod={settings.codEnabled} href={href("/livraison-garantie")} />
      </div>

      {/* Real products with real prices, on the first phone screen. */}
      {rail.length > 0 && (
        <div className="container-x mt-6 sm:mt-10">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 className="text-[1.15rem] font-semibold text-ink sm:text-title">{s.picks}</h2>
            <Link href={href("/boutique")} className="inline-flex min-h-11 items-center font-semibold text-fes underline decoration-fes/35 underline-offset-[0.32em]">
              {dict.home.viewAll}
            </Link>
          </div>
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-0 xl:grid-cols-8">
            {rail.map((p, i) => {
              const d = genuineDiscount(p.price, p.compareAtPrice);
              return (
                <li key={p.id} className="w-[42%] shrink-0 snap-start sm:w-auto">
                  <Link href={href(`/produit/${p.slug}`)} className="group flex h-full flex-col border border-line bg-white hover:border-fes">
                    <span className="relative block aspect-square">
                      {p.images[0] && <Image src={p.images[0].src} alt={p.images[0].alt[locale]} fill sizes="(max-width: 640px) 42vw, (max-width: 1280px) 24vw, 12vw" priority={i < 2} className="object-contain p-2" />}
                      {d && <span className="absolute start-1.5 top-1.5 rounded-[3px] bg-cachet px-1.5 py-0.5 text-[0.75rem] font-semibold text-white">−{d.pct}%</span>}
                    </span>
                    <span className="perf-line mx-2" aria-hidden />
                    <span className="flex flex-1 flex-col p-2.5 pt-2">
                      <span className="text-[0.8rem] text-ink-500">
                        <bdi>{names.get(p.brand) ?? p.brand}</bdi>
                      </span>
                      <span className="line-clamp-2 text-[0.88rem] font-semibold leading-snug text-ink group-hover:text-fes">{p.name[locale]}</span>
                      <span className="mt-auto pt-2">
                        <MAD amount={p.price} locale={locale} className="price-band text-[1.05rem] text-ink" />
                      </span>
                      {settings.codEnabled && (
                        <span className="mt-1.5 inline-flex items-center gap-1 text-[0.78rem] font-medium text-fes">
                          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} aria-hidden /> {dict.product.cod}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="container-x mt-6 grid gap-6 sm:mt-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">
          <form action={href("/recherche")} role="search" className="flex h-12 items-center gap-2 rounded-[4px] border-2 border-ink/80 bg-white ps-3 focus-within:border-fes">
            <Search className="h-5 w-5 shrink-0 text-ink" strokeWidth={1.8} aria-hidden />
            <label htmlFor="home-q" className="sr-only">{s.searchLabel}</label>
            <input id="home-q" name="q" type="search" enterKeyHint="search" placeholder={dict.search.placeholder} className="h-full min-w-0 flex-1 bg-transparent text-[1rem] outline-none placeholder:text-ink-500" />
            <button type="submit" className="h-full shrink-0 bg-fes px-4 text-[0.95rem] font-semibold text-white hover:bg-fes-700">{s.searchCta}</button>
          </form>
          {shown.length > 0 && (
            <ul className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {shown.map((c) => (
                <li key={c.slug} className="shrink-0">
                  <Link href={href(`/categorie/${c.slug}`)} className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-white pe-4 ps-1.5 text-[0.92rem] font-medium text-ink hover:border-fes hover:text-fes">
                    <Image src={c.image} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-contain" />
                    {c.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Slip className="lg:hidden" dict={dict} cod={settings.codEnabled} href={href("/livraison-garantie")} />
      </div>
    </section>
  );
}

function Slip({ dict, cod, href, className }: { dict: Dictionary; cod: boolean; href: string; className?: string }) {
  const s = dict.shop;
  const steps = cod ? s.steps : s.steps.slice(0, 3);
  return (
    <div className={cn("slip", className)}>
      <div className="slip-perf -mt-px" aria-hidden />
      <div className="relative p-5 sm:p-7">
        <p className="text-[0.9rem] font-semibold text-ink-600">{s.slipTitle}</p>
        <ol className="mt-3 space-y-2.5">
          {steps.map((t, i) => (
            <li key={t} className="flex items-center gap-3 text-[1rem] font-medium text-ink">
              <span className="font-price grid h-7 w-7 shrink-0 place-items-center rounded-full bg-menthe text-[0.85rem] text-fes">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
        <div className="perf-line mt-5" aria-hidden />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Link href={href} className="inline-flex min-h-11 items-center font-semibold text-fes underline decoration-fes/35 underline-offset-[0.32em]">
            {s.slipLink}
          </Link>
          {cod && <span className="stamp text-[0.9rem]">{s.stamp}</span>}
        </div>
      </div>
    </div>
  );
}
