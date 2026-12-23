import { belly, camo, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Messerschmitt Me 262 A-1a (1944): 12.6 m span, 10.6 m long. Shark-nosed
 * triangular fuselage, 18.5 degrees of sweep, two Jumo 004 turbojets under
 * the wings, and four 30 mm cannon in the nose.
 */
const POST = 9.7, JET = 2.05;
const OLIVE = '#565a3c', GREEN = '#5d7348', SKY = '#a5b2b2';
const body = sections([
  { z: 0, w: 0.04, top: 0.0, mid: -0.06, bot: -0.12, kt: 2, kb: 2 },
  { z: 0.35, w: 0.2, top: 0.14, mid: -0.08, bot: -0.28, kt: 2, kb: 2.2 },
  { z: 1.4, w: 0.42, top: 0.36, mid: -0.12, bot: -0.5, kt: 2, kb: 2.8 },
  { z: 2.8, w: 0.57, top: 0.5, mid: -0.2, bot: -0.62, kt: 1.75, kb: 3.6 },
  { z: 4.2, w: 0.62, top: 0.56, mid: -0.24, bot: -0.65, kt: 1.65, kb: 4 },
  { z: 5.6, w: 0.52, top: 0.58, mid: -0.16, bot: -0.56, kt: 1.65, kb: 3.4 },
  { z: 7.4, w: 0.3, top: 0.46, mid: 0.0, bot: -0.32, kt: 1.8, kb: 2.6 },
  { z: POST, w: 0.05, top: 0.34, mid: 0.16, bot: 0.02, kt: 2, kb: 2 },
]);
const jet = sections([
  { z: 2.3, w: 0.33, top: -0.32, mid: -0.65, bot: -0.98, kt: 2, kb: 2 },
  { z: 3.1, w: 0.43, top: -0.2, mid: -0.63, bot: -1.06, kt: 2.1, kb: 2.1 },
  { z: 4.6, w: 0.44, top: -0.16, mid: -0.6, bot: -1.04, kt: 2.1, kb: 2.1 },
  { z: 5.6, w: 0.35, top: -0.24, mid: -0.58, bot: -0.92, kt: 2, kb: 2 },
  { z: 6.15, w: 0.25, top: -0.33, mid: -0.58, bot: -0.83, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.75, tipChord: 1.1, tip: 6.3, last: 5.85, sweep: 0.325, round: 0.3 });

export const ME262: Airframe = {
  key: 'me262', insignia: 'balken', scale: 1.0, offset: V(0, 1.35, -4.5), body, post: POST, metal: [0, 1.2], girth: 1.2, flex: true,
  wings: [{
    ...W, y: -0.42, le: 3.0, rise: 0.09, thick: 0.11, camber: 0.01, spars: [0.3, 0.7], ribs: ribsAt(0, 5.85, 0.45), taut: true,
    aileron: { x0: 3.7, x1: 5.85, chord: 0.36 }, top: { x: 4.6, f: 0.48, r: 0.46 }, under: { x: 4.6, f: 0.48, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: jet, z0: 2.3, z1: 6.15, x: JET, girth: 0.8 },
  cockpit: { z: 4.0, half: 0.44, width: 0.28, depth: 0.8 },
  canopy: {
    frame: 0x565a3c, frames: [3.45, 3.68, 4.4],
    keys: [
      { z: 3.1, w: 0.17, top: 0.54, mid: 0.4, bot: 0.36, kt: 2.6, kb: 2 }, { z: 3.45, w: 0.28, top: 0.88, mid: 0.36, bot: 0.3, kt: 2.6, kb: 2 },
      { z: 3.95, w: 0.32, top: 1.0, mid: 0.36, bot: 0.3, kt: 2.2, kb: 2 }, { z: 4.4, w: 0.31, top: 0.96, mid: 0.36, bot: 0.3, kt: 2.1, kb: 2 },
      { z: 5.15, w: 0.13, top: 0.62, mid: 0.46, bot: 0.4, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.35, y: 0.85, rudderY: 0.18,
    stab: [[0.03, 8.25, 1], [1.0, 8.7], [1.85, 9.05], [1.98, 9.18], [2.0, 9.338, 1], [0.03, 9.338, 1]],
    elev: [[0.05, 9.362, 1], [2.0, 9.362, 1], [1.98, 9.52], [1.8, 9.6], [0.6, 9.75], [0.18, 9.7, 1]],
    fin: [[7.6, 0.45, 1], [8.4, 0.98], [9.1, 1.7], [9.4, 1.88], [POST - 0.012, 1.92, 1], [POST - 0.012, 0.12, 1]],
    rudder: [[POST + 0.012, 0.05, 1], [POST + 0.012, 1.92, 1], [POST + 0.18, 1.86], [POST + 0.42, 1.3], [POST + 0.6, 0.55], [POST + 0.52, 0.18], [POST + 0.25, 0.04]],
  },
  retract: { x: 1.2, y: -1.55, z: 4.9, r: 0.42, top: -0.5, door: 0xa5b2b2, third: { y: -1.62, z: 1.5, r: 0.33, top: -0.4 } },
  muzzles: [V(-0.16, 0.12, 0.1), V(0.16, 0.12, 0.1)],
  side: { z: 6.6, y: 0.06, r: 0.36 },
  paint: {
    seed: 1946, tape: [GREEN, SKY],
    top: (r) => camo(r, [OLIVE, GREEN], 1.4, 0.7, 5), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [OLIVE, GREEN], 1.4, 0.7, 5);
      belly(r, body, SKY, 0.3);
      speckle(r, [OLIVE, GREEN], 90, 0.11, -0.25, 0.35);
      panels(r, [1.9, 2.9, 5.2, 6.0, 7.3, 8.3], [0.05]);
      r.text('3', 5.75, -0.02, 0.44, '#d6a92c');
      r.rect(7.5, -0.6, 7.68, 0.8, { c: '#d6a92c' }); r.rect(7.68, -0.6, 7.86, 0.8, { c: '#a3301f' }); // home-defence bands
    },
    metal: (r) => { camo(r, [OLIVE, GREEN], 1.4, 0.7, 5); belly(r, body, SKY, 0.2); panels(r, [0.4, 1.15], [0.05]); for (const v of [0.1, 0.22]) r.fill((c) => c.ellipse(0.5, v, 0.13, 0.028, 0, 0, 7), { c: '#1d1e1c', h: 0.25 }); },
    pod: (r) => { camo(r, [OLIVE, GREEN], 1.4, 0.7, 5); belly(r, jet, SKY, 0.3); panels(r, [2.6, 3.4, 4.5, 5.3], [0]); r.stain(5.0, 0, 1.2, 0, 0.5, '26,22,16', 0.5); },
    vert: (r) => { r.base({ c: GREEN, r: 0.6 }); speckle(r, [OLIVE, '#8d9a7c'], 60, 0.12, 0.2, 1.9); }, horiz: (r) => camo(r, [OLIVE, GREEN], 1.0, 0.5, 5),
  },
  low: {
    hull: [[0, 0x60704a], [1.2, 0x5f6344], [2.8, 0x647a4f], [4.2, 0x5f6344], [5.7, 0x647a4f], [7.4, 0x5f6344]], belly: 0xadb9b9,
    pod: [[2.3, 0x5f6344], [3.1, 0x647a4f], [4.6, 0x5f6344], [5.6, 0x77716a]],
    wing: [0x68804f, 0x656a49], under: 0xadb9b9, tailplane: 0x68804f, fin: 0x647a4f, rudder: [0x68804f],
  },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      const x = s * JET;
      b.rod(0.33, 0.03, 'inside', 'z', x, -0.65, 2.33);
      b.blob(0.13, 0.13, 0.3, 'alu', x, -0.65, 2.3); // Riedel starter bullet
      b.rod(0.245, 0.02, 'inside', 'z', x, -0.58, 6.14);
      b.blob(0.13, 0.13, 0.42, 0x4a3c32, x, -0.58, 6.1);
      b.glow(x, -0.58, 6.165, 0.19);
      b.flame(x, -0.58, 6.2, 0.95, 0.15);
      for (const y of [0.12, 0.24]) b.rod(0.03, 0.4, 'gun', 'z', s * (y > 0.2 ? 0.1 : 0.19), y - 0.06, 0.45);
    }
    b.strut(V(0, 0.72, 5.0), V(0, 1.0, 5.1), 0.014, 'steel');
  },
};
