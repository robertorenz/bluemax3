import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Gloster Gladiator (1937): 9.83 m span, 8.36 m long. The last RAF biplane:
 * ring-cowled Mercury, a sliding canopy, single-leg sprung wheels, ailerons
 * on all four wings, and RAF camouflage of 1939.
 */
const POST = 7.0;
const EARTH = '#7a6748', GREEN = '#4b5a40', SKY = '#aebda4';
const body = sections([
  { z: 0.6, w: 0.5, top: 0.5, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 1.2, w: 0.5, top: 0.52, mid: 0, bot: -0.58, kt: 2.1, kb: 2.3 },
  { z: 2.4, w: 0.47, top: 0.58, mid: 0.02, bot: -0.62, kt: 2.2, kb: 2.8 },
  { z: 3.2, w: 0.44, top: 0.62, mid: 0.04, bot: -0.58, kt: 2.1, kb: 3 },
  { z: 4.1, w: 0.36, top: 0.72, mid: 0.07, bot: -0.48, kt: 1.8, kb: 3 },
  { z: 5.4, w: 0.21, top: 0.5, mid: 0.12, bot: -0.27, kt: 2, kb: 2.8 },
  { z: POST, w: 0.035, top: 0.32, mid: 0.17, bot: 0, kt: 2.2, kb: 2.4 },
]);
const upper = { ...straight(1.62, 4.35, 4.915, 0.45, 0.4), ribs: ribsAt(0, 4.35, 0.36), aileron: { x0: 2.9, x1: 4.35, chord: 0.36 } };
const wing = { thick: 0.085, camber: 0.03, spars: [0.14, 0.66] };

export const GLADIATOR: Airframe = {
  key: 'gladiator', insignia: 'rafB', scale: 0.956, offset: V(0, 1.24, -2.85), body, post: POST, metal: [0.6, 1.3], girth: 1.1,
  wings: [
    { ...upper, ...wing, y: 1.12, le: 1.1, rise: 0.05, top: { x: 3.75, f: 0.5, r: 0.62 }, sheet: 2048 },
    { ...upper, ...wing, y: -0.52, le: 1.72, rise: 0.05, under: { x: 3.75, f: 0.5, r: 0.55, kind: 'rafA' }, sheet: 2048 },
  ],
  cockpit: { z: 3.3, half: 0.4, width: 0.28 },
  canopy: {
    frame: 0x4b5a40, frames: [2.86, 3.12, 3.62, 3.95],
    keys: [
      { z: 2.72, w: 0.2, top: 0.62, mid: 0.52, bot: 0.5, kt: 2.4, kb: 2 }, { z: 2.95, w: 0.29, top: 0.9, mid: 0.48, bot: 0.45, kt: 2.6, kb: 2 },
      { z: 3.4, w: 0.31, top: 1.0, mid: 0.48, bot: 0.45, kt: 2.5, kb: 2 }, { z: 3.95, w: 0.29, top: 0.94, mid: 0.5, bot: 0.45, kt: 2.3, kb: 2 },
      { z: 4.5, w: 0.12, top: 0.68, mid: 0.52, bot: 0.45, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 6.5, y: 0.24, rudderY: 0.17,
    stab: [[0.03, 5.6, 1], [0.7, 5.68], [1.3, 5.95], [1.62, 6.25], [1.66, 6.488, 1], [0.03, 6.488, 1]],
    elev: [[0.05, 6.512, 1], [1.66, 6.512, 1], [1.58, 6.8], [1.25, 6.97], [0.5, 7.0], [0.12, 6.8, 1]],
    fin: [[5.95, 0.42, 1], [6.2, 0.75], [6.5, 1.02], [6.8, 1.14], [POST - 0.012, 1.16, 1], [POST - 0.012, 0.15, 1]],
    rudder: [[POST + 0.012, -0.02, 1], [POST + 0.012, 1.16, 1], [POST + 0.24, 1.1], [POST + 0.48, 0.85], [POST + 0.58, 0.45], [POST + 0.46, 0.1], [POST + 0.2, -0.04]],
  },
  muzzles: [V(-0.47, 0.12, 0.7), V(0.47, 0.12, 0.7), V(-1.9, -0.6, 1.6), V(1.9, -0.6, 1.6)],
  prop: { radius: 1.6, z: -0.05 },
  side: { z: 4.95, y: 0.08, r: 0.27, kind: 'rafA' },
  paint: {
    seed: 1937, tape: ['#6f6a4a', '#c4cdb4'],
    top: (r) => camo(r, [EARTH, GREEN], 1.25, 0.6), under: (r) => r.base({ c: SKY, r: 0.7 }),
    flank: (r) => {
      camo(r, [EARTH, GREEN], 1.25, 0.6);
      belly(r, body, SKY, 0.2);
      for (const z of [2.2, 4.4, 5.6, 6.2]) r.rect(z - 0.01, -1, z + 0.01, 1, { c: '#1d1f18', a: 0.22, h: 0.57 });
      r.text('NN', 4.28, -0.1, 0.4, '#a9aca4');
      r.text('D', 5.52, -0.02, 0.32, '#a9aca4');
      r.text('N5641', 6.2, -0.02, 0.1, '#20221d');
    },
    metal: (r) => { camo(r, [EARTH, GREEN], 1.25, 0.6); belly(r, body, SKY, 0.2); r.screws(0.66, -1, 0.66, 1); r.screws(1.26, -1, 1.26, 1); },
    vert: (r) => { r.base({ c: GREEN, r: 0.65 }); camo(r, [EARTH, GREEN], 1.0, 0.5, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(6.4 + i * 0.16, 0.5, 6.56 + i * 0.16, 1.2, { c })); },
    horiz: (r) => camo(r, [EARTH, GREEN], 1.1, 0.5),
  },
  low: {
    hull: [[0.6, 0x4f5e43], [1.3, 0x7f6c4c], [2.4, 0x4f5e43], [3.5, 0x7f6c4c], [4.5, 0x4f5e43], [5.4, 0x7f6c4c], [6.2, 0x4f5e43]], belly: 0xb4c2aa,
    wing: [0x57664a, 0x877351], under: 0xb4c2aa, tailplane: 0x57664a, fin: 0x7f6c4c, rudder: [0x57664a],
  },
  fit: (b) => {
    b.radial(0.56, 9, 0.38);
    b.turned([[0.54, 0.1], [0.565, 0.02], [0.61, 0], [0.655, 0.05], [0.68, 0.2], [0.675, 0.5], [0.62, 0.68]], 0x7a5a34);
    b.rod(0.5, 0.01, 'inside', 'z', 0, 0, 0.58);
    b.rod(0.14, 0.4, 'steel', 'z', 0, 0, 0.12);
    b.turned([[0.02, -0.24], [0.1, -0.21], [0.15, -0.12], [0.16, 0.02]], 'steel', 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      for (const f of [0.14, 0.66]) {
        const lo = b.at(1, s, 3.05, f, true), up = b.at(0, s, 3.05, f, false), cab = b.at(0, s, 0.6, f, false);
        b.strut(lo, up, 0.024, 0x6b7466, 2.4);
        b.strut(V(s * 0.4, 0.38, cab.z + 0.3), cab, 0.022, 0x6b7466, 2.2);
        b.wire(V(s * 0.44, -0.5, 1.72 + 1.62 * f), up);
        b.wire(cab, lo);
      }
      // One cantilever leg a side; the springing was inside the wheel.
      b.strut(V(s * 0.36, -0.5, 1.6), V(s * 0.78, -1.36, 1.5), 0.05, 0x57664a, 2.2);
      b.wheel(s * 0.9, -1.46, 1.5, 0.4, 0x57664a);
      b.fairing([
        { z: 1.5, w: 0.02, top: -0.66, mid: -0.7, bot: -0.74, kt: 2, kb: 2 }, { z: 1.9, w: 0.09, top: -0.58, mid: -0.68, bot: -0.78, kt: 2, kb: 2 }, { z: 2.7, w: 0.03, top: -0.62, mid: -0.68, bot: -0.72, kt: 2, kb: 2 },
      ], 0x9fac95, s * 1.9);
      b.rod(0.02, 0.5, 'gun', 'z', s * 1.9, -0.68, 1.62);
      b.rod(0.03, 0.8, 'gun', 'z', s * 0.49, 0.12, 1.1);
      b.rod(0.045, 1.0, 0x5b4636, 'z', s * 0.4, -0.45, 1.35);
    }
    b.strut(V(0, -0.1, 6.3), V(0, -0.38, 6.6), 0.03, 'steel');
    b.wheel(0, -0.42, 6.66, 0.14, 0x57664a);
  },
};
