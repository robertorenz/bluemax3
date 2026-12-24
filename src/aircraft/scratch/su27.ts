import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Sukhoi Su-27 Flanker (1985): 14.7 m span, 21.9 m long. Drooping nose,
 * swan-necked body blended into the wing, engines slung in separate tunnels,
 * a long tail sting, and pale blue splinter camouflage.
 */
const POST = 20.2, ENG = 1.35, FIN = 2.25;
const ICE = '#a8c3d2', BLUE = '#7ba0ba', SLATE = '#8d9ea8', PALE = '#b9ccd6';
const ice = 0xacc7d5, blue = 0x7fa4be, pale = 0xbccfd8;
const body = sections([
  { z: 0, w: 0.04, top: -0.3, mid: -0.34, bot: -0.4, kt: 2, kb: 2 },
  { z: 1.0, w: 0.4, top: 0.04, mid: -0.3, bot: -0.68, kt: 2, kb: 2 },
  { z: 2.6, w: 0.62, top: 0.42, mid: -0.18, bot: -0.8, kt: 2, kb: 2 },
  { z: 4.8, w: 0.72, top: 0.84, mid: 0, bot: -0.74, kt: 2, kb: 2.2 },
  { z: 7.2, w: 0.78, top: 1.06, mid: 0.08, bot: -0.48, kt: 1.9, kb: 2.4 },
  { z: 10, w: 1.0, top: 0.88, mid: 0.08, bot: -0.3, kt: 1.8, kb: 3 },
  { z: 13.5, w: 0.8, top: 0.56, mid: 0.05, bot: -0.26, kt: 1.9, kb: 3 },
  { z: 16.5, w: 0.42, top: 0.34, mid: 0, bot: -0.3, kt: 2, kb: 2 },
  { z: POST, w: 0.2, top: 0.2, mid: 0, bot: -0.2, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 7.6, w: 0.48, top: 0.0, mid: -0.62, bot: -1.2, kt: 8, kb: 6 },
  { z: 9.4, w: 0.56, top: 0.1, mid: -0.56, bot: -1.24, kt: 7, kb: 5 },
  { z: 12.5, w: 0.66, top: 0.22, mid: -0.42, bot: -1.1, kt: 3.2, kb: 3 },
  { z: 15.5, w: 0.68, top: 0.36, mid: -0.3, bot: -0.98, kt: 2.3, kb: 2.3 },
  { z: 17.8, w: 0.55, top: 0.25, mid: -0.3, bot: -0.85, kt: 2, kb: 2 },
]);
const W = cranked([[0.55, 4.9], [1.25, 6.2], [1.85, 7.9], [2.4, 9.75], [7.2, 14.1]], [[0.55, 15.4], [2.3, 15.3], [7.2, 16.1]], 0.48);

export const SU27: Airframe = {
  key: 'su27', insignia: 'soviet', scale: 0.62, offset: V(0, 1.35, -6.7), body, post: POST, metal: [0, 1.9], girth: 1.75, flex: true, modern: true,
  wings: [{
    ...W, chord: 6, y: 0.06, rise: -0.015, thick: 0.045, camber: 0.004, spars: [0.2, 0.72], taut: true,
    aileron: { x0: 3.0, x1: 5.6, chord: 0.85 }, top: { x: 5.1, f: 0.5, r: 0.7 }, under: { x: 5.1, f: 0.5, r: 0.7 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 7.6, z1: 17.8, x: ENG, girth: 1.6 },
  cockpit: { z: 4.5, half: 0.62, width: 0.38, depth: 0.85 },
  canopy: {
    frame: 0x7c929e, blown: true, frames: [3.75, 3.95],
    keys: [
      { z: 2.8, w: 0.17, top: 0.52, mid: 0.36, bot: 0.3, kt: 2.4, kb: 2 }, { z: 3.75, w: 0.42, top: 1.2, mid: 0.52, bot: 0.42, kt: 2.2, kb: 2 },
      { z: 4.6, w: 0.5, top: 1.5, mid: 0.62, bot: 0.52, kt: 2.1, kb: 2 }, { z: 5.6, w: 0.46, top: 1.46, mid: 0.74, bot: 0.62, kt: 2, kb: 2 },
      { z: 7.3, w: 0.18, top: 1.12, mid: 0.9, bot: 0.8, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 17.9, y: -0.2, rudderY: 0.9, post: 17.3, twin: FIN, rake: 0.36, thick: 0.1,
    elev: sharp([2.2, 16.0], [4.9, 18.35], [4.9, 19.4], [2.2, 18.9]),
    fin: sharp([13.6, 0.1], [14.2, 0.55], [16.65, 3.75], [18.4, 3.75], [18.28, 3.3], [17.35, 0.82], [17.9, 0.82], [17.9, 0.1]),
    keel: sharp([15.2, -0.3], [16.1, -1.35], [17.3, -1.35], [17.4, -0.3]),
    rudder: sharp([17.27, 0.84], [18.2, 3.31], [18.9, 3.31], [18.2, 0.84]),
  },
  retract: { x: 1.95, y: -2.35, z: 11.6, r: 0.5, top: -0.3, door: pale, leg: 0.07, third: { y: -2.45, z: 5.6, r: 0.35, top: -0.5 } },
  muzzles: [V(1.0, 0.3, 6.2)],
  rudderMark: { z: 16.75, y: 2.35, r: 0.5 },
  paint: {
    seed: 27, tape: [BLUE, PALE],
    top: (r) => camo(r, [ICE, BLUE, ICE, SLATE], 1.9, 0.7, 2), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      camo(r, [ICE, BLUE, ICE, SLATE], 1.9, 0.7, 2);
      belly(r, body, PALE, 0.45);
      panels(r, [2.8, 3.6, 5.8, 7.4, 9.6, 12, 14.4, 17], [-0.25, 0.5]);
      r.text('27', 2.15, -0.12, 0.62, '#b02c22');
    },
    metal: (r) => { r.base({ c: '#e3e5e2', r: 0.45 }); r.rect(1.75, -3, 2.2, 3, { c: ICE, r: 0.6 }); panels(r, [1.72], []); },
    pod: (r) => {
      camo(r, [ICE, BLUE], 1.9, 0.7, 2);
      belly(r, duct, PALE, 0.6);
      r.rect(15.0, -3, 18.2, 3, { c: '#7d7b76', r: 0.42, m: 0.6 });
      panels(r, [8.4, 9.6, 11, 12.6, 14, 15, 16.4], [-0.3, 0.3]);
      r.stain(15, 0, 2.6, 0, 0.9, '34,28,22', 0.5);
    },
    vert: (r) => { camo(r, [ICE, BLUE], 1.7, 0.6, 1); r.rect(13, 3.42, 19.5, 4, { c: '#e3e5e2' }); r.rect(13, -2, 19, -0.2, { c: PALE }); },
    horiz: (r) => camo(r, [ICE, BLUE], 1.7, 0.6, 1),
  },
  low: {
    hull: [[0, 0xe3e5e2], [1.9, ice], [3.6, blue], [5.6, ice], [7.6, blue], [10, ice], [12.5, blue], [15, ice]], belly: pale,
    pod: [[7.6, pale], [9.4, ice], [12.5, blue], [15, 0x7d7b76]],
    wing: [ice, blue], under: pale, tailplane: ice, fin: ice, rudder: [blue],
  },
  fit: (b) => {
    b.rod(0.014, 1.1, 'steel', 'z', 0, -0.34, -0.5);
    b.blob(0.13, 0.13, 0.16, 'glass', 0.12, 0.44, 2.72); // infra-red eye ahead of the windscreen
    b.fairing([ // tail sting
      { z: 17.6, w: 0.2, top: 0.24, mid: 0.02, bot: -0.2, kt: 2, kb: 2 }, { z: 20.2, w: 0.2, top: 0.2, mid: 0, bot: -0.2, kt: 2, kb: 2 }, { z: 21.4, w: 0.13, top: 0.14, mid: 0, bot: -0.14, kt: 2, kb: 2 },
    ], ice);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.86, 1.08, 0.03, 'inside', x, -0.62, 7.72);
      b.box(0.94, 0.05, 0.6, ice, x, -0.02, 7.4, -0.08); // drooping upper lip
      nozzle(b, x, -0.3, 17.7, 1.3, 0.56, 0.42, 2.8);
      b.fairing([ // boom under fin and tailplane
        { z: 13.2, w: 0.06, top: 0.16, mid: 0, bot: -0.16, kt: 3, kb: 3 }, { z: 15.2, w: 0.26, top: 0.22, mid: -0.06, bot: -0.36, kt: 3.4, kb: 3.4 }, { z: 18.6, w: 0.12, top: 0.05, mid: -0.12, bot: -0.3, kt: 3, kb: 3 },
      ], ice, s * 2.12);
      b.on(s);
      const t = b.at(0, s, 7.1, 0.5, true);
      b.box(0.1, 0.12, 2.4, blue, s * 7.24, t.y - 0.03, 15.0);
      missile(b, s * 7.4, t.y - 0.03, 13.4, 2.9, 0.075);
      for (const [at, len] of [[3.5, 3.9], [5.6, 2.9]]) {
        const p = b.at(0, s, at, 0.42, false);
        b.box(0.1, 0.32, 1.7, blue, p.x, p.y - 0.12, p.z);
        missile(b, p.x, p.y - 0.38, p.z - len * 0.55, len, len > 3 ? 0.12 : 0.08);
      }
      b.on(0);
    }
  },
};
