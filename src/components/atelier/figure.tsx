"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n";
import markers from "@/data/atelier-markers.json";
import type { Machine } from "@/lib/atelier/machines";
import { ease, HOLD } from "@/lib/atelier/timeline";
import { fill } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import type { Marks } from "./engine";
import { useCanRun3D, useEngine } from "./use-atelier";

type Points = Record<string, Record<string, number[]>>;

/**
 * Exploded drawing with its legend, for category pages. The server sends the open poster, numbered
 * marks and every explanation; the live drawing replaces the poster when it can.
 */
export function ExplodedFigure({ machine, heading: Heading = "h2", className }: { machine: Machine; heading?: "h2" | "h3"; className?: string }) {
  const { dict, t } = useI18n();
  const capable = useCanRun3D();
  const root = useRef<HTMLDivElement>(null);
  const dots = useRef(new Map<string, HTMLElement>());
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(true);
  const progress = useRef(HOLD);
  const seen = useRef(false);
  const anim = useRef(0);
  const fixed = (markers as Points)[machine.id] ?? {};

  const place = useCallback((marks: Marks, openness: number) => {
    for (const [id, m] of Object.entries(marks)) {
      const el = dots.current.get(id);
      if (!el) continue;
      el.style.left = "0";
      el.style.top = "0";
      el.style.transform = `translate(${m.x}px, ${m.y}px) translate(-50%, -50%)`;
      el.style.opacity = String(Math.max(0, openness * 2 - 1));
    }
  }, []);

  const { canvas, engine, ready } = useEngine({
    id: machine.id,
    enabled: capable,
    near: root,
    // Still below the fold: start closed and open in front of the visitor. Already visible: stay open, like the poster.
    initial: () => {
      const box = root.current?.getBoundingClientRect();
      progress.current = box && box.top > window.innerHeight * 0.75 ? 0 : HOLD;
      return progress.current;
    },
    onFrame: place,
  });

  const run = useCallback(
    (to: number) => {
      cancelAnimationFrame(anim.current);
      const from = progress.current;
      const time = 350 + Math.abs(to - from) * 2600;
      let t0 = 0;
      const tick = (now: number) => {
        t0 ||= now;
        const k = Math.min(1, (now - t0) / time);
        progress.current = from + (to - from) * (k < 1 ? 1 - ease(1 - k) : 1);
        engine.current?.setProgress(progress.current);
        if (k < 1) anim.current = requestAnimationFrame(tick);
      };
      anim.current = requestAnimationFrame(tick);
    },
    [engine],
  );

  useEffect(() => {
    if (!ready) return;
    engine.current?.setActive(active);
  }, [active, engine, ready]);

  useEffect(() => {
    const el = root.current;
    if (!ready || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || seen.current) return;
        seen.current = true;
        run(HOLD);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(anim.current);
    };
  }, [ready, run]);

  const pick = (id: string | null) => {
    setActive(id);
    if (id && !open) {
      setOpen(true);
      run(HOLD);
    }
  };

  return (
    <section className={cn("grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]", className)} aria-labelledby={`atelier-${machine.id}`}>
      <div>
        <div ref={root} className="plaque on-cobalt aspect-square overflow-hidden rounded-[6px]" dir="ltr">
          <Image
            src={`/images/atelier/${machine.id}-open.webp`}
            alt={`${t(machine.title)} : ${dict.inside.view}`}
            fill
            sizes="(max-width: 1024px) 100vw, 52vw"
            className={cn("object-contain", ready && "invisible")}
          />
          {capable && (
            <div className="absolute inset-0" aria-hidden>
              <canvas ref={canvas} className={cn("h-full w-full", !ready && "invisible")} />
            </div>
          )}
          {machine.parts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              ref={(el) => {
                if (el) dots.current.set(p.id, el);
                else dots.current.delete(p.id);
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(p.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
              onFocus={() => pick(p.id)}
              onBlur={() => pick(null)}
              onClick={() => pick(p.id)}
              aria-label={fill(dict.inside.goTo, { part: t(p.name) })}
              style={{ left: `${fixed[p.id]?.[0] ?? 50}%`, top: `${fixed[p.id]?.[1] ?? 50}%`, transform: "translate(-50%, -50%)" }}
              className={cn(
                "absolute grid h-7 w-7 place-items-center rounded-full border-2 text-[0.8rem] font-semibold tabular-nums before:absolute before:-inset-2 before:content-['']",
                active === p.id ? "z-10 border-navy bg-enamel text-navy" : "border-porcelain bg-navy text-porcelain",
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="max-w-[48ch] text-[0.85rem] text-ink-500">{dict.inside.note}</p>
          {ready && (
            <button
              type="button"
              onClick={() => {
                setOpen(!open);
                setActive(null);
                run(open ? 0 : HOLD);
              }}
              className={buttonClass("outline", "sm", "h-11")}
            >
              {open ? dict.inside.close : dict.inside.open}
            </button>
          )}
        </div>
      </div>
      <div>
        <Heading id={`atelier-${machine.id}`} className="text-headline font-semibold text-navy">
          {t(machine.title)}
        </Heading>
        <p className="mt-4 max-w-[46ch] text-[1.05rem] leading-relaxed text-ink-600">{t(machine.intro)}</p>
        <ol className="mt-7 border-t border-line-strong">
          {machine.parts.map((p, i) => (
            <li
              key={p.id}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(p.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
              onClick={() => pick(active === p.id ? null : p.id)}
              className={cn("grid cursor-default grid-cols-[2.2rem_1fr] border-b border-line py-3 transition-colors", active === p.id && "bg-white")}
            >
              <span className={cn("grid h-6 w-6 place-items-center rounded-full text-[0.78rem] font-semibold tabular-nums", active === p.id ? "bg-enamel text-navy" : "bg-navy text-porcelain")}>{i + 1}</span>
              <span>
                <strong className="block font-semibold text-navy">{t(p.name)}</strong>
                <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-ink-600">{t(p.text)}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
