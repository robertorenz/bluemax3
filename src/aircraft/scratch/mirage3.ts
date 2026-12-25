import { belly, camo, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Dassault Mirage III (1961): 8.2 m span, 15 m long. A pure delta with no
 * tailplane, a wasp-waisted fuselage, and half-round intakes whose shock cones
 * the French call "souris", the mice.
 */
const POST = 13.9, IN = 0.62;
const GREEN = '#4b5b48', GREY = '#66788a', PALE = '#aab4ba', INK = '#1d1e20';
const green = 0x52634f, grey = 0x6b7d8f, pale = 0xaeb8be;
const body = sections([
  { z: 0, w: 0.04, top: 0.03, mid: 0, bot: -0.04, kt: 2, kb: 2 },
  { z: 0.9, w: 0.27, top: 0.25, mid: 0, bot: -0.3, kt: 2, kb: 2 },
  { z: 2.4, w: 0.48, top: 0.48, mid: 0, bot: -0.54, kt: 2, kb: 2 },
  { z: 4.2, w: 0.58, top: 0.8, mid: 0, bot: -0.64, kt: 1.9, kb: 2.1 },
  { z: 6.4, w: 0.7, top: 0.9, mid: 0, bot: -0.7, kt: 1.8, kb: 2.2 },
  { z: 9.0, w: 0.64, top: 0.84, mid: 0, bot: -0.66, kt: 1.8, kb: 2.1 },
  { z: 11.6, w: 0.62, top: 0.74, mid: 0, bot: -0.62, kt: 1.9, kb: 2 },
  { z: POST, w: 0.5, top: 0.52, mid: 0, bot: -0.5, kt: 2, kb: 2 },
]);
const duct = sections([
  { z: 4.35, w: 0.3, top: 0.46, mid: -0.02, bot: -0.5, kt: 2, kb: 2 },
  { z: 4.9, w: 0.34, top: 0.5, mid: -0.02, bot: -0.54, kt: 2, kb: 2 },
  { z: 6.6, w: 0.32, top: 0.5, mid: -0.03, bot: -0.56, kt: 2, kb: 2 },
  { z: 8.6, w: 0.05, top: 0.2, mid: -0.05, bot: -0.3, kt: 2, kb: 2 },
]);
const W = cranked([[0.4, 5.75], [3.85, 12.0], [4.11, 12.65]], [[0.4, 13.0], [4.11, 13.05]], 0.42);

export const MIRAGE3: Airframe = {
  key: 'mirage3', insignia: 'french', scale: 0.92, offset: V(0, 1.2, -6.9), body, post: POST, metal: [0, 1.9], girth: 1.55, flex: true, modern: true,
  wings: [{
    ...W, chord: 5, y: -0.4, rise: -0.017, thick: 0.045, camber: 0.004, spars: [0.3, 0.6], taut: true,
    aileron: { x0: 1.9, x1: 3.7, chord: 0.62 }, top: { x: 2.35, f: 0.6, r: 0.5 }, under: { x: 2.35, f: 0.6, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 4.35, z1: 8.6, x: IN, girth: 0.9 },
  cockpit: { z: 3.35, half: 0.55, width: 0.33, depth: 0.8 },
  canopy: {
    frame: green, blown: true, frames: [2.75, 2.95],
    keys: [
      { z: 2.1, w: 0.15, top: 0.5, mid: 0.38, bot: 0.32, kt: 2.6, kb: 2 }, { z: 2.75, w: 0.34, top: 0.92, mid: 0.4, bot: 0.34, kt: 2.4, kb: 2 },
      { z: 3.4, w: 0.4, top: 1.12, mid: 0.44, bot: 0.36, kt: 2.1, kb: 2 }, { z: 4.1, w: 0.37, top: 1.1, mid: 0.52, bot: 0.44, kt: 2, kb: 2 }, { z: 5.0, w: 0.24, top: 0.94, mid: 0.64, bot: 0.54, kt: 1.9, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 13.2, y: 0, rudderY: 0.95, post: 13.4, rake: 0.22,
    fin: sharp([8.3, 0.7], [9.5, 1.15], [12.55, 3.35], [13.92, 3.35], [13.85, 2.95], [13.4, 0.9], [13.5, 0.4], [8.3, 0.4]),
    rudder: sharp([13.38, 0.94], [13.83, 2.96], [14.35, 2.96], [14.1, 0.94]),
  },
  retract: { x: 1.45, y: -1.7, z: 9.3, r: 0.38, top: -0.4, door: pale, leg: 0.05, third: { y: -1.75, z: 3.6, r: 0.25, top: -0.5 } },
  muzzles: [V(-0.42, -0.72, 4.9), V(0.42, -0.72, 4.9)],
  paint: {
    seed: 1961, tape: [GREEN, PALE],
    top: (r) => camo(r, [GREY, GREEN], 1.7, 0.7, 0.9), under: (r) => r.base({ c: PALE, r: 0.5 }),
    flank: (r) => {
      camo(r, [GREY, GREEN], 1.9, 0.6, 0.9);
      belly(r, body, PALE, 0.22);
      panels(r, [2.2, 3.9, 9.4, 10.8, 12.2], [-0.35, 0.45]);
      r.text('3-JD', 10.2, 0.1, 0.5, '#e6e4da');
      r.stain(12.4, 0, 1.4, 0, 0.7, '34,30,26', 0.45);
    },
    metal: (r) => { r.base({ c: '#26282c', r: 0.5 }); r.rect(1.35, -3, 3, 3, { c: GREY, r: 0.55 }); panels(r, [1.36], []); },
    pod: (r) => {
      camo(r, [GREY, GREEN], 1.9, 0.6, 0.9);
      r.rect(4.2, -2, 4.5, 2, { c: '#a8301f', r: 0.5 });
      for (const [q, c] of [[0.3, '#d0a63a'], [0.27, '#a8301f'], [0.18, '#e9e4d6'], [0.09, '#2f4f86']] as const) r.fill((k) => k.arc(5.75, 0.0, q, 0, 7), { c, r: 0.6 });
      panels(r, [5.1, 6.6], []);
    },
    vert: (r) => {
      camo(r, [GREEN, GREY], 1.8, 0.5, 2);
      ['#2f4f86', '#e9e4d6', '#a8301f'].forEach((c, i) => r.fill((k) => { const x = 13.35 + i * 0.21; k.moveTo(x, 0.8); k.lineTo(x + 0.47, 3.1); k.lineTo(x + 0.9, 3.1); k.lineTo(x + 0.43, 0.8); }, { c, r: 0.6 }));
      r.text('III', 12.35, 1.9, 0.5, '#e6e4da');
      r.rect(9, 3.18, 16, 4, { c: INK, r: 0.5 });
    },
    horiz: (r) => r.base({ c: GREEN }),
  },
  low: {
    hull: [[0, 0x2a2c30], [1.3, grey], [2.8, green], [4.4, grey], [6.6, green], [9.0, grey], [11, green], [12.6, grey]], belly: pale,
    pod: [[4.35, 0xa8301f], [4.55, grey], [6.6, green]],
    wing: [grey, green], under: pale, tailplane: green, fin: green, rudder: [0x2f4f86, 0xe9e4d6, 0xa8301f],
  },
  fit: (b) => {
    b.rod(0.018, 1.5, 'steel', 'z', 0, 0, -0.7);
    nozzle(b, 0, 0, POST, 0.7, 0.48, 0.4, 2.6);
    b.blob(0.3, 0.3, 2.1, pale, 0, -1.12, 7.6); // centreline tank
    b.box(0.09, 0.3, 1.2, pale, 0, -0.78, 7.6);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.blob(0.28, 0.45, 0.02, 'inside', x + s * 0.02, -0.02, 4.34);
      b.blob(0.17, 0.3, 0.62, 'alu', x - s * 0.08, -0.02, 4.45); // the "mouse"
      b.rod(0.05, 0.6, 'gun', 'z', s * 0.38, -0.66, 5.1);
      b.on(s);
      const q = b.at(0, s, 1.8, 0.3, false);
      b.box(0.08, 0.3, 1.2, pale, q.x, q.y - 0.1, q.z + 0.4);
      const t = (dz: number, r: number) => ({ z: q.z + dz, w: r, top: q.y - 0.42 + r, mid: q.y - 0.42, bot: q.y - 0.42 - r, kt: 2, kb: 2 });
      b.fairing([t(-1.7, 0.02), t(-0.9, 0.18), t(0.6, 0.25), t(2.0, 0.2), t(3.0, 0.03)], pale, q.x);
      const p = b.at(0, s, 3.05, 0.35, false);
      b.box(0.07, 0.24, 1.0, pale, p.x, p.y - 0.08, p.z + 0.2);
      missile(b, p.x, p.y - 0.27, p.z - 1.3, 2.7, 0.075);
      b.on(0);
    }
  },
};
