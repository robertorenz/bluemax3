import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * North American P-51D Mustang (1944): 11.28 m span, 9.83 m long. Bare metal,
 * bubble canopy, belly scoop, dorsal fin, and D-Day stripes, with the red
 * nose of the 4th Fighter Group.
 */
const POST = 8.45;
const METAL = { c: '#b7bcc0', r: 0.34, m: 0.75 };
const RED = 0xa82f22;
const body = sections([
  { z: 0, w: 0.33, top: 0.33, mid: 0, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.9, w: 0.39, top: 0.4, mid: 0, bot: -0.55, kt: 2.5, kb: 2.5 },
  { z: 2.2, w: 0.43, top: 0.46, mid: 0, bot: -0.63, kt: 2.5, kb: 2.6 },
  { z: 3.4, w: 0.45, top: 0.54, mid: 0, bot: -0.66, kt: 2.3, kb: 2.6 },
  { z: 4.6, w: 0.42, top: 0.57, mid: 0.02, bot: -0.62, kt: 2.1, kb: 2.5 },
  { z: 6.0, w: 0.28, top: 0.48, mid: 0.06, bot: -0.42, kt: 2.1, kb: 2.3 },
  { z: 7.3, w: 0.15, top: 0.38, mid: 0.1, bot: -0.18, kt: 2.1, kb: 2.1 },
  { z: POST, w: 0.045, top: 0.3, mid: 0.15, bot: 0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.55, tipChord: 1.28, tip: 5.64, last: 5.3, sweep: 0.055, round: 0.22 });
const stripes = (r: Parameters<typeof panels>[0], at: number, w: number, v0: number, v1: number) => {
  for (let i = 0; i < 5; i++) r.rect(at + i * w, v0, at + (i + 1) * w, v1, { c: i % 2 ? '#1d1e20' : '#e4e2da', r: 0.6, m: 0 });
};

export const P51: Airframe = {
  key: 'p51', insignia: 'star43', scale: 0.975, offset: V(0, 1.2, -3.4), body, post: POST, metal: [0, 1.0], girth: 1.12, flex: true,
  wings: [{
    ...W, lead: (x) => W.lead(x) - 0.32 * Math.max(0, 1 - x / 0.95), y: -0.5, le: 2.05, rise: 0.087, thick: 0.13, camber: 0.01, spars: [0.25, 0.68],
    ribs: ribsAt(0, 5.3, 0.4), taut: true, split: true, cuts: [0.95],
    aileron: { x0: 3.2, x1: 5.2, chord: 0.36 }, top: { x: 4.1, f: 0.46, r: 0.42 }, under: { x: 4.1, f: 0.46, r: 0.42 }, sheet: 2048,
  }],
  cockpit: { z: 3.65, half: 0.46, width: 0.29, depth: 0.8 },
  canopy: {
    frame: 'alu', blown: true, frames: [3.1, 3.32],
    keys: [
      { z: 2.82, w: 0.18, top: 0.54, mid: 0.42, bot: 0.4, kt: 3, kb: 2 }, { z: 3.12, w: 0.3, top: 0.9, mid: 0.4, bot: 0.37, kt: 2.8, kb: 2 },
      { z: 3.6, w: 0.335, top: 1.05, mid: 0.4, bot: 0.37, kt: 2.1, kb: 2 }, { z: 4.2, w: 0.32, top: 1.0, mid: 0.41, bot: 0.38, kt: 2, kb: 2 },
      { z: 4.75, w: 0.23, top: 0.82, mid: 0.44, bot: 0.4, kt: 2, kb: 2 }, { z: 5.3, w: 0.05, top: 0.55, mid: 0.5, bot: 0.45, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.75, y: 0.26, rudderY: 0.16,
    stab: [[0.03, 6.85, 1], [1.1, 7.02], [1.85, 7.16], [1.98, 7.3], [2.0, 7.738, 1], [0.03, 7.738, 1]],
    elev: [[0.05, 7.762, 1], [2.0, 7.762, 1], [1.97, 7.98], [1.8, 8.05], [0.7, 8.18], [0.16, 8.1, 1]],
    fin: [[5.6, 0.48, 1], [6.5, 0.58], [7.1, 0.74, 1], [7.65, 1.36], [7.85, 1.46], [POST - 0.012, 1.48, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.48, 1], [POST + 0.25, 1.46], [POST + 0.38, 1.36], [POST + 0.6, 0.5], [POST + 0.58, 0.12], [POST + 0.3, 0]],
  },
  retract: { x: 1.75, y: -1.45, z: 2.35, r: 0.36, top: -0.45, door: 0xaab0b5, third: { y: -0.36, z: 7.0, r: 0.15, top: -0.05 } },
  muzzles: [2.15, 2.5].flatMap((x) => [V(-x, -0.5 + x * 0.087, 1.9), V(x, -0.5 + x * 0.087, 1.9)]),
  prop: { radius: 1.65, z: -0.2, blades: 4, tip: 0xc9a227 },
  side: { z: 5.65, y: 0.05, r: 0.23 },
  paint: {
    seed: 1944, tape: ['#b7bcc0', '#b7bcc0'],
    top: (r) => { r.base(METAL); stripes(r, 2.72, 0.16, -4, 1); }, under: (r) => { r.base(METAL); stripes(r, 2.72, 0.16, -4, 1); },
    flank: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(0.9, 0.26); c.lineTo(3.2, 0.36); c.lineTo(3.2, 2); c.lineTo(0.9, 2); }, { c: '#4d5640', r: 0.7, m: 0 }); // anti-glare panel
      stripes(r, 6.35, 0.15, -1.2, 1.2);
      panels(r, [1.9, 2.6, 4.5, 5.1, 6.2], [-0.15, 0.26]);
      r.text('VF', 4.75, -0.12, 0.34, '#1b1c1e');
      r.text('T', 7.3, 0, 0.3, '#1b1c1e');
    },
    metal: (r) => { r.base({ c: '#a82f22', r: 0.38, m: 0.05 }); r.fill((c) => { c.moveTo(0.02, 0.2); c.lineTo(1.1, 0.27); c.lineTo(1.1, 2); c.lineTo(0.02, 2); }, { c: '#4d5640', r: 0.7 }); panels(r, [0.06, 0.94], [-0.1]); },
    vert: (r) => { r.base(METAL); r.rect(POST, -0.2, POST + 0.8, 1.8, { c: '#a82f22', r: 0.45, m: 0 }); r.text('413303', 7.85, 0.68, 0.13, '#1b1c1e'); },
    horiz: (r) => r.base(METAL),
  },
  low: {
    hull: [[0, RED], [1.0, 0xb7bdc2], [2.2, 0xc2c8cd], [3.6, 0xb7bdc2], [5.05, 0xc2c8cd], [6.35, 0xe4e2da], [6.6, 0x26272a], [6.85, 0xe4e2da], [7.1, 0xb7bdc2]],
    wing: [0xc2c8cd, 0xb9bfc5], under: 0xb0b6bb, tailplane: 0xc2c8cd, fin: 0xb7bdc2, rudder: [RED],
  },
  fit: (b) => {
    b.turned(spinner(0.33, 0.66, 0.2), RED, 0, b.props[0]);
    exhausts(b, 0.72, 6, 0.19, (z) => 0.36 + z * 0.02, 0.12);
    b.fairing([ // radiator scoop
      { z: 3.95, w: 0.24, top: -0.6, mid: -0.78, bot: -0.98, kt: 3.5, kb: 3 }, { z: 4.5, w: 0.28, top: -0.5, mid: -0.75, bot: -1.04, kt: 3, kb: 3 },
      { z: 5.4, w: 0.27, top: -0.4, mid: -0.62, bot: -0.9, kt: 2.6, kb: 2.8 }, { z: 6.4, w: 0.19, top: -0.25, mid: -0.42, bot: -0.6, kt: 2.4, kb: 2.6 },
    ], 'alu');
    b.box(0.4, 0.3, 0.02, 'inside', 0, -0.79, 3.94);
    b.fairing([
      { z: 0.02, w: 0.13, top: -0.3, mid: -0.42, bot: -0.5, kt: 3, kb: 2.4 }, { z: 0.6, w: 0.15, top: -0.36, mid: -0.5, bot: -0.6, kt: 3, kb: 2.4 }, { z: 1.8, w: 0.06, top: -0.52, mid: -0.6, bot: -0.65, kt: 2, kb: 2 },
    ], RED);
    b.box(0.2, 0.13, 0.02, 'inside', 0, -0.41, 0.012);
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (const x of [2.0, 2.2, 2.4]) b.rod(0.024, 0.4, 'gun', 'z', s * x, -0.5 + x * 0.087, 2.12);
      b.on(0);
    }
  },
};
