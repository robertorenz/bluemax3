import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { merlinPod, pane, spinner, tapered } from './parts';

/**
 * de Havilland Mosquito FB VI (1942): 16.5 m span, 12.5 m long. The "Wooden
 * Wonder": a smooth ply body, two Merlins set well forward, two crew side by
 * side, four cannon and four machine-guns in the nose, and invasion stripes.
 */
const POST = 11.7, ENG = 2.45, LE = 3.35, Y = -0.05, RISE = 0.06;
const GREY = '#87919a', GREEN = '#5f7355', SKY = '#aebfb8', BLACK = '#1f2023', WHITE = '#e8e6dd';
const grey = 0x8b959d, green = 0x657a5a, pale = 0xb2c3bc;
const body = sections([
  { z: 0, w: 0.12, top: 0.1, mid: 0, bot: -0.12, kt: 2, kb: 2 },
  { z: 0.35, w: 0.4, top: 0.36, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: 1.3, w: 0.6, top: 0.58, mid: 0, bot: -0.68, kt: 2, kb: 2 },
  { z: 3.0, w: 0.68, top: 0.74, mid: 0, bot: -0.78, kt: 2, kb: 2 },
  { z: 5.0, w: 0.66, top: 0.72, mid: 0.02, bot: -0.7, kt: 2, kb: 2 },
  { z: 7.5, w: 0.46, top: 0.6, mid: 0.08, bot: -0.42, kt: 2, kb: 2 },
  { z: 10, w: 0.24, top: 0.46, mid: 0.16, bot: -0.12, kt: 2, kb: 2 },
  { z: POST, w: 0.08, top: 0.36, mid: 0.2, bot: 0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.7, tipChord: 1.2, tip: 8.25, last: 7.4, sweep: 0.075, round: 0.42 });
const wingY = (x: number): number => Y + x * RISE;
const stripes = (r: Parameters<typeof panels>[0], at: number, w: number, v0: number, v1: number) => {
  for (let i = 0; i < 5; i++) r.rect(at + i * w, v0, at + (i + 1) * w, v1, { c: i % 2 ? BLACK : WHITE });
};

export const MOSQUITO: Airframe = {
  key: 'mosquito', insignia: 'rafB', scale: 0.86, offset: V(0, 1.25, -4.6), body, post: POST, metal: [0, 1.0], girth: 1.35, flex: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.14, camber: 0.012, spars: [0.26, 0.66], ribs: ribsAt(0, 7.4, 0.5), taut: true,
    aileron: { x0: 4.9, x1: 7.3, chord: 0.42 }, top: { x: 5.9, f: 0.48, r: 0.72 }, under: { x: 6.2, f: 0.48, r: 0.6, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 2.55, half: 0.5, width: 0.5, depth: 0.8, abreast: 0.23 },
  canopy: {
    frame: green, frames: [1.95, 2.15, 2.65, 3.1],
    keys: [
      { z: 1.5, w: 0.3, top: 0.62, mid: 0.44, bot: 0.4, kt: 3, kb: 2 }, { z: 2.0, w: 0.52, top: 1.05, mid: 0.46, bot: 0.4, kt: 3, kb: 2 },
      { z: 2.6, w: 0.56, top: 1.16, mid: 0.48, bot: 0.42, kt: 2.6, kb: 2 }, { z: 3.2, w: 0.5, top: 1.08, mid: 0.5, bot: 0.44, kt: 2.4, kb: 2 }, { z: 3.95, w: 0.16, top: 0.76, mid: 0.56, bot: 0.5, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 11.1, y: 0.28, rudderY: 0.22,
    stab: [[0.03, 9.7, 1], [1.6, 10.0], [2.6, 10.4], [3.05, 10.75], [3.1, 11.088, 1], [0.03, 11.088, 1]],
    elev: [[0.05, 11.112, 1], [3.1, 11.112, 1], [2.9, 11.4], [2.0, 11.65], [0.8, 11.75], [0.18, 11.55, 1]],
    fin: [[9.3, 0.48, 1], [10.0, 0.85], [10.7, 1.7], [11.2, 2.15], [POST - 0.012, 2.3, 1], [POST - 0.012, 0.15, 1]],
    rudder: [[POST + 0.012, 0.05, 1], [POST + 0.012, 2.3, 1], [POST + 0.35, 2.12], [POST + 0.65, 1.55], [POST + 0.72, 0.9], [POST + 0.58, 0.3], [POST + 0.25, 0.05]],
  },
  retract: { x: ENG, y: -1.65, z: 4.35, r: 0.44, top: -0.3, door: pale, leg: 0.07, third: { y: -0.6, z: 10.4, r: 0.17, top: 0 } },
  muzzles: [V(-0.16, 0.12, -0.2), V(0.16, 0.12, -0.2), V(-0.2, -0.55, 0.6), V(0.2, -0.55, 0.6)],
  prop: { radius: 1.83, z: 0.95, x: ENG, y: wingY(ENG), blades: 3, tip: 0xc9a227 },
  side: { z: 7.0, y: 0.08, r: 0.42, kind: 'rafA1' },
  paint: {
    seed: 98, tape: [GREEN, SKY],
    top: (r) => { camo(r, [GREY, GREEN], 1.8, 0.7, 1); stripes(r, 3.35, 0.2, -9, 1); }, under: (r) => { r.base({ c: SKY, r: 0.6 }); stripes(r, 3.35, 0.2, -9, 1); },
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.8, 0.7, 1);
      belly(r, body, SKY, 0.3);
      stripes(r, 8.35, 0.2, -2, 2);
      panels(r, [1.9, 3.4, 5.6, 9.6], []);
      r.text('EG', 5.0, -0.14, 0.52, '#b02c22'); r.text('F', 7.62, -0.08, 0.5, '#b02c22');
    },
    metal: (r) => { camo(r, [GREY, GREEN], 1.8, 0.7, 1); belly(r, body, SKY, 0.3); panels(r, [0.95], []); for (const v of [0.08, 0.24]) r.fill((c) => c.ellipse(0.3, v, 0.12, 0.05, 0, 0, 7), { c: '#24262a', h: 0.25 }); },
    vert: (r) => { camo(r, [GREY, GREEN], 1.4, 0.5, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(10.85 + i * 0.22, 0.75, 11.07 + i * 0.22, 1.4, { c })); },
    horiz: (r) => camo(r, [GREY, GREEN], 1.4, 0.5, 1),
  },
  low: {
    hull: [[0, green], [1.0, grey], [2.6, green], [4.6, grey], [6.4, green], [8.35, 0xe8e6dd], [8.55, 0x26272a], [8.95, 0xe8e6dd], [9.15, 0x26272a], [9.35, grey]], belly: pale,
    wing: [green, grey], under: pale, tailplane: green, fin: grey, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.37, 0.72, 0.2), green, 0, p);
    b.facets(pane(body, 3.7, 4.2, 1.0, 1.25), 0x1b2329);
    b.strut(V(0, 0.98, 3.7), V(0, 1.55, 3.8), 0.02, green, 1.8);
    b.wire(V(0, 1.53, 3.8), V(0, 2.28, 11.5));
    for (const s of [-1, 1] as const) {
      for (const x of [0.09, 0.24]) { b.rod(0.028, 0.5, 'gun', 'z', s * x, 0.12, 0.08); b.rod(0.045, 0.7, 'gun', 'z', s * x, -0.52, 0.85); }
      b.on(s);
      const x = s * ENG;
      merlinPod(b, x, wingY(ENG), 1.12, 6.4, green);
      b.strut(V(s * 0.8, wingY(0.8), LE + 0.02), V(s * 1.85, wingY(1.85), LE + 0.1), 0.09, 'inside'); // radiators in the root leading edge
      b.on(0);
    }
  },
};
