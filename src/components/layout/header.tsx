"use client";

import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { WhatsAppIcon } from "@/components/product/actions";
import { isRealPhone } from "@/lib/contact";
import { useI18n } from "@/components/providers/i18n";
import { Drawer } from "@/components/ui/overlay";
import { SITE } from "@/lib/site";
import { useCart, useHydrated, useWishlist } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { Brand, Category } from "@/lib/types";
import { SearchOverlay } from "./search-overlay";

type NavCategory = Pick<Category, "slug" | "name" | "image" | "synonyms">;

function LanguageSwitch({ className, short }: { className?: string; short?: boolean }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const sp = useSearchParams();
  const qs = sp.toString();
  const target = locale === "ar" ? `/fr${pathname === "/" ? "" : pathname}` : pathname.replace(/^\/fr(?=\/|$)/, "") || "/";
  return (
    <a
      href={`${target}${qs ? `?${qs}` : ""}`}
      hrefLang={locale === "ar" ? "fr-MA" : "ar-MA"}
      lang={locale === "ar" ? "fr" : "ar"}
      aria-label={dict.nav.switchLabel}
      className={cn("text-[0.92rem] font-medium hover:text-fes", className)}
    >
      {short ? (locale === "ar" ? "FR" : "ع") : dict.nav.switchTo}
    </a>
  );
}

const NAV = "inline-flex h-11 items-center text-[0.95rem] font-medium hover:text-fes";

export function Header({ categories, brands, hasOffers, whatsapp }: { categories: NavCategory[]; brands: Pick<Brand, "slug" | "name">[]; hasOffers: boolean; whatsapp: string }) {
  const { dict, href, t, locale } = useI18n();
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const hydrated = useHydrated();
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const setCartOpen = useCart((s) => s.setOpen);
  const wishCount = useWishlist((s) => s.ids.length);
  const closeSearch = useCallback(() => setSearch(false), []);
  const wa = isRealPhone(whatsapp) ? `https://wa.me/${whatsapp.replace(/\D/g, "")}` : null;

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setMobile(false);
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      } else if (e.key === "Escape") setMega(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const iconBtn = "relative grid h-11 w-11 place-items-center rounded-[4px] text-ink transition-colors hover:bg-menthe";
  const count = (n: number) =>
    hydrated && n > 0 ? (
      <span className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-safran px-1 text-[0.7rem] font-bold text-ink tabular-nums">{n}</span>
    ) : null;

  const links = [
    { to: "/voir-dedans", label: dict.nav.inside },
    ...(hasOffers ? [{ to: "/offres", label: dict.nav.offers }] : []),
    { to: "/marques", label: dict.nav.brands },
    { to: "/guides", label: dict.nav.guides },
  ];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-chaux text-ink">
        <div className="container-x flex h-[var(--header-h)] items-center gap-2 lg:gap-7">
          <button type="button" className={cn(iconBtn, "-ms-2.5 lg:hidden")} onClick={() => setMobile(true)} aria-label={dict.nav.menu} aria-expanded={mobile}>
            <Menu className="h-6 w-6" strokeWidth={1.8} />
          </button>
          <Link href={href("/")} aria-label={`${locale === "ar" ? SITE.nameAr : SITE.name}, ${dict.nav.home}`} className="shrink-0">
            <Logo locale={locale} className="text-[16px]" />
          </Link>

          <nav aria-label={dict.nav.menu} className="hidden items-center gap-6 lg:flex">
            <button type="button" className={cn(NAV, "gap-1.5", mega && "text-fes")} aria-expanded={mega} aria-controls="mega-menu" onClick={() => setMega((v) => !v)}>
              {dict.nav.categories}
              <ChevronDown className={cn("h-4 w-4 transition-transform", mega && "rotate-180")} strokeWidth={2} />
            </button>
            {links.map((l) => (
              <Link key={l.to} href={href(l.to)} className={NAV} aria-current={pathname === href(l.to) ? "page" : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>

          <button type="button" onClick={() => setSearch(true)} className="ms-auto hidden h-11 min-w-0 max-w-sm flex-1 items-center gap-3 rounded-[4px] border border-line-strong bg-white px-4 text-start text-[0.92rem] text-ink-500 transition-colors hover:border-fes md:flex">
            <Search className="h-[18px] w-[18px] shrink-0 text-ink" strokeWidth={1.8} />
            <span className="truncate">{dict.search.placeholder}</span>
          </button>

          <div className="ms-auto flex items-center md:ms-0">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={cn(iconBtn, "text-[#1f7a4d] hover:bg-[#1f7a4d]/10")} aria-label="WhatsApp">
                <WhatsAppIcon className="h-[22px] w-[22px]" />
              </a>
            )}
            <button type="button" onClick={() => setSearch(true)} className={cn(iconBtn, "md:hidden")} aria-label={dict.nav.search}>
              <Search className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <Suspense fallback={<span className="inline-block h-11 w-11 md:mx-2 md:w-14" />}>
              <LanguageSwitch short className="grid h-11 min-w-11 place-items-center rounded-[4px] font-semibold hover:bg-menthe md:hidden" />
              <LanguageSwitch className="mx-2 hidden md:inline" />
            </Suspense>
            <Link href={href("/compte")} prefetch={false} className={cn(iconBtn, "hidden sm:grid")} aria-label={dict.nav.account}>
              <User className="h-5 w-5" strokeWidth={1.8} />
            </Link>
            <Link href={href("/favoris")} className={cn(iconBtn, "max-sm:hidden")} aria-label={`${dict.nav.wishlist}${hydrated && wishCount ? ` (${wishCount})` : ""}`}>
              <Heart className="h-5 w-5" strokeWidth={1.8} />
              {count(wishCount)}
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className={cn(iconBtn, "-me-2")} aria-label={`${dict.nav.cart}${hydrated && cartCount ? ` (${cartCount})` : ""}`}>
              <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
              {count(cartCount)}
            </button>
          </div>
        </div>

        {mega && (
          <div id="mega-menu" className="absolute inset-x-0 top-full border-y border-line bg-white shadow-[var(--shadow-soft)]">
            <div className="container-x grid max-h-[calc(100dvh-var(--header-h))] grid-cols-[1fr_260px] gap-12 overflow-y-auto py-8">
              <ul className="grid grid-cols-3 content-start xl:grid-cols-4">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={href(`/categorie/${c.slug}`)} className="flex items-center gap-3 rounded-[4px] p-2 text-[0.95rem] font-medium hover:bg-menthe">
                      <Image src={c.image} alt="" width={44} height={44} className="h-11 w-11 shrink-0 object-contain mix-blend-multiply" />
                      {t(c.name)}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="border-s border-line ps-10">
                <p className="label">{dict.nav.brands}</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-4">
                  {brands.map((b) => (
                    <li key={b.slug}>
                      <Link href={href(`/marques/${b.slug}`)} className="block py-1.5 text-[0.95rem] hover:text-fes">
                        <bdi>{b.name}</bdi>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={href("/boutique")} className="mt-6 inline-flex font-semibold text-fes hover:underline">
                  {dict.nav.allProducts}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
      {mega && <button type="button" tabIndex={-1} aria-hidden className="fixed inset-0 z-40 cursor-default bg-ink/25" onClick={() => setMega(false)} />}

      <Drawer open={mobile} onClose={() => setMobile(false)} title={<Logo locale={locale} className="text-[15px]" />} side="start">
        <nav aria-label={dict.nav.menu} className="px-5 py-4">
          <ul className="space-y-0.5 text-[1.15rem] font-semibold text-ink">
            {[{ to: "/boutique", label: dict.nav.allProducts }, ...links, { to: "/favoris", label: dict.nav.wishlist }].map((l) => (
              <li key={l.to}>
                <Link href={href(l.to)} className="flex min-h-11 items-center">{l.label}</Link>
              </li>
            ))}
          </ul>
          <p className="label mt-5 border-t border-line pt-5">{dict.nav.categories}</p>
          <ul className="mt-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(`/categorie/${c.slug}`)} className="flex min-h-12 items-center gap-3.5 text-[1rem] text-ink">
                  <span className="grid h-10 w-10 shrink-0 place-items-center bg-white">
                    <Image src={c.image} alt="" width={40} height={40} className="h-9 w-9 object-contain" />
                  </span>
                  {t(c.name)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-5 text-ink">
            <Suspense>
              <LanguageSwitch className="!text-[1rem]" />
            </Suspense>
            <Link href={href("/comparer")}>{dict.nav.compare}</Link>
            <Link href={href("/compte")} prefetch={false}>{dict.nav.account}</Link>
          </div>
        </nav>
      </Drawer>

      <SearchOverlay open={search} onClose={closeSearch} categories={categories} />
    </>
  );
}
