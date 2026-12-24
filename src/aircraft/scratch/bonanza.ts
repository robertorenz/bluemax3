import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, sharp, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Beechcraft Bonanza (1947): 10.2 m span, 8 m long. The fast one: retracting
 * wheels, tapered wings, and two tail surfaces in a V doing the work of three.
 */
const POST = 7.5, COWL = 1.05;
const CREAM = '#f1ead6', paint = 0xf1ead6, shade = 0xe0d8c1, green = 0x1f5a45, gold = 0xc99a3b, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.24, top: 0.22, mid: 0, bot: -0.26, kt: 2, kb: 2 },
  { z: 0.1, w: 0.4, top: 0.3, mid: 0, bot: -0.44, kt: 2.3, kb: 2.3 },
  { z: COWL, w: 0.52, top: 0.38, mid: 0, bot: -0.57, kt: 2.8, kb: 2.8 },
  { z: 1.65, w: 0.56, top: 0.46, mid: 0, bot: -0.6, kt: 2.8, kb: 3 },
  { z: 2.4, w: 0.57, top: 0.98, mid: 0.03, bot: -0.6, kt: 2.6, kb: 3 },
  { z: 3.3, w: 0.56, top: 1.06, mid: 0.05, bot: -0.57, kt: 2.6, kb: 3 },
  { z: 4.3, w: 0.47, top: 0.94, mid: 0.08, bot: -0.45, kt: 2.5, kb: 2.8 },
  { z: 5.4, w: 0.31, top: 0.68, mid: 0.12, bot: -0.22, kt: 2.4, kb: 2.6 },
  { z: 6.6, w: 0.17, top: 0.5, mid: 0.2, bot: -0.01, kt: 2.2, kb: 2.3 },
  { z: POST, w: 0.05, top: 0.42, mid: 0.29, bot: 0.16, kt: 2, kb: 2 },
]);
const W = cranked([[0.3, 1.92], [0.95, 2.25], [5.1, 2.66]], [[0.3, 4.15], [0.95, 4.08], [5.1, 3.68]], 0.45);
const LINES: Stripe[] = [
  { z0: 0.2, z1: 7.3, hi: (z) => 0.13 + Math.max(0, z - 4) * 0.012, lo: (z) => 0.0 + Math.max(0, z - 4) * 0.02, color: green },
  { z0: 0.3, z1: 7.0, hi: (z) => -0.04 + Math.max(0, z - 4) * 0.022, lo: (z) => -0.08 + Math.max(0, z - 4) * 0.024, color: gold },
];
const HULL: [number, number][] = [[0, paint], [0.1, paint], [COWL, shade], [1.65, paint], [2.4, paint], [3.3, shade], [4.3, paint], [5.4, shade], [6.6, paint]];

export const BONANZA: Airframe = {
  key: 'bonanza', insignia: 'star43', scale: 0.98, offset: V(0, 1.06, -3.35), body, post: POST, metal: [0, COWL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: -0.42, rise: 0.105, thick: 0.15, camber: 0.014, spars: [0.28, 0.7], taut: true,
    aileron: { x0: 2.9, x1: 4.75, chord: 0.3 }, sheet: 2048,
  }],
  cockpit: { z: 2.6, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 7.3, y: 0.4, rudderY: 0.36, post: 7.24, twin: 0.09, cant: 1.0,
    fin: sharp([5.95, 0.36], [6.6, 2.1], [7.228, 2.1], [7.228, 0.36]),
    rudder: sharp([7.252, 0.42], [7.252, 2.1], [7.54, 2.1], [7.78, 0.42]),
  },
  retract: { x: 1.45, y: -1.16, z: 3.15, r: 0.22, top: -0.5, door: paint, third: { y: -1.18, z: 0.9, r: 0.18, top: -0.45 } },
  muzzles: [V(-1.9, -0.18, 2.15), V(1.9, -0.18, 2.15)],
  prop: { radius: 0.98, z: -0.1, blades: 3, tip: 0xc99a3b },
  paint: {
    seed: 35, tape: [CREAM, CREAM],
    top: (r) => { r.base({ c: CREAM, r: 0.33 }); r.rect(4.5, -4, 5.3, 2, { c: '#1f5a45', r: 0.35 }); r.rect(4.34, -4, 4.42, 2, { c: '#c99a3b', r: 0.35 }); r.rect(0.62, -2, 0.9, -0.5, { c: '#2b2d2f', r: 0.8 }); },
    under: (r) => r.base({ c: CREAM, r: 0.4 }),
    flank: (r) => { r.base({ c: CREAM, r: 0.33 }); panels(r, [1.66, 4.6, 5.9], []); stripes(r, LINES); r.text('N35BM', 5.1, 0.29, 0.19, '#1f5a45'); },
    metal: (r) => { r.base({ c: CREAM, r: 0.33 }); panels(r, [COWL - 0.02], [-0.3]); stripes(r, LINES); },
    vert: (r) => { r.base({ c: CREAM, r: 0.35 }); r.rect(5, 1.62, 9, 3, { c: '#1f5a45', r: 0.35 }); r.rect(5, 1.5, 9, 1.57, { c: '#c99a3b', r: 0.35 }); },
    horiz: (r) => r.base({ c: CREAM, r: 0.35 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade, paint, shade, paint, shade, green], under: shade, tailplane: paint, fin: paint, rudder: [green],
  },
  fit: (b) => {
    b.turned(spinner(0.23, 0.42, 0.1), paint, 0, b.props[0]);
    b.facets([
      ...pane(body, 1.75, 2.38, 0.05, 0.92), ...pane(body, 2.46, 3.05, 0.8, 1.18), ...pane(body, 3.13, 3.75, 0.8, 1.18), ...pane(body, 3.83, 4.4, 0.84, 1.12),
    ], WINDOW);
    b.box(0.3, 0.12, 0.03, 'inside', 0, -0.33, 0.08);
    b.strut(V(0, 1.02, 3.4), V(0, 1.34, 3.7), 0.008, 'steel');
    b.blob(0.05, 0.05, 0.06, 0xb0202a, 0, 1.1, 3.05);
    b.blob(0.05, 0.05, 0.14, 'alu', 0, 0.3, 7.55);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.07, 0.05, 'inside', s * 0.25, 0.04, 0.07);
      b.strut(V(s * 0.24, -0.5, 0.9), V(s * 0.24, -0.66, 1.05), 0.028, 'steel');
      b.on(s);
      const p = b.at(0, s, 5.06, 0.15, true);
      b.blob(0.05, 0.05, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.06, p.z);
      b.on(0);
    }
  },
};
