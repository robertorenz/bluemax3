import * as THREE from 'three';
import { mergeStatics, stat } from '../loft';
import { paintedSet, plainMat, sharedMat, type Tier } from '../skins';
import type { PlaneModel } from '../types';
import { Sheet, reseed, rnd, type Region } from './paint';
import {
  V, box, fabricWing, hinged, lining, mats, mirrorX, muzzleFlash, opening, part, pilot, propDisc, rigging, rod, rotary, shell,
  tailPlate, tube, wheel, woodProp, type Pt, type SectionFn,
} from './kit';
import * as low from './classic';

/**
 * One assembler for every scratch-built biplane and triplane. An Airframe is a
 * set of measurements (metres; z = 0 at the nose ring, y = 0 the thrust line),
 * its paint, and a `fit` routine for whatever is unique to the type. The same
 * description is built either smooth and painted, or low-poly in flat colours.
 */

export type Style = Tier | 'classic';
type Side = -1 | 1;

const NAMED = {
  steel: 0x3c4147, gun: 0x25282c, cylinder: 0x74767a, brass: 0xb98d45, copper: 0xa9653c,
  spruce: 0xa0723f, ash: 0x7d5330, leather: 0x5a3820, inside: 0x1d1c1e,
};
/** A stock material, or any flat colour. */
export type Role = keyof typeof NAMED | number;

export interface Mark { x: number; f: number; r: number }

export interface WingSpec {
  y: number; le: number; chord: number; tip: number;
  /** Root rib to last full rib. */
  ribs: number[];
  /** Leading / trailing edge along the span, measured aft from `le`. */
  lead: (x: number) => number;
  trail: (x: number) => number;
  /** Slope of the dihedral. */
  rise?: number;
  thick: number; camber: number;
  aileron?: { x0: number; x1: number; chord: number };
  spars: number[];
  top?: Mark;
  under?: Mark;
  /** Paint sheet width in pixels. */
  sheet: number;
  /** Extra low-poly stations, for a root cut-out. */
  cuts?: number[];
}

export interface Airframe {
  key: string;
  scale: number; offset: THREE.Vector3;
  body: SectionFn; post: number;
  /** Metal-skinned length: [front, back]. */
  metal: [number, number];
  wings: WingSpec[];
  cockpit: { z: number; half: number; width: number };
  tail: { hingeZ: number; y: number; stab: Pt[]; elev: Pt[]; fin?: Pt[]; keel?: Pt[]; rudder: Pt[]; rudderY: number };
  gear: { y: number; z: number; track: number; r: number; legs: [THREE.Vector3, THREE.Vector3]; leg: Role; cover: number };
  guns: { x: number; y: number; z: number };
  prop: { radius: number; z: number; rotary?: number };
  side: { z: number; y: number; r: number };
  rudderMark?: { z: number; y: number; r: number };
  nation: 'de' | 'fr';
  paint: {
    seed: number;
    tape: [string, string];
    top: (r: Region, w: WingSpec) => void;
    under: (r: Region, w: WingSpec) => void;
    flank: (r: Region) => void;
    metal: (r: Region) => void;
    vert: (r: Region) => void;
    horiz: (r: Region) => void;
  };
  /** Low-poly colours: `hull` gives each fuselage station the colour that runs aft from it. */
  low: { hull: [number, number][]; wing: number[]; under: number; tailplane: number; fin: number; rudder: number[] };
  fit: (b: Builder) => void;
}

/** What `fit` may use; each style supplies its own version. */
export interface Builder {
  prop: THREE.Group;
  /** Point on wing `i` at span x and chord fraction f. */
  at: (i: number, side: Side, x: number, f: number, upper: boolean) => THREE.Vector3;
  strut: (a: THREE.Vector3, b: THREE.Vector3, r: number, role: Role, flat?: number) => void;
  rod: (r: number, len: number, role: Role, axis: 'x' | 'y' | 'z', x: number, y: number, z: number, r2?: number) => void;
  box: (w: number, h: number, d: number, role: Role, x: number, y: number, z: number, rx?: number) => void;
  /** Ellipsoid fairing. */
  blob: (rx: number, ry: number, rz: number, role: Role, x: number, y: number, z: number) => void;
  /** Surface of revolution about the thrust line from (radius, z) pairs, front to back; `gap` = half-angle open below. */
  turned: (profile: [number, number][], role: Role | 'metal', gap?: number, parent?: THREE.Object3D) => void;
  /** Flat plate facing forward. */
  face: (shape: THREE.Shape, z: number, role: Role) => void;
  wire: (a: THREE.Vector3, b: THREE.Vector3) => void;
}

// ---------------------------------------------------------------- paint helpers

const zLE = (w: WingSpec) => (x: number) => w.le + w.lead(x);
const zTE = (w: WingSpec) => (x: number) => w.le + w.trail(x);
const yAt = (w: WingSpec) => (x: number) => w.y + x * (w.rise ?? 0);

/** Wavy camouflage bands crossing the u axis; `lean` slants them. */
export function bands(r: Region, colors: string[], width: number, lean: number, rough = 0.66): void {
  const { u0, u1, v0, v1 } = r.m;
  const lo = Math.min(u0, u1) - Math.abs(lean), hi = Math.max(u0, u1) + Math.abs(lean);
  const n = Math.ceil((hi - lo) / width);
  const edges = Array.from({ length: n + 2 }, (_, i) => ({ u: lo + (i + (rnd() - 0.5) * 0.35) * width, a: width * (0.08 + rnd() * 0.14), p: rnd() * 6 }));
  const at = (e: typeof edges[0], t: number) => e.u + lean * (t - 0.5) + Math.sin(e.p + t * 5) * e.a;
  for (let i = 0; i <= n; i++) {
    r.fill((c) => {
      for (let k = 0; k <= 16; k++) c.lineTo(at(edges[i], k / 16), v0 + ((v1 - v0) * k) / 16);
      for (let k = 16; k >= 0; k--) c.lineTo(at(edges[i + 1], k / 16) + 0.01, v0 + ((v1 - v0) * k) / 16);
    }, { c: colors[i % colors.length], r: rough });
  }
}

/** Fokker's streaked finish: dope brushed out thinly across the fabric. */
export function streaks(r: Region, colors: string[], perMetre: number, lean: number): void {
  const { u0, u1, v0, v1 } = r.m;
  const lo = Math.min(u0, u1), len = Math.abs(u1 - u0);
  for (let i = 0; i < len * perMetre; i++) {
    const u = lo + rnd() * len, a = v0 + (v1 - v0) * (rnd() * 0.6 - 0.2), b = a + (v1 - v0) * (0.4 + rnd() * 0.7);
    const w = 0.02 + rnd() * 0.06, bow = (rnd() - 0.5) * 0.08;
    r.line((c) => { c.moveTo(u, a); c.quadraticCurveTo(u + lean / 2 + bow, (a + b) / 2, u + lean, b); }, w, { c: colors[i % colors.length], a: 0.22 + rnd() * 0.3 });
  }
}

/** Paint the underside of a flank in another colour, following the lower longeron. */
export function belly(r: Region, body: SectionFn, color: string): void {
  const lo = Math.min(r.m.u0, r.m.u1), hi = Math.max(r.m.u0, r.m.u1);
  r.fill((c) => {
    c.moveTo(hi, -2);
    c.lineTo(lo, -2);
    for (let i = 0; i <= 20; i++) {
      const z = lo + ((hi - lo) * i) / 20, s = body(z);
      c.lineTo(z, -(s.mid - s.bot) - 0.02);
    }
  }, { c: color, r: 0.72 });
}

const FRENCH = ['#a8301f', '#e9e4d6', '#2f4f86'];
function insignia(r: Region, nation: 'de' | 'fr', u: number, v: number, size: number): void {
  if (nation === 'de') r.ironCross(u, v, size);
  else r.roundel(u, v, size, false, FRENCH);
}

/** Metric bounds of some outlines, with room for the curves to overshoot. */
function bounds(...lists: (Pt[] | undefined)[]): { a0: number; a1: number; b0: number; b1: number } {
  const p = lists.flatMap((l) => l ?? []);
  const a = p.map((q) => q[0]), b = p.map((q) => q[1]);
  return { a0: Math.min(...a) - 0.05, a1: Math.max(...a) + 0.05, b0: Math.min(...b) - 0.05, b1: Math.max(...b) + 0.05 };
}

const GIRTH = 1.02;

function paint(d: Airframe, tier: Tier, k: number, hole: (c: CanvasRenderingContext2D) => void) {
  const worn = tier === 'photoreal';
  const S = (n: number) => Math.max(64, Math.round(n * (worn ? 1 : 0.5) * k));
  const relief = worn ? 2.3 : 1.4;
  const P = d.paint;
  reseed(P.seed);
  const finish = (r: Region) => {
    if (worn) r.mottle([[1.2, 0.45], [0.4, 0.3], [0.09, 0.15]]);
    r.grain(worn ? 0.22 : 0.08, worn ? 0.1 : 0);
  };

  const wings = d.wings.map((w) => {
    const s = new Sheet(S(w.sheet), S(w.sheet / 2));
    const m = { u0: 0, u1: w.tip + 0.02, v0: -(w.chord + 0.02), v1: 0.02 };
    const top = s.region(0, 0, 1, 0.5, m), under = s.region(0, 0.5, 1, 0.5, m);
    for (const [r, coat, tape, mark] of [[top, P.top, P.tape[0], w.top], [under, P.under, P.tape[1], w.under]] as const) {
      coat(r, w);
      finish(r);
      r.ribTapes(w.ribs, m.v0, m.v1, tape, 0.028);
      for (const f of w.spars) r.rect(0, -w.chord * f - 0.028, w.tip, -w.chord * f + 0.028, { c: '#1d180c', a: 0.1, h: 0.55 });
      r.rect(0, -0.045, w.tip, 0.03, { c: tape, a: 0.3, h: 0.56 });
      if (mark) insignia(r, d.nation, mark.x, -w.chord * mark.f, mark.r);
      if (worn) for (let i = 0; i < 20; i++) r.stain(0.2 + rnd() * (w.tip - 0.6), -0.05 - rnd() * 0.35, 0, -0.35 - rnd() * 0.5, 0.03 + rnd() * 0.07, '34,24,10', 0.12 + rnd() * 0.12);
    }
    return { s, top, under };
  });

  const skin = new Sheet(S(2048), S(1024));
  const [z0, z1] = [d.metal[1] - 0.02, d.post];
  const port = skin.region(0, 0, 1, 0.5, { u0: z0, u1: z1, v0: -GIRTH, v1: GIRTH });
  const star = skin.region(0, 0.5, 1, 0.5, { u0: z1, u1: z0, v0: -GIRTH, v1: GIRTH });
  for (const r of [port, star]) {
    P.flank(r);
    finish(r);
    insignia(r, d.nation, d.side.z, d.side.y - d.body(d.side.z).mid, d.side.r);
    if (worn) {
      for (let i = 0; i < 20; i++) r.stain(z0 + rnd() * 0.5, -0.7 + rnd() * 0.75, 0.8 + rnd() * 2.2, 0.08, 0.04 + rnd() * 0.08, '30,20,8', 0.16 + rnd() * 0.2);
      r.stain(z0, -0.78, 3.2, 0.32, 0.2, '40,26,10', 0.45);
    }
    r.hole(hole);
  }

  const metal = new Sheet(S(1024), S(512));
  const plate = metal.region(0, 0, 1, 1, { u0: 0, u1: d.metal[1] + 0.08, v0: -GIRTH, v1: GIRTH });
  P.metal(plate);
  plate.grain(0.14);
  if (worn) {
    plate.mottle([[0.4, 0.3], [0.1, 0.18]]);
    for (let i = 0; i < 22; i++) plate.stain(0.3 + rnd() * 0.3, -1 + rnd() * 1.1, 0.3 + rnd() * 0.4, 0, 0.02 + rnd() * 0.05, '40,26,10', 0.25 + rnd() * 0.3);
  }

  const T = d.tail;
  const tail = new Sheet(S(1024), S(512));
  const bv = bounds(T.fin, T.rudder, T.keel), bh = bounds(T.stab, T.elev);
  const vert = tail.region(0, 0, 0.5, 1, { u0: bv.a0, u1: bv.a1, v0: bv.b0, v1: bv.b1 });
  const horiz = tail.region(0.5, 0, 0.5, 1, { u0: 0, u1: bh.a1, v0: -bh.b1, v1: -bh.b0 });
  P.vert(vert);
  P.horiz(horiz);
  for (const r of [vert, horiz]) if (worn) r.mottle([[0.4, 0.28]]);
  horiz.ribTapes([0.25, 0.5, 0.75, 1, 1.25], -bh.b1, -bh.b0, P.tape[0], 0.022);
  const q = d.rudderMark;
  if (q) insignia(vert, d.nation, q.z, q.y, q.r);

  const metalMat = metal.material({ relief: 1.3, env: 0.7 });
  metalMat.side = THREE.DoubleSide; // the inside of the cowl shows
  const set: Record<string, THREE.Material> = {
    skin: skin.material({ relief, cutout: true, env: 0.4 }), metal: metalMat, tail: tail.material({ relief, env: 0.3 }),
  };
  wings.forEach((w, i) => { set[`wing${i}`] = w.s.material({ relief, env: 0.3 }); });
  return { set, uv: { wings, port, star, plate, vert, horiz } };
}

// ---------------------------------------------------------------- smooth build

const layouts = new WeakMap<THREE.Material, ReturnType<typeof paint>['uv']>();
const tint = (hex: number) => sharedMat(`sb-tint-${hex.toString(16)}`, () => plainMat(hex, 0.45, 0));
const smooth = (role: Role): THREE.Material => (typeof role === 'number' ? tint(role) : mats[role]());
const AXIS = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] } as const;

const bladeChord = (t: number) => (0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.08)) ** 1.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.88) / 0.12) ** 2));

function frame(d: Airframe): { group: THREE.Group; a: THREE.Group; prop: THREE.Group } {
  const group = new THREE.Group(), a = new THREE.Group(), prop = new THREE.Group();
  a.scale.setScalar(d.scale);
  a.position.copy(d.offset);
  prop.position.z = d.prop.z;
  a.add(prop);
  group.add(a);
  return { group, a, prop };
}

function buildSmooth(d: Airframe, tier: Tier): PlaneModel {
  const hatch = opening(d.body, d.cockpit.z, d.cockpit.half, d.cockpit.width);
  const M = paintedSet(`${d.key}-${tier}`, (k) => {
    const p = paint(d, tier, k, hatch.cut);
    layouts.set(p.set.skin, p.uv);
    return p.set;
  });
  const R = layouts.get(M.skin)!;
  const { group, a, prop } = frame(d);
  const steel = mats.steel(), gunM = mats.gun(), leather = mats.leather();
  const rig: [THREE.Vector3, THREE.Vector3][] = [];

  a.add(shell(d.body, d.metal[0], d.metal[1], 12, 18, (z, s) => R.plate.uv(z, s), M.metal));
  a.add(shell(d.body, d.metal[1], d.post, 48, 18, (z, s, side) => (side < 0 ? R.port : R.star).uv(z, s), M.skin));

  const wings = d.wings.map((w, i) => ([-1, 1] as const).map((side) => {
    const g = fabricWing({
      side, zLE: zLE(w), zTE: zTE(w), y: yAt(w), ribs: w.ribs, tip: w.tip, thick: w.thick, camber: w.camber,
      uv: (x, z, up) => (up ? R.wings[i].top : R.wings[i].under).uv(x, w.le - z),
      upper: M[`wing${i}`], lower: M[`wing${i}`], aileron: w.aileron,
    });
    a.add(g.group);
    return g;
  }));

  // ---- propeller, and the engine too where it is a rotary
  if (d.prop.rotary) prop.add(rotary(d.prop.rotary));
  const blades = woodProp(d.prop.radius, bladeChord);
  const bz = d.prop.rotary ? -0.38 : 0;
  blades.position.z = bz;
  prop.add(blades);
  if (bz) prop.add(part(rod(0.05, 0.32, 12), steel, 0, 0, -0.2, Math.PI / 2));
  const disc = propDisc(d.prop.radius + 0.01);
  disc.position.z = d.prop.z + bz;
  a.add(disc);

  d.fit({
    prop,
    at: (i, side, x, f, upper) => wings[i][side < 0 ? 0 : 1].at(x, f, upper),
    strut: (p, q, r, role, flat = 1) => a.add(tube(p, q, r, smooth(role), flat)),
    rod: (r, len, role, axis, x, y, z, r2 = r) => a.add(part(rod(r, len, 18, r2), smooth(role), x, y, z, ...AXIS[axis])),
    box: (w, h, l, role, x, y, z, rx = 0) => a.add(part(box(w, h, l), smooth(role), x, y, z, rx)),
    blob: (rx, ry, rz, role, x, y, z) => {
      const m = part(new THREE.SphereGeometry(1, 24, 16), smooth(role), x, y, z);
      m.scale.set(rx, ry, rz);
      a.add(m);
    },
    turned: (profile, role, gap = 0, parent = a) => {
      const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 56, gap, Math.PI * 2 - gap * 2);
      g.rotateX(Math.PI / 2); // the gap now sits at the bottom
      const p = g.getAttribute('position'), t = g.getAttribute('uv');
      if (role === 'metal') for (let i = 0; i < p.count; i++) t.setXY(i, ...R.plate.uv(p.getZ(i), Math.atan2(p.getX(i), p.getY(i)) * 0.31));
      parent.add(stat(new THREE.Mesh(g, role === 'metal' ? M.metal : smooth(role))));
    },
    face: (shape, z, role) => a.add(part(new THREE.ShapeGeometry(shape, 24), smooth(role), 0, 0, z, 0, Math.PI)),
    wire: (p, q) => rig.push([p, q]),
  });

  // ---- cockpit
  const { z: zc, half, width } = d.cockpit, top = d.body(zc).top;
  a.add(lining(d.body, zc, half, width, 0.9));
  a.add(part(new THREE.CircleGeometry(width + 0.06, 20), mats.inside(), 0, top - 0.89, zc, -Math.PI / 2));
  a.add(part(box(0.42, 0.44, 0.05), leather, 0, top - 0.49, zc + half * 0.75, -0.15));
  a.add(part(box(0.52, 0.18, 0.025), mats.ash(), 0, top - 0.25, zc - half * 0.9));
  for (const x of [-0.15, 0, 0.15]) {
    a.add(part(rod(0.042, 0.02, 16), mats.brass(), x, top - 0.24, zc - half * 0.9 + 0.02, Math.PI / 2));
    a.add(part(rod(0.034, 0.022, 16), mats.scarf(), x, top - 0.24, zc - half * 0.9 + 0.021, Math.PI / 2));
  }
  a.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hatch.rim, true), 80, 0.028, 8, true), leather));
  const man = pilot();
  man.position.set(0, top + 0.13, zc + 0.1);
  a.add(man);
  const screen = part(new THREE.PlaneGeometry(0.34, 0.2), mats.glass(), 0, top + 0.13, zc - half - 0.03, -0.35);
  screen.castShadow = false;
  a.add(screen);

  // ---- twin guns
  const G = d.guns;
  const muzzles = [-1, 1].map((s) => {
    const x = s * G.x, { y, z } = G;
    a.add(part(rod(0.044, 0.62, 16), gunM, x, y, z + 0.35, Math.PI / 2));
    for (let i = 0; i < 6; i++) a.add(part(new THREE.TorusGeometry(0.043, 0.0035, 6, 16), steel, x, y, z + 0.08 + i * 0.1));
    a.add(part(rod(0.024, 0.09, 12, 0.032), steel, x, y, z, -Math.PI / 2));
    a.add(part(box(0.08, 0.14, 0.46), gunM, x, y, z + 0.87));
    a.add(part(box(0.09, 0.03, 0.08), mats.brass(), x + s * 0.05, y + 0.03, z + 0.75));
    for (const q of [z + 0.55, z + 1]) a.add(part(box(0.03, 0.16, 0.03), steel, x, y - 0.1, q));
    const f = muzzleFlash(0.4);
    f.position.set(x, y, z - 0.15);
    a.add(f);
    return f;
  });

  // ---- undercarriage
  const W = d.gear;
  for (const s of [-1, 1]) {
    const foot = V(s * (W.track - 0.12), W.y + 0.03, W.z);
    for (const l of W.legs) a.add(tube(V(s * l.x, l.y, l.z), foot, 0.022, smooth(W.leg), 2));
    const w = wheel(W.r, tint(W.cover));
    w.position.set(s * W.track, W.y, W.z);
    a.add(w);
    a.add(part(rod(0.032, 0.12, 10), leather, s * (W.track - 0.13), W.y, W.z, Math.PI / 2)); // bungee binding
    rig.push([V(s * W.legs[0].x, W.legs[0].y, W.legs[0].z), V(-s * (W.track - 0.12), W.y + 0.05, W.z)]);
  }
  a.add(part(rod(0.02, W.track * 2 + 0.2, 10), steel, 0, W.y, W.z, 0, 0, Math.PI / 2));

  // ---- tail
  const T = d.tail, hE = V(0, T.y, T.hingeZ), hR = V(0, T.rudderY, d.post);
  const elevators = ([-1, 1] as const).map((side) => {
    const flip = (p: Pt[]) => (side > 0 ? p : mirrorX(p));
    const uv = (x: number, z: number) => R.horiz.uv(Math.abs(x), -z);
    const stab = stat(tailPlate(flip(T.stab), 'h', 0.045, hE, uv, M.tail));
    stab.position.copy(hE);
    const e = hinged(tailPlate(flip(T.elev), 'h', 0.04, hE, uv, M.tail), hE);
    a.add(stab, e);
    a.add(part(box(0.012, 0.2, 0.04), steel, side * 0.3, T.y, T.hingeZ));
    rig.push([V(side * d.cockpit.width, T.y, zc + 0.9), V(side * 0.3, T.y + 0.1, T.hingeZ)]);
    return e;
  });
  const uvV = (z: number, y: number) => R.vert.uv(z, y);
  for (const outline of [T.fin, T.keel]) if (outline) {
    const m = stat(tailPlate(outline, 'v', 0.05, hR, uvV, M.tail));
    m.position.copy(hR);
    a.add(m);
  }
  const rudder = hinged(tailPlate(T.rudder, 'v', 0.04, hR, uvV, M.tail), hR);
  a.add(rudder);

  a.add(rigging(rig, 0.5));
  mergeStatics(prop);
  for (const w of wings.flat()) mergeStatics(w.group);
  mergeStatics(a);
  const flaps = (n: 0 | 1) => wings.flatMap((w) => w[n].aileron ?? []);
  return { group, prop, propDiscs: [disc], elevators, rudders: [rudder], muzzles, aileronsL: flaps(0), aileronsR: flaps(1) };
}

// ---------------------------------------------------------------- low-poly build

const SLAB = 1.15; // facets need a little more depth than the real section to read

function buildLow(d: Airframe): PlaneModel {
  const c = low.palette();
  const col = (role: Role) => c(typeof role === 'number' ? role : NAMED[role]);
  const { group, a, prop } = frame(d);
  const L = d.low;
  const rig: [THREE.Vector3, THREE.Vector3][] = [];

  // ---- fuselage
  const zs = [...L.hull.map((h) => h[0]), d.post];
  L.hull.forEach(([z, color], i) => a.add(low.hull(d.body, [z, zs[i + 1]], c(color))));
  const S = d.side, bay = zs.findIndex((z) => z > S.z);
  low.emblem(d.nation, S.z, S.y, S.r).forEach(([shape, color], i) => low.flank(a, d.body, zs[bay - 1], zs[bay], shape, 0.012 + i * 0.007, c(color)));

  // ---- wings
  const flaps: Record<Side, THREE.Object3D[]> = { [-1]: [], 1: [] };
  const depth = (w: WingSpec) => Math.max(0.085, w.thick * w.chord * SLAB);
  for (const w of d.wings) {
    const root = w.ribs[0], last = w.ribs[w.ribs.length - 1], A = w.aileron;
    const fixed = [root, ...(w.cuts ?? []), ...(A ? [A.x0, A.x1] : []), last];
    const xs = [...fixed];
    for (let x = root + 0.9; x < last; x += 0.9) if (fixed.every((q) => Math.abs(q - x) > 0.3)) xs.push(x);
    for (const f of [0.5, 0.8, 0.95, 1]) xs.push(last + (w.tip - 0.005 - last) * f);
    const st = [...new Set(xs)].sort((p, q) => p - q);
    const hinge = A ? 1 - A.chord / (w.trail(A.x0) - w.lead(A.x0)) : 1;
    for (const side of [-1, 1] as const) {
      const plan: low.Plan = { side, zLE: zLE(w), zTE: zTE(w), y: yAt(w), thick: depth(w), chord: w.chord };
      const flap = new THREE.Group();
      for (let i = 0; i < st.length - 1; i++) {
        const inFlap = !!A && st[i] >= A.x0 && st[i + 1] <= A.x1;
        const color = c(L.wing[i % L.wing.length]);
        a.add(...low.slab(plan, [st[i], st[i + 1]], 0, inFlap ? hinge : 1, color, c(L.under)));
        if (inFlap) flap.add(...low.slab(plan, [st[i], st[i + 1]], hinge + 0.006, 1, color, c(L.under)));
      }
      for (const [m, up] of [[w.top, true], [w.under, false]] as const) {
        if (!m) continue;
        low.emblem(d.nation, m.x, w.le + w.chord * m.f, Math.min(m.r, w.chord * 0.36)).forEach(([shape, color], i) => {
          a.add(low.stamp(shape, plan, up, 0.01 + i * 0.008, c(color)));
        });
      }
      if (A) {
        // Re-origin the flap on its hinge line, square to the dihedral.
        const at = V(side * A.x0, plan.y(A.x0) + plan.thick, w.le + w.lead(A.x0) + (w.trail(A.x0) - w.lead(A.x0)) * hinge);
        const pivot = new THREE.Group();
        pivot.position.copy(at);
        pivot.quaternion.setFromUnitVectors(V(1, 0, 0), V(1, side * (w.rise ?? 0), 0).normalize());
        pivot.userData.base = pivot.quaternion.clone();
        a.add(pivot);
        a.add(flap);
        a.updateMatrixWorld(true);
        pivot.attach(flap);
        mergeStatics(pivot);
        flaps[side].push(pivot);
      }
    }
  }

  // ---- propeller
  if (d.prop.rotary) prop.add(...low.radial(c, d.prop.rotary));
  const bz = d.prop.rotary ? -0.38 : 0;
  prop.add(...low.airscrew(c, d.prop.radius, bz));

  d.fit({
    prop,
    at: (i, side, x, f, upper) => {
      const w = d.wings[i], le = zLE(w)(x);
      return V(side * x, yAt(w)(x) + (upper ? depth(w) : 0), le + f * (zTE(w)(x) - le));
    },
    strut: (p, q, r, role, flat = 1) => a.add(low.bar(p, q, r * 2.1, col(role), r * 2.1 * flat)),
    rod: (r, len, role, axis, x, y, z, r2 = r) => a.add(low.mesh(new THREE.CylinderGeometry(r, r2, len, 7), col(role), x, y, z, ...AXIS[axis])),
    box: (w, h, l, role, x, y, z, rx = 0) => a.add(low.mesh(box(w, h, l), col(role), x, y, z, rx)),
    blob: (rx, ry, rz, role, x, y, z) => {
      const m = low.mesh(new THREE.SphereGeometry(1, 8, 6), col(role), x, y, z);
      m.scale.set(rx, ry, rz);
      a.add(m);
    },
    turned: (profile, role, gap = 0, parent = a) => {
      // Every other point is enough for a faceted ring.
      const p = profile.length > 5 ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1) : profile;
      parent.add(low.cowl(p, gap, role === 'metal' ? c(L.hull[0][1]) : col(role)));
    },
    face: (shape, z, role) => a.add(low.mesh(new THREE.ShapeGeometry(shape, 5), col(role), 0, 0, z, 0, Math.PI)),
    wire: (p, q) => rig.push([p, q]),
  });

  // ---- cockpit and guns
  const { z: zc, half, width } = d.cockpit, top = d.body(zc).top;
  low.cockpit(a, c, top - 0.01, zc, width, half, Math.atan2(d.body(zc - 0.2).top - d.body(zc + 0.2).top, 0.4));
  a.add(low.flyer(c, top + 0.16, zc + 0.08));
  const G = d.guns;
  const muzzles = [-1, 1].map((s) => {
    a.add(low.mesh(low.pipe(0.045, 0.66), c(NAMED.gun), s * G.x, G.y, G.z + 0.37, Math.PI / 2));
    a.add(low.mesh(box(0.09, 0.16, 0.44), c(NAMED.gun), s * G.x, G.y, G.z + 0.89));
    const f = muzzleFlash(0.4);
    f.position.set(s * G.x, G.y, G.z - 0.1);
    a.add(f);
    return f;
  });

  // ---- undercarriage
  const W = d.gear;
  for (const s of [-1, 1]) for (const l of W.legs) {
    a.add(low.bar(V(s * l.x, l.y + 0.03, l.z), V(s * (W.track - 0.12), W.y + 0.03, W.z), 0.05, col(W.leg), 0.09));
  }
  low.wheels(a, c, W.r, W.track, W.y, W.z, W.cover);

  // ---- tail
  const T = d.tail, hE = V(0, T.y, T.hingeZ), hR = V(0, T.rudderY, d.post);
  const elevators = [(p: Pt[]) => p, mirrorX].map((flip) => {
    const stab = stat(low.plate(flip(T.stab), 'h', 0.07, hE, c(L.tailplane)));
    stab.position.copy(hE);
    const e = hinged(low.plate(flip(T.elev), 'h', 0.06, hE, c(L.tailplane)), hE);
    a.add(stab, e);
    return e;
  });
  for (const outline of [T.fin, T.keel]) if (outline) {
    const m = stat(low.plate(outline, 'v', 0.07, hR, c(L.fin)));
    m.position.copy(hR);
    a.add(m);
  }
  const rudder = new THREE.Group();
  rudder.position.copy(hR);
  const z0 = Math.min(...T.rudder.map((p) => p[0])), z1 = Math.max(...T.rudder.map((p) => p[0]));
  const n = L.rudder.length;
  L.rudder.forEach((color, i) => {
    const cut = n === 1 ? T.rudder : low.clip(T.rudder, z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n);
    rudder.add(stat(low.plate(cut, 'v', 0.06, hR, c(color))));
  });
  const q = d.rudderMark;
  if (q) low.emblem(d.nation, q.z - d.post, q.y - T.rudderY, q.r).forEach(([shape, color], i) => {
    for (const s of [1, -1]) rudder.add(low.mesh(new THREE.ShapeGeometry(shape), c(color), s * (0.036 + i * 0.008), 0, 0, 0, -Math.PI / 2));
  });
  mergeStatics(rudder);
  a.add(rudder);

  a.add(rigging(rig, 0.5));
  mergeStatics(prop);
  mergeStatics(a);
  return { group, prop, elevators, rudders: [rudder], muzzles, aileronsL: flaps[-1], aileronsR: flaps[1] };
}

export const assemble = (d: Airframe, style: Style): PlaneModel => (style === 'classic' ? buildLow(d) : buildSmooth(d, style));
