"use client";

import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { Badge } from "@/components/ui/badge";
import { track, toItem } from "@/lib/analytics";
import { genuineDiscount } from "@/lib/money";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddToCartButton, WhatsAppOrder, WishlistButton } from "./actions";
import { Price, StockStatus } from "./price";
import { QuickView } from "./quick-view";

export type CardContext = { brandName: string; whatsapp: string; listName?: string; index?: number };

/** One cell of the parts table: the whole photo on white, then name, price and a visible add button. */
export function ProductCard({ product, ctx, layout = "grid", priority = false }: { product: Product; ctx: CardContext; layout?: "grid" | "list"; priority?: boolean }) {
  const { dict, locale, href, t } = useI18n();
  const [quick, setQuick] = useState(false);
  const photo = product.images[0];
  const d = genuineDiscount(product.price, product.compareAtPrice);
  const url = href(`/produit/${product.slug}`);
  const list = layout === "list";
  const onSelect = () => track("select_item", { item_list_name: ctx.listName, items: [toItem(product, { index: ctx.index })] });

  return (
    <article className={cn("group/card relative h-full bg-white", list ? "grid grid-cols-[120px_1fr] gap-4 p-4 sm:grid-cols-[200px_1fr] sm:gap-8 sm:p-6" : "flex flex-col p-3 sm:p-5")}>
      <div className="relative aspect-square">
        <Link href={url} onClick={onSelect} className="absolute inset-0" tabIndex={-1} aria-hidden>
          {photo && <Image src={photo.src} alt={t(photo.alt)} fill loading={priority ? "eager" : "lazy"} sizes={list ? "(max-width: 640px) 120px, 200px" : "(max-width: 640px) 46vw, (max-width: 1280px) 30vw, 22vw"} className="object-contain" />}
        </Link>
        <div className="pointer-events-none absolute start-0 top-0 flex flex-col items-start gap-1">
          {d && <Badge tone="notice">−{d.pct}%</Badge>}
          {product.isNew && <Badge tone="solid">{dict.common.new}</Badge>}
        </div>
        <WishlistButton slug={product.slug} size="sm" className="absolute -end-1.5 -top-1.5 sm:-end-2 sm:-top-2" />
        {!list && (
          <button type="button" onClick={() => setQuick(true)} className="absolute bottom-0 start-0 hidden h-9 items-center gap-2 rounded-[4px] border border-line-strong bg-white px-3 text-[0.82rem] font-medium text-navy opacity-0 transition-opacity hover:border-cobalt hover:text-cobalt focus-visible:opacity-100 group-hover/card:opacity-100 md:inline-flex">
            <Eye className="h-4 w-4" strokeWidth={1.6} />
            {dict.product.quickView}
          </button>
        )}
      </div>

      <div className={cn("flex flex-1 flex-col", list ? "justify-center" : "pt-4")}>
        <p className="text-[0.85rem] text-ink-500">
          <bdi>{ctx.brandName}</bdi>
        </p>
        <h3 className={cn("mt-0.5 font-semibold leading-snug text-ink", list ? "text-[1.15rem]" : "text-[0.95rem] sm:text-[1rem]")}>
          <Link href={url} onClick={onSelect} className="hover:text-cobalt">
            {t(product.name)}
          </Link>
        </h3>
        {list && <p className="mt-2 line-clamp-2 max-w-xl text-[0.95rem] text-ink-600">{t(product.short)}</p>}
        <div className={cn("flex items-end justify-between gap-2", list ? "mt-3" : "mt-auto pt-3")}>
          <div>
            <Price price={product.price} compareAt={product.compareAtPrice} locale={locale} previousLabel={dict.product.previousPrice} />
            {product.stock <= 3 && <StockStatus stock={product.stock} labels={dict.product} className="mt-1" />}
          </div>
          {!list && <AddToCartButton product={product} variant="icon" listName={ctx.listName} className="shrink-0" />}
        </div>
        {list && (
          <div className="mt-4 flex flex-wrap gap-2">
            <AddToCartButton product={product} className="h-11 px-5" listName={ctx.listName} />
            <WhatsAppOrder product={product} number={ctx.whatsapp} className="h-11 px-4" />
          </div>
        )}
      </div>
      {quick && <QuickView open={quick} onClose={() => setQuick(false)} product={product} ctx={ctx} />}
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden className="bg-white p-3 sm:p-5">
      <div className="skeleton aspect-square" />
      <div className="skeleton mt-4 h-3 w-16" />
      <div className="skeleton mt-2 h-4 w-3/4" />
      <div className="skeleton mt-3 h-5 w-24" />
    </div>
  );
}
