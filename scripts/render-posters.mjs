/**
 * Renders the posters of the exploded drawings from the live scene, plus the position of every part
 * label, so the static version and the 3D version are the same picture.
 *
 *   1. start the site:  npm run dev -- -p 3300
 *   2. npm run render:posters            (BASE_URL=http://localhost:3300 by default)
 *
 * Writes public/images/atelier/* and src/data/atelier-markers.json. It adds a temporary page to
 * src/app while it runs and removes it at the end. Needs Playwright's Chromium.
 */
import { chromium } from "@playwright/test";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sharp = createRequire(import.meta.url)("sharp");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.BASE_URL ?? "http://localhost:3300";
const page_ = join(root, "src/app/[lang]/poster-tmp");
const out = join(root, "public/images/atelier");
const SIZE = 1400;
const ids = ["washer", "ac", "fridge", "heater"];

const source = `"use client";
import { useEffect, useRef } from "react";
import { createEngine, HOLD, type Marks } from "@/components/atelier/engine";
import type { MachineId } from "@/lib/atelier/machines";
export default function Poster() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = window as unknown as { shoot?: (id: MachineId, open: boolean) => Promise<{ png: string; marks: Marks }> };
    w.shoot = (id, open) => new Promise((done) => {
      const canvas = document.createElement("canvas");
      ref.current!.replaceChildren(canvas);
      let marks: Marks = {};
      const e = createEngine(canvas, id, { instant: true, maxDpr: 1, preserve: true, onFrame: (m) => (marks = m) });
      e.setActive(null);
      e.setProgress(open ? HOLD : 0);
      e.setRunning(true);
      setTimeout(() => { const png = canvas.toDataURL("image/png"); e.dispose(); done({ png, marks }); }, 900);
    });
  }, []);
  return <div ref={ref} style={{ position: "fixed", inset: 0, width: ${SIZE}, height: ${SIZE} }} />;
}
`;

await mkdir(out, { recursive: true });
await mkdir(page_, { recursive: true });
await writeFile(join(page_, "page.tsx"), source);
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
try {
  const context = await browser.newContext({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(`${base}/fr/poster-tmp`, { waitUntil: "load", timeout: 120_000 });
  await page.waitForFunction(() => typeof window.shoot === "function", null, { timeout: 60_000 });
  const markers = {};
  for (const id of ids)
    for (const open of [false, true]) {
      const { png, marks } = await page.evaluate(([i, o]) => window.shoot(i, o), [id, open]);
      const raw = Buffer.from(png.split(",")[1], "base64");
      await sharp(raw).resize(1200).webp({ quality: 84, alphaQuality: 90 }).toFile(join(out, `${id}-${open ? "open" : "closed"}.webp`));
      if (id === "washer" && open) await sharp(raw).resize(640).png({ palette: true }).toFile(join(out, "washer-og.png"));
      if (open) markers[id] = Object.fromEntries(Object.entries(marks).map(([k, m]) => [k, [m.x, m.y].map((v) => Math.round((v / SIZE) * 1000) / 10)]));
      console.log(id, open ? "open" : "closed");
    }
  await writeFile(join(root, "src/data/atelier-markers.json"), `${JSON.stringify(markers, null, 2)}\n`);
} finally {
  await browser.close();
  await rm(page_, { recursive: true, force: true });
}
