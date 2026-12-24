import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Mikoyan-Gurevich MiG-21bis (1959): 7.2 m span, 14.5 m long. A tube wrapped
 * round one engine: inlet cone, fat spine, little delta wing and swept tail.
 * Silver, with green dielectric cone and fin cap and red trim.
 */
const POST = 13.0;
const METAL = { c: '#b7bfc5', r: 0.34, m: 0.6 }, RED = '#b02c22', GREEN = '#3f7a5b';
const silver = 0xbac3c9, shade = 0xa8b1b8, green = 0x3f7a5b;
const body = sections([
  { z: 0, w: 0.42, top: 0.42, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: 0.6, w: 0.5, top: 0.5, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 2.4, w: 0.6, top: 0.62, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 4.2, w: 0.64, top: 0.96, mid: 0, bot: -0.66, kt: 1.8, kb: 2 },
  { z: 7.0, w: 0.66, top: 1.0, mid: 0, bot: -0.68, kt: 1.75, kb: 2 },
  { z: 10, w: 0.64, top: 0.86, mid: 0, bot: -0.66, kt: 1.85, kb: 2 },
  { z: POST, w: 0.52, top: 0.54, mid: 0, bot: -0.52, kt: 2, kb: 2 },
]);
const W = cranked([[0.4, 4.9], [3.4, 9.5], [3.58, 9.75]], [[0.4, 10.1], [3.58, 10.25]], 0.38);

export const MIG21: Airframe = {
  key: 'mig21', insignia: 'soviet', scale: 0.95, offset: V(0, 1.2, -6.4), body, post: POST, metal: [0, 1.3], girth: 1.6, flex: true, modern: true,
  wings: [{
    ...W, y: -0.1, rise: -0.035, thick: 0.045, camber: 0.003, spars: [0.3, 0.72], taut: true,
    aileron: { x0: 1.9, x1: 3.2, chord: 0.6 }, top: { x: 2.0, f: 0.6, r: 0.42 }, under: { x: 2.0, f: 0.6, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.95, half: 0.48, width: 0.32, depth: 0.8 },
  canopy: {
    frame: shade, blown: true, frames: [2.45, 2.65],
    keys: [
      { z: 1.95, w: 0.17, top: 0.64, mid: 0.5, bot: 0.44, kt: 2.6, kb: 2 }, { z: 2.45, w: 0.35, top: 1.0, mid: 0.5, bot: 0.44, kt: 2.4, kb: 2 },
      { z: 3.0, w: 0.4, top: 1.18, mid: 0.52, bot: 0.46, kt: 2.1, kb: 2 }, { z: 3.6, w: 0.38, top: 1.16, mid: 0.56, bot: 0.48, kt: 2, kb: 2 }, { z: 4.4, w: 0.28, top: 1.02, mid: 0.64, bot: 0.54, kt: 1.8, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13.0, y: 0.02, rudderY: 0.95, post: 13.0, rake: 0.42,
    elev: sharp([0.55, 11.5], [1.85, 13.4], [1.87, 14.3], [0.55, 13.5]),
    fin: sharp([9.0, 0.85], [10.4, 1.15], [12.6, 3.1], [14.1, 3.1], [14.0, 2.75], [13.02, 0.85], [13.2, 0.75], [13.2, 0.4], [9.0, 0.4]),
    keel: sharp([10.2, -0.55], [11.3, -1.15], [12.4, -1.15], [12.4, -0.5]),
    rudder: sharp([12.98, 0.87], [13.94, 2.76], [14.35, 2.76], [13.65, 0.87]),
  },
  retract: { x: 1.25, y: -1.6, z: 7.7, r: 0.37, top: -0.2, door: shade, leg: 0.05, third: { y: -1.68, z: 2.7, r: 0.25, top: -0.5 } },
  muzzles: [V(0, -0.76, 4.6)],
  rudderMark: { z: 12.6, y: 2.05, r: 0.4 },
  paint: {
    seed: 21, tape: ['#b7bfc5', '#b7bfc5'],
    top: (r) => r.base(METAL), under: (r) => r.base(METAL),
    flank: (r) => {
      r.base(METAL);
      panels(r, [1.9, 3.4, 5.0, 6.6, 8.3, 9.9, 11.6], [-0.35, 0.4]);
      r.text('4326', 2.0, -0.18, 0.46, RED);
      r.fill((c) => { c.moveTo(1.5, 0.62); c.lineTo(2.1, 0.66); c.lineTo(2.1, 3); c.lineTo(1.5, 3); }, { c: '#3e4a44', r: 0.7, m: 0 });
      r.stain(11.8, 0, 1.4, 0, 0.7, '40,34,28', 0.45);
    },
    metal: (r) => { r.base(METAL); r.rect(0, -3, 0.26, 3, { c: RED, r: 0.45, m: 0 }); r.rect(0.3, 0.6, 1.4, 3, { c: '#3e4a44', r: 0.7, m: 0 }); panels(r, [1.25], []); },
    vert: (r) => { r.base(METAL); r.rect(9, 2.78, 15, 4, { c: GREEN, r: 0.5, m: 0 }); panels(r, [], [1.3]); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, 0xb02c22], [0.3, silver], [2.4, shade], [4.2, silver], [7.0, shade], [10, silver]],
    wing: [silver, 0xb1babf], under: shade, tailplane: silver, fin: silver, rudder: [green],
  },
  fit: (b) => {
    b.rod(0.37, 0.02, 'inside', 'z', 0, 0, 0.03);
    b.turned([[0.01, -0.62], [0.1, -0.36], [0.2, -0.08], [0.26, 0.12], [0.27, 0.2]], green); // shock cone, with the radar inside
    b.rod(0.018, 2.4, 'steel', 'z', 0, 0.5, -0.7);
    b.box(0.2, 0.02, 0.1, 'steel', 0, 0.5, -1.55);
    nozzle(b, 0, 0, POST, 0.65, 0.5, 0.42, 2.5);
    b.rod(0.12, 0.7, green, 'z', 0, 0.72, 13.4, 0.07); // brake-chute can
    b.fairing([ // belly gun pack
      { z: 4.5, w: 0.05, top: -0.55, mid: -0.68, bot: -0.76, kt: 2, kb: 2 }, { z: 5.4, w: 0.16, top: -0.55, mid: -0.7, bot: -0.84, kt: 2.4, kb: 2.4 }, { z: 7.4, w: 0.05, top: -0.6, mid: -0.7, bot: -0.76, kt: 2, kb: 2 },
    ], shade);
    b.blob(0.28, 0.28, 2.0, silver, 0, -1.12, 6.9); // centreline tank
    b.box(0.09, 0.3, 1.2, shade, 0, -0.8, 6.9);
    for (const s of [-1, 1] as const) {
      b.box(0.02, 0.36, 0.5, shade, s * 0.5, -0.2, 1.2);
      b.on(s);
      for (const [at, len] of [[1.75, 2.8], [2.7, 2.8]]) {
        const p = b.at(0, s, at, 0.42, false);
        b.box(0.08, 0.26, 1.2, shade, p.x, p.y - 0.1, p.z);
        missile(b, p.x, p.y - 0.3, p.z - 1.5, len, 0.07);
      }
      b.on(0);
    }
  },
};
