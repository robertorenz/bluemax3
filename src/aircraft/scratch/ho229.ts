import { bands, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';

/**
 * Horten Ho 229 V3 (1945): 16.76 m span, 7.47 m long. All wing: 32 degrees of
 * sweep, two Jumo turbojets buried either side of the pilot, elevons and
 * tip drag rudders in place of a tail.
 */
const TIP = 8.38, POST = 6.6, JET = 0.95;
const DARK = '#4d5548', GREY = '#6e766c', SKY = '#a2b0b4';
const body = sections([
  { z: 0.25, w: 0.12, top: 0.05, mid: 0, bot: -0.06, kt: 2, kb: 2 },
  { z: 0.9, w: 0.4, top: 0.34, mid: 0, bot: -0.3, kt: 2, kb: 2 },
  { z: 2.0, w: 0.5, top: 0.52, mid: 0, bot: -0.42, kt: 2, kb: 2.2 },
  { z: 3.4, w: 0.48, top: 0.54, mid: 0, bot: -0.42, kt: 1.9, kb: 2.2 },
  { z: 5.2, w: 0.3, top: 0.34, mid: 0, bot: -0.24, kt: 1.9, kb: 2 },
  { z: POST, w: 0.04, top: 0.05, mid: 0, bot: -0.05, kt: 2, kb: 2 },
]);
const jet = sections([
  { z: 0.62, w: 0.33, top: 0.33, mid: 0, bot: -0.33, kt: 2, kb: 2 },
  { z: 2.1, w: 0.42, top: 0.47, mid: 0, bot: -0.4, kt: 2, kb: 2.2 },
  { z: 3.6, w: 0.42, top: 0.47, mid: 0, bot: -0.36, kt: 2, kb: 2.2 },
  { z: 4.9, w: 0.3, top: 0.34, mid: 0.03, bot: -0.24, kt: 2, kb: 2 },
]);
const lead = (x: number) => 0.62 * x - 0.12 * Math.max(0, 1 - x / 1.2);
// The trailing edge sweeps gently, with the "bat tail" drawn out on the centreline.
const trail = (x: number) => Math.max(lead(x) + 0.3 + 0.75 * Math.sqrt(Math.max(0, 1 - Math.max(0, (x - 7.8) / 0.58) ** 2)), 5.0 + 0.125 * x + 1.25 * Math.exp(-((x / 0.9) ** 2)));

export const HO229: Airframe = {
  key: 'ho229', insignia: 'balken', scale: 0.81, offset: V(0, 1.1, -3.0), body, post: POST, metal: [0.25, 0.9], girth: 1.0, flex: true,
  wings: [{
    chord: 6.2, tip: TIP, lead, trail, y: 0, le: 0.35, rise: 0.03, thick: 0.13, camber: 0.006, spars: [0.25, 0.7], ribs: ribsAt(0, 7.8, 0.45), taut: true,
    cuts: [0.5, 1.2], aileron: { x0: 4.4, x1: 7.6, chord: 0.62 }, top: { x: 5.2, f: 0.46, r: 0.5 }, under: { x: 5.2, f: 0.46, r: 0.5 }, sheet: 2048,
  }],
  pod: { at: jet, z0: 0.62, z1: 4.9, x: JET, girth: 0.85 },
  cockpit: { z: 2.0, half: 0.42, width: 0.27, depth: 0.7 },
  canopy: {
    frame: 0x4d5548, frames: [1.55, 1.8, 2.4],
    keys: [
      { z: 1.15, w: 0.14, top: 0.46, mid: 0.32, bot: 0.28, kt: 2.4, kb: 2 }, { z: 1.55, w: 0.28, top: 0.82, mid: 0.34, bot: 0.28, kt: 2.3, kb: 2 },
      { z: 2.05, w: 0.32, top: 0.96, mid: 0.36, bot: 0.3, kt: 2.1, kb: 2 }, { z: 2.6, w: 0.28, top: 0.88, mid: 0.38, bot: 0.3, kt: 2, kb: 2 },
      { z: 3.5, w: 0.08, top: 0.56, mid: 0.44, bot: 0.38, kt: 2, kb: 2 },
    ],
  },
  retract: { x: 1.7, y: -1.55, z: 3.4, r: 0.4, top: -0.2, door: 0xa2b0b4, third: { y: -1.5, z: 1.1, r: 0.46, top: -0.2 } },
  muzzles: [V(-1.7, 0, 1.0), V(1.7, 0, 1.0)],
  paint: {
    seed: 1947, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, GREY], 1.5, 0.35, 1), under: (r) => r.base({ c: SKY, r: 0.62 }),
    flank: (r) => { camo(r, [DARK, GREY], 1.5, 0.35, 1); panels(r, [1.4, 2.9, 4.0, 5.2], [0]); },
    metal: (r) => { camo(r, [DARK, GREY], 1.5, 0.35, 1); panels(r, [0.8], []); },
    pod: (r) => { camo(r, [DARK, GREY], 1.5, 0.35, 1); panels(r, [1.5, 2.5, 3.6, 4.4], [0.2]); r.stain(4.0, 0.3, 1.0, 0, 0.5, '26,22,16', 0.5); },
    vert: (r) => bands(r, [DARK], 1, 0), horiz: (r) => bands(r, [DARK], 1, 0),
  },
  low: {
    hull: [[0.25, 0x6f776d], [0.9, 0x565e51], [2.0, 0x6f776d], [3.4, 0x565e51], [5.2, 0x6f776d]],
    pod: [[0.62, 0x565e51], [2.1, 0x767e74], [3.6, 0x565e51]],
    wing: [0x5b6456, 0x767e74], under: 0xaab7ba, tailplane: 0x5b6456, fin: 0x5b6456, rudder: [0x5b6456],
  },
  fit: (b) => {
    for (const s of [-1, 1] as const) {
      const x = s * JET;
      b.rod(0.33, 0.03, 'inside', 'z', x, 0, 0.65);
      b.blob(0.12, 0.12, 0.25, 'alu', x, 0, 0.66);
      b.rod(0.28, 0.02, 'inside', 'z', x, 0.045, 4.895);
      b.glow(x, 0.04, 4.915, 0.21);
      b.flame(x, 0.04, 4.95, 0.95, 0.15);
      b.on(s);
      b.rod(0.035, 0.6, 'gun', 'z', s * 1.7, 0.02, 1.35);
      // Drag-rudder slots at the tips.
      const p = b.at(0, s, 7.7, 0.45, true);
      b.box(0.5, 0.02, 0.09, 'inside', p.x, p.y + 0.004, p.z);
      b.on(0);
    }
  },
};
