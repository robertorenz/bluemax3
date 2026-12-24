import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, shark, sharkArt, spinner, tapered } from './parts';

/**
 * Curtiss P-40B (1941): 11.38 m span, 9.66 m long, in the shark mouth and
 * Chinese suns of the American Volunteer Group, the Flying Tigers.
 */
const POST = 8.25;
const OLIVE = '#5d6843', EARTH = '#84704e', GREY = '#a7aca8';
const body = sections([
  { z: 0, w: 0.32, top: 0.31, mid: -0.03, bot: -0.42, kt: 2, kb: 2.2 },
  { z: 0.5, w: 0.38, top: 0.37, mid: -0.05, bot: -0.7, kt: 2.2, kb: 2.3 },
  { z: 1.3, w: 0.43, top: 0.42, mid: -0.04, bot: -0.8, kt: 2.4, kb: 2.4 },
  { z: 2.4, w: 0.46, top: 0.48, mid: 0, bot: -0.7, kt: 2.3, kb: 2.5 },
  { z: 3.5, w: 0.46, top: 0.55, mid: 0, bot: -0.66, kt: 2.1, kb: 2.5 },
  { z: 4.6, w: 0.41, top: 0.7, mid: 0.02, bot: -0.56, kt: 1.8, kb: 2.4 },
  { z: 5.9, w: 0.28, top: 0.52, mid: 0.06, bot: -0.38, kt: 2, kb: 2.2 },
  { z: 7.2, w: 0.15, top: 0.38, mid: 0.1, bot: -0.18, kt: 2, kb: 2 },
  { z: POST, w: 0.045, top: 0.29, mid: 0.14, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.72, tipChord: 1.35, tip: 5.69, last: 5.0, sweep: 0.06, round: 0.45 });

export const P40: Airframe = {
  key: 'p40', insignia: 'china', scale: 0.967, offset: V(0, 1.17, -3.35), body, post: POST, metal: [0, 1.7], girth: 1.2, flex: true,
  wings: [{
    ...W, y: -0.52, le: 2.0, rise: 0.1, thick: 0.135, camber: 0.012, spars: [0.3, 0.66], ribs: ribsAt(0, 5.0, 0.42), taut: true,
    aileron: { x0: 3.2, x1: 5.0, chord: 0.42 }, top: { x: 4.1, f: 0.48, r: 0.6 }, under: { x: 4.1, f: 0.48, r: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.43, width: 0.28, depth: 0.8 },
  canopy: {
    frame: 0x5d6843, frames: [3.2, 3.42, 3.8, 4.2],
    keys: [
      { z: 2.95, w: 0.2, top: 0.56, mid: 0.42, bot: 0.4, kt: 3, kb: 2 }, { z: 3.25, w: 0.3, top: 0.92, mid: 0.4, bot: 0.37, kt: 3, kb: 2 },
      { z: 3.75, w: 0.32, top: 1.0, mid: 0.4, bot: 0.37, kt: 2.6, kb: 2 }, { z: 4.2, w: 0.31, top: 0.96, mid: 0.4, bot: 0.37, kt: 2.4, kb: 2 },
      { z: 4.95, w: 0.16, top: 0.7, mid: 0.5, bot: 0.45, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.65, y: 0.2, rudderY: 0.14,
    stab: [[0.03, 6.75, 1], [0.8, 6.9], [1.5, 7.12], [1.85, 7.38], [1.92, 7.638, 1], [0.03, 7.638, 1]],
    elev: [[0.05, 7.662, 1], [1.92, 7.662, 1], [1.82, 7.9], [1.4, 8.06], [0.6, 8.14], [0.14, 8.0, 1]],
    fin: [[6.95, 0.4, 1], [7.3, 0.75], [7.7, 1.15], [8.0, 1.34], [POST - 0.012, 1.38, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.38, 1], [POST + 0.24, 1.32], [POST + 0.52, 1.0], [POST + 0.64, 0.55], [POST + 0.52, 0.16], [POST + 0.2, -0.02]],
  },
  retract: { x: 1.25, y: -1.45, z: 2.35, r: 0.37, top: -0.5, door: 0xa7aca8, third: { y: -0.38, z: 7.1, r: 0.15, top: -0.1 } },
  muzzles: [V(-0.17, 0.45, 0.7), V(0.17, 0.45, 0.7), V(-2.4, -0.28, 1.8), V(2.4, -0.28, 1.8)],
  prop: { radius: 1.6, z: -0.2, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1942, tape: [OLIVE, GREY],
    top: (r) => camo(r, [OLIVE, EARTH], 1.5, 0.6, 3), under: (r) => r.base({ c: GREY, r: 0.6 }),
    flank: (r) => {
      camo(r, [OLIVE, EARTH], 1.5, 0.6, 3);
      belly(r, body, GREY, 0.26);
      panels(r, [2.3, 3.0, 4.7, 5.5, 6.4, 7.1], [-0.1]);
      r.rect(5.75, -1, 5.93, 1, { c: '#e9e4d6' });
      r.text('47', 5.3, -0.12, 0.42, '#e9e4d6');
      r.text('P-8127', 7.35, -0.02, 0.1, '#1d1e1a');
    },
    metal: (r) => { camo(r, [OLIVE, EARTH], 1.5, 0.6, 3); belly(r, body, GREY, 0.26); panels(r, [0.06, 1.66], [0.2]); shark(r); },
    vert: (r) => camo(r, [OLIVE, EARTH], 1.3, 0.5, 3), horiz: (r) => camo(r, [OLIVE, EARTH], 1.1, 0.5, 1),
  },
  low: {
    hull: [[0, 0x66724a], [1.7, 0x8c7753], [2.9, 0x66724a], [4.3, 0x8c7753], [5.7, 0x66724a], [7.0, 0x8c7753]], belly: 0xafb4b0,
    art: sharkArt([0, 1.7]),
    wing: [0x6d794f, 0x8c7753], under: 0xafb4b0, tailplane: 0x6d794f, fin: 0x66724a, rudder: [0x6d794f],
  },
  fit: (b) => {
    b.turned(spinner(0.32, 0.55, 0.2), 0x9c2c22, 0, b.props[0]);
    exhausts(b, 0.95, 6, 0.19, (z) => 0.38 + z * 0.02, 0.17);
    // Chin intake mouth.
    b.box(0.42, 0.26, 0.02, 'inside', 0, -0.5, 0.2);
    b.fairing([
      { z: 0.9, w: 0.1, top: 0.52, mid: 0.4, bot: 0.35, kt: 2.4, kb: 2 }, { z: 1.6, w: 0.11, top: 0.54, mid: 0.4, bot: 0.35, kt: 2.4, kb: 2 }, { z: 2.6, w: 0.04, top: 0.5, mid: 0.44, bot: 0.4, kt: 2, kb: 2 },
    ], 0x5d6843);
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.8, 'gun', 'z', s * 0.17, 0.45, 1.25);
      b.on(s);
      b.fairing([ // main gear knuckle fairing
        { z: 1.75, w: 0.04, top: -0.35, mid: -0.45, bot: -0.55, kt: 2, kb: 2 }, { z: 2.2, w: 0.16, top: -0.3, mid: -0.46, bot: -0.66, kt: 2, kb: 2 }, { z: 3.6, w: 0.05, top: -0.36, mid: -0.44, bot: -0.54, kt: 2, kb: 2 },
      ], 0x9da39e, s * 1.25);
      for (const x of [2.25, 2.5]) b.rod(0.022, 0.5, 'gun', 'z', s * x, -0.52 + x * 0.1, 2.05);
      b.on(0);
    }
  },
};
