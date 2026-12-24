import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Mikoyan-Gurevich MiG-15bis (1949): 10.1 m span, 10.1 m long. A stubby barrel
 * with a divided nose intake, fenced swept wings set at mid height, and the
 * tailplane perched high on an enormous fin. Bare metal with a red nose.
 */
const POST = 8.15;
const METAL = { c: '#b9c0c5', r: 0.36, m: 0.55 }, RED = { c: '#b02c22', r: 0.45, m: 0 };
const silver = 0xbcc4c9, shade = 0xaab2b8, red = 0xb02c22;
const body = sections([
  { z: 0, w: 0.42, top: 0.42, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: 0.4, w: 0.54, top: 0.54, mid: 0, bot: -0.54, kt: 2, kb: 2 },
  { z: 1.6, w: 0.68, top: 0.68, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 3.2, w: 0.74, top: 0.76, mid: 0, bot: -0.76, kt: 2, kb: 2 },
  { z: 5.0, w: 0.72, top: 0.76, mid: 0, bot: -0.72, kt: 2, kb: 2 },
  { z: 6.8, w: 0.58, top: 0.62, mid: 0, bot: -0.56, kt: 2, kb: 2 },
  { z: POST, w: 0.4, top: 0.42, mid: 0, bot: -0.38, kt: 2, kb: 2 },
]);
const W = cranked([[0, 2.35], [5.05, 6.2]], [[0, 5.75], [1.2, 5.75], [5.05, 7.75]], 0.42);

export const MIG15: Airframe = {
  key: 'mig15', insignia: 'soviet', scale: 1.1, offset: V(0, 1.4, -5.1), body, post: POST, metal: [0, 1.0], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, y: 0.02, rise: -0.035, thick: 0.1, camber: 0.006, spars: [0.2, 0.7], taut: true,
    aileron: { x0: 2.9, x1: 4.7, chord: 0.45 }, top: { x: 3.75, f: 0.46, r: 0.5 }, under: { x: 3.75, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  cockpit: { z: 2.45, half: 0.46, width: 0.32, depth: 0.8 },
  canopy: {
    frame: shade, blown: true, frames: [1.95, 2.15, 2.9],
    keys: [
      { z: 1.5, w: 0.18, top: 0.7, mid: 0.54, bot: 0.48, kt: 2.8, kb: 2 }, { z: 1.95, w: 0.35, top: 1.04, mid: 0.54, bot: 0.48, kt: 2.5, kb: 2 },
      { z: 2.45, w: 0.4, top: 1.18, mid: 0.56, bot: 0.5, kt: 2.1, kb: 2 }, { z: 3.0, w: 0.37, top: 1.1, mid: 0.58, bot: 0.5, kt: 2, kb: 2 },
      { z: 3.9, w: 0.12, top: 0.8, mid: 0.64, bot: 0.55, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.5, y: 1.95, rudderY: 0.6, post: 8.53, rake: 0.541,
    stab: sharp([0.05, 8.05], [1.85, 9.3], [1.88, 9.488], [0.05, 9.488]),
    elev: sharp([0.08, 9.512], [1.88, 9.512], [1.88, 9.85], [1.75, 9.92], [0.08, 9.8]),
    fin: sharp([5.3, 0.55], [6.3, 0.95], [8.6, 3.05], [9.9, 3.05], [9.84, 2.82], [8.53, 0.62], [8.3, 0.3], [5.3, 0.3]),
    rudder: sharp([8.47, 0.62], [9.78, 2.81], [10.2, 2.81], [9.15, 0.62]),
  },
  retract: { x: 1.75, y: -1.42, z: 4.55, r: 0.32, top: -0.05, door: shade, leg: 0.05, third: { y: -1.5, z: 1.3, r: 0.24, top: -0.5 } },
  muzzles: [V(-0.24, -0.62, 0.75), V(0.24, -0.62, 0.75)],
  rudderMark: { z: 8.35, y: 2.05, r: 0.36 },
  side: { z: 6.6, y: 0.02, r: 0.36 },
  paint: {
    seed: 15, tape: ['#b9c0c5', '#b9c0c5'],
    top: (r) => { r.base(METAL); r.rect(4.72, -9, 6, 1, RED); }, under: (r) => { r.base(METAL); r.rect(4.72, -9, 6, 1, RED); },
    flank: (r) => {
      r.base(METAL);
      panels(r, [1.5, 3.1, 4.35, 5.9, 7.2], [-0.35, 0.35]);
      r.line((c) => { c.moveTo(4.4, -3); c.lineTo(4.4, 3); }, 0.022, { c: '#3a4046', h: 0.3 }); // tail section break
      r.text('721', 1.35, -0.2, 0.52, '#b02c22');
      r.stain(7.3, 0, 0.9, 0, 0.6, '40,34,28', 0.5);
    },
    metal: (r) => { r.base(METAL); r.rect(0, -3, 0.62, 3, RED); panels(r, [0.98], []); },
    vert: (r) => { r.base(METAL); r.rect(5, 2.55, 11, 4, RED); panels(r, [], [1.2, 1.9]); },
    horiz: (r) => { r.base(METAL); r.rect(1.55, -12, 3, 0, RED); },
  },
  low: {
    hull: [[0, red], [0.6, silver], [1.6, shade], [3.2, silver], [5.0, shade], [7.1, silver]],
    wing: [silver, 0xb3bbc1], under: shade, tailplane: silver, fin: silver, rudder: [red],
  },
  fit: (b) => {
    b.rod(0.37, 0.02, 'inside', 'z', 0, 0, -0.002);
    b.box(0.09, 0.74, 0.2, red, 0, 0, 0.07); // splitter
    b.blob(0.1, 0.07, 0.12, 'glass', 0, 0.4, -0.01);
    b.rod(0.36, 0.3, 0x5d5a57, 'z', 0, 0.02, POST + 0.12, 0.38);
    b.rod(0.31, 0.02, 'inside', 'z', 0, 0.02, POST + 0.275);
    b.glow(0, 0.02, POST + 0.29, 0.23);
    b.flame(0, 0.02, POST + 0.3, 1.2, 0.2);
    b.blob(0.09, 0.09, 0.55, shade, 0, 1.96, 8.3); // bullet where the tailplane meets the fin
    for (const s of [-1, 1] as const) {
      b.fairing([ // cannon blisters under the chin
        { z: 0.8, w: 0.07, top: -0.48, mid: -0.58, bot: -0.66, kt: 2, kb: 2 }, { z: 1.5, w: 0.1, top: -0.5, mid: -0.64, bot: -0.76, kt: 2, kb: 2 }, { z: 2.4, w: 0.03, top: -0.6, mid: -0.68, bot: -0.74, kt: 2, kb: 2 },
      ], shade, s * 0.24);
      b.rod(0.035, 0.6, 'gun', 'z', s * 0.24, -0.61, 1.0);
      b.on(s);
      for (const x of [1.75, 3.1]) { // wing fences, following the chord
        const [p, q] = [b.at(0, s, x, 0.06, true), b.at(0, s, x, 0.88, true)];
        b.strut(p.setY(p.y + 0.05), q.setY(q.y + 0.05), 0.013, shade);
        b.strut(p.clone().setY(p.y + 0.06), q.clone().setY(q.y + 0.06), 0.013, shade);
      }
      const p = b.at(0, s, 2.5, 0.45, false); // slipper tank
      const t = (dz: number, r: number) => ({ z: p.z + dz, w: r, top: p.y - 0.16 + r, mid: p.y - 0.16, bot: p.y - 0.16 - r, kt: 2, kb: 2 });
      b.fairing([t(-1.6, 0.03), t(-0.9, 0.18), t(0, 0.24), t(1.0, 0.17), t(1.7, 0.03)], shade, p.x);
      b.on(0);
    }
  },
};
