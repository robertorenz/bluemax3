import { insignia, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * McDonnell Douglas F-15C Eagle (1976): 13.05 m span, 19.43 m long. Boxy raked
 * intakes, shoulder wing with clipped tips, twin upright fins on booms outboard
 * of two F100 engines, in two-tone air superiority grey.
 */
const POST = 17.2, ENG = 0.92, FIN = 1.72;
const LIGHT = '#8d99a3', DARK = '#6d7a86';
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 0.9, w: 0.34, top: 0.3, mid: 0, bot: -0.36, kt: 2, kb: 2 },
  { z: 2.2, w: 0.53, top: 0.5, mid: 0, bot: -0.55, kt: 2, kb: 2.1 },
  { z: 4.2, w: 0.62, top: 0.68, mid: 0, bot: -0.62, kt: 2.1, kb: 2.4 },
  { z: 6.2, w: 0.66, top: 0.8, mid: 0, bot: -0.62, kt: 2.2, kb: 2.6 },
  { z: 8.5, w: 0.8, top: 0.8, mid: 0.05, bot: -0.6, kt: 2.4, kb: 3 },
  { z: 12, w: 0.8, top: 0.66, mid: 0.05, bot: -0.55, kt: 2.4, kb: 3 },
  { z: 15, w: 0.5, top: 0.4, mid: 0.02, bot: -0.35, kt: 2.4, kb: 2.4 },
  { z: POST, w: 0.12, top: 0.12, mid: 0, bot: -0.12, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 5.3, w: 0.43, top: 0.6, mid: -0.05, bot: -0.8, kt: 8, kb: 8 },
  { z: 6.6, w: 0.47, top: 0.62, mid: -0.05, bot: -0.86, kt: 7, kb: 7 },
  { z: 9.0, w: 0.66, top: 0.6, mid: -0.05, bot: -0.84, kt: 5, kb: 5 },
  { z: 12.5, w: 0.72, top: 0.56, mid: 0, bot: -0.74, kt: 3.6, kb: 3.6 },
  { z: 15.2, w: 0.66, top: 0.58, mid: 0, bot: -0.62, kt: 2.5, kb: 2.5 },
  { z: 17.0, w: 0.53, top: 0.53, mid: 0, bot: -0.53, kt: 2, kb: 2 },
]);
const W = cranked([[1.2, 7.5], [5.75, 12.15], [6.52, 13.6]], [[1.2, 13.9], [6.52, 14.75]]);

export const F15: Airframe = {
  key: 'f15', insignia: 'star47', scale: 0.66, offset: V(0, 1.15, -6.3), body, post: POST, metal: [0, 1.9], girth: 1.35, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: 0.42, rise: -0.015, thick: 0.045, camber: 0.004, spars: [0.2, 0.5, 0.75], taut: true, split: true,
    aileron: { x0: 3.7, x1: 6.0, chord: 0.75 }, top: { x: 4.5, f: 0.5, r: 0.5 }, under: { x: 4.5, f: 0.5, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.3, z1: 17.0, x: ENG, girth: 1.65 },
  cockpit: { z: 4.35, half: 0.62, width: 0.36, depth: 0.8 },
  canopy: {
    frame: 0x5f6a74, blown: true, frames: [3.7, 5.25],
    keys: [
      { z: 2.75, w: 0.16, top: 0.58, mid: 0.44, bot: 0.4, kt: 2.4, kb: 2 }, { z: 3.7, w: 0.42, top: 1.2, mid: 0.5, bot: 0.42, kt: 2.2, kb: 2 },
      { z: 4.5, w: 0.47, top: 1.42, mid: 0.54, bot: 0.46, kt: 2.1, kb: 2 }, { z: 5.25, w: 0.45, top: 1.36, mid: 0.6, bot: 0.5, kt: 2.1, kb: 2 },
      { z: 6.5, w: 0.2, top: 0.86, mid: 0.7, bot: 0.6, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 16.9, y: -0.02, rudderY: 0.9, post: 16.62, twin: FIN, rake: 0.25,
    elev: sharp([1.9, 15.2], [2.85, 16.5], [2.85, 16.15], [4.28, 17.75], [4.28, 18.75], [1.9, 18.35]),
    fin: sharp([13.4, 0.3], [15.95, 3.5], [16.95, 3.5], [16.9, 2.95], [17.13, 2.95], [16.6, 0.85], [16.9, 0.85], [16.9, 0.3]),
    rudder: sharp([16.61, 0.862], [17.137, 2.94], [17.62, 2.94], [17.3, 0.862]),
  },
  retract: { x: 1.38, y: -1.95, z: 10.8, r: 0.44, top: -0.6, door: 0x8d99a3, third: { y: -2.0, z: 4.9, r: 0.32, top: -0.5 } },
  muzzles: [V(1.35, 0.55, 7.0)],
  paint: {
    seed: 1976, tape: [DARK, LIGHT],
    top: (r) => { r.base({ c: DARK, r: 0.55 }); r.rect(0, -20, 2.6, 5, { c: LIGHT }); },
    under: (r) => r.base({ c: LIGHT, r: 0.55 }),
    flank: (r) => {
      r.base({ c: LIGHT, r: 0.55 });
      r.rect(6.3, 0.35, 15, 2, { c: DARK });
      panels(r, [2.6, 3.6, 5.4, 7.2, 9, 11, 13, 15], [-0.2, 0.42]);
      r.text('USAF', 2.75, -0.1, 0.26, '#4a545d');
    },
    metal: (r) => { r.base({ c: '#7b8791', r: 0.5 }); panels(r, [1.85], []); },
    pod: (r) => {
      r.base({ c: LIGHT, r: 0.55 });
      r.rect(12.6, -2, 17.2, 2, { c: '#77756f', r: 0.42, m: 0.6 }); // bare titanium round the engines
      panels(r, [5.9, 6.6, 7.6, 8.8, 10.2, 11.6, 12.6, 13.6, 14.6, 15.6, 16.4], [-0.5, 0.1, 0.45]);
      insignia(r, 'star47', 7.15, -0.02, 0.3);
      r.stain(14.5, 0, 2.4, 0, 0.9, '34,28,22', 0.5);
    },
    vert: (r) => {
      r.base({ c: LIGHT, r: 0.55 });
      r.rect(12, 3.0, 19, 3.25, { c: '#24406f' });
      panels(r, [], [1.3, 2.2]);
    },
    horiz: (r) => { r.base({ c: DARK, r: 0.55 }); panels(r, [2.6, 3.4], []); },
  },
  low: {
    hull: [[0, 0x7f8b95], [1.9, 0x929ea8], [3.2, 0x87939d], [5.4, 0x929ea8], [7.5, 0x6d7a86], [10, 0x75828e], [13, 0x6d7a86]],
    pod: [[5.3, 0x929ea8], [6.6, 0x87939d], [9, 0x929ea8], [12.5, 0x7d7a74], [15.2, 0x6e6b66]],
    wing: [0x75828e, 0x6d7a86], under: 0x98a4ae, tailplane: 0x75828e, fin: 0x8995a0, rudder: [0x929ea8],
  },
  fit: (b) => {
    b.rod(0.012, 0.7, 'steel', 'z', 0, 0, -0.3);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.78, 1.28, 0.03, 'inside', x, -0.1, 5.45);
      b.box(0.84, 0.05, 0.95, 0x929ea8, x, 0.6, 5.0, -0.12); // the intake's drooping upper lip
      for (const q of [-1, 1]) b.facets([[V(x + q * 0.42, 0.6, 4.6), V(x + q * 0.42, 0.55, 5.4), V(x + q * 0.42, -0.78, 5.4)]].slice(0, s > 0 ? 1 : 0), 0x87939d);
      b.fairing([ // tail boom carrying the fin and tailplane
        { z: 12.4, w: 0.05, top: 0.35, mid: 0.2, bot: 0.05, kt: 2.5, kb: 2.5 }, { z: 14, w: 0.24, top: 0.44, mid: 0.1, bot: -0.24, kt: 3, kb: 3 },
        { z: 16.6, w: 0.22, top: 0.34, mid: 0.02, bot: -0.26, kt: 3, kb: 3 }, { z: 18.3, w: 0.05, top: 0.1, mid: 0, bot: -0.1, kt: 2, kb: 2 },
      ], 0x808c96, s * FIN);
      nozzle(b, x, 0, 17.0, 1.15, 0.52, 0.4);
      b.blob(0.05, 0.05, 0.22, 0x5f6a74, s * FIN, 3.5, 16.4);
      for (const z of [6.9, 11.0]) missile(b, s * 1.42, -0.98, z, 3.6, 0.1);
      b.on(s);
      const p = b.at(0, s, 3.1, 0.35, false);
      b.box(0.1, 0.42, 1.9, 0x808c96, p.x, p.y - 0.18, p.z + 0.3);
      for (const q of [-1, 1]) missile(b, p.x + q * 0.24, p.y - 0.3, p.z - 1.3, 2.9, 0.065);
      b.on(0);
    }
  },
};
