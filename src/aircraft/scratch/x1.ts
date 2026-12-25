import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Bell X-1 "Glamorous Glennis" (1947): 8.5 m span, 9.4 m long. A half-inch
 * bullet with razor-thin wings, a windscreen flush with the nose, and a
 * four-chamber rocket motor in the tail.
 */
const POST = 9.0;
const ORANGE = { c: '#e2701c', r: 0.42 }, orange = 0xe2701c, shade = 0xcc6216, WHITE = '#efe9dc', INK = '#1d1e20';
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 0.5, w: 0.25, top: 0.25, mid: 0, bot: -0.25, kt: 2, kb: 2 },
  { z: 1.3, w: 0.47, top: 0.47, mid: 0, bot: -0.47, kt: 2, kb: 2 },
  { z: 2.5, w: 0.65, top: 0.66, mid: 0, bot: -0.65, kt: 2, kb: 2 },
  { z: 4.0, w: 0.7, top: 0.72, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 6.0, w: 0.64, top: 0.65, mid: 0, bot: -0.62, kt: 2, kb: 2 },
  { z: 7.8, w: 0.43, top: 0.45, mid: 0, bot: -0.4, kt: 2, kb: 2 },
  { z: POST, w: 0.29, top: 0.3, mid: 0, bot: -0.28, kt: 2, kb: 2 },
]);
const W = cranked([[0.4, 3.35], [4.1, 3.72], [4.27, 3.82]], [[0.4, 5.62], [4.1, 4.92], [4.27, 4.85]], 0.42);

export const X1: Airframe = {
  key: 'x1', insignia: 'star47', scale: 1.12, offset: V(0, 1.15, -4.5), body, post: POST, metal: [0, 1.0], girth: 1.2, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: 0.02, thick: 0.08, camber: 0.004, spars: [0.2, 0.72], taut: true, split: true,
    aileron: { x0: 2.4, x1: 3.95, chord: 0.3 }, top: { x: 2.7, f: 0.5, r: 0.42 }, under: { x: 2.7, f: 0.5, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 2.2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 8.75, y: 1.02, rudderY: 0.7, post: 8.85,
    stab: sharp([0.05, 8.02], [1.72, 8.3], [1.74, 8.738], [0.05, 8.738]),
    elev: sharp([0.12, 8.762], [1.74, 8.762], [1.72, 8.98], [0.12, 9.12]),
    fin: sharp([6.2, 0.55], [7.35, 0.85], [8.1, 2.05], [8.838, 2.05], [8.838, 0.3]),
    rudder: sharp([8.862, 0.34], [8.862, 2.05], [9.12, 2.05], [9.35, 0.62], [9.2, 0.34]),
  },
  retract: { x: 0.85, y: -1.25, z: 4.7, r: 0.22, top: -0.5, door: orange, third: { y: -1.28, z: 1.5, r: 0.17, top: -0.35 } },
  muzzles: [V(-0.4, 0.1, 0.9), V(0.4, 0.1, 0.9)],
  side: { z: 6.75, y: 0.04, r: 0.27 },
  paint: {
    seed: 47, tape: ['#e2701c', '#e2701c'],
    top: (r) => r.base(ORANGE), under: (r) => r.base(ORANGE),
    flank: (r) => {
      r.base(ORANGE);
      panels(r, [2.7, 3.4, 5.6, 7.4, 8.2], [0.3]);
      r.text('Glamorous', 1.75, 0.06, 0.2, WHITE); r.text('Glennis', 1.82, -0.22, 0.2, WHITE);
    },
    metal: (r) => { r.base(ORANGE); panels(r, [0.9], []); },
    vert: (r) => { r.base(ORANGE); r.text('6062', 8.3, 1.5, 0.27, INK); panels(r, [], [0.95]); },
    horiz: (r) => r.base(ORANGE),
  },
  low: {
    hull: [[0, orange], [1.0, shade], [2.5, orange], [4.0, shade], [6.0, orange], [7.8, shade]],
    wing: [orange, shade], under: shade, tailplane: orange, fin: orange, rudder: [shade],
  },
  fit: (b) => {
    // Windscreen panes let into the curve of the nose.
    const skin = (z: number, t: number) => { const s = body(z), r = s.w + 0.012; return V(r * Math.sin(t), r * Math.cos(t) * (s.top / s.w), z); };
    const glass = (z0: number, z1: number, t0: number, t1: number) => Array.from({ length: 6 }, (_, k) => {
      const i = k % 3, j = k > 2 ? 1 : 0, z = (n: number) => z0 + ((z1 - z0) * n) / 3, t = (n: number) => t0 + ((t1 - t0) * n) / 2;
      return [[skin(z(i), t(j)), skin(z(i + 1), t(j)), skin(z(i + 1), t(j + 1))], [skin(z(i), t(j)), skin(z(i + 1), t(j + 1)), skin(z(i), t(j + 1))]];
    }).flat();
    b.facets([...glass(1.25, 2.05, 0.04, 0.52), ...glass(1.35, 2.15, 0.58, 1.0)], 0x1f2930);
    b.rod(0.016, 1.5, 'steel', 'z', 0, 0, -0.7);
    b.box(0.18, 0.012, 0.05, 'steel', 0, 0, -0.9);
    b.fairing([ // spine fairing that carries the plumbing over the tank
      { z: 2.4, w: 0.04, top: 0.68, mid: 0.6, bot: 0.55, kt: 2, kb: 2 }, { z: 3.4, w: 0.12, top: 0.82, mid: 0.66, bot: 0.55, kt: 2.4, kb: 2 }, { z: 6.4, w: 0.1, top: 0.72, mid: 0.56, bot: 0.45, kt: 2.4, kb: 2 }, { z: 7.4, w: 0.04, top: 0.62, mid: 0.5, bot: 0.4, kt: 2, kb: 2 },
    ], shade);
    // ---- XLR11: four chambers
    b.rod(0.28, 0.05, 'gun', 'z', 0, 0.01, POST + 0.01);
    for (const [x, y] of [[-0.12, 0.13], [0.12, 0.13], [-0.12, -0.11], [0.12, -0.11]]) {
      b.rod(0.07, 0.3, 0x5d5a57, 'z', x, y, POST + 0.14, 0.095);
      b.rod(0.08, 0.02, 'inside', 'z', x, y, POST + 0.285);
      b.glow(x, y, POST + 0.3, 0.065);
      b.flame(x, y, POST + 0.3, 2.1, 0.085);
    }
    for (const s of [-1, 1] as const) {
      b.on(s);
      const p = b.at(0, s, 3.9, 0, true);
      b.rod(0.012, 0.8, 'steel', 'z', p.x, p.y, p.z - 0.35);
      b.on(0);
    }
  },
};
