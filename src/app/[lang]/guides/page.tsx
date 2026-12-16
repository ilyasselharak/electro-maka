import type { Metadata } from "next";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/server/metadata";
import { getPosts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { PageIntro } from "@/components/catalog/catalog-view";
import Link from "next/link";
import Image from "next/image";
import { localePath } from "@/lib/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/guides">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({
    locale,
    path: "/guides",
    title: locale === "ar" ? "أدلة شراء الأجهزة المنزلية" : "Guides d'achat électroménager",
    description: locale === "ar" ? "كيف تختار ثلاجتك وغسالتك ومكيفك وسخان الماء؟ أدلة قصيرة بالأرقام: السعة والقوة والاستهلاك وما يجب قياسه قبل الشراء." : "Choisir un frigo, une machine à laver, un climatiseur ou un chauffe-eau : des guides courts, avec les chiffres à vérifier avant d'acheter.",
  });
}

export default async function GuidesPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const posts = await getPosts();
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+2.25rem)]">
      <PageIntro text={dict.home.guidesText} title={dict.home.guidesTitle} />
      <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={localePath(locale, `/guides/${p.slug}`)} className="group block">
              <div className={`relative aspect-[16/10] overflow-hidden rounded-[6px] ${p.cover.startsWith("/images/atelier/") ? "plaque" : "border border-line bg-white"}`}>
                <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-4" />
              </div>
              <p className="mt-4 text-[0.88rem] text-ink-500">{p.readingMinutes} {dict.home.minutes}</p>
              <h2 className="mt-2 text-[1.4rem] font-semibold leading-snug text-navy group-hover:text-cobalt">{p.title[locale]}</h2>
              <p className="mt-2 text-[0.94rem] leading-relaxed text-ink-600">{p.excerpt[locale]}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
