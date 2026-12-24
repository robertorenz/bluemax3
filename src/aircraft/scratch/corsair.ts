import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Vought F4U-1D Corsair (1942): 12.5 m span, 10.2 m long. The bent wing kept
 * the legs short under a four-metre propeller; the cockpit sits far back
 * behind a long nose, all in glossy sea blue.
 */
const POST = 9.05, KNEE = 2.1;
const SEA = '#36507a', DEEP = '#2f4669', WHITE = '#e6e3d9';
const sea = 0x35558a, deep = 0x2e4a78;
const body = sections([
  { z: 1.05, w: 0.68, top: 0.68, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 2.0, w: 0.68, top: 0.68, mid: 0, bot: -0.74, kt: 2, kb: 2 },
  { z: 3.6, w: 0.62, top: 0.68, mid: 0, bot: -0.76, kt: 2, kb: 2.1 },
  { z: 4.8, w: 0.55, top: 0.7, mid: 0, bot: -0.7, kt: 2, kb: 2.1 },
  { z: 6.0, w: 0.43, top: 0.68, mid: 0.03, bot: -0.54, kt: 1.9, kb: 2 },
  { z: 7.6, w: 0.24, top: 0.46, mid: 0.08, bot: -0.28, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.28, mid: 0.13, bot: -0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.8, tipChord: 1.55, tip: 6.25, last: 5.6, sweep: 0.04, round: 0.42 });
const RISE = 0.15;
/** Falls steeply to the knee, then climbs at the outer panel's dihedral; the crease is rounded over about 40 cm. */
const bend = (x: number): number => -0.46 * (KNEE + x - Math.sqrt((x - KNEE) ** 2 + 0.05)) / 2;
const wingY = (x: number): number => -0.2 + x * RISE + bend(x);

export const CORSAIR: Airframe = {
  key: 'corsair', insignia: 'star43', scale: 0.96, offset: V(0, 1.18, -3.75), body, post: POST, metal: [1.05, 1.5], girth: 1.35, flex: true,
  wings: [{
    ...W, y: -0.2, le: 2.3, rise: RISE, bend, thick: 0.14, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 5.6, 0.35), taut: true, split: true, cuts: [0.9, 1.7, KNEE, 2.5],
    aileron: { x0: 3.5, x1: 5.6, chord: 0.42 }, top: { x: 4.55, f: 0.47, r: 0.48 }, under: { x: 4.55, f: 0.47, r: 0.48 }, sheet: 2048,
  }],
  cockpit: { z: 4.7, half: 0.45, width: 0.3, depth: 0.85 },
  canopy: {
    frame: sea, blown: true, frames: [4.2, 4.42, 5.15],
    keys: [
      { z: 3.85, w: 0.2, top: 0.72, mid: 0.56, bot: 0.52, kt: 2.8, kb: 2 }, { z: 4.2, w: 0.32, top: 1.06, mid: 0.54, bot: 0.5, kt: 2.6, kb: 2 },
      { z: 4.7, w: 0.36, top: 1.2, mid: 0.54, bot: 0.5, kt: 2.1, kb: 2 }, { z: 5.25, w: 0.33, top: 1.1, mid: 0.54, bot: 0.5, kt: 2, kb: 2 },
      { z: 6.0, w: 0.12, top: 0.7, mid: 0.56, bot: 0.5, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.75, y: 0.2, rudderY: 0.16, post: 8.45,
    stab: [[0.03, 7.65, 1], [1.2, 7.8], [2.1, 8.05], [2.42, 8.35], [2.48, 8.738, 1], [0.03, 8.738, 1]],
    elev: [[0.05, 8.762, 1], [2.48, 8.762, 1], [2.32, 9.05], [1.6, 9.22], [0.7, 9.28], [0.14, 9.1, 1]],
    fin: [[6.7, 0.5, 1], [7.2, 0.8], [7.7, 1.4], [8.1, 1.72], [8.438, 1.8, 1], [8.438, 0.12, 1]],
    rudder: [[8.462, 0.24, 1], [8.462, 1.8, 1], [8.75, 1.72], [9.05, 1.35], [9.18, 0.8], [9.1, 0.36], [8.9, 0.24, 1]],
  },
  retract: { x: KNEE, y: -1.42, z: 2.65, r: 0.38, top: -0.75, door: deep, leg: 0.055, third: { y: -0.52, z: 7.9, r: 0.17, top: -0.05 } },
  muzzles: [2.75, 3.1].flatMap((x) => [V(-x, wingY(x), 2.15), V(x, wingY(x), 2.15)]),
  prop: { radius: 1.98, z: 0, blades: 3, tip: 0xc9a227 },
  side: { z: 6.75, y: 0.06, r: 0.27 },
  paint: {
    seed: 1943, tape: [SEA, SEA],
    top: (r) => {
      r.base({ c: SEA, r: 0.35 });
      r.line((c) => { c.moveTo(3.35, -3.5); c.lineTo(3.35, 1); }, 0.02, { c: '#16233b', h: 0.36 }); // wing-fold joint
      r.rect(3.02, -0.14, 3.18, 1, { c: '#caa53a' });
    },
    under: (r) => r.base({ c: SEA, r: 0.4 }),
    flank: (r) => {
      r.base({ c: SEA, r: 0.35 });
      panels(r, [2.05, 2.9, 4.0, 5.6, 6.2, 7.5, 8.2], [-0.25, 0.25]);
      r.text('29', 5.32, -0.16, 0.42, WHITE);
      r.stain(1.7, -0.5, 2.4, 0, 0.18, '16,16,18', 0.5);
    },
    metal: (r) => { r.base({ c: SEA, r: 0.35 }); panels(r, [1.2], []); },
    vert: (r) => { r.base({ c: SEA, r: 0.35 }); r.text('29', 7.78, 0.86, 0.36, WHITE); r.text('NAVY', 7.35, 0.5, 0.13, WHITE); },
    horiz: (r) => r.base({ c: DEEP, r: 0.38 }),
  },
  low: {
    hull: [[1.05, sea], [2.0, deep], [3.6, sea], [4.9, deep], [6.05, sea], [7.6, deep]],
    wing: [sea, deep], under: deep, tailplane: sea, fin: sea, rudder: [deep],
  },
  fit: (b) => {
    b.radial(0.6, 18, 0.62);
    b.turned([[0.5, 0.42], [0.53, 0.32], [0.59, 0.28], [0.66, 0.34], [0.705, 0.55], [0.71, 0.9], [0.675, 1.12]], sea);
    b.rod(0.63, 0.01, 'inside', 'z', 0, 0, 0.98);
    b.rod(0.17, 0.5, 'steel', 'z', 0, 0, 0.28);
    b.turned([[0.02, -0.34], [0.09, -0.3], [0.14, -0.16], [0.15, 0.12]], 'steel', 0, b.props[0]);
    b.strut(V(0.0, 0.62, 3.55), V(0.0, 1.45, 3.6), 0.018, deep, 1.8);
    b.wire(V(0, 1.43, 3.6), V(0, 1.78, 8.4));
    b.strut(V(0, -0.2, 8.5), V(0, -0.38, 9.2), 0.028, 'gun'); // arrester hook
    for (const s of [-1, 1] as const) {
      for (const y of [-0.56, -0.44]) b.rod(0.05, 0.34, 0x4a3c32, 'z', s * 0.66, y, 1.35);
      b.flame(s * 0.69, -0.5, 1.52, 0.4, 0.05);
      b.on(s);
      // Oil-cooler mouth in the root, then the guns outboard of the knee.
      b.strut(V(s * 0.8, wingY(0.8) + 0.02, 2.33), V(s * 1.4, wingY(1.4) + 0.02, 2.36), 0.1, 'inside');
      for (const x of [2.6, 2.85, 3.1]) b.rod(0.026, 0.4, 'gun', 'z', s * x, wingY(x), 2.4);
      const p = b.at(0, s, 4.9, 0.4, false); // rockets on zero-length stubs
      for (const dx of [-0.75, -0.3]) {
        const q = b.at(0, s, 4.9 + dx, 0.4, false);
        b.rod(0.045, 1.3, 'gun', 'z', q.x, q.y - 0.14, p.z);
        b.blob(0.07, 0.07, 0.24, deep, q.x, q.y - 0.14, p.z - 0.7);
        b.box(0.03, 0.14, 0.1, 'gun', q.x, q.y - 0.06, p.z);
      }
      b.on(0);
    }
  },
};
