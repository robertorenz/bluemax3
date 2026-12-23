import * as THREE from 'three';
import { mergeStatics, stat } from '../loft';
import { paintedSet, type Tier } from '../skins';
import type { PlaneModel } from '../types';
import { Sheet, reseed, rnd, type Region } from './paint';
import {
  V, box, deckY, fabricWing, hinged, mats, mirrorX, muzzleFlash, opening, part, pilot, propDisc, ribsAt, rigging, rod, rotary,
  sections, shell, tailPlate, tipCurve, tube, wheel, woodProp, type Pt, type Wing,
} from './kit';

/**
 * Fokker E.III (1915), built in metres from the type's published dimensions:
 * 9.52 m span, 7.2 m long, shoulder wing with no ailerons (it warps), all-moving
 * comma rudder and tailplane, Oberursel rotary under a horseshoe cowl.
 * z = 0 is the cowl lip, y = 0 the thrust line.
 */
const SCALE = 1.134;           // game span 10.8
const OFFSET = V(0, 1.16, -2.75);

const LEN = 6.35;              // cowl lip to sternpost
const TIP = 4.76;
const LE = 0.98;
const CHORD = 1.8;
const WING_Y = 0.16;
const RIBS = ribsAt(0.36, 4.3, 0.33);

const body = sections([
  { z: 0.42, w: 0.5, top: 0.5, mid: 0, bot: -0.5, kt: 2, kb: 2.1 },
  { z: 0.75, w: 0.47, top: 0.48, mid: 0.02, bot: -0.5, kt: 2.5, kb: 3 },
  { z: 1.2, w: 0.44, top: 0.46, mid: 0.08, bot: -0.5, kt: 3.4, kb: 7 },
  { z: 2.0, w: 0.43, top: 0.45, mid: 0.1, bot: -0.5, kt: 4.2, kb: 10 },
  { z: 3.0, w: 0.37, top: 0.41, mid: 0.1, bot: -0.41, kt: 7, kb: 12 },
  { z: 4.4, w: 0.23, top: 0.35, mid: 0.1, bot: -0.2, kt: 9, kb: 12 },
  { z: LEN, w: 0.028, top: 0.27, mid: 0.13, bot: 0.0, kt: 9, kb: 9 },
]);

const COCKPIT_Z = 2.42;
const cockpit = opening(body, COCKPIT_Z, 0.44, 0.33);

const zLE = (x: number) => LE + CHORD * 0.74 * tipCurve(x, 4.3, TIP);
const zTE = (x: number) => LE + CHORD - CHORD * 0.24 * tipCurve(x, 4.52, TIP);

// Outlines: tailplane as (x, z) for the starboard half, rudder as (z, y).
const ELEV_Z = 5.95;
const ELEV: Pt[] = [
  [0.07, ELEV_Z - 0.02, 1], [0.34, ELEV_Z - 0.2], [0.9, ELEV_Z - 0.27], [1.36, ELEV_Z - 0.2],
  [1.55, ELEV_Z + 0.06], [1.56, ELEV_Z + 0.38], [1.44, ELEV_Z + 0.55], [0.9, ELEV_Z + 0.57], [0.2, ELEV_Z + 0.55, 1], [0.07, ELEV_Z + 0.3, 1],
];
const RUDDER: Pt[] = [
  [LEN + 0.01, -0.07, 1], [LEN + 0.34, -0.06], [LEN + 0.62, 0.14], [LEN + 0.71, 0.45], [LEN + 0.62, 0.78], [LEN + 0.36, 1.02],
  [LEN + 0.03, 1.08], [LEN - 0.25, 0.97], [LEN - 0.37, 0.72], [LEN - 0.3, 0.48], [LEN - 0.12, 0.36], [LEN + 0.01, 0.33, 1],
];

/** The layout, shared with the low-poly classic version. */
export const E3 = {
  SCALE, OFFSET, LEN, TIP, LE, CHORD, WING_Y, COCKPIT_Z, body, zLE, zTE, ELEV_Z, ELEV, RUDDER, WARP: 0.34,
};

const LINEN = '#d3c194';
const TAPE = '#e6d8b2';

function paint(tier: Tier, k: number) {
  const worn = tier === 'photoreal';
  const base = (worn ? 1 : 0.5) * k;
  const S = (n: number) => Math.max(64, Math.round(n * base));
  reseed(1915);

  const linen = (r: Region) => {
    r.base({ c: LINEN, r: 0.74 });
    if (worn) r.mottle([[1.1, 0.4], [0.35, 0.28], [0.09, 0.14]]);
    r.grain(worn ? 0.22 : 0.08, worn ? 0.1 : 0);
  };

  // --- wings: top surface over bottom surface; u runs root to tip, v is -z.
  const wing = new Sheet(S(2048), S(1024));
  const span = { u0: 0, u1: TIP + 0.02, v0: -(LE + CHORD + 0.02), v1: -(LE - 0.02) };
  const wTop = wing.region(0, 0, 1, 0.5, span);
  const wBot = wing.region(0, 0.5, 1, 0.5, span);
  for (const r of [wTop, wBot]) {
    linen(r);
    r.ribTapes([...RIBS, 4.46], span.v0, span.v1, TAPE);
    // Spars telegraph through the doped cloth; the leading edge is a sewn wrap.
    for (const f of [0.13, 0.66]) r.rect(0, -(LE + CHORD * f) - 0.03, TIP, -(LE + CHORD * f) + 0.03, { c: '#8a7446', a: 0.2, h: 0.55 });
    r.rect(0, -(LE + 0.05), TIP, -LE + 0.03, { c: TAPE, a: 0.35, h: 0.56 });
    r.ironCross(3.5, -(LE + CHORD * 0.5), 0.66);
  }
  if (worn) {
    for (let i = 0; i < 26; i++) wTop.stain(0.3 + rnd() * 4, -(LE + 0.08 + rnd() * 0.5), 0, -(0.4 + rnd() * 1), 0.03 + rnd() * 0.07, '70,52,24', 0.12 + rnd() * 0.12);
    for (let i = 0; i < 12; i++) wBot.stain(0.35 + rnd() * 0.8, -(LE + rnd() * 0.3), 0.1, -1.3, 0.06 + rnd() * 0.1, '58,40,16', 0.3);
    wTop.stain(0.36, -(LE + 0.9), 0.5, -0.1, 0.8, '60,44,22', 0.35); // boot marks at the root
  }

  // --- fuselage: each flank unrolled from its waist line.
  const skin = new Sheet(S(2048), S(1024));
  const port = skin.region(0, 0, 1, 0.5, { u0: 0.4, u1: LEN, v0: -1.02, v1: 1.02 });
  const star = skin.region(0, 0.5, 1, 0.5, { u0: LEN, u1: 0.4, v0: -1.02, v1: 1.02 });
  for (const r of [port, star]) {
    linen(r);
    // Tube-frame bays show as faint verticals and longerons under the cloth.
    for (const z of [1.95, 2.9, 3.6, 4.25, 4.85, 5.4, 5.9]) r.rect(z - 0.012, -1.02, z + 0.012, 1.02, { c: '#8a7446', a: 0.3, h: 0.58 });
    for (const [z0, z1, y0, y1] of [[1.95, 2.9, -0.5, 0.28], [2.9, 3.6, -0.42, 0.26], [3.6, 4.25, -0.32, 0.22], [4.25, 4.85, -0.24, 0.2], [4.85, 5.4, -0.17, 0.17]]) {
      r.line((c) => { c.moveTo(z0, y0); c.lineTo(z1, y1); c.moveTo(z0, y1); c.lineTo(z1, y0); }, 0.008, { c: '#7d683d', a: 0.16 });
    }
    // Laced seam along the lower longeron.
    r.line((c) => { c.moveTo(1.4, -0.53); c.lineTo(3, -0.45); c.lineTo(LEN, -0.1); }, 0.02, { c: TAPE, a: 0.6, h: 0.6 });
    r.ironCross(3.95, 0.03, 0.235);
    r.text('E.III 105/15', 5.05, 0.02, 0.085, 'rgba(30,26,20,0.85)');
    if (worn) {
      for (let i = 0; i < 22; i++) r.stain(1.35 + rnd() * 0.5, -0.75 + rnd() * 0.75, 1 + rnd() * 2.4, 0.1, 0.04 + rnd() * 0.09, '58,38,14', 0.2 + rnd() * 0.25);
      r.stain(1.4, -0.75, 3.6, 0.3, 0.22, '46,30,12', 0.55);
    }
    r.hole(cockpit.cut);
  }

  // --- burnished aluminium: cowl, side panels, gun decking.
  const metal = new Sheet(S(1024), S(512));
  const mAll = metal.region(0, 0, 1, 1, { u0: 0, u1: 2, v0: -1, v1: 1 });
  mAll.base({ c: '#c0c2c0', r: 0.42, m: 0.72 });
  mAll.swirls(0.085);
  mAll.grain(0.12);
  for (const u of [0.5, 1.33]) { mAll.seam((c) => { c.moveTo(u, -1); c.lineTo(u, 1); }); mAll.screws(u + 0.03, -1, u + 0.03, 1, 0.08); }
  for (const v of [-0.42, 0.42]) { mAll.seam((c) => { c.moveTo(0.5, v); c.lineTo(2, v); }); mAll.screws(0.5, v - 0.03, 2, v - 0.03, 0.08); }
  if (worn) {
    mAll.mottle([[0.4, 0.3], [0.12, 0.2]]);
    for (let i = 0; i < 30; i++) mAll.stain(0.45 + rnd() * 0.4, -1 + rnd() * 0.9, 0.5 + rnd() * 0.8, 0, 0.02 + rnd() * 0.05, '52,34,14', 0.3 + rnd() * 0.3);
  }

  // --- tail surfaces: rudder on the left, tailplane on the right.
  const tail = new Sheet(S(1024), S(512));
  const rud = tail.region(0, 0, 0.5, 1, { u0: LEN - 0.42, u1: LEN + 0.78, v0: -0.1, v1: 1.1 });
  const elev = tail.region(0.5, 0, 0.5, 1, { u0: 0, u1: 1.6, v0: -(ELEV_Z + 0.8), v1: -(ELEV_Z - 0.8) });
  linen(rud);
  linen(elev);
  for (const y of [0.12, 0.35, 0.58, 0.8]) rud.rect(LEN - 0.4, y - 0.012, LEN + 0.75, y + 0.012, { c: TAPE, a: 0.5, h: 0.6 });
  rud.rect(LEN - 0.014, -0.1, LEN + 0.014, 1.1, { c: '#8a7446', a: 0.35, h: 0.62 });
  rud.ironCross(LEN + 0.17, 0.52, 0.34);
  elev.ribTapes([0.35, 0.65, 0.95, 1.25], -(ELEV_Z + 0.8), -(ELEV_Z - 0.8), TAPE, 0.026);
  elev.rect(0, -ELEV_Z - 0.018, 1.6, -ELEV_Z + 0.018, { c: '#8a7446', a: 0.4, h: 0.64 });

  return {
    set: {
      wing: wing.material({ relief: worn ? 2.4 : 1.4 }),
      skin: skin.material({ relief: worn ? 2.2 : 1.4, cutout: true }),
      metal: metal.material({ relief: 1.2, env: 0.75 }),
      tail: tail.material({ relief: worn ? 2.2 : 1.4 }),
    },
    uv: { wTop, wBot, port, star, mAll, rud, elev },
  };
}

// The layout half of a paint job is pure arithmetic, so keep it with the cached materials.
const layouts = new WeakMap<THREE.Material, ReturnType<typeof paint>['uv']>();

export function makeEindecker(tier: Tier): PlaneModel {
  const M = paintedSet(`eindecker-${tier}`, (k) => {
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
  const steel = mats.steel(), tubeM = mats.tube(), gunM = mats.gun(), leather = mats.leather();

  // ---- fuselage: metal forward, fabric aft of the engine bay
  a.add(shell(body, 0.44, 1.36, 12, 18, (z, s) => R.mAll.uv(z, s), M.metal));
  a.add(shell(body, 1.36, LEN, 40, 18, (z, s, side) => (side < 0 ? R.port : R.star).uv(z, s), M.skin));
  a.add(part(new THREE.CircleGeometry(0.485, 32), mats.inside(), 0, 0, 0.46, 0, Math.PI));

  // ---- horseshoe cowl: open at the bottom, rolled lip at the front
  const open = 0.95; // half-angle of the gap under the engine
  const lip: [number, number][] = [[0.43, 0.05], [0.445, 0.012], [0.475, 0], [0.508, 0.018], [0.527, 0.07], [0.535, 0.2], [0.528, 0.38], [0.508, 0.5]];
  const cowl = new THREE.LatheGeometry(lip.map(([r, z]) => new THREE.Vector2(r, z)), 56, open, Math.PI * 2 - open * 2);
  cowl.rotateX(Math.PI / 2);
  // Lathe about +y became about +z with the gap centred on -y; re-lay the UVs in metres.
  const cp = cowl.getAttribute('position'), cu = cowl.getAttribute('uv');
  let lowest = 0;
  for (let i = 0; i < cp.count; i++) lowest = Math.min(lowest, cp.getY(i));
  if (lowest < -0.45) cowl.rotateZ(Math.PI);
  for (let i = 0; i < cp.count; i++) {
    const [u, v] = R.mAll.uv(cp.getZ(i), Math.atan2(cp.getX(i), cp.getY(i)) * 0.31);
    cu.setXY(i, u, v);
  }
  cowl.computeVertexNormals();
  const cowlMat = M.metal.clone() as THREE.MeshStandardMaterial;
  cowlMat.side = THREE.DoubleSide;
  a.add(stat(new THREE.Mesh(cowl, cowlMat)));

  // ---- engine and propeller turn together
  const prop = new THREE.Group();
  prop.position.set(0, 0, 0.2);
  prop.add(rotary(0.45));
  const blades = woodProp(1.26, (t) => (0.09 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.06)) ** 1.1) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.86) / 0.14) ** 2)));
  blades.position.z = -0.36;
  prop.add(blades);
  prop.add(part(rod(0.05, 0.3, 12), steel, 0, 0, -0.2, Math.PI / 2));
  a.add(prop);
  const disc = propDisc(1.27);
  disc.position.set(0, 0, -0.16);
  a.add(disc);

  // ---- wings, warped rather than fitted with ailerons
  const wings: Wing[] = ([-1, 1] as const).map((side) => {
    const w = fabricWing({
      side, zLE, zTE, y: (x) => WING_Y + x * 0.012, ribs: RIBS, tip: TIP, thick: 0.062, camber: 0.052,
      uv: (x, z, up) => (up ? R.wTop : R.wBot).uv(x, -z), upper: M.wing, lower: M.wing, warp: E3.WARP,
    });
    for (const m of w.warp) m.userData.side = side;
    a.add(w.group);
    return w;
  });

  // ---- cockpit: a real opening with a tub, seat, panel, stick, and padded rim
  const zc = COCKPIT_Z;
  const tub = new THREE.CylinderGeometry(0.36, 0.33, 0.75, 24, 1, true);
  tub.scale(1, 1, 1.32);
  a.add(part(tub, mats.inside(), 0, 0.02, zc));
  a.add(part(new THREE.CircleGeometry(0.36, 20), mats.inside(), 0, -0.33, zc, -Math.PI / 2));
  a.add(part(box(0.46, 0.5, 0.05), leather, 0, 0.0, zc + 0.34, -0.16));
  a.add(part(box(0.6, 0.2, 0.025), mats.ash(), 0, 0.2, zc - 0.42));
  for (const x of [-0.17, 0, 0.17]) {
    a.add(part(rod(0.045, 0.02, 16), mats.brass(), x, 0.21, zc - 0.4, Math.PI / 2));
    a.add(part(rod(0.037, 0.022, 16), mats.scarf(), x, 0.21, zc - 0.399, Math.PI / 2));
  }
  a.add(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cockpit.rim, true), 80, 0.032, 8, true), leather));
  const man = pilot();
  man.position.set(0, 0.63, zc + 0.12);
  a.add(man);
  const screen = part(new THREE.PlaneGeometry(0.4, 0.2), mats.glass(), 0, 0.58, zc - 0.5, -0.5);
  screen.castShadow = false;
  a.add(screen);
  a.add(tube(V(-0.2, 0.49, zc - 0.45), V(-0.2, 0.67, zc - 0.55), 0.008, steel), tube(V(0.2, 0.49, zc - 0.45), V(0.2, 0.67, zc - 0.55), 0.008, steel));

  // ---- single synchronised LMG 08, offset to starboard, belt feeding across
  const gx = 0.09, gy = 0.6;
  const slots = part(rod(0.05, 0.62, 16), gunM, gx, gy, 0.98, Math.PI / 2);
  a.add(slots);
  for (let i = 0; i < 9; i++) a.add(part(new THREE.TorusGeometry(0.049, 0.004, 6, 16), steel, gx, gy, 0.7 + i * 0.07));
  a.add(part(rod(0.017, 0.16, 10), gunM, gx, gy, 0.61, Math.PI / 2));
  a.add(part(rod(0.03, 0.05, 12), steel, gx, gy, 0.56, Math.PI / 2));
  a.add(part(box(0.085, 0.15, 0.52), gunM, gx, gy - 0.015, 1.54));
  a.add(part(box(0.24, 0.05, 0.13), mats.brass(), gx - 0.14, gy - 0.005, 1.42));
  a.add(part(box(0.02, 0.05, 0.02), steel, gx, gy + 0.08, 1.7));
  for (const z of [1.0, 1.68]) a.add(tube(V(gx, gy - 0.04, z), V(gx, 0.42, z), 0.014, steel));
  const flash = muzzleFlash(0.42);
  flash.position.set(gx, gy, 0.42);
  a.add(flash);
  a.add(part(rod(0.085, 0.42, 20), mats.brass(), -0.17, 0.53, 1.5, Math.PI / 2)); // gravity tank on the decking

  // ---- pylon above, bracing frame below: the wires hold the wing on and warp it
  const apex = V(0, 1.12, 1.5);
  for (const s of [-1, 1]) {
    a.add(tube(V(s * 0.3, deckY(body(1.2), 0.3) - 0.02, 1.2), apex, 0.015, tubeM));
    a.add(tube(V(s * 0.3, deckY(body(1.82), 0.3) - 0.02, 1.82), apex, 0.015, tubeM));
  }
  a.add(part(rod(0.035, 0.09, 12), steel, 0, apex.y, apex.z, Math.PI / 2));
  const keel = V(0, -1.0, 1.75);
  for (const s of [-1, 1]) {
    a.add(tube(V(s * 0.38, -0.48, 1.4), keel, 0.015, tubeM));
    a.add(tube(V(s * 0.38, -0.48, 2.15), keel, 0.015, tubeM));
  }
  const rig: [THREE.Vector3, THREE.Vector3][] = [];
  for (const w of wings) {
    for (const x of [1.67, 2.99, 4.1]) {
      rig.push([apex, w.at(x, 0.13, true)], [apex, w.at(x, 0.66, true)]);
      rig.push([V(0, -1.0, 1.2), w.at(x, 0.13, false)], [keel, w.at(x, 0.66, false)]);
    }
  }

  // ---- undercarriage
  const axleY = -1.2, axleZ = 1.12, track = 0.86;
  for (const s of [-1, 1]) {
    const foot = V(s * (track - 0.1), axleY, axleZ);
    a.add(tube(V(s * 0.4, -0.45, 0.72), foot, 0.019, tubeM, 1.5));
    a.add(tube(V(s * 0.4, -0.47, 1.85), foot, 0.019, tubeM, 1.5));
    a.add(tube(V(0, -1.0, 1.2), foot, 0.014, tubeM));
    a.add(tube(V(s * 0.4, -0.45, 0.72), V(0, -1.0, 1.2), 0.013, tubeM));
    const w = wheel(0.36, mats.linen());
    w.position.set(s * track, axleY, axleZ);
    a.add(w);
    a.add(part(rod(0.03, 0.16, 10), leather, s * (track - 0.1), axleY, axleZ, Math.PI / 2)); // bungee binding
  }
  a.add(part(rod(0.02, track * 2 + 0.2, 10), steel, 0, axleY, axleZ, 0, 0, Math.PI / 2));
  a.add(tube(V(0, -1.0, 1.2), keel, 0.015, tubeM));

  // ---- all-moving tail
  const hingeE = V(0, 0.16, ELEV_Z);
  const elevators = ([-1, 1] as const).map((side) => {
    const p = tailPlate(side > 0 ? ELEV : mirrorX(ELEV), 'h', 0.045, hingeE, (x, z) => R.elev.uv(Math.abs(x), -z), M.tail);
    const h = hinged(p, hingeE);
    a.add(h);
    return h;
  });
  a.add(part(rod(0.018, 0.4, 8), steel, 0, 0.16, ELEV_Z, 0, 0, Math.PI / 2));
  const hingeR = V(0, 0.13, LEN + 0.02);
  const rudder = hinged(tailPlate(RUDDER, 'v', 0.045, hingeR, (z, y) => R.rud.uv(z, y), M.tail), hingeR);
  a.add(rudder);
  rig.push(
    [V(0.12, 0.32, 3.1), V(0.1, 0.42, ELEV_Z - 0.02)], [V(-0.12, 0.32, 3.1), V(-0.1, 0.42, ELEV_Z - 0.02)],
    [V(0.3, 0.1, 3.1), V(0.14, 0.2, LEN + 0.02)], [V(-0.3, 0.1, 3.1), V(-0.14, 0.2, LEN + 0.02)],
  );
  a.add(part(rod(0.01, 0.3, 6), steel, 0, 0.2, LEN + 0.02, 0, 0, Math.PI / 2)); // rudder horn

  // ---- sprung tailskid
  a.add(tube(V(0, -0.03, 5.35), V(0, -0.48, 5.72), 0.02, mats.ash(), 1.4));
  for (const s of [-1, 1]) a.add(tube(V(s * 0.1, -0.07, 5.0), V(0, -0.38, 5.64), 0.011, tubeM));

  a.add(rigging(rig, 0.48));
  mergeStatics(prop);
  mergeStatics(a);
  return {
    group, prop, propDiscs: [disc], elevators, rudders: [rudder], muzzles: [flash], warp: wings.flatMap((w) => w.warp),
  };
}
