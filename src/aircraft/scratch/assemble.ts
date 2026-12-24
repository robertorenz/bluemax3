import * as THREE from 'three';
import { mergeStatics, stat } from '../loft';
import { paintedSet, plainMat, sharedMat, type Tier } from '../skins';
import type { PlaneModel } from '../types';
import { Sheet, reseed, rnd, type Region } from './paint';
import {
  V, box, fabricWing, hinged, lining, mats, metalProp, mirrorX, muzzleFlash, opening, part, pilot, propDisc, rigging, rod, rotary,
  sections, shell, tailPlate, tube, wheel, woodProp, type Pt, type Section, type SectionFn,
} from './kit';
import { css, layers, type Insignia } from './insignia';
import * as low from './classic';

/**
 * One assembler for the scratch-built aircraft, triplane to jet. An Airframe is a
 * set of measurements (metres; z = 0 at the nose ring, y = 0 the thrust line),
 * its paint, and a `fit` routine for whatever is unique to the type. The same
 * description is built either smooth and painted, or low-poly in flat colours.
 */

export type Style = Tier | 'classic';
type Side = -1 | 1;

const NAMED = {
  steel: 0x3c4147, gun: 0x25282c, cylinder: 0x74767a, brass: 0xb98d45, copper: 0xa9653c,
  spruce: 0xa0723f, ash: 0x7d5330, leather: 0x5a3820, inside: 0x1d1c1e,
  alu: 0xb4bcc2, rubber: 0x45433f, glass: 0xa9cddd,
};
/** A stock material, or any flat colour. */
export type Role = keyof typeof NAMED | number;

export interface Mark { x: number; f: number; r: number; kind?: Insignia }
/** A marking on the flank or rudder. */
export interface SideMark { z: number; y: number; r: number; kind?: Insignia }
export interface Cockpit { z: number; half: number; width: number; depth?: number; /** Two side by side, this far either side of the centreline. */ abreast?: number }
/** Who is flying: a Great War or WWII pilot, a jet pilot, or a civilian. */
export type Crew = 'ace' | 'jet' | 'civil';
const crewOf = (d: Airframe): Crew => (d.modern ? 'jet' : d.civil ? 'civil' : 'ace');
const places = (c: Cockpit): number[] => (c.abreast ? [-c.abreast, c.abreast] : [0]);

export interface WingSpec {
  y: number; le: number; chord: number; tip: number;
  /** Root rib to last full rib. */
  ribs: number[];
  /** Leading / trailing edge along the span, measured aft from `le`. */
  lead: (x: number) => number;
  trail: (x: number) => number;
  /** Slope of the dihedral. */
  rise?: number;
  /** Extra height along the span, for a wing that is cranked in front view. */
  bend?: (x: number) => number;
  thick: number; camber: number;
  aileron?: { x0: number; x1: number; chord: number };
  spars: number[];
  top?: Mark;
  under?: Mark;
  /** Paint sheet width in pixels. */
  sheet: number;
  /** Metal skin: no sag, panel lines instead of rib tapes. */
  taut?: boolean;
  /** Marks on the port upper and starboard lower surfaces only, as on American types from 1941. */
  split?: boolean;
  /** Extra low-poly stations, for a root cut-out. */
  cuts?: number[];
}

interface Leg { y: number; z: number; r: number; top: number }

export interface Airframe {
  key: string;
  scale: number; offset: THREE.Vector3;
  body: SectionFn; post: number;
  /** Metal-skinned length: [front, back]. */
  metal: [number, number];
  wings: WingSpec[];
  /** Largest distance round the skin from waist to spine or keel; the default suits a slim fuselage. */
  girth?: number;
  cockpit: Cockpit;
  crew?: Cockpit[];
  /** Glazing, with hoops at the `frames` stations. */
  canopy?: { keys: Section[]; frames: number[]; frame: Role; blown?: boolean; /** One-piece bubble: no windscreen posts. */ clear?: boolean };
  /**
   * `twin` puts a fin and rudder at each side; `post` is their hinge when it is not the sternpost.
   * `cant` leans twin fins outward and `rake` sweeps the rudder hinge aft (radians). With no `stab`
   * the whole tailplane moves; with neither, the fins do all the work.
   */
  tail?: { hingeZ: number; y: number; stab?: Pt[]; elev?: Pt[]; fin?: Pt[]; keel?: Pt[]; rudder: Pt[]; rudderY: number; post?: number; twin?: number; cant?: number; rake?: number; /** Slope of a tailplane that angles down (radians). */ droop?: number; /** Plate thickness, for large aircraft. */ thick?: number };
  /** Nacelles or booms, one each side. */
  pod?: { at: SectionFn; z0: number; z1: number; x: number; girth: number };
  gear?: { y: number; z: number; track: number; r: number; legs: [THREE.Vector3, THREE.Vector3]; leg: Role; cover: number };
  /** Retracting undercarriage, down only for landing; `third` is the tail or nose wheel, `more` further pairs, `leg` the strut radius. */
  retract?: Leg & { x: number; door: number; leg?: number; third?: Leg; more?: (Leg & { x: number })[] };
  /** Cowl guns; x = 0 for a single one. */
  guns?: { x: number; y: number; z: number };
  /** Extra muzzle-flash positions, for guns modelled in `fit`. */
  muzzles?: THREE.Vector3[];
  /** Two wooden blades unless `blades` asks for a metal propeller; `x` gives one each side, `outer` a second pair. */
  prop?: { radius: number; z: number; x?: number; y?: number; outer?: { x: number; y: number; z: number }; rotary?: number; blades?: number; tip?: number };
  side?: SideMark;
  rudderMark?: SideMark;
  insignia: Insignia;
  /** Jet-age cockpit: flying helmet and visor, black instrument panel. */
  modern?: boolean;
  /** Light aircraft: headsets and shirtsleeves. */
  civil?: boolean;
  /** The hull is flat facets laid in `fit`: no lofted fuselage, and no cockpit to see into. */
  faceted?: boolean;
  /** The crew sit behind windows laid in `fit`: no open cockpit in the hull. */
  sealed?: boolean;
  /** Cantilever wings flex a little under load. */
  flex?: boolean;
  paint: {
    seed: number;
    tape: [string, string];
    /** `side` is 0 when both halves share one coat; lettering needs a `split` wing, on the starboard upper or port lower side. */
    top: (r: Region, w: WingSpec, side: Side | 0) => void;
    under: (r: Region, w: WingSpec, side: Side | 0) => void;
    flank: (r: Region) => void;
    metal: (r: Region) => void;
    vert: (r: Region) => void;
    horiz: (r: Region) => void;
    pod?: (r: Region) => void;
  };
  /** Low-poly colours: `hull` gives each fuselage station the colour that runs aft from it. `art` is nose art on the flanks. */
  low: { hull: [number, number][]; belly?: number; pod?: [number, number][]; art?: { z: [number, number]; pts: [number, number][]; color: number }[]; wing: number[]; under: number; tailplane: number; fin: number; rudder: number[] };
  fit: (b: Builder) => void;
}

/** What `fit` may use; each style supplies its own version. */
export interface Builder {
  /** Propeller groups, port first. */
  props: THREE.Group[];
  /** Attach what follows to a half of the first wing (so it flexes with it), or 0 for the airframe. */
  on: (side: Side | 0) => void;
  /** Point on wing `i` at span x and chord fraction f. */
  at: (i: number, side: Side, x: number, f: number, upper: boolean) => THREE.Vector3;
  strut: (a: THREE.Vector3, b: THREE.Vector3, r: number, role: Role, flat?: number) => void;
  rod: (r: number, len: number, role: Role, axis: 'x' | 'y' | 'z', x: number, y: number, z: number, r2?: number) => void;
  box: (w: number, h: number, d: number, role: Role, x: number, y: number, z: number, rx?: number) => void;
  /** Ellipsoid fairing. */
  blob: (rx: number, ry: number, rz: number, role: Role, x: number, y: number, z: number) => void;
  /** Surface of revolution about the thrust line from (radius, z) pairs, front to back; `gap` = half-angle open below. */
  turned: (profile: [number, number][], role: Role | 'metal', gap?: number, parent?: THREE.Object3D) => void;
  /** Lofted fairing: spats, scoops, headrests. */
  fairing: (keys: Section[], role: Role, x?: number) => void;
  wheel: (x: number, y: number, z: number, r: number, cover: number) => void;
  /** Fixed radial engine. */
  radial: (radius: number, cylinders: number, z: number) => void;
  /** Exhaust flame streaming aft, and a jet pipe's glow. */
  flame: (x: number, y: number, z: number, len: number, wide: number) => void;
  glow: (x: number, y: number, z: number, r: number) => void;
  /** Whatever `draw` adds goes on a nozzle that turns about (x, y, z), its new origin. */
  swivel: (x: number, y: number, z: number, draw: () => void) => void;
  /** Flat polygons on the starboard side, mirrored to port; each is turned to face outward. */
  facets: (polygons: THREE.Vector3[][], role: Role) => void;
  /** Flat plate facing forward. */
  face: (shape: THREE.Shape, z: number, role: Role) => void;
  wire: (a: THREE.Vector3, b: THREE.Vector3) => void;
}

// ---------------------------------------------------------------- paint helpers

const zLE = (w: WingSpec) => (x: number) => w.le + w.lead(x);
const zTE = (w: WingSpec) => (x: number) => w.le + w.trail(x);
const yAt = (w: WingSpec) => (x: number) => w.y + x * (w.rise ?? 0) + (w.bend?.(x) ?? 0);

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

/**
 * Camouflage that depends only on position, so neighbouring paint sheets line
 * up: wavy bands `width` metres apart, slanted by `lean` metres per metre.
 */
export function camo(r: Region, colors: string[], width: number, lean: number, phase = 0, rough = 0.6): void {
  const { u0, u1, v0, v1 } = r.m;
  const reach = Math.abs(lean) * Math.max(Math.abs(v0), Math.abs(v1)) + width;
  const a = Math.floor((Math.min(u0, u1) - reach) / width), b = Math.ceil((Math.max(u0, u1) + reach) / width);
  const edge = (i: number, v: number) => width * (i + 0.3 * Math.sin(i * 2.7 + phase)) + lean * v + width * 0.24 * Math.sin(v * 2.6 + i * 1.9 + phase);
  for (let i = a; i <= b; i++) {
    r.fill((c) => {
      for (let k = 0; k <= 20; k++) { const v = v0 + ((v1 - v0) * k) / 20; c.lineTo(edge(i, v), v); }
      for (let k = 20; k >= 0; k--) { const v = v0 + ((v1 - v0) * k) / 20; c.lineTo(edge(i + 1, v) + 0.01, v); }
    }, { c: colors[((i % colors.length) + colors.length) % colors.length], r: rough });
  }
}

/** Riveted panel joints at stations `us` and along constant heights `vs`. */
export function panels(r: Region, us: number[], vs: number[], ink = 'rgba(15,16,14,0.5)'): void {
  const { u0, u1, v0, v1 } = r.m;
  for (const u of us) { r.line((c) => { c.moveTo(u, v0); c.lineTo(u, v1); }, 0.008, { c: ink, h: 0.36 }); r.screws(u + 0.025, v0, u + 0.025, v1, 0.06, 'rgba(20,20,18,0.35)'); }
  for (const v of vs) r.line((c) => { c.moveTo(u0, v); c.lineTo(u1, v); }, 0.008, { c: ink, h: 0.36 });
}

/** Soft spots of overspray. */
export function speckle(r: Region, colors: string[], n: number, size: number, v0: number, v1: number): void {
  const lo = Math.min(r.m.u0, r.m.u1), len = Math.abs(r.m.u1 - r.m.u0);
  for (let i = 0; i < n; i++) {
    const u = lo + rnd() * len, v = v0 + rnd() * (v1 - v0), q = size * (0.5 + rnd());
    for (const k of [1, 0.75, 0.5]) r.fill((c) => c.ellipse(u, v, q * k, q * k * 0.7, rnd() * 3, 0, Math.PI * 2), { c: colors[i % colors.length], a: 0.16 });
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
export function belly(r: Region, body: SectionFn, color: string, lift = -0.02): void {
  const lo = Math.min(r.m.u0, r.m.u1), hi = Math.max(r.m.u0, r.m.u1);
  r.fill((c) => {
    c.moveTo(hi, -2);
    c.lineTo(lo, -2);
    for (let i = 0; i <= 20; i++) {
      const z = lo + ((hi - lo) * i) / 20, s = body(z);
      c.lineTo(z, -(s.mid - s.bot) + lift);
    }
  }, { c: color, r: 0.72 });
}

export function insignia(r: Region, kind: Insignia, u: number, v: number, size: number): void {
  if (kind === 'cross') r.ironCross(u, v, size);
  else for (const l of layers(kind, size)) r.fill((c) => { l.pts.forEach(([x, y]) => c.lineTo(u + x, v + y)); c.closePath(); }, { c: css(l.hex), r: 0.62 });
}

/** Metric bounds of some outlines, with room for the curves to overshoot. */
function bounds(...lists: (Pt[] | undefined)[]): { a0: number; a1: number; b0: number; b1: number } {
  const p = lists.flatMap((l) => l ?? []);
  const a = p.map((q) => q[0]), b = p.map((q) => q[1]);
  return { a0: Math.min(...a) - 0.05, a1: Math.max(...a) + 0.05, b0: Math.min(...b) - 0.05, b1: Math.max(...b) + 0.05 };
}

const GIRTH = 1.02;
type Cut = (c: CanvasRenderingContext2D) => void;

function paint(d: Airframe, tier: Tier, k: number, holes: Cut[]) {
  const G = d.girth ?? GIRTH;
  const worn = tier === 'photoreal';
  const grimy = worn && !d.civil; // private owners wash their aircraft
  const S = (n: number) => Math.max(64, Math.round(n * (worn ? 1 : 0.5) * k));
  const relief = worn ? 2.3 : 1.4;
  const P = d.paint;
  reseed(P.seed);
  const finish = (r: Region, taut = false) => {
    if (worn) r.mottle(taut ? [[1.4, 0.3], [0.35, 0.2]] : [[1.2, 0.45], [0.4, 0.3], [0.09, 0.15]]);
    r.grain((worn ? 0.22 : 0.08) * (taut ? 0.5 : 1), worn && !taut ? 0.1 : 0);
  };

  const half = (w: WingSpec, side: Side | 0) => {
    const s = new Sheet(S(w.sheet), S(w.sheet / 2));
    const xs = Array.from({ length: 41 }, (_, i) => (w.tip * i) / 40); // sweep can carry the chord well past the root's
    const m = { u0: 0, u1: w.tip + 0.02, v0: -(Math.max(...xs.map(w.trail)) + 0.02), v1: 0.02 - Math.min(...xs.map(w.lead)) };
    const top = s.region(0, 0, 1, 0.5, m), under = s.region(0, 0.5, 1, 0.5, m);
    for (const [r, coat, tape, mark] of [[top, P.top, P.tape[0], side > 0 ? undefined : w.top], [under, P.under, P.tape[1], side < 0 ? undefined : w.under]] as const) {
      coat(r, w, side);
      finish(r, w.taut);
      if (w.taut) {
        const along = (f: number) => (c: CanvasRenderingContext2D) => { for (let i = 0; i <= 12; i++) { const x = (w.tip * i) / 12; c.lineTo(x, -(w.lead(x) + (w.trail(x) - w.lead(x)) * f)); } };
        for (const f of w.spars) r.line(along(f), 0.008, { c: 'rgba(15,16,14,0.5)', h: 0.36 });
        panels(r, w.ribs.filter((_, i) => i % 2 === 1), []);
        if (w.aileron) {
          const { x0, x1, chord } = w.aileron, f = 1 - chord / (w.trail(x0) - w.lead(x0));
          r.line((c) => { for (const x of [x0, x1]) c.lineTo(x, -(w.lead(x) + (w.trail(x) - w.lead(x)) * f)); }, 0.016, { c: '#15160f', a: 0.6 });
        }
      } else {
        r.ribTapes(w.ribs, m.v0, m.v1, tape, 0.028);
        for (const f of w.spars) r.rect(0, -w.chord * f - 0.028, w.tip, -w.chord * f + 0.028, { c: '#1d180c', a: 0.1, h: 0.55 });
        r.rect(0, -0.045, w.tip, 0.03, { c: tape, a: 0.3, h: 0.56 });
      }
      if (mark) insignia(r, mark.kind ?? d.insignia, mark.x, -(w.lead(mark.x) + (w.trail(mark.x) - w.lead(mark.x)) * mark.f), mark.r);
      if (grimy) for (let i = 0; i < 20; i++) r.stain(0.2 + rnd() * (w.tip - 0.6), -0.05 - rnd() * 0.35, 0, -0.35 - rnd() * 0.5, 0.03 + rnd() * 0.07, '34,24,10', 0.12 + rnd() * 0.12);
    }
    return { s, top, under };
  };
  const wings = d.wings.map((w) => (w.split ? [half(w, -1), half(w, 1)] : [half(w, 0)]));

  const skin = new Sheet(S(2048), S(1024));
  const [z0, z1] = [d.metal[1] - 0.02, d.post];
  const port = skin.region(0, 0, 1, 0.5, { u0: z0, u1: z1, v0: -G, v1: G });
  const star = skin.region(0, 0.5, 1, 0.5, { u0: z1, u1: z0, v0: -G, v1: G });
  for (const r of [port, star]) {
    P.flank(r);
    finish(r, d.flex);
    if (d.side) insignia(r, d.side.kind ?? d.insignia, d.side.z, d.side.y - d.body(d.side.z).mid, d.side.r);
    if (grimy) {
      for (let i = 0; i < 20; i++) r.stain(z0 + rnd() * 0.5, -0.7 + rnd() * 0.75, 0.8 + rnd() * 2.2, 0.08, 0.04 + rnd() * 0.08, '30,20,8', 0.16 + rnd() * 0.2);
      r.stain(z0, -0.78, 3.2, 0.32, 0.2, '40,26,10', 0.45);
    }
    for (const h of holes) r.hole(h);
  }

  const metal = new Sheet(S(1024), S(512));
  const plate = metal.region(0, 0, 1, 1, { u0: Math.min(0, d.metal[0]), u1: d.metal[1] + 0.08, v0: -G, v1: G });
  P.metal(plate);
  plate.grain(0.14);
  if (grimy) {
    plate.mottle([[0.4, 0.3], [0.1, 0.18]]);
    for (let i = 0; i < 22; i++) plate.stain(0.3 + rnd() * 0.3, -1 + rnd() * 1.1, 0.3 + rnd() * 0.4, 0, 0.02 + rnd() * 0.05, '40,26,10', 0.25 + rnd() * 0.3);
  }

  const pods = d.pod && P.pod ? new Sheet(S(2048), S(1024)) : null;
  const podSides = pods && d.pod ? [
    pods.region(0, 0, 1, 0.5, { u0: d.pod.z0, u1: d.pod.z1, v0: -d.pod.girth, v1: d.pod.girth }),
    pods.region(0, 0.5, 1, 0.5, { u0: d.pod.z1, u1: d.pod.z0, v0: -d.pod.girth, v1: d.pod.girth }),
  ] : [];
  for (const r of podSides) { P.pod!(r); finish(r, true); }

  const T = d.tail;
  const tail = new Sheet(S(T ? 1024 : 64), S(T ? 1024 : 64));
  const flat = { a0: 0, a1: 1, b0: 0, b1: 1 };
  const bv = T ? bounds(T.fin, T.rudder, T.keel) : flat, bh = T?.stab || T?.elev ? bounds(T.stab, T.elev) : flat;
  // Each face of the fin has its own paint, so lettering reads the right way round on both.
  const vert = tail.region(0, 0, 0.5, 0.5, { u0: bv.a0, u1: bv.a1, v0: bv.b0, v1: bv.b1 });
  const vertStar = tail.region(0, 0.5, 0.5, 0.5, { u0: bv.a1, u1: bv.a0, v0: bv.b0, v1: bv.b1 });
  const horiz = tail.region(0.5, 0, 0.5, 0.5, { u0: 0, u1: bh.a1, v0: -bh.b1, v1: -bh.b0 });
  if (T) { P.vert(vert); P.vert(vertStar); P.horiz(horiz); }
  for (const r of [vert, vertStar, horiz]) if (worn) r.mottle([[0.4, 0.28]]);
  if (T && !d.flex) horiz.ribTapes([0.25, 0.5, 0.75, 1, 1.25], -bh.b1, -bh.b0, P.tape[0], 0.022);
  if (T && d.flex) for (const y of [bv.b0 + (bv.b1 - bv.b0) * 0.4, bv.b0 + (bv.b1 - bv.b0) * 0.65]) for (const r of [vert, vertStar]) panels(r, [], [y]);
  const q = d.rudderMark;
  if (q) for (const r of [vert, vertStar]) insignia(r, q.kind ?? d.insignia, q.z, q.y, q.r);

  const metalMat = metal.material({ relief: 1.3, env: 0.7 });
  metalMat.side = THREE.DoubleSide; // the inside of the cowl shows
  const set: Record<string, THREE.Material> = {
    skin: skin.material({ relief, cutout: true, env: 0.4 }), metal: metalMat, tail: tail.material({ relief, env: 0.3 }),
  };
  wings.forEach((w, i) => w.forEach((h, n) => { set[`wing${i}${n}`] = h.s.material({ relief, env: d.flex ? 0.4 : 0.3 }); }));
  if (pods) set.pod = pods.material({ relief, env: 0.4 });
  return { set, uv: { wings, port, star, plate, vert, vertStar, horiz, podSides } };
}

// ---------------------------------------------------------------- smooth build

const layouts = new WeakMap<THREE.Material, ReturnType<typeof paint>['uv']>();
const tint = (hex: number) => sharedMat(`sb-tint-${hex.toString(16)}`, () => plainMat(hex, 0.45, 0));
/** Flat radar-absorbent paint: any shine would turn whole facets white. */
const matte = (hex: number) => sharedMat(`sb-matte-${hex.toString(16)}`, () => plainMat(hex, 0.88, 0));
const smooth = (role: Role): THREE.Material => (typeof role === 'number' ? tint(role) : mats[role]());
const AXIS = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] } as const;

const bladeChord = (t: number) => (0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.08)) ** 1.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.88) / 0.12) ** 2));

function frame(d: Airframe): { group: THREE.Group; a: THREE.Group; props: THREE.Group[] } {
  const group = new THREE.Group(), a = new THREE.Group();
  a.scale.setScalar(d.scale);
  a.position.copy(d.offset);
  group.add(a);
  const p = d.prop;
  const spots = !p ? [] : (p.x ? [-p.x, p.x] : [0]).map((x) => V(x, p.y ?? 0, p.z));
  if (p?.outer) for (const s of [-1, 1]) spots.push(V(s * p.outer.x, p.outer.y, p.outer.z));
  const props = spots.map((at) => {
    const g = new THREE.Group();
    g.position.copy(at);
    a.add(g);
    return g;
  });
  return { group, a, props };
}

/** Flat-shaded triangles from convex polygons and their mirror images. */
function facetGeometry(polygons: THREE.Vector3[][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const e = V(0, 0, 0), f = V(0, 0, 0), mid = V(0, 0, 0);
  for (const poly of polygons) {
    mid.set(0, 0, 0);
    for (const p of poly) mid.addScaledVector(p, 1 / poly.length);
    const n = e.subVectors(poly[1], poly[0]).cross(f.subVectors(poly[2], poly[0]));
    const out = n.x * mid.x + n.y * mid.y >= 0 ? poly : [...poly].reverse();
    for (let i = 1; i < out.length - 1; i++) {
      for (const p of [out[0], out[i], out[i + 1]]) pos.push(p.x, p.y, p.z);
      for (const p of [out[0], out[i + 1], out[i]]) pos.push(-p.x, p.y, p.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Lean a fin outward. */
const canted = <T extends THREE.Object3D>(o: T, x: number, cant = 0): T => {
  o.rotation.z = -Math.sign(x) * cant;
  return o;
};

/** Align a rudder pivot with its canted, swept hinge; `skin` is turned back so the outline stays put. */
function alignRudder(pivot: THREE.Object3D, skin: THREE.Object3D, x: number, cant = 0, rake = 0): void {
  pivot.quaternion.setFromEuler(new THREE.Euler(0, 0, -Math.sign(x) * cant)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), rake));
  pivot.userData.base = pivot.quaternion.clone();
  skin.rotation.x = -rake;
}

/** Angle a tailplane half down from the root. */
function droop<T extends THREE.Object3D>(o: T, side: Side, by = 0): T {
  if (!by) return o;
  o.quaternion.setFromAxisAngle(V(0, 0, 1), -side * by);
  o.userData.base = o.quaternion.clone();
  return o;
}

/** Draw a swivelling nozzle in its own group, and return that group. */
function swivelGroup(parent: THREE.Object3D, x: number, y: number, z: number, draw: (g: THREE.Group) => void): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  draw(g);
  mergeStatics(g);
  return g;
}

/** Canopy framing: a hoop over each frame station, with rails along the sills, shoulders and crown. */
function hoops(d: Airframe, seg: number, sides: number): THREE.BufferGeometry[] {
  const c = d.canopy!;
  const at = sections(c.keys), out: THREE.BufferGeometry[] = [];
  const over = (z: number, t: number) => {
    const s = at(z), q = Math.cos(t);
    return V(s.w * Math.sign(t) * Math.pow(Math.abs(Math.sin(t)), 2 / s.kt), s.mid + (s.top - s.mid) * Math.pow(Math.max(0, q), 2 / s.kt), z);
  };
  const tubeAlong = (p: THREE.Vector3[]) => out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), seg, 0.017, sides));
  for (const z of c.frames) tubeAlong(Array.from({ length: 13 }, (_, i) => over(z, ((i - 6) / 6) * (Math.PI / 2))));
  const z0 = c.keys[0].z, z1 = c.keys[c.keys.length - 1].z;
  const f0 = c.frames[0], f1 = c.frames[c.frames.length - 1];
  for (const s of [-1, 1]) tubeAlong(Array.from({ length: 9 }, (_, i) => over(z0 + ((z1 - z0) * i) / 8, (s * Math.PI) / 2)));
  // Windscreen posts run down to the cowl; a blown hood has no rails behind them.
  const back = c.blown ? f0 : f1;
  for (const t of c.clear ? [] : c.blown ? [-0.7, 0.7] : [-0.7, 0, 0.7]) tubeAlong(Array.from({ length: 7 }, (_, i) => over(z0 + 0.02 + ((back - z0 - 0.02) * i) / 6, t)));
  return out;
}

/** Retracted out of sight in flight; the game shows it for landing. */
function undercarriage(d: Airframe, leg: (p: THREE.Vector3, q: THREE.Vector3) => THREE.Object3D, wheelAt: (x: number, y: number, z: number, r: number) => THREE.Object3D, door: THREE.Material): THREE.Group {
  // Legs run on into the wing, so no daylight shows at the root.
  const g = new THREE.Group(), main = d.retract!;
  for (const pair of [main, ...(main.more ?? [])]) for (const s of [-1, 1]) {
    const R = { ...pair, top: pair.top + 0.12 };
    g.add(leg(V(s * R.x, R.top, R.z), V(s * R.x, R.y, R.z)), wheelAt(s * R.x, R.y, R.z, R.r));
    g.add(part(box(0.03, (R.top - R.y) * 0.75, R.r * 1.3), door, s * (R.x + 0.11), R.y + (R.top - R.y) * 0.6, R.z));
  }
  const t = main.third;
  if (t) g.add(leg(V(0, t.top, t.z), V(0, t.y, t.z)), wheelAt(0, t.y, t.z, t.r));
  mergeStatics(g);
  g.visible = false;
  return g;
}

function buildSmooth(d: Airframe, tier: Tier): PlaneModel {
  const seats = d.faceted || d.sealed ? [] : [d.cockpit, ...(d.crew ?? [])];
  const hatches = seats.map((s) => opening(d.body, s.z, s.half, s.width));
  const M = paintedSet(`${d.key}-${tier}`, (k) => {
    const p = paint(d, tier, k, hatches.map((h) => h.cut));
    layouts.set(p.set.skin, p.uv);
    return p.set;
  });
  const R = layouts.get(M.skin)!;
  const { group, a, props } = frame(d);
  const flames: THREE.Object3D[] = [], swivels: THREE.Object3D[] = [];
  let into: THREE.Object3D = a;
  const steel = mats.steel(), gunM = mats.gun(), leather = mats.leather();
  const rig: [THREE.Vector3, THREE.Vector3][] = [];

  if (!d.faceted) {
    a.add(shell(d.body, d.metal[0], d.metal[1], 12, 18, (z, s) => R.plate.uv(z, s), M.metal));
    a.add(shell(d.body, d.metal[1], d.post, 48, 18, (z, s, side) => (side < 0 ? R.port : R.star).uv(z, s), M.skin));
  }

  const podAt = d.pod;
  if (podAt) for (const s of [-1, 1]) {
    const m = shell(podAt.at, podAt.z0, podAt.z1, 36, 14, (z, v, side) => R.podSides[side < 0 ? 0 : 1].uv(z, v), M.pod);
    m.position.x = s * podAt.x;
    a.add(m);
  }

  const wings = d.wings.map((w, i) => ([-1, 1] as const).map((side) => {
    const n = w.split && side > 0 ? 1 : 0, mat = M[`wing${i}${n}`];
    const g = fabricWing({
      side, taut: w.taut, zLE: zLE(w), zTE: zTE(w), y: yAt(w), ribs: w.ribs, tip: w.tip, thick: w.thick, camber: w.camber,
      uv: (x, z, up) => (up ? R.wings[i][n].top : R.wings[i][n].under).uv(x, w.le - z),
      upper: mat, lower: mat, aileron: w.aileron,
    });
    g.group.userData.side = side;
    a.add(g.group);
    return g;
  }));

  // ---- propeller, and the engine too where it is a rotary
  const discs = props.map((prop) => {
    const q = d.prop!;
    if (q.rotary) prop.add(rotary(q.rotary));
    const blades = q.blades ? metalProp(q.radius, q.blades, q.tip == null ? undefined : tint(q.tip)) : woodProp(q.radius, bladeChord);
    const bz = q.rotary ? -0.38 : 0;
    blades.position.z = bz;
    prop.add(blades);
    if (bz) prop.add(part(rod(0.05, 0.32, 12), steel, 0, 0, -0.2, Math.PI / 2));
    const disc = propDisc(q.radius + 0.01);
    disc.position.copy(prop.position).add(V(0, 0, bz));
    a.add(disc);
    return disc;
  });

  d.fit({
    props,
    on: (side) => { into = side ? wings[0][side < 0 ? 0 : 1].group : a; },
    at: (i, side, x, f, upper) => wings[i][side < 0 ? 0 : 1].at(x, f, upper),
    strut: (p, q, r, role, flat = 1) => into.add(tube(p, q, r, smooth(role), flat)),
    rod: (r, len, role, axis, x, y, z, r2 = r) => into.add(part(rod(r, len, 18, r2), smooth(role), x, y, z, ...AXIS[axis])),
    box: (w, h, l, role, x, y, z, rx = 0) => into.add(part(box(w, h, l), smooth(role), x, y, z, rx)),
    blob: (rx, ry, rz, role, x, y, z) => {
      const m = part(new THREE.SphereGeometry(1, 24, 16), smooth(role), x, y, z);
      m.scale.set(rx, ry, rz);
      into.add(m);
    },
    fairing: (keys, role, x = 0) => {
      const m = shell(sections(keys), keys[0].z, keys[keys.length - 1].z, 18, 9, () => [0, 0], smooth(role));
      m.position.x = x;
      into.add(m);
    },
    wheel: (x, y, z, r, cover) => {
      const w = wheel(r, tint(cover));
      w.position.set(x, y, z);
      a.add(w);
    },
    radial: (radius, n, z) => {
      const e = rotary(radius, n);
      e.position.z = z;
      a.add(e);
    },
    flame: (x, y, z, len, wide) => {
      const f = jet(x, y, z, len, wide);
      flames.push(f);
      into.add(f);
    },
    glow: (x, y, z, r) => a.add(part(new THREE.CircleGeometry(r, 20), mats.glow(), x, y, z)),
    swivel: (x, y, z, draw) => swivels.push(swivelGroup(a, x, y, z, (g) => { into = g; draw(); into = a; })),
    turned: (profile, role, gap = 0, parent = a) => {
      const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 56, gap, Math.PI * 2 - gap * 2);
      g.rotateX(Math.PI / 2); // the gap now sits at the bottom
      const p = g.getAttribute('position'), t = g.getAttribute('uv');
      if (role === 'metal') for (let i = 0; i < p.count; i++) t.setXY(i, ...R.plate.uv(p.getZ(i), Math.atan2(p.getX(i), p.getY(i)) * 0.31 * ((d.girth ?? GIRTH) / GIRTH)));
      parent.add(stat(new THREE.Mesh(g, role === 'metal' ? M.metal : smooth(role))));
    },
    facets: (polygons, role) => a.add(part(facetGeometry(polygons), typeof role === 'number' && d.faceted ? matte(role) : smooth(role))),
    face: (shape, z, role) => a.add(part(new THREE.ShapeGeometry(shape, 24), smooth(role), 0, 0, z, 0, Math.PI)),
    wire: (p, q) => rig.push([p, q]),
  });

  // ---- cockpits
  const zc = d.cockpit.z;
  const plain = d.modern || d.civil;
  seats.forEach((seat, n) => {
  const { z: zc, half, width, depth = 0.9 } = seat;
  const top = d.body(zc).top;
  a.add(lining(d.body, zc, half, width, depth));
  const floor = part(new THREE.CircleGeometry(1, 20), mats.inside(), 0, top - depth + 0.01, zc, -Math.PI / 2);
  floor.scale.set(width + 0.03, half + 0.03, 1);
  a.add(floor);
  a.add(part(box(0.42, 0.44, 0.05), plain ? gunM : leather, 0, top - 0.49, zc + half * 0.75, -0.15));
  a.add(part(box(0.52, 0.18, 0.025), plain ? gunM : mats.ash(), 0, top - 0.25, zc - half * 0.9));
  for (const x of [-0.15, 0, 0.15]) {
    a.add(part(rod(0.042, 0.02, 16), plain ? steel : mats.brass(), x, top - 0.24, zc - half * 0.9 + 0.02, Math.PI / 2));
    a.add(part(rod(0.034, 0.022, 16), mats.scarf(), x, top - 0.24, zc - half * 0.9 + 0.021, Math.PI / 2));
  }
  a.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hatches[n].rim, true), 80, d.canopy ? 0.016 : 0.028, 8, true), d.canopy ? gunM : leather));
  for (const x of places(seat)) {
    const man = pilot(crewOf(d));
    man.position.set(x, top + (d.canopy ? 0.03 : 0.13), zc + 0.1);
    a.add(man);
  }
  if (d.canopy) return;
  const screen = part(new THREE.PlaneGeometry(0.34, 0.2), mats.glass(), 0, top + 0.13, zc - half - 0.03, -0.35);
  screen.castShadow = false;
  a.add(screen);
  });
  if (d.canopy) {
    const K = d.canopy.keys;
    const glass = shell(sections(K), K[0].z, K[K.length - 1].z, 24, 12, () => [0, 0], mats.glass());
    glass.castShadow = false;
    a.add(glass, ...hoops(d, 24, 6).map((g) => part(g, smooth(d.canopy!.frame))));
  }

  // ---- guns
  const G = d.guns;
  const flash = (x: number, y: number, z: number) => {
    const f = muzzleFlash(0.4);
    f.position.set(x, y, z);
    a.add(f);
    return f;
  };
  const muzzles = (d.muzzles ?? []).map((m) => flash(m.x, m.y, m.z));
  if (G) (G.x ? [-1, 1] : [1]).forEach((s) => {
    const x = s * G.x, { y, z } = G;
    a.add(part(rod(0.044, 0.62, 16), gunM, x, y, z + 0.35, Math.PI / 2));
    for (let i = 0; i < 6; i++) a.add(part(new THREE.TorusGeometry(0.043, 0.0035, 6, 16), steel, x, y, z + 0.08 + i * 0.1));
    a.add(part(rod(0.024, 0.09, 12, 0.032), steel, x, y, z, -Math.PI / 2));
    a.add(part(box(0.08, 0.14, 0.46), gunM, x, y, z + 0.87));
    a.add(part(box(0.09, 0.03, 0.08), mats.brass(), x + s * 0.05, y + 0.03, z + 0.75));
    for (const q of [z + 0.55, z + 1]) a.add(part(box(0.03, 0.16, 0.03), steel, x, y - 0.1, q));
    muzzles.push(flash(x, y, z - 0.15));
  });

  // ---- undercarriage
  const W = d.gear;
  if (W) for (const s of [-1, 1]) {
    const foot = V(s * (W.track - 0.12), W.y + 0.03, W.z);
    for (const l of W.legs) a.add(tube(V(s * l.x, l.y, l.z), foot, 0.022, smooth(W.leg), 2));
    const w = wheel(W.r, tint(W.cover));
    w.position.set(s * W.track, W.y, W.z);
    a.add(w);
    a.add(part(rod(0.032, 0.12, 10), leather, s * (W.track - 0.13), W.y, W.z, Math.PI / 2)); // bungee binding
    rig.push([V(s * W.legs[0].x, W.legs[0].y, W.legs[0].z), V(-s * (W.track - 0.12), W.y + 0.05, W.z)]);
  }
  if (W) a.add(part(rod(0.02, W.track * 2 + 0.2, 10), steel, 0, W.y, W.z, 0, 0, Math.PI / 2));
  const gear = d.retract && undercarriage(d, (p, q) => tube(p, q, d.retract!.leg ?? 0.04, mats.alu()), (x, y, z, r) => {
    const w = wheel(r, mats.alu());
    w.position.set(x, y, z);
    return w;
  }, tint(d.retract.door));
  if (gear) a.add(gear);

  // ---- tail
  const T = d.tail, elevators: THREE.Object3D[] = [], rudders: THREE.Object3D[] = [];
  if (T) {
  const hE = V(0, T.y, T.hingeZ);
  for (const side of [-1, 1] as const) {
    const flip = (p: Pt[]) => (side > 0 ? p : mirrorX(p));
    const uv = (x: number, z: number) => R.horiz.uv(Math.abs(x), -z);
    if (T.stab) {
      const stab = stat(tailPlate(flip(T.stab), 'h', 0.045, hE, uv, M.tail));
      stab.position.copy(hE);
      a.add(stab);
    }
    if (T.elev) {
      const e = droop(hinged(tailPlate(flip(T.elev), 'h', T.thick ?? (T.stab ? 0.04 : 0.09), hE, uv, M.tail), hE), side, T.droop);
      a.add(e);
      elevators.push(e);
    }
    if (d.flex || d.canopy) continue; // internal control runs
    a.add(part(box(0.012, 0.2, 0.04), steel, side * 0.3, T.y, T.hingeZ));
    rig.push([V(side * d.cockpit.width, T.y, zc + 0.9), V(side * 0.3, T.y + 0.1, T.hingeZ)]);
  }
  const uvV = (z: number, y: number, side: Side) => (side < 0 ? R.vert : R.vertStar).uv(z, y);
  for (const x of T.twin ? [-T.twin, T.twin] : [0]) {
    const hR = V(0, T.rudderY, T.post ?? d.post);
    for (const outline of [T.fin, T.keel]) if (outline) {
      const m = stat(tailPlate(outline, 'v', T.thick ?? (d.flex ? 0.07 : 0.05), hR, uvV, M.tail));
      m.position.copy(hR).setX(x);
      a.add(canted(m, x, T.cant));
    }
    const plate = tailPlate(T.rudder, 'v', T.thick ? T.thick * 0.85 : d.flex ? 0.06 : 0.04, hR, uvV, M.tail);
    const rudder = hinged(plate, hR);
    rudder.position.x = x;
    alignRudder(rudder, plate, x, T.cant, T.rake);
    rudders.push(rudder);
    a.add(rudder);
  }
  }

  if (rig.length) a.add(rigging(rig, 0.5));
  props.forEach(mergeStatics);
  for (const w of wings.flat()) mergeStatics(w.group);
  mergeStatics(a);
  const flaps = (n: 0 | 1) => wings.flatMap((w) => w[n].aileron ?? []);
  return {
    group, prop: props[0] ?? new THREE.Object3D(), prop2: props[1], propsOuter: props.slice(2), propDiscs: discs, elevators, rudders, muzzles, flames, swivels, gear,
    aileronsL: flaps(0), aileronsR: flaps(1), wingHalves: d.flex ? wings[0].map((w) => w.group) : undefined,
  };
}

// ---------------------------------------------------------------- low-poly build

/** Flame cone pointing aft from (x, y, z). */
function jet(x: number, y: number, z: number, len: number, wide: number): THREE.Mesh {
  const f = new THREE.Mesh(new THREE.ConeGeometry(wide, len, 8), mats.flame());
  f.rotation.x = Math.PI / 2;
  f.position.set(x, y, z + len / 2);
  return f;
}

const SLAB = 1.15; // facets need a little more depth than the real section to read

function buildLow(d: Airframe): PlaneModel {
  const c = low.palette();
  const col = (role: Role) => c(typeof role === 'number' ? role : NAMED[role]);
  const { group, a, props } = frame(d);
  const flames: THREE.Object3D[] = [], swivels: THREE.Object3D[] = [];
  let into: THREE.Object3D = a;
  const L = d.low;
  const rig: [THREE.Vector3, THREE.Vector3][] = [];

  // ---- fuselage
  const zs = [...L.hull.map((h) => h[0]), d.post];
  const skin = (at: SectionFn, list: [number, number][], end: number, x: number) => list.forEach(([z, color], i) => {
    const span = [z, list[i + 1]?.[0] ?? end];
    const parts = L.belly == null ? [low.hull(at, span, c(color))] : [low.hull(at, span, c(color), 0, 3), low.hull(at, span, c(L.belly), 3, 5)];
    for (const m of parts) { m.position.x = x; a.add(m); }
  });
  if (!d.faceted) skin(d.body, L.hull, d.post, 0);
  const S = d.side;
  if (S) {
    const bay = zs.findIndex((z) => z > S.z);
    low.emblem(S.kind ?? d.insignia, S.z, S.y, S.r).forEach(([shape, color], i) => low.flank(a, d.body, zs[bay - 1], zs[bay], shape, 0.012 + i * 0.007, c(color)));
  }
  L.art?.forEach((p, i) => low.flank(a, d.body, p.z[0], p.z[1], low.shapeOf(p.pts), 0.012 + i * 0.004, c(p.color)));
  if (d.pod) for (const s of [-1, 1]) skin(d.pod.at, L.pod ?? [[d.pod.z0, L.hull[0][1]]], d.pod.z1, s * d.pod.x);

  // ---- wings
  const flaps: Record<Side, THREE.Object3D[]> = { [-1]: [], 1: [] };
  const depth = (w: WingSpec) => Math.max(0.085, w.thick * w.chord * SLAB);
  /** Slab plan; a symmetrical metal wing is centred on its chord line rather than sitting on it. */
  const planOf = (w: WingSpec, side: Side): low.Plan => {
    const p: low.Plan = { side, zLE: zLE(w), zTE: zTE(w), y: yAt(w), thick: depth(w), chord: w.chord };
    if (w.taut) p.y = (x) => yAt(w)(x) - low.depthAt(p, x) / 2;
    return p;
  };
  const halves = d.wings.map(() => ({ [-1]: new THREE.Group(), 1: new THREE.Group() }));
  for (const [n, w] of d.wings.entries()) {
    const root = w.ribs[0], last = w.ribs[w.ribs.length - 1], A = w.aileron;
    const fixed = [root, ...(w.cuts ?? []), ...(A ? [A.x0, A.x1] : []), last];
    const xs = [...fixed];
    for (let x = root + 0.9; x < last; x += 0.9) if (fixed.every((q) => Math.abs(q - x) > 0.3)) xs.push(x);
    for (const f of [0.5, 0.8, 0.95, 1]) xs.push(last + (w.tip - 0.005 - last) * f);
    const st = [...new Set(xs)].sort((p, q) => p - q);
    const hinge = A ? 1 - A.chord / (w.trail(A.x0) - w.lead(A.x0)) : 1;
    for (const side of [-1, 1] as const) {
      const plan = planOf(w, side), wing = halves[n][side];
      wing.userData.side = side;
      a.add(wing);
      const flap = new THREE.Group();
      for (let i = 0; i < st.length - 1; i++) {
        const inFlap = !!A && st[i] >= A.x0 && st[i + 1] <= A.x1;
        const color = c(L.wing[i % L.wing.length]);
        wing.add(...low.slab(plan, [st[i], st[i + 1]], 0, inFlap ? hinge : 1, color, c(L.under)));
        if (inFlap) flap.add(...low.slab(plan, [st[i], st[i + 1]], hinge + 0.006, 1, color, c(L.under)));
      }
      for (const [m, up] of [[w.top, true], [w.under, false]] as const) {
        if (!m || (w.split && up !== side < 0)) continue;
        const chord = plan.zTE(m.x) - plan.zLE(m.x);
        low.emblem(m.kind ?? d.insignia, m.x, plan.zLE(m.x) + chord * m.f, Math.min(m.r, chord * 0.36), -1).forEach(([shape, color], i) => {
          wing.add(low.stamp(shape, plan, up, 0.01 + i * 0.008, c(color)));
        });
      }
      if (A) {
        // Re-origin the flap on its hinge line, square to the dihedral.
        const on = (x: number) => V(side * x, plan.y(x) + low.depthAt(plan, x), plan.zLE(x) + (plan.zTE(x) - plan.zLE(x)) * hinge);
        const at = on(A.x0);
        const pivot = new THREE.Group();
        pivot.position.copy(at);
        pivot.quaternion.setFromUnitVectors(V(1, 0, 0), on(A.x1).sub(at).multiplyScalar(side).normalize());
        pivot.userData.base = pivot.quaternion.clone();
        wing.add(pivot);
        wing.add(flap);
        a.updateMatrixWorld(true);
        pivot.attach(flap);
        mergeStatics(pivot);
        flaps[side].push(pivot);
      }
    }
  }

  // ---- propeller
  for (const prop of props) {
    const q = d.prop!;
    if (q.rotary) prop.add(...low.radial(c, q.rotary));
    prop.add(...low.airscrew(c, q.radius, q.rotary ? -0.38 : 0, q.blades, q.blades ? NAMED.gun : undefined));
  }
  const wheelAt = (x: number, y: number, z: number, r: number, cover: number) => {
    const g = new THREE.Group();
    g.add(low.mesh(new THREE.CylinderGeometry(r, r, 0.14, 14), c(NAMED.rubber), x, y, z, ...AXIS.x));
    g.add(low.mesh(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.17, 12), c(cover), x, y, z, ...AXIS.x));
    return g;
  };

  d.fit({
    props,
    on: (side) => { into = side ? halves[0][side] : a; },
    at: (i, side, x, f, upper) => {
      const p = planOf(d.wings[i], side), le = p.zLE(x);
      return V(side * x, p.y(x) + (upper ? low.depthAt(p, x) : 0), le + f * (p.zTE(x) - le));
    },
    strut: (p, q, r, role, flat = 1) => into.add(low.bar(p, q, r * 2.1, col(role), r * 2.1 * flat)),
    rod: (r, len, role, axis, x, y, z, r2 = r) => into.add(low.mesh(new THREE.CylinderGeometry(r, r2, len, 7), col(role), x, y, z, ...AXIS[axis])),
    box: (w, h, l, role, x, y, z, rx = 0) => into.add(low.mesh(box(w, h, l), col(role), x, y, z, rx)),
    blob: (rx, ry, rz, role, x, y, z) => {
      const m = low.mesh(new THREE.SphereGeometry(1, 8, 6), col(role), x, y, z);
      m.scale.set(rx, ry, rz);
      into.add(m);
    },
    fairing: (keys, role, x = 0) => {
      const m = low.hull(sections(keys), keys.map((k) => k.z), col(role));
      m.position.x = x;
      into.add(m);
    },
    wheel: (x, y, z, r, cover) => a.add(wheelAt(x, y, z, r, cover)),
    radial: (radius, _n, z) => {
      const e = new THREE.Group();
      e.position.z = z;
      e.add(...low.radial(c, radius));
      a.add(e);
    },
    flame: (x, y, z, len, wide) => {
      const f = jet(x, y, z, len, wide);
      flames.push(f);
      into.add(f);
    },
    glow: (x, y, z, r) => a.add(part(new THREE.CircleGeometry(r, 10), mats.glow(), x, y, z)),
    swivel: (x, y, z, draw) => swivels.push(swivelGroup(a, x, y, z, (g) => { into = g; draw(); into = a; })),
    turned: (profile, role, gap = 0, parent = a) => {
      // Every other point is enough for a faceted ring.
      const p = profile.length > 5 ? profile.filter((_, i) => i % 2 === 0 || i === profile.length - 1) : profile;
      parent.add(low.cowl(p, gap, role === 'metal' ? c(L.hull[0][1]) : col(role)));
    },
    facets: (polygons, role) => a.add(low.mesh(facetGeometry(polygons), col(role))),
    face: (shape, z, role) => a.add(low.mesh(new THREE.ShapeGeometry(shape, 5), col(role), 0, 0, z, 0, Math.PI)),
    wire: (p, q) => rig.push([p, q]),
  });

  // ---- cockpit and guns
  for (const seat of d.faceted || d.sealed ? [] : [d.cockpit, ...(d.crew ?? [])]) {
  const { z: zc, half, width } = seat;
  const top = d.body(zc).top;
  low.cockpit(a, c, top - 0.01, zc, width, half, Math.atan2(d.body(zc - 0.2).top - d.body(zc + 0.2).top, 0.4));
  for (const x of places(seat)) {
    const man = low.flyer(c, top + (d.canopy ? 0.06 : 0.16), zc + 0.08, crewOf(d));
    man.position.x = x;
    a.add(man);
  }
  }
  if (d.canopy) {
    const K = d.canopy.keys;
    const glass = low.hull(sections(K), K.map((k) => k.z), new THREE.MeshLambertMaterial({
      color: 0xa9cddd, transparent: true, opacity: 0.45, flatShading: true, side: THREE.DoubleSide, depthWrite: false,
    }));
    glass.castShadow = false;
    a.add(glass, ...hoops(d, 10, 4).map((g) => low.mesh(g, col(d.canopy!.frame))));
  }
  const G = d.guns;
  const flash = (x: number, y: number, z: number) => {
    const f = muzzleFlash(0.4);
    f.position.set(x, y, z);
    a.add(f);
    return f;
  };
  const muzzles = (d.muzzles ?? []).map((m) => flash(m.x, m.y, m.z));
  if (G) (G.x ? [-1, 1] : [1]).forEach((s) => {
    a.add(low.mesh(low.pipe(0.045, 0.66), c(NAMED.gun), s * G.x, G.y, G.z + 0.37, Math.PI / 2));
    a.add(low.mesh(box(0.09, 0.16, 0.44), c(NAMED.gun), s * G.x, G.y, G.z + 0.89));
    muzzles.push(flash(s * G.x, G.y, G.z - 0.1));
  });

  // ---- undercarriage
  const W = d.gear;
  if (W) for (const s of [-1, 1]) for (const l of W.legs) {
    a.add(low.bar(V(s * l.x, l.y + 0.03, l.z), V(s * (W.track - 0.12), W.y + 0.03, W.z), 0.05, col(W.leg), 0.09));
  }
  if (W) low.wheels(a, c, W.r, W.track, W.y, W.z, W.cover);
  const gear = d.retract && undercarriage(d, (p, q) => low.bar(p, q, (d.retract!.leg ?? 0.04) * 2, c(NAMED.alu)), (x, y, z, r) => wheelAt(x, y, z, r, NAMED.alu), c(d.retract.door));
  if (gear) a.add(gear);

  // ---- tail
  const T = d.tail, elevators: THREE.Object3D[] = [], rudders: THREE.Object3D[] = [];
  if (T) {
  const hE = V(0, T.y, T.hingeZ);
  for (const side of [1, -1] as const) {
    const flip = (p: Pt[]) => (side > 0 ? p : mirrorX(p));
    if (T.stab) {
      const stab = stat(low.plate(flip(T.stab), 'h', 0.07, hE, c(L.tailplane)));
      stab.position.copy(hE);
      a.add(stab);
    }
    if (T.elev) {
      const e = droop(hinged(low.plate(flip(T.elev), 'h', T.thick ?? (T.stab ? 0.06 : 0.1), hE, c(L.tailplane)), hE), side, T.droop);
      a.add(e);
      elevators.push(e);
    }
  }
  for (const x of T.twin ? [-T.twin, T.twin] : [0]) {
  const post = T.post ?? d.post, hR = V(0, T.rudderY, post);
  for (const outline of [T.fin, T.keel]) if (outline) {
    const m = stat(low.plate(outline, 'v', T.thick ?? (d.flex ? 0.09 : 0.07), hR, c(L.fin)));
    m.position.copy(hR).setX(x);
    a.add(canted(m, x, T.cant));
  }
  const rudder = new THREE.Group(), leaf = new THREE.Group();
  rudder.add(leaf);
  alignRudder(rudder, leaf, x, T.cant, T.rake);
  rudder.position.copy(hR).setX(x);
  const z0 = Math.min(...T.rudder.map((p) => p[0])), z1 = Math.max(...T.rudder.map((p) => p[0]));
  const n = L.rudder.length;
  L.rudder.forEach((color, i) => {
    const cut = n === 1 ? T.rudder : low.clip(T.rudder, z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n);
    leaf.add(stat(low.plate(cut, 'v', T.thick ? T.thick * 0.85 : 0.06, hR, c(color))));
  });
  const q = d.rudderMark;
  if (q) low.emblem(q.kind ?? d.insignia, q.z - post, q.y - T.rudderY, q.r).forEach(([shape, color], i) => {
    for (const s of [1, -1]) leaf.add(low.mesh(new THREE.ShapeGeometry(shape), c(color), s * (0.036 + i * 0.008), 0, 0, 0, -Math.PI / 2));
  });
  mergeStatics(rudder);
  rudders.push(rudder);
  a.add(rudder);
  }
  }

  if (rig.length) a.add(rigging(rig, 0.5));
  props.forEach(mergeStatics);
  for (const h of halves) { mergeStatics(h[-1]); mergeStatics(h[1]); }
  mergeStatics(a);
  return {
    group, prop: props[0] ?? new THREE.Object3D(), prop2: props[1], propsOuter: props.slice(2), elevators, rudders, muzzles, flames, swivels, gear,
    aileronsL: flaps[-1], aileronsR: flaps[1], wingHalves: d.flex ? [halves[0][-1], halves[0][1]] : undefined,
  };
}

export const assemble = (d: Airframe, style: Style): PlaneModel => (style === 'classic' ? buildLow(d) : buildSmooth(d, style));
