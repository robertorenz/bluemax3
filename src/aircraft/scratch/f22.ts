import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Lockheed Martin F-22A Raptor (2005): 13.6 m span, 18.9 m long. Chined
 * diamond fuselage, slanted intakes, clipped-diamond wings with matching
 * tailplanes, canted fins, and flat vectoring nozzles between them.
 */
const POST = 16.6, ENG = 0.86, FIN = 2.0;
const MID = '#77838c', DARK = '#56616a', PALE = '#97a2a9', EDGE = '#a9b3b9';
const mid = 0x7b8790, dark = 0x5a656e, pale = 0x98a3aa;
const body = sections([
  { z: 0, w: 0.03, top: 0.02, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 1.0, w: 0.42, top: 0.26, mid: 0, bot: -0.28, kt: 1.5, kb: 1.6 },
  { z: 2.6, w: 0.76, top: 0.5, mid: 0.02, bot: -0.5, kt: 1.5, kb: 1.7 },
  { z: 4.6, w: 0.98, top: 0.74, mid: 0.04, bot: -0.6, kt: 1.5, kb: 1.9 },
  { z: 7.0, w: 1.3, top: 0.86, mid: 0.06, bot: -0.62, kt: 1.6, kb: 2.6 },
  { z: 10, w: 1.5, top: 0.78, mid: 0.06, bot: -0.6, kt: 1.8, kb: 3.2 },
  { z: 13.5, w: 1.45, top: 0.6, mid: 0.04, bot: -0.5, kt: 2.2, kb: 3.2 },
  { z: POST, w: 1.2, top: 0.34, mid: 0, bot: -0.34, kt: 3, kb: 3 },
]);
const duct = sections([
  { z: 5.7, w: 0.42, top: 0.12, mid: -0.24, bot: -0.7, kt: 6, kb: 5 },
  { z: 7.2, w: 0.52, top: 0.14, mid: -0.24, bot: -0.76, kt: 6, kb: 5 },
  { z: 10.5, w: 0.62, top: 0.12, mid: -0.22, bot: -0.72, kt: 5, kb: 4 },
  { z: 14, w: 0.6, top: 0.1, mid: -0.15, bot: -0.58, kt: 4, kb: 4 },
  { z: 16.4, w: 0.48, top: 0.2, mid: -0.05, bot: -0.38, kt: 4, kb: 4 },
]);
const W = cranked([[1.0, 6.6], [1.35, 7.5], [5.75, 12.0], [6.78, 13.75]], [[1.0, 15.0], [5.4, 14.95], [6.78, 14.35]], 0.45);

export const F22: Airframe = {
  key: 'f22', insignia: 'starGrey', scale: 0.7, offset: V(0, 1.15, -6.4), body, post: POST, metal: [0, 1.9], girth: 2.0, flex: true, modern: true,
  wings: [{
    ...W, chord: 6, y: 0.08, rise: -0.03, thick: 0.04, camber: 0.003, spars: [0.12, 0.75], taut: true, split: true,
    aileron: { x0: 3.7, x1: 5.35, chord: 0.8 }, top: { x: 4.3, f: 0.5, r: 0.5 }, under: { x: 4.3, f: 0.5, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.7, z1: 16.4, x: ENG, girth: 1.2 },
  cockpit: { z: 4.2, half: 0.66, width: 0.38, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, clear: true, frames: [5.6],
    keys: [
      { z: 2.55, w: 0.14, top: 0.52, mid: 0.38, bot: 0.32, kt: 2, kb: 2 }, { z: 3.3, w: 0.38, top: 0.98, mid: 0.42, bot: 0.34, kt: 2, kb: 2 },
      { z: 4.3, w: 0.48, top: 1.32, mid: 0.48, bot: 0.4, kt: 2, kb: 2 }, { z: 5.4, w: 0.45, top: 1.26, mid: 0.58, bot: 0.48, kt: 2, kb: 2 },
      { z: 7.2, w: 0.16, top: 0.9, mid: 0.72, bot: 0.62, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 16.6, y: -0.02, rudderY: 0.35, post: 15.2, twin: FIN, cant: 0.48, rake: 0.18, thick: 0.1,
    elev: sharp([1.55, 14.95], [1.75, 14.95], [4.45, 17.1], [4.45, 17.75], [3.3, 18.75], [1.95, 17.7], [1.55, 17.4]),
    fin: sharp([12.1, 0.12], [12.6, 0.35], [14.35, 2.75], [15.75, 2.75], [15.62, 2.35], [15.2, 0.3], [15.7, 0.3], [15.7, 0.1]),
    rudder: sharp([15.18, 0.32], [15.56, 2.36], [16.35, 2.36], [16.55, 1.6], [16.2, 0.32]),
  },
  retract: { x: 1.6, y: -2.0, z: 9.8, r: 0.44, top: -0.4, door: pale, third: { y: -2.05, z: 4.6, r: 0.32, top: -0.5 } },
  muzzles: [V(1.05, 0.5, 7.4)],
  paint: {
    seed: 2005, tape: [MID, PALE],
    top: (r, w) => {
      r.base({ c: MID, r: 0.5, m: 0.15 });
      r.fill((c) => { c.moveTo(2.2, -1); c.lineTo(5, -4.2); c.lineTo(4.4, -8); c.lineTo(1.8, -8.6); }, { c: DARK, r: 0.5, m: 0.15 });
      r.line((c) => { for (let x = 1.1; x < 6.7; x += 0.1) c.lineTo(x, -(w.lead(x) + 0.08)); }, 0.18, { c: EDGE });
    },
    under: (r) => r.base({ c: PALE, r: 0.5 }),
    flank: (r) => {
      r.base({ c: MID, r: 0.5, m: 0.15 });
      r.fill((c) => { c.moveTo(6.4, 0.3); c.lineTo(8.6, 1.9); c.lineTo(13.2, 1.9); c.lineTo(11.4, 0.3); }, { c: DARK, r: 0.5, m: 0.15 });
      belly(r, body, PALE, 0.4);
      panels(r, [2.6, 3.6, 5.8, 8, 10.4, 12.6, 14.6], [0.25, 0.7]);
    },
    metal: (r) => { r.base({ c: '#828e96', r: 0.5 }); r.line((c) => { c.moveTo(0, 0); c.lineTo(2, 0); }, 0.05, { c: EDGE }); panels(r, [1.85], []); },
    pod: (r) => { r.base({ c: MID, r: 0.5 }); belly(r, duct, PALE, 0.35); panels(r, [6.4, 8.2, 10.2, 12.4, 14.6], [-0.2]); r.rect(15.4, -2, 17, 2, { c: '#6b6a66', r: 0.4, m: 0.6 }); },
    vert: (r) => {
      r.base({ c: MID, r: 0.5, m: 0.15 });
      r.fill((c) => { c.moveTo(12.3, 0); c.lineTo(14.4, 3); c.lineTo(15.1, 3); c.lineTo(13.6, 0); }, { c: EDGE });
      r.text('FF', 14.45, 1.5, 0.52, '#2b3339'); r.text('AF 05 094', 14.4, 0.92, 0.17, '#2b3339');
      r.rect(12, 2.52, 18, 2.68, { c: '#24406f' });
    },
    horiz: (r) => { r.base({ c: MID, r: 0.5, m: 0.15 }); panels(r, [2.4, 3.4], []); },
  },
  low: {
    hull: [[0, mid], [1.9, 0x848f98], [3.6, mid], [5.6, dark], [7.8, mid], [10.4, dark], [13, mid]], belly: pale,
    pod: [[5.7, pale], [7.2, mid], [10.5, pale], [14, 0x6e6d69]],
    wing: [mid, 0x737e87], under: pale, tailplane: mid, fin: mid, rudder: [dark],
  },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.8, 0.78, 0.03, 'inside', x, -0.28, 5.69);
      // Flat nozzle: hinged ramps above and below the jet.
      b.box(0.92, 0.66, 0.5, 0x5d5a57, x, -0.07, 16.55);
      for (const u of [-1, 1]) for (let i = 0; i < 3; i++) b.box(0.29, 0.05, 1.05, 0x4d4b49, x + (i - 1) * 0.31, -0.07 + u * 0.24, 17.25, u * 0.13);
      b.box(0.86, 0.36, 0.02, 'inside', x, -0.07, 17.0);
      b.glow(x, -0.07, 17.03, 0.17);
      b.flame(x, -0.07, 17.1, 2.6, 0.2);
      b.fairing([ // boom beside each engine, carrying the fin and tailplane
        { z: 11.8, w: 0.1, top: 0.24, mid: 0.05, bot: -0.2, kt: 3, kb: 3 }, { z: 14.4, w: 0.34, top: 0.28, mid: 0.02, bot: -0.26, kt: 4, kb: 4 }, { z: 17.2, w: 0.1, top: 0.1, mid: 0, bot: -0.1, kt: 3, kb: 3 },
      ], mid, s * 1.75);
    }
  },
};
