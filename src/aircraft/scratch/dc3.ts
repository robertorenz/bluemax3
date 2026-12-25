import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, radialPod, seams, stripeArt, stripes, type Stripe } from './parts';

/**
 * Douglas DC-3 (1935): 29 m span, 19.7 m long. The airliner that made flying
 * pay: polished aluminium, two Wright Cyclones, a wing swept back only in
 * front, and wheels that never quite fold away.
 */
const POST = 18.6, METAL = 2.6, ENG = 2.85, LOW = -0.86, RISE = 0.087;
const ALU = { c: '#c3c9cc', r: 0.3, m: 0.72 }, NAVY = '#1f4e79', RED = '#b3261e';
const alu = 0xc7cdd0, shade = 0xb4bbbf, navy = 0x1f4e79, red = 0xb3261e, WINDOW = 0x1f2930;
const body = sections([
  { z: 0, w: 0.12, top: 0.0, mid: -0.16, bot: -0.32, kt: 2, kb: 2 },
  { z: 0.35, w: 0.56, top: 0.34, mid: -0.14, bot: -0.7, kt: 2, kb: 2 },
  { z: 1.2, w: 0.92, top: 0.66, mid: -0.06, bot: -1.0, kt: 2, kb: 2.1 },
  { z: 2.0, w: 1.08, top: 0.98, mid: 0, bot: -1.12, kt: 2.1, kb: 2.2 },
  { z: 3.0, w: 1.18, top: 1.36, mid: 0.04, bot: -1.18, kt: 2.1, kb: 2.2 },
  { z: 5.0, w: 1.22, top: 1.42, mid: 0.05, bot: -1.2, kt: 2.1, kb: 2.2 },
  { z: 11.5, w: 1.2, top: 1.38, mid: 0.05, bot: -1.14, kt: 2.1, kb: 2.2 },
  { z: 15.0, w: 0.74, top: 1.14, mid: 0.2, bot: -0.55, kt: 2, kb: 2.1 },
  { z: 17.4, w: 0.32, top: 0.86, mid: 0.36, bot: -0.02, kt: 2, kb: 2 },
  { z: POST, w: 0.08, top: 0.7, mid: 0.44, bot: 0.2, kt: 2, kb: 2 },
]);
const W = cranked([[0, 5.0], [ENG, 5.05], [13.6, 8.0], [14.2, 8.4], [14.48, 8.95]], [[0, 9.5], [ENG, 9.55], [13.6, 9.72], [14.2, 9.62], [14.48, 9.35]], 0.8);
const bend = (x: number): number => (x > ENG ? 0 : (ENG - x) * RISE); // flat centre section, dihedral outboard
const LINES: Stripe[] = [
  { z0: 0.5, z1: 17.9, hi: (z) => 0.12 + Math.max(0, z - 12) * 0.018, lo: (z) => -0.08 + Math.max(0, z - 12) * 0.05, color: navy },
  { z0: 0.6, z1: 17.4, hi: (z) => -0.15 + Math.max(0, z - 12) * 0.05, lo: (z) => -0.22 + Math.max(0, z - 12) * 0.056, color: red },
];
const HULL: [number, number][] = [[0, alu], [0.35, alu], [1.2, shade], [2.0, alu], [3.0, alu], [5.0, shade], [8.5, alu], [11.5, shade], [15.0, alu], [17.4, shade]];

export const DC3: Airframe = {
  key: 'dc3', insignia: 'star43', scale: 0.52, offset: V(0, 1.18, -4.4), body, post: POST, metal: [0, METAL], girth: 2.5, flex: true, civil: true, sealed: true,
  wings: [{
    ...W, y: LOW - ENG * RISE, rise: RISE, bend, thick: 0.13, camber: 0.014, spars: [0.24, 0.68], taut: true, cuts: [ENG, ...W.cuts], split: true,
    aileron: { x0: 8.4, x1: 13.2, chord: 0.55 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 17.85, y: 0.62, rudderY: 0.5, thick: 0.18,
    stab: [[0.05, 15.6, 1], [2.4, 16.35], [3.7, 16.95], [4.05, 17.45], [4.08, 17.83, 1], [0.05, 17.83, 1]],
    elev: [[0.1, 17.87, 1], [4.08, 17.87, 1], [3.85, 18.35], [2.6, 18.8], [1.0, 18.95], [0.2, 18.8, 1]],
    fin: [[13.4, 1.15, 1], [15.2, 1.7], [16.6, 2.75], [17.6, 3.7], [18.15, 4.05], [POST - 0.02, 4.12, 1], [POST - 0.02, 0.4, 1]],
    rudder: [[POST + 0.02, 0.1, 1], [POST + 0.02, 4.12, 1], [POST + 0.5, 3.95], [POST + 1.0, 3.2], [POST + 1.12, 2.0], [POST + 1.0, 0.9], [POST + 0.5, 0.2]],
  },
  retract: { x: ENG, y: -2.65, z: 5.0, r: 0.56, top: -1, door: alu, leg: 0.1, third: { y: -0.75, z: 16.9, r: 0.24, top: 0.1 } },
  muzzles: [V(-5, -0.55, 5.3), V(5, -0.55, 5.3)],
  prop: { radius: 1.72, z: 2.85, x: ENG, y: LOW + 0.2, blades: 3, tip: 0xd9b13a },
  paint: {
    seed: 1935, tape: ['#c3c9cc', '#c3c9cc'],
    top: (r, _, side) => { r.base(ALU); if (side > 0) r.text('NC1935', 8.8, -2.9, 1.5, NAVY); }, under: (r, _, side) => { r.base(ALU); if (side < 0) r.text('NC1935', 8.8, -2.9, 1.5, NAVY); },
    flank: (r) => { r.base(ALU); seams(r, [3.6, 5.6, 7.6, 9.6, 11.6, 13.4, 15.2], [0.9, -0.62]); stripes(r, LINES); r.text('WINGS THROUGH TIME', 7.9, 1.36, 0.36, NAVY); },
    metal: (r) => { r.base(ALU); seams(r, [1.2], []); stripes(r, LINES); },
    vert: (r) => { r.base(ALU); for (const [y0, y1, c] of [[2.5, 2.85, NAVY], [2.95, 3.1, RED]] as const) r.rect(12, y0, 21, y1, { c, r: 0.4, m: 0 }); r.text('DC-3', POST - 0.2, 2.05, 0.55, NAVY); },
    horiz: (r) => r.base(ALU),
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], LINES),
    wing: [alu, shade], under: shade, tailplane: alu, fin: alu, rudder: [navy],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.1, 2.85, 0.06, 0.5), ...pane(body, 2.15, 2.9, 0.58, 0.98), ...pane(body, 3.05, 3.5, 0.75, 1.05),
      ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => pane(body, 4.6 + i * 1.12, 5.2 + i * 1.12, 0.98, 1.27)),
    ], WINDOW);
    b.strut(V(0, 1.4, 4.2), V(0, 2.0, 4.4), 0.03, shade, 2);
    b.wire(V(0, 1.98, 4.4), V(0, 4.0, 18.2));
    b.blob(0.12, 0.12, 0.5, 'gun', 0, -1.42, 3.2); // direction-finding loop in its housing
    b.strut(V(0, -1.1, 3.2), V(0, -1.4, 3.2), 0.05, shade);
    b.wheel(0, -0.42, 16.9, 0.24, 0x7a7d80);
    b.blob(0.08, 0.08, 0.12, 'glass', 0, 0.5, POST + 0.3);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.on(s);
      radialPod(b, x, LOW + 0.2, 3.1, 1.05, alu, navy);
      b.blob(0.18, 0.34, 0.5, 'rubber', x, LOW - 0.5, 5.6); // the wheels hang half out of their wells
      b.rod(0.09, 0.9, 0x4a3c32, 'z', x + 0.62, LOW - 0.18, 4.5);
      const p = b.at(0, s, 14.1, 0.2, true);
      b.blob(0.1, 0.08, 0.16, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.06, p.z);
      b.on(0);
    }
  },
};
