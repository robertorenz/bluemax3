import * as THREE from 'three';
import { mergeStatics, stat } from '../loft';
import { paintedSet, type Tier } from '../skins';
import type { PlaneModel } from '../types';
import { Sheet, reseed, rnd, type Region } from './paint';
import {
  V, box, fabricWing, hinged, mats, mirrorX, muzzleFlash, opening, part, pilot, propDisc, ribsAt, rigging, rod, rotary,
  sections, shell, tailPlate, tipCurve, tube, wheel, woodProp, type Pt, type Wing,
} from './kit';

/**
 * Sopwith F.1 Camel (1917), built in metres from the type's published
 * dimensions: 8.53 m span, 5.7 m long, flat top wing over a lower wing with
 * 5 degrees of dihedral, ailerons on both, and the gun hump that named it.
 * z = 0 is the cowl lip, y = 0 the thrust line.
 */
const SCALE = 1.055;           // game span 9
const OFFSET = V(0, 1.08, -2.1);

const POST = 5.0;              // sternpost
const TIP = 4.265;
const CHORD = 1.37;
const LE_U = 0.6, LE_L = 1.06; // 0.46 m of stagger
const Y_U = 1.06, Y_L = -0.43;
const DIHEDRAL = Math.tan(0.087);
const RIBS = ribsAt(0, 3.76, 0.313);
const AILERON = { x0: RIBS[8], x1: 3.76, chord: 0.36 };
const STRUT_X = 2.82;

const body = sections([
  { z: 0.4, w: 0.465, top: 0.465, mid: 0, bot: -0.465, kt: 2, kb: 2 },
  { z: 0.7, w: 0.455, top: 0.5, mid: 0.03, bot: -0.48, kt: 2.1, kb: 2.7 },
  { z: 1.0, w: 0.43, top: 0.63, mid: 0.1, bot: -0.5, kt: 2.3, kb: 5 },
  { z: 1.35, w: 0.41, top: 0.68, mid: 0.13, bot: -0.51, kt: 2.4, kb: 9 },
  { z: 1.75, w: 0.395, top: 0.64, mid: 0.14, bot: -0.51, kt: 2.3, kb: 11 },
  { z: 2.35, w: 0.36, top: 0.55, mid: 0.15, bot: -0.47, kt: 2.2, kb: 11 },
  { z: 3.3, w: 0.255, top: 0.4, mid: 0.15, bot: -0.34, kt: 2.2, kb: 11 },
  { z: 4.2, w: 0.14, top: 0.28, mid: 0.13, bot: -0.19, kt: 2.3, kb: 10 },
  { z: POST, w: 0.024, top: 0.17, mid: 0.08, bot: -0.05, kt: 2.6, kb: 8 },
]);

const COCKPIT_Z = 1.98;
const cockpit = opening(body, COCKPIT_Z, 0.36, 0.27);

// Raked, rounded tips: the leading corner is cut back much further than the trailing one.
const lead = (x: number) => CHORD * 0.7 * tipCurve(x, 3.62, TIP);
const trail = (x: number) => CHORD - CHORD * 0.3 * tipCurve(x, 3.98, TIP);

const HINGE_Z = 4.62, TAIL_Y = 0.12;
const STAB: Pt[] = [
  [0.03, 3.98, 1], [0.4, 4.0], [0.85, 4.12], [1.13, 4.35], [1.24, HINGE_Z - 0.012, 1], [0.03, HINGE_Z - 0.012, 1],
];
const ELEV: Pt[] = [
  [0.05, HINGE_Z + 0.012, 1], [1.245, HINGE_Z + 0.012, 1], [1.24, 4.82], [1.1, 5.02], [0.75, 5.08], [0.4, 5.03], [0.14, 4.84, 1],
];
const FIN: Pt[] = [
  [4.32, 0.2, 1], [4.4, 0.42], [4.6, 0.62], [4.82, 0.7], [POST - 0.012, 0.7, 1], [POST - 0.012, 0.1, 1],
];
const RUDDER: Pt[] = [
  [POST + 0.012, -0.2, 1], [POST + 0.012, 0.7, 1], [POST + 0.17, 0.72], [POST + 0.4, 0.6], [POST + 0.55, 0.33], [POST + 0.53, 0.05], [POST + 0.36, -0.17], [POST + 0.16, -0.24],
];

/** The layout, shared with the low-poly classic version. */
export const F1 = {
  SCALE, OFFSET, POST, TIP, CHORD, LE_U, LE_L, Y_U, Y_L, DIHEDRAL, AILERON, STRUT_X, COCKPIT_Z, body, lead, trail,
  HINGE_Z, TAIL_Y, STAB, ELEV, FIN, RUDDER,
};

const PC10 = '#62562f';
const PC10_TAPE = '#7b6e42';
const LINEN = '#d2c090';
const LINEN_TAPE = '#e4d5ab';
const PLY = '#7f4b27';

function paint(tier: Tier, k: number) {
  const worn = tier === 'photoreal';
  const base = (worn ? 1 : 0.5) * k;
  const S = (n: number) => Math.max(64, Math.round(n * base));
  reseed(1917);

  const cloth = (r: Region, color: string) => {
    r.base({ c: color, r: color === PC10 ? 0.62 : 0.74 });
    if (worn) r.mottle([[1.2, 0.5], [0.4, 0.32], [0.09, 0.16]]);
    r.grain(worn ? 0.22 : 0.08, worn ? 0.1 : 0);
  };

  // --- wings. v = -(distance aft of the leading edge), so both planes share the sheets.
  const span = { u0: 0, u1: TIP + 0.02, v0: -(CHORD + 0.02), v1: 0.02 };
  const wingSheet = (size: number, marked: boolean) => {
    const s = new Sheet(S(size), S(size / 2));
    const top = s.region(0, 0, 1, 0.5, span), bot = s.region(0, 0.5, 1, 0.5, span);
    for (const [r, tape] of [[top, PC10_TAPE], [bot, LINEN_TAPE]] as const) {
      cloth(r, r === top ? PC10 : LINEN);
      r.ribTapes([...RIBS, 3.98], span.v0, span.v1, tape, 0.03);
      for (const f of [0.12, 0.68]) r.rect(0, -CHORD * f - 0.028, TIP, -CHORD * f + 0.028, { c: '#1d180c', a: 0.12, h: 0.55 });
      r.rect(0, -0.05, TIP, 0.03, { c: tape, a: 0.3, h: 0.56 });
      if (marked) r.roundel(3.3, -CHORD * 0.5, 0.57, r === top);
    }
    // Aileron bay edges, finished in the upper-surface colour.
    for (const x of [AILERON.x0, AILERON.x1]) bot.rect(x - 0.014, -CHORD - 0.02, x + 0.014, AILERON.chord - CHORD, { c: PC10 });
    if (worn) {
      for (let i = 0; i < 24; i++) top.stain(0.2 + rnd() * 3.7, -0.05 - rnd() * 0.4, 0, -0.4 - rnd() * 0.6, 0.03 + rnd() * 0.07, '24,18,8', 0.14 + rnd() * 0.12);
      for (let i = 0; i < 14; i++) bot.stain(0.35 + rnd() * 1, -rnd() * 0.2, 0.06, -1.1, 0.06 + rnd() * 0.1, '58,40,16', 0.28);
      top.stain(0.42, -0.7, 0.4, 0, 0.5, '110,92,60', 0.4); // scuffed walkway at the root
    }
    return { s, top, bot };
  };
  const marked = wingSheet(2048, true);
  const plain = wingSheet(1024, false);
  // The clear-view opening above the pilot pierces only the top wing's two skins.
  for (const r of [marked.top, plain.bot]) {
    const hole = (c: CanvasRenderingContext2D) => { c.rect(-0.1, -1.0, 0.1 + 0.16, 0.36); };
    r.rect(0, -1.04, 0.2, -0.6, { c: PLY, h: 0.6 });
    r.hole(hole);
  }

  // --- fuselage: aluminium cowl panels, ply round the cockpit, doped cloth aft.
  const skin = new Sheet(S(2048), S(1024));
  const flank = { v0: -0.95, v1: 0.95 };
  const port = skin.region(0, 0, 1, 0.5, { u0: 1.02, u1: POST, ...flank });
  const star = skin.region(0, 0.5, 1, 0.5, { u0: POST, u1: 1.02, ...flank });
  for (const r of [port, star]) {
    cloth(r, PC10);
    // Belly in clear-doped linen.
    r.fill((c) => { c.moveTo(1, -0.98); c.lineTo(1, -0.74); c.lineTo(2.35, -0.69); c.lineTo(3.3, -0.53); c.lineTo(POST, -0.13); c.lineTo(POST, -0.98); }, { c: LINEN, r: 0.74 });
    r.plywood(1, -0.72, 2.42, 1, PLY);
    r.seam((c) => { c.moveTo(2.42, -0.72); c.lineTo(2.42, 1); });
    r.screws(2.39, -0.68, 2.39, 0.8, 0.06, 'rgba(210,180,120,0.8)');
    r.seam((c) => { c.moveTo(1.0, 0.2); c.lineTo(2.42, 0.17); });
    r.screws(1.05, 0.23, 2.4, 0.2, 0.07, 'rgba(210,180,120,0.8)');
    // Formers and stringers under the cloth.
    for (const z of [2.85, 3.3, 3.75, 4.2, 4.62]) r.rect(z - 0.011, -0.8, z + 0.011, 0.9, { c: PC10_TAPE, a: 0.4, h: 0.58 });
    for (const y of [0.14, 0.26, 0.37]) r.line((c) => { c.moveTo(2.44, y * 1.15); c.lineTo(POST, y * 0.22); }, 0.014, { c: PC10_TAPE, a: 0.3, h: 0.57 });
    r.line((c) => { c.moveTo(2.44, -0.6); c.lineTo(3.3, -0.47); c.lineTo(POST, -0.12); }, 0.018, { c: PC10_TAPE, a: 0.6, h: 0.6 });
    r.roundel(3.12, -0.1, 0.27);
    r.text('C', 2.69, -0.14, 0.34, '#e4dfd0');
    r.rect(3.62, -0.38, 3.72, 0.32, { c: '#e4dfd0' });
    r.text('B 3889', 4.02, -0.07, 0.1, '#e4dfd0');
    if (worn) {
      for (let i = 0; i < 22; i++) r.stain(1.05 + rnd() * 0.4, -0.7 + rnd() * 0.7, 0.8 + rnd() * 2.2, 0.08, 0.04 + rnd() * 0.08, '20,14,6', 0.18 + rnd() * 0.2);
      r.stain(1.05, -0.76, 3.2, 0.32, 0.2, '40,26,10', 0.5);
    }
    r.hole(cockpit.cut);
  }

  // --- metal: natural aluminium panels, with the cowl ring in flight-commander red.
  const metal = new Sheet(S(1024), S(512));
  const mAll = metal.region(0, 0, 1, 1, { u0: 0, u1: 1.1, v0: -1, v1: 1 });
  mAll.base({ c: '#c3c6c6', r: 0.42, m: 0.75 });
  mAll.rect(-0.1, -1, 0.56, 1, { c: '#a3281c', r: 0.3, m: 0.1 });
  mAll.seam((c) => { c.moveTo(0.56, -1); c.lineTo(0.56, 1); });
  mAll.screws(0.6, -1, 0.6, 1, 0.07);
  mAll.screws(1.0, -1, 1.0, 1, 0.07);
  for (const v of [-0.4, 0.3]) { mAll.seam((c) => { c.moveTo(0.56, v); c.lineTo(1.1, v); }); mAll.screws(0.58, v + 0.03, 1.08, v + 0.03, 0.07); }
  for (let i = 0; i < 5; i++) mAll.rect(0.7, -0.12 - i * 0.045, 0.9, -0.1 - i * 0.045, { c: '#26282a', h: 0.3, r: 0.8 }); // cooling louvres
  mAll.grain(0.14);
  if (worn) {
    mAll.mottle([[0.4, 0.3], [0.1, 0.2]]);
    for (let i = 0; i < 26; i++) mAll.stain(0.5 + rnd() * 0.2, -1 + rnd() * 0.95, 0.4 + rnd() * 0.3, 0, 0.02 + rnd() * 0.05, '46,30,12', 0.3 + rnd() * 0.3);
    // Red worn to bare metal round the lip.
    for (let i = 0; i < 70; i++) {
      const u = 0.005 + rnd() * rnd() * 0.1, v = -1 + rnd() * 2, ru = 0.0015 + rnd() * 0.004, rv = 0.002 + rnd() * 0.006;
      mAll.fill((c) => c.ellipse(u, v, ru, rv, rnd() * 3, 0, Math.PI * 2), { c: '#b9bcbb', r: 0.4, m: 0.8, a: 0.75 });
    }
  }

  // --- tail: fin and rudder left; tailplane upper and lower right.
  const tail = new Sheet(S(1024), S(512));
  const vert = tail.region(0, 0, 0.5, 1, { u0: 4.28, u1: 5.62, v0: -0.4, v1: 0.94 });
  const horiz = tail.region(0.5, 0, 0.5, 1, { u0: 0, u1: 1.28, v0: -5.17, v1: -3.89 });
  cloth(vert, PC10);
  cloth(horiz, PC10);
  const third = 0.56 / 3;
  ['#243a6b', '#e9e4d6', '#a8301f'].forEach((col, i) => vert.rect(POST + third * i, -0.4, POST + third * (i + 1) + 0.03, 0.94, { c: col }));
  for (const y of [0.0, 0.18, 0.36, 0.54]) vert.rect(4.3, y - 0.011, 5.6, y + 0.011, { c: '#fff', a: 0.12, h: 0.6 });
  horiz.ribTapes([0.22, 0.44, 0.66, 0.88, 1.08], -5.17, -3.89, PC10_TAPE, 0.024);
  if (worn) { vert.mottle([[0.4, 0.3]]); horiz.mottle([[0.4, 0.2]]); }

  return {
    set: {
      wing: marked.s.material({ relief: worn ? 2.4 : 1.4, cutout: true, env: 0.3 }),
      wingPlain: plain.s.material({ relief: worn ? 1.8 : 1, cutout: true, env: 0.3 }),
      skin: skin.material({ relief: worn ? 2.2 : 1.4, cutout: true }),
      metal: metal.material({ relief: 1.4, env: 0.8 }),
      tail: tail.material({ relief: worn ? 2.2 : 1.4, env: 0.3 }),
    },
    uv: { marked, plain, port, star, mAll, vert, horiz },
  };
}

const layouts = new WeakMap<THREE.Material, ReturnType<typeof paint>['uv']>();

export function makeCamel(tier: Tier): PlaneModel {
  const M = paintedSet(`camel-${tier}`, (k) => {
    const p = paint(tier, k);
    layouts.set(p.set.skin, p.uv);
    return p.set;
  });
  const R = layouts.get(M.skin)!;
  const group = new THREE.Group();
  const a = new THREE.Group();
  a.scale.setScalar(SCALE);
  a.position.copy(OFFSET);
  group.add(a);
  const steel = mats.steel(), gunM = mats.gun(), spruce = mats.spruce(), leather = mats.leather();

  // ---- fuselage
  a.add(shell(body, 0.4, 1.04, 10, 18, (z, s) => R.mAll.uv(z, s), M.metal));
  a.add(shell(body, 1.04, POST, 44, 18, (z, s, side) => (side < 0 ? R.port : R.star).uv(z, s), M.skin));
  a.add(part(new THREE.CircleGeometry(0.46, 32), mats.inside(), 0, 0, 0.42, 0, Math.PI));

  // ---- full-circle cowl with a deep rolled lip
  const lip: [number, number][] = [[0.335, 0.12], [0.328, 0.06], [0.34, 0.02], [0.372, 0], [0.415, 0.018], [0.452, 0.075], [0.474, 0.17], [0.482, 0.3], [0.48, 0.5]];
  const cowl = new THREE.LatheGeometry(lip.map(([r, z]) => new THREE.Vector2(r, z)), 56);
  cowl.rotateX(Math.PI / 2);
  const cp = cowl.getAttribute('position'), cu = cowl.getAttribute('uv');
  for (let i = 0; i < cp.count; i++) {
    const [u, v] = R.mAll.uv(cp.getZ(i), cu.getX(i) * 1.9 - 0.95);
    cu.setXY(i, u, v);
  }
  const cowlMat = M.metal.clone() as THREE.MeshStandardMaterial;
  cowlMat.side = THREE.DoubleSide;
  a.add(stat(new THREE.Mesh(cowl, cowlMat)));

  // ---- Clerget rotary and propeller
  const prop = new THREE.Group();
  prop.position.set(0, 0, 0.22);
  prop.add(rotary(0.43));
  const blades = woodProp(1.29, (t) => (0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.08)) ** 1.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.88) / 0.12) ** 2)));
  blades.position.z = -0.38;
  prop.add(blades);
  prop.add(part(rod(0.05, 0.32, 12), steel, 0, 0, -0.2, Math.PI / 2));
  a.add(prop);
  const disc = propDisc(1.3);
  disc.position.set(0, 0, -0.16);
  a.add(disc);

  // ---- wings
  const wing = (side: -1 | 1, upper: boolean): Wing => {
    const le = upper ? LE_U : LE_L;
    const w = fabricWing({
      side, zLE: (x) => le + lead(x), zTE: (x) => le + trail(x),
      y: (x) => (upper ? Y_U : Y_L + x * DIHEDRAL), ribs: RIBS, tip: TIP, thick: 0.058, camber: 0.05,
      uv: (x, z, up) => {
        const s = up === upper ? R.marked : R.plain; // roundels on the topmost and lowest surfaces
        return (up ? s.top : s.bot).uv(x, le - z);
      },
      upper: upper ? M.wing : M.wingPlain, lower: upper ? M.wingPlain : M.wing,
      aileron: AILERON,
    });
    a.add(w.group);
    return w;
  };
  const top = { L: wing(-1, true), R: wing(1, true) };
  const low = { L: wing(-1, false), R: wing(1, false) };

  // ---- struts and rigging
  const rig: [THREE.Vector3, THREE.Vector3][] = [];
  for (const s of [-1, 1] as const) {
    const U = s < 0 ? top.L : top.R, D = s < 0 ? low.L : low.R;
    for (const f of [0.12, 0.68]) {
      a.add(tube(D.at(STRUT_X, f, true), U.at(STRUT_X, f, false), 0.021, spruce, 2.3));
      const up = U.at(0.56, f, false);
      a.add(tube(V(s * 0.39, 0.22, up.z + 0.1), up, 0.02, spruce, 2.2));
      // Doubled flying wires, single landing wires.
      const root = V(s * 0.4, -0.42, LE_L + CHORD * f);
      const tip = U.at(STRUT_X, f, false);
      rig.push([root, tip], [root.clone().add(V(0, 0, 0.035)), tip.clone().add(V(0, 0, 0.035))]);
      rig.push([up, D.at(STRUT_X, f, true)]);
    }
    // Incidence bracing between the strut pair, and the link wire joining the ailerons.
    rig.push([U.at(STRUT_X, 0.12, false), D.at(STRUT_X, 0.68, true)], [U.at(STRUT_X, 0.68, false), D.at(STRUT_X, 0.12, true)]);
    rig.push([U.at(3.3, 0.8, false), D.at(3.3, 0.8, true)]);
  }

  // ---- cockpit
  const zc = COCKPIT_Z;
  const tub = new THREE.CylinderGeometry(0.32, 0.3, 0.8, 24, 1, true);
  tub.scale(1, 1, 1.15);
  a.add(part(tub, mats.inside(), 0, 0.1, zc));
  a.add(part(new THREE.CircleGeometry(0.33, 20), mats.inside(), 0, -0.28, zc, -Math.PI / 2));
  a.add(part(box(0.42, 0.44, 0.05), leather, 0, 0.12, zc + 0.27, -0.15));
  a.add(part(box(0.52, 0.18, 0.025), mats.ash(), 0, 0.36, zc - 0.32));
  for (const x of [-0.15, 0, 0.15]) {
    a.add(part(rod(0.042, 0.02, 16), mats.brass(), x, 0.37, zc - 0.3, Math.PI / 2));
    a.add(part(rod(0.034, 0.022, 16), mats.scarf(), x, 0.37, zc - 0.299, Math.PI / 2));
  }
  a.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cockpit.rim, true), 80, 0.028, 8, true), leather));
  const man = pilot();
  man.position.set(0, 0.74, zc + 0.1);
  a.add(man);

  // ---- twin Vickers half-buried in the hump
  const muzzles: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const x = s * 0.115, y = 0.67;
    a.add(part(rod(0.042, 0.62, 16), gunM, x, y, 0.82, Math.PI / 2));
    for (let i = 0; i < 6; i++) a.add(part(new THREE.TorusGeometry(0.041, 0.0035, 6, 16), steel, x, y, 0.55 + i * 0.1));
    a.add(part(rod(0.024, 0.09, 12, 0.032), steel, x, y, 0.47, -Math.PI / 2));
    a.add(part(box(0.08, 0.13, 0.46), gunM, x, y + 0.005, 1.34));
    a.add(part(box(0.09, 0.03, 0.08), mats.brass(), x + s * 0.05, y + 0.03, 1.22));
    a.add(part(rod(0.012, 0.08, 8), leather, x, y + 0.03, 1.6, Math.PI / 2));
    const f = muzzleFlash(0.4);
    f.position.set(x, y, 0.32);
    a.add(f);
    muzzles.push(f);
  }
  a.add(part(rod(0.026, 0.34, 12), mats.brass(), 0, 0.83, 1.38, Math.PI / 2)); // Aldis sight
  for (const z of [1.26, 1.5]) a.add(tube(V(0, 0.68, z), V(0, 0.83, z), 0.009, steel));
  const screen = part(new THREE.PlaneGeometry(0.36, 0.2), mats.glass(), 0, 0.77, zc - 0.38, -0.35);
  screen.castShadow = false;
  a.add(screen);

  // ---- undercarriage
  const axleY = -1.22, axleZ = 0.98, track = 0.76;
  for (const s of [-1, 1]) {
    const foot = V(s * (track - 0.12), axleY + 0.03, axleZ);
    a.add(tube(V(s * 0.35, -0.44, 0.72), foot, 0.022, spruce, 2));
    a.add(tube(V(s * 0.37, -0.48, 1.62), foot, 0.022, spruce, 2));
    const w = wheel(0.35, mats.wheelRed());
    w.position.set(s * track, axleY, axleZ);
    a.add(w);
    a.add(part(rod(0.032, 0.12, 10), mats.scarf(), s * (track - 0.13), axleY, axleZ, Math.PI / 2)); // bungee binding
    rig.push([V(s * 0.35, -0.46, 0.75), V(-s * (track - 0.12), axleY + 0.05, axleZ)]);
  }
  const axle = part(rod(0.03, track * 2 - 0.2, 12), spruce, 0, axleY, axleZ, 0, 0, Math.PI / 2);
  axle.scale.z = 2.6;
  a.add(axle);
  a.add(part(rod(0.018, track * 2 + 0.2, 10), steel, 0, axleY, axleZ, 0, 0, Math.PI / 2));

  // ---- tail
  const hingeE = V(0, TAIL_Y, HINGE_Z);
  const elevators: THREE.Object3D[] = [];
  for (const side of [-1, 1] as const) {
    const flip = (p: Pt[]) => (side > 0 ? p : mirrorX(p));
    const uv = (x: number, z: number) => R.horiz.uv(Math.abs(x), -z);
    const stab = stat(tailPlate(flip(STAB), 'h', 0.045, hingeE, uv, M.tail));
    stab.position.copy(hingeE);
    a.add(stab);
    const e = hinged(tailPlate(flip(ELEV), 'h', 0.04, hingeE, uv, M.tail), hingeE);
    a.add(e);
    elevators.push(e);
    // Tail bracing and control runs.
    rig.push([V(side * 0.8, TAIL_Y, 4.4), V(0, 0.6, 4.8)], [V(side * 0.8, TAIL_Y, 4.4), V(0, -0.12, 4.55)]);
    rig.push([V(side * 0.27, 0.12, 2.9), V(side * 0.3, TAIL_Y + 0.1, HINGE_Z)]);
    a.add(part(box(0.012, 0.2, 0.04), steel, side * 0.3, TAIL_Y, HINGE_Z));
  }
  const hingeR = V(0, 0.1, POST);
  const uvV = (z: number, y: number) => R.vert.uv(z, y);
  const fin = stat(tailPlate(FIN, 'v', 0.045, hingeR, uvV, M.tail));
  fin.position.copy(hingeR);
  a.add(fin);
  const rudder = hinged(tailPlate(RUDDER, 'v', 0.04, hingeR, uvV, M.tail), hingeR);
  a.add(rudder);
  a.add(tube(V(0, -0.14, 4.45), V(0, -0.46, 4.86), 0.02, mats.ash(), 1.4));
  a.add(tube(V(0, -0.1, 4.75), V(0, -0.36, 4.74), 0.012, steel));

  a.add(rigging(rig, 0.5));
  mergeStatics(prop);
  for (const w of [top.L, top.R, low.L, low.R]) mergeStatics(w.group);
  mergeStatics(a);
  return {
    group, prop, propDiscs: [disc], elevators, rudders: [rudder], muzzles,
    aileronsL: [top.L.aileron!, low.L.aileron!], aileronsR: [top.R.aileron!, low.R.aileron!],
  };
}
