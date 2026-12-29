"use client";

import { useEffect, useRef } from "react";
import { ProductCard } from "@/components/product/product-card";
import { track, toItem } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Brand, Product } from "@/lib/types";

/** Product grid / rail that reports `view_item_list` once when it enters the viewport. */
export function ProductGrid({ products, brands, whatsapp, listName, rail = false, layout = "grid", priorityCount = 0, cod = true }: { products: Product[]; brands: Pick<Brand, "slug" | "name">[]; whatsapp: string; listName: string; rail?: boolean; layout?: "grid" | "list"; priorityCount?: number; cod?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const names = new Map(brands.map((b) => [b.slug, b.name]));
  const key = `${listName}:${products.map((p) => p.sku).join(",")}`;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      track("view_item_list", { item_list_name: listName, items: products.slice(0, 20).map((p, i) => toItem(p, { index: i })) }, key);
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <ul
      ref={ref}
      className={cn(
        layout === "list"
          ? "divide-y divide-line border border-line"
          : rail
            ? "grid grid-cols-2 border-s border-t border-line *:border-b *:border-e *:border-line md:grid-cols-4"
            : "grid grid-cols-2 border-s border-t border-line *:border-b *:border-e *:border-line md:grid-cols-3 xl:grid-cols-4",
      )}
    >
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} layout={layout} priority={i < priorityCount} ctx={{ brandName: names.get(p.brand) ?? p.brand, whatsapp, listName, index: i, cod }} />
        </li>
      ))}
    </ul>
  );
}
