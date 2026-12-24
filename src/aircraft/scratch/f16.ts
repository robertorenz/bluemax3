import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * General Dynamics F-16C Fighting Falcon (1978): 9.96 m span over the wingtip
 * missiles, 15.03 m long. Frameless bubble canopy, chin intake, blended
 * strakes and a single engine, in the three greys it has mostly worn.
 */
const POST = 13.9;
const DARK = '#59636c', MID = '#7a858e', PALE = '#98a2a9', RED = '#a82f22';
const body = sections([
  { z: 0, w: 0.03, top: 0.02, mid: 0, bot: -0.04, kt: 2, kb: 2 },
  { z: 0.9, w: 0.3, top: 0.25, mid: 0, bot: -0.32, kt: 2, kb: 2 },
  { z: 2.2, w: 0.47, top: 0.42, mid: 0, bot: -0.5, kt: 2, kb: 2 },
  { z: 3.8, w: 0.54, top: 0.54, mid: 0, bot: -0.56, kt: 2, kb: 2.1 },
  { z: 5.8, w: 0.7, top: 0.74, mid: 0, bot: -0.55, kt: 1.8, kb: 2.2 },
  { z: 8.0, w: 0.86, top: 0.72, mid: 0, bot: -0.72, kt: 1.8, kb: 2.3 },
  { z: 11, w: 0.72, top: 0.64, mid: 0, bot: -0.7, kt: 2, kb: 2.1 },
  { z: POST, w: 0.54, top: 0.54, mid: 0, bot: -0.54, kt: 2, kb: 2 },
]);
const W = cranked([[0.35, 3.9], [0.85, 5.6], [1.05, 6.75], [4.7, 9.75]], [[0.35, 10.95], [4.7, 10.95]], 0.4);

export const F16: Airframe = {
  key: 'f16', insignia: 'starGrey', scale: 0.8, offset: V(0, 1.15, -5.9), body, post: POST, metal: [0, 1.75], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, chord: 4.4, y: 0.04, thick: 0.045, camber: 0.004, spars: [0.2, 0.75], taut: true, split: true,
    aileron: { x0: 1.35, x1: 3.6, chord: 0.75 }, top: { x: 3.3, f: 0.46, r: 0.36 }, under: { x: 3.3, f: 0.46, r: 0.36 }, sheet: 2048,
  }],
  cockpit: { z: 3.95, half: 0.62, width: 0.36, depth: 0.75 },
  canopy: {
    frame: 0x59636c, blown: true, clear: true, frames: [5.2],
    keys: [
      { z: 2.35, w: 0.14, top: 0.48, mid: 0.36, bot: 0.3, kt: 2, kb: 2 }, { z: 3.1, w: 0.36, top: 0.93, mid: 0.38, bot: 0.3, kt: 2, kb: 2 },
      { z: 4.0, w: 0.45, top: 1.26, mid: 0.42, bot: 0.34, kt: 2, kb: 2 }, { z: 5.0, w: 0.43, top: 1.24, mid: 0.5, bot: 0.4, kt: 2, kb: 2 },
      { z: 6.4, w: 0.2, top: 0.86, mid: 0.64, bot: 0.54, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13.5, y: -0.02, rudderY: 0.95, post: 13.1, rake: 0.28,
    elev: sharp([0.85, 12.1], [2.85, 13.75], [2.85, 14.65], [2.5, 14.8], [0.85, 14.8]),
    fin: sharp([8.6, 0.6], [10.4, 0.98], [12.85, 3.35], [13.95, 3.35], [13.85, 3.05], [13.68, 3.05], [13.08, 0.92], [13.9, 0.92], [13.9, 0.4], [8.6, 0.4]),
    rudder: sharp([13.09, 0.932], [13.687, 3.04], [14.25, 3.04], [13.85, 0.932]),
  },
  retract: { x: 1.05, y: -1.85, z: 8.6, r: 0.36, top: -0.6, door: 0x98a2a9, third: { y: -1.92, z: 5.6, r: 0.25, top: -1.1 } },
  muzzles: [V(-0.75, 0.3, 4.6)],
  side: { z: 11.75, y: 0.3, r: 0.17 },
  paint: {
    seed: 1978, tape: [DARK, PALE],
    top: (r) => { r.base({ c: MID, r: 0.6 }); r.rect(0, -20, 2.6, 5, { c: DARK }); },
    under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: MID, r: 0.6 });
      r.fill((c) => { c.moveTo(2.6, 0.5); c.lineTo(4.8, 0.05); c.lineTo(10.6, 0.05); c.lineTo(12, 0.6); c.lineTo(12, 3); c.lineTo(2.6, 3); }, { c: DARK }); // dark saddle
      belly(r, body, PALE, 0.4);
      panels(r, [2.3, 3.2, 5.0, 6.4, 7.8, 9.6, 11, 12.4], [-0.45, 0.4]);
      r.text('USAF', 2.8, -0.12, 0.2, '#3b434a');
      r.fill((c) => c.ellipse(4.75, 0.3, 0.3, 0.05, 0, 0, 7), { c: '#1b1d20', h: 0.25 }); // gun port
      r.stain(12.2, 0, 1.7, 0, 0.8, '30,26,22', 0.45);
    },
    metal: (r) => { r.base({ c: '#6c767e', r: 0.55 }); panels(r, [1.7], []); },
    vert: (r) => {
      r.base({ c: DARK, r: 0.6 });
      r.rect(8, 2.98, 16, 3.2, { c: RED }); r.rect(8, 2.92, 16, 2.98, { c: '#e4e2da' });
      panels(r, [], [1.6, 2.3]);
    },
    horiz: (r) => { r.base({ c: MID, r: 0.6 }); panels(r, [1.5, 2.2], []); },
  },
  low: {
    hull: [[0, 0x717c85], [1.75, 0x7f8a93], [3.0, 0x74808a], [5.0, 0x5f6972], [6.6, 0x59636c], [8.0, 0x646e77], [9.6, 0x59636c], [11.2, 0x6c767f], [12.6, 0x5f6972]], belly: 0x9da7ae,
    wing: [0x74808a, 0x6b757e], under: 0x9da7ae, tailplane: 0x74808a, fin: 0x5f6972, rudder: [0x68727b],
  },
  fit: (b) => {
    b.rod(0.012, 0.7, 'steel', 'z', 0, 0, -0.3);
    b.fairing([ // chin intake and its duct
      { z: 4.55, w: 0.52, top: -0.56, mid: -0.86, bot: -1.2, kt: 3.4, kb: 2.3 }, { z: 5.6, w: 0.56, top: -0.4, mid: -0.8, bot: -1.24, kt: 3, kb: 2.4 },
      { z: 7.6, w: 0.64, top: -0.2, mid: -0.65, bot: -1.16, kt: 2.6, kb: 2.4 }, { z: 9.6, w: 0.6, top: -0.1, mid: -0.45, bot: -0.92, kt: 2.4, kb: 2.2 }, { z: 11.6, w: 0.4, top: -0.1, mid: -0.35, bot: -0.6, kt: 2, kb: 2 },
    ], 0x98a2a9);
    b.blob(0.47, 0.27, 0.02, 'inside', 0, -0.88, 4.56);
    nozzle(b, 0, 0, POST, 1.0, 0.54, 0.42);
    b.strut(V(0, 0.62, 13.3), V(0, 0.6, 14.35), 0.1, 0x59636c, 1); // brake-chute housing
    for (const s of [-1, 1] as const) {
      b.fairing([ // shelf beside the engine carrying the tailplane
        { z: 10.4, w: 0.1, top: 0.12, mid: 0, bot: -0.14, kt: 3, kb: 3 }, { z: 12, w: 0.26, top: 0.12, mid: 0, bot: -0.16, kt: 4, kb: 4 }, { z: 14.5, w: 0.2, top: 0.05, mid: 0, bot: -0.08, kt: 4, kb: 4 },
      ], 0x6b757e, s * 0.62);
      b.strut(V(s * 0.45, -0.5, 11.6), V(s * 0.72, -1.12, 11.9), 0.03, 0x7a858e, 14); // ventral fin
      b.on(s);
      const t = b.at(0, s, 4.66, 0.5, true);
      b.box(0.09, 0.12, 2.0, 0x59636c, s * 4.72, t.y - 0.03, 10.35);
      missile(b, s * 4.86, t.y - 0.03, 8.75, 2.95, 0.065);
      const p = b.at(0, s, 3.0, 0.4, false);
      b.box(0.09, 0.34, 1.6, 0x6b757e, p.x, p.y - 0.14, p.z + 0.2);
      missile(b, p.x, p.y - 0.4, p.z - 1.5, 3.6, 0.09);
      const q = b.at(0, s, 1.9, 0.45, false);
      b.box(0.1, 0.3, 1.8, 0x6b757e, q.x, q.y - 0.12, q.z);
      b.blob(0.3, 0.3, 2.3, 0x8b959c, q.x, q.y - 0.52, q.z); // drop tank
      b.on(0);
    }
  },
};
