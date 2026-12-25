import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Lockheed Martin F-35B Lightning II (2015): 10.7 m span, 15.6 m long. The one
 * that lands on its tail pipe: a lift fan under the hump behind the cockpit and
 * a jet nozzle that swings down, in a stealthy skin with paler seams.
 */
const POST = 13.4, FIN = 1.45, IN = 0.98;
const TOP = '#6b757d', PALE = '#8a949b', TAPE = '#8b969d';
const top = 0x6f7981, dark = 0x646e76, pale = 0x8f999f;
const body = sections([
  { z: 0, w: 0.03, top: 0.0, mid: -0.04, bot: -0.08, kt: 2, kb: 2 },
  { z: 0.9, w: 0.42, top: 0.24, mid: -0.02, bot: -0.34, kt: 1.6, kb: 1.7 },
  { z: 2.2, w: 0.72, top: 0.5, mid: 0, bot: -0.58, kt: 1.6, kb: 1.8 },
  { z: 3.8, w: 0.92, top: 0.86, mid: 0.02, bot: -0.72, kt: 1.6, kb: 2 },
  { z: 5.4, w: 1.06, top: 1.14, mid: 0.04, bot: -0.8, kt: 1.7, kb: 2.6 },
  { z: 7.6, w: 1.1, top: 1.04, mid: 0.04, bot: -0.84, kt: 1.8, kb: 3 },
  { z: 10.2, w: 1.0, top: 0.8, mid: 0.04, bot: -0.7, kt: 2, kb: 2.8 },
  { z: 12.2, w: 0.76, top: 0.6, mid: 0.02, bot: -0.52, kt: 2, kb: 2.2 },
  { z: POST, w: 0.58, top: 0.54, mid: 0, bot: -0.54, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 4.1, w: 0.38, top: 0.24, mid: -0.18, bot: -0.62, kt: 4, kb: 4 },
  { z: 5.2, w: 0.48, top: 0.36, mid: -0.18, bot: -0.72, kt: 4, kb: 4 },
  { z: 8.4, w: 0.52, top: 0.36, mid: -0.16, bot: -0.7, kt: 4, kb: 4 },
  { z: 11.2, w: 0.44, top: 0.26, mid: -0.1, bot: -0.46, kt: 3, kb: 3 },
  { z: 12.8, w: 0.2, top: 0.12, mid: -0.05, bot: -0.2, kt: 3, kb: 3 },
]);
const W = cranked([[0.9, 5.6], [1.4, 6.5], [5.1, 9.45], [5.35, 9.75]], [[0.9, 11.4], [5.1, 10.75], [5.35, 10.45]], 0.42);

export const F35: Airframe = {
  key: 'f35', insignia: 'starGrey', scale: 0.86, offset: V(0, 1.2, -6.1), body, post: POST, metal: [0, 1.5], girth: 1.9, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: 0.14, rise: -0.02, thick: 0.05, camber: 0.003, spars: [0.14, 0.74], taut: true, split: true,
    aileron: { x0: 2.4, x1: 4.8, chord: 0.7 }, top: { x: 3.7, f: 0.48, r: 0.42 }, under: { x: 3.7, f: 0.48, r: 0.42 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.1, z1: 12.8, x: IN, girth: 1.1 },
  cockpit: { z: 3.35, half: 0.6, width: 0.37, depth: 0.8 },
  canopy: {
    frame: dark, blown: true, clear: true, frames: [2.75, 4.2],
    keys: [
      { z: 1.95, w: 0.12, top: 0.48, mid: 0.36, bot: 0.3, kt: 2, kb: 2 }, { z: 2.6, w: 0.37, top: 0.9, mid: 0.4, bot: 0.34, kt: 2, kb: 2 },
      { z: 3.4, w: 0.48, top: 1.26, mid: 0.48, bot: 0.4, kt: 2, kb: 2 }, { z: 4.2, w: 0.46, top: 1.3, mid: 0.6, bot: 0.5, kt: 2, kb: 2 }, { z: 4.95, w: 0.3, top: 1.12, mid: 0.76, bot: 0.66, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13.1, y: 0.0, rudderY: 0.45, post: 12.3, twin: FIN, cant: 0.38, rake: 0.26, thick: 0.09,
    elev: sharp([1.35, 12.05], [1.6, 12.05], [3.5, 13.75], [3.5, 14.35], [1.75, 14.7], [1.35, 14.4]),
    fin: sharp([9.6, 0.15], [10.1, 0.4], [11.75, 2.25], [12.92, 2.25], [12.8, 2.0], [12.3, 0.4], [12.6, 0.2]),
    rudder: sharp([12.28, 0.42], [12.74, 2.0], [13.35, 2.0], [13.2, 0.42]),
  },
  retract: { x: 1.4, y: -1.95, z: 8.7, r: 0.4, top: -0.4, door: pale, leg: 0.06, third: { y: -2.0, z: 3.5, r: 0.28, top: -0.5 } },
  muzzles: [V(-0.75, 0.45, 4.9), V(0.75, 0.45, 4.9)],
  paint: {
    seed: 35, tape: [TOP, PALE],
    top: (r, w) => {
      r.base({ c: TOP, r: 0.55, m: 0.12 });
      const at = (x: number, f: number) => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      for (const f of [0.13, 0.74]) r.line((c) => { for (const x of [1.4, 3, 5.0]) c.lineTo(x, at(x, f)); }, 0.075, { c: TAPE });
      for (const x of [2.35, 4.85]) r.line((c) => { c.moveTo(x, at(x, 0)); c.lineTo(x, at(x, 1)); }, 0.07, { c: TAPE });
    },
    under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      r.base({ c: TOP, r: 0.55, m: 0.12 });
      belly(r, body, PALE, 0.36);
      panels(r, [2.7, 6.6, 8.2, 9.8], [0.5]);
      for (const z of [2.0, 5.0, 7.1, 10.8]) r.line((c) => { c.moveTo(z - 0.25, -0.3); c.lineTo(z, 0.3); c.lineTo(z - 0.25, 0.9); c.lineTo(z, 1.8); }, 0.08, { c: TAPE });
      r.text('MARINES', 9.3, 0.62, 0.26, '#333b41');
    },
    metal: (r) => { r.base({ c: '#6f7a82', r: 0.5 }); r.line((c) => { c.moveTo(1.1, -1); c.lineTo(1.35, 0); c.lineTo(1.1, 1); }, 0.07, { c: TAPE }); },
    pod: (r) => { r.base({ c: TOP, r: 0.55, m: 0.12 }); belly(r, duct, PALE, 0.36); panels(r, [6.2, 9.4], [0]); r.line((c) => { c.moveTo(4.6, -1); c.lineTo(4.95, 0); c.lineTo(4.6, 1); }, 0.08, { c: TAPE }); },
    vert: (r) => {
      r.base({ c: TOP, r: 0.55, m: 0.12 });
      r.line((c) => { c.moveTo(10.2, 0.4); c.lineTo(11.85, 2.2); }, 0.1, { c: TAPE });
      r.text('VM', 11.9, 1.32, 0.46, '#333b41'); r.text('05', 12.05, 0.86, 0.24, '#333b41');
      r.rect(9, 2.02, 15, 2.14, { c: '#8f2b22' });
    },
    horiz: (r) => { r.base({ c: TOP, r: 0.55, m: 0.12 }); r.line((c) => { c.moveTo(1.6, -12.2); c.lineTo(3.4, -13.8); }, 0.09, { c: TAPE }); },
  },
  low: {
    hull: [[0, dark], [1.5, top], [2.8, dark], [4.6, top], [6.6, dark], [8.8, top], [11, dark]], belly: pale,
    pod: [[4.1, pale], [5.2, top], [8.4, dark], [11.2, top]],
    wing: [top, dark], under: pale, tailplane: top, fin: top, rudder: [dark],
  },
  fit: (b) => {
    // Lift-fan door behind the canopy, and its louvred outlet under the belly.
    b.fairing([
      { z: 4.7, w: 0.2, top: 1.02, mid: 0.8, bot: 0.7, kt: 2, kb: 2 }, { z: 5.3, w: 0.62, top: 1.2, mid: 0.72, bot: 0.6, kt: 2.6, kb: 2 }, { z: 6.7, w: 0.64, top: 1.17, mid: 0.68, bot: 0.6, kt: 2.6, kb: 2 }, { z: 7.9, w: 0.2, top: 0.98, mid: 0.76, bot: 0.66, kt: 2, kb: 2 },
    ], top);
    b.box(0.84, 0.012, 1.1, dark, 0, 1.195, 5.95, 0.02);
    b.box(0.9, 0.03, 1.0, 'inside', 0, -0.83, 6.0);
    for (let i = 0; i < 6; i++) b.box(0.9, 0.05, 0.05, pale, 0, -0.85, 5.6 + i * 0.16);
    b.box(0.3, 0.16, 0.3, 'glass', 0, -0.46, 1.65); // targeting window under the chin
    // The tail pipe turns down for a vertical landing.
    b.swivel(0, 0, POST - 0.05, () => {
      b.blob(0.54, 0.53, 0.5, 0x5d5a57, 0, 0, 0);
      b.rod(0.4, 0.95, 0x6b6864, 'z', 0, 0, 0.5, 0.52);
      for (let i = 0; i < 14; i++) {
        const q = (i * Math.PI) / 7;
        b.strut(V(0.53 * Math.cos(q), 0.53 * Math.sin(q), 0.1), V(0.41 * Math.cos(q), 0.41 * Math.sin(q), 1.0), 0.022, 'gun');
      }
      b.rod(0.36, 0.02, 'inside', 'z', 0, 0, 0.98);
      b.flame(0, 0, 1.0, 2.4, 0.25);
    });
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.blob(0.33, 0.4, 0.02, 'inside', x, -0.19, 4.09);
      b.box(0.74, 0.84, 0.03, 'inside', x, -0.19, 4.4, 0.12);
      b.blob(0.2, 0.36, 0.7, top, s * 0.72, -0.14, 4.35); // the bump that replaces an intake splitter
      b.fairing([ // boom beside the engine
        { z: 10.2, w: 0.1, top: 0.24, mid: 0.06, bot: -0.12, kt: 3, kb: 3 }, { z: 12.0, w: 0.26, top: 0.28, mid: 0.04, bot: -0.2, kt: 4, kb: 4 }, { z: 14.4, w: 0.08, top: 0.08, mid: 0, bot: -0.08, kt: 3, kb: 3 },
      ], top, s * 1.32);
    }
  },
};
