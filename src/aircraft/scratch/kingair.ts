import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Beechcraft Super King Air 200 (1974): 16.6 m span, 13.3 m long. The twin
 * turboprop of small airlines and company flight departments: porthole
 * windows, and a tailplane on top of the fin.
 */
const POST = 12.85, ENG = 2.6, METAL = 2.0;
const WHITE = '#f2f2ef', paint = 0xf2f2ef, shade = 0xdfe2e2, navy = 0x18324f, gold = 0xc99a3b, WINDOW = 0x222d35;
const body = sections([
  { z: 0, w: 0.05, top: -0.08, mid: -0.14, bot: -0.2, kt: 2, kb: 2 },
  { z: 0.5, w: 0.34, top: 0.18, mid: -0.12, bot: -0.44, kt: 2, kb: 2 },
  { z: 1.6, w: 0.6, top: 0.42, mid: -0.06, bot: -0.7, kt: 2.1, kb: 2.2 },
  { z: 2.5, w: 0.71, top: 0.56, mid: 0, bot: -0.82, kt: 2.2, kb: 2.5 },
  { z: 3.3, w: 0.76, top: 1.02, mid: 0.04, bot: -0.86, kt: 2.3, kb: 2.7 },
  { z: 4.2, w: 0.77, top: 1.1, mid: 0.05, bot: -0.86, kt: 2.4, kb: 2.8 },
  { z: 8.4, w: 0.77, top: 1.08, mid: 0.05, bot: -0.84, kt: 2.4, kb: 2.8 },
  { z: 10.2, w: 0.5, top: 0.92, mid: 0.2, bot: -0.38, kt: 2.3, kb: 2.5 },
  { z: 11.9, w: 0.22, top: 0.74, mid: 0.4, bot: 0.06, kt: 2.1, kb: 2.2 },
  { z: POST, w: 0.06, top: 0.66, mid: 0.5, bot: 0.32, kt: 2, kb: 2 },
]);
const W = cranked([[0, 4.55], [ENG, 4.6], [8.3, 5.42]], [[0, 7.05], [ENG, 6.95], [8.3, 6.42]], 0.65);
const RISE = 0.1, LOW = -0.52, ENGY = LOW + ENG * RISE + 0.14;
const climb = (z: number) => Math.max(0, z - 8) * 0.05;
const LINES: Stripe[] = [
  { z0: 0.6, z1: 12.5, hi: (z) => 0.02 + climb(z), lo: (z) => -0.2 + climb(z) * 1.9, color: navy },
  { z0: 0.9, z1: 12.0, hi: (z) => -0.25 + climb(z) * 2, lo: (z) => -0.31 + climb(z) * 2.2, color: gold },
];
const HULL: [number, number][] = [[0, paint], [0.5, paint], [1.6, shade], [2.5, paint], [3.3, paint], [4.2, shade], [8.4, paint], [10.2, shade], [11.9, paint]];

export const KINGAIR: Airframe = {
  key: 'kingair', insignia: 'star43', scale: 0.72, offset: V(0, 1.06, -4.1), body, post: POST, metal: [0, METAL], girth: 1.75, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: LOW, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.25, 0.7], taut: true,
    aileron: { x0: 5.2, x1: 7.9, chord: 0.34 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 13.16, y: 3.16, rudderY: 0.6, post: 12.9, rake: 0.15, thick: 0.14,
    stab: sharp([0, 11.95], [2.8, 12.6], [2.8, 13.135], [0, 13.135]),
    elev: sharp([0.06, 13.185], [2.8, 13.185], [2.75, 13.46], [0.06, 13.7]),
    fin: sharp([9.4, 0.96], [10.9, 1.2], [12.05, 3.12], [13.22, 3.12], [12.86, 0.5]),
    rudder: sharp([12.9, 0.5], [13.26, 3.02], [13.62, 3.02], [13.5, 0.62]),
  },
  retract: { x: ENG, y: -1.58, z: 5.95, r: 0.3, top: -0.6, door: paint, leg: 0.06, third: { y: -1.62, z: 1.9, r: 0.26, top: -0.6 } },
  muzzles: [V(-4.4, -0.05, 4.7), V(4.4, -0.05, 4.7)],
  prop: { radius: 1.22, z: 2.7, x: ENG, y: ENGY, blades: 4, tip: 0xc99a3b },
  paint: {
    seed: 200, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.33 }); r.rect(7.5, -4, 9, 3, { c: '#18324f', r: 0.35 }); r.rect(7.25, -4, 7.38, 3, { c: '#c99a3b', r: 0.35 }); },
    under: (r) => r.base({ c: WHITE, r: 0.4 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [2.55, 9.3, 11.2], []); stripes(r, LINES); r.text('N200BM', 9.9, 0.36, 0.26, '#18324f'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.33 }); seams(r, [0.75], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: '#18324f', r: 0.35 }); r.rect(9, 1.9, 14, 2.02, { c: '#c99a3b', r: 0.35 }); r.rect(9, -1, 14, 1.25, { c: WHITE, r: 0.33 }); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(0, -12.3, 3, 0, { c: '#30353a', r: 0.5 }); }, // black de-icing boot
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade, paint, shade, paint, shade, paint, shade, paint, navy], under: shade, tailplane: paint, fin: navy, rudder: [navy],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.24, 0.5, 0.12), 'alu', 0, p);
    b.facets([
      ...pane(body, 2.62, 3.24, 0.05, 0.5), ...pane(body, 2.68, 3.3, 0.58, 1.0), ...pane(body, 3.42, 3.9, 0.85, 1.12),
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => pane(body, 4.55 + i * 0.7, 4.89 + i * 0.7, 0.88, 1.12)),
    ], WINDOW);
    b.blob(0.12, 0.12, 0.7, paint, 0, 3.18, 12.85); // bullet where the tailplane meets the fin
    b.strut(V(0, 1.06, 7.2), V(0, 1.45, 7.5), 0.012, 'steel');
    b.blob(0.07, 0.07, 0.09, 0xb0202a, 0, 3.32, 12.6);
    for (const s of [-1, 1] as const) {
      b.strut(V(s * 0.16, 0.1, 11.3), V(s * 0.32, -0.12, 12.3), 0.03, paint, 5); // ventral strakes
      b.on(s);
      const n = (z: number, w: number, top: number, bot: number) => ({ z, w, top: ENGY + top, mid: ENGY, bot: ENGY - bot, kt: 2.2, kb: 2.4 });
      b.fairing([n(2.85, 0.25, 0.25, 0.3), n(3.05, 0.36, 0.34, 0.54), n(4.0, 0.43, 0.42, 0.62), n(5.6, 0.42, 0.42, 0.56), n(6.9, 0.3, 0.26, 0.42), n(7.9, 0.05, 0.05, 0.1)], paint, s * ENG);
      b.box(0.44, 0.17, 0.03, 'inside', s * ENG, ENGY - 0.38, 3.0);
      for (const q of [-1, 1]) b.strut(V(s * ENG + q * 0.34, ENGY - 0.02, 3.5), V(s * ENG + q * 0.58, ENGY + 0.02, 3.85), 0.09, 'steel');
      const p = b.at(0, s, 8.25, 0.15, true);
      b.blob(0.06, 0.06, 0.13, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.07, p.z);
      b.on(0);
    }
  },
};
