import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { hasContact, isRealPhone } from "@/lib/contact";
import { localePath, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";
import type { Category, SiteSettings } from "@/lib/types";

export function Footer({ locale, dict, categories, settings }: { locale: Locale; dict: Dictionary; categories: Category[]; settings: SiteSettings }) {
  const href = (p: string) => localePath(locale, p);
  const link = "inline-block py-1.5 text-porcelain/80 hover:text-porcelain hover:underline";
  const help = [
    ["/livraison-garantie", dict.footer.delivery],
    ["/voir-dedans", dict.nav.inside],
    ["/guides", dict.nav.guides],
    ["/marques", dict.nav.brands],
    ["/comparer", dict.nav.compare],
  ];
  return (
    <footer className="on-cobalt bg-navy text-porcelain">
      <div className="container-x grid gap-x-14 gap-y-10 pb-12 pt-14 lg:grid-cols-[1.1fr_1.8fr_0.8fr]">
        <div className="max-w-sm">
          <Logo locale={locale} className="text-[20px]" />
          <p className="mt-5 leading-relaxed text-porcelain/80">{dict.footer.tagline}</p>
          <p className="mt-3 text-porcelain/80">{dict.footer.payment}</p>
          {(hasContact(settings) || settings.address) && (
            <address className="mt-6 not-italic">
              {isRealPhone(settings.phone) && (
                <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className={link}>
                  <bdi dir="ltr">{settings.phone}</bdi>
                </a>
              )}
              {isRealPhone(settings.whatsapp) && (
                <p>
                  <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className={link}>
                    WhatsApp
                  </a>
                </p>
              )}
              {settings.email && (
                <p>
                  <a href={`mailto:${settings.email}`} className={link}>{settings.email}</a>
                </p>
              )}
              {settings.address && <p className="py-1.5 text-porcelain/80">{settings.address}</p>}
            </address>
          )}
        </div>
        <nav aria-label={dict.footer.shop}>
          <h2 className="font-semibold">{dict.footer.shop}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 text-[0.95rem] sm:grid-cols-3">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(`/categorie/${c.slug}`)} className={link}>{c.name[locale]}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={dict.footer.help}>
          <h2 className="font-semibold">{dict.footer.help}</h2>
          <ul className="mt-3 text-[0.95rem]">
            {help.map(([to, label]) => (
              <li key={to}>
                <Link href={href(to)} className={link}>{label}</Link>
              </li>
            ))}
            <li>
              <Link href={href("/compte")} prefetch={false} className={link}>{dict.nav.account}</Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="container-x border-t border-porcelain/15 py-5 text-[0.85rem] text-porcelain/70">
        © 2026 {locale === "ar" ? SITE.nameAr : SITE.name}. {dict.footer.rights}
      </p>
    </footer>
  );
}
