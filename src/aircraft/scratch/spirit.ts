import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, straight } from './parts';

/**
 * Ryan NYP "Spirit of St. Louis" (1927): 14 m span, 8.4 m long. A flying fuel
 * tank in silver dope: the biggest tank sits where the windscreen should be, so
 * the pilot had only side windows and a periscope. The burnished nose carries a
 * nine-cylinder Wright Whirlwind.
 */
const POST = 7.75, COWL = 1.75;
const SILVER = '#c3c8ca', silver = 0xc6cbcd, shade = 0xb2b8bb, INK = '#1b1c1e', WINDOW = 0x222a30;
const body = sections([
  { z: 0.1, w: 0.2, top: 0.2, mid: 0, bot: -0.22, kt: 2, kb: 2 },
  { z: 0.45, w: 0.42, top: 0.4, mid: 0, bot: -0.46, kt: 2.1, kb: 2.2 },
  { z: 1.1, w: 0.47, top: 0.6, mid: 0, bot: -0.62, kt: 2.3, kb: 2.6 },
  { z: COWL, w: 0.48, top: 0.82, mid: 0, bot: -0.7, kt: 2.8, kb: 3.4 },
  { z: 3.9, w: 0.46, top: 0.84, mid: 0, bot: -0.7, kt: 3.2, kb: 3.6 },
  { z: 5.0, w: 0.34, top: 0.68, mid: 0.04, bot: -0.5, kt: 3, kb: 3.4 },
  { z: 6.4, w: 0.18, top: 0.48, mid: 0.08, bot: -0.22, kt: 2.6, kb: 3 },
  { z: POST, w: 0.04, top: 0.32, mid: 0.1, bot: 0, kt: 2, kb: 2 },
]);

export const SPIRIT: Airframe = {
  key: 'spirit', insignia: 'star43', scale: 0.86, offset: V(0, 1.12, -3.1), body, post: POST, metal: [0.1, COWL], girth: 1.35, civil: true, sealed: true,
  wings: [{
    ...straight(2.13, 6.35, 7.01), y: 0.8, le: 1.35, thick: 0.115, camber: 0.028, spars: [0.14, 0.66], ribs: ribsAt(0, 6.35, 0.42),
    aileron: { x0: 3.9, x1: 5.9, chord: 0.38 }, split: true, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 7.35, y: 0.24, rudderY: 0.18,
    stab: [[0.04, 6.45, 1], [0.7, 6.5], [1.45, 6.78], [1.75, 7.15], [1.78, 7.335, 1], [0.04, 7.335, 1]],
    elev: [[0.08, 7.365, 1], [1.78, 7.365, 1], [1.65, 7.7], [1.1, 7.9], [0.15, 7.85, 1]],
    fin: [[6.6, 0.42, 1], [7.05, 0.72], [7.4, 1.12], [7.6, 1.24], [POST - 0.012, 1.26, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.05, 1], [POST + 0.012, 1.27, 1], [POST + 0.3, 1.2], [POST + 0.58, 0.88], [POST + 0.62, 0.4], [POST + 0.4, 0]],
  },
  muzzles: [V(-1.8, 0.78, 1.2), V(1.8, 0.78, 1.2)],
  prop: { radius: 1.3, z: -0.12, blades: 2 },
  paint: {
    seed: 1927, tape: ['#d3d8da', '#cdd2d4'],
    top: (r, _, side) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); if (side > 0) r.text('N-X-211', 3.7, -1.12, 1.15, INK); },
    under: (r, _, side) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); if (side < 0) r.text('N-X-211', 3.9, -1.12, 1.15, INK); },
    flank: (r) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); for (const z of [2.6, 3.4, 4.5, 5.2, 5.9, 6.6]) r.rect(z - 0.012, -2, z + 0.012, 2, { c: '#8d9598', a: 0.4, h: 0.58 }); r.text('RYAN NYP', 5.1, 0.08, 0.17, INK); },
    metal: (r) => { r.base({ c: '#c2c5c4', r: 0.34, m: 0.7 }); r.swirls(0.085); r.text('Spirit of', 0.8, 0.17, 0.12, INK); r.text('St. Louis', 0.8, 0.0, 0.12, INK); },
    vert: (r) => { r.base({ c: SILVER, r: 0.5, m: 0.25 }); r.text('N-X', POST + 0.27, 0.86, 0.15, INK); r.text('211', POST + 0.28, 0.66, 0.2, INK); r.text('RYAN', POST + 0.28, 0.42, 0.12, INK); },
    horiz: (r) => r.base({ c: SILVER, r: 0.5, m: 0.25 }),
  },
  low: { hull: [[0.1, 0xb9b7ab], [0.45, 0xc4c2b6], [1.1, 0xb9b7ab], [COWL, silver], [3.0, shade], [4.0, silver], [5.0, shade], [6.4, silver]], wing: [silver, shade], under: shade, tailplane: silver, fin: silver, rudder: [shade] },
  fit: (b) => {
    b.radial(0.56, 9, 0.28);
    b.turned([[0.01, -0.36], [0.1, -0.32], [0.17, -0.22], [0.2, -0.08], [0.2, 0]], 'alu', 0, b.props[0]);
    b.facets([...pane(body, 3.55, 4.05, 0.72, 1.3)], WINDOW);
    b.facets([[V(0.02, 0.85, 3.6), V(0.24, 0.85, 3.6), V(0.24, 0.84, 4.0), V(0.02, 0.84, 4.0)]], WINDOW); // skylight
    b.rod(0.03, 0.12, 'gun', 'x', -0.52, 0.12, 3.35); // the periscope
    for (const s of [-1, 1] as const) {
      // Wide-tracked legs, with a shock strut running up to the wing spar.
      const foot = V(s * 1.28, -1.13, 1.35), hub = b.at(0, s, 1.75, 0.14, false);
      b.strut(foot, hub, 0.034, silver, 2.4);
      b.strut(V(s * 0.42, -0.6, 1.35), foot, 0.028, silver, 2);
      b.strut(V(s * 0.42, -0.62, 2.6), foot, 0.026, silver, 2);
      b.strut(V(s * 0.45, 0.3, 1.2), V(s * 1.5, -0.12, 1.45), 0.02, silver, 1.6);
      b.wheel(s * 1.38, -1.13, 1.35, 0.38, silver);
      b.strut(V(s * 0.44, -0.62, 1.7), b.at(0, s, 4.0, 0.14, false), 0.034, silver, 2.6);
      b.strut(V(s * 0.44, -0.62, 2.8), b.at(0, s, 4.0, 0.66, false), 0.034, silver, 2.6);
      b.strut(V(s * 0.1, 0.1, 6.9), V(s * 1.1, 0.23, 7.0), 0.018, silver, 1.6);
      b.wire(V(s * 1.2, 0.26, 7.1), V(0, 1.1, 7.5));
    }
    b.strut(V(0, -0.05, 7.4), V(0, -0.38, 7.75), 0.024, 'ash', 1.5);
    b.blob(0.03, 0.03, 0.12, 'alu', 0, 0.98, 4.6); // wind-driven generator for the earth inductor compass
    b.strut(V(0, 0.75, 4.6), V(0, 0.98, 4.6), 0.012, 'steel');
  },
};
