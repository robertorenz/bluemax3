import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, sharp } from './parts';

/**
 * Aérospatiale/BAC Concorde (1969): 25.6 m span, 61.7 m long. One curved wing
 * from the front windows to the tail, four Olympus engines in two square
 * boxes, and a needle nose that drooped so that the pilots could see to land.
 */
const POST = 59.5, METAL = 9, ENG = 5.35, LOW = -0.95;
/** Height of the middle of the engine boxes. */
const DROP = LOW - 0.95;
const WHITE = '#f4f4f1', NAVY = '#1c2f57', RED = '#b3261e';
const white = 0xf4f4f1, shade = 0xe0e2e2, navy = 0x1c2f57, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.05, top: -0.72, mid: -0.78, bot: -0.84, kt: 2, kb: 2 },
  { z: 2.5, w: 0.5, top: -0.22, mid: -0.66, bot: -1.08, kt: 2, kb: 2 },
  { z: 5.5, w: 0.98, top: 0.5, mid: -0.4, bot: -1.32, kt: 2, kb: 2 },
  { z: 8, w: 1.26, top: 1.2, mid: -0.14, bot: -1.48, kt: 2, kb: 2 },
  { z: 11, w: 1.42, top: 1.6, mid: 0, bot: -1.6, kt: 2, kb: 2 },
  { z: 16, w: 1.44, top: 1.66, mid: 0, bot: -1.64, kt: 2, kb: 2 },
  { z: 40, w: 1.44, top: 1.66, mid: 0, bot: -1.6, kt: 2, kb: 2 },
  { z: 48, w: 1.24, top: 1.55, mid: 0.2, bot: -1.05, kt: 2, kb: 2 },
  { z: 55, w: 0.66, top: 1.1, mid: 0.4, bot: -0.3, kt: 2, kb: 2 },
  { z: POST, w: 0.1, top: 0.7, mid: 0.52, bot: 0.34, kt: 2, kb: 2 },
]);
const box = sections([
  { z: 34.5, w: 1.5, top: DROP + 0.86, mid: DROP, bot: DROP - 1.04, kt: 14, kb: 14 },
  { z: 36.5, w: 1.56, top: DROP + 0.86, mid: DROP, bot: DROP - 1.12, kt: 14, kb: 14 },
  { z: 44, w: 1.56, top: DROP + 0.86, mid: DROP, bot: DROP - 1.08, kt: 14, kb: 14 },
  { z: 49.5, w: 1.5, top: DROP + 0.86, mid: DROP + 0.1, bot: DROP - 0.92, kt: 10, kb: 10 },
]);
// An ogee: a long slender root that flares into the main delta and rounds off at the tip.
const W = cranked(
  [[1.0, 14.0], [1.7, 17.5], [2.5, 22], [3.3, 26.5], [4.3, 30.5], [6.0, 34.6], [8.0, 38.2], [10.2, 41.9], [11.7, 44.7], [12.5, 47.0], [12.78, 48.8]],
  [[1.0, 51.8], [6.0, 51.6], [12.5, 50.4], [12.78, 50.0]], 0.9,
);

export const CONCORDE: Airframe = {
  key: 'concorde', insignia: 'rafA', scale: 0.29, offset: V(0, 1.1, -9), body, post: POST, metal: [0, METAL], girth: 2.75, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, chord: 20, y: LOW, rise: -0.012, thick: 0.02, camber: 0.002, spars: [0.88], taut: true,
    aileron: { x0: 7.6, x1: 12.0, chord: 2.0 }, sheet: 2048,
  }],
  pod: { at: box, z0: 34.5, z1: 49.5, x: ENG, girth: 3 },
  cockpit: { z: 8, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 56, y: 0.5, rudderY: 1.4, post: 55.4, rake: 0.3, thick: 0.3,
    fin: sharp([41.5, 1.2], [46.5, 2.6], [52.2, 7.9], [56.6, 7.9], [57.2, 7.5], [55.4, 1.3], [55.4, 0.6], [41.5, 0.6]),
    rudder: sharp([55.38, 1.4], [57.1, 7.4], [59.3, 7.4], [58.8, 1.4]),
  },
  retract: { x: 3.9, y: -4.6, z: 34, r: 0.62, top: -1, door: white, leg: 0.18, third: { y: -4.7, z: 15.5, r: 0.45, top: -1.2 }, more: [{ x: 3.9, y: -4.6, z: 35.6, r: 0.62, top: -1 }] },
  muzzles: [V(-1.6, -0.9, 13), V(1.6, -0.9, 13)],
  paint: {
    seed: 1969, tape: [WHITE, WHITE],
    top: (r) => r.base({ c: WHITE, r: 0.32 }), under: (r) => r.base({ c: '#e9ebea', r: 0.4 }),
    flank: (r) => {
      r.base({ c: WHITE, r: 0.32 });
      for (const z of [13, 20, 27, 34, 41, 47]) r.line((c) => { c.moveTo(z, -3); c.lineTo(z, 3); }, 0.07, { c: 'rgba(20,24,28,0.3)' });
      r.rect(9, -0.62, 53, -0.42, { c: NAVY, r: 0.4 });
      r.rect(9, -0.8, 53, -0.72, { c: RED, r: 0.4 });
      r.text('CONCORDE', 15.4, 1.32, 1.0, NAVY);
    },
    metal: (r) => { r.base({ c: WHITE, r: 0.32 }); r.line((c) => { c.moveTo(5.2, -3); c.lineTo(5.2, 3); }, 0.07, { c: 'rgba(20,24,28,0.4)' }); },
    pod: (r) => { r.base({ c: '#e3e6e6', r: 0.4 }); r.rect(47.6, -3, 50, 3, { c: '#8d8a84', r: 0.4, m: 0.6 }); for (const u of [37.5, 42, 45.5]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.08, { c: 'rgba(20,24,28,0.4)' }); },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.33 });
      r.fill((c) => { c.moveTo(47.5, 3.2); c.lineTo(60, 3.2); c.lineTo(60, 9); c.lineTo(51, 9); }, { c: NAVY, r: 0.35 });
      r.fill((c) => { c.moveTo(49, 4.4); c.lineTo(60, 5.7); c.lineTo(60, 6.5); c.lineTo(50, 5.1); }, { c: RED, r: 0.35 });
      r.fill((c) => { c.moveTo(48.6, 4.0); c.lineTo(60, 5.3); c.lineTo(60, 5.55); c.lineTo(48.9, 4.25); }, { c: WHITE, r: 0.35 });
    },
    horiz: (r) => r.base({ c: WHITE }),
  },
  low: {
    hull: [[0, white], [2.5, shade], [5.5, white], [8, white], [11, shade], [16, white], [22, shade], [30, white], [40, shade], [48, white]],
    pod: [[34.5, shade], [36.5, 0xd3d6d6], [44, shade], [47.8, 0x8d8a84]],
    art: ([[11, 16], [16, 22], [22, 30], [30, 40], [40, 48]] as [number, number][]).map((z) => ({ z, pts: [[z[0], -0.62], [z[1], -0.62], [z[1], -0.36], [z[0], -0.36]] as [number, number][], color: navy })),
    wing: [white, shade], under: shade, tailplane: white, fin: white, rudder: [navy],
  },
  fit: (b) => {
    b.rod(0.03, 2.2, 'steel', 'z', 0, -0.78, -1);
    b.facets([
      ...pane(body, 6.0, 7.7, 0.05, 0.62), ...pane(body, 6.3, 7.9, 0.72, 1.12),
      ...Array.from({ length: 22 }, (_, i) => pane(body, 12.6 + i * 1.5, 13.15 + i * 1.5, 1.14, 1.32, 1)).flat(),
    ], WINDOW);
    b.blob(0.3, 0.3, 1.6, shade, 0, 0.5, POST - 0.3);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.fairing([ // pylon between box and wing
        { z: 38, w: 1.3, top: LOW - 0.09, mid: LOW - 0.16, bot: LOW - 0.25, kt: 8, kb: 8 }, { z: 48, w: 1.3, top: LOW - 0.09, mid: LOW - 0.16, bot: LOW - 0.25, kt: 8, kb: 8 },
      ], shade, x);
      for (const q of [-0.76, 0.76]) {
        b.box(1.3, 1.6, 0.05, 'inside', x + q, -0.1 + DROP, 34.48);
        b.rod(0.62, 1.5, 0x5d5a57, 'z', x + q, -0.02 + DROP, 50.1, 0.72);
        b.rod(0.55, 0.05, 'inside', 'z', x + q, -0.02 + DROP, 50.84);
        b.glow(x + q, -0.02 + DROP, 50.9, 0.46);
        b.flame(x + q, -0.02 + DROP, 50.9, 6.5, 0.4);
      }
      b.box(0.12, 1.7, 0.7, shade, x, -0.1 + DROP, 34.3);
    }
  },
};
