"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import type { Product, ProductImage } from "@/lib/types";
import { cn } from "@/lib/utils";

type Mode = "photos" | "dimensions" | "video";

/** Whole photos on white, a dimension drawing when the sizes are known, and the video when there is one. */
export function ProductGallery({ product }: { product: Product }) {
  const { dict, t } = useI18n();
  const images = product.images;
  const modes: Mode[] = ["photos", ...(product.dimensions ? (["dimensions"] as const) : []), ...(product.video ? (["video"] as const) : [])];
  const [mode, setMode] = useState<Mode>("photos");
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const current = images[index] ?? images[0];

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
      <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden rounded-[6px] border border-line bg-white">
        {mode === "photos" && current && (
          <button type="button" onClick={() => setLightbox(index)} className="absolute inset-0 cursor-zoom-in" aria-label={`${dict.product.zoom} : ${t(current.alt)}`}>
            <Image key={current.src} src={current.src} alt={t(current.alt)} fill preload={index === 0} quality={90} sizes="(max-width: 1024px) 100vw, 52vw" className="object-contain p-4 sm:p-8" />
            <Expand className="absolute bottom-4 end-4 h-5 w-5 text-ink-500" strokeWidth={1.6} aria-hidden />
          </button>
        )}
        {mode === "dimensions" && product.dimensions && <Dimensions dims={product.dimensions} />}
        {mode === "video" && product.video && (
          <video className="absolute inset-0 h-full w-full object-contain" controls preload="none" poster={product.video.poster} playsInline>
            <source src={product.video.src} />
          </video>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {images.length > 1 &&
          images.map((im, i) => (
            <button
              key={im.src}
              type="button"
              onClick={() => {
                setMode("photos");
                setIndex(i);
              }}
              aria-label={t(im.alt)}
              aria-current={mode === "photos" && i === index}
              className={cn("relative h-16 w-16 overflow-hidden rounded-[4px] border-2 bg-white sm:h-20 sm:w-20", mode === "photos" && i === index ? "border-cobalt" : "border-transparent hover:border-line-strong")}
            >
              <Image src={im.src} alt="" fill sizes="80px" className="object-contain p-1" />
            </button>
          ))}
        {modes.length > 1 &&
          modes
            .filter((m) => m !== "photos" || images.length === 1)
            .map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cn("h-11 rounded-[4px] border px-4 text-[0.92rem] font-medium", mode === m ? "border-cobalt bg-cobalt text-porcelain" : "border-line-strong bg-white text-navy hover:border-cobalt")}>
                {dict.product.gallery[m]}
              </button>
            ))}
      </div>

      {lightbox !== null && <Lightbox images={images} start={lightbox} onClose={() => setLightbox(null)} t={t} />}
    </div>
  );
}

function Dimensions({ dims }: { dims: NonNullable<Product["dimensions"]> }) {
  const { dict, locale } = useI18n();
  const cm = (mm: number) => `${(mm / 10).toLocaleString(locale === "ar" ? "ar-MA-u-nu-latn" : "fr-MA")} ${locale === "ar" ? "سم" : "cm"}`;
  const max = Math.max(dims.widthMm + dims.depthMm * 0.55, dims.heightMm + dims.depthMm * 0.35);
  const s = 240 / max;
  const W = dims.widthMm * s;
  const H = dims.heightMm * s;
  const D = dims.depthMm * s * 0.55;
  const ox = 50;
  const oy = 30 + D * 0.6;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
      <svg direction="ltr" viewBox="0 0 340 340" className="h-auto w-full max-w-md" role="img" aria-label={`${dict.product.dimensions.width} ${cm(dims.widthMm)}, ${dict.product.dimensions.height} ${cm(dims.heightMm)}, ${dict.product.dimensions.depth} ${cm(dims.depthMm)}`}>
        <g fill="none" stroke="#0b1636" strokeWidth="1.2">
          <rect x={ox} y={oy} width={W} height={H} fill="#f2f5fa" />
          <path d={`M${ox} ${oy} l${D} ${-D * 0.6} h${W} v${H} l${-D} ${D * 0.6}`} fill="#dfe6f8" />
          <path d={`M${ox + W} ${oy} l${D} ${-D * 0.6}`} />
        </g>
        <g stroke="#1b3fae" strokeWidth="1" fill="#15328c" fontSize="11" fontFamily="inherit">
          <line x1={ox} y1={oy + H + 18} x2={ox + W} y2={oy + H + 18} />
          <line x1={ox} y1={oy + H + 13} x2={ox} y2={oy + H + 23} />
          <line x1={ox + W} y1={oy + H + 13} x2={ox + W} y2={oy + H + 23} />
          <text x={ox + W / 2} y={oy + H + 34} textAnchor="middle" stroke="none">{cm(dims.widthMm)}</text>
          <line x1={ox - 18} y1={oy} x2={ox - 18} y2={oy + H} />
          <line x1={ox - 23} y1={oy} x2={ox - 13} y2={oy} />
          <line x1={ox - 23} y1={oy + H} x2={ox - 13} y2={oy + H} />
          <text x={ox - 24} y={oy + H / 2} textAnchor="middle" stroke="none" transform={`rotate(-90 ${ox - 24} ${oy + H / 2})`} dy="-4">{cm(dims.heightMm)}</text>
          <line x1={ox + W + 14} y1={oy + H} x2={ox + W + 14 + D} y2={oy + H - D * 0.6} />
          <text x={ox + W + 18 + D} y={oy + H - D * 0.6 + 14} stroke="none">{cm(dims.depthMm)}</text>
        </g>
      </svg>
      <dl className="mt-6 grid w-full max-w-md grid-cols-3 border-y border-line py-4 text-center">
        {[
          [dict.product.dimensions.width, dims.widthMm],
          [dict.product.dimensions.height, dims.heightMm],
          [dict.product.dimensions.depth, dims.depthMm],
        ].map(([l, v]) => (
          <div key={l as string}>
            <dt className="text-[0.7rem] text-ink-500">{l}</dt>
            <dd className="mt-1 font-semibold tabular-nums text-navy">{cm(v as number)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-md text-center text-[0.72rem] leading-relaxed text-ink-500">{dict.product.dimensions.note}</p>
    </div>
  );
}

function Lightbox({ images, start, onClose, t }: { images: ProductImage[]; start: number; onClose: () => void; t: (v: ProductImage["alt"]) => string }) {
  const [i, setI] = useState(start);
  const touch = useRef<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const rtl = document.documentElement.dir === "rtl";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);
  const img = images[i];
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(img.alt)}
      className="fixed inset-0 z-[95] bg-white"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <Image src={img.src} alt={t(img.alt)} fill sizes="100vw" quality={90} className="object-contain" />
      <button type="button" onClick={onClose} autoFocus className="absolute end-4 top-4 grid h-12 w-12 place-items-center rounded-[4px] bg-porcelain-200 text-navy hover:bg-cobalt-100" aria-label="Fermer">
        <X className="h-5 w-5" />
      </button>
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className="absolute start-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-[4px] bg-porcelain-200 text-navy hover:bg-cobalt-100" aria-label="Précédent">
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => go(1)} className="absolute end-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-[4px] bg-porcelain-200 text-navy hover:bg-cobalt-100" aria-label="Suivant">
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm font-semibold tabular-nums text-navy" dir="ltr">
            {i + 1} / {n}
          </p>
        </>
      )}
    </div>,
    document.body,
  );
}
