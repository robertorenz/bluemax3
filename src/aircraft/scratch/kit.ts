import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { spline, stat, strut } from '../loft';
import { sharedMat, plainMat, flashTexture, discTexture } from '../skins';

/** Geometry kit for the scratch-built airframes. Everything is in metres: +x starboard, +y up, +z aft. */

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const X = V(1, 0, 0);
type UV = [number, number];

// ---------------------------------------------------------------- materials

export const mats = {
  steel: () => sharedMat('sb-steel', () => plainMat(0x3b3f44, 0.42, 0.85)),
  gun: () => sharedMat('sb-gun', () => plainMat(0x23262a, 0.4, 0.85)),
  cylinder: () => sharedMat('sb-cylinder', () => plainMat(0x6b6a66, 0.42, 0.9)),
  brass: () => sharedMat('sb-brass', () => plainMat(0xb98d45, 0.3, 0.95)),
  copper: () => sharedMat('sb-copper', () => plainMat(0xa9653c, 0.35, 0.95)),
  tube: () => sharedMat('sb-tube', () => plainMat(0x4a4f4a, 0.55, 0.35)),
  spruce: () => sharedMat('sb-spruce', () => plainMat(0x8f673c, 0.45, 0)),
  ash: () => sharedMat('sb-ash', () => plainMat(0x7a5530, 0.6, 0)),
  rubber: () => sharedMat('sb-rubber', () => plainMat(0x55524d, 0.9, 0)),
  leather: () => sharedMat('sb-leather', () => plainMat(0x5a3820, 0.55, 0)),
  coat: () => sharedMat('sb-coat', () => plainMat(0x3a2a1c, 0.6, 0)),
  linen: () => sharedMat('sb-linen', () => plainMat(0xd3c194, 0.75, 0)),
  wheelRed: () => sharedMat('sb-wheel-red', () => plainMat(0xa3281c, 0.5, 0)),
  scarf: () => sharedMat('sb-scarf', () => plainMat(0xe6dfcd, 0.9, 0)),
  face: () => sharedMat('sb-face', () => plainMat(0xd3a07c, 0.75, 0)),
  inside: () => sharedMat('sb-inside', () => {
    const m = plainMat(0x2a2118, 0.95, 0);
    m.side = THREE.DoubleSide;
    m.envMapIntensity = 0.05;
    return m;
  }),
  glass: () => sharedMat('sb-glass', () => {
    const m = plainMat(0xbfd6e2, 0.06, 0);
    m.transparent = true;
    m.opacity = 0.42;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
    m.envMapIntensity = 1.3;
    return m;
  }),
  alu: () => sharedMat('sb-alu', () => plainMat(0xb9bfc4, 0.35, 0.85)),
  flame: () => sharedMat('sb-flame', () => new THREE.MeshBasicMaterial({
    color: 0xff9a40, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false,
  })),
  glow: () => sharedMat('sb-glow', () => new THREE.MeshBasicMaterial({ color: 0xe8863d })),
  flash: () => sharedMat('sb-flash', () => new THREE.MeshBasicMaterial({
    map: flashTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  })),
};

// ---------------------------------------------------------------- normals

/** Average normals across duplicated vertices (texture seams) unless the edge is genuinely sharp. */
export function weldNormals(geo: THREE.BufferGeometry, minDot = 0.35): void {
  const p = geo.getAttribute('position');
  const nrm = geo.getAttribute('normal');
  const groups = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) * 5000)},${Math.round(p.getY(i) * 5000)},${Math.round(p.getZ(i) * 5000)}`;
    const g = groups.get(k);
    if (g) g.push(i); else groups.set(k, [i]);
  }
  const a = V(0, 0, 0), b = V(0, 0, 0), sum = V(0, 0, 0);
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    const out: THREE.Vector3[] = g.map((i) => {
      a.fromBufferAttribute(nrm, i);
      sum.set(0, 0, 0);
      for (const j of g) {
        b.fromBufferAttribute(nrm, j);
        if (a.dot(b) > minDot || a.lengthSq() < 0.5) sum.add(b);
      }
      return sum.lengthSq() > 1e-8 ? sum.clone().normalize() : a.clone();
    });
    g.forEach((i, k) => nrm.setXYZ(i, out[k].x, out[k].y, out[k].z));
  }
}

function geometry(pos: number[], uv: number[], idx: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Copy the vertices a subset of faces uses, so one smooth surface can carry two materials. */
function subset(g: THREE.BufferGeometry, idx: number[]): THREE.BufferGeometry {
  const map = new Map<number, number>();
  const out: number[] = [];
  const src = ['position', 'normal', 'uv'] as const;
  const data: number[][] = [[], [], []];
  for (const i of idx) {
    let k = map.get(i);
    if (k === undefined) {
      k = map.size;
      map.set(i, k);
      src.forEach((n, q) => {
        const at = g.getAttribute(n);
        for (let c = 0; c < at.itemSize; c++) data[q].push(at.array[i * at.itemSize + c]);
      });
    }
    out.push(k);
  }
  const s = new THREE.BufferGeometry();
  src.forEach((n, q) => s.setAttribute(n, new THREE.Float32BufferAttribute(data[q], n === 'uv' ? 2 : 3)));
  s.setIndex(out);
  return s;
}

// ---------------------------------------------------------------- fuselage shell

/** Cross-section: half-width, top / waist / bottom heights, corner squareness above and below the waist. */
export interface Section { z: number; w: number; top: number; mid: number; bot: number; kt: number; kb: number }

export type SectionFn = (z: number) => Section;

export function sections(keys: Section[]): SectionFn {
  const f = (pick: (s: Section) => number) => spline(keys.map((k) => ({ z: k.z, v: pick(k) })));
  const w = f((s) => s.w), top = f((s) => s.top), mid = f((s) => s.mid), bot = f((s) => s.bot);
  const kt = f((s) => s.kt), kb = f((s) => s.kb);
  return (z) => ({ z, w: w(z), top: top(z), mid: mid(z), bot: bot(z), kt: kt(z), kb: kb(z) });
}

/**
 * Skin a fuselage. Each flank is unrolled onto the paint sheet: `uv` receives
 * the station z and the distance around the skin from the waist (positive
 * upward), so paint is not stretched over the decking or under the belly.
 */
export function shell(
  at: SectionFn, z0: number, z1: number, stations: number, n: number,
  uv: (z: number, arc: number, side: -1 | 1) => UV, mat: THREE.Material, grow = 0,
): THREE.Mesh {
  const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
  const half = n * 2;
  for (const side of [1, -1] as const) {
    const base = pos.length / 3;
    for (let i = 0; i <= stations; i++) {
      const z = z0 + ((z1 - z0) * i) / stations;
      const s = at(z);
      const ring: [number, number][] = [];
      for (let j = 0; j <= half; j++) {
        const t = (Math.PI * j) / half;
        const c = Math.cos(t), sn = Math.abs(Math.sin(t));
        const k = c >= 0 ? s.kt : s.kb;
        const hh = (c >= 0 ? s.top - s.mid : s.mid - s.bot) + grow;
        ring.push([(s.w + grow) * Math.pow(sn, 2 / k), s.mid + hh * Math.sign(c) * Math.pow(Math.abs(c), 2 / k)]);
      }
      const len = [0];
      for (let j = 1; j <= half; j++) len.push(len[j - 1] + Math.hypot(ring[j][0] - ring[j - 1][0], ring[j][1] - ring[j - 1][1]));
      ring.forEach(([x, y], j) => {
        pos.push(side * x, y, z);
        uvs.push(...uv(z, len[n] - len[j], side));
      });
    }
    const row = half + 1;
    for (let i = 0; i < stations; i++) {
      for (let j = 0; j < half; j++) {
        const a = base + i * row + j, b = a + 1, c = a + row, d = c + 1;
        if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
  }
  const g = geometry(pos, uvs, idx);
  weldNormals(g);
  return stat(new THREE.Mesh(g, mat));
}

/** Height of the skin at half-width x on the upper decking. */
export function deckY(s: Section, x: number): number {
  const f = Math.min(1, Math.abs(x) / s.w);
  return s.mid + (s.top - s.mid) * Math.pow(1 - Math.pow(f, s.kt), 1 / s.kt);
}

/** Distance around the skin from the waist up to half-width x (the paint sheets' v axis). */
export function deckArc(s: Section, x: number): number {
  let arc = 0, px = s.w, py = s.mid;
  for (let i = 1; i <= 40; i++) {
    // March by angle, as the shell does, so the steep and flat parts are both resolved.
    const t = (Math.PI / 2) * (1 - i / 40);
    let nx = s.w * Math.pow(Math.sin(t), 2 / s.kt);
    const done = nx <= Math.abs(x);
    if (done) nx = Math.abs(x);
    const ny = deckY(s, nx);
    arc += Math.hypot(nx - px, ny - py);
    if (done) break;
    px = nx; py = ny;
  }
  return arc;
}

/** Oval cockpit opening: its rim on the skin, and the matching cut-out for each flank's paint. */
export function opening(at: SectionFn, zc: number, half: number, width: number): { rim: THREE.Vector3[]; cut: (c: CanvasRenderingContext2D) => void } {
  const N = 48;
  const rim: THREE.Vector3[] = [];
  const edge: UV[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const z = zc + Math.cos(t) * half, x = Math.sin(t) * width;
    rim.push(V(x, deckY(at(z), x) + 0.006, z));
    if (i <= N / 2) edge.push([z, deckArc(at(z), x) + 0.018]); // tucked just under the rim
  }
  return {
    rim,
    cut: (c) => {
      c.moveTo(zc + half, 2);
      for (const [z, v] of edge) c.lineTo(z, v);
      c.lineTo(zc - half, 2);
      c.closePath();
    },
  };
}

/** Dark cockpit lining, trimmed to stop just under the curved decking all the way round. */
export function lining(at: SectionFn, zc: number, half: number, width: number, depth: number): THREE.Mesh {
  const g = new THREE.CylinderGeometry(1, 1, 1, 36, 1, true);
  const p = g.getAttribute('position');
  const floor = at(zc).top - depth;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * (width + 0.02), z = zc + p.getZ(i) * (half + 0.02);
    p.setXYZ(i, x, p.getY(i) > 0 ? deckY(at(z), x) - 0.012 : floor, z);
  }
  g.computeVertexNormals();
  return part(g, mats.inside());
}

// ---------------------------------------------------------------- fabric wings

export interface WingDef {
  side: -1 | 1;
  /** Leading / trailing edge and height of the chord line along the span. */
  zLE: (x: number) => number;
  zTE: (x: number) => number;
  y: (x: number) => number;
  /** Rib positions, root to the last full rib; the fabric sags between them. */
  ribs: number[];
  tip: number;
  thick: number;
  camber: number;
  uv: (x: number, z: number, upper: boolean) => UV;
  upper: THREE.Material;
  lower: THREE.Material;
  aileron?: { x0: number; x1: number; chord: number };
  /** Metal skin: stretched tight, with no sag between ribs. */
  taut?: boolean;
  /** Wing-warping: how far (m) the tip's trailing edge moves at full deflection. */
  warp?: number;
}

/** Thin, undercambered section: [upper, lower] height in chord units. */
function profile(x: number, thick: number, camber: number): [number, number] {
  const p = 0.34;
  const yc = camber * (x < p ? (2 * p * x - x * x) / (p * p) : (1 - 2 * p + 2 * p * x - x * x) / ((1 - p) * (1 - p)));
  const yt = (thick / 0.2) * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.0986 * x ** 4);
  return [yc + yt, yc - yt];
}

export interface Wing {
  group: THREE.Group;
  aileron?: THREE.Object3D;
  warp: THREE.Mesh[];
  /** Skin point at span x and chord fraction f. */
  at: (x: number, f: number, upper: boolean) => THREE.Vector3;
}

export function fabricWing(d: WingDef, n = 14): Wing {
  const group = new THREE.Group();
  const warp: THREE.Mesh[] = [];
  // Spanwise stations: each rib, then the slack cloth between it and the next.
  const st: { x: number; sag: number }[] = [];
  for (let i = 0; i < d.ribs.length - 1; i++) {
    for (const f of d.taut ? [0, 0.5] : [0, 0.22, 0.5, 0.78]) st.push({ x: d.ribs[i] + (d.ribs[i + 1] - d.ribs[i]) * f, sag: d.taut ? 0 : Math.sin(Math.PI * f) });
  }
  const last = d.ribs[d.ribs.length - 1];
  for (let i = 0; i <= 12; i++) st.push({ x: last + (d.tip - last) * Math.sin((Math.PI / 2) * (i / 12)), sag: 0 });

  const point = (x: number, f: number, upper: boolean, sag: number): THREE.Vector3 => {
    const le = d.zLE(x);
    const te = d.zTE(x) - 0.022 * sag;
    const chord = Math.max(0.002, te - le);
    const [yu, yl] = profile(f, d.thick, d.camber);
    const slack = 1 - 0.13 * sag * Math.sin(Math.PI * Math.min(1, f * 1.05));
    const mean = (yu + yl) / 2;
    return V(d.side * x, d.y(x) + (mean + ((upper ? yu : yl) - mean) * slack) * chord, le + f * chord);
  };

  const skin = (list: { x: number; sag: number; f0: number; f1: number }[]): THREE.BufferGeometry[] => {
    const pos: number[] = [], uvs: number[] = [], idxU: number[] = [], idxL: number[] = [];
    const row = 2 * (n + 1) + 1;
    for (const s of list) {
      for (const upper of [true, false]) {
        for (let i = 0; i <= n; i++) {
          const q = upper ? n - i : i;
          const f = s.f0 + (s.f1 - s.f0) * (1 - Math.cos((q / n) * (Math.PI / 2)));
          const p = point(s.x, f, upper, s.sag);
          pos.push(p.x, p.y, p.z);
          uvs.push(...d.uv(s.x, p.z, upper));
        }
      }
      // Trailing-edge / hinge face: painted to match the top surface.
      const p = point(s.x, s.f1, false, s.sag);
      pos.push(p.x, p.y, p.z);
      uvs.push(...d.uv(s.x, p.z, true));
    }
    for (let i = 0; i < list.length - 1; i++) {
      for (let j = 0; j < row; j++) {
        if (j === row - 2) continue; // coincident points, no face
        const j1 = (j + 1) % row;    // the last one wraps to close the back
        const a = i * row + j, b = i * row + j1, c = a + row, e = (i + 1) * row + j1;
        const out = j <= n || j === row - 1 ? idxU : idxL;
        if (d.side > 0) out.push(a, c, b, b, c, e); else out.push(a, b, c, b, e, c);
      }
    }
    // The upper surface runs aft-to-front: with span outboard this winding faces up.
    const g = geometry(pos, uvs, [...idxU, ...idxL]);
    weldNormals(g, 0.1);
    return d.upper === d.lower ? [g] : [subset(g, idxU), subset(g, idxL)];
  };

  const addSkin = (geos: THREE.BufferGeometry[], parent: THREE.Object3D, fixed: boolean): THREE.Mesh[] => geos.map((g, i) => {
    const m = new THREE.Mesh(g, i === 0 ? d.upper : d.lower);
    m.castShadow = true;
    if (fixed) stat(m);
    parent.add(m);
    return m;
  });

  const list: { x: number; sag: number; f0: number; f1: number }[] = [];
  const a = d.aileron;
  const cut = a ? 1 - a.chord / (d.zTE(a.x0) - d.zLE(a.x0)) : 1;
  if (a) {
    // Doubled stations either end of the aileron bay keep the cut-out crisp.
    for (const s of st) if (s.x < a.x0) list.push({ ...s, f0: 0, f1: 1 });
    list.push({ x: a.x0, sag: 0, f0: 0, f1: 1 }, { x: a.x0, sag: 0, f0: 0, f1: cut });
    for (const s of st) if (s.x > a.x0 && s.x < a.x1) list.push({ ...s, f0: 0, f1: cut });
    list.push({ x: a.x1, sag: 0, f0: 0, f1: cut }, { x: a.x1, sag: 0, f0: 0, f1: 1 });
    for (const s of st) if (s.x > a.x1) list.push({ ...s, f0: 0, f1: 1 });
  } else {
    for (const s of st) list.push({ ...s, f0: 0, f1: 1 });
  }
  const wingMeshes = addSkin(skin(list), group, !d.warp);

  if (d.warp) {
    // The real thing twisted the whole wing with cables; a relative morph target does the same.
    const chord = d.zTE(d.ribs[0]) - d.zLE(d.ribs[0]);
    for (const m of wingMeshes) {
      const p = m.geometry.getAttribute('position');
      const delta = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const out = Math.abs(p.getX(i)) / d.tip;
        const aft = Math.max(0, (p.getZ(i) - d.zLE(0)) / chord - 0.15);
        delta[i * 3 + 1] = d.warp * out * out * aft;
      }
      m.geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(delta, 3)];
      m.geometry.morphTargetsRelative = true;
      m.updateMorphTargets();
      warp.push(m);
    }
  }

  let aileron: THREE.Object3D | undefined;
  if (a) {
    const gap = 0.012;
    const xs = [a.x0 + gap, ...st.filter((s) => s.x > a.x0 + gap && s.x < a.x1 - gap).map((s) => s.x), a.x1 - gap];
    const sagAt = (x: number) => st.find((s) => s.x === x)?.sag ?? 0;
    const meshes = addSkin(skin(xs.map((x) => ({ x, sag: sagAt(x), f0: cut + 0.012, f1: 1 }))), group, false);
    const hin = point(a.x0, cut, true, 0), hout = point(a.x1, cut, true, 0);
    const pivot = new THREE.Group();
    pivot.position.copy(hin);
    pivot.quaternion.setFromUnitVectors(X, hout.sub(hin).multiplyScalar(d.side).normalize());
    pivot.userData.base = pivot.quaternion.clone();
    group.add(pivot);
    group.updateMatrixWorld(true);
    for (const m of meshes) pivot.attach(m);
    aileron = pivot;
  }
  return { group, aileron, warp, at: (x, f, upper) => point(x, f, upper, 0) };
}

/** Quarter-ellipse rounding of a wingtip corner: 0 until x0, 1 at x1. */
export const tipCurve = (x: number, x0: number, x1: number): number => {
  if (x <= x0) return 0;
  const f = Math.min(1, (x - x0) / (x1 - x0));
  return 1 - Math.sqrt(Math.max(0, 1 - f * f));
};

// ---------------------------------------------------------------- tail surfaces

/** Outline point; a third element marks a sharp corner, otherwise the curve runs smoothly through. */
export type Pt = [number, number, 1?];

function smoothOutline(pts: Pt[]): THREE.Vector2[] {
  const out: THREE.Vector2[] = [];
  const start = Math.max(0, pts.findIndex((p) => p[2]));
  const ring = [...pts.slice(start), ...pts.slice(0, start), pts[start]];
  let run: THREE.Vector2[] = [];
  ring.forEach((p, i) => {
    run.push(new THREE.Vector2(p[0], p[1]));
    if ((p[2] && i > 0) || i === ring.length - 1) {
      const c = run.length > 2 ? new THREE.SplineCurve(run).getPoints((run.length - 1) * 6) : run;
      out.push(...c.slice(0, -1));
      run = [run[run.length - 1]];
    }
  });
  return out;
}

/**
 * Steel-tube-and-fabric tail surface from its outline. `plane` 'h' reads the
 * outline as (x, z), 'v' as (z, y). `hinge` becomes the local origin; `uv` is
 * told which face it is painting (-1 = lower or port).
 */
export function tailPlate(
  pts: Pt[], plane: 'h' | 'v', thick: number, hinge: THREE.Vector3, uv: (a: number, b: number, side: -1 | 1) => UV, mat: THREE.Material,
): THREE.Mesh {
  const bevel = thick * 0.42;
  const outline = smoothOutline(pts);
  const src = new THREE.ExtrudeGeometry(new THREE.Shape(outline), {
    depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3,
  });
  const p = src.getAttribute('position');
  const pos: number[] = [], uvs: number[] = [];
  for (let i = 0; i < p.count; i += 3) {
    const side = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2) < 3 * (thick / 2 - bevel) ? -1 : 1;
    for (const j of [i, i + 2, i + 1]) { // the axis swap mirrors the solid, so reverse the winding
      const a = p.getX(j), b = p.getY(j), t = p.getZ(j) - (thick / 2 - bevel);
      if (plane === 'h') pos.push(a - hinge.x, t - 0, b - hinge.z);
      else pos.push(t, b - hinge.y, a - hinge.z);
      uvs.push(...uv(a, b, side));
    }
  }
  src.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const m = new THREE.Mesh(toCreasedNormals(g, 0.9), mat);
  m.castShadow = true;
  return m;
}

/** Hang a surface on a pivot the game can deflect. */
export function hinged(mesh: THREE.Mesh, at: THREE.Vector3): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.copy(at);
  pivot.userData.base = pivot.quaternion.clone();
  pivot.add(mesh);
  return pivot;
}

export const mirrorX = (pts: Pt[]): Pt[] => pts.map((p) => [-p[0], p[1], p[2]] as Pt).reverse();

// ---------------------------------------------------------------- small parts

export function part(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return stat(m);
}

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const rod = (r: number, len: number, seg = 10, r2 = r) => new THREE.CylinderGeometry(r, r2, len, seg);

export function tube(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material, flat = 1): THREE.Mesh {
  return stat(strut(a, b, r, mat, flat));
}

/** Rotary engine: finned cylinders around a crankcase. It turns with the propeller, as rotaries do. */
export function rotary(radius: number, cylinders = 9): THREE.Group {
  const g = new THREE.Group();
  const steel = mats.cylinder();
  g.add(part(rod(radius * 0.36, 0.24, 24), mats.steel(), 0, 0, 0, Math.PI / 2));
  g.add(part(rod(radius * 0.2, 0.34, 18), steel, 0, 0, -0.02, Math.PI / 2));
  const prof: THREE.Vector2[] = [];
  const r0 = radius * 0.32, r1 = radius * 0.93;
  const fins = 9;
  for (let i = 0; i <= fins; i++) {
    const y = r0 + ((r1 - r0) * i) / fins;
    const rr = radius * (0.125 + 0.012 * Math.sin((i / fins) * Math.PI));
    prof.push(new THREE.Vector2(rr * 0.8, y), new THREE.Vector2(rr, y + 0.004), new THREE.Vector2(rr, y + 0.011), new THREE.Vector2(rr * 0.8, y + 0.015));
  }
  prof.push(new THREE.Vector2(radius * 0.07, r1 + 0.025), new THREE.Vector2(0, r1 + 0.027));
  for (let i = 0; i < cylinders; i++) {
    const a = (i * Math.PI * 2) / cylinders;
    const c = new THREE.Group();
    c.rotation.z = a;
    c.add(part(new THREE.LatheGeometry(prof, 12), steel));
    c.add(part(rod(0.007, r1 - r0 + 0.04, 6), mats.steel(), radius * 0.05, (r0 + r1) / 2, -0.085));      // push rod
    c.add(part(rod(0.016, r1 - r0, 8), mats.copper(), radius * 0.13, (r0 + r1) / 2 - 0.01, 0.07, 0, 0, 0.1)); // induction pipe
    c.add(part(box(0.09, 0.014, 0.02), mats.steel(), 0, r1 + 0.03, -0.06));                                // rocker
    g.add(c);
  }
  return g;
}

/** Laminated walnut-and-ash propeller stock. */
function propWood(): THREE.Material {
  return sharedMat('sb-prop', () => {
    const el = document.createElement('canvas');
    el.width = 128; el.height = 256;
    const c = el.getContext('2d')!;
    const cols = ['#7a4a27', '#8f5d33', '#824f2a', '#966439'];
    for (let i = 0; i < 16; i++) { c.fillStyle = cols[i % 4]; c.fillRect(i * 8, 0, 8, 256); }
    for (let i = 0; i < 300; i++) {
      c.fillStyle = `rgba(30,14,4,${0.05 + (i % 7) * 0.02})`;
      c.fillRect((i * 37) % 128, (i * 91) % 256, 1, 20 + (i % 40));
    }
    const m = plainMat(0xffffff, 0.3, 0);
    const t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    m.map = t;
    m.envMapIntensity = 0.7;
    return m;
  });
}

/** One twisted propeller blade along +y, between radius fractions t0 and t1. */
function blade(radius: number, chord: (t: number) => number, t0 = 0, t1 = 1): THREE.BufferGeometry {
  const N = 16, M = 26;
  {
    const pos: number[] = [], uvs: number[] = [], idx: number[] = [];
    for (let i = 0; i <= M; i++) {
      const t = t0 + ((t1 - t0) * i) / M;
      const y = radius * (0.02 + 0.98 * t);
      const c = Math.max(0.004, chord(t));
      const pitch = Math.min(1.15, Math.atan2(0.42, Math.max(0.12, t * 2.6))); // true helical twist
      const th = Math.max(0.006, 0.075 * (1 - t) ** 1.6 + 0.012);
      for (let j = 0; j <= N; j++) {
        const a = (j / N) * Math.PI * 2;
        const u = Math.cos(a) * c * 0.5, w = Math.sin(a) * th * (Math.sin(a) > 0 ? 0.7 : 0.35);
        pos.push(u * Math.cos(pitch) - w * Math.sin(pitch), y, u * Math.sin(pitch) + w * Math.cos(pitch));
        uvs.push(j / N, t);
      }
    }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const geo = geometry(pos, uvs, idx);
    // Face the skin outward whichever way the section ran.
    const nr = geo.getAttribute('normal'), ps = geo.getAttribute('position');
    const k = 13 * (N + 1) + Math.round(N / 4);
    const k2 = 13 * (N + 1) + Math.round((3 * N) / 4);
    if (nr.getZ(k) * (ps.getZ(k) - ps.getZ(k2)) < 0) {
      for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
      geo.setIndex(idx);
      geo.computeVertexNormals();
    }
    weldNormals(geo);
    return geo;
  }
}

/** Metal propeller of `n` blades, with painted tips. */
export function metalProp(radius: number, n: number, tip?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const chord = (t: number) => (0.1 + 0.13 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.1))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.9) / 0.1) ** 2));
  const cut = tip ? 0.92 : 1;
  for (let i = 0; i < n; i++) {
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = stat(new THREE.Mesh(geo, mat));
      m.rotation.z = (i * Math.PI * 2) / n;
      g.add(m);
    };
    add(blade(radius, chord, 0, cut), mats.gun());
    if (tip) add(blade(radius, chord, cut, 1), tip);
  }
  g.add(part(rod(0.1, 0.2, 20), mats.steel(), 0, 0, 0, Math.PI / 2));
  return g;
}

/** Two-blade wooden propeller with a bolted hub. `chord` gives the blade width along its radius (0..1). */
export function woodProp(radius: number, chord: (t: number) => number): THREE.Group {
  const g = new THREE.Group();
  const wood = propWood();
  for (const turn of [0, Math.PI]) {
    const m = stat(new THREE.Mesh(blade(radius, chord), wood));
    m.rotation.z = turn;
    g.add(m);
  }
  g.add(part(rod(0.085, 0.11, 20), wood, 0, 0, 0, Math.PI / 2));
  g.add(part(rod(0.075, 0.014, 20), mats.steel(), 0, 0, -0.062, Math.PI / 2));
  g.add(part(rod(0.022, 0.05, 10), mats.steel(), 0, 0, -0.085, Math.PI / 2));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.add(part(rod(0.008, 0.02, 6), mats.brass(), Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.072, Math.PI / 2));
  }
  return g;
}

export function propDisc(radius: number): THREE.Mesh {
  return new THREE.Mesh(new THREE.CircleGeometry(radius, 48), new THREE.MeshBasicMaterial({
    map: discTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
  }));
}

/** Fabric-covered spoked wheel, axle along x. */
export function wheel(r: number, cover: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const tyre = r * 0.125;
  g.add(part(new THREE.TorusGeometry(r - tyre, tyre, 12, 36), mats.rubber(), 0, 0, 0, 0, Math.PI / 2));
  const cone = [new THREE.Vector2(r - tyre * 1.7, 0.012), new THREE.Vector2(r * 0.6, 0.04), new THREE.Vector2(0.05, 0.085), new THREE.Vector2(0.045, 0.1), new THREE.Vector2(0, 0.1)];
  for (const s of [1, -1]) {
    const m = part(new THREE.LatheGeometry([...cone].reverse(), 32), cover, 0, 0, 0, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.add(m);
    g.add(part(rod(0.03, 0.03, 10), mats.steel(), s * 0.11, 0, 0, 0, 0, Math.PI / 2));
  }
  return g;
}

/** Pilot from the chest up: leather coat, flying helmet, goggles, and a scarf; a flight suit, visor and mask; or a shirt and headset. Origin at the chin. */
export function pilot(crew: 'ace' | 'jet' | 'civil' = 'ace'): THREE.Group {
  const g = new THREE.Group();
  const ball = (r: number, sx: number, sy: number, sz: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = part(new THREE.SphereGeometry(r, 18, 14), mat, x, y, z);
    m.scale.set(sx, sy, sz);
    g.add(m);
  };
  if (crew === 'civil') {
    const shirt = sharedMat('sb-shirt', () => plainMat(0x4f7596, 0.85, 0)), hair = sharedMat('sb-hair', () => plainMat(0x4a3426, 0.9, 0));
    ball(0.18, 1.08, 1.0, 0.72, shirt, 0, -0.25, 0.03);
    for (const s of [-1, 1]) ball(0.085, 1, 1.35, 1, shirt, s * 0.18, -0.27, -0.02);
    ball(0.05, 1, 1.4, 1, mats.face(), 0, -0.06, 0.01);
    ball(0.1, 0.84, 1.06, 0.98, mats.face(), 0, 0.055, -0.014);
    ball(0.103, 0.9, 0.9, 1.0, hair, 0, 0.095, 0.014);
    for (const s of [-1, 1]) {
      ball(0.036, 0.6, 1.1, 1, mats.gun(), s * 0.096, 0.06, 0.0);
      g.add(part(new THREE.CircleGeometry(0.026, 14), mats.gun(), s * 0.036, 0.07, -0.112, 0, Math.PI));
    }
    g.add(part(new THREE.TorusGeometry(0.104, 0.009, 6, 20, Math.PI), mats.gun(), 0, 0.1, 0.0));
    return g;
  }
  if (crew === 'jet') {
    const suit = sharedMat('sb-suit', () => plainMat(0x55603f, 0.8, 0)), shellMat = sharedMat('sb-helmet', () => plainMat(0xdfe2e2, 0.3, 0));
    const visor = sharedMat('sb-visor', () => plainMat(0x14171b, 0.08, 0.3));
    ball(0.2, 1.12, 1.0, 0.72, suit, 0, -0.27, 0.03);
    for (const s of [-1, 1]) ball(0.1, 1, 1.35, 1, suit, s * 0.2, -0.3, -0.02);
    ball(0.128, 0.95, 1.02, 1.08, shellMat, 0, 0.08, 0.016);
    ball(0.12, 0.9, 0.6, 0.98, visor, 0, 0.09, -0.018);
    ball(0.055, 1, 1.05, 1.1, mats.gun(), 0, 0.0, -0.1);
    g.add(tube(V(0, -0.03, -0.13), V(0.08, -0.22, -0.12), 0.017, mats.gun()));
    return g;
  }
  ball(0.2, 1.12, 1.0, 0.72, mats.coat(), 0, -0.27, 0.03);
  for (const s of [-1, 1]) ball(0.1, 1, 1.35, 1, mats.coat(), s * 0.2, -0.3, -0.02);
  g.add(part(new THREE.TorusGeometry(0.078, 0.036, 8, 18), mats.scarf(), 0, -0.05, 0.015, Math.PI / 2 - 0.15));
  ball(0.1, 0.84, 1.06, 0.98, mats.face(), 0, 0.055, -0.014);
  ball(0.108, 0.93, 1.0, 1.04, mats.leather(), 0, 0.08, 0.016);
  for (const s of [-1, 1]) {
    g.add(part(new THREE.TorusGeometry(0.029, 0.009, 6, 14), mats.brass(), s * 0.037, 0.078, -0.104));
    g.add(part(new THREE.CircleGeometry(0.029, 14), mats.gun(), s * 0.037, 0.078, -0.105, 0, Math.PI));
  }
  return g;
}

/** Muzzle-flash cross, hidden until the guns fire. */
export function muzzleFlash(size: number): THREE.Group {
  const m = new THREE.Group();
  for (const ry of [0, Math.PI / 2]) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mats.flash());
    q.rotation.y = ry;
    m.add(q);
  }
  m.visible = false;
  return m;
}

/** Rigging: hairlines up close, fading with distance so one-pixel lines never swamp a small aircraft. */
export function rigging(pairs: [THREE.Vector3, THREE.Vector3][], opacity = 0.6): THREE.LineSegments {
  const g = new THREE.BufferGeometry().setFromPoints(pairs.flat());
  const mat = new THREE.LineBasicMaterial({ color: 0x24272a, transparent: true, opacity });
  const lines = new THREE.LineSegments(g, mat);
  const at = V(0, 0, 0), eye = V(0, 0, 0);
  lines.onBeforeRender = (_r, _s, camera) => {
    const d = at.setFromMatrixPosition(lines.matrixWorld).distanceTo(eye.setFromMatrixPosition(camera.matrixWorld));
    mat.opacity = opacity * THREE.MathUtils.clamp(26 / d, 0.28, 1);
  };
  return lines;
}

/** Evenly spaced ribs from a to b, about `gap` apart. */
export function ribsAt(a: number, b: number, gap: number): number[] {
  const n = Math.round((b - a) / gap);
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
}
