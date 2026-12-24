import { belly, insignia, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * McDonnell Douglas F/A-18C Hornet (1983): 12.3 m span over the wingtip
 * missiles, 17.07 m long. Long curved leading-edge extensions, D-shaped
 * intakes tucked beneath them, and outward-canted fins set well ahead of the
 * tailplane.
 */
const POST = 15.7, ENG = 0.72, FIN = 1.12;
const TOP = '#8e99a1', PALE = '#b2babf', BLUE = '#223a66', GOLD = '#d3a52e';
const body = sections([
  { z: 0, w: 0.03, top: 0.02, mid: 0, bot: -0.04, kt: 2, kb: 2 },
  { z: 0.9, w: 0.32, top: 0.27, mid: 0, bot: -0.34, kt: 2, kb: 2 },
  { z: 2.2, w: 0.48, top: 0.46, mid: 0, bot: -0.56, kt: 2, kb: 2 },
  { z: 4.0, w: 0.56, top: 0.62, mid: 0, bot: -0.66, kt: 2, kb: 2.3 },
  { z: 6.0, w: 0.62, top: 0.82, mid: 0, bot: -0.66, kt: 2, kb: 2.6 },
  { z: 8.5, w: 0.78, top: 0.78, mid: 0, bot: -0.68, kt: 2, kb: 3 },
  { z: 12, w: 0.8, top: 0.6, mid: 0, bot: -0.6, kt: 2.2, kb: 3 },
  { z: POST, w: 0.4, top: 0.3, mid: 0, bot: -0.34, kt: 2.4, kb: 2.4 },
]);
const duct = sections([
  { z: 7.0, w: 0.4, top: 0.12, mid: -0.3, bot: -0.82, kt: 4, kb: 2.4 },
  { z: 8.4, w: 0.48, top: 0.2, mid: -0.26, bot: -0.84, kt: 4, kb: 2.6 },
  { z: 11, w: 0.58, top: 0.46, mid: -0.1, bot: -0.76, kt: 3, kb: 2.6 },
  { z: 14, w: 0.6, top: 0.52, mid: 0, bot: -0.6, kt: 2.3, kb: 2.3 },
  { z: 15.5, w: 0.48, top: 0.48, mid: 0, bot: -0.48, kt: 2, kb: 2 },
]);
const W = cranked([[0.4, 4.2], [0.85, 5.0], [1.2, 6.1], [1.42, 7.4], [1.6, 8.5], [5.7, 10.45]], [[0.4, 12.3], [5.7, 12.3]], 0.42);

export const F18: Airframe = {
  key: 'f18', insignia: 'starGrey', scale: 0.72, offset: V(0, 1.15, -6.1), body, post: POST, metal: [0, 1.75], girth: 1.4, flex: true, modern: true,
  wings: [{
    ...W, chord: 4.6, y: 0.26, rise: -0.04, thick: 0.045, camber: 0.005, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 3.8, x1: 5.5, chord: 0.62 }, top: { x: 3.7, f: 0.46, r: 0.42 }, under: { x: 3.7, f: 0.46, r: 0.42 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 7.0, z1: 15.5, x: ENG, girth: 1.4 },
  cockpit: { z: 4.2, half: 0.6, width: 0.35, depth: 0.78 },
  canopy: {
    frame: 0x7d8890, blown: true, frames: [3.45, 5.3],
    keys: [
      { z: 2.55, w: 0.15, top: 0.54, mid: 0.4, bot: 0.34, kt: 2.3, kb: 2 }, { z: 3.45, w: 0.4, top: 1.1, mid: 0.44, bot: 0.36, kt: 2.1, kb: 2 },
      { z: 4.3, w: 0.45, top: 1.34, mid: 0.5, bot: 0.42, kt: 2.1, kb: 2 }, { z: 5.3, w: 0.42, top: 1.28, mid: 0.6, bot: 0.5, kt: 2, kb: 2 },
      { z: 6.7, w: 0.16, top: 0.9, mid: 0.72, bot: 0.62, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 15.6, y: -0.08, rudderY: 0.85, post: 13.72, twin: FIN, cant: 0.35, rake: 0.42,
    elev: sharp([1.3, 14.0], [3.35, 15.9], [3.45, 16.95], [3.1, 17.05], [1.3, 16.2]),
    fin: sharp([10.6, 0.25], [11.6, 0.6], [13.7, 3.1], [15.1, 3.1], [14.95, 2.6], [14.48, 2.6], [13.7, 0.82], [14.2, 0.82], [14.0, 0.25]),
    rudder: sharp([13.71, 0.832], [14.487, 2.59], [14.95, 2.59], [14.3, 0.832]),
  },
  retract: { x: 1.5, y: -1.95, z: 9.6, r: 0.38, top: -0.5, door: 0xb2babf, third: { y: -2.0, z: 4.2, r: 0.28, top: -0.55 } },
  muzzles: [V(0, 0.42, 1.3)],
  side: { z: 6.2, y: -0.24, r: 0.2 },
  paint: {
    seed: 1983, tape: [TOP, PALE],
    top: (r) => r.base({ c: TOP, r: 0.55 }), under: (r) => r.base({ c: PALE, r: 0.55 }),
    flank: (r) => {
      r.base({ c: TOP, r: 0.55 });
      belly(r, body, PALE, 0.6);
      panels(r, [2.5, 3.4, 5.5, 7.4, 9, 11, 13], [-0.4, 0.42]);
      r.text('NAVY', 4.95, -0.24, 0.24, '#4b555d');
      r.text('200', 2.25, -0.12, 0.26, '#3f484f');
      r.rect(2.9, -0.06, 4.6, 0.0, { c: BLUE });
    },
    metal: (r) => { r.base({ c: '#99a3aa', r: 0.5 }); panels(r, [1.7], []); r.fill((c) => c.ellipse(1.35, 0.52, 0.16, 0.05, 0, 0, 7), { c: '#1b1d20', h: 0.25 }); },
    pod: (r) => {
      r.base({ c: TOP, r: 0.55 });
      belly(r, duct, PALE, 0.5);
      r.rect(13.6, -2, 16, 2, { c: '#77756f', r: 0.42, m: 0.6 });
      panels(r, [7.5, 8.4, 9.6, 10.8, 12, 13.6, 14.6], [-0.3, 0.2]);
      insignia(r, 'starGrey', 11.4, -0.18, 0.26);
      r.stain(13.2, 0, 2.2, 0, 0.8, '34,28,22', 0.5);
    },
    vert: (r) => {
      r.base({ c: BLUE, r: 0.5 });
      r.rect(9, 0, 18, 0.72, { c: TOP });
      r.rect(9, 0.72, 18, 0.8, { c: GOLD }); r.rect(9, 2.7, 18, 2.86, { c: GOLD });
      r.fill((c) => { for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.15 : 0.38; c.lineTo(13.5 + q * Math.cos(a), 1.75 + q * Math.sin(a)); } }, { c: GOLD });
    },
    horiz: (r) => { r.base({ c: TOP, r: 0.55 }); panels(r, [2, 2.8], []); },
  },
  low: {
    hull: [[0, 0x99a3aa], [1.75, 0x929da5], [3.2, 0x89949c], [5.2, 0x929da5], [7.2, 0x89949c], [9.4, 0x929da5], [12, 0x89949c]], belly: 0xb6bec3,
    pod: [[7.0, 0xaab3b9], [8.4, 0xb2babf], [11, 0xaab3b9], [13.6, 0x7a7873], [14.8, 0x6e6c67]],
    wing: [0x929da5, 0x89949c], under: 0xb6bec3, tailplane: 0x929da5, fin: 0x2a4474, rudder: [0x223a66],
  },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.blob(0.37, 0.43, 0.02, 'inside', x, -0.33, 7.01);
      nozzle(b, x, 0, 15.5, 1.05, 0.47, 0.35);
      b.fairing([ // tailplane shoulder
        { z: 12.4, w: 0.05, top: 0.2, mid: 0.05, bot: -0.1, kt: 2.5, kb: 2.5 }, { z: 14, w: 0.18, top: 0.22, mid: 0, bot: -0.3, kt: 3, kb: 3 }, { z: 16.1, w: 0.08, top: 0.05, mid: -0.08, bot: -0.2, kt: 2.5, kb: 2.5 },
      ], 0x89949c, s * 1.24);
      missile(b, s * 1.25, -0.86, 8.6, 3.6, 0.1);
      b.on(s);
      const t = b.at(0, s, 5.66, 0.5, true);
      b.box(0.09, 0.12, 2.0, 0x7d8890, s * 5.74, t.y - 0.03, 11.3);
      missile(b, s * 5.9, t.y - 0.03, 9.6, 2.95, 0.065);
      for (const [x1, tank] of [[2.5, 1], [3.75, 0]]) {
        const p = b.at(0, s, x1, 0.45, false);
        b.box(0.1, 0.36, 1.7, 0x89949c, p.x, p.y - 0.14, p.z);
        if (tank) b.blob(0.33, 0.33, 2.3, 0xaab3b9, p.x, p.y - 0.6, p.z);
        else for (const q of [-1, 1]) b.blob(0.14, 0.14, 1.1, 0x5c6650, p.x + q * 0.2, p.y - 0.42, p.z); // bombs on a twin rack
      }
      b.on(0);
    }
  },
};
