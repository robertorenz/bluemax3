import { belly, insignia, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * McDonnell Douglas F-4J Phantom II (1960): 11.7 m span, 17.8 m long. Bent up
 * at the wingtips, bent down at the tailplane, two crew, two smoky J79s, in
 * the Navy's gull grey over white with a red and black tail.
 */
const POST = 16.9, ENG = 0.8, FOLD = 3.95;
const GULL = '#a9b1b4', WHITE = '#e6e7e3', RED = '#b22f25', BLACK = '#1f2124';
const gull = 0xaeb6b9, shade = 0x9fa8ac, white = 0xe6e7e3;
const body = sections([
  { z: 0, w: 0.04, top: 0.0, mid: -0.04, bot: -0.1, kt: 2, kb: 2 },
  { z: 0.9, w: 0.36, top: 0.28, mid: -0.04, bot: -0.42, kt: 2, kb: 2 },
  { z: 2.2, w: 0.54, top: 0.5, mid: 0, bot: -0.64, kt: 2, kb: 2 },
  { z: 4.0, w: 0.64, top: 0.72, mid: 0, bot: -0.74, kt: 2, kb: 2.3 },
  { z: 6.2, w: 0.68, top: 0.96, mid: 0, bot: -0.74, kt: 2, kb: 2.6 },
  { z: 9.0, w: 0.7, top: 0.94, mid: 0, bot: -0.7, kt: 2, kb: 3 },
  { z: 11.8, w: 0.6, top: 0.82, mid: 0.05, bot: -0.5, kt: 2, kb: 2.6 },
  { z: 14.2, w: 0.38, top: 0.7, mid: 0.2, bot: -0.12, kt: 2, kb: 2 },
  { z: POST, w: 0.12, top: 0.52, mid: 0.32, bot: 0.16, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 5.3, w: 0.32, top: 0.46, mid: -0.1, bot: -0.66, kt: 3.5, kb: 3.5 },
  { z: 6.8, w: 0.48, top: 0.56, mid: -0.08, bot: -0.76, kt: 3.2, kb: 3.4 },
  { z: 9.2, w: 0.58, top: 0.6, mid: -0.05, bot: -0.8, kt: 2.6, kb: 3 },
  { z: 11.8, w: 0.58, top: 0.5, mid: -0.12, bot: -0.76, kt: 2.3, kb: 2.4 },
  { z: 13.5, w: 0.48, top: 0.32, mid: -0.18, bot: -0.66, kt: 2, kb: 2 },
]);
const W = cranked([[0.6, 6.6], [FOLD, 10.55], [4.05, 10.25], [5.85, 12.35]], [[0.6, 12.75], [FOLD, 13.0], [5.85, 13.35]], 0.42);

export const F4: Airframe = {
  key: 'f4', insignia: 'star47', scale: 0.76, offset: V(0, 1.2, -6.1), body, post: POST, metal: [0, 1.9], girth: 1.6, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: -0.46, bend: (x) => 0.21 * Math.max(0, x - FOLD), thick: 0.045, camber: 0.004, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 2.1, x1: 3.8, chord: 0.75 }, top: { x: 3.05, f: 0.48, r: 0.5 }, under: { x: 3.05, f: 0.48, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.3, z1: 13.5, x: ENG, girth: 1.4 },
  cockpit: { z: 3.75, half: 0.52, width: 0.35, depth: 0.8 },
  crew: [{ z: 5.15, half: 0.46, width: 0.34, depth: 0.8 }],
  canopy: {
    frame: gull, frames: [3.05, 3.25, 4.4, 4.6, 5.75],
    keys: [
      { z: 2.35, w: 0.17, top: 0.56, mid: 0.42, bot: 0.38, kt: 2.6, kb: 2 }, { z: 3.05, w: 0.38, top: 1.04, mid: 0.48, bot: 0.42, kt: 2.5, kb: 2 },
      { z: 3.8, w: 0.44, top: 1.28, mid: 0.54, bot: 0.46, kt: 2.2, kb: 2 }, { z: 5.2, w: 0.43, top: 1.32, mid: 0.66, bot: 0.56, kt: 2.1, kb: 2 },
      { z: 6.6, w: 0.24, top: 1.02, mid: 0.8, bot: 0.7, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 15.3, y: 0.34, rudderY: 0.75, post: 15.45, rake: 0.4, droop: 0.38,
    elev: sharp([0.2, 13.75], [2.75, 15.7], [2.75, 16.5], [0.2, 16.15]),
    fin: sharp([10.9, 0.82], [12.9, 1.1], [14.95, 2.5], [16.35, 2.5], [16.27, 2.3], [15.42, 0.72], [16.2, 0.62], [16.2, 0.4], [10.9, 0.4]),
    rudder: sharp([15.42, 0.74], [16.1, 2.31], [16.75, 2.31], [16.3, 0.74]),
  },
  retract: { x: 1.85, y: -1.88, z: 9.9, r: 0.4, top: -0.5, door: white, leg: 0.06, third: { y: -1.98, z: 3.6, r: 0.27, top: -0.6 } },
  muzzles: [V(-0.14, -0.66, 0.6), V(0.14, -0.66, 0.6)],
  paint: {
    seed: 1960, tape: [GULL, WHITE],
    top: (r) => { r.base({ c: GULL, r: 0.45 }); r.line((c) => { c.moveTo(FOLD, -9); c.lineTo(FOLD, 1); }, 0.025, { c: '#3f474c', h: 0.36 }); },
    under: (r) => r.base({ c: WHITE, r: 0.45 }),
    flank: (r) => {
      r.base({ c: GULL, r: 0.45 });
      belly(r, body, WHITE, 0.7);
      r.fill((c) => { c.moveTo(1.9, 0.42); c.lineTo(2.7, 0.52); c.lineTo(2.7, 3); c.lineTo(1.9, 3); }, { c: BLACK, r: 0.7 });
      panels(r, [2.4, 3.3, 5.0, 7.4, 9.6, 11.4, 13], [-0.4, 0.5]);
      r.text('112', 2.55, -0.34, 0.42, BLACK);
      r.rect(13.9, -1, 17, 0.35, { c: '#77756f', r: 0.45, m: 0.5 }); // heat shield behind the jets
    },
    metal: (r) => { r.base({ c: BLACK, r: 0.5 }); r.rect(1.45, -3, 2.1, 3, { c: GULL, r: 0.45 }); r.rect(1.45, -3, 2.1, -0.12, { c: WHITE, r: 0.45 }); },
    pod: (r) => {
      r.base({ c: GULL, r: 0.45 });
      belly(r, duct, WHITE, 0.6);
      panels(r, [5.9, 7.0, 8.4, 9.8, 11.2, 12.4], [-0.3, 0.3]);
      insignia(r, 'star47', 7.7, 0.04, 0.27);
      r.text('NAVY', 9.3, 0.0, 0.36, BLACK);
      r.fill((c) => { c.moveTo(6.0, 0.1); c.lineTo(6.55, 0.26); c.lineTo(6.55, -0.06); }, { c: RED });
      r.stain(12, 0, 1.6, 0, 0.8, '34,28,22', 0.5);
    },
    vert: (r) => {
      r.base({ c: GULL, r: 0.45 });
      r.fill((c) => { c.moveTo(12.6, 1.36); c.lineTo(18, 1.36); c.lineTo(18, 3); c.lineTo(12.6, 3); }, { c: BLACK, r: 0.5 });
      for (let i = 0; i < 3; i++) r.fill((c) => { const y = 1.47 + i * 0.28; c.moveTo(12.6, y); c.lineTo(18, y); c.lineTo(18, y + 0.15); c.lineTo(12.6, y + 0.15); }, { c: RED, r: 0.5 });
      r.rect(12, 2.3, 18, 3, { c: WHITE }); r.text('NG', 14.5, 1.12, 0.34, BLACK);
    },
    horiz: (r) => { r.base({ c: '#c9ccca', r: 0.45 }); r.rect(0, -20, 1.2, 0, { c: '#77756f', r: 0.45, m: 0.5 }); },
  },
  low: {
    hull: [[0, 0x26282b], [1.5, gull], [3.0, shade], [5.0, gull], [7.2, shade], [9.6, gull], [12, shade], [14.2, 0x7e7c76]], belly: white,
    pod: [[5.3, white], [6.8, gull], [9.2, shade], [11.8, 0x7e7c76]],
    wing: [gull, shade], under: white, tailplane: 0xc9ccca, fin: gull, rudder: [0xb22f25],
  },
  fit: (b) => {
    b.rod(0.012, 0.6, 'steel', 'z', 0, -0.04, -0.25);
    b.fairing([ // infra-red pod beneath the radome
      { z: 0.75, w: 0.05, top: -0.36, mid: -0.46, bot: -0.52, kt: 2, kb: 2 }, { z: 1.2, w: 0.13, top: -0.38, mid: -0.54, bot: -0.68, kt: 2, kb: 2 }, { z: 2.6, w: 0.05, top: -0.5, mid: -0.62, bot: -0.68, kt: 2, kb: 2 },
    ], white);
    b.strut(V(0, 0.2, 16.6), V(0, 0.05, 17.3), 0.05, 'gun'); // arrester hook root
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.5, 0.96, 0.03, 'inside', x, -0.1, 5.42);
      b.box(0.035, 1.02, 1.1, white, x - s * 0.24, -0.08, 5.0); // splitter plate
      nozzle(b, x, -0.17, 13.4, 0.85, 0.48, 0.38, 2.6);
      for (const z of [6.6, 10.2]) missile(b, s * 0.55, -0.86, z, 3.4, 0.1);
      b.on(s);
      const p = b.at(0, s, 2.0, 0.4, false);
      b.box(0.1, 0.4, 1.8, white, p.x, p.y - 0.16, p.z);
      for (const q of [-1, 1]) missile(b, p.x + q * 0.24, p.y - 0.34, p.z - 1.3, 2.8, 0.065);
      const t = b.at(0, s, 3.35, 0.45, false); // wing tank
      b.box(0.1, 0.36, 1.6, white, t.x, t.y - 0.14, t.z);
      b.blob(0.32, 0.32, 2.5, white, t.x, t.y - 0.58, t.z);
      b.on(0);
    }
  },
};
