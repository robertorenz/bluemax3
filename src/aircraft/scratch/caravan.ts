import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Cessna 208B Grand Caravan (1984): 15.9 m span, 12.7 m long. The parcel van
 * and island bus of the air: one turboprop, a row of windows, a freight pannier
 * under the belly and wheels that never retract.
 */
const POST = 12.2, COWL = 2.2;
const WHITE = '#f1f3f2', paint = 0xf1f3f2, shade = 0xdde3e3, teal = 0x0f7f86, sun = 0xf0a030, WINDOW = 0x25323a;
const body = sections([
  { z: 0, w: 0.24, top: 0.22, mid: 0, bot: -0.28, kt: 2, kb: 2 },
  { z: 0.16, w: 0.42, top: 0.36, mid: 0, bot: -0.54, kt: 2.2, kb: 2.3 },
  { z: 1.2, w: 0.53, top: 0.46, mid: 0, bot: -0.74, kt: 2.5, kb: 2.7 },
  { z: COWL, w: 0.64, top: 0.55, mid: 0, bot: -0.86, kt: 2.7, kb: 3 },
  { z: 2.75, w: 0.74, top: 0.68, mid: 0, bot: -0.92, kt: 2.8, kb: 3.2 },
  { z: 3.6, w: 0.81, top: 1.38, mid: 0.05, bot: -0.96, kt: 3, kb: 3.4 },
  { z: 8.0, w: 0.81, top: 1.44, mid: 0.08, bot: -0.94, kt: 3, kb: 3.4 },
  { z: 9.6, w: 0.56, top: 1.28, mid: 0.24, bot: -0.48, kt: 2.8, kb: 3 },
  { z: 11.2, w: 0.29, top: 1.0, mid: 0.4, bot: 0.06, kt: 2.4, kb: 2.6 },
  { z: POST, w: 0.08, top: 0.8, mid: 0.5, bot: 0.24, kt: 2, kb: 2 },
]);
const W = cranked([[0, 3.9], [7.94, 4.25]], [[0, 5.9], [7.94, 5.45]], 0.65);
const sweep = (z: number) => Math.max(0, z - 7) * 0.05;
const LINES: Stripe[] = [
  { z0: 0.5, z1: 11.9, hi: (z) => -0.1 + sweep(z), lo: (z) => -0.44 + sweep(z) * 2.1, color: teal },
  { z0: 0.7, z1: 11.4, hi: (z) => -0.5 + sweep(z) * 2.2, lo: (z) => -0.6 + sweep(z) * 2.5, color: sun },
];
const HULL: [number, number][] = [[0, paint], [0.16, paint], [1.2, shade], [COWL, paint], [2.75, paint], [3.6, shade], [8.0, paint], [9.6, shade], [11.2, paint]];

export const CARAVAN: Airframe = {
  key: 'caravan', insignia: 'star43', scale: 0.7, offset: V(0, 1.14, -3.75), body, post: POST, metal: [0, COWL], girth: 2.2, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: 1.46, rise: 0.05, thick: 0.15, camber: 0.02, spars: [0.28, 0.7], taut: true, split: true,
    aileron: { x0: 5.3, x1: 7.6, chord: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 11.8, y: 0.78, rudderY: 0.6, post: 12.21, rake: 0.14, thick: 0.13,
    stab: sharp([0.05, 10.9], [3.1, 11.15], [3.1, 11.775], [0.05, 11.775]),
    elev: sharp([0.2, 11.825], [3.1, 11.825], [3.05, 12.12], [0.2, 12.38]),
    fin: sharp([9.4, 1.2], [10.9, 1.4], [11.85, 3.05], [12.53, 3.05], [12.17, 0.5]),
    rudder: sharp([12.21, 0.46], [12.57, 3.05], [13.02, 3.05], [12.78, 0.52]),
  },
  muzzles: [V(-2.6, 1.5, 3.7), V(2.6, 1.5, 3.7)],
  prop: { radius: 1.35, z: -0.12, blades: 3, tip: 0xf0a030 },
  paint: {
    seed: 208, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(6.9, -4, 8.1, 2, { c: '#0f7f86', r: 0.35 }); r.rect(6.6, -4, 6.75, 2, { c: '#f0a030', r: 0.35 }); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side < 0) r.text('N208BM', 4.9, -1.0, 0.8, '#0f7f86'); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.35 });
      seams(r, [2.75, 9.0, 10.8], []);
      stripes(r, LINES);
      r.text('ISLAND AIR', 6.6, 0.16, 0.36, '#0f7f86');
      r.text('N208BM', 10.05, 0.32, 0.26, '#0f7f86');
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); seams(r, [1.15], []); stripes(r, LINES); },
    vert: (r) => {
      r.base({ c: '#0f7f86', r: 0.35 });
      r.fill((c) => c.arc(12.05, 2.2, 0.36, 0, 7), { c: '#f0a030', r: 0.35 }); // the sun over the sea
      r.rect(9, 1.72, 14, 1.8, { c: WHITE, r: 0.35 });
    },
    horiz: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(2.7, -14, 4, 0, { c: '#0f7f86', r: 0.35 }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade, paint, shade, paint, shade, paint, sun, teal], under: shade, tailplane: paint, fin: teal, rudder: [teal],
  },
  fit: (b) => {
    b.turned(spinner(0.26, 0.5, 0.12), 'alu', 0, b.props[0]);
    const side = [0, 1, 2, 3, 4].map((i) => 4.55 + i * 0.86);
    b.facets([
      ...pane(body, 2.85, 3.55, 0.05, 0.95), ...pane(body, 3.68, 4.25, 0.86, 1.2), ...side.flatMap((z) => pane(body, z, z + 0.52, 0.9, 1.18)),
    ], WINDOW);
    b.box(0.46, 0.18, 0.03, 'inside', 0, -0.38, 0.12);
    b.strut(V(0.4, -0.5, 1.05), V(0.74, -0.82, 1.6), 0.13, 'steel'); // the one big exhaust
    b.fairing([ // freight pannier
      { z: 2.5, w: 0.3, top: -0.8, mid: -0.92, bot: -1.0, kt: 2, kb: 2.4 }, { z: 3.4, w: 0.66, top: -0.8, mid: -1.0, bot: -1.34, kt: 2, kb: 3.4 },
      { z: 7.4, w: 0.66, top: -0.8, mid: -1.0, bot: -1.34, kt: 2, kb: 3.4 }, { z: 9.0, w: 0.2, top: -0.5, mid: -0.62, bot: -0.8, kt: 2, kb: 2.4 },
    ], shade);
    b.strut(V(0, -0.7, 1.55), V(0, -1.72, 1.5), 0.06, 'alu');
    b.wheel(0, -1.78, 1.5, 0.28, paint);
    b.strut(V(0, 1.42, 7.3), V(0, 1.9, 7.6), 0.012, 'steel');
    b.blob(0.07, 0.08, 0.09, 0xb0202a, 0, 3.12, 12.2);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.6, -0.86, 6.3), V(s * 1.7, -1.7, 6.4), 0.075, paint, 2.6);
      b.wheel(s * 1.78, -1.76, 6.4, 0.32, paint);
      b.on(s);
      b.strut(V(s * 0.74, -0.7, 4.9), b.at(0, s, 3.8, 0.36, false), 0.06, paint, 2);
      const p = b.at(0, s, 7.9, 0.15, true);
      b.blob(0.07, 0.07, 0.13, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.08, p.z);
      b.on(0);
    }
  },
};
