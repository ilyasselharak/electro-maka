import { cn } from "@/lib/utils";
import { formatMAD, genuineDiscount, splitMAD } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";

/** Price in DH, in Plex Mono like the figures of a delivery slip. `band` puts the Safran highlight behind it (cards). */
export function Price({ price, compareAt, locale, size = "md", className, previousLabel, band = false }: { price: number; compareAt?: number | null; locale: Locale; size?: "sm" | "md" | "lg"; className?: string; previousLabel: string; band?: boolean }) {
  const d = genuineDiscount(price, compareAt);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2.5 gap-y-1", className)}>
      <MAD amount={price} locale={locale} className={cn("text-ink", band && "price-band", size === "lg" ? "text-[2rem] leading-none lg:text-[2.5rem]" : size === "md" ? "text-[1.15rem] sm:text-[1.25rem]" : "text-[0.95rem]")} />
      {d && (
        <>
          <span className={cn("font-price text-ink-500 line-through decoration-1", size === "lg" ? "text-base" : "text-[0.82rem]")}>
            <span className="sr-only">{previousLabel} : </span>
            {formatMAD(d.compareAt, locale)}
          </span>
          <span className="text-[0.85rem] font-semibold text-cachet">−{d.pct}%</span>
        </>
      )}
    </div>
  );
}

export function StockStatus({ stock, labels, className }: { stock: number; labels: { inStock: string; lowStock: string; outOfStock: string }; className?: string }) {
  const state = stock <= 0 ? "out" : stock <= 3 ? "low" : "in";
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.88rem] font-medium", state === "out" ? "text-ink-500" : state === "low" ? "text-fes" : "text-success", className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", state === "out" ? "bg-ink-500/50" : state === "low" ? "bg-safran" : "bg-success")} aria-hidden />
      {state === "out" ? labels.outOfStock : state === "low" ? labels.lowStock.replace("{n}", String(stock)) : labels.inStock}
    </span>
  );
}

/** "1 149 DH" / "1 149 د.م.": the figure in Plex Mono, the unit in the text face (Arabic letters have no mono cut). */
export function MAD({ amount, locale, className }: { amount: number; locale: Locale; className?: string }) {
  const { figure, unit } = splitMAD(amount, locale);
  return (
    <bdi className={cn("whitespace-nowrap", className)}>
      <bdi dir="ltr" className="font-price">{figure}</bdi>
      <span className="ms-[0.25em] text-[0.72em] font-semibold">{unit}</span>
    </bdi>
  );
}
