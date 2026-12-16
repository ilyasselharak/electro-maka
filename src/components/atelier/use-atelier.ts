"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { MachineId } from "@/lib/atelier/machines";
import type { Engine, Marks } from "./engine";

/**
 * Can this visitor get the live drawing? No for reduced motion, data saver, slow networks, weak
 * devices and browsers without WebGL: they keep the poster with exactly the same labels.
 */
let cached: boolean | null = null;
function detect(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return false;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  if (cores <= 2 || memory <= 2) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const on = () => {
    cached = null;
    cb();
  };
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
};
export const useCanRun3D = () => useSyncExternalStore(subscribe, () => (cached ??= detect()), () => false);

type Options = { id: MachineId; enabled: boolean; near: RefObject<HTMLElement | null>; initial?: () => number; onFrame: (marks: Marks, openness: number) => void };

/**
 * Loads three.js after the page is idle and the drawing is close to the screen, runs it only while
 * it is visible and disposes of it on unmount. `ready` turns true once a first frame is painted.
 */
export function useEngine({ id, enabled, near, initial, onFrame }: Options) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [ready, setReady] = useState(false);
  const frame = useRef(onFrame);
  const start = useRef(initial);
  useEffect(() => {
    frame.current = onFrame;
    start.current = initial;
  });

  useEffect(() => {
    const el = near.current;
    const node = canvas.current;
    if (!enabled || !el || !node) return;
    let cancelled = false;
    let requested = false;
    let visible = false;
    let idle: number | ReturnType<typeof setTimeout> = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";

    const boot = async () => {
      try {
        const { createEngine } = await import("./engine");
        if (cancelled) return;
        let first = true;
        const e = createEngine(node, id, {
          onFrame: (m, o) => {
            frame.current(m, o);
            if (first) {
              first = false;
              setReady(true);
            }
          },
        });
        engine.current = e;
        e.setProgress(start.current?.() ?? 0);
        e.setRunning(visible && !document.hidden);
      } catch {
        // No WebGL after all: the poster stays.
      }
    };
    const request = () => {
      if (requested) return;
      requested = true;
      const go = () => {
        idle = hasIdle ? window.requestIdleCallback(() => void boot(), { timeout: 2500 }) : setTimeout(() => void boot(), 300);
      };
      if (document.readyState === "complete") go();
      else window.addEventListener("load", go, { once: true });
    };

    const loadIo = new IntersectionObserver(([e]) => e.isIntersecting && request(), { rootMargin: "500px 0px" });
    const showIo = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      engine.current?.setRunning(visible && !document.hidden);
    }, { rootMargin: "80px 0px" });
    loadIo.observe(el);
    showIo.observe(el);
    const ro = new ResizeObserver(() => engine.current?.resize());
    ro.observe(node.parentElement!);
    const onHide = () => engine.current?.setRunning(visible && !document.hidden);
    const onLost = (e: Event) => {
      e.preventDefault();
      setReady(false);
    };
    document.addEventListener("visibilitychange", onHide);
    node.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
      loadIo.disconnect();
      showIo.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onHide);
      node.removeEventListener("webglcontextlost", onLost);
      engine.current?.dispose();
      engine.current = null;
      setReady(false);
    };
  }, [enabled, id, near]);

  return { canvas, engine, ready };
}
