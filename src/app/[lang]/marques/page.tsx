import type { Metadata } from "next";
import Link from "next/link";
import { countLabel } from "@/components/home/sections";
import { isLocale, localePath } from "@/lib/i18n/config";
import { brandDescription, rankBrands } from "@/lib/brand-text";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { PageIntro } from "@/components/catalog/catalog-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/marques">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({ locale, path: "/marques", title: locale === "ar" ? "ماركات الأجهزة المنزلية في المغرب" : "Marques d'électroménager au Maroc", description: locale === "ar" ? "كل ماركات الأجهزة المنزلية في إلكترو ماكا: Daiko وLG وSamsung وBosch وغيرها، مع عدد الأجهزة والأثمنة بالدرهم." : "Toutes les marques d'électroménager vendues par Electro Maka, de Daiko à LG, Samsung ou Bosch, avec le nombre d'appareils et les prix en dirhams." });
}

export default async function BrandsPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+2.25rem)]">
      <PageIntro title={dict.home.brandsTitle} />
      <ul className="grid border-t border-line-strong lg:grid-cols-2 lg:gap-x-14">
        {rankBrands(boot.brands, products).map((b) => (
          <li key={b.slug} className="border-b border-line">
            <Link href={localePath(locale, `/marques/${b.slug}`)} className="group grid h-full grid-cols-[1fr_auto] items-baseline gap-x-5 py-5">
              <h2 className="font-wide text-[1.45rem] font-semibold text-navy group-hover:text-cobalt"><bdi>{b.name}</bdi></h2>
              <p className="text-[0.9rem] text-ink-600">{countLabel(products.filter((p) => p.brand === b.slug).length, dict)}</p>
              <p className="col-span-2 mt-1 text-[0.95rem] leading-relaxed text-ink-600">{brandDescription(b, products, boot.categories, locale)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
