import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Boeing P-26A Peashooter (1932): 8.52 m span, 7.19 m long. All metal but
 * still wire-braced, with trousered wheels, an open cockpit and a tall
 * headrest. Pre-war Air Corps blue and yellow.
 */
const POST = 5.95;
const BLUE = '#2b5680', YELLOW = '#d9ab2e';
const body = sections([
  { z: 0.45, w: 0.52, top: 0.52, mid: 0, bot: -0.52, kt: 2, kb: 2 },
  { z: 1.0, w: 0.54, top: 0.56, mid: 0, bot: -0.6, kt: 2.1, kb: 2.2 },
  { z: 2.0, w: 0.5, top: 0.62, mid: 0, bot: -0.6, kt: 2.1, kb: 2.3 },
  { z: 2.75, w: 0.45, top: 0.68, mid: 0.02, bot: -0.55, kt: 2, kb: 2.3 },
  { z: 3.2, w: 0.4, top: 0.8, mid: 0.04, bot: -0.5, kt: 1.6, kb: 2.3 },
  { z: 4.2, w: 0.26, top: 0.52, mid: 0.08, bot: -0.32, kt: 1.8, kb: 2.2 },
  { z: POST, w: 0.04, top: 0.26, mid: 0.12, bot: -0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 1.95, tipChord: 1.35, tip: 4.26, last: 3.55, sweep: 0.05, round: 0.48 });

export const P26: Airframe = {
  key: 'p26', insignia: 'star30', scale: 1.15, offset: V(0, 1.18, -2.45), body, post: POST, metal: [0.45, 1.05], girth: 1.12,
  wings: [{
    ...W, y: -0.42, le: 1.05, rise: 0.07, thick: 0.13, camber: 0.015, spars: [0.15, 0.6], ribs: ribsAt(0, 3.55, 0.36), taut: true,
    aileron: { x0: 2.1, x1: 3.55, chord: 0.36 }, top: { x: 3.1, f: 0.45, r: 0.58 }, under: { x: 3.1, f: 0.45, r: 0.58 }, sheet: 2048,
  }],
  cockpit: { z: 2.65, half: 0.36, width: 0.27 },
  tail: {
    hingeZ: 5.55, y: 0.2, rudderY: 0.12,
    stab: [[0.03, 4.7, 1], [0.6, 4.78], [1.1, 5.0], [1.42, 5.3], [1.46, 5.538, 1], [0.03, 5.538, 1]],
    elev: [[0.05, 5.562, 1], [1.46, 5.562, 1], [1.38, 5.82], [1.1, 5.98], [0.5, 6.02], [0.12, 5.85, 1]],
    fin: [[4.85, 0.34, 1], [5.1, 0.75], [5.45, 1.08], [5.75, 1.18], [POST - 0.012, 1.2, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.2, 1], [POST + 0.2, 1.14], [POST + 0.4, 0.9], [POST + 0.48, 0.5], [POST + 0.38, 0.14], [POST + 0.2, 0]],
  },
  muzzles: [V(-0.3, 0.1, 0.1), V(0.3, 0.1, 0.1)],
  prop: { radius: 1.38, z: -0.05, blades: 2 },
  paint: {
    seed: 1932, tape: ['#c79a24', '#c79a24'],
    top: (r) => r.base({ c: YELLOW, r: 0.45 }), under: (r) => r.base({ c: YELLOW, r: 0.45 }),
    flank: (r) => {
      r.base({ c: BLUE, r: 0.42 });
      for (const z of [1.7, 2.3, 3.3, 3.9, 4.6, 5.2]) { r.seam((c) => { c.moveTo(z, -1.2); c.lineTo(z, 1.2); }); r.screws(z + 0.03, -1.1, z + 0.03, 1.1, 0.06); }
      for (const v of [-0.3, 0.25]) r.seam((c) => { c.moveTo(1, v); c.lineTo(POST, v * 0.4); });
      r.fill((c) => { c.moveTo(1.0, 0.1); c.lineTo(3.1, 0.02); c.lineTo(1.0, -0.06); }, { c: YELLOW });
      r.text('U.S.ARMY', 4.15, 0.02, 0.17, '#e9e4d6');
    },
    metal: (r) => { r.base({ c: BLUE, r: 0.42 }); r.screws(0.98, -1, 0.98, 1); },
    vert: (r) => {
      r.base({ c: YELLOW, r: 0.5 });
      r.rect(POST, -0.2, POST + 0.17, 1.4, { c: '#24406f' });
      for (let i = 0; i < 13; i++) r.rect(POST + 0.17, i * 0.095, POST + 0.6, (i + 1) * 0.095, { c: i % 2 ? '#e9e4d6' : '#b0352a' });
    },
    horiz: (r) => r.base({ c: YELLOW, r: 0.5 }),
  },
  low: {
    hull: [[0.45, 0x2b5680], [1.05, 0x30608f], [2.1, 0x2b5680], [3.2, 0x30608f], [4.2, 0x2b5680]],
    wing: [0xe0b236], under: 0xd9ab2e, tailplane: 0xe0b236, fin: 0xe0b236, rudder: [0x24406f, 0xe9e4d6, 0xb0352a],
  },
  fit: (b) => {
    // Townend ring round an exposed nine-cylinder Wasp.
    b.radial(0.56, 9, 0.24);
    b.turned([[0.6, 0.06], [0.63, 0], [0.665, 0.02], [0.685, 0.12], [0.675, 0.3], [0.64, 0.42]], 0xd9ab2e);
    b.rod(0.5, 0.01, 'inside', 'z', 0, 0, 0.44);
    b.rod(0.12, 0.3, 'steel', 'z', 0, 0, 0.06);
    for (const s of [-1, 1] as const) {
      b.fairing([
        { z: 0.72, w: 0.03, top: -0.92, mid: -1.0, bot: -1.08, kt: 2, kb: 2 }, { z: 0.95, w: 0.15, top: -0.62, mid: -1.0, bot: -1.26, kt: 2.2, kb: 2.2 },
        { z: 1.35, w: 0.175, top: -0.42, mid: -0.95, bot: -1.32, kt: 2.4, kb: 2.2 }, { z: 1.9, w: 0.14, top: -0.4, mid: -0.85, bot: -1.16, kt: 2.4, kb: 2 },
        { z: 2.6, w: 0.02, top: -0.45, mid: -0.7, bot: -0.85, kt: 2, kb: 2 },
      ], 0x2b5680, s * 0.92);
      b.wheel(s * 0.92, -1.2, 1.3, 0.34, 0x2b5680);
      // Landing wires to the cowl, flying wires to the spats: a metal monoplane that still needed bracing.
      for (const f of [0.15, 0.6]) {
        const z = 1.05 + 1.9 * f;
        b.wire(V(s * 0.44, 0.35, z), b.at(0, s, 2.6, f, true));
        b.wire(V(s * 0.98, -1.0, z), b.at(0, s, 2.6, f, false));
        b.wire(V(-s * 0.8, -0.95, z), V(s * 0.3, -0.5, z));
      }
      b.rod(0.02, 0.5, 'gun', 'z', s * 0.3, 0.12, 0.3);
    }
    b.strut(V(0, -0.15, 5.2), V(0, -0.42, 5.55), 0.03, 'steel', 1.4);
    b.wheel(0, -0.46, 5.6, 0.12, 0x3b3f44);
  },
};
