"use client";

import { Banknote, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import { track, toItem } from "@/lib/analytics";
import { formatMAD, genuineDiscount } from "@/lib/money";
import { useCart, useHydrated, useRecent } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { Finish, Product } from "@/lib/types";
import { AddToCartButton, CompareButton, ShareFamily, WhatsAppOrder, WishlistButton } from "./actions";
import { Price, StockStatus } from "./price";

const SWATCH: Record<Finish, string> = {
  inox: "linear-gradient(135deg,#e6e8e8,#a9adad)",
  black: "#1d1f1f",
  white: "#ffffff",
  graphite: "#3b3f41",
  red: "#b3261e",
  blue: "#2b4fb5",
};

/**
 * Product decision block, "Bon de livraison": price in DH, stock, cash on delivery, delivery and warranty on one slip,
 * then the buttons and the "Envoyer à la famille" share. Only real values: the delivery fee shows only when the owner
 * confirmed every city (`deliveryFrom`), otherwise the honest "confirmés par téléphone" line. No delay, no return terms.
 */
export function PurchasePanel({ product, brandName, categoryName, whatsapp, codEnabled, deliveryFrom = null }: { product: Product; brandName: string; categoryName: string; whatsapp: string; codEnabled: boolean; deliveryFrom?: number | null }) {
  const { dict, locale, href, t } = useI18n();
  const router = useRouter();
  const [sku, setSku] = useState(product.variants[0]?.sku ?? product.sku);
  const [qty, setQty] = useState(1);
  const [stuck, setStuck] = useState(false);
  const cta = useRef<HTMLDivElement>(null);
  const add = useCart((s) => s.add);
  const pushRecent = useRecent((s) => s.push);
  const viewed = useRef(false);
  const mounted = useHydrated();
  const variant = product.variants.find((v) => v.sku === sku);
  const price = product.price + (variant?.priceDelta ?? 0);
  const compareAt = product.compareAtPrice ? product.compareAtPrice + (variant?.priceDelta ?? 0) : null;
  const stock = variant ? variant.stock : product.stock;
  const d = genuineDiscount(price, compareAt);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    pushRecent(product.slug);
    track("view_item", { value: product.price, items: [toItem(product)] });
  }, [product, pushRecent]);

  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const buyNow = () => {
    add({ productId: product.id, sku, slug: product.slug, name: product.name, image: product.images[0]?.src ?? "", unitPrice: price, finish: variant?.finish }, qty);
    track("add_to_cart", { value: price * qty, items: [toItem(product, { item_id: sku, price, quantity: qty })] });
    track("begin_checkout", { value: price * qty, items: [toItem(product, { item_id: sku, price, quantity: qty })] });
    router.push(href("/commande"));
  };

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label">
            <bdi>{brandName}</bdi>
            {categoryName && <>{locale === "ar" ? "، " : ", "}{categoryName}</>}
          </p>
          <h1 className="font-wide mt-2 text-[1.5rem] font-semibold leading-[1.2] text-ink lg:text-[2.125rem] rtl:text-[1.62rem] rtl:leading-[1.4] lg:rtl:text-[2.3rem]">{t(product.name)}</h1>
          <p className="mt-2 text-[0.85rem] text-ink-500">
            {dict.product.sku} <bdi className="font-price">{variant?.sku ?? product.sku}</bdi>
            {product.modelRef && <> · <bdi className="font-price">{product.modelRef}</bdi></>}
          </p>
        </div>
        <WishlistButton slug={product.slug} className="shrink-0 border border-line" />
      </div>

      {/* The slip: what you pay, how, and what comes with it. */}
      <div className="slip mt-5">
        <div className="slip-perf -mt-px" aria-hidden />
        <div className="relative px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Price price={price} compareAt={compareAt} locale={locale} size="lg" previousLabel={dict.product.previousPrice} />
            <StockStatus stock={stock} labels={dict.product} />
          </div>
          {d && <p className="mt-1.5 text-[0.85rem] font-semibold text-cachet">{dict.product.save.replace("{amount}", formatMAD(d.saved, locale))}</p>}
          <div className="perf-line mt-4" aria-hidden />
          <ul className="mt-3 space-y-2.5 text-[0.95rem]">
            {codEnabled && (
              <li className="flex items-start gap-3">
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-fes" strokeWidth={1.8} aria-hidden />
                <span>
                  <strong className="block font-semibold text-fes">{dict.product.cod}</strong>
                  <span className="text-ink-600">{dict.product.codText}</span>
                </span>
              </li>
            )}
            <li className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-fes" strokeWidth={1.8} aria-hidden />
              <span>
                <strong className="block font-semibold text-ink">{deliveryFrom != null ? dict.product.deliveryKnown.replace("{fee}", formatMAD(deliveryFrom, locale)) : dict.product.deliveryShort}</strong>
                {deliveryFrom == null && <span className="text-ink-600">{dict.product.deliveryPending}</span>}
              </span>
            </li>
            {product.warrantyMonths > 0 && (
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-fes" strokeWidth={1.8} aria-hidden />
                <strong className="font-semibold text-ink">{dict.product.warranty.replace("{n}", String(product.warrantyMonths))}</strong>
              </li>
            )}
          </ul>
          {codEnabled && <span className="stamp absolute -top-3 end-4 bg-white text-[0.8rem] sm:end-6">{dict.product.codStamp}</span>}
        </div>
      </div>

      {product.variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="text-[0.8rem] font-semibold text-ink">
            {dict.product.finish} : <span className="font-normal text-ink-600">{variant ? t(variant.label) : ""}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.variants.map((v) => (
              <label key={v.sku} className={cn("relative grid h-11 w-11 cursor-pointer place-items-center rounded-[4px] border-2 transition", v.sku === sku ? "border-fes" : "border-transparent hover:border-line-strong")}>
                <input type="radio" name="finish" value={v.sku} checked={v.sku === sku} onChange={() => setSku(v.sku)} className="sr-only" />
                <span className="h-8 w-8 rounded-[3px] border border-black/10" style={{ background: SWATCH[v.finish] }} />
                <span className="sr-only">
                  {t(v.label)}
                  {v.priceDelta ? ` (+${formatMAD(v.priceDelta, locale)})` : ""}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div ref={cta} className="mt-6 space-y-3">
        <div className="flex gap-3">
          <div className="flex h-14 items-center rounded-[4px] border border-line-strong bg-white" role="group" aria-label={dict.product.quantity}>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="grid h-full w-11 place-items-center text-ink disabled:opacity-30" aria-label="−1">
              <Minus className="h-4 w-4" />
            </button>
            <output className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
              {qty}
            </output>
            <button type="button" onClick={() => setQty((q) => Math.min(10, Math.max(1, Math.min(stock, q + 1))))} disabled={qty >= Math.min(10, stock)} className="grid h-full w-11 place-items-center text-ink disabled:opacity-30" aria-label="+1">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <AddToCartButton product={product} sku={sku} qty={qty} className="flex-1" />
        </div>
        <button type="button" onClick={buyNow} disabled={stock <= 0} className="h-14 w-full rounded-[4px] border-2 border-fes text-[1rem] font-semibold text-fes transition hover:bg-fes hover:text-chaux disabled:opacity-40">
          {dict.product.buyNow}
        </button>
        <WhatsAppOrder product={product} sku={sku} qty={qty} number={whatsapp} className="w-full" />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-y border-line py-2">
        <ShareFamily product={product} price={price} />
        <CompareButton slug={product.slug} className="min-h-11" />
      </div>

      <p className="mt-5 text-[1rem] leading-relaxed text-ink-600">{t(product.short)}</p>

      {mounted &&
        createPortal(
          <div className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-chaux px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-500 ease-[var(--ease-out-expo)] lg:hidden", stuck ? "translate-y-0" : "translate-y-full")} aria-hidden={!stuck} inert={!stuck} dir={locale === "ar" ? "rtl" : "ltr"}>
            <div className="flex items-center gap-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.78rem] text-ink-600">{t(product.name)}</p>
                <p className="font-price text-[1.05rem] text-ink">{formatMAD(price * qty, locale)}</p>
              </div>
              <WhatsAppOrder product={product} sku={sku} qty={qty} number={whatsapp} compact className="h-12 w-12 shrink-0" />
              <AddToCartButton product={product} sku={sku} qty={qty} className="h-12 shrink-0 gap-2 px-4 text-[0.8rem]" />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
