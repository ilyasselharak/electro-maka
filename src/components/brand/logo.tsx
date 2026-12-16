import { SITE } from "@/lib/site";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** The shop name on a blue enamel street plaque: cobalt plate, white rule inside the edge. */
export function Logo({ className, locale = "fr" }: { className?: string; locale?: Locale }) {
  return (
    <span
      className={cn(
        "inline-flex h-[2.5em] items-center rounded-[0.22em] bg-cobalt px-[0.8em] text-porcelain shadow-[inset_0_0_0_0.16em_var(--color-cobalt),inset_0_0_0_0.27em_var(--color-porcelain)]",
        className,
      )}
    >
      <span className={cn("font-wide whitespace-nowrap leading-none", locale === "ar" ? "text-[1.32em] font-bold" : "font-semibold tracking-[-0.01em]")}>{locale === "ar" ? SITE.nameAr : SITE.name}</span>
    </span>
  );
}
