import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, stripeArt, stripes, type Stripe } from './parts';

/**
 * De Havilland Canada DHC-2 Beaver (1947): 14.6 m span, 9.2 m long. The bush
 * plane: a Wasp Junior, a slab-sided cabin, a wing like a plank, and a pair of
 * floats with wheels tucked inside them.
 */
const POST = 8.6, COWL = 1.2, FLOAT = 1.45, KEEL = -2.56;
const RED = '#b8321f', red = 0xb8321f, deep = 0xa32b1a, cream = 0xf0e9d8, shade = 0xdcd4c0, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.52, top: 0.52, mid: 0, bot: -0.54, kt: 2, kb: 2 },
  { z: 0.16, w: 0.62, top: 0.62, mid: 0, bot: -0.64, kt: 2, kb: 2 },
  { z: COWL, w: 0.63, top: 0.62, mid: 0, bot: -0.68, kt: 2.1, kb: 2.2 },
  { z: 1.6, w: 0.61, top: 0.6, mid: 0, bot: -0.74, kt: 2.8, kb: 3 },
  { z: 2.2, w: 0.63, top: 1.14, mid: 0.02, bot: -0.8, kt: 3.4, kb: 3.6 },
  { z: 4.4, w: 0.63, top: 1.18, mid: 0.02, bot: -0.8, kt: 3.4, kb: 3.6 },
  { z: 5.4, w: 0.5, top: 0.94, mid: 0.08, bot: -0.58, kt: 3, kb: 3.2 },
  { z: 7.0, w: 0.28, top: 0.62, mid: 0.16, bot: -0.24, kt: 2.6, kb: 2.8 },
  { z: POST, w: 0.06, top: 0.42, mid: 0.22, bot: 0.02, kt: 2, kb: 2 },
]);
const W = cranked([[0, 2.1], [7.3, 2.1]], [[0, 4.0], [7.3, 4.0]], 0.6);
const LINES: Stripe[] = [
  { z0: COWL, z1: 8.4, hi: (z) => 0.2 - Math.max(0, z - 5) * 0.02, lo: (z) => -0.2 + Math.max(0, z - 4) * 0.052, color: cream },
];
const HULL: [number, number][] = [[0, red], [0.16, red], [COWL, deep], [1.6, red], [2.2, deep], [4.4, red], [5.4, deep], [7.0, red]];

export const BEAVER: Airframe = {
  key: 'beaver', insignia: 'star43', scale: 0.74, offset: V(0, 1.9, -2.9), body, post: POST, metal: [0, COWL], girth: 1.95, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: 1.2, rise: 0.035, thick: 0.14, camber: 0.024, spars: [0.25, 0.68], taut: true, split: true,
    aileron: { x0: 4.2, x1: 7.0, chord: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 8.32, y: 0.4, rudderY: 0.2, thick: 0.1,
    stab: [[0.05, 7.4, 1], [2.15, 7.5, 1], [2.4, 7.75], [2.4, 8.3, 1], [0.05, 8.3, 1]],
    elev: [[0.15, 8.34, 1], [2.4, 8.34, 1], [2.36, 8.7], [2.1, 8.88], [0.2, 8.92, 1]],
    fin: [[6.0, 0.7, 1], [7.3, 0.95], [7.85, 1.8], [8.15, 2.08], [8.58, 2.13, 1], [8.58, 0.08, 1]],
    rudder: [[8.62, 0.0, 1], [8.62, 2.14, 1], [8.98, 2.05], [9.24, 1.5], [9.24, 0.45], [9.02, 0.02]],
  },
  retract: { x: FLOAT, y: -2.76, z: 4.5, r: 0.28, top: -2.3, door: cream, leg: 0.05, more: [{ x: FLOAT, y: -2.82, z: 0.75, r: 0.2, top: -2.1 }] },
  muzzles: [V(-2.4, 1.2, 1.9), V(2.4, 1.2, 1.9)],
  prop: { radius: 1.28, z: -0.32, blades: 2, tip: 0xe0b32e },
  paint: {
    seed: 47, tape: [RED, RED],
    top: (r) => { r.base({ c: RED, r: 0.4 }); r.rect(5.4, -3, 5.75, 1, { c: '#f0e9d8', r: 0.4 }); r.rect(6.0, -3, 6.15, 1, { c: '#f0e9d8', r: 0.4 }); },
    under: (r, _, side) => { r.base({ c: '#f0e9d8', r: 0.45 }); if (side < 0) r.text('C-FBMX', 4.4, -0.95, 0.85, RED); },
    flank: (r) => { r.base({ c: RED, r: 0.4 }); panels(r, [1.62, 5.5], []); stripes(r, LINES); r.text('C-FBMX', 5.75, 0.09, 0.28, RED); },
    metal: (r) => { r.base({ c: RED, r: 0.4 }); panels(r, [0.18, COWL - 0.02], []); },
    vert: (r) => { r.base({ c: RED, r: 0.4 }); r.rect(5, 1.35, 10, 1.62, { c: '#f0e9d8', r: 0.4 }); },
    horiz: (r) => r.base({ c: RED, r: 0.4 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [red, deep, red, deep, red, cream, deep, red], under: cream, tailplane: red, fin: red, rudder: [deep],
  },
  fit: (b) => {
    // Nine cylinders in an open-fronted cowl.
    b.rod(0.52, 0.03, 'inside', 'z', 0, 0, -0.01);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      b.rod(0.1, 0.06, 'cylinder', 'z', 0.35 * Math.cos(a), 0.35 * Math.sin(a), -0.04);
    }
    b.blob(0.2, 0.2, 0.24, 'steel', 0, 0, -0.08);
    b.facets([
      ...pane(body, 1.7, 2.18, 0.06, 1.05), ...pane(body, 2.3, 2.95, 0.86, 1.22), ...pane(body, 3.1, 3.75, 0.86, 1.22), ...pane(body, 3.9, 4.4, 0.9, 1.18),
    ], WINDOW);
    b.strut(V(0.3, -0.62, 1.0), V(0.36, -0.9, 1.5), 0.06, 'steel');
    b.strut(V(0, 1.3, 4.2), V(0, 2.1, 8.5), 0.006, 'steel');
    const at = (z: number, w: number, top: number, bot: number) => ({ z, w, top, mid: -2.05, bot, kt: 2.6, kb: 1.7 });
    for (const s of [-1, 1] as const) {
      b.fairing([ // float: bluff bow, a step under the middle, and a long tapering heel
        at(0.0, 0.06, -1.86, -2.12), at(0.5, 0.36, -1.76, -2.36), at(1.6, 0.46, -1.74, KEEL + 0.04), at(4.2, 0.46, -1.74, KEEL),
        at(4.35, 0.45, -1.74, -2.42), at(6.6, 0.32, -1.76, -2.3), at(8.0, 0.08, -1.8, -2.1),
      ], cream, s * FLOAT);
      b.box(0.02, 0.36, 0.3, 'alu', s * FLOAT, -2.12, 8.1); // water rudder
      for (const [z, q] of [[1.7, 1.5], [4.4, 4.7]]) b.strut(V(s * 0.5, -0.72, z), V(s * FLOAT, -1.78, q), 0.05, shade, 2);
      b.strut(V(s * 0.5, -0.72, 1.7), V(s * FLOAT, -1.78, 4.7), 0.035, shade, 2);
      b.on(s);
      b.strut(V(s * 0.6, -0.62, 2.95), b.at(0, s, 3.5, 0.32, false), 0.05, red, 2);
      const p = b.at(0, s, 7.26, 0.15, true);
      b.blob(0.06, 0.06, 0.12, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.08, p.z);
      b.on(0);
    }
    for (const z of [1.5, 4.7]) b.strut(V(-FLOAT, -1.86, z), V(FLOAT, -1.86, z), 0.045, shade);
  },
};
