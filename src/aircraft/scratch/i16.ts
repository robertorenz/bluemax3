import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Polikarpov I-16 (1934): 9.0 m span, barely 6.1 m long. A plywood barrel
 * behind a big shuttered cowl, broad wing fillets, an open cockpit set far
 * back against the fin.
 */
const POST = 5.35;
const GREEN = '#54703f', BLUE = '#9dbacb';
const body = sections([
  { z: 0.1, w: 0.6, top: 0.6, mid: 0, bot: -0.6, kt: 2, kb: 2 },
  { z: 0.9, w: 0.65, top: 0.65, mid: 0, bot: -0.65, kt: 2, kb: 2 },
  { z: 1.9, w: 0.6, top: 0.66, mid: 0, bot: -0.64, kt: 2, kb: 2.1 },
  { z: 2.7, w: 0.49, top: 0.66, mid: 0.02, bot: -0.57, kt: 2, kb: 2.1 },
  { z: 3.35, w: 0.4, top: 0.8, mid: 0.04, bot: -0.49, kt: 1.7, kb: 2.1 },
  { z: 4.3, w: 0.23, top: 0.55, mid: 0.08, bot: -0.31, kt: 1.8, kb: 2.1 },
  { z: POST, w: 0.04, top: 0.28, mid: 0.12, bot: -0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.25, tipChord: 1.15, tip: 4.5, last: 3.85, sweep: 0.075, round: 0.46 });

export const I16: Airframe = {
  key: 'i16', insignia: 'soviet', scale: 1.044, offset: V(0, 1.12, -2.15), body, post: POST, metal: [0.1, 0.95], girth: 1.12, flex: true,
  wings: [{
    ...W, y: -0.36, le: 0.95, rise: 0.05, thick: 0.13, camber: 0.012, spars: [0.2, 0.62], ribs: ribsAt(0, 3.85, 0.35), taut: true,
    aileron: { x0: 1.75, x1: 3.85, chord: 0.36 }, under: { x: 3.1, f: 0.5, r: 0.6 }, sheet: 2048,
  }],
  cockpit: { z: 2.85, half: 0.37, width: 0.27 },
  tail: {
    hingeZ: 4.95, y: 0.2, rudderY: 0.12,
    stab: [[0.03, 4.15, 1], [0.6, 4.22], [1.15, 4.45], [1.5, 4.75], [1.55, 4.938, 1], [0.03, 4.938, 1]],
    elev: [[0.05, 4.962, 1], [1.55, 4.962, 1], [1.45, 5.22], [1.1, 5.4], [0.5, 5.44], [0.12, 5.26, 1]],
    fin: [[4.1, 0.55, 1], [4.4, 0.8], [4.85, 1.02], [5.15, 1.1], [POST - 0.012, 1.1, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.1, 1], [POST + 0.22, 1.02], [POST + 0.46, 0.75], [POST + 0.54, 0.38], [POST + 0.42, 0.08], [POST + 0.2, -0.04]],
  },
  retract: { x: 0.85, y: -1.36, z: 1.15, r: 0.33, top: -0.5, door: 0x9dbacb, third: { y: -0.36, z: 5.0, r: 0.12, top: -0.1 } },
  muzzles: [V(-0.24, 0.66, 0.2), V(0.24, 0.66, 0.2), V(-1.3, -0.3, 0.7), V(1.3, -0.3, 0.7)],
  prop: { radius: 1.4, z: -0.14, blades: 2 },
  side: { z: 3.7, y: 0.03, r: 0.29 },
  rudderMark: { z: POST + 0.02, y: 0.62, r: 0.3 },
  paint: {
    seed: 1934, tape: [GREEN, BLUE],
    top: (r) => r.base({ c: GREEN, r: 0.6 }), under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => { r.base({ c: GREEN, r: 0.58 }); belly(r, body, BLUE, 0.28); panels(r, [1.8, 2.3, 4.1], [-0.2]); r.text('21', 2.55, -0.18, 0.42, '#e9e4d6'); },
    metal: (r) => { r.base({ c: GREEN, r: 0.45 }); belly(r, body, BLUE, 0.28); panels(r, [0.5, 0.9], [-0.4, 0.4]); for (let i = 0; i < 4; i++) r.fill((c) => c.ellipse(0.72, -0.5 + i * 0.32, 0.07, 0.035, 0, 0, 7), { c: '#22241f', h: 0.3 }); },
    vert: (r) => r.base({ c: GREEN, r: 0.6 }), horiz: (r) => r.base({ c: GREEN, r: 0.6 }),
  },
  low: {
    hull: [[0.1, 0x5b7845], [0.95, 0x54703f], [1.9, 0x5b7845], [3.2, 0x54703f], [4.3, 0x5b7845]], belly: 0xa6c2d2,
    wing: [0x5f7d48], under: 0xa6c2d2, tailplane: 0x5f7d48, fin: 0x54703f, rudder: [0x5b7845],
  },
  fit: (b) => {
    // Front plate with cooling shutters round the shaft.
    b.turned([[0.2, 0.0], [0.4, -0.02], [0.54, 0.0], [0.605, 0.06], [0.62, 0.14]], 0x54703f);
    b.rod(0.22, 0.01, 'inside', 'z', 0, 0, 0.01);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      b.rod(0.075, 0.02, 'inside', 'z', Math.sin(a) * 0.38, Math.cos(a) * 0.38, -0.018);
    }
    b.turned([[0.01, -0.34], [0.09, -0.3], [0.15, -0.18], [0.19, 0], [0.2, 0.12]], 0xb02c22, 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 1.0, 'gun', 'z', s * 0.24, 0.62, 0.75);
      // Deep fillets where the wing meets the barrel.
      b.fairing([
        { z: 1.3, w: 0.06, top: -0.2, mid: -0.32, bot: -0.42, kt: 2, kb: 2 }, { z: 2.2, w: 0.24, top: -0.08, mid: -0.32, bot: -0.45, kt: 1.5, kb: 2 },
        { z: 3.1, w: 0.18, top: -0.08, mid: -0.3, bot: -0.42, kt: 1.5, kb: 2 }, { z: 3.9, w: 0.02, top: -0.1, mid: -0.18, bot: -0.24, kt: 2, kb: 2 },
      ], 0x54703f, s * 0.5);
      b.on(s);
      b.rod(0.028, 0.5, 'gun', 'z', s * 1.3, -0.3, 0.98);
      b.on(0);
    }
  },
};
