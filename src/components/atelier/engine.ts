import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MACHINES, type MachineId } from "@/lib/atelier/machines";
import { activePart, HOLD, partOpen } from "@/lib/atelier/timeline";
import type { Model } from "./kit";
import { BUILDERS } from "./models";

/** Where a part's label should aim, in CSS pixels of the canvas box. */
export type Marks = Record<string, { x: number; y: number }>;

export type Engine = {
  /** Scroll progress 0 → 1 (see lib/atelier/timeline). */
  setProgress(p: number): void;
  /** Part painted yellow; null = none, undefined = follow the progress. */
  setActive(id: string | null | undefined): void;
  /** Runs only while the drawing is on screen. */
  setRunning(on: boolean): void;
  resize(): void;
  dispose(): void;
};

const FOV = 20;
const YELLOW = new THREE.Color("#f2b33d");
const damp = (from: number, to: number, speed: number, dt: number) => from + (to - from) * (1 - Math.exp(-speed * dt));

/**
 * Draws one exploded appliance. Plain three.js: renders only when something moves, stops off screen,
 * and frees every GPU resource on dispose. The canvas is transparent: the page paints the background.
 */
export function createEngine(canvas: HTMLCanvasElement, id: MachineId, opts: { onFrame?: (marks: Marks, openness: number) => void; maxDpr?: number; instant?: boolean; preserve?: boolean } = {}): Engine {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: opts.preserve ?? false });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight("#ffffff", 2.1);
  key.position.set(6, 14, 12);
  const rim = new THREE.DirectionalLight("#a9dcc6", 1.1);
  rim.position.set(-10, 4, -6);
  const side = new THREE.DirectionalLight("#c6e6d8", 0.9);
  side.position.set(14, 2, 3);
  scene.add(key, rim, side);

  const model: Model = BUILDERS[id]();
  const ids = MACHINES[id].parts.map((p) => p.id);
  scene.add(model.fixed.group);
  for (const p of ids) for (const piece of model.parts[p].pieces) scene.add(piece.group);

  const axisMat = new THREE.LineDashedMaterial({ color: "#ffffff", transparent: true, opacity: 0, dashSize: 0.55, gapSize: 0.28 });
  for (const [a, b] of model.axes) {
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]), axisMat);
    line.computeLineDistances();
    scene.add(line);
  }

  let width = 1;
  let height = 1;
  let target = 0;
  let progress = 0;
  let forced: string | null | undefined;
  let running = false;
  let raf = 0;
  let last = 0;
  let disposed = false;
  let dirty = true;
  const glow = new Map(ids.map((p) => [p, 0]));
  const view = { size: model.closed.size, x: model.closed.center[0], y: model.closed.center[1], z: model.closed.center[2], yaw: model.yaw };
  const v = new THREE.Vector3();

  const resize = () => {
    const box = canvas.parentElement?.getBoundingClientRect();
    if (!box || !box.width || !box.height) return;
    width = box.width;
    height = box.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    dirty = true;
    wake();
  };

  /** Moves everything one step; returns true while something is still moving. */
  const step = (dt: number) => {
    const snap = opts.instant;
    progress = snap ? target : damp(progress, target, 9, dt);
    if (Math.abs(progress - target) < 0.0002) progress = target;
    const n = ids.length;
    const follow = activePart(progress, n);
    const active = forced === undefined ? (follow === null ? null : ids[follow]) : forced;
    let openness = 0;
    let moving = progress !== target;

    ids.forEach((p, i) => {
      const o = partOpen(progress, i, n);
      openness += o / n;
      const { pieces } = model.parts[p];
      for (const piece of pieces) piece.group.position.set(piece.offset[0] * o, piece.offset[1] * o, piece.offset[2] * o);
      const want = active === p ? 1 : 0;
      const g = snap ? want : damp(glow.get(p)!, want, 8, dt);
      const settled = Math.abs(g - want) < 0.004 ? want : g;
      if (settled !== want) moving = true;
      if (settled !== glow.get(p)) {
        glow.set(p, settled);
        for (const piece of pieces) for (const m of piece.materials.values()) m.mat.color.copy(m.base).lerp(YELLOW, settled * 0.82);
      }
    });
    axisMat.opacity = 0.55 * openness;

    // The frame widens with the number of parts out, then leans towards the part being explained.
    const { closed, open } = model;
    const lean = forced === undefined && follow !== null ? (width > height * 1.2 ? 0.3 : 0.08) : 0;
    const want = { size: THREE.MathUtils.lerp(closed.size, open.size, Math.pow(openness, 0.32)) * (lean ? 0.94 : 1), x: 0, y: 0, z: 0, yaw: model.yaw - (forced === undefined ? Math.sin(progress * Math.PI) * 0.16 : 0) };
    for (const [k, axis] of (["x", "y", "z"] as const).entries()) {
      const c = THREE.MathUtils.lerp(closed.center[k], open.center[k], openness);
      const part = follow !== null && lean ? model.parts[ids[follow]] : null;
      const at = part ? part.anchor[k] + part.pieces[0].offset[k] * partOpen(progress, follow!, n) : c;
      want[axis] = c + (at - c) * lean;
    }
    for (const k of ["size", "x", "y", "z", "yaw"] as const) {
      const next = snap ? want[k] : damp(view[k], want[k], 5, dt);
      if (Math.abs(next - want[k]) > 0.002) moving = true;
      view[k] = next;
    }

    // Fit the square frame in the box whatever its shape, so the canvas matches the poster.
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.fov = width >= height ? FOV : THREE.MathUtils.radToDeg(2 * Math.atan(half * (height / width)));
    camera.updateProjectionMatrix();
    const d = view.size / 2 / half;
    camera.position.set(view.x + Math.sin(view.yaw) * Math.cos(model.pitch) * d, view.y + Math.sin(model.pitch) * d, view.z + Math.cos(view.yaw) * Math.cos(model.pitch) * d);
    camera.lookAt(view.x, view.y, view.z);
    renderer.render(scene, camera);

    if (opts.onFrame) {
      const marks: Marks = {};
      ids.forEach((p, i) => {
        const { anchor, pieces } = model.parts[p];
        const o = partOpen(progress, i, n);
        v.set(anchor[0] + pieces[0].offset[0] * o, anchor[1] + pieces[0].offset[1] * o, anchor[2] + pieces[0].offset[2] * o).project(camera);
        marks[p] = { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
      });
      opts.onFrame(marks, openness);
    }
    return moving;
  };

  const loop = (now: number) => {
    raf = 0;
    if (disposed || !running) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    dirty = false;
    if (step(dt) || dirty) raf = requestAnimationFrame(loop);
    else last = 0;
  };
  function wake() {
    if (!disposed && running && !raf) raf = requestAnimationFrame(loop);
  }

  resize();
  return {
    setProgress(p) {
      target = p;
      wake();
    },
    setActive(a) {
      forced = a;
      dirty = true;
      wake();
    },
    setRunning(on) {
      running = on;
      last = 0;
      if (on) {
        dirty = true;
        wake();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
        for (const mat of mats) mat.dispose();
        if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
      });
      env.dispose();
      renderer.dispose();
    },
  };
}

export { HOLD };
