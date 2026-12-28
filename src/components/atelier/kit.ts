import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Procedural building blocks of the exploded drawings. Unit: 1 = 10 cm. No files are downloaded. */

export type V3 = [number, number, number];

const PALETTE = {
  enamel: { color: "#f4f7f5", roughness: 0.32, metalness: 0 },
  plastic: { color: "#e2e9e5", roughness: 0.6, metalness: 0 },
  grey: { color: "#b8c4be", roughness: 0.65, metalness: 0 },
  steel: { color: "#cad4cf", roughness: 0.3, metalness: 0.75 },
  dark: { color: "#1c2a26", roughness: 0.5, metalness: 0.1 },
  rubber: { color: "#2b3833", roughness: 0.85, metalness: 0 },
  copper: { color: "#d98b5f", roughness: 0.35, metalness: 0.7 },
  concrete: { color: "#a6aeaa", roughness: 1, metalness: 0 },
  foam: { color: "#f2e7c4", roughness: 1, metalness: 0 },
  glass: { color: "#c4e4d6", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false },
} satisfies Record<string, THREE.MeshStandardMaterialParameters>;
export type Mat = keyof typeof PALETTE;

const EDGE = "#16211e";

/** One movable piece of the drawing: it owns its materials, so it can be highlighted on its own. */
export class Piece {
  readonly group = new THREE.Group();
  readonly materials = new Map<Mat, { mat: THREE.MeshStandardMaterial; base: THREE.Color }>();
  private readonly line = new THREE.LineBasicMaterial({ color: EDGE, transparent: true, opacity: 0.7 });

  constructor(
    /** Displacement when fully out. */
    readonly offset: V3 = [0, 0, 0],
  ) {}

  material(name: Mat) {
    let m = this.materials.get(name);
    if (!m) {
      const mat = new THREE.MeshStandardMaterial(PALETTE[name]);
      m = { mat, base: mat.color.clone() };
      this.materials.set(name, m);
    }
    return m.mat;
  }

  add(geo: THREE.BufferGeometry, mat: Mat, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], edges: number | false = 28) {
    const mesh = new THREE.Mesh(geo, this.material(mat));
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    if (edges !== false) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edges), this.line));
    this.group.add(mesh);
    return this;
  }

  box(size: V3, mat: Mat, pos?: V3, rot?: V3) {
    return this.add(new THREE.BoxGeometry(...size), mat, pos, rot);
  }
  rounded(size: V3, r: number, mat: Mat, pos?: V3, rot?: V3) {
    const geo = new RoundedBoxGeometry(...size, 4, r);
    // The bevel has no sharp edge: draw the plain box outline, slightly inset, instead.
    const mesh = new THREE.Mesh(geo, this.material(mat));
    mesh.position.set(...(pos ?? [0, 0, 0]));
    mesh.rotation.set(...(rot ?? [0, 0, 0]));
    this.group.add(mesh);
    return this;
  }
  /** Cylinder along Y unless rotated. `open` leaves the ends open and shows the inside. */
  cyl(rTop: number, rBottom: number, h: number, mat: Mat, pos?: V3, rot?: V3, opts: { open?: boolean; seg?: number } = {}) {
    if (opts.open) this.material(mat).side = THREE.DoubleSide;
    return this.add(new THREE.CylinderGeometry(rTop, rBottom, h, opts.seg ?? 56, 1, opts.open), mat, pos, rot);
  }
  ring(r: number, tube: number, mat: Mat, pos?: V3, rot?: V3) {
    return this.add(new THREE.TorusGeometry(r, tube, 14, 72), mat, pos, rot, false);
  }
  tube(points: V3[], r: number, mat: Mat, closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, "catmullrom", 0.2);
    return this.add(new THREE.TubeGeometry(curve, points.length * 10, r, 10, closed), mat, undefined, undefined, false);
  }
  /** Flat outline with optional round holes, extruded along Z. */
  plate(w: number, h: number, depth: number, radius: number, mat: Mat, pos?: V3, holes: { x: number; y: number; r: number }[] = [], rot?: V3) {
    const s = new THREE.Shape();
    const [x, y] = [-w / 2, -h / 2];
    s.moveTo(x + radius, y).lineTo(x + w - radius, y).absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - radius).absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
    s.lineTo(x + radius, y + h).absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + radius).absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
    for (const k of holes) s.holes.push(new THREE.Path().absarc(k.x, k.y, k.r, 0, Math.PI * 2, true));
    return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 40 }), mat, pos, rot);
  }
  /** Many copies of one small shape (holes, fins, blades) in a single draw call. */
  many(geo: THREE.BufferGeometry, mat: Mat, places: { pos: V3; rot?: V3 }[]) {
    const mesh = new THREE.InstancedMesh(geo, this.material(mat), places.length);
    const o = new THREE.Object3D();
    places.forEach((p, i) => {
      o.position.set(...p.pos);
      o.rotation.set(...(p.rot ?? [0, 0, 0]));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    this.group.add(mesh);
    return this;
  }
}

export type Model = {
  /** Pieces that stay in place. */
  fixed: Piece;
  /** Movable pieces by part id, with the point (in closed position) its label aims at. */
  parts: Record<string, { pieces: Piece[]; anchor: V3 }>;
  /** Height of the square frame and its centre, closed and open. */
  closed: { size: number; center: V3 };
  open: { size: number; center: V3 };
  yaw: number;
  pitch: number;
  /** Dash-dot centre lines drawn while the machine is open. */
  axes: [V3, V3][];
};

export const helix = (r: number, h: number, turns: number, at: V3): V3[] =>
  Array.from({ length: turns * 10 + 1 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return [at[0] + Math.cos(a) * r, at[1] + (i / (turns * 10)) * h, at[2] + Math.sin(a) * r];
  });
