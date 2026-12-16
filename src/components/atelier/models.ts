import * as THREE from "three";
import type { MachineId } from "@/lib/atelier/machines";
import { helix, Piece, type Model, type V3 } from "./kit";

const Q = Math.PI / 2;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Front-loading washing machine, 60 × 85 × 56 cm. */
function washer(): Model {
  const fixed = new Piece();
  // Outer tub, held by springs and dampers.
  fixed.cyl(2.42, 2.42, 3.5, "plastic", [0, -0.2, -0.45], [Q, 0, 0], { open: true });
  fixed.cyl(2.42, 2.3, 0.25, "plastic", [0, -0.2, -2.25], [Q, 0, 0]);
  for (const z of [-1.7, -0.6, 0.5]) fixed.ring(2.45, 0.07, "grey", [0, -0.2, z]);
  fixed.ring(2.2, 0.24, "rubber", [0, -0.2, 1.42]);
  for (const x of [-1.7, 1.7]) {
    fixed.tube(helix(0.17, 1.5, 7, [x, 1.75, -0.4]), 0.045, "dark");
    fixed.cyl(0.16, 0.16, 1.2, "grey", [x * 0.95, -2.75, 0.5], [0, 0, x > 0 ? 0.32 : -0.32]);
    fixed.cyl(0.09, 0.09, 1.2, "steel", [x * 1.13, -3.45, 0.5], [0, 0, x > 0 ? 0.32 : -0.32]);
  }

  const panel = new Piece([0, 3.1, 4.6]);
  panel.rounded([6, 1.24, 0.5], 0.12, "enamel", [0, 3.6, 2.6]);
  panel.box([1.75, 0.8, 0.06], "plastic", [-1.98, 3.6, 2.87]).box([0.7, 0.1, 0.06], "grey", [-1.98, 3.72, 2.91]);
  panel.cyl(0.42, 0.46, 0.34, "steel", [-0.1, 3.6, 3], [Q, 0, 0]).box([0.07, 0.3, 0.04], "dark", [-0.1, 3.76, 3.18]);
  panel.box([1.2, 0.56, 0.05], "dark", [1.35, 3.6, 2.87]);
  for (const i of range(3)) panel.cyl(0.1, 0.1, 0.08, "grey", [2.3 + i * 0.22, 3.6, 2.88], [Q, 0, 0]);
  panel.box([3.2, 0.9, 0.08], "copper", [0.6, 3.6, 2.28]);

  const door = new Piece([0, 0, 8.2]);
  door.ring(1.68, 0.26, "steel", [0, -0.2, 2.92]).ring(1.4, 0.12, "dark", [0, -0.2, 2.95]);
  const bowl = new THREE.SphereGeometry(1.5, 40, 20, 0, Math.PI * 2, 0, 1.15);
  door.add(bowl, "glass", [0, -0.2, 3.35], [-Q, 0, 0], false);
  door.rounded([0.32, 0.95, 0.24], 0.1, "enamel", [1.72, -0.2, 3.14]);

  const cabinet = new Piece([0, 0, -7.4]);
  for (const x of [-2.94, 2.94]) cabinet.box([0.12, 8.5, 5.3], "enamel", [x, 0, 0]);
  cabinet.box([6, 0.14, 5.5], "enamel", [0, 4.24, 0.02]).box([5.8, 8.4, 0.1], "grey", [0, 0, -2.65]).box([5.9, 0.12, 5.3], "grey", [0, -4.2, 0]);
  for (const x of [-2.5, 2.5]) for (const z of [-2.2, 2.2]) cabinet.cyl(0.24, 0.2, 0.28, "rubber", [x, -4.38, z]);
  const front = new Piece([0, 0, 4.1]);
  front.plate(6, 7.22, 0.14, 0.16, "enamel", [0, -0.65, 2.62], [{ x: 0, y: 0.45, r: 1.78 }]);
  front.plate(1.15, 0.7, 0.05, 0.1, "plastic", [2.1, -3.65, 2.77]);

  const drum = new Piece([0, 0, 4.3]);
  const R = 2.02;
  drum.cyl(R, R, 2.9, "steel", [0, -0.2, -0.35], [Q, 0, 0], { open: true }).cyl(R, R, 0.1, "steel", [0, -0.2, -1.8], [Q, 0, 0]);
  drum.ring(R - 0.06, 0.1, "steel", [0, -0.2, 1.12]);
  const holes = range(9).flatMap((r) =>
    range(44).map((k) => {
      const a = ((k + (r % 2) / 2) / 44) * Math.PI * 2;
      return { pos: [Math.cos(a) * (R + 0.012), -0.2 + Math.sin(a) * (R + 0.012), -1.5 + r * 0.28] as V3, rot: [0, Q, 0] as V3, a };
    }),
  );
  drum.many(new THREE.SphereGeometry(0.055, 8, 6), "dark", holes);
  for (const i of range(3)) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    drum.add(new THREE.BoxGeometry(0.42, 0.34, 2.6), "grey", [Math.cos(a) * (R - 0.22), -0.2 + Math.sin(a) * (R - 0.22), -0.35], [0, 0, a + Q]);
  }
  drum.cyl(0.22, 0.22, 1, "steel", [0, -0.2, -2.2], [Q, 0, 0]);

  const weight = new Piece([0.4, 3.3, -0.4]);
  const arc = new THREE.Shape();
  arc.absarc(0, 0, 3.15, 0.62, Math.PI - 0.62, false);
  arc.absarc(0, 0, 2.48, Math.PI - 0.62, 0.62, true);
  weight.add(new THREE.ExtrudeGeometry(arc, { depth: 1.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 40 }), "concrete", [0, -0.2, -1.1], undefined, 40);
  for (const x of [-1.5, 1.5]) weight.cyl(0.13, 0.13, 0.16, "steel", [x, 2.22, 0.5], [Q, 0, 0], { seg: 6 });

  const motor = new Piece([3.5, -2.3, 2.2]);
  motor.cyl(0.78, 0.78, 1.5, "steel", [0.9, -3.15, -0.6], [Q, 0, 0]);
  for (const i of range(6)) motor.ring(0.8, 0.045, "grey", [0.9, -3.15, -1.2 + i * 0.24]);
  motor.ring(0.5, 0.17, "copper", [0.9, -3.15, 0.22]).cyl(0.13, 0.13, 0.7, "dark", [0.9, -3.15, 0.45], [Q, 0, 0]);
  motor.cyl(0.32, 0.32, 0.3, "dark", [0.9, -3.15, -1.55], [Q, 0, 0]).box([1.9, 0.16, 0.5], "grey", [0.9, -2.4, -0.6]);

  const pump = new Piece([-1.2, -2, 4.4]);
  pump.cyl(0.52, 0.52, 0.55, "plastic", [-1.55, -3.55, 1.1], [Q, 0, 0]).cyl(0.36, 0.36, 0.7, "dark", [-1.55, -3.55, 0.5], [Q, 0, 0]);
  pump.cyl(0.4, 0.4, 0.3, "enamel", [-1.55, -3.55, 1.55], [Q, 0, 0]).box([0.52, 0.12, 0.14], "grey", [-1.55, -3.55, 1.74]);
  pump.tube([[-1.15, -3.3, 1.1], [-0.6, -3.1, 1.1], [-0.2, -3.35, 0.9], [0.25, -3.1, 0.7]], 0.17, "rubber");

  return {
    fixed,
    parts: {
      panel: { pieces: [panel], anchor: [1.35, 3.6, 2.9] },
      door: { pieces: [door], anchor: [0.4, -0.2, 3.4] },
      shell: { pieces: [cabinet, front], anchor: [2.9, 2.4, -0.6] },
      drum: { pieces: [drum], anchor: [0.6, 1.72, 0.2] },
      weight: { pieces: [weight], anchor: [0.6, 2.85, 0.2] },
      motor: { pieces: [motor], anchor: [1.1, -2.6, 0.1] },
      pump: { pieces: [pump], anchor: [-1.55, -3.55, 1.7] },
    },
    closed: { size: 13, center: [0, -0.1, 0] },
    open: { size: 19.5, center: [0.2, 0.2, 0.6] },
    yaw: 0.62,
    pitch: 0.28,
    axes: [[[0, -0.2, -11], [0, -0.2, 13]], [[0.2, -5, 0], [0.2, 7.4, 0]]],
  };
}

const fins = (n: number, step: number, at: (i: number) => V3, size: V3) => ({ geo: new THREE.BoxGeometry(...size), places: range(n).map((i) => ({ pos: at(i * step) })) });

/** Split air conditioner: indoor unit above, outdoor unit below. */
function ac(): Model {
  const fixed = new Piece();
  const IY = 4.2;
  // Indoor back plate, drain tray and electronics.
  fixed.plate(8.2, 2.7, 0.14, 0.3, "plastic", [0, IY, -1]).box([7.9, 0.22, 1.5], "plastic", [0, IY - 1.3, -0.2]);
  fixed.box([0.9, 2, 1.2], "grey", [3.5, IY, -0.3]).box([0.06, 1.5, 0.9], "copper", [3, IY, -0.3]);
  // Pipes between the two units.
  fixed.tube([[3.7, IY - 0.6, -0.9], [4.7, IY - 0.8, -0.9], [4.9, 1.2, -0.9], [4.9, -2, -0.6], [3.7, -3, -0.4]], 0.11, "copper");
  fixed.tube([[3.7, IY - 0.9, -0.9], [4.35, IY - 1.2, -0.9], [4.55, 1.2, -0.9], [4.55, -1.9, -0.6], [3.7, -3.5, -0.4]], 0.07, "copper");
  // Outdoor casing.
  const OY = -3.4;
  fixed.box([7.6, 0.16, 2.9], "grey", [0, OY - 2.7, 0]).box([7.6, 0.14, 2.9], "enamel", [0, OY + 2.7, 0]).box([0.12, 5.3, 2.9], "enamel", [3.74, OY, 0]).box([0.08, 5.2, 2.7], "grey", [1.75, OY, 0]).box([0.1, 5.3, 2.9], "enamel", [-3.74, OY, 0]);
  for (const x of [-2.8, 2.8]) fixed.box([0.7, 0.3, 3.1], "rubber", [x, OY - 2.95, 0]);

  const cover = new Piece([0, 7.4, 1.4]);
  cover.rounded([8.4, 2.9, 0.34], 0.16, "enamel", [0, IY + 0.05, 1]).rounded([8.4, 0.4, 2], 0.16, "enamel", [0, IY + 1.4, 0.1]);
  for (const x of [-4.14, 4.14]) cover.box([0.12, 2.7, 1.9], "enamel", [x, IY, 0]);
  cover.box([7.6, 0.5, 0.1], "plastic", [0, IY - 1.2, 1.2], [0.5, 0, 0]).box([0.9, 0.26, 0.05], "dark", [3.1, IY + 0.4, 1.19]);

  const filters = new Piece([0, 4.5, 3.4]);
  for (const x of [-1.72, 1.72]) {
    filters.plate(3.3, 2, 0.06, 0.12, "grey", [x, IY + 0.15, 0.68], [], [-0.18, 0, 0]);
    filters.many(new THREE.BoxGeometry(0.04, 1.8, 0.08), "dark", range(15).map((i) => ({ pos: [x - 1.47 + i * 0.21, IY + 0.15, 0.73] as V3, rot: [-0.18, 0, 0] as V3 })));
    filters.many(new THREE.BoxGeometry(3, 0.04, 0.08), "dark", range(8).map((i) => ({ pos: [x, IY - 0.6 + i * 0.22, 0.73 - (i - 3.5) * 0.04] as V3, rot: [-0.18, 0, 0] as V3 })));
  }

  const evaporator = new Piece([0, 3.5, -0.4]);
  const f1 = fins(70, 0.1, (s) => [-3.5 + s, IY + 0.25, 0.3], [0.035, 1.9, 0.5]);
  evaporator.many(f1.geo, "steel", f1.places);
  for (const y of [-0.45, 0, 0.45, 0.9]) evaporator.cyl(0.09, 0.09, 7.4, "copper", [-0.02, IY + 0.05 + y, 0.3], [0, 0, Q]);
  for (const y of [-0.22, 0.68]) evaporator.add(new THREE.TorusGeometry(0.225, 0.09, 10, 20, Math.PI), "copper", [-3.7, IY + 0.05 + y, 0.3], [0, 0, Q], false);

  const turbine = new Piece([0, 1.3, 0.4]);
  turbine.many(new THREE.BoxGeometry(6.6, 0.05, 0.26), "dark", range(28).map((i) => { const a = (i / 28) * Math.PI * 2; return { pos: [0, IY - 0.45 + Math.cos(a) * 0.55, -0.25 + Math.sin(a) * 0.55] as V3, rot: [a + 0.5, 0, 0] as V3 }; }));
  for (const x of [-3.3, -1.65, 0, 1.65, 3.3]) turbine.cyl(0.68, 0.68, 0.07, "grey", [x, IY - 0.45, -0.25], [0, 0, Q]);
  turbine.cyl(0.1, 0.1, 7.4, "steel", [0, IY - 0.45, -0.25], [0, 0, Q]);

  const fan = new Piece([0, 0, 4.6]);
  fan.cyl(0.42, 0.42, 0.5, "dark", [-1.05, OY, 0.6], [Q, 0, 0]);
  for (const i of range(3)) {
    const a = (i / 3) * Math.PI * 2;
    const blade = new THREE.Shape();
    blade.moveTo(0.3, -0.25).bezierCurveTo(1, -0.9, 1.9, -0.7, 2.05, -0.1).bezierCurveTo(2.1, 0.5, 1.6, 0.75, 0.3, 0.3).lineTo(0.3, -0.25);
    const g = new THREE.ExtrudeGeometry(blade, { depth: 0.07, bevelEnabled: false, curveSegments: 16 });
    g.rotateX(0.32).rotateZ(a);
    fan.add(g, "plastic", [-1.05, OY, 0.6]);
  }
  fan.cyl(0.36, 0.36, 0.7, "steel", [-1.05, OY, 0.05], [Q, 0, 0]);
  const grille = new Piece([-6.4, 0, 4.4]);
  grille.plate(7.6, 5.3, 0.12, 0.2, "enamel", [0, OY, 1.4], [{ x: -1.05, y: 0, r: 2.25 }]);
  for (const r of [0.5, 0.95, 1.4, 1.85, 2.2]) grille.ring(r, 0.035, "dark", [-1.05, OY, 1.56]);
  for (const i of range(4)) grille.cyl(0.04, 0.04, 4.5, "dark", [-1.05, OY, 1.52], [0, 0, (i / 4) * Math.PI]);

  const compressor = new Piece([5.2, -0.2, 2.2]);
  compressor.cyl(0.78, 0.78, 2.1, "dark", [2.75, OY - 1.2, 0.2]);
  compressor.add(new THREE.SphereGeometry(0.78, 32, 12, 0, Math.PI * 2, 0, Q), "dark", [2.75, OY - 0.15, 0.2], undefined, false);
  compressor.cyl(0.22, 0.22, 1.5, "grey", [3.3, OY - 1.3, 0.75]).tube([[2.75, OY + 0.6, 0.2], [2.75, OY + 1.2, 0.2], [3.15, OY + 1.35, 0.3], [3.3, OY + 0.8, 0.6], [3.3, OY - 0.6, 0.75]], 0.09, "copper");
  for (const a of [0, 2.1, 4.2]) compressor.cyl(0.18, 0.18, 0.22, "rubber", [2.75 + Math.cos(a) * 0.75, OY - 2.4, 0.2 + Math.sin(a) * 0.75]);

  const condenser = new Piece([0, 0, -4.8]);
  const f2 = fins(62, 0.09, (s) => [-3.65 + s, OY, -1.15], [0.03, 4.9, 0.42]);
  condenser.many(f2.geo, "steel", f2.places);
  for (const i of range(9)) condenser.cyl(0.08, 0.08, 5.8, "copper", [-0.9, OY - 2.1 + i * 0.52, -1.15], [0, 0, Q]);
  for (const i of range(4)) condenser.add(new THREE.TorusGeometry(0.26, 0.08, 10, 20, Math.PI), "copper", [2, OY - 1.84 + i * 1.04, -1.15], [0, 0, -Q], false);

  return {
    fixed,
    parts: {
      cover: { pieces: [cover], anchor: [-1.5, IY + 0.4, 1.2] },
      filters: { pieces: [filters], anchor: [-2.6, IY + 0.2, 0.8] },
      evaporator: { pieces: [evaporator], anchor: [2.4, IY + 0.6, 0.55] },
      turbine: { pieces: [turbine], anchor: [-2.2, IY - 0.35, 0.4] },
      fan: { pieces: [fan, grille], anchor: [-1.05, OY, 0.9] },
      compressor: { pieces: [compressor], anchor: [2.9, OY - 0.6, 0.95] },
      condenser: { pieces: [condenser], anchor: [2, OY + 2.3, -1.15] },
    },
    closed: { size: 16, center: [0.2, -0.3, 0] },
    open: { size: 23.5, center: [-0.6, 2.4, 0.4] },
    yaw: 0.5,
    pitch: 0.3,
    axes: [[[0, 3, 0], [0, 12.5, 2]], [[-1.05, OY, -7], [-1.05, OY, 10.5]]],
  };
}

/** Bottom-freezer refrigerator, 60 × 175 × 62 cm. */
function fridge(): Model {
  const fixed = new Piece();
  // Liner and fixed walls: left side, back, top, bottom, divider.
  fixed.box([0.5, 17, 5.4], "enamel", [-2.75, 0, -0.3]).box([6, 0.5, 5.4], "enamel", [0, 8.25, -0.3]).box([6, 0.5, 5.4], "enamel", [0, -6.6, -0.3]).box([5.5, 0.5, 5.3], "plastic", [0, -1.9, -0.3]);
  fixed.box([5.4, 15.6, 0.24], "plastic", [0, 0.6, -2.9]).box([5.6, 0.14, 2.4], "grey", [0, -8.4, -1.7]).box([6, 1.6, 0.14], "enamel", [0, -7.6, 2.3]);
  fixed.box([3, 0.12, 0.5], "glass", [0, 7.9, 0.5]);

  const doors = new Piece([-4.6, 0, 4.6]);
  doors.rounded([6, 9.9, 0.62], 0.2, "enamel", [0, 3.5, 2.85]).rounded([6, 6.1, 0.62], 0.2, "enamel", [0, -4.7, 2.85]);
  doors.box([0.14, 2.6, 0.3], "steel", [-2.4, 0.9, 3.3]).box([0.14, 2, 0.3], "steel", [-2.4, -3.2, 3.3]);
  for (const [y, h] of [[3.5, 9.3], [-4.7, 5.5]]) {
    for (const x of [-2.75, 2.75]) doors.box([0.16, h, 0.14], "rubber", [x, y, 2.48]);
    for (const s of [-1, 1]) doors.box([5.6, 0.16, 0.14], "rubber", [0, y + (s * h) / 2, 2.48]);
  }
  for (const y of [0.6, 3.2, 5.9]) doors.box([4.8, 0.9, 0.7], "glass", [0, y, 2.15]);

  const shelves = new Piece([0, 0, 2.9]);
  for (const y of [5.6, 3.2, 0.9]) shelves.box([4.9, 0.1, 4.2], "glass", [0, y, 0]).box([4.95, 0.16, 0.12], "steel", [0, y, 2.1]);
  shelves.box([4.7, 1.4, 3.7], "glass", [0, -0.75, 0.1]).box([4.8, 1.3, 3.6], "glass", [0, -3.1, 0.1]).box([4.8, 1.3, 3.6], "glass", [0, -4.8, 0.1]);

  const air = new Piece([11.4, 6.2, 0]);
  const f = fins(38, 0.12, (s) => [-2.2 + s, -4.5, -2.35], [0.04, 2.2, 0.6]);
  air.many(f.geo, "steel", f.places);
  for (const y of [-5.3, -4.75, -4.2, -3.65]) air.cyl(0.09, 0.09, 4.9, "copper", [0, y, -2.35], [0, 0, Q]);
  air.plate(4.8, 4.2, 0.1, 0.15, "enamel", [0, -3.9, -1.95], [{ x: 0, y: 1.2, r: 0.8 }]);
  air.ring(0.82, 0.08, "grey", [0, -2.7, -1.84]).cyl(0.2, 0.2, 0.3, "dark", [0, -2.7, -1.8], [Q, 0, 0]);
  for (const i of range(5)) {
    const a = (i / 5) * Math.PI * 2;
    air.add(new THREE.BoxGeometry(0.55, 0.3, 0.04), "dark", [Math.cos(a) * 0.45, -2.7 + Math.sin(a) * 0.45, -1.82], [0.5, 0, a]);
  }

  const body = new Piece([4.4, 0, 0]);
  body.box([0.07, 17, 5.4], "enamel", [2.98, 0, -0.3]).box([0.38, 16.9, 5.3], "foam", [2.75, 0, -0.3]).box([0.06, 14.8, 5.2], "plastic", [2.52, 0.8, -0.3]);

  const condenser = new Piece([0, 0.4, -5.2]);
  const path: V3[] = range(13).flatMap((i): V3[] => (i % 2 ? [[2.2, 6.6 - i, -3.3], [2.2, 6.1 - i, -3.3]] : [[-2.2, 6.6 - i, -3.3], [-2.2, 6.1 - i, -3.3]])).flatMap((p, i, all) => (i % 2 && i < all.length - 1 ? [p, p] : [p]));
  condenser.tube(path, 0.07, "dark");
  condenser.many(new THREE.BoxGeometry(0.04, 13.2, 0.04), "dark", range(23).map((i) => ({ pos: [-2.2 + i * 0.2, 0.2, -3.42] as V3 })));

  const compressor = new Piece([10.6, 0, 0]);
  compressor.add(new THREE.SphereGeometry(0.95, 36, 20), "dark", [0.9, -7.55, -1.8], undefined, false);
  compressor.ring(0.96, 0.06, "grey", [0.9, -7.55, -1.8], [Q, 0, 0]).box([2.1, 0.12, 1.5], "grey", [0.9, -8.25, -1.8]);
  compressor.box([0.4, 0.7, 0.8], "plastic", [-0.15, -7.5, -1.8]).tube([[1.5, -7.1, -1.8], [2, -6.8, -1.9], [2.2, -6.2, -2.4]], 0.08, "copper").tube([[1.2, -6.9, -2], [1.4, -6.5, -2.4], [1.3, -6, -2.6]], 0.08, "copper");

  return {
    fixed,
    parts: {
      doors: { pieces: [doors], anchor: [1.2, 5.6, 3.2] },
      shelves: { pieces: [shelves], anchor: [1.6, 3.2, 2.1] },
      air: { pieces: [air], anchor: [-0.5, -2.7, -1.7] },
      body: { pieces: [body], anchor: [2.75, 1.5, 2.4] },
      condenser: { pieces: [condenser], anchor: [1.4, 5.4, -3.4] },
      compressor: { pieces: [compressor], anchor: [1.2, -7.2, -1] },
    },
    closed: { size: 20.5, center: [0, -0.1, 0] },
    open: { size: 26, center: [2.4, 0.2, 0] },
    yaw: 0.58,
    pitch: 0.2,
    axes: [[[0, 3.4, -9], [0, 3.4, 11]], [[0, -4.7, -5], [0, -4.7, 11]]],
  };
}

/** Wall-hung electric water heater, about 80 litres. */
function heater(): Model {
  const fixed = new Piece();
  const half = (p: Piece, r: number, h: number, t: number, mat: "enamel" | "foam", front: boolean) => {
    const s = new THREE.Shape();
    const [a, b] = front ? [0, Math.PI] : [Math.PI, Math.PI * 2];
    s.absarc(0, 0, r, a, b, false);
    s.absarc(0, 0, r - t, b, a, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 });
    g.rotateX(Q).translate(0, h / 2, 0);
    p.add(g, mat);
  };

  const jacketFront = new Piece([-3.6, 0, 6]);
  half(jacketFront, 2.75, 9, 0.12, "enamel", true);
  jacketFront.rounded([1.5, 0.5, 0.1], 0.05, "dark", [0, -3.2, 2.72]).cyl(0.16, 0.16, 0.14, "steel", [0.45, -3.2, 2.8], [Q, 0, 0]);
  const jacketBack = new Piece([0, 0, -6.4]);
  half(jacketBack, 2.75, 9, 0.12, "enamel", false);
  for (const y of [-2.4, 2.6]) jacketBack.box([3.4, 0.5, 0.14], "grey", [0, y, -2.82]);
  const lid = new Piece([0, 2.3, 0]);
  lid.cyl(2.2, 2.78, 0.5, "enamel", [0, 4.74, 0]);

  const foamFront = new Piece([-2, 0, 3]);
  half(foamFront, 2.6, 8.6, 0.45, "foam", true);
  const foamBack = new Piece([0, 0, -3.5]);
  half(foamBack, 2.6, 8.6, 0.45, "foam", false);

  const tank = new Piece([0, 0.9, 0]);
  tank.cyl(2.1, 2.1, 6.6, "steel", [0, 0, 0]);
  tank.add(new THREE.SphereGeometry(2.1, 44, 14, 0, Math.PI * 2, 0, Q).scale(1, 0.45, 1), "steel", [0, 3.3, 0], undefined, false);
  tank.add(new THREE.SphereGeometry(2.1, 44, 14, 0, Math.PI * 2, 0, Q).scale(1, 0.45, 1), "steel", [0, -3.3, 0], [Math.PI, 0, 0], false);
  for (const y of [-3.3, 3.3]) tank.ring(2.11, 0.07, "grey", [0, y, 0], [Q, 0, 0]);
  tank.box([0.07, 6.5, 0.05], "grey", [0.9, 0, 1.9], [0, 0.44, 0]);
  fixed.cyl(0.17, 0.17, 1.1, "copper", [-1.35, -5.1, 0]).cyl(0.17, 0.17, 1.1, "copper", [1.35, -5.1, 0]);
  fixed.cyl(0.24, 0.24, 0.3, "dark", [-1.35, -5.5, 0], undefined, { seg: 6 }).cyl(0.24, 0.24, 0.3, "steel", [1.35, -5.5, 0], undefined, { seg: 6 });

  const element = new Piece([0, -4.9, 1.4]);
  element.cyl(0.85, 0.85, 0.2, "steel", [0, -4.35, 0]);
  for (const i of range(6)) element.cyl(0.09, 0.09, 0.2, "dark", [Math.cos((i / 6) * Math.PI * 2) * 0.68, -4.5, Math.sin((i / 6) * Math.PI * 2) * 0.68], undefined, { seg: 6 });
  for (const s of [-1, 1]) element.tube([[s * 0.45, -4.3, 0.15], [s * 0.45, -2.6, 0.15], [s * 0.45, -1.4, 0.15], [s * 0.28, -0.95, 0.15], [s * 0.12, -1.4, 0.15], [s * 0.12, -2.6, 0.15], [s * 0.12, -4.3, 0.15]], 0.08, "copper");

  const anode = new Piece([3.6, -4.4, 1.2]);
  anode.cyl(0.24, 0.24, 4.4, "concrete", [0.6, -2, -0.3]).cyl(0.08, 0.08, 0.6, "steel", [0.6, -4.4, -0.3]).cyl(0.26, 0.26, 0.2, "steel", [0.6, -4.6, -0.3], undefined, { seg: 6 });

  const thermostat = new Piece([-4.6, -3.2, 1.2]);
  thermostat.rounded([1.1, 0.8, 0.8], 0.08, "dark", [-0.5, -4.7, 0.2]).cyl(0.22, 0.22, 0.16, "enamel", [-0.5, -5.15, 0.2]);
  thermostat.cyl(0.07, 0.07, 2.4, "copper", [-0.7, -3.1, 0.2]).cyl(0.05, 0.05, 1.8, "steel", [-0.35, -3.4, 0.2]);

  return {
    fixed,
    parts: {
      jacket: { pieces: [jacketFront, jacketBack, lid], anchor: [-0.9, 1.8, 2.6] },
      foam: { pieces: [foamFront, foamBack], anchor: [1.2, 3.4, 2.2] },
      tank: { pieces: [tank], anchor: [0.8, 1.4, 1.95] },
      element: { pieces: [element], anchor: [0.45, -2.2, 0.2] },
      anode: { pieces: [anode], anchor: [0.75, -1.6, -0.1] },
      thermostat: { pieces: [thermostat], anchor: [-0.5, -4.7, 0.6] },
    },
    closed: { size: 13.5, center: [0, -0.3, 0] },
    open: { size: 19.5, center: [-0.8, -1.2, 0] },
    yaw: 0.62,
    pitch: 0.26,
    axes: [[[0, -11, 1], [0, 8, 0]], [[0, 0, -9.5], [0, 0, 10.5]]],
  };
}

export const BUILDERS: Record<MachineId, () => Model> = { washer, ac, fridge, heater };
