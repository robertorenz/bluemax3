import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';

/**
 * Republic P-47D Thunderbolt (1942): 12.4 m span, 11.0 m long. The biggest
 * single-engined fighter of its war: a deep belly full of turbo ducting,
 * elliptical wings, eight fifties, and the checkerboard cowl of the 78th
 * Fighter Group.
 */
const POST = 9.9;
const METAL = { c: '#b9bec2', r: 0.34, m: 0.65 }, BLACK = '#1f2023', WHITE = '#e8e6dd', RED = '#a92f25';
const silver = 0xb9bfc4, shade = 0xaab1b6;
const body = sections([
  { z: 1.15, w: 0.7, top: 0.7, mid: 0, bot: -0.92, kt: 2, kb: 2 },
  { z: 2.2, w: 0.7, top: 0.74, mid: 0, bot: -1.02, kt: 2, kb: 2.1 },
  { z: 3.8, w: 0.66, top: 0.78, mid: 0, bot: -1.02, kt: 2, kb: 2.2 },
  { z: 5.2, w: 0.58, top: 0.76, mid: 0, bot: -0.92, kt: 2, kb: 2.2 },
  { z: 6.8, w: 0.42, top: 0.62, mid: 0.04, bot: -0.66, kt: 2, kb: 2.1 },
  { z: 8.4, w: 0.23, top: 0.46, mid: 0.1, bot: -0.32, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.34, mid: 0.16, bot: 0, kt: 2, kb: 2 },
]);
const TIP = 6.2, C = 2.95;
const chord = (x: number): number => C * Math.sqrt(Math.max(0, 1 - (x / TIP) ** 2.6));
const lead = (x: number): number => 0.3 * (C - chord(x));
const wingY = (x: number): number => -0.5 + x * 0.09;

export const P47: Airframe = {
  key: 'p47', insignia: 'star43', scale: 0.98, offset: V(0, 1.3, -3.95), body, post: POST, metal: [0.3, 1.6], girth: 1.6, flex: true,
  wings: [{
    chord: C, tip: TIP, lead, trail: (x) => lead(x) + chord(x), y: -0.5, le: 2.4, rise: 0.09, thick: 0.13, camber: 0.012, spars: [0.27, 0.68], ribs: ribsAt(0, 5.4, 0.42), taut: true, split: true,
    aileron: { x0: 3.4, x1: 5.3, chord: 0.42 }, top: { x: 4.45, f: 0.47, r: 0.48 }, under: { x: 4.45, f: 0.47, r: 0.48 }, sheet: 2048,
  }],
  cockpit: { z: 4.55, half: 0.46, width: 0.31, depth: 0.85 },
  canopy: {
    frame: 'alu', blown: true, frames: [4.0, 4.22],
    keys: [
      { z: 3.65, w: 0.2, top: 0.8, mid: 0.64, bot: 0.6, kt: 2.8, kb: 2 }, { z: 4.0, w: 0.33, top: 1.16, mid: 0.62, bot: 0.58, kt: 2.6, kb: 2 },
      { z: 4.55, w: 0.38, top: 1.32, mid: 0.62, bot: 0.58, kt: 2.1, kb: 2 }, { z: 5.2, w: 0.35, top: 1.24, mid: 0.62, bot: 0.56, kt: 2, kb: 2 }, { z: 6.3, w: 0.08, top: 0.76, mid: 0.62, bot: 0.55, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.2, y: 0.28, rudderY: 0.16,
    stab: [[0.03, 7.95, 1], [1.1, 8.1], [2.0, 8.4], [2.45, 8.75], [2.5, 9.188, 1], [0.03, 9.188, 1]],
    elev: [[0.05, 9.212, 1], [2.5, 9.212, 1], [2.35, 9.5], [1.7, 9.7], [0.7, 9.78], [0.15, 9.6, 1]],
    fin: [[6.9, 0.55, 1], [7.9, 0.82], [8.6, 1.4], [9.1, 1.8], [9.5, 1.95], [POST - 0.012, 1.96, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.96, 1], [POST + 0.35, 1.84], [POST + 0.65, 1.4], [POST + 0.75, 0.8], [POST + 0.62, 0.25], [POST + 0.25, 0]],
  },
  retract: { x: 2.05, y: -1.6, z: 2.8, r: 0.4, top: -0.4, door: shade, leg: 0.05, third: { y: -0.62, z: 8.2, r: 0.16, top: -0.1 } },
  muzzles: [2.6, 3.1].flatMap((x) => [V(-x, wingY(x), 2.1), V(x, wingY(x), 2.1)]),
  prop: { radius: 1.98, z: 0.05, blades: 4, tip: 0xc9a227 },
  side: { z: 7.15, y: 0.02, r: 0.3 },
  paint: {
    seed: 47, tape: ['#b9bec2', '#b9bec2'],
    top: (r) => { r.base(METAL); for (let i = 0; i < 5; i++) r.rect(1.85 + i * 0.17, -9, 2.02 + i * 0.17, 1, { c: i % 2 ? BLACK : WHITE }); },
    under: (r) => { r.base(METAL); for (let i = 0; i < 5; i++) r.rect(1.85 + i * 0.17, -9, 2.02 + i * 0.17, 1, { c: i % 2 ? BLACK : WHITE }); },
    flank: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(1.5, 0.5); c.lineTo(4.0, 0.52); c.lineTo(4.0, 3); c.lineTo(1.5, 3); }, { c: '#4d5640', r: 0.7, m: 0 });
      panels(r, [2.2, 3.1, 4.4, 5.4, 6.3, 7.8, 8.7], [-0.4, 0.3]);
      r.text('MX', 5.05, -0.24, 0.5, BLACK); r.text('L', 7.95, -0.1, 0.44, BLACK);
      r.fill((c) => c.ellipse(6.35, -0.42, 0.22, 0.12, 0, 0, 7), { c: '#26282b', h: 0.3 }); // intercooler door
      r.stain(1.9, -0.7, 2.6, 0, 0.2, '26,22,18', 0.45);
    },
    metal: (r) => { // checkerboard round the cowl
      r.base({ c: WHITE, r: 0.4 });
      const q = 0.235;
      for (let i = 0; i < 8; i++) for (let k = -8; k < 8; k++) if ((i + k) % 2) r.rect(i * q, k * q, (i + 1) * q, (k + 1) * q, { c: BLACK, r: 0.4 });
      r.rect(1.42, -3, 1.8, 3, { c: RED, r: 0.45 });
    },
    vert: (r) => { r.base(METAL); r.rect(POST, -0.4, 12, 3, { c: RED, r: 0.45, m: 0 }); r.text('226637', 8.55, 0.95, 0.2, BLACK); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[1.15, 0xa92f25], [1.6, silver], [3.0, shade], [4.6, silver], [6.2, shade], [8.2, silver]],
    wing: [silver, 0xb1b7bc], under: shade, tailplane: silver, fin: silver, rudder: [0xa92f25],
  },
  fit: (b) => {
    b.radial(0.62, 18, 0.72);
    b.turned([[0.5, 0.5], [0.56, 0.36], [0.63, 0.32], [0.7, 0.4], [0.75, 0.65], [0.755, 1.05], [0.72, 1.3]], 'metal');
    b.rod(0.68, 0.01, 'inside', 'z', 0, 0, 1.05);
    b.fairing([ // the oval chin that made it a "jug"
      { z: 0.42, w: 0.36, top: -0.5, mid: -0.72, bot: -0.92, kt: 2, kb: 2 }, { z: 0.9, w: 0.46, top: -0.4, mid: -0.7, bot: -1.0, kt: 2, kb: 2 }, { z: 2.0, w: 0.5, top: -0.3, mid: -0.66, bot: -1.02, kt: 2, kb: 2 },
    ], silver);
    b.blob(0.3, 0.15, 0.02, 'inside', 0, -0.73, 0.42);
    b.rod(0.17, 0.5, 'steel', 'z', 0, 0, 0.34);
    b.turned([[0.02, -0.34], [0.09, -0.3], [0.15, -0.16], [0.16, 0.14]], 'steel', 0, b.props[0]);
    b.rod(0.2, 0.06, 'copper', 'y', 0, -0.72, 7.0); // turbo-supercharger
    b.strut(V(0, 0.75, 5.9), V(0, 1.3, 6.0), 0.018, 'alu', 1.8);
    b.wire(V(0, 1.28, 6.0), V(0, 1.94, 9.8));
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [2.45, 2.7, 2.95, 3.2]) b.rod(0.027, 0.55, 'gun', 'z', s * x, wingY(x) + (x - 2.8) * 0.05, 2.4);
      const p = b.at(0, s, 3.75, 0.4, false);
      b.box(0.09, 0.26, 0.8, shade, p.x, p.y - 0.08, p.z);
      b.blob(0.19, 0.19, 0.75, 0x5c6650, p.x, p.y - 0.36, p.z);
      for (const [w, h] of [[0.42, 0.02], [0.02, 0.42]]) b.box(w, h, 0.26, 0x5c6650, p.x, p.y - 0.36, p.z + 0.7);
      b.on(0);
    }
  },
};
