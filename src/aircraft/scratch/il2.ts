import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * Ilyushin Il-2 Sturmovik (1941): 14.6 m span, 11.65 m long. A flying tank:
 * engine, fuel and pilot sit inside one armoured tub, the wheels fold back into
 * pods under the wings, and two long cannon and eight rockets point forward.
 */
const POST = 10.7, LE = 2.75, RISE = 0.07, LOW = -0.42, POD = 1.95;
const GREEN = '#55663f', DARK = '#39412f', BROWN = '#7c6748', BLUE = '#9fbccb';
const green = 0x5c6e45, dark = 0x3f4835, brown = 0x836e4e, blue = 0xa4c0ce;
const body = sections([
  { z: 0, w: 0.36, top: 0.35, mid: 0, bot: -0.38, kt: 2, kb: 2 },
  { z: 0.6, w: 0.48, top: 0.46, mid: 0, bot: -0.6, kt: 2.2, kb: 2.3 },
  { z: 1.8, w: 0.56, top: 0.56, mid: 0, bot: -0.76, kt: 2.3, kb: 2.5 },
  { z: 3.2, w: 0.6, top: 0.68, mid: 0, bot: -0.78, kt: 2.3, kb: 2.5 },
  { z: 4.8, w: 0.6, top: 0.82, mid: 0.02, bot: -0.72, kt: 2.1, kb: 2.4 },
  { z: 6.4, w: 0.48, top: 0.74, mid: 0.06, bot: -0.52, kt: 2, kb: 2.2 },
  { z: 8.4, w: 0.27, top: 0.54, mid: 0.12, bot: -0.24, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.4, mid: 0.2, bot: 0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.15, tipChord: 1.6, tip: 7.3, last: 6.5, sweep: 0.13, round: 0.4 });
const wingY = (x: number): number => LOW + x * RISE;

export const IL2: Airframe = {
  key: 'il2', insignia: 'soviet', scale: 0.86, offset: V(0, 1.34, -4.3), body, post: POST, metal: [0, 1.75], girth: 1.4, flex: true,
  wings: [{
    ...W, y: LOW, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.26, 0.68], ribs: ribsAt(0, 6.5, 0.45), taut: true,
    aileron: { x0: 3.9, x1: 6.4, chord: 0.45 }, under: { x: 5.0, f: 0.48, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.45, width: 0.34, depth: 0.85 },
  crew: [{ z: 5.05, half: 0.42, width: 0.34, depth: 0.85 }],
  canopy: {
    frame: green, frames: [3.3, 3.5, 4.15, 4.5],
    keys: [
      { z: 2.85, w: 0.2, top: 0.7, mid: 0.56, bot: 0.5, kt: 3, kb: 2 }, { z: 3.3, w: 0.38, top: 1.18, mid: 0.56, bot: 0.5, kt: 3, kb: 2 },
      { z: 3.8, w: 0.42, top: 1.3, mid: 0.58, bot: 0.52, kt: 2.5, kb: 2 }, { z: 4.5, w: 0.4, top: 1.22, mid: 0.62, bot: 0.54, kt: 2.2, kb: 2 },
      { z: 4.72, w: 0.34, top: 1.0, mid: 0.66, bot: 0.58, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 10.05, y: 0.42, rudderY: 0.25,
    stab: [[0.03, 8.75, 1], [1.2, 8.92], [2.1, 9.35], [2.4, 9.75], [2.42, 10.038, 1], [0.03, 10.038, 1]],
    elev: [[0.05, 10.062, 1], [2.42, 10.062, 1], [2.25, 10.45], [1.5, 10.68], [0.5, 10.7], [0.12, 10.55, 1]],
    fin: [[8.5, 0.5, 1], [9.3, 1.05], [9.85, 1.6], [10.2, 1.8], [POST - 0.012, 1.86, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.86, 1], [POST + 0.35, 1.76], [POST + 0.72, 1.3], [POST + 0.8, 0.7], [POST + 0.62, 0.2], [POST + 0.3, 0]],
  },
  retract: { x: POD, y: -1.6, z: 3.1, r: 0.42, top: -0.5, door: blue, leg: 0.06, third: { y: -0.55, z: 9.6, r: 0.17, top: 0 } },
  muzzles: [V(-1.25, wingY(1.25), 1.5), V(1.25, wingY(1.25), 1.5)],
  prop: { radius: 1.7, z: -0.2, blades: 3, tip: 0xd9b13a },
  side: { z: 7.35, y: 0.12, r: 0.46 },
  rudderMark: { z: POST - 0.02, y: 1.05, r: 0.44 },
  paint: {
    seed: 1941, tape: [GREEN, BLUE],
    top: (r) => camo(r, [GREEN, BROWN, GREEN, DARK], 1.5, 0.5, 0.7),
    under: (r) => r.base({ c: BLUE, r: 0.6 }),
    flank: (r) => {
      camo(r, [GREEN, BROWN, GREEN, DARK], 1.5, 0.5, 0.7);
      belly(r, body, BLUE, 0.28);
      panels(r, [2.7, 3.3, 5.9, 7.6, 9.2], [-0.14]);
      r.text('24', 6.1, 0.0, 0.62, '#ece7da');
      r.stain(1.9, 0.12, 2.2, -0.05, 0.16, '26,22,16', 0.55);
    },
    metal: (r) => { camo(r, [GREEN, BROWN, GREEN, DARK], 1.5, 0.5, 0.7); belly(r, body, BLUE, 0.28); panels(r, [0.6, 1.7], [0.25, -0.2]); },
    vert: (r) => camo(r, [GREEN, DARK], 1.4, 0.4, 0.7),
    horiz: (r) => camo(r, [GREEN, BROWN, DARK], 1.3, 0.5, 0.7),
  },
  low: {
    hull: [[0, green], [0.6, brown], [1.8, green], [2.9, dark], [4.2, green], [5.8, brown], [6.6, green], [8.4, dark]], belly: blue,
    wing: [green, brown, green, dark], under: blue, tailplane: green, fin: green, rudder: [dark],
  },
  fit: (b) => {
    b.turned(spinner(0.36, 0.66, 0.2), 0xb0342a, 0, b.props[0]);
    exhausts(b, 0.7, 6, 0.2, (z) => 0.46 + z * 0.04, 0.2);
    b.fairing([ // air intake on top of the cowl
      { z: 1.2, w: 0.14, top: 0.68, mid: 0.56, bot: 0.45, kt: 2.5, kb: 2 }, { z: 1.9, w: 0.16, top: 0.72, mid: 0.56, bot: 0.45, kt: 2.5, kb: 2 }, { z: 2.7, w: 0.05, top: 0.7, mid: 0.62, bot: 0.5, kt: 2, kb: 2 },
    ], green);
    b.rod(0.1, 0.02, 'inside', 'z', 0, 0.58, 1.19);
    b.fairing([ // armoured oil cooler
      { z: 2.2, w: 0.2, top: -0.65, mid: -0.8, bot: -0.96, kt: 4, kb: 4 }, { z: 2.8, w: 0.24, top: -0.65, mid: -0.8, bot: -1.0, kt: 4, kb: 4 }, { z: 3.7, w: 0.1, top: -0.65, mid: -0.74, bot: -0.82, kt: 3, kb: 3 },
    ], blue);
    b.rod(0.05, 0.4, 'steel', 'z', 0, 1.02, 5.35); // the rear gunner's 12.7 mm
    b.strut(V(0, 1.02, 5.4), V(0.12, 1.22, 6.7), 0.035, 'gun');
    b.strut(V(0, 1.24, 4.3), V(0, 1.8, 4.4), 0.018, dark, 1.8);
    b.wire(V(0, 1.78, 4.4), V(0, 1.84, 10.6));
    b.wheel(0, -0.3, 9.7, 0.17, 0x7a7d80);
    for (const s of [-1, 1] as const) {
      b.on(s);
      const y = wingY(POD), n = (z: number, w: number, top: number, bot: number) => ({ z, w, top: y + top, mid: y - 0.12, bot: y - bot, kt: 2.3, kb: 2.3 });
      b.fairing([n(2.2, 0.05, -0.02, 0.22), n(2.6, 0.26, 0.12, 0.46), n(3.4, 0.31, 0.16, 0.54), n(4.8, 0.27, 0.12, 0.46), n(6.2, 0.05, -0.02, 0.2)], blue, s * POD);
      b.wheel(s * POD, y - 0.36, 4.75, 0.38, 0x7a7d80); // half of each wheel stays out
      b.rod(0.045, 1.5, 'gun', 'z', s * 1.25, wingY(1.25), 2.35);
      b.rod(0.07, 0.4, 'steel', 'z', s * 1.25, wingY(1.25), 2.75);
      b.rod(0.025, 0.3, 'gun', 'z', s * 0.98, wingY(0.98), 2.6);
      for (let i = 0; i < 4; i++) { // rockets on their rails
        const p = b.at(0, s, 2.85 + i * 0.42, 0.34, false);
        b.box(0.05, 0.12, 0.8, 'steel', p.x, p.y - 0.04, p.z);
        b.rod(0.055, 0.6, 0x4b5648, 'z', p.x, p.y - 0.17, p.z - 0.1);
        b.blob(0.055, 0.055, 0.16, 'gun', p.x, p.y - 0.17, p.z - 0.42);
        for (const [w, h] of [[0.26, 0.015], [0.015, 0.26]]) b.box(w, h, 0.16, 0x4b5648, p.x, p.y - 0.17, p.z + 0.22);
      }
      b.on(0);
    }
  },
};
