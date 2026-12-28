import { SITE } from "@/lib/site";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * The delivery stamp: a round tampon (double ring, dashed inner ring) around a closed carton with a check.
 * Drawn in currentColor so it works on Chaux (Vert de Fès) and on dark (white); the check is Safran.
 */
export function StampMark({ className, check = "var(--color-safran)" }: { className?: string; check?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="20" r="18.2" strokeWidth="2.6" />
        <circle cx="20" cy="20" r="14.4" strokeWidth="1.3" strokeDasharray="1.9 2.3" />
        {/* carton: lid and body */}
        <path d="M11.2 14.2h17.6v4H11.2z" strokeWidth="2" />
        <path d="M12.6 18.2v9.4h14.8v-9.4" strokeWidth="2" />
        <path d="M20 14.2v4" strokeWidth="1.6" />
      </g>
      <path d="M16.3 22.6l2.6 2.6 5-5.4" fill="none" stroke={check} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Electro Maka logo: the stamp plus the name in the page's script, with the other script under it.
 * Sized in em: the header sets it to about 32 px high. `tone="dark"` for the footer (white on Encre).
 */
export function Logo({ className, locale = "fr", tone = "light" }: { className?: string; locale?: Locale; tone?: "light" | "dark" }) {
  const main = locale === "ar" ? SITE.nameAr : SITE.name;
  const other = locale === "ar" ? SITE.name : SITE.nameAr;
  return (
    <span className={cn("inline-flex h-[2em] items-center gap-[0.45em] leading-none", tone === "dark" ? "text-white" : "text-fes", className)}>
      <StampMark className="h-[2em] w-[2em] shrink-0 -rotate-6" />
      <span className="flex flex-col items-start justify-center gap-[0.14em]">
        <span className={cn("whitespace-nowrap font-bold", tone === "dark" ? "text-white" : "text-ink", locale === "ar" ? "text-[1.12em]" : "text-[1.06em] tracking-[-0.01em]")}>{main}</span>
        <span lang={locale === "ar" ? "fr" : "ar"} dir={locale === "ar" ? "ltr" : "rtl"} className={cn("whitespace-nowrap font-semibold text-[0.62em]", tone === "dark" ? "text-white/75" : "text-fes")}>
          {other}
        </span>
      </span>
    </span>
  );
}
