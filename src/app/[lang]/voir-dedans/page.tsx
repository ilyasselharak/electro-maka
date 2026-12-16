import type { Metadata } from "next";
import Link from "next/link";
import { ExplodedFigure } from "@/components/atelier/figure";
import { PageIntro } from "@/components/catalog/catalog-view";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { buttonClass } from "@/components/ui/button";
import { MACHINES } from "@/lib/atelier/machines";
import { isLocale, localePath } from "@/lib/i18n/config";
import { fill, getDictionary } from "@/lib/i18n/dictionaries";
import { getBootstrap } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/voir-dedans">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const { inside } = getDictionary(locale);
  return pageMetadata({ locale, path: "/voir-dedans", title: inside.metaTitle, absoluteTitle: true, description: inside.metaDescription, image: "/images/atelier/washer-open.webp" });
}

/** The four opened appliances, each with a way to its department. */
export default async function InsidePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { categories } = await getBootstrap();
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+1.75rem)]">
      <Breadcrumbs locale={locale} label={dict.nav.home} items={[{ name: dict.nav.home, path: "/" }, { name: dict.inside.title, path: "/voir-dedans" }]} />
      <div className="mt-8">
        <PageIntro title={dict.inside.title} text={dict.inside.text} />
      </div>
      <div className="space-y-24 sm:space-y-32">
        {Object.values(MACHINES).map((m) => {
          const c = categories.find((x) => m.categories.includes(x.slug));
          return (
            <div key={m.id}>
              <ExplodedFigure machine={m} />
              {c && (
                <Link href={localePath(locale, `/categorie/${c.slug}`)} className={buttonClass("primary", "lg", "mt-6")}>
                  {fill(dict.inside.shop, { c: c.name[locale] })}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
