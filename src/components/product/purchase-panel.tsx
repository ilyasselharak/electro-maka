"use client";

import { Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import { track, toItem } from "@/lib/analytics";
import { formatMAD, genuineDiscount } from "@/lib/money";
import { useCart, useHydrated, useRecent } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { Finish, Product } from "@/lib/types";
import { AddToCartButton, CompareButton, WhatsAppOrder, WishlistButton } from "./actions";
import { Price, StockStatus } from "./price";

const SWATCH: Record<Finish, string> = {
  inox: "linear-gradient(135deg,#e6e8e8,#a9adad)",
  black: "#1d1f1f",
  white: "#ffffff",
  graphite: "#3b3f41",
  red: "#b3261e",
  blue: "#2b4fb5",
};

export function PurchasePanel({ product, brandName, categoryName, whatsapp, codEnabled }: { product: Product; brandName: string; categoryName: string; whatsapp: string; codEnabled: boolean }) {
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
          <h1 className="font-wide mt-2 text-[clamp(1.4rem,2.5vw,2.3rem)] font-semibold leading-[1.12] text-navy">{t(product.name)}</h1>
          <p className="mt-2 text-[0.85rem] text-ink-500">
            {dict.product.sku} <bdi>{variant?.sku ?? product.sku}</bdi>
            {product.modelRef && <> · <bdi>{product.modelRef}</bdi></>}
          </p>
        </div>
        <WishlistButton slug={product.slug} className="shrink-0 border border-line" />
      </div>

      <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-600">{t(product.short)}</p>

      <div className="mt-6">
        <Price price={price} compareAt={compareAt} locale={locale} size="lg" previousLabel={dict.product.previousPrice} />
        {d && <p className="mt-1 text-[0.82rem] font-semibold text-cobalt">{dict.product.save.replace("{amount}", formatMAD(d.saved, locale))}</p>}
        <StockStatus stock={stock} labels={dict.product} className="mt-3" />
      </div>

      {product.variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="text-[0.8rem] font-semibold text-navy">
            {dict.product.finish} : <span className="font-normal text-ink-600">{variant ? t(variant.label) : ""}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.variants.map((v) => (
              <label key={v.sku} className={cn("relative grid h-11 w-11 cursor-pointer place-items-center rounded-[4px] border-2 transition", v.sku === sku ? "border-cobalt" : "border-transparent hover:border-line-strong")}>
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
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="grid h-full w-11 place-items-center text-navy disabled:opacity-30" aria-label="−1">
              <Minus className="h-4 w-4" />
            </button>
            <output className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
              {qty}
            </output>
            <button type="button" onClick={() => setQty((q) => Math.min(10, Math.max(1, Math.min(stock, q + 1))))} disabled={qty >= Math.min(10, stock)} className="grid h-full w-11 place-items-center text-navy disabled:opacity-30" aria-label="+1">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <AddToCartButton product={product} sku={sku} qty={qty} className="flex-1" />
        </div>
        <button type="button" onClick={buyNow} disabled={stock <= 0} className="h-14 w-full rounded-[4px] border-2 border-cobalt text-[1rem] font-semibold text-cobalt transition hover:bg-cobalt hover:text-porcelain disabled:opacity-40">
          {dict.product.buyNow}
        </button>
        <WhatsAppOrder product={product} sku={sku} qty={qty} number={whatsapp} className="w-full" />
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line text-[0.95rem] text-ink-600 [&>li]:py-3">
        {codEnabled && <li>{dict.product.cod}</li>}
        <li>{dict.product.delivery}</li>
        {product.warrantyMonths > 0 && <li>{dict.product.warranty.replace("{n}", String(product.warrantyMonths))}</li>}
        <li>
          <CompareButton slug={product.slug} />
        </li>
      </ul>

      {mounted &&
        createPortal(
          <div className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-porcelain px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-500 ease-[var(--ease-out-expo)] lg:hidden", stuck ? "translate-y-0" : "translate-y-full")} aria-hidden={!stuck} inert={!stuck} dir={locale === "ar" ? "rtl" : "ltr"}>
            <div className="flex items-center gap-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.78rem] text-ink-600">{t(product.name)}</p>
                <p className="font-semibold tabular-nums text-navy">{formatMAD(price * qty, locale)}</p>
              </div>
              <WhatsAppOrder product={product} sku={sku} qty={qty} number={whatsapp} compact className="shrink-0 !border !border-[#1f7a4d]/30" />
              <AddToCartButton product={product} sku={sku} qty={qty} className="h-12 shrink-0 gap-2 px-4 text-[0.8rem]" />
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
