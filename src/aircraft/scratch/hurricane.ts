import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * Hawker Hurricane Mk I (1937): 12.2 m span, 9.8 m long. The hump-backed
 * workhorse of the Battle of Britain: metal to the cockpit, ribbed linen
 * behind it, thick wings with the eight Brownings in two tight groups, and a
 * radiator bath under the belly.
 */
const POST = 8.75, LE = 2.0, RISE = 0.06;
const EARTH = '#7a6748', GREEN = '#4b5a40', SKY = '#aebda4';
const body = sections([
  { z: 0, w: 0.34, top: 0.34, mid: 0, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.8, w: 0.42, top: 0.42, mid: 0, bot: -0.55, kt: 2.3, kb: 2.3 },
  { z: 2.0, w: 0.48, top: 0.52, mid: 0, bot: -0.7, kt: 2.3, kb: 2.5 },
  { z: 3.1, w: 0.5, top: 0.72, mid: 0.02, bot: -0.72, kt: 2.1, kb: 2.5 },
  { z: 4.5, w: 0.46, top: 1.0, mid: 0.04, bot: -0.64, kt: 1.7, kb: 2.4 },
  { z: 6.0, w: 0.32, top: 0.76, mid: 0.08, bot: -0.42, kt: 1.8, kb: 2.3 },
  { z: 7.5, w: 0.17, top: 0.5, mid: 0.12, bot: -0.2, kt: 1.9, kb: 2.1 },
  { z: POST, w: 0.045, top: 0.36, mid: 0.14, bot: -0.02, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.5, tipChord: 1.35, tip: 6.1, last: 5.2, sweep: 0.07, round: 0.42 });

export const HURRICANE: Airframe = {
  key: 'hurricane', insignia: 'rafB', scale: 0.94, offset: V(0, 1.22, -3.4), body, post: POST, metal: [0, 0.06], girth: 1.25, flex: true,
  wings: [{
    ...W, y: -0.46, le: LE, rise: RISE, thick: 0.17, camber: 0.014, spars: [0.27, 0.66], ribs: ribsAt(0, 5.2, 0.42), taut: true,
    aileron: { x0: 3.5, x1: 5.2, chord: 0.42 }, top: { x: 4.1, f: 0.5, r: 0.66 }, under: { x: 4.1, f: 0.5, r: 0.6, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 3.55, half: 0.42, width: 0.29, depth: 0.8 },
  canopy: {
    frame: 0x4b5a40, frames: [3.05, 3.25, 3.5, 3.75, 4.0],
    keys: [
      { z: 2.72, w: 0.17, top: 0.66, mid: 0.52, bot: 0.48, kt: 2.8, kb: 2 }, { z: 3.08, w: 0.31, top: 1.06, mid: 0.52, bot: 0.46, kt: 2.8, kb: 2 },
      { z: 3.55, w: 0.34, top: 1.2, mid: 0.54, bot: 0.48, kt: 2.3, kb: 2 }, { z: 4.05, w: 0.33, top: 1.15, mid: 0.58, bot: 0.5, kt: 2, kb: 2 },
      { z: 4.5, w: 0.24, top: 1.0, mid: 0.7, bot: 0.6, kt: 1.8, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 8.05, y: 0.32, rudderY: 0.2,
    stab: [[0.03, 7.0, 1], [0.9, 7.08], [1.5, 7.35], [1.68, 7.75], [1.7, 8.038, 1], [0.03, 8.038, 1]],
    elev: [[0.05, 8.062, 1], [1.7, 8.062, 1], [1.62, 8.4], [1.2, 8.58], [0.5, 8.62], [0.12, 8.5, 1]],
    fin: [[7.2, 0.5, 1], [7.7, 0.85], [8.1, 1.25], [8.4, 1.42], [POST - 0.012, 1.46, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 1.46, 1], [POST + 0.3, 1.38], [POST + 0.6, 1.0], [POST + 0.68, 0.5], [POST + 0.52, 0.08], [POST + 0.2, -0.08]],
  },
  retract: { x: 1.15, y: -1.45, z: 2.2, r: 0.36, top: -0.55, door: 0xaebda4, third: { y: -0.45, z: 8.1, r: 0.14, top: -0.05 } },
  muzzles: [1.9, 2.25].flatMap((x) => [V(-x, -0.46 + x * RISE, 1.9), V(x, -0.46 + x * RISE, 1.9)]),
  prop: { radius: 1.65, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 5.85, y: 0.12, r: 0.38, kind: 'rafA1' },
  paint: {
    seed: 1937, tape: [GREEN, SKY],
    top: (r) => { camo(r, [GREEN, EARTH], 1.55, -0.6, 1.1); r.rect(1.8, -0.1, 2.45, 0.1, { c: '#9c3226' }); },
    under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, EARTH], 1.55, -0.6, 1.1);
      belly(r, body, SKY, 0.28);
      panels(r, [0.4, 1.7, 2.7, 4.3], [-0.12]);
      for (let i = -3; i < 7; i++) r.line((c) => { c.moveTo(4.4, i * 0.15); c.lineTo(8.6, 0.05 + i * 0.045); }, 0.022, { c: '#20221d', a: 0.24, h: 0.62 }); // stringers under the linen
      r.text('UP', 5.05, 0.0, 0.5, '#a9aca4'); r.text('W', 6.65, 0.08, 0.46, '#a9aca4');
      r.stain(1.6, 0.14, 1.9, -0.05, 0.13, '26,22,16', 0.5);
    },
    metal: (r) => r.base({ c: '#26272a', r: 0.4 }),
    vert: (r) => { camo(r, [GREEN, EARTH], 1.2, 0.5, 1.4); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(8.0 + i * 0.17, 0.5, 8.17 + i * 0.17, 1.3, { c })); },
    horiz: (r) => camo(r, [GREEN, EARTH], 1.2, 0.5),
  },
  low: {
    hull: [[0, 0x7f6c4c], [0.8, 0x4f5e43], [2.0, 0x7f6c4c], [3.1, 0x4f5e43], [4.5, 0x7f6c4c], [5.2, 0x4f5e43], [6.5, 0x7f6c4c], [7.5, 0x4f5e43]], belly: 0xb4c2aa,
    wing: [0x877351, 0x57664a], under: 0xb4c2aa, tailplane: 0x57664a, fin: 0x4f5e43, rudder: [0x7f6c4c],
  },
  fit: (b) => {
    b.turned(spinner(0.34, 0.62, 0.2), 0x26272a, 0, b.props[0]);
    exhausts(b, 0.7, 6, 0.2, (z) => 0.4 + z * 0.03, 0.16);
    b.fairing([ // radiator bath
      { z: 3.6, w: 0.3, top: -0.55, mid: -0.75, bot: -1.02, kt: 5, kb: 5 }, { z: 4.2, w: 0.32, top: -0.55, mid: -0.76, bot: -1.04, kt: 5, kb: 5 }, { z: 5.0, w: 0.24, top: -0.45, mid: -0.62, bot: -0.8, kt: 4, kb: 4 },
    ], 0x9fac95);
    b.box(0.54, 0.4, 0.02, 'inside', 0, -0.8, 3.595);
    b.fairing([
      { z: 1.5, w: 0.08, top: -0.58, mid: -0.7, bot: -0.8, kt: 3, kb: 2.5 }, { z: 2.1, w: 0.09, top: -0.6, mid: -0.74, bot: -0.84, kt: 3, kb: 2.5 }, { z: 2.8, w: 0.03, top: -0.66, mid: -0.7, bot: -0.74, kt: 2, kb: 2 },
    ], 0x9fac95);
    b.fairing([ // ventral keel ahead of the tailwheel
      { z: 6.6, w: 0.05, top: -0.2, mid: -0.32, bot: -0.36, kt: 2, kb: 2 }, { z: 7.8, w: 0.09, top: 0, mid: -0.25, bot: -0.42, kt: 2, kb: 2 }, { z: 8.7, w: 0.03, top: 0.05, mid: -0.05, bot: -0.2, kt: 2, kb: 2 },
    ], 0x9fac95);
    b.wheel(0, -0.48, 7.9, 0.15, 0x7a7d80);
    b.strut(V(0, 1.0, 4.7), V(0, 1.72, 4.8), 0.02, 0x4b5a40, 1.8);
    b.wire(V(0, 1.7, 4.8), V(0, 1.44, 8.7));
    for (const s of [-1, 1] as const) {
      b.on(s);
      for (let i = 0; i < 4; i++) b.rod(0.03, 0.2, 'gun', 'z', s * (1.85 + i * 0.17), -0.46 + (1.85 + i * 0.17) * RISE, LE + 0.12);
      b.blob(0.1, 0.07, 0.03, 'glass', s * 3.2, -0.46 + 3.2 * RISE, LE + 0.25);
      b.on(0);
    }
  },
};
