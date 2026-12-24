import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp, stripeArt, stripes, type Stripe } from './parts';

/**
 * Learjet 35 (1973): 12 m span, 14.8 m long. The business jet that became the
 * word for one: a needle nose, tanks on the wingtips, two fans on the tail
 * and a T-tail above them.
 */
const POST = 13.8, METAL = 2.2, ENG = 1.36, HIGH = 0.62;
const WHITE = '#f3f4f3', paint = 0xf3f4f3, shade = 0xdfe3e4, red = 0xb3261e, slate = 0x3c4a55, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.04, top: -0.1, mid: -0.15, bot: -0.2, kt: 2, kb: 2 },
  { z: 0.6, w: 0.29, top: 0.13, mid: -0.14, bot: -0.42, kt: 2, kb: 2 },
  { z: 2.0, w: 0.61, top: 0.48, mid: -0.06, bot: -0.68, kt: 2, kb: 2.1 },
  { z: 2.8, w: 0.72, top: 0.62, mid: -0.02, bot: -0.76, kt: 2, kb: 2.1 },
  { z: 3.8, w: 0.8, top: 0.99, mid: 0, bot: -0.8, kt: 2.1, kb: 2.1 },
  { z: 5.0, w: 0.81, top: 1.03, mid: 0, bot: -0.8, kt: 2.1, kb: 2.1 },
  { z: 9.0, w: 0.8, top: 1.0, mid: 0, bot: -0.78, kt: 2.1, kb: 2.1 },
  { z: 11.2, w: 0.58, top: 0.88, mid: 0.12, bot: -0.46, kt: 2.1, kb: 2.1 },
  { z: 12.8, w: 0.3, top: 0.68, mid: 0.26, bot: -0.08, kt: 2, kb: 2 },
  { z: POST, w: 0.08, top: 0.5, mid: 0.36, bot: 0.2, kt: 2, kb: 2 },
]);
const W = cranked([[0, 6.1], [5.62, 7.35]], [[0, 8.95], [5.62, 8.9]], 0.55);
const kick = (z: number) => Math.max(0, z - 8.5) * 0.07;
const LINES: Stripe[] = [
  { z0: 0.35, z1: 13.4, hi: (z) => -0.06 + kick(z), lo: (z) => -0.26 + kick(z) * 1.4, color: red },
  { z0: 0.6, z1: 13.0, hi: (z) => -0.31 + kick(z) * 1.45, lo: (z) => -0.4 + kick(z) * 1.6, color: slate },
];
const HULL: [number, number][] = [[0, paint], [0.6, paint], [2.0, shade], [2.8, paint], [3.8, paint], [5.0, shade], [9.0, paint], [11.2, shade], [12.8, paint]];

export const LEARJET: Airframe = {
  key: 'learjet', insignia: 'star43', scale: 0.8, offset: V(0, 1.0, -5.3), body, post: POST, metal: [0, METAL], girth: 1.65, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: -0.5, rise: 0.045, thick: 0.1, camber: 0.008, spars: [0.22, 0.7], taut: true,
    aileron: { x0: 3.5, x1: 5.3, chord: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 14.02, y: 3.02, rudderY: 0.75, post: 13.46, rake: 0.23, thick: 0.12,
    stab: sharp([0, 12.75], [2.25, 13.55], [2.25, 13.995], [0, 13.995]),
    elev: sharp([0.05, 14.045], [2.25, 14.045], [2.2, 14.3], [0.05, 14.5]),
    fin: sharp([10.4, 0.88], [11.3, 1.1], [12.85, 2.98], [13.94, 2.98], [13.37, 0.5]),
    rudder: sharp([13.45, 0.62], [13.98, 2.9], [14.3, 2.9], [13.85, 0.62]),
  },
  retract: { x: 1.25, y: -1.36, z: 8.3, r: 0.24, top: -0.6, door: paint, leg: 0.06, third: { y: -1.38, z: 2.4, r: 0.2, top: -0.6 } },
  muzzles: [V(-2.4, -0.42, 6.3), V(2.4, -0.42, 6.3)],
  paint: {
    seed: 1973, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.3 }), under: (r) => r.base({ c: WHITE, r: 0.35 }),
    flank: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [2.85, 5.0, 10.3], []); stripes(r, LINES); },
    metal: (r) => { r.base({ c: WHITE, r: 0.3 }); seams(r, [0.8], []); stripes(r, LINES); },
    vert: (r) => { r.base({ c: '#b3261e', r: 0.33 }); r.rect(9, 1.55, 15, 1.68, { c: '#3c4a55', r: 0.33 }); r.rect(9, -1, 15, 1.55, { c: WHITE, r: 0.3 }); r.text('N35LJ', 12.75, 1.18, 0.3, '#3c4a55'); },
    horiz: (r) => r.base({ c: WHITE, r: 0.33 }),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [paint, shade], under: shade, tailplane: paint, fin: red, rudder: [red],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.9, 3.7, 0.05, 0.62), ...pane(body, 3.0, 3.8, 0.7, 1.12), ...[0, 1, 2, 3, 4].flatMap((i) => pane(body, 4.75 + i * 0.78, 5.2 + i * 0.78, 0.92, 1.2)),
    ], WINDOW);
    b.blob(0.12, 0.1, 0.6, paint, 0, 3.02, 13.6);
    b.blob(0.06, 0.06, 0.08, 0xb0202a, 0, 3.14, 13.4);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, n = (z: number, r: number) => ({ z, w: r, top: HIGH + r, mid: HIGH, bot: HIGH - r, kt: 2, kb: 2 });
      b.strut(V(s * 0.6, 0.5, 10.0), V(s * 1.0, HIGH, 10.0), 0.09, paint, 9);
      b.fairing([n(8.7, 0.36), n(8.95, 0.44), n(10.3, 0.46), n(11.4, 0.34)], paint, x);
      b.rod(0.375, 0.08, 'alu', 'z', x, HIGH, 8.7);
      b.rod(0.33, 0.03, 'inside', 'z', x, HIGH, 8.66);
      b.blob(0.1, 0.1, 0.16, 'alu', x, HIGH, 8.66);
      b.rod(0.3, 0.03, 'inside', 'z', x, HIGH, 11.4);
      b.rod(0.16, 0.36, 0x5d5a57, 'z', x, HIGH, 11.5, 0.22);
      b.glow(x, HIGH, 11.69, 0.11);
      b.flame(x, HIGH, 11.69, 0.8, 0.1);
      b.strut(V(s * 0.14, 0.05, 12.4), V(s * 0.42, -0.34, 13.35), 0.04, paint, 6); // ventral fins
      b.on(s);
      const p = b.at(0, s, 5.6, 0.5, true), y = p.y - 0.06, t = (z: number, r: number) => ({ z, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(5.5, 0.03), t(6.2, 0.25), t(7.4, 0.35), t(8.6, 0.34), t(9.8, 0.18), t(10.4, 0.03)], paint, s * 5.86);
      b.box(0.36, 0.02, 0.4, red, s * 6.12, y, 9.75);
      b.rod(0.372, 0.18, red, 'z', s * 5.86, y, 7.6);
      b.on(0);
    }
  },
};
