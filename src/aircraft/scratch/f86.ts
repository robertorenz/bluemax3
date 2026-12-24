import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * North American F-86F Sabre (1949): 11.3 m span, 11.4 m long. Lipped nose
 * intake, bubble canopy, 35 degrees of sweep on everything, six fifties, and
 * the yellow and black identity bands of the 4th Fighter Wing over Korea.
 */
const POST = 10.7;
const METAL = { c: '#c2c8cc', r: 0.32, m: 0.65 }, YELLOW = { c: '#dfb32c', r: 0.5, m: 0 }, BLACK = { c: '#1d1e20', r: 0.5, m: 0 };
const silver = 0xc3c9cd, shade = 0xb2b9be, yellow = 0xdfb32c;
const body = sections([
  { z: 0, w: 0.36, top: 0.3, mid: -0.08, bot: -0.46, kt: 2, kb: 2.1 },
  { z: 0.5, w: 0.5, top: 0.44, mid: -0.06, bot: -0.6, kt: 2, kb: 2.1 },
  { z: 1.8, w: 0.64, top: 0.6, mid: -0.03, bot: -0.72, kt: 2, kb: 2.2 },
  { z: 3.4, w: 0.74, top: 0.72, mid: 0, bot: -0.78, kt: 2, kb: 2.3 },
  { z: 5.4, w: 0.8, top: 0.84, mid: 0, bot: -0.8, kt: 2, kb: 2.3 },
  { z: 7.4, w: 0.74, top: 0.8, mid: 0, bot: -0.74, kt: 2, kb: 2.1 },
  { z: 9.2, w: 0.58, top: 0.66, mid: 0.03, bot: -0.54, kt: 2, kb: 2 },
  { z: POST, w: 0.4, top: 0.46, mid: 0.05, bot: -0.36, kt: 2, kb: 2 },
]);
const W = cranked([[0, 3.25], [5.65, 7.65]], [[0, 6.75], [1.3, 6.95], [5.65, 9.25]], 0.42);

export const F86: Airframe = {
  key: 'f86', insignia: 'star47', scale: 1.0, offset: V(0, 1.35, -5.4), body, post: POST, metal: [0, 1.15], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, y: -0.42, rise: 0.052, thick: 0.1, camber: 0.008, spars: [0.2, 0.68], taut: true, split: true,
    aileron: { x0: 2.9, x1: 5.2, chord: 0.5 }, top: { x: 4.35, f: 0.48, r: 0.42 }, under: { x: 4.35, f: 0.48, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.95, half: 0.5, width: 0.33, depth: 0.8 },
  canopy: {
    frame: shade, blown: true, frames: [2.3, 2.52],
    keys: [
      { z: 1.75, w: 0.18, top: 0.64, mid: 0.48, bot: 0.42, kt: 2.8, kb: 2 }, { z: 2.3, w: 0.38, top: 1.06, mid: 0.48, bot: 0.42, kt: 2.5, kb: 2 },
      { z: 2.95, w: 0.43, top: 1.22, mid: 0.5, bot: 0.44, kt: 2.1, kb: 2 }, { z: 3.7, w: 0.4, top: 1.16, mid: 0.54, bot: 0.46, kt: 2, kb: 2 },
      { z: 4.8, w: 0.14, top: 0.84, mid: 0.64, bot: 0.55, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 10.35, y: 0.42, rudderY: 0.85, post: 10.48, rake: 0.387,
    stab: sharp([0.1, 8.55], [2.05, 10.1], [2.1, 10.338], [0.1, 10.338]),
    elev: sharp([0.45, 10.362], [2.1, 10.362], [2.1, 10.95], [1.95, 11.05], [0.45, 10.75]),
    fin: sharp([7.6, 0.7], [8.9, 1.05], [10.55, 2.95], [11.3, 2.95], [11.22, 2.7], [10.48, 0.84], [10.6, 0.4], [7.6, 0.4]),
    rudder: sharp([10.42, 0.87], [11.16, 2.69], [11.62, 2.69], [11.0, 0.87]),
  },
  retract: { x: 1.3, y: -1.65, z: 5.6, r: 0.34, top: -0.5, door: shade, leg: 0.05, third: { y: -1.72, z: 1.9, r: 0.26, top: -0.55 } },
  muzzles: [-0.02, 0.18].flatMap((y) => [V(-0.55, y, 0.8), V(0.55, y, 0.8)]),
  side: { z: 7.75, y: 0.02, r: 0.32 },
  paint: {
    seed: 1951, tape: ['#c2c8cc', '#c2c8cc'],
    top: (r) => { r.base(METAL); r.rect(4.78, -9, 5.42, 1, BLACK); r.rect(4.88, -9, 5.32, 1, YELLOW); },
    under: (r) => { r.base(METAL); r.rect(4.78, -9, 5.42, 1, BLACK); r.rect(4.88, -9, 5.32, 1, YELLOW); },
    flank: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(1, 0.5); c.lineTo(2.3, 0.6); c.lineTo(2.3, 3); c.lineTo(1, 3); }, { c: '#4d5640', r: 0.75, m: 0 }); // anti-glare panel
      panels(r, [2.0, 3.0, 4.6, 5.1, 6.9, 8.6, 9.7], [-0.35, 0.4]);
      r.rect(5.45, -2, 6.75, 2, BLACK); r.rect(5.58, -2, 6.62, 2, YELLOW);
      r.text('U.S. AIR FORCE', 3.05, 0.02, 0.17, '#1d1e20');
      for (const v of [-0.1, 0.06, 0.22]) r.fill((c) => c.ellipse(1.42, v, 0.24, 0.035, 0, 0, 7), { c: '#191a1c', h: 0.25 }); // gun ports
      r.stain(9.5, 0, 1.2, 0, 0.7, '40,34,28', 0.4);
    },
    metal: (r) => { r.base(METAL); r.rect(0, -3, 0.24, 3, { c: '#dfb32c', r: 0.45, m: 0 }); r.fill((c) => { c.moveTo(0.24, 0.34); c.lineTo(1.3, 0.5); c.lineTo(1.3, 3); c.lineTo(0.24, 3); }, { c: '#4d5640', r: 0.75, m: 0 }); panels(r, [0.95], []); },
    vert: (r) => { r.base(METAL); r.fill((c) => { c.moveTo(7, 1.98); c.lineTo(13, 1.98); c.lineTo(13, 2.42); c.lineTo(7, 2.42); }, YELLOW); r.text('24877', 9.65, 1.35, 0.26, '#1d1e20'); panels(r, [], [1.1]); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, yellow], [0.3, silver], [1.8, shade], [3.4, silver], [5.45, 0x26272a], [5.6, yellow], [6.6, 0x26272a], [6.75, silver], [8.6, shade]],
    wing: [silver, 0xbac1c5], under: shade, tailplane: silver, fin: silver, rudder: [shade],
  },
  fit: (b) => {
    b.blob(0.31, 0.32, 0.02, 'inside', 0, -0.09, -0.005);
    b.fairing([ // radar housing over the intake
      { z: -0.12, w: 0.16, top: 0.29, mid: 0.23, bot: 0.17, kt: 2, kb: 2 }, { z: 0.15, w: 0.27, top: 0.36, mid: 0.22, bot: 0.12, kt: 2, kb: 2 }, { z: 0.9, w: 0.12, top: 0.42, mid: 0.36, bot: 0.3, kt: 2, kb: 2 },
    ], 0x4d5640);
    b.rod(0.38, 0.5, 0x5d5a57, 'z', 0, 0.05, POST + 0.2, 0.4);
    b.rod(0.32, 0.02, 'inside', 'z', 0, 0.05, POST + 0.451);
    b.glow(0, 0.05, POST + 0.47, 0.24);
    b.flame(0, 0.05, POST + 0.48, 1.2, 0.2);
    for (const s of [-1, 1] as const) {
      for (const y of [-0.1, 0.05, 0.2]) b.rod(0.028, 0.3, 'gun', 'z', s * 0.56, y, 1.05);
      b.strut(V(s * 0.72, 0.15, 7.9), V(s * 0.8, 0.13, 8.9), 0.1, shade, 0.4); // air brake
      b.on(s);
      const p = b.at(0, s, 2.75, 0.35, false); // drop tank
      b.box(0.08, 0.36, 1.1, shade, p.x, p.y - 0.14, p.z + 0.1);
      const t = (dz: number, r: number) => ({ z: p.z + dz, w: r, top: p.y - 0.52 + r, mid: p.y - 0.52, bot: p.y - 0.52 - r, kt: 2, kb: 2 });
      b.fairing([t(-1.7, 0.03), t(-1.1, 0.2), t(0, 0.29), t(1.1, 0.24), t(2.1, 0.03)], silver, p.x);
      b.box(0.62, 0.02, 0.3, shade, p.x, p.y - 0.52, p.z + 1.8);
      const q = b.at(0, s, 5.2, 0.05, true);
      b.rod(0.016, 0.9, 'steel', 'z', q.x, q.y, q.z - 0.4);
      b.on(0);
    }
  },
};
