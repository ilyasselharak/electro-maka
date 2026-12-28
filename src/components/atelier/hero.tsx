"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { MACHINES } from "@/lib/atelier/machines";
import { activePart, clamp01, HOLD, partProgress, phaseOf, type Phase } from "@/lib/atelier/timeline";
import { fill } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import type { Marks } from "./engine";
import { ExplodedFigure } from "./figure";
import { useCanRun3D, useEngine } from "./use-atelier";

const machine = MACHINES.washer;
const cta = "max-sm:h-12 max-sm:px-4 max-sm:text-[0.92rem]";
const N = machine.parts.length;

/**
 * "Voir dedans" story on the home page, below the products (the shop's first screen is ShopHero).
 * The server sends a finished block: heading, button and the poster of the closed machine, then the
 * open drawing with its legend. Browsers that can run the live drawing get a short scroll story
 * (300 svh, was 560 svh as the old hero) instead of that second block.
 */
export function InsideStory() {
  const { dict, href, t, locale } = useI18n();
  const live = useCanRun3D();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPolylineElement>(null);
  const ring = useRef<SVGGElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const tags = useRef(new Map<string, HTMLElement>());
  const progress = useRef(0);
  const [phase, setPhase] = useState<Phase>("closed");
  const [part, setPart] = useState<number | null>(null);
  const partRef = useRef<number | null>(null);
  const rtl = locale === "ar";

  const draw = useCallback(
    (marks: Marks) => {
      const p = partRef.current;
      const box = stage.current?.getBoundingClientRect();
      const from = title.current?.getBoundingClientRect();
      if (line.current && ring.current && box) {
        const m = p === null ? null : marks[machine.parts[p].id];
        line.current.style.opacity = ring.current.style.opacity = m ? "1" : "0";
        if (m && from) {
          const y = from.top - box.top + from.height / 2;
          const x0 = (rtl ? from.left - 14 : from.right + 14) - box.left;
          const bend = m.x + (rtl ? 1 : -1) * Math.min(90, Math.abs(m.x - x0) * 0.4);
          line.current.setAttribute("points", `${x0},${y} ${bend},${y} ${m.x},${m.y}`);
          ring.current.setAttribute("transform", `translate(${m.x} ${m.y})`);
        }
      }
      for (const [id, el] of tags.current) if (marks[id]) el.style.transform = `translate(${marks[id].x}px, ${marks[id].y}px) translate(-50%, -50%)`;
    },
    [rtl],
  );
  const { canvas, engine, ready } = useEngine({ id: "washer", enabled: live, near: track, initial: () => progress.current, onFrame: draw });

  useEffect(() => {
    const el = track.current;
    if (!live || !el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
      const p = clamp01((top - box.top) / Math.max(1, box.height - (window.innerHeight - top)));
      progress.current = p;
      partRef.current = activePart(p, N);
      setPart(partRef.current);
      setPhase(phaseOf(p));
      engine.current?.setProgress(p);
    };
    const on = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [live, engine]);

  const jump = (p: number) => {
    const el = track.current;
    if (!el) return;
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
    const y = el.getBoundingClientRect().top + window.scrollY - top;
    window.scrollTo({ top: y + p * (el.offsetHeight - (window.innerHeight - top)), behavior: "smooth" });
  };

  const started = live && phase !== "closed";
  const current = part === null ? null : machine.parts[part];

  const words = (
    <>
      <h2 id="voir-dedans" className="text-headline font-semibold">{dict.shop.insideTitle}</h2>
      <p className="mt-4 max-w-[42ch] text-[1.02rem] leading-relaxed text-chaux/90 short:text-[0.95rem] short:leading-normal sm:text-[1.15rem]">{dict.shop.insideText}</p>
      <div className="mt-6 flex flex-wrap gap-2 short:mt-4 sm:gap-3">
        {live ? (
          <button type="button" onClick={() => jump(partProgress(0, N))} className={buttonClass("light", "lg", cta)}>
            {dict.hero.secondary}
          </button>
        ) : (
          <a href="#dedans" className={buttonClass("light", "lg", cta)}>
            {dict.hero.secondary}
          </a>
        )}
        <Link href={href("/voir-dedans")} className={buttonClass("onFes", "lg", cta)}>
          {dict.nav.inside}
        </Link>
      </div>
    </>
  );

  return (
    <>
      <section ref={track} aria-labelledby="voir-dedans" className={cn("relative mt-6 sm:mt-10", live && "h-[300svh]")}>
        <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] min-h-[560px] px-2 pb-2 sm:px-3 sm:pb-3">
          <div className="panel-3d on-fes h-full overflow-hidden rounded-[8px] [--panel-inset:8px] sm:[--panel-inset:12px]">
            {/* Drawing: lower half on phones (moves up once the words leave), end side on desktop. */}
            <div
              ref={stage}
              className={cn(
                "absolute inset-x-0 bottom-[5%] h-[46%] short:h-[39%] transition-transform duration-700 ease-[var(--ease-out-expo)] lg:inset-y-0 lg:start-[42%] lg:end-0 lg:h-full lg:translate-y-0",
                started && "max-lg:-translate-y-[82%] max-lg:scale-105",
              )}
            >
              <Image
                src="/images/atelier/washer-closed.webp"
                alt={t(machine.title)}
                fill
                sizes="(max-width: 1024px) 92vw, 60vw"
                className={cn("object-contain", (ready || started) && "invisible")}
              />
              {live && (
                <>
                  {started && !ready && <Image src="/images/atelier/washer-open.webp" alt="" fill sizes="60vw" className="object-contain" />}
                  <div className="absolute inset-0" aria-hidden>
                    <canvas ref={canvas} className={cn("h-full w-full", !ready && "invisible")} />
                  </div>
                  <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible max-lg:hidden" aria-hidden>
                    <polyline ref={line} fill="none" stroke="var(--color-safran)" strokeWidth="2" className="transition-opacity duration-200" style={{ opacity: 0 }} />
                    <g ref={ring} style={{ opacity: 0 }} className="transition-opacity duration-200">
                      <circle r="9" fill="none" stroke="var(--color-ink)" strokeWidth="5" />
                      <circle r="9" fill="none" stroke="var(--color-safran)" strokeWidth="2.5" />
                    </g>
                  </svg>
                  <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-300", phase === "open" && ready ? "opacity-100" : "opacity-0")} aria-hidden dir="ltr">
                    {machine.parts.map((p) => (
                      <span
                        key={p.id}
                        ref={(el) => {
                          if (el) tags.current.set(p.id, el);
                          else tags.current.delete(p.id);
                        }}
                        className="absolute left-0 top-0 whitespace-nowrap rounded-[3px] bg-ink px-1.5 py-0.5 text-[0.66rem] sm:px-2.5 sm:py-1 font-medium text-chaux sm:text-[0.85rem]"
                      >
                        {t(p.name)}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div
              className={cn(
                "absolute inset-x-0 top-0 px-6 pt-8 transition-[opacity,visibility] duration-300 sm:px-12 sm:pt-12 lg:inset-y-0 lg:end-[52%] lg:flex lg:flex-col lg:justify-center lg:pt-0 xl:px-20",
                started && "invisible opacity-0",
              )}
            >
              {words}
            </div>

            {live && (
              <div
                className={cn(
                  "absolute inset-x-0 bottom-0 flex flex-col justify-end px-6 pb-[3.4rem] transition-[opacity,visibility] duration-300 sm:px-12 lg:inset-y-0 lg:end-[66%] lg:justify-center lg:pb-0 xl:ps-20",
                  !started && "invisible opacity-0",
                )}
              >
                <div className="min-h-[9rem] lg:min-h-[15rem]" aria-hidden>
                  <p ref={title} className="w-fit text-headline font-semibold">
                    {current ? t(current.name) : phase === "open" ? t(machine.title) : dict.hero.closing}
                  </p>
                  <p className="mt-3 max-w-[34ch] text-[1.02rem] leading-relaxed text-chaux/90 lg:text-[1.15rem]">{current ? t(current.text) : phase === "open" ? t(machine.intro) : dict.hero.subtitle}</p>
                </div>
                <nav aria-label={dict.inside.list} className="mt-4 short:hidden">
                  <ul className="-ms-2.5 flex flex-wrap gap-x-1 gap-y-1 lg:flex-col lg:items-start">
                    {machine.parts.map((p, i) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => jump(partProgress(i, N))}
                          aria-label={fill(dict.inside.goTo, { part: t(p.name) })}
                          aria-current={part === i ? "step" : undefined}
                          className={cn("min-h-9 rounded-[3px] px-2.5 text-[0.88rem] font-medium transition-colors", part === i ? "bg-safran text-ink" : "text-chaux/75 hover:bg-fes-700 hover:text-chaux")}
                        >
                          {t(p.name)}
                        </button>
                      </li>
                    ))}
                    <li>
                      <button type="button" onClick={() => jump(HOLD)} className={cn("min-h-9 rounded-[3px] px-2.5 text-[0.88rem] font-medium", phase === "open" ? "bg-safran text-ink" : "text-chaux/75 hover:bg-fes-700")}>
                        {dict.inside.all}
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            <p className="absolute bottom-[14px] end-8 max-w-[70%] text-end text-[0.7rem] leading-tight text-chaux/75 sm:bottom-6 sm:end-12 sm:text-[0.78rem]">{dict.hero.note}</p>
          </div>
        </div>
        {live && (
          // Same explanations for screen readers and text browsers, whatever the scroll position.
          <ol className="sr-only">
            {machine.parts.map((p) => (
              <li key={p.id}>
                {t(p.name)} : {t(p.text)}
              </li>
            ))}
          </ol>
        )}
      </section>
      {!live && (
        <div id="dedans" className="container-x pb-4 pt-16 sm:pt-24">
          <ExplodedFigure machine={machine} />
        </div>
      )}
    </>
  );
}
