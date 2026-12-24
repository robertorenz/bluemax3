import { belly, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, shark, sharkArt, sharp } from './parts';

/**
 * Fairchild A-10C Thunderbolt II, the Warthog (1977): 17.5 m span, 16.3 m
 * long. A straight-winged tank killer built round a seven-barrelled 30 mm
 * cannon, engines carried high out of harm's way, twin fins, and the shark
 * mouth of the 23rd Fighter Group.
 */
const POST = 15.2, KNEE = 3.35, FAN = 1.42;
const DARK = '#68737c', PALE = '#95a0a7', INK = '#363d43';
const grey = 0x717c85, light = 0x7c8790, pale = 0x95a0a7;
const body = sections([
  { z: 0, w: 0.2, top: 0.12, mid: -0.12, bot: -0.36, kt: 2, kb: 2 },
  { z: 0.4, w: 0.42, top: 0.32, mid: -0.1, bot: -0.62, kt: 2, kb: 2.1 },
  { z: 1.4, w: 0.58, top: 0.52, mid: -0.05, bot: -0.84, kt: 2, kb: 2.3 },
  { z: 2.8, w: 0.64, top: 0.66, mid: 0, bot: -0.92, kt: 2, kb: 2.6 },
  { z: 4.6, w: 0.66, top: 0.86, mid: 0, bot: -0.92, kt: 2.1, kb: 2.8 },
  { z: 8.0, w: 0.66, top: 0.84, mid: 0, bot: -0.9, kt: 2.2, kb: 2.8 },
  { z: 11.0, w: 0.58, top: 0.76, mid: 0.02, bot: -0.66, kt: 2.2, kb: 2.5 },
  { z: 13.4, w: 0.42, top: 0.6, mid: 0.08, bot: -0.32, kt: 2.1, kb: 2.2 },
  { z: POST, w: 0.1, top: 0.34, mid: 0.16, bot: -0.02, kt: 2, kb: 2 },
]);
const HIGH = 1.18;
const fan = sections([
  { z: 8.9, w: 0.56, top: HIGH + 0.56, mid: HIGH, bot: HIGH - 0.56, kt: 2, kb: 2 },
  { z: 9.3, w: 0.67, top: HIGH + 0.67, mid: HIGH, bot: HIGH - 0.67, kt: 2, kb: 2 },
  { z: 10.6, w: 0.68, top: HIGH + 0.68, mid: HIGH, bot: HIGH - 0.68, kt: 2, kb: 2 },
  { z: 11.7, w: 0.56, top: HIGH + 0.6, mid: HIGH + 0.03, bot: HIGH - 0.54, kt: 2, kb: 2 },
  { z: 12.2, w: 0.48, top: HIGH + 0.53, mid: HIGH + 0.05, bot: HIGH - 0.43, kt: 2, kb: 2 },
]);
const W = cranked([[0, 5.9], [KNEE, 5.9], [8.1, 6.5], [8.75, 7.0]], [[0, 9.0], [KNEE, 9.0], [8.1, 8.6], [8.75, 8.35]], 0.55);
const bend = (x: number): number => 0.12 * Math.max(0, x - KNEE);

export const A10: Airframe = {
  key: 'a10', insignia: 'starGrey', scale: 0.8, offset: V(0, 1.5, -5.9), body, post: POST, metal: [0, 2.8], girth: 1.65, flex: true, modern: true,
  wings: [{
    ...W, y: -0.5, bend, thick: 0.15, camber: 0.014, spars: [0.25, 0.68], taut: true, split: true,
    aileron: { x0: 5.0, x1: 8.0, chord: 0.75 }, top: { x: 6.6, f: 0.46, r: 0.5 }, under: { x: 6.6, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: fan, z0: 8.9, z1: 12.2, x: FAN, girth: 1.15 },
  cockpit: { z: 3.0, half: 0.62, width: 0.38, depth: 0.85 },
  canopy: {
    frame: grey, blown: true, frames: [2.35, 2.55],
    keys: [
      { z: 1.7, w: 0.2, top: 0.62, mid: 0.46, bot: 0.4, kt: 2.8, kb: 2 }, { z: 2.35, w: 0.42, top: 1.14, mid: 0.5, bot: 0.42, kt: 2.5, kb: 2 },
      { z: 3.0, w: 0.48, top: 1.38, mid: 0.54, bot: 0.44, kt: 2.1, kb: 2 }, { z: 3.8, w: 0.44, top: 1.34, mid: 0.6, bot: 0.5, kt: 2, kb: 2 },
      { z: 4.9, w: 0.2, top: 0.98, mid: 0.7, bot: 0.6, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 14.85, y: 0.18, rudderY: 0.35, post: 14.95, twin: 2.87, thick: 0.14,
    stab: sharp([0, 13.4], [2.87, 13.4], [2.87, 14.838], [0, 14.838]),
    elev: sharp([0.2, 14.862], [2.68, 14.862], [2.68, 15.5], [0.2, 15.5]),
    fin: [[13.35, -0.35, 1], [13.35, 0.6, 1], [13.75, 1.95], [14.05, 2.15], [14.938, 2.15, 1], [14.938, -0.42, 1], [13.7, -0.48]],
    rudder: [[14.962, -0.35, 1], [14.962, 2.15, 1], [15.35, 2.1], [15.6, 1.7], [15.6, -0.1], [15.4, -0.35, 1]],
  },
  retract: { x: 2.62, y: -1.8, z: 6.9, r: 0.45, top: -0.6, door: pale, leg: 0.06, third: { y: -1.92, z: 2.1, r: 0.33, top: -0.6 } },
  muzzles: [V(0, -0.42, -0.75), V(0.05, -0.4, -1.0)],
  side: { z: 10.1, y: -0.12, r: 0.2 },
  paint: {
    seed: 1977, tape: [DARK, PALE],
    top: (r) => { r.base({ c: DARK, r: 0.62 }); panels(r, [KNEE], []); }, under: (r) => r.base({ c: PALE, r: 0.62 }),
    flank: (r) => {
      r.base({ c: DARK, r: 0.62 });
      belly(r, body, PALE, 0.45);
      panels(r, [3.9, 5.2, 6.8, 8.6, 11.2, 12.6, 13.8], [-0.5, 0.35]);
      r.text('U.S. AIR FORCE', 5.2, 0.42, 0.22, INK);
    },
    metal: (r) => {
      r.base({ c: DARK, r: 0.6 }); belly(r, body, PALE, 0.45); panels(r, [1.9, 2.75], []);
      shark(r, 1.5, 0.12, 0.08);
    },
    pod: (r) => { r.base({ c: DARK, r: 0.6 }); panels(r, [9.35, 10.4, 11.6], [-0.4]); r.stain(11.2, 0, 1.0, 0, 0.7, '30,26,22', 0.4); },
    vert: (r) => { r.base({ c: DARK, r: 0.62 }); r.text('FT', 13.85, 0.72, 0.66, INK); r.rect(13, 1.88, 16, 2.02, { c: '#c79a35' }); },
    horiz: (r) => { r.base({ c: DARK, r: 0.62 }); panels(r, [1.4], []); },
  },
  low: {
    hull: [[0, grey], [2.4, light], [4.6, grey], [6.6, light], [8.6, grey], [11, light], [13.4, grey]], belly: pale,
    pod: [[8.9, light], [9.3, grey], [10.6, light], [11.7, 0x5f5b57]], art: sharkArt([0, 2.4], 1.5, 0.12, 0.08),
    wing: [light, grey], under: pale, tailplane: light, fin: grey, rudder: [light],
  },
  fit: (b) => {
    // GAU-8: seven barrels in a drum, off the end of the chin.
    b.rod(0.17, 0.5, 'steel', 'z', 0, -0.4, 0.05);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      b.rod(0.036, 1.0, 'gun', 'z', 0.105 * Math.cos(a), -0.4 + 0.105 * Math.sin(a), -0.4);
    }
    b.rod(0.15, 0.06, 'gun', 'z', 0, -0.4, -0.62);
    b.box(0.03, 0.34, 0.6, grey, 0, 0.95, 5.7);
    for (const s of [-1, 1] as const) {
      const x = s * FAN;
      b.rod(0.5, 0.03, 'inside', 'z', x, HIGH, 8.9);
      b.blob(0.18, 0.18, 0.3, 'alu', x, HIGH, 8.88);
      b.rod(0.4, 0.03, 'inside', 'z', x, HIGH + 0.05, 12.2);
      b.rod(0.2, 0.5, 0x5d5a57, 'z', x, HIGH + 0.05, 12.35, 0.27);
      b.glow(x, HIGH + 0.05, 12.62, 0.13);
      b.flame(x, HIGH + 0.05, 12.62, 0.9, 0.12);
      b.strut(V(s * 0.4, 0.72, 10.3), V(s * 0.95, HIGH - 0.25, 10.3), 0.12, grey, 8); // engine pylon
      b.on(s);
      const g = s * 2.62;
      b.fairing([ // undercarriage pod, the wheel half showing
        { z: 4.7, w: 0.04, top: -0.56, mid: -0.62, bot: -0.68, kt: 2, kb: 2 }, { z: 5.4, w: 0.26, top: -0.36, mid: -0.62, bot: -0.92, kt: 2.2, kb: 2.2 },
        { z: 7.2, w: 0.28, top: -0.36, mid: -0.64, bot: -0.98, kt: 2.2, kb: 2.2 }, { z: 9.4, w: 0.05, top: -0.5, mid: -0.6, bot: -0.7, kt: 2, kb: 2 },
      ], pale, g);
      b.rod(0.36, 0.2, 'rubber', 'x', g, -0.84, 6.9);
      // Stores: Mavericks inboard of the rails, bombs outside, a Sidewinder at the tip.
      for (const [at, kind] of [[1.55, 0], [3.7, 1], [5.0, 0], [6.6, 2]]) {
        const p = b.at(0, s, at, 0.4, false);
        b.box(0.1, 0.3, 1.3, grey, p.x, p.y - 0.1, p.z);
        if (kind === 0) {
          b.blob(0.2, 0.2, 1.05, 0x5c6650, p.x, p.y - 0.42, p.z);
          for (const [w, h] of [[0.5, 0.02], [0.02, 0.5]]) b.box(w, h, 0.3, 0x5c6650, p.x, p.y - 0.42, p.z + 0.95);
        } else if (kind === 1) for (const q of [-0.2, 0.2]) missile(b, p.x + q, p.y - 0.4, p.z - 1.2, 2.4, 0.13);
        else missile(b, p.x, p.y - 0.32, p.z - 1.4, 2.9, 0.07);
      }
      const t = b.at(0, s, 8.6, 0.5, false); // drooped tip
      b.box(0.08, 0.3, 1.2, grey, t.x + s * 0.08, t.y - 0.1, t.z);
      b.on(0);
    }
  },
};
