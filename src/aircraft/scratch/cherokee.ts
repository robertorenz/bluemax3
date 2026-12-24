import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, sharp, spat, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Piper PA-28 Cherokee (1961): 9.1 m span, 7.1 m long. The low-winged answer
 * to the Skyhawk: stubby untapered "Hershey bar" wings, a one-piece moving
 * tailplane, and a single door over the wing.
 */
const POST = 6.85, COWL = 0.95;
const WHITE = '#f2efe6', paint = 0xf2efe6, shade = 0xe2ded2, red = 0xb3261e, gold = 0xd9a441, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.24, top: 0.22, mid: 0, bot: -0.26, kt: 2, kb: 2 },
  { z: 0.09, w: 0.4, top: 0.3, mid: 0, bot: -0.42, kt: 2.4, kb: 2.4 },
  { z: COWL, w: 0.51, top: 0.37, mid: 0, bot: -0.55, kt: 3, kb: 3 },
  { z: 1.45, w: 0.54, top: 0.42, mid: 0, bot: -0.57, kt: 3, kb: 3.2 },
  { z: 2.1, w: 0.55, top: 0.96, mid: 0.02, bot: -0.57, kt: 2.7, kb: 3.2 },
  { z: 2.9, w: 0.54, top: 1.03, mid: 0.04, bot: -0.55, kt: 2.7, kb: 3.2 },
  { z: 3.7, w: 0.47, top: 0.92, mid: 0.06, bot: -0.45, kt: 2.6, kb: 3 },
  { z: 4.6, w: 0.32, top: 0.64, mid: 0.09, bot: -0.26, kt: 2.5, kb: 2.8 },
  { z: 5.8, w: 0.17, top: 0.44, mid: 0.14, bot: -0.05, kt: 2.3, kb: 2.5 },
  { z: POST, w: 0.045, top: 0.34, mid: 0.2, bot: 0.07, kt: 2, kb: 2 },
]);
const W = cranked([[0.3, 1.98], [0.92, 2.25], [4.57, 2.25]], [[0.3, 3.85], [4.57, 3.85]], 0.42);
const LINES: Stripe[] = [
  { z0: 0.3, z1: 6.7, hi: (z) => 0.1 - Math.max(0, z - 3) * 0.012, lo: (z) => -0.1 + Math.max(0, z - 2) * 0.026, color: red },
  { z0: 0.42, z1: 6.2, hi: (z) => -0.14 + Math.max(0, z - 2) * 0.028, lo: (z) => -0.2 + Math.max(0, z - 2) * 0.032, color: gold },
];
const HULL: [number, number][] = [[0, paint], [0.09, paint], [COWL, shade], [1.45, paint], [2.1, paint], [2.9, shade], [3.7, paint], [4.6, shade], [5.8, paint]];

export const CHEROKEE: Airframe = {
  key: 'cherokee', insignia: 'star43', scale: 1.04, offset: V(0, 1.08, -3.1), body, post: POST, metal: [0, COWL], girth: 1.5, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: -0.4, rise: 0.12, thick: 0.15, camber: 0.014, spars: [0.4, 0.75], taut: true,
    aileron: { x0: 2.7, x1: 4.35, chord: 0.32 }, sheet: 2048,
  }],
  cockpit: { z: 2.4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 6.62, y: 0.24, rudderY: 0.12,
    elev: sharp([0.06, 6.34], [1.55, 6.34], [1.55, 7.08], [0.06, 7.08]),
    fin: sharp([5.15, 0.46], [5.85, 0.6], [6.42, 1.52], [6.838, 1.52], [6.838, 0.1]),
    rudder: sharp([6.862, 0.06], [6.862, 1.52], [7.08, 1.52], [7.3, 0.36], [7.24, 0.08]),
  },
  muzzles: [V(-1.9, -0.15, 2.1), V(1.9, -0.15, 2.1)],
  prop: { radius: 0.94, z: -0.1, blades: 2, tip: 0xb3261e },
  paint: {
    seed: 140, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(3.95, -3, 4.7, 1, { c: '#b3261e', r: 0.35 }); r.rect(3.78, -3, 3.87, 1, { c: '#d9a441', r: 0.35 }); r.rect(0.62, -1.6, 0.92, -0.35, { c: '#2b2d2f', r: 0.8 }); },
    under: (r) => { r.base({ c: WHITE, r: 0.4 }); r.rect(3.95, -3, 4.7, 1, { c: '#b3261e', r: 0.35 }); },
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); panels(r, [1.46, 4.1], []); stripes(r, LINES); r.text('N28BM', 4.75, 0.2, 0.19, '#b3261e'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); panels(r, [COWL - 0.02], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(5, 1.12, 9, 2, { c: '#b3261e', r: 0.35 }); r.rect(5, 1.02, 9, 1.08, { c: '#d9a441', r: 0.35 }); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(1.25, -9, 2, 0, { c: '#b3261e', r: 0.35 }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade, paint, shade, paint, shade, red], under: shade, tailplane: paint, fin: paint, rudder: [red],
  },
  fit: (b) => {
    b.turned(spinner(0.22, 0.38, 0.1), paint, 0, b.props[0]);
    b.facets([...pane(body, 1.55, 2.08, 0.05, 0.92), ...pane(body, 2.16, 2.78, 0.82, 1.18), ...pane(body, 2.88, 3.55, 0.82, 1.16)], WINDOW);
    b.box(0.3, 0.1, 0.03, 'inside', 0, -0.33, 0.07);
    b.strut(V(0, -0.45, 0.62), V(0, -1.05, 0.55), 0.035, 'alu');
    b.wheel(0, -1.1, 0.55, 0.18, paint);
    spat(b, 0, -1.1, 0.55, 0.2, paint);
    b.strut(V(0.2, -0.5, 0.85), V(0.2, -0.68, 0.98), 0.028, 'steel');
    b.strut(V(0, 1.0, 3.0), V(0, 1.32, 3.3), 0.008, 'steel');
    b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.56, 6.65);
    for (const s of [-1, 1] as const) {
      b.blob(0.1, 0.06, 0.05, 'inside', s * 0.26, 0.05, 0.06);
      b.on(s);
      const top = b.at(0, s, 1.55, 0.4, false);
      b.strut(V(top.x, top.y + 0.05, 2.95), V(top.x, -1.05, 3.0), 0.045, 'alu');
      const p = b.at(0, s, 4.52, 0.12, true);
      b.blob(0.05, 0.06, 0.1, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.08, p.z);
      b.on(0);
      b.wheel(s * 1.55, -1.1, 3.0, 0.2, paint);
      spat(b, s * 1.55, -1.1, 3.0, 0.22, paint);
    }
  },
};
