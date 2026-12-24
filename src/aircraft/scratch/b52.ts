import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, sharp } from './parts';

/**
 * Boeing B-52H Stratofortress (1961): 56.4 m span, 48.5 m long. Slab-sided
 * fuselage under a high swept wing, eight turbofans in four twin pods slung
 * ahead of it, tip tanks, and bicycle gear with outriggers near the tips.
 */
const POST = 48, TIP = 28.2, SWEEP = 0.748, LE = 13;
const GREY = '#7d868e', DEEP = '#6d767e', DARK = '#3f474e';
const skin = 0x7d868e, deep = 0x6d767e, dark = 0x3f474e, WINDOW = 0x151a1f;
const body = sections([
  { z: 0, w: 0.1, top: 0.0, mid: -0.15, bot: -0.3, kt: 2, kb: 2 },
  { z: 0.6, w: 0.8, top: 0.62, mid: -0.12, bot: -0.95, kt: 2, kb: 2 },
  { z: 1.6, w: 1.18, top: 1.0, mid: -0.06, bot: -1.4, kt: 2.1, kb: 2.3 },
  { z: 2.7, w: 1.38, top: 1.25, mid: 0, bot: -1.7, kt: 2.3, kb: 2.6 },
  { z: 4.4, w: 1.5, top: 1.98, mid: 0, bot: -1.9, kt: 2.5, kb: 3 },
  { z: 9, w: 1.52, top: 2.0, mid: 0, bot: -1.95, kt: 2.6, kb: 3.2 },
  { z: 30, w: 1.52, top: 2.0, mid: 0, bot: -1.95, kt: 2.6, kb: 3.2 },
  { z: 38, w: 1.36, top: 1.9, mid: 0.1, bot: -1.45, kt: 2.5, kb: 2.8 },
  { z: 44, w: 0.92, top: 1.62, mid: 0.3, bot: -0.5, kt: 2.3, kb: 2.4 },
  { z: 47.2, w: 0.58, top: 1.25, mid: 0.45, bot: -0.1, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.55, mid: 0.45, bot: 0.38, kt: 2, kb: 2 },
]);
const W = cranked([[0, LE], [TIP, LE + TIP * SWEEP]], [[0, 22.4], [TIP, 37.8]], 1.6);
const RISE = 0.02, HIGH = 1.3;

export const B52: Airframe = {
  key: 'b52', insignia: 'starGrey', scale: 0.27, offset: V(0, 0.5, -6.6), body, post: POST, metal: [0, 2.2], girth: 2.95, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: HIGH, rise: RISE, thick: 0.1, camber: 0.01, spars: [0.2, 0.62], taut: true, split: true,
    aileron: { x0: 14.4, x1: 17.2, chord: 1.6 }, top: { x: 21, f: 0.48, r: 1.35 }, under: { x: 21, f: 0.48, r: 1.35 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.5, width: 0.4 },
  tail: {
    hingeZ: 43.4, y: 0.75, rudderY: 1.75, post: 45.4, rake: 0.12, thick: 0.32,
    elev: sharp([0.5, 39.6], [8.45, 45.1], [8.45, 47.1], [0.5, 46.2]),
    fin: sharp([37.4, 1.2], [43.1, 7.6], [46.85, 7.6], [46.1, 7.5], [45.38, 1.75], [46.3, 1.75], [46.3, 1.2]),
    rudder: sharp([45.42, 1.8], [46.12, 7.46], [46.83, 7.46], [46.32, 1.8]),
  },
  side: { z: 34.5, y: 0.35, r: 0.8 },
  retract: {
    x: 1.05, y: -2.7, z: 29.6, r: 0.58, top: -1.7, door: deep, leg: 0.13,
    more: [{ x: 1.05, y: -2.7, z: 14.6, r: 0.58, top: -1.7 }, { x: 22.6, y: -2.85, z: 32.2, r: 0.42, top: 1.55 }],
  },
  muzzles: [V(-1.1, -0.9, 0.9), V(1.1, -0.9, 0.9)],
  paint: {
    seed: 52, tape: [GREY, DEEP],
    top: (r, w) => {
      r.base({ c: GREY, r: 0.62 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { c.moveTo(2, at(2, 0.72)); c.lineTo(14, at(14, 0.72)); }, 0.06, { c: DARK, a: 0.7 }); // flap line
      r.line((c) => { for (const x of [1.6, 27.6]) c.lineTo(x, at(x, 0.02)); }, 0.3, { c: DEEP });
    },
    under: (r) => r.base({ c: DEEP, r: 0.62 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.62 });
      seams(r, [4.9, 7.5, 10.5, 13, 16.5, 20, 23.5, 27, 31, 36, 40, 43.5, 46], [1.35, -1.3]);
      r.text('U.S. AIR FORCE', 10.4, 0.2, 1.0, DARK);
    },
    metal: (r) => { r.base({ c: DARK, r: 0.6 }); seams(r, [1.5], []); },
    vert: (r) => { r.base({ c: GREY, r: 0.62 }); r.rect(36, 6.7, 48, 7.3, { c: '#c79a35' }); seams(r, [], [2.9, 4.6]); },
    horiz: (r) => { r.base({ c: GREY, r: 0.62 }); seams(r, [2.8, 5.6], []); },
  },
  low: {
    hull: [[0, dark], [0.6, dark], [1.6, dark], [2.7, skin], [4.4, deep], [9, skin], [15, deep], [22, skin], [30, deep], [38, skin], [44, deep], [47.2, dark]], belly: deep,
    wing: [skin, 0x747d85], under: deep, tailplane: skin, fin: skin, rudder: [deep],
  },
  fit: (b) => {
    // Flight-deck glazing, wrapped round the brow.
    b.facets([
      ...pane(body, 2.85, 3.85, 0.05, 0.42), ...pane(body, 2.9, 3.9, 0.48, 0.84), ...pane(body, 3.05, 4.05, 0.9, 1.22),
      ...pane(body, 4.2, 4.85, 0.95, 1.22), ...pane(body, 4.05, 4.6, 0.14, 0.44),
    ], WINDOW);
    for (const s of [-1, 1] as const) {
      b.blob(0.36, 0.34, 0.6, deep, s * 0.55, -1.3, 1.75); // night-vision turrets under the chin
      b.blob(0.2, 0.18, 0.12, WINDOW, s * 0.55, -1.32, 1.24);
      b.on(s);
      const wingY = (x: number): number => HIGH + RISE * x, lead = (x: number): number => LE + x * SWEEP;
      for (const at of [10.4, 18.3]) {
        const y = wingY(at) - 1.75, z = lead(at) - 3.9;
        b.box(0.26, 1.5, 3.6, deep, s * at, wingY(at) - 0.9, z + 4.1);
        b.box(0.9, 0.7, 3, deep, s * at, y + 0.05, z + 2.2);
        for (const side of [-0.8, 0.8]) {
          const x = s * at + side;
          const ring = (dz: number, r: number) => ({ z: z + dz, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
          b.fairing([ring(0, 0.62), ring(0.35, 0.74), ring(1.6, 0.76), ring(3.2, 0.62), ring(4.4, 0.46)], skin, x);
          b.rod(0.66, 0.16, 'alu', 'z', x, y, z + 0.05, 0.62);
          b.rod(0.55, 0.03, 'inside', 'z', x, y, z - 0.03);
          b.blob(0.2, 0.2, 0.26, 'alu', x, y, z - 0.03);
          b.rod(0.33, 0.7, 0x4b4744, 'z', x, y, z + 4.65, 0.42);
          b.rod(0.25, 0.03, 0xd07a3c, 'z', x, y, z + 5.01); // hot section, seen from astern
        }
      }
      const x = 24.6, y = wingY(x) - 0.95, z = lead(x) - 1.4; // drop tank
      const tank = (dz: number, r: number) => ({ z: z + dz, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([tank(0, 0.04), tank(0.9, 0.4), tank(2.6, 0.5), tank(4.4, 0.36), tank(5.8, 0.04)], deep, s * x);
      b.box(0.14, 0.8, 1.8, deep, s * x, y + 0.6, z + 2.8);
      b.on(0);
    }
    b.blob(0.3, 0.22, 1.3, deep, 0, 2.0, 11); // aerial fairings along the spine
    b.blob(0.3, 0.2, 1.0, deep, 0, 2.0, 26);
  },
};
