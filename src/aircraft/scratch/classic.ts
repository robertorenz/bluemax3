import * as THREE from 'three';
import { mergeStatics, stat } from '../loft';
import type { PlaneModel } from '../types';
import { E3 } from './eindecker';
import { layers, type Insignia } from './insignia';
import { F1 } from './camel';
import { V, hinged, mirrorX, muzzleFlash, rigging, type Pt, type SectionFn } from './kit';

/**
 * Low-poly "classic" versions of the scratch-built aircraft: flat colours and
 * a few hundred facets, but laid out from exactly the same dimensions and
 * outlines as the detailed models, so every style has the right silhouette.
 */

type Mat = THREE.MeshLambertMaterial;

/** One flat-shaded material per colour, so mergeStatics can batch a whole aircraft. */
export function palette(): (color: number) => Mat {
  const made = new Map<number, Mat>();
  return (color) => {
    let m = made.get(color);
    if (!m) made.set(color, (m = new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide })));
    return m;
  };
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return stat(m);
}
const cube = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const pipe = (r: number, len: number, seg = 6) => new THREE.CylinderGeometry(r, r, len, seg);

export function bar(a: THREE.Vector3, b: THREE.Vector3, w: number, mat: THREE.Material, deep = w): THREE.Mesh {
  const m = mesh(cube(w, a.distanceTo(b), deep), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

function faces(quads: THREE.Vector3[][]): THREE.BufferGeometry {
  const p: number[] = [];
  for (const [a, b, c, d] of quads) for (const v of [a, b, c, a, c, d]) p.push(v.x, v.y, v.z);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- fuselage

/** Half cross-section, spine to keel, sampled at a handful of angles (index 2-3 is the flat of the flank). */
const ANGLES = [0, 30, 60, 120, 150, 180].map((d) => (d * Math.PI) / 180);
function ring(at: SectionFn, z: number): [number, number][] {
  const s = at(z);
  return ANGLES.map((t) => {
    const c = Math.cos(t);
    const k = c >= 0 ? s.kt : s.kb;
    const h = c >= 0 ? s.top - s.mid : s.mid - s.bot;
    return [s.w * Math.pow(Math.abs(Math.sin(t)), 2 / k), s.mid + h * Math.sign(c) * Math.pow(Math.abs(c), 2 / k)];
  });
}

/** Facets `from`..`to` run spine to keel: 0-3 are the top and flank, 3-5 the belly. */
export function hull(at: SectionFn, zs: number[], mat: THREE.Material, from = 0, to = 5): THREE.Mesh {
  const quads: THREE.Vector3[][] = [];
  for (let i = 0; i < zs.length - 1; i++) {
    const a = ring(at, zs[i]), b = ring(at, zs[i + 1]);
    for (let j = from; j < to; j++) {
      for (const s of [1, -1]) {
        const q = [V(s * a[j][0], a[j][1], zs[i]), V(s * b[j][0], b[j][1], zs[i + 1]), V(s * b[j + 1][0], b[j + 1][1], zs[i + 1]), V(s * a[j + 1][0], a[j + 1][1], zs[i])];
        quads.push(s > 0 ? q : q.reverse());
      }
    }
  }
  return mesh(faces(quads), mat);
}

/** Lay a flat (z, y) shape onto both flanks, following the facet between stations z0 and z1. */
export function flank(a: THREE.Object3D, at: SectionFn, z0: number, z1: number, shape: THREE.Shape, lift: number, mat: THREE.Material): void {
  const r0 = ring(at, z0), r1 = ring(at, z1);
  for (const s of [1, -1]) {
    const g = new THREE.ShapeGeometry(shape, 8);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const z = p.getX(i), y = p.getY(i);
      const f = (z - z0) / (z1 - z0);
      const mix = (j: number, k: 0 | 1) => r0[j][k] + (r1[j][k] - r0[j][k]) * f;
      const v = (y - mix(3, 1)) / (mix(2, 1) - mix(3, 1));
      p.setXYZ(i, s * (mix(3, 0) + (mix(2, 0) - mix(3, 0)) * v + lift), y, z);
    }
    g.computeVertexNormals();
    // Seen from outside, z runs the other way on the port side.
    if (s > 0) g.setIndex([...g.getIndex()!.array].reverse());
    g.computeVertexNormals();
    a.add(stat(new THREE.Mesh(g, mat), false));
  }
}

// ---------------------------------------------------------------- wings

export interface Plan { side: -1 | 1; zLE: (x: number) => number; zTE: (x: number) => number; y: (x: number) => number; thick: number; /** Full chord, when a slab covers only part of the span. */ chord?: number }

/** Depth of a slab at span x: it thins with the chord. */
export const depthAt = (d: Plan, x: number, full = d.chord ?? 1): number => d.thick * Math.min(1, (d.zTE(x) - d.zLE(x)) / full + 0.15);

/** Chamfered slab between span stations: a flat top for the insignia, with bevelled leading and trailing edges. */
export function slab(d: Plan, xs: number[], f0: number, f1: number, top: THREE.Material, under: THREE.Material): THREE.Mesh[] {
  const full = d.chord ?? d.zTE(xs[0]) - d.zLE(xs[0]);
  const section = (x: number): { up: THREE.Vector3[]; lo: THREE.Vector3[] } => {
    const le = d.zLE(x), c = d.zTE(x) - le;
    const t = depthAt(d, x, full);
    const at = (f: number, h: number) => V(d.side * x, d.y(x) + h * t, le + f * c);
    const h = (f: number) => (f <= 0 || f >= 1 ? 0.35 : 1);
    const fs = [f0, ...[0.1, 0.86].filter((f) => f > f0 && f < f1), f1];
    return { up: fs.map((f) => at(f, h(f))), lo: [at(f0, f0 <= 0 ? 0.35 : 0), at(f1, f1 >= 1 ? 0.35 : 0)] };
  };
  const up: THREE.Vector3[][] = [], lo: THREE.Vector3[][] = [];
  const s = xs.map(section);
  const add = (list: THREE.Vector3[][], q: THREE.Vector3[]) => list.push(d.side > 0 ? q : [...q].reverse());
  for (let i = 0; i < s.length - 1; i++) {
    const a = s[i], b = s[i + 1];
    for (let j = 0; j < a.up.length - 1; j++) add(up, [a.up[j], a.up[j + 1], b.up[j + 1], b.up[j]]);
    add(lo, [a.lo[0], b.lo[0], b.lo[1], a.lo[1]]);
    // Hinge faces, where a piece is cut square rather than bevelled.
    if (f0 > 0) add(up, [a.lo[0], a.up[0], b.up[0], b.lo[0]]);
    if (f1 < 1) add(up, [a.up[a.up.length - 1], a.lo[1], b.lo[1], b.up[b.up.length - 1]]);
  }
  for (const e of [s[0], s[s.length - 1]]) {
    for (let j = 0; j < e.up.length - 1; j++) add(up, [e.up[j], e.up[j + 1], e.lo[1], e.lo[0]]);
  }
  return [mesh(faces(up), top), mesh(faces(lo), under)];
}

function disc(r: number, y: number, seg: number, mat: THREE.Material): THREE.Mesh {
  const m = mesh(new THREE.CircleGeometry(r, seg), mat, 0, y, 0, -Math.PI / 2);
  m.castShadow = false;
  return m;
}

// ---------------------------------------------------------------- outlines

export const shapeOf = (pts: [number, number][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));

/** Slab tail surface straight through its outline points; 'h' reads (x, z), 'v' reads (z, y). */
export function plate(pts: Pt[], plane: 'h' | 'v', thick: number, o: THREE.Vector3, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts.map((p) => [p[0], p[1]])), { depth: thick, bevelEnabled: false });
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), t = p.getZ(i) - thick / 2;
    if (plane === 'h') p.setXYZ(i, a - o.x, t, b - o.z); else p.setXYZ(i, t, b - o.y, a - o.z);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
}

/** Keep the part of an outline whose first coordinate lies in [lo, hi]. */
export function clip(pts: Pt[], lo: number, hi: number): Pt[] {
  const cut = (list: Pt[], keep: (v: number) => boolean, at: number): Pt[] => list.flatMap((p, i) => {
    const q = list[(i + 1) % list.length];
    const out: Pt[] = keep(p[0]) ? [p] : [];
    if (keep(p[0]) !== keep(q[0])) out.push([at, p[1] + ((q[1] - p[1]) * (at - p[0])) / (q[0] - p[0])]);
    return out;
  });
  return cut(cut(pts, (v) => v >= lo, lo), (v) => v <= hi, hi);
}

/** Flared iron cross, straight-sided. */
function crossShape(u: number, v: number, r: number): THREE.Shape {
  const a = r * 0.13, b = r * 0.46;
  const arm: [number, number][] = [[a, -a], [r, -b], [r, b], [a, a]];
  return shapeOf([0, 1, 2, 3].flatMap((q) => {
    const c = Math.round(Math.cos((q * Math.PI) / 2)), s = Math.round(Math.sin((q * Math.PI) / 2));
    return arm.map(([x, y]): [number, number] => [u + x * c - y * s, v + x * s + y * c]);
  }));
}
const squareShape = (u: number, v: number, r: number) => shapeOf([[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]]);
const roundShape = (u: number, v: number, r: number) => {
  const s = new THREE.Shape();
  s.absarc(u, v, r, 0, Math.PI * 2, false);
  return s;
};

/** National insignia as stacked flat shapes, bottom first; `up` = -1 where v runs aft. */
export function emblem(kind: Insignia, u: number, v: number, r: number, up: 1 | -1 = 1): [THREE.Shape, number][] {
  return layers(kind, r).map((l) => [shapeOf(l.pts.map(([x, y]) => [u + x, v + y * up])), l.hex]);
}

/** Lay a flat (x, z) shape on a wing. */
export function stamp(shape: THREE.Shape, d: Plan, up: boolean, lift: number, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.ShapeGeometry(shape, 8);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setXYZ(i, d.side * x, d.y(x) + (up ? depthAt(d, x) + lift : -lift), p.getY(i));
  }
  g.computeVertexNormals();
  return stat(new THREE.Mesh(g, mat), false);
}

// ---------------------------------------------------------------- shared fittings

const C = {
  linen: 0xdcca98, white: 0xece6d6, black: 0x1d1c1e, metal: 0xb4bcc2, steel: 0x3c4147, gun: 0x25282c,
  wood: 0x7d5330, strut: 0xa0723f, tyre: 0x45433f, leather: 0x5a3820, brass: 0xb98d45, skin: 0xd3a07c,
  olive: 0x7a7040, oliveTop: 0x8a7f4a, ply: 0x935a31, red: 0xb0372a, navy: 0x27407a,
};

/** Rotary and propeller in one spinning group. */
function engine(c: (n: number) => Mat, z: number, cylR: number, propR: number, bladeZ: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(0, 0, z);
  g.add(...radial(c, cylR), ...airscrew(c, propR, bladeZ));
  return g;
}

export function radial(c: (n: number) => Mat, cylR: number): THREE.Mesh[] {
  const g: THREE.Mesh[] = [];
  g.push(mesh(pipe(cylR * 0.36, 0.26, 9), c(C.steel), 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    g.push(mesh(cube(0.1, cylR * 0.62, 0.12), c(0x74767a), -Math.sin(a) * cylR * 0.66, Math.cos(a) * cylR * 0.66, 0, 0, 0, a));
  }
  return g;
}

/** Two-blade propeller at `bladeZ`, with its shaft. */
export function airscrew(c: (n: number) => Mat, propR: number, bladeZ: number, blades = 2, color = C.wood): THREE.Mesh[] {
  const g = [mesh(pipe(0.08, 0.06 - bladeZ, 8), c(C.steel), 0, 0, bladeZ / 2, Math.PI / 2)];
  for (let i = 0; i < blades; i++) {
    // Each blade tapers and carries a little pitch.
    const b = shapeOf([[-0.05, 0], [0.05, 0], [0.1, propR * 0.45], [0.075, propR * 0.92], [0, propR], [-0.06, propR * 0.92], [-0.09, propR * 0.45]]);
    const m = mesh(new THREE.ExtrudeGeometry(b, { depth: 0.035, bevelEnabled: false }), c(color), 0, 0, bladeZ);
    m.rotation.set(0, 0.35, (i * Math.PI * 2) / blades, 'ZYX');
    g.push(m);
  }
  return g;
}

export function flyer(c: (n: number) => Mat, y: number, z: number, crew: 'ace' | 'jet' | 'civil' = 'ace'): THREE.Group {
  const g = new THREE.Group();
  g.position.set(0, y, z);
  if (crew === 'civil') { // shirt, hair, headset, sunglasses
    g.add(mesh(cube(0.36, 0.3, 0.24), c(0x4f7596), 0, -0.22, 0.03));
    g.add(mesh(cube(0.16, 0.18, 0.15), c(C.skin), 0, 0.05, -0.03));
    g.add(mesh(new THREE.IcosahedronGeometry(0.115, 1), c(0x4a3426), 0, 0.11, 0.025));
    g.add(mesh(cube(0.25, 0.08, 0.07), c(C.gun), 0, 0.07, 0.02));
    g.add(mesh(cube(0.15, 0.04, 0.03), c(C.black), 0, 0.075, -0.11));
    return g;
  }
  if (crew === 'jet') { // flight suit, hard helmet, dark visor, oxygen mask
    g.add(mesh(cube(0.4, 0.3, 0.26), c(0x55603f), 0, -0.22, 0.03));
    g.add(mesh(new THREE.IcosahedronGeometry(0.145, 1), c(0xdfe2e2), 0, 0.09, 0.02));
    g.add(mesh(cube(0.2, 0.09, 0.05), c(C.black), 0, 0.09, -0.115));
    g.add(mesh(cube(0.1, 0.09, 0.08), c(C.gun), 0, -0.01, -0.11));
    return g;
  }
  g.add(mesh(cube(0.4, 0.3, 0.26), c(0x3f2f20), 0, -0.22, 0.03));
  g.add(mesh(cube(0.2, 0.08, 0.2), c(C.white), 0, -0.05, 0.01));
  g.add(mesh(cube(0.16, 0.13, 0.1), c(C.skin), 0, 0.05, -0.07));
  g.add(mesh(new THREE.IcosahedronGeometry(0.125, 1), c(C.leather), 0, 0.09, 0.02));
  g.add(mesh(cube(0.17, 0.05, 0.03), c(C.gun), 0, 0.08, -0.125)); // goggles
  return g;
}

export function cockpit(a: THREE.Object3D, c: (n: number) => Mat, y: number, z: number, w: number, len: number, tilt: number): void {
  const rim = mesh(new THREE.TorusGeometry(1, 0.11, 4, 12), c(C.leather), 0, y, z, Math.PI / 2 + tilt);
  rim.scale.set(w, len, 0.4);
  const hole = mesh(new THREE.CircleGeometry(1, 12), c(C.black), 0, y + 0.008, z, -Math.PI / 2 + tilt);
  hole.scale.set(w, len, 1);
  a.add(rim, hole);
}

export function wheels(a: THREE.Object3D, c: (n: number) => Mat, r: number, x: number, y: number, z: number, cover: number): void {
  for (const s of [-1, 1]) {
    a.add(mesh(pipe(r, 0.12, 14), c(C.tyre), s * x, y, z, 0, 0, Math.PI / 2));
    a.add(mesh(pipe(r * 0.74, 0.15, 12), c(cover), s * x, y, z, 0, 0, Math.PI / 2));
  }
  a.add(mesh(pipe(0.03, x * 2 + 0.2), c(C.steel), 0, y, z, 0, 0, Math.PI / 2));
}

/** Low-sided cowl from (radius, z) pairs; `gap` is the half-angle left open underneath. */
export function cowl(profile: [number, number][], gap: number, mat: THREE.Material): THREE.Mesh {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 14, gap, Math.PI * 2 - gap * 2);
  g.rotateX(Math.PI / 2);
  const p = g.getAttribute('position');
  let low = 0;
  for (let i = 0; i < p.count; i++) low = Math.min(low, p.getY(i));
  if (gap > 0 && low < -profile[1][0] * 0.9) g.rotateZ(Math.PI);
  return mesh(g, mat);
}

function frame(scale: number, offset: THREE.Vector3): { group: THREE.Group; a: THREE.Group } {
  const group = new THREE.Group();
  const a = new THREE.Group();
  a.scale.setScalar(scale);
  a.position.copy(offset);
  group.add(a);
  return { group, a };
}

// ---------------------------------------------------------------- Fokker E.III

export function makeEindeckerClassic(): PlaneModel {
  const c = palette();
  const { group, a } = frame(E3.SCALE, E3.OFFSET);
  const { body, LEN, LE, CHORD, TIP, COCKPIT_Z: zc } = E3;

  a.add(hull(body, [0.44, 0.75, 1.36], c(C.metal)));
  a.add(hull(body, [1.36, 2.2, 3.4, 4.5, LEN], c(C.linen)));
  a.add(mesh(new THREE.CircleGeometry(0.47, 14), c(C.black), 0, 0, 0.45, 0, Math.PI));
  a.add(cowl([[0.44, 0.03], [0.5, 0], [0.535, 0.1], [0.53, 0.38], [0.5, 0.52], [0.4, 0.56]], 0.95, c(C.metal)));
  const prop = engine(c, 0.2, 0.45, 1.26, -0.36);
  a.add(prop);

  // Wings twist in a turn, insignia and all.
  const warp: THREE.Mesh[] = [];
  const mid = 3.5, r = 0.62;
  for (const side of [-1, 1] as const) {
    const y = (x: number) => E3.WING_Y + x * 0.012;
    const plan: Plan = { side, zLE: E3.zLE, zTE: E3.zTE, y, thick: 0.13 };
    const xs = [0.3, 1.1, 1.9, 2.7, 3.5, 4.3, 4.52, 4.66, TIP - 0.01];
    const parts = slab(plan, xs, 0, 1, c(C.linen), c(C.linen));
    const mark = (shape: THREE.Shape, lift: number, mat: Mat) => {
      for (const up of [true, false]) {
        const g = new THREE.ShapeGeometry(shape);
        const p = g.getAttribute('position');
        for (let i = 0; i < p.count; i++) p.setXYZ(i, side * p.getX(i), y(p.getX(i)) + (up ? 0.13 + lift : -lift), p.getY(i));
        g.computeVertexNormals();
        parts.push(new THREE.Mesh(g, mat));
      }
    };
    const zMid = LE + CHORD * 0.48;
    mark(squareShape(mid, zMid, r * 1.08), 0.02, c(C.white));
    mark(crossShape(mid, zMid, r), 0.035, c(C.black));
    for (const m of parts) {
      m.userData.merge = false;
      m.userData.side = side;
      const p = m.geometry.getAttribute('position');
      const d = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) d[i * 3 + 1] = E3.WARP * (Math.abs(p.getX(i)) / TIP) * Math.max(0, (p.getZ(i) - LE) / CHORD - 0.15);
      m.geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)];
      m.geometry.morphTargetsRelative = true;
      m.updateMorphTargets();
      a.add(m);
      warp.push(m);
    }
  }
  flank(a, body, 3.4, 4.5, squareShape(3.95, 0.07, 0.24), 0.012, c(C.white));
  flank(a, body, 3.4, 4.5, crossShape(3.95, 0.07, 0.22), 0.02, c(C.black));

  // Pylon, gun, cockpit.
  const apex = V(0, 1.12, 1.5);
  for (const s of [-1, 1]) for (const z of [1.2, 1.82]) a.add(bar(V(s * 0.3, 0.38, z), apex, 0.04, c(C.steel)));
  a.add(mesh(pipe(0.05, 0.62), c(C.gun), 0.09, 0.6, 0.98, Math.PI / 2));
  a.add(mesh(pipe(0.022, 0.2), c(C.gun), 0.09, 0.6, 0.6, Math.PI / 2));
  a.add(mesh(cube(0.1, 0.16, 0.5), c(C.gun), 0.09, 0.57, 1.54));
  a.add(mesh(pipe(0.09, 0.4, 8), c(C.brass), -0.17, 0.52, 1.5, Math.PI / 2));
  cockpit(a, c, 0.45, zc, 0.32, 0.43, 0.05);
  a.add(flyer(c, 0.64, zc + 0.1));
  const flash = muzzleFlash(0.42);
  flash.position.set(0.09, 0.6, 0.42);
  a.add(flash);

  // Undercarriage and the lower bracing frame.
  const axle = V(0, -1.2, 1.12), keel = V(0, -1.0, 1.75), nose = V(0, -1.0, 1.2);
  for (const s of [-1, 1]) {
    const foot = V(s * 0.76, axle.y, axle.z);
    a.add(bar(V(s * 0.4, -0.42, 0.72), foot, 0.05, c(C.steel)), bar(V(s * 0.4, -0.44, 1.85), foot, 0.05, c(C.steel)));
    a.add(bar(V(s * 0.36, -0.46, 1.4), keel, 0.035, c(C.steel)), bar(nose, foot, 0.035, c(C.steel)));
  }
  a.add(bar(nose, keel, 0.035, c(C.steel)));
  wheels(a, c, 0.36, 0.86, axle.y, axle.z, C.linen);
  const rig: [THREE.Vector3, THREE.Vector3][] = [];
  for (const s of [-1, 1]) for (const x of [2.3, 4.1]) {
    for (const f of [0.13, 0.66]) {
      const z = LE + CHORD * f;
      rig.push([apex, V(s * x, E3.WING_Y + 0.14, z)], [f < 0.5 ? nose : keel, V(s * x, E3.WING_Y, z)]);
    }
  }
  a.add(rigging(rig, 0.5));

  // All-moving tail.
  const hE = V(0, 0.16, E3.ELEV_Z), hR = V(0, 0.13, LEN + 0.02);
  const elevators = [E3.ELEV, mirrorX(E3.ELEV)].map((o) => hinged(plate(o, 'h', 0.07, hE, c(C.linen)), hE));
  const rudder = hinged(plate(E3.RUDDER, 'v', 0.07, hR, c(C.linen)), hR);
  const badge = (shape: THREE.Shape, lift: number, mat: Mat) => {
    for (const s of [1, -1]) rudder.add(mesh(new THREE.ShapeGeometry(shape), mat, s * lift, 0, 0, 0, -Math.PI / 2));
  };
  badge(squareShape(0.17, 0.4, 0.35), 0.043, c(C.white));
  badge(crossShape(0.17, 0.4, 0.32), 0.052, c(C.black));
  mergeStatics(rudder);
  a.add(...elevators, rudder);
  a.add(bar(V(0, -0.03, 5.35), V(0, -0.48, 5.72), 0.05, c(C.wood)));

  mergeStatics(prop);
  mergeStatics(a);
  return { group, prop, elevators, rudders: [rudder], muzzles: [flash], warp };
}

// ---------------------------------------------------------------- Sopwith Camel

export function makeCamelClassic(): PlaneModel {
  const c = palette();
  const { group, a } = frame(F1.SCALE, F1.OFFSET);
  const { body, POST, CHORD, TIP, AILERON: ail, COCKPIT_Z: zc } = F1;

  a.add(hull(body, [0.42, 0.72, 1.04], c(C.metal)));
  a.add(hull(body, [1.04, 1.4, 1.8, 2.42], c(C.ply)));
  a.add(hull(body, [2.42, 3.6, 3.74, 4.3, POST], c(C.olive)));
  a.add(mesh(new THREE.CircleGeometry(0.44, 14), c(C.black), 0, 0, 0.43, 0, Math.PI));
  a.add(cowl([[0.33, 0.1], [0.345, 0.01], [0.41, 0.01], [0.475, 0.16], [0.485, 0.5], [0.38, 0.54]], 0, c(C.red)));
  const prop = engine(c, 0.22, 0.42, 1.29, -0.38);
  a.add(prop);

  // Wings, with ailerons on both.
  const thick = 0.1;
  const cut = 1 - ail.chord / CHORD;
  const L: THREE.Object3D[] = [], R: THREE.Object3D[] = [];
  const plans: Record<string, Plan> = {};
  for (const upper of [true, false]) for (const side of [-1, 1] as const) {
    const le = upper ? F1.LE_U : F1.LE_L;
    const plan: Plan = {
      side, thick, zLE: (x) => le + F1.lead(x), zTE: (x) => le + F1.trail(x), y: (x) => (upper ? F1.Y_U : F1.Y_L + x * F1.DIHEDRAL),
    };
    plans[`${upper}${side}`] = plan;
    const top = c(C.oliveTop), low = c(C.linen);
    a.add(...slab(plan, [0, ail.x0], 0, 1, top, low));
    a.add(...slab(plan, [ail.x0, ail.x1], 0, cut, top, low));
    a.add(...slab(plan, [ail.x1, 3.98, 4.14, 4.23, TIP - 0.005], 0, 1, top, low));
    const at = V(side * ail.x0, plan.y(ail.x0) + thick, le + CHORD * cut);
    const flap = new THREE.Group();
    flap.position.copy(at);
    flap.quaternion.setFromUnitVectors(V(1, 0, 0), V(1, side * (upper ? 0 : F1.DIHEDRAL), 0).normalize());
    flap.userData.base = flap.quaternion.clone();
    a.add(flap);
    a.updateMatrixWorld(true);
    for (const m of slab(plan, [ail.x0 + 0.005, ail.x1 - 0.005], cut + 0.004, 1, top, low)) { a.add(m); flap.attach(m); }
    mergeStatics(flap);
    (side < 0 ? L : R).push(flap);
    // Roundels above the top wing and below the bottom one.
    const y = upper ? plan.y(3.3) + thick : plan.y(3.3);
    [[0.6, C.white], [0.55, C.navy], [0.36, C.white], [0.18, C.red]].forEach(([r, col], i) => {
      const d = disc(r, 0, 20, c(col));
      const lift = 0.01 + i * 0.008;
      d.position.set(side * 3.3, y + (upper ? lift : -lift), le + CHORD * 0.48);
      if (!upper) d.rotation.set(Math.PI / 2, side * F1.DIHEDRAL, 0);
      a.add(d);
    });
  }
  // Clear-view panel in the top wing's centre section.
  a.add(mesh(cube(0.34, 0.012, 0.4), c(0xa9c3d1), 0, F1.Y_U + thick + 0.006, F1.LE_U + 0.8));

  // Flank markings.
  [[0.29, C.white], [0.265, C.navy], [0.175, C.white], [0.088, C.red]].forEach(([r, col], i) => {
    flank(a, body, 2.42, 3.6, roundShape(3.05, 0.03, r), 0.01 + i * 0.006, c(col));
  });
  a.add(hull((z) => { const s = body(z); return { ...s, w: s.w + 0.006, top: s.top + 0.006, bot: s.bot - 0.006 }; }, [3.6, 3.74], c(C.white)));

  // Struts.
  const rig: [THREE.Vector3, THREE.Vector3][] = [];
  for (const s of [-1, 1] as const) {
    const U = plans[`true${s}`], D = plans[`false${s}`];
    for (const f of [0.12, 0.68]) {
      const hi = V(s * F1.STRUT_X, U.y(0), F1.LE_U + CHORD * f);
      const lo = V(s * F1.STRUT_X, D.y(F1.STRUT_X) + thick, F1.LE_L + CHORD * f);
      const cab = V(s * 0.56, U.y(0), F1.LE_U + CHORD * f);
      a.add(bar(lo, hi, 0.05, c(C.strut), 0.1), bar(V(s * 0.38, 0.2, cab.z + 0.1), cab, 0.045, c(C.strut), 0.09));
      rig.push([V(s * 0.4, -0.36, lo.z), hi], [cab, lo]);
    }
  }
  a.add(rigging(rig, 0.5));

  // Guns in the hump, cockpit, pilot.
  const muzzles: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    a.add(mesh(pipe(0.045, 0.66), c(C.gun), s * 0.12, 0.67, 0.84, Math.PI / 2));
    a.add(mesh(cube(0.09, 0.14, 0.44), c(C.gun), s * 0.12, 0.67, 1.36));
    const f = muzzleFlash(0.4);
    f.position.set(s * 0.12, 0.67, 0.4);
    a.add(f);
    muzzles.push(f);
  }
  cockpit(a, c, 0.6, zc, 0.25, 0.35, 0.14);
  a.add(flyer(c, 0.76, zc + 0.08));

  // Undercarriage.
  const ay = -1.22, az = 0.98;
  for (const s of [-1, 1]) {
    const foot = V(s * 0.64, ay + 0.03, az);
    a.add(bar(V(s * 0.35, -0.42, 0.72), foot, 0.05, c(C.strut), 0.08), bar(V(s * 0.37, -0.46, 1.62), foot, 0.05, c(C.strut), 0.08));
  }
  a.add(mesh(cube(1.3, 0.06, 0.16), c(C.strut), 0, ay, az));
  wheels(a, c, 0.35, 0.76, ay, az, C.red);

  // Tail.
  const hE = V(0, F1.TAIL_Y, F1.HINGE_Z), hR = V(0, 0.1, POST);
  const elevators: THREE.Object3D[] = [];
  for (const o of [(p: Pt[]) => p, mirrorX]) {
    const stab = stat(plate(o(F1.STAB), 'h', 0.07, hE, c(C.oliveTop)));
    stab.position.copy(hE);
    a.add(stab);
    const e = hinged(plate(o(F1.ELEV), 'h', 0.06, hE, c(C.oliveTop)), hE);
    elevators.push(e);
    a.add(e);
  }
  const fin = stat(plate(F1.FIN, 'v', 0.07, hR, c(C.olive)));
  fin.position.copy(hR);
  a.add(fin);
  const rudder = new THREE.Group();
  rudder.position.copy(hR);
  [C.navy, C.white, C.red].forEach((col, i) => {
    rudder.add(plate(clip(F1.RUDDER, POST + i * 0.187, POST + (i + 1) * 0.187 + (i === 2 ? 0.1 : 0)), 'v', 0.06, hR, c(col)));
  });
  a.add(rudder);
  a.add(bar(V(0, -0.14, 4.45), V(0, -0.46, 4.86), 0.05, c(C.wood)));

  mergeStatics(prop);
  mergeStatics(a);
  return { group, prop, elevators, rudders: [rudder], muzzles, aileronsL: L, aileronsR: R };
}
