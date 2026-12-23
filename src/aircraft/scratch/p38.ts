import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections, type Pt } from './kit';
import { spinner, tapered } from './parts';

/**
 * Lockheed P-38 Lightning (1941): 15.85 m span, 11.53 m long. A gondola for
 * the pilot and guns between two turbocharged Allison booms, joined by a
 * single tailplane with oval fins at each end.
 */
const POST = 5.5, BOOM = 2.44, TAIL = 10.75;
const OD = '#5b6044', GREY = '#8f9494';
const body = sections([
  { z: 0, w: 0.05, top: 0.06, mid: 0, bot: -0.06, kt: 2, kb: 2 },
  { z: 0.35, w: 0.26, top: 0.24, mid: 0, bot: -0.27, kt: 2, kb: 2 },
  { z: 1.3, w: 0.42, top: 0.42, mid: 0, bot: -0.44, kt: 2.1, kb: 2.1 },
  { z: 2.4, w: 0.47, top: 0.52, mid: 0, bot: -0.5, kt: 2.1, kb: 2.2 },
  { z: 3.5, w: 0.44, top: 0.54, mid: 0, bot: -0.46, kt: 2, kb: 2.1 },
  { z: 4.6, w: 0.28, top: 0.34, mid: 0.02, bot: -0.28, kt: 2, kb: 2 },
  { z: POST, w: 0.03, top: 0.08, mid: 0.04, bot: 0, kt: 2, kb: 2 },
]);
const boom = sections([
  { z: 0.95, w: 0.34, top: 0.34, mid: 0, bot: -0.34, kt: 2, kb: 2 },
  { z: 1.7, w: 0.4, top: 0.4, mid: 0, bot: -0.56, kt: 2.2, kb: 2.3 },
  { z: 2.7, w: 0.4, top: 0.42, mid: 0, bot: -0.54, kt: 2.2, kb: 2.3 },
  { z: 4.2, w: 0.37, top: 0.42, mid: 0.02, bot: -0.42, kt: 2.1, kb: 2.2 },
  { z: 6.5, w: 0.3, top: 0.36, mid: 0.06, bot: -0.26, kt: 2, kb: 2 },
  { z: 8.8, w: 0.18, top: 0.28, mid: 0.1, bot: -0.1, kt: 2, kb: 2 },
  { z: TAIL, w: 0.06, top: 0.2, mid: 0.12, bot: 0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.95, tipChord: 1.0, tip: 7.925, last: 7.1, sweep: 0.09, round: 0.45 });
const oval = (sign: 1 | -1): Pt[] => [[TAIL - 0.75, 0.12, 1], [TAIL - 0.7, 0.12 + sign * 0.3], [TAIL - 0.45, 0.12 + sign * 0.68], [TAIL - 0.2, 0.12 + sign * 0.82], [TAIL - 0.012, 0.12 + sign * 0.85, 1], [TAIL - 0.012, 0.12, 1]];

export const P38: Airframe = {
  key: 'p38', insignia: 'star42', scale: 0.984, offset: V(0, 1.2, -3.7), body, post: POST, metal: [0, 1.15], girth: 1.1, flex: true,
  wings: [{
    ...W, y: -0.05, le: 2.3, rise: 0.1, thick: 0.135, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 7.1, 0.5), taut: true, split: true, cuts: [2.0, 2.85],
    aileron: { x0: 4.7, x1: 7.0, chord: 0.38 }, top: { x: 5.7, f: 0.48, r: 0.55 }, under: { x: 5.7, f: 0.48, r: 0.55 }, sheet: 2048,
  }],
  pod: { at: boom, z0: 0.95, z1: TAIL, x: BOOM, girth: 0.95 },
  cockpit: { z: 2.55, half: 0.45, width: 0.3, depth: 0.75 },
  canopy: {
    frame: 0x5b6044, frames: [2.0, 2.2, 2.75, 3.1],
    keys: [
      { z: 1.65, w: 0.2, top: 0.5, mid: 0.36, bot: 0.34, kt: 2.8, kb: 2 }, { z: 2.0, w: 0.33, top: 0.86, mid: 0.34, bot: 0.3, kt: 2.6, kb: 2 },
      { z: 2.55, w: 0.36, top: 1.0, mid: 0.36, bot: 0.32, kt: 2.3, kb: 2 }, { z: 3.1, w: 0.33, top: 0.92, mid: 0.38, bot: 0.34, kt: 2.1, kb: 2 },
      { z: 4.0, w: 0.1, top: 0.55, mid: 0.4, bot: 0.35, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 10.3, y: 0.12, rudderY: 0.12, post: TAIL, twin: BOOM,
    stab: [[0, 9.6, 1], [2.9, 9.6], [3.2, 9.75], [3.28, 10.288, 1], [0, 10.288, 1]],
    elev: [[0, 10.312, 1], [2.32, 10.312, 1], [2.32, 10.62, 1], [0, 10.62, 1]],
    fin: oval(1), keel: oval(-1),
    rudder: [[TAIL + 0.012, -0.72, 1], [TAIL + 0.012, 0.96, 1], [TAIL + 0.25, 0.88], [TAIL + 0.45, 0.55], [TAIL + 0.5, 0.12], [TAIL + 0.45, -0.31], [TAIL + 0.25, -0.64]],
  },
  retract: { x: BOOM, y: -1.5, z: 3.5, r: 0.36, top: -0.35, door: 0x8f9494, third: { y: -1.52, z: 1.2, r: 0.3, top: -0.35 } },
  muzzles: [V(-0.1, 0.12, -0.15), V(0.1, 0.12, -0.15), V(0, -0.02, -0.2)],
  prop: { radius: 1.75, z: 0.75, x: BOOM, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 1943, tape: [OD, GREY],
    top: (r) => r.base({ c: OD, r: 0.68 }), under: (r) => r.base({ c: GREY, r: 0.62 }),
    flank: (r) => { r.base({ c: OD, r: 0.68 }); belly(r, body, GREY, 0.2); panels(r, [1.7, 3.4, 4.1, 4.8], [-0.12]); r.text('MARGE', 1.75, 0.0, 0.15, '#d9b04a'); },
    metal: (r) => { r.base({ c: OD, r: 0.6 }); belly(r, body, GREY, 0.2); panels(r, [0.42, 1.1], [0.1]); },
    pod: (r) => {
      r.base({ c: OD, r: 0.68 });
      belly(r, boom, GREY, 0.2);
      panels(r, [1.5, 2.4, 3.9, 5.2, 6.2, 7.2, 8.2, 9.2], [-0.08]);
      const star = 7.7;
      r.fill((c) => c.arc(star, 0, 0.22, 0, 7), { c: '#24406f' });
      r.fill((c) => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.082 : 0.215; c.lineTo(star + q * Math.cos(a), q * Math.sin(a)); } }, { c: '#e9e4d6' });
      r.stain(4.4, 0.36, 2.6, -0.05, 0.16, '30,26,20', 0.5);
    },
    vert: (r) => { r.base({ c: OD, r: 0.68 }); r.text('267', TAIL - 0.3, 0.4, 0.14, '#d9b04a'); }, horiz: (r) => r.base({ c: OD, r: 0.68 }),
  },
  low: {
    hull: [[0, 0x666c4d], [1.15, 0x5f6547], [2.4, 0x666c4d], [3.6, 0x5f6547]], belly: 0x989d9d,
    pod: [[0.95, 0x666c4d], [1.7, 0x5f6547], [2.7, 0x666c4d], [4.2, 0x5f6547], [6.5, 0x666c4d], [8.8, 0x5f6547]],
    wing: [0x6a7050, 0x646a4b], under: 0x989d9d, tailplane: 0x6a7050, fin: 0x646a4b, rudder: [0x6a7050],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.34, 0.65, 0.2), 0x9c2c22, 0, p);
    for (const [x, y] of [[-0.12, 0.1], [0.12, 0.1], [-0.06, 0.2], [0.06, 0.2]]) b.rod(0.024, 0.55, 'gun', 'z', x, y, 0.12);
    b.rod(0.034, 0.75, 'gun', 'z', 0, -0.03, -0.15);
    for (const s of [-1, 1] as const) {
      const x = s * BOOM;
      b.fairing([ // chin radiators
        { z: 1.05, w: 0.24, top: -0.2, mid: -0.42, bot: -0.6, kt: 3, kb: 2.6 }, { z: 1.7, w: 0.29, top: -0.2, mid: -0.45, bot: -0.68, kt: 3, kb: 2.6 }, { z: 2.6, w: 0.24, top: -0.3, mid: -0.46, bot: -0.6, kt: 3, kb: 2.6 },
      ], 0x8f9494, x);
      b.box(0.4, 0.26, 0.02, 'inside', x, -0.42, 1.04);
      b.blob(0.2, 0.09, 0.55, 0x5b6044, x, 0.42, 4.2); // turbo-supercharger
      b.rod(0.16, 0.05, 'copper', 'y', x, 0.52, 4.3);
      for (const q of [-1, 1]) {
        b.fairing([
          { z: 5.5, w: 0.13, top: 0.22, mid: 0.05, bot: -0.14, kt: 3, kb: 3 }, { z: 6.1, w: 0.15, top: 0.24, mid: 0.05, bot: -0.16, kt: 3, kb: 3 }, { z: 7.0, w: 0.05, top: 0.16, mid: 0.06, bot: -0.06, kt: 2, kb: 2 },
        ], 0x5b6044, x + q * 0.31);
        b.box(0.2, 0.26, 0.02, 'inside', x + q * 0.32, 0.04, 5.49);
      }
    }
  },
};
