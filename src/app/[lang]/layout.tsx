import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";
import { GoogleTagManager, GTM_ID } from "@/components/google-tag-manager";
import { AnalyticsScripts } from "@/components/layout/analytics-scripts";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { CompareBar } from "@/components/layout/compare-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ConvexProvider } from "@/components/providers/convex";
import { I18nProvider } from "@/components/providers/i18n";
import { dir, isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";
import { rankBrands } from "@/lib/brand-text";
import { genuineDiscount } from "@/lib/money";
import { getBootstrap, getProducts } from "@/server/catalog";
import { getLocale } from "@/server/locale";

// Direction A "Bon de livraison": IBM Plex Sans (FR) and IBM Plex Sans Arabic (AR) are one family, so both shops look alike.
// The Latin face comes first in both stacks, so its fallback (which has Arabic glyphs) must stay out of the variable.
const latin = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-latin", display: "swap", adjustFontFallback: false });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-ar", display: "swap" });
// Slip figures only: prices, model references, order numbers.
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-plex-mono", display: "swap", preload: false });

/** Locale-specific shell (ar/fr are both prerendered at build): allowed to block on navigation. */
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  const { settings } = await getBootstrap();
  const verification = settings.analytics.gscVerification || process.env.GOOGLE_SITE_VERIFICATION;
  return {
    metadataBase: new URL(SITE.url),
    title: { default: dict.meta.homeTitle, template: `%s · ${SITE.name}` },
    description: dict.meta.homeDescription,
    applicationName: SITE.name,
    formatDetection: { telephone: false },
    verification: verification ? { google: verification } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#F5F8F6",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLocale();
  const dict = getDictionary(lang);
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  const hasOffers = products.some((p) => genuineDiscount(p.price, p.compareAtPrice));
  const a = boot.settings.analytics;
  const navCategories = boot.categories.map(({ slug, name, image, synonyms }) => ({ slug, name, image, synonyms }));
  return (
    <html lang={lang} dir={dir(lang)} className={`${latin.variable} ${arabic.variable} ${mono.variable}`}>
      <body className="min-h-dvh antialiased">
        <a href="#main" className="sr-only z-[100] bg-fes px-4 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
          {dict.nav.skip}
        </a>
        <I18nProvider locale={lang} dict={dict}>
          <ConvexProvider>
            <Suspense fallback={<div className="fixed inset-x-0 top-0 z-50 h-[var(--header-h)]" aria-hidden />}>
              <Header categories={navCategories} brands={rankBrands(boot.brands, products).slice(0, 14).map(({ slug, name }) => ({ slug, name }))} hasOffers={hasOffers} whatsapp={boot.settings.whatsapp} />
            </Suspense>
            <main id="main">{children}</main>
            <Footer locale={lang} dict={dict} categories={boot.categories} settings={boot.settings} />
            <CartDrawer whatsapp={boot.settings.whatsapp} />
            <Suspense>
              <CompareBar />
            </Suspense>
            <GoogleTagManager />
            {/* GTM_ID is always loaded above: never load the same container twice. */}
            <AnalyticsScripts ga4={a.ga4 || process.env.NEXT_PUBLIC_GA4_ID} gtm={[a.gtm, process.env.NEXT_PUBLIC_GTM_ID].find((id) => id && id !== GTM_ID)} metaPixel={a.metaPixel || process.env.NEXT_PUBLIC_META_PIXEL_ID} />
          </ConvexProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
