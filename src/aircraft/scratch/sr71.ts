import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, nozzle, sharp } from './parts';

/**
 * Lockheed SR-71A Blackbird (1966): 16.94 m span, 32.74 m long. Knife-edged
 * chines running from the nose into a delta wing, two J58s with inlet spikes
 * in mid-wing nacelles, and all-moving fins leaning inward on top of them.
 */
const POST = 31.2, ENG = 4.15;
const BLACK = '#404750', DARK = '#343a42', RED = '#b0342a', WHITE = '#e4e2da';
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 1.5, w: 0.32, top: 0.28, mid: 0, bot: -0.24, kt: 2, kb: 2 },
  { z: 4.0, w: 0.64, top: 0.62, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 7.0, w: 0.8, top: 0.88, mid: 0, bot: -0.66, kt: 2, kb: 2 },
  { z: 11, w: 0.84, top: 0.95, mid: 0, bot: -0.72, kt: 2, kb: 2 },
  { z: 18, w: 0.84, top: 0.92, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 25, w: 0.62, top: 0.68, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.08, mid: 0, bot: -0.06, kt: 2, kb: 2 },
]);
const nacelle = sections([
  { z: 16.2, w: 0.74, top: 0.74, mid: 0, bot: -0.74, kt: 2, kb: 2 },
  { z: 18.5, w: 0.88, top: 0.88, mid: 0, bot: -0.88, kt: 2, kb: 2 },
  { z: 23, w: 0.95, top: 0.95, mid: 0, bot: -0.95, kt: 2, kb: 2 },
  { z: 27, w: 0.9, top: 0.9, mid: 0, bot: -0.9, kt: 2, kb: 2 },
  { z: 28.6, w: 0.82, top: 0.82, mid: 0, bot: -0.82, kt: 2, kb: 2 },
]);
// The chine is the wing's own leading edge, carried forward to the nose.
const W = cranked(
  [[0.2, 0.9], [0.6, 2.6], [1.0, 5.4], [1.35, 9.5], [1.55, 14.6], [2.1, 16.9], [7.5, 26.1], [8.2, 27.2], [8.47, 27.9]],
  [[0.2, 29.2], [8.2, 28.55], [8.47, 28.4]], 0.6,
);

export const SR71: Airframe = {
  key: 'sr71', insignia: 'star47', scale: 0.43, offset: V(0, 0.95, -7), body, post: POST, metal: [0, 2.8], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, chord: 8, y: 0, thick: 0.026, camber: 0, spars: [0.3, 0.55, 0.8], taut: true, split: true,
    aileron: { x0: 5.4, x1: 7.6, chord: 0.95 }, top: { x: 6.75, f: 0.5, r: 0.48 }, under: { x: 6.75, f: 0.5, r: 0.48 }, sheet: 2048,
  }],
  pod: { at: nacelle, z0: 16.2, z1: 28.6, x: ENG, girth: 1.6 },
  cockpit: { z: 6.1, half: 0.6, width: 0.38, depth: 0.8 },
  crew: [{ z: 7.95, half: 0.5, width: 0.36, depth: 0.8 }],
  canopy: {
    frame: 0x343a42, blown: true, frames: [5.35, 6.85, 7.25, 8.6],
    keys: [
      { z: 4.5, w: 0.2, top: 0.78, mid: 0.6, bot: 0.54, kt: 2, kb: 2 }, { z: 5.35, w: 0.44, top: 1.2, mid: 0.62, bot: 0.54, kt: 1.8, kb: 2 },
      { z: 6.3, w: 0.5, top: 1.42, mid: 0.68, bot: 0.58, kt: 1.8, kb: 2 }, { z: 7.8, w: 0.48, top: 1.38, mid: 0.72, bot: 0.62, kt: 1.8, kb: 2 },
      { z: 8.6, w: 0.42, top: 1.24, mid: 0.76, bot: 0.66, kt: 1.9, kb: 2 }, { z: 10.4, w: 0.12, top: 0.99, mid: 0.86, bot: 0.76, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 29, y: 0, rudderY: 1.12, post: 26.7, twin: ENG, cant: -0.26,
    fin: sharp([23.4, 0.6], [24.5, 1.1], [28.5, 1.1], [28.5, 0.6]),
    rudder: sharp([24.55, 1.115], [27.0, 3.75], [28.5, 3.75], [28.95, 1.115]),
  },
  retract: { x: 2.55, y: -2.35, z: 19.6, r: 0.5, top: -0.3, door: 0x404750, third: { y: -2.4, z: 9.2, r: 0.42, top: -0.6 } },
  muzzles: [V(-0.55, -0.3, 4.2), V(0.55, -0.3, 4.2)],
  paint: {
    seed: 1966, tape: [BLACK, DARK],
    top: (r, w) => {
      r.base({ c: BLACK, r: 0.7 });
      // The red walkway line that borders the wing's upper skin.
      const at = (x: number, f: number) => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { c.moveTo(1.7, at(2.3, 0.12)); for (const x of [2.4, 5, 7.4]) c.lineTo(x, at(x, 0.14)); c.lineTo(7.4, at(7.4, 0.62)); c.lineTo(1.7, at(1.7, 0.9)); c.closePath(); }, 0.06, { c: RED });
    },
    under: (r) => r.base({ c: DARK, r: 0.7 }),
    flank: (r) => {
      r.base({ c: BLACK, r: 0.7 });
      panels(r, [4.2, 5.2, 9.4, 11.5, 14, 17, 20, 23, 26, 29], [0.75]);
      r.text('U.S. AIR FORCE', 13.2, 0.66, 0.42, WHITE);
    },
    metal: (r) => { r.base({ c: DARK, r: 0.65 }); panels(r, [2.7], []); },
    pod: (r) => {
      r.base({ c: BLACK, r: 0.7 });
      r.rect(26.4, -2, 29, 2, { c: '#4f4c49', r: 0.45, m: 0.6 });
      panels(r, [16.9, 18.2, 20, 21.8, 23.6, 25.2, 26.4, 27.6], [-0.6, 0.6]);
    },
    vert: (r) => { r.base({ c: BLACK, r: 0.7 }); r.rect(20, 3.35, 32, 3.47, { c: RED }); panels(r, [], [1.9, 2.7]); },
    horiz: (r) => r.base({ c: BLACK }),
  },
  low: {
    hull: [[0, 0x343a42], [2.8, 0x4a525b], [4.6, 0x404750], [7, 0x4a525b], [11, 0x404750], [15, 0x4a525b], [19, 0x404750], [25, 0x4a525b]], belly: 0x343a42,
    pod: [[16.2, 0x4a525b], [18.5, 0x404750], [21, 0x4a525b], [24, 0x404750], [26.6, 0x55514d]],
    wing: [0x4a525b, 0x434a53], under: 0x343a42, tailplane: 0x404750, fin: 0x404750, rudder: [0x4a525b],
  },
  fit: (b) => {
    b.rod(0.02, 1.3, 'steel', 'z', 0, 0, -0.6);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.rod(0.72, 0.03, 'inside', 'z', x, 0, 16.5);
      b.rod(0.5, 2.0, 0x4a525b, 'z', x, 0, 15.65, 0.015); // inlet spike
      b.rod(0.42, 0.9, 0x343a42, 'z', x, 0, 17.0, 0.5);
      nozzle(b, x, 0, 28.6, 1.3, 0.82, 0.66, 5.2);
    }
  },
};
