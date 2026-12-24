import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight, stripeArt, stripes, type Stripe } from './parts';

/**
 * Piper J-3 Cub (1938): 10.7 m span, 6.8 m long. Fabric over steel tube, two
 * seats one behind the other, the engine's cylinders out in the breeze, and
 * the yellow paint and black lightning bolt everybody knows.
 */
const POST = 6.3, COWL = 0.95;
const YELLOW = '#f0b01e', INK = '#1d1d1f';
const yellow = 0xf0b01e, shade = 0xe2a318, black = 0x1d1d1f;
const body = sections([
  { z: 0, w: 0.2, top: 0.18, mid: 0, bot: -0.22, kt: 2, kb: 2 },
  { z: 0.1, w: 0.29, top: 0.25, mid: 0, bot: -0.34, kt: 2.3, kb: 2.3 },
  { z: COWL, w: 0.34, top: 0.31, mid: 0, bot: -0.46, kt: 2.8, kb: 3 },
  { z: 1.15, w: 0.35, top: 0.28, mid: 0, bot: -0.48, kt: 3.4, kb: 3.4 },
  { z: 3.2, w: 0.35, top: 0.28, mid: 0, bot: -0.48, kt: 3.4, kb: 3.4 },
  { z: 3.5, w: 0.33, top: 0.64, mid: 0, bot: -0.45, kt: 2.6, kb: 3.2 },
  { z: 4.6, w: 0.24, top: 0.46, mid: 0.03, bot: -0.29, kt: 2.5, kb: 3 },
  { z: 5.6, w: 0.12, top: 0.3, mid: 0.06, bot: -0.13, kt: 2.3, kb: 2.6 },
  { z: POST, w: 0.035, top: 0.2, mid: 0.08, bot: -0.03, kt: 2, kb: 2 },
]);
/** The bolt runs back from the cowl, jogs up at the cabin and tapers to the tail. */
const BOLT: Stripe[] = [
  { z0: 0.12, z1: 3.3, hi: () => -0.03, lo: (z) => -0.12 - 0.012 * z, color: black },
  { z0: 3.05, z1: 6.1, hi: (z) => 0.1 - (z - 3.05) * 0.02, lo: (z) => -0.03 + (z - 3.05) * 0.018, color: black },
];
const HULL: [number, number][] = [[0, yellow], [0.1, yellow], [COWL, shade], [1.15, yellow], [3.2, shade], [3.5, yellow], [4.6, shade], [5.6, yellow]];

export const CUB: Airframe = {
  key: 'cub', insignia: 'star43', scale: 0.95, offset: V(0, 0.92, -2.75), body, post: POST, metal: [0, COWL], girth: 1.1, civil: true,
  wings: [{
    ...straight(1.6, 4.85, 5.37), y: 0.73, le: 1.5, rise: 0.017, thick: 0.13, camber: 0.03, spars: [0.2, 0.66], ribs: ribsAt(0, 4.85, 0.4),
    aileron: { x0: 2.7, x1: 4.8, chord: 0.36 }, split: true, sheet: 2048,
  }],
  cockpit: { z: 1.95, half: 0.36, width: 0.29, depth: 0.62 }, crew: [{ z: 2.78, half: 0.34, width: 0.29, depth: 0.62 }],
  canopy: {
    frame: yellow, clear: true, frames: [1.5, 2.36, 3.1],
    keys: [
      { z: 1.05, w: 0.32, top: 0.32, mid: 0.25, bot: 0.2, kt: 3.4, kb: 2 }, { z: 1.5, w: 0.345, top: 0.72, mid: 0.25, bot: 0.2, kt: 4, kb: 2 },
      { z: 3.1, w: 0.345, top: 0.74, mid: 0.25, bot: 0.2, kt: 4, kb: 2 }, { z: 3.52, w: 0.325, top: 0.64, mid: 0.25, bot: 0.2, kt: 3, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 6.08, y: 0.13, rudderY: 0.1,
    stab: [[0.04, 5.3, 1], [0.7, 5.36], [1.3, 5.62], [1.46, 5.95], [1.46, 6.06, 1], [0.04, 6.06, 1]],
    elev: [[0.1, 6.1, 1], [1.46, 6.1, 1], [1.4, 6.42], [1.0, 6.66], [0.15, 6.6, 1]],
    fin: [[5.3, 0.3, 1], [5.7, 0.5], [5.95, 0.95], [6.15, 1.14], [6.288, 1.17, 1], [6.288, 0.05, 1]],
    rudder: [[6.312, -0.04, 1], [6.312, 1.18, 1], [6.55, 1.14], [6.84, 0.8], [6.88, 0.32], [6.7, 0]],
  },
  muzzles: [V(-1.6, 0.7, 1.35), V(1.6, 0.7, 1.35)],
  prop: { radius: 0.92, z: -0.08 },
  paint: {
    seed: 1938, tape: ['#f6c448', '#f6c448'],
    top: (r, _, side) => { r.base({ c: YELLOW, r: 0.5 }); if (side > 0) r.text('NC38BM', 3.3, -0.85, 0.62, INK); },
    under: (r, _, side) => { r.base({ c: YELLOW, r: 0.5 }); if (side < 0) r.text('NC38BM', 3.6, -0.85, 0.62, INK); },
    flank: (r) => { r.base({ c: YELLOW, r: 0.5 }); stripes(r, BOLT); r.text('Cub', 1.75, 0.08, 0.17, INK); },
    metal: (r) => { r.base({ c: YELLOW, r: 0.4 }); stripes(r, BOLT); },
    vert: (r) => { r.base({ c: YELLOW, r: 0.5 }); r.text('J-3', 6.55, 0.62, 0.2, INK); },
    horiz: (r) => r.base({ c: YELLOW, r: 0.5 }),
  },
  low: { hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], BOLT), wing: [yellow, shade], under: yellow, tailplane: yellow, fin: yellow, rudder: [shade] },
  fit: (b) => {
    b.blob(0.07, 0.07, 0.1, 'alu', 0, 0, -0.14);
    b.strut(V(0, 0.28, 0.86), V(0, 0.62, 0.86), 0.007, 'steel'); // fuel gauge: a wire on a cork
    for (const s of [-1, 1] as const) {
      b.blob(0.06, 0.05, 0.04, 'inside', s * 0.15, 0.03, 0.02);
      for (const z of [0.36, 0.66]) { // cylinders either side of the cowl
        for (let i = 0; i < 4; i++) b.rod(0.1, 0.025, 'cylinder', 'x', s * (0.36 + i * 0.05), 0.02, z);
        b.rod(0.075, 0.2, 'gun', 'x', s * 0.44, 0.02, z);
      }
      b.strut(V(s * 0.42, -0.05, 0.4), V(s * 0.2, -0.46, 0.9), 0.03, 'steel');
      // Undercarriage: a V of tubes, a bungee strut, and fat low-pressure tyres.
      for (const z of [1.25, 2.05]) b.strut(V(s * 0.3, -0.44, z), V(s * 0.86, -1.03, 1.4), 0.028, yellow, 1.6);
      b.strut(V(0, -0.62, 1.4), V(s * 0.84, -1.03, 1.4), 0.024, black);
      b.wheel(s * 0.95, -1.03, 1.4, 0.23, yellow);
      b.wire(V(s * 0.75, 0.13, 5.9), V(0, 0.95, 6.15));
      b.wire(V(s * 0.75, 0.13, 5.9), V(0, -0.08, 6.1));
      b.on(s);
      for (const [z, f] of [[1.75, 0.2], [2.2, 0.66]]) b.strut(V(s * 0.33, -0.42, 1.75 + (z - 1.75) * 0.4), b.at(0, s, 2.85, f, false), 0.028, yellow, 2.2);
      b.on(0);
    }
    b.strut(V(0, -0.02, 6.1), V(0, -0.3, 6.42), 0.02, 'steel');
    b.wheel(0, -0.32, 6.45, 0.08, black);
  },
};
