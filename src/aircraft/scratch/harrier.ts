import { belly, insignia, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, sharp } from './parts';

/**
 * McDonnell Douglas AV-8B Harrier II (1985): 9.25 m span, 14.1 m long. Big
 * half-round intakes, a drooping shoulder wing, wheels in line down the belly
 * with outriggers under the wings, and four nozzles that swing down to hover.
 */
const POST = 13.0, IN = 0.72;
const TOP = '#7d8890', PALE = '#a3adb3', BLACK = '#222428', INK = '#3a4248';
const top = 0x828d95, shade = 0x76818a, pale = 0xa7b1b7;
const body = sections([
  { z: 0, w: 0.04, top: 0.0, mid: -0.05, bot: -0.12, kt: 2, kb: 2 },
  { z: 0.8, w: 0.36, top: 0.3, mid: -0.05, bot: -0.42, kt: 2, kb: 2 },
  { z: 2.2, w: 0.56, top: 0.6, mid: 0, bot: -0.66, kt: 2, kb: 2.2 },
  { z: 4.2, w: 0.66, top: 0.84, mid: 0, bot: -0.8, kt: 2.1, kb: 2.5 },
  { z: 6.4, w: 0.74, top: 0.86, mid: 0, bot: -0.84, kt: 2.3, kb: 2.8 },
  { z: 8.6, w: 0.6, top: 0.8, mid: 0, bot: -0.74, kt: 2.2, kb: 2.5 },
  { z: 11, w: 0.34, top: 0.62, mid: 0.1, bot: -0.32, kt: 2, kb: 2 },
  { z: POST, w: 0.14, top: 0.46, mid: 0.24, bot: 0.04, kt: 2, kb: 2 },
]);
const scoop = sections([
  { z: 3.55, w: 0.5, top: 0.62, mid: -0.02, bot: -0.68, kt: 2, kb: 2 },
  { z: 3.8, w: 0.56, top: 0.68, mid: -0.02, bot: -0.74, kt: 2, kb: 2 },
  { z: 5.0, w: 0.46, top: 0.64, mid: -0.02, bot: -0.72, kt: 2, kb: 2 },
  { z: 7.0, w: 0.22, top: 0.46, mid: -0.04, bot: -0.56, kt: 2, kb: 2 },
  { z: 8.8, w: 0.03, top: 0.12, mid: -0.05, bot: -0.2, kt: 2, kb: 2 },
]);
const W = cranked([[0.35, 4.7], [0.95, 5.9], [4.35, 8.35], [4.62, 8.8]], [[0.35, 9.0], [4.62, 9.7]], 0.4);

export const HARRIER: Airframe = {
  key: 'harrier', insignia: 'starGrey', scale: 0.92, offset: V(0, 1.35, -6.0), body, post: POST, metal: [0, 1.4], girth: 1.55, flex: true, modern: true,
  wings: [{
    ...W, chord: 3.6, y: 0.66, rise: -0.155, thick: 0.08, camber: 0.008, spars: [0.2, 0.68], taut: true, split: true,
    aileron: { x0: 2.5, x1: 4.3, chord: 0.55 }, top: { x: 3.2, f: 0.48, r: 0.36 }, under: { x: 3.2, f: 0.48, r: 0.36 }, sheet: 2048,
  }],
  pod: { at: scoop, z0: 3.55, z1: 8.8, x: IN, girth: 1.2 },
  cockpit: { z: 2.75, half: 0.52, width: 0.35, depth: 0.8 },
  canopy: {
    frame: shade, blown: true, frames: [2.1, 2.3],
    keys: [
      { z: 1.45, w: 0.17, top: 0.54, mid: 0.4, bot: 0.34, kt: 2.6, kb: 2 }, { z: 2.1, w: 0.4, top: 1.1, mid: 0.46, bot: 0.4, kt: 2.4, kb: 2 },
      { z: 2.8, w: 0.47, top: 1.34, mid: 0.54, bot: 0.46, kt: 2.1, kb: 2 }, { z: 3.5, w: 0.43, top: 1.28, mid: 0.6, bot: 0.52, kt: 2, kb: 2 },
      { z: 4.6, w: 0.18, top: 0.94, mid: 0.7, bot: 0.6, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 12.2, y: 0.42, rudderY: 0.7, post: 12.55, rake: 0.36, droop: 0.26,
    elev: sharp([0.12, 11.2], [2.1, 12.55], [2.12, 13.15], [0.12, 12.85]),
    fin: sharp([9.4, 0.72], [10.6, 0.95], [12.35, 2.5], [13.35, 2.5], [13.24, 2.2], [12.52, 0.66], [13.0, 0.6], [13.0, 0.35], [9.4, 0.35]),
    rudder: sharp([12.52, 0.68], [13.09, 2.21], [13.65, 2.21], [13.25, 0.68]),
  },
  retract: { x: 0.16, y: -1.5, z: 7.9, r: 0.33, top: -0.6, door: pale, leg: 0.05, third: { y: -1.52, z: 2.7, r: 0.31, top: -0.6 }, more: [{ x: 2.6, y: -1.62, z: 8.75, r: 0.2, top: 0.2 }] },
  muzzles: [V(-0.42, -0.86, 4.7)],
  paint: {
    seed: 1985, tape: [TOP, PALE],
    top: (r) => r.base({ c: TOP, r: 0.6 }), under: (r) => r.base({ c: PALE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: TOP, r: 0.6 });
      belly(r, body, PALE, 0.35);
      panels(r, [1.9, 3.0, 5.2, 7.4, 9.0, 10.4, 11.8], [-0.4, 0.4]);
      r.text('MARINES', 9.05, 0.08, 0.24, INK);
      r.stain(8.4, -0.1, 1.8, 0, 0.7, '34,28,22', 0.5);
    },
    metal: (r) => { r.base({ c: '#6f7a82', r: 0.55 }); panels(r, [1.35], []); },
    pod: (r) => {
      r.base({ c: TOP, r: 0.6 });
      belly(r, scoop, PALE, 0.4);
      panels(r, [4.0, 5.2, 6.4], [0]);
      for (let i = 0; i < 6; i++) r.fill((c) => c.ellipse(4.28, -0.5 + i * 0.2, 0.13, 0.06, 0, 0, 7), { c: '#2a2e32', h: 0.25 }); // blow-in doors
      insignia(r, 'starGrey', 5.6, 0.0, 0.24);
      r.text('01', 4.6, 0.32, 0.26, INK);
    },
    vert: (r) => {
      r.base({ c: TOP, r: 0.6 });
      r.rect(9, 0.98, 15, 3, { c: BLACK, r: 0.5 });
      // White ace of spades.
      r.fill((c) => {
        const x = 12.15, y = 1.55;
        c.moveTo(x, y + 0.46); c.bezierCurveTo(x + 0.08, y + 0.22, x + 0.36, y + 0.12, x + 0.33, y - 0.08); c.bezierCurveTo(x + 0.3, y - 0.26, x + 0.1, y - 0.24, x + 0.05, y - 0.1);
        c.lineTo(x + 0.13, y - 0.38); c.lineTo(x - 0.13, y - 0.38); c.lineTo(x - 0.05, y - 0.1); c.bezierCurveTo(x - 0.1, y - 0.24, x - 0.3, y - 0.26, x - 0.33, y - 0.08); c.bezierCurveTo(x - 0.36, y + 0.12, x - 0.08, y + 0.22, x, y + 0.46);
      }, { c: '#e9e6dc' });
      r.rect(9, 2.3, 15, 2.4, { c: '#e9e6dc' });
    },
    horiz: (r) => r.base({ c: TOP, r: 0.6 }),
  },
  low: {
    hull: [[0, shade], [1.4, top], [3.2, shade], [5.2, top], [7.6, shade], [9.4, top], [11, shade]], belly: pale,
    pod: [[3.55, pale], [3.8, top], [5, shade], [7, top]],
    wing: [top, shade], under: pale, tailplane: top, fin: 0x26282c, rudder: [0x26282c],
  },
  fit: (b) => {
    b.rod(0.012, 0.6, 'steel', 'z', 0, -0.05, -0.25);
    for (const s of [-1, 1] as const) {
      const x = s * IN;
      b.blob(0.47, 0.6, 0.02, 'inside', x, -0.02, 3.54);
      for (const [z, r, hot] of [[6.05, 0.25, 0], [8.0, 0.23, 1]]) {
        b.rod(r * 1.08, 0.26, 'steel', 'x', s * 0.8, -0.18, z);
        b.swivel(s * 0.98, -0.18, z, () => {
          b.blob(r, r * 1.02, r * 1.1, hot ? 0x5d5a57 : shade, 0, 0, 0);
          b.rod(r * 0.92, 0.42, hot ? 0x5d5a57 : shade, 'z', 0, 0, 0.26, r);
          b.rod(r * 0.8, 0.02, 'inside', 'z', 0, 0, 0.475);
          b.flame(0, 0, 0.48, hot ? 1.3 : 0.75, r * 0.55);
        });
      }
      b.fairing([ // belly strakes
        { z: 4.9, w: 0.04, top: -0.7, mid: -0.8, bot: -0.92, kt: 3, kb: 3 }, { z: 6.4, w: 0.13, top: -0.66, mid: -0.86, bot: -1.02, kt: 3, kb: 3 }, { z: 7.6, w: 0.04, top: -0.66, mid: -0.78, bot: -0.88, kt: 3, kb: 3 },
      ], pale, s * 0.42);
      b.rod(0.06, 0.7, 'gun', 'z', s * 0.42, -0.86, 5.0);
      b.on(s);
      b.fairing([ // outrigger housing
        { z: 8.3, w: 0.05, top: 0.3, mid: 0.2, bot: 0.1, kt: 2, kb: 2 }, { z: 9.0, w: 0.1, top: 0.32, mid: 0.2, bot: 0.06, kt: 2, kb: 2 }, { z: 10.1, w: 0.03, top: 0.27, mid: 0.2, bot: 0.13, kt: 2, kb: 2 },
      ], shade, s * 2.6);
      for (const [at, kind] of [[1.75, 0], [2.35, 0], [3.5, 1]]) {
        const p = b.at(0, s, at, 0.4, false);
        b.box(0.08, 0.32, 1.1, shade, p.x, p.y - 0.12, p.z);
        if (kind) missile(b, p.x, p.y - 0.34, p.z - 1.4, 2.8, 0.065);
        else {
          b.blob(0.17, 0.17, 1.0, 0x5c6650, p.x, p.y - 0.42, p.z);
          for (const [w, h] of [[0.42, 0.02], [0.02, 0.42]]) b.box(w, h, 0.28, 0x5c6650, p.x, p.y - 0.42, p.z + 0.92);
        }
      }
      b.on(0);
    }
  },
};
