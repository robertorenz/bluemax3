import { belly, camo, panels, speckle, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * Messerschmitt Bf 109 E-3 (1939): 9.87 m span, 8.64 m long. Small square-cut
 * wing with a radiator under each side, flat-paned canopy, strut-braced
 * tailplane, and the yellow nose of the Channel coast in 1940.
 */
const POST = 7.45;
const DARK = '#4a5341', GREY = '#7b8270', SKY = '#a3b9c0', YELLOW = '#d6a92c';
const body = sections([
  { z: 0, w: 0.33, top: 0.32, mid: 0, bot: -0.34, kt: 2, kb: 2 },
  { z: 0.8, w: 0.4, top: 0.39, mid: 0, bot: -0.56, kt: 2.6, kb: 2.6 },
  { z: 1.9, w: 0.43, top: 0.43, mid: 0, bot: -0.6, kt: 2.6, kb: 2.7 },
  { z: 3.0, w: 0.43, top: 0.48, mid: 0, bot: -0.6, kt: 2.3, kb: 2.7 },
  { z: 4.0, w: 0.385, top: 0.66, mid: 0.02, bot: -0.52, kt: 1.8, kb: 2.5 },
  { z: 5.2, w: 0.26, top: 0.48, mid: 0.06, bot: -0.36, kt: 2, kb: 2.2 },
  { z: 6.4, w: 0.14, top: 0.34, mid: 0.1, bot: -0.17, kt: 2, kb: 2.1 },
  { z: POST, w: 0.045, top: 0.25, mid: 0.13, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.15, tipChord: 1.08, tip: 4.935, last: 4.55, sweep: 0.05, round: 0.3 });

export const BF109: Airframe = {
  key: 'bf109', insignia: 'balken', scale: 0.993, offset: V(0, 1.15, -2.95), body, post: POST, metal: [0, 1.62], girth: 1.08, flex: true,
  wings: [{
    ...W, y: -0.44, le: 1.7, rise: 0.114, thick: 0.13, camber: 0.012, spars: [0.42, 0.72], ribs: ribsAt(0, 4.55, 0.35), taut: true,
    aileron: { x0: 2.85, x1: 4.55, chord: 0.34 }, top: { x: 3.6, f: 0.5, r: 0.5 }, under: { x: 3.6, f: 0.5, r: 0.52 }, sheet: 2048,
  }],
  cockpit: { z: 3.2, half: 0.42, width: 0.27, depth: 0.75 },
  canopy: {
    frame: 0x4a5341, frames: [2.86, 3.02, 3.45, 3.82],
    keys: [
      { z: 2.62, w: 0.24, top: 0.52, mid: 0.4, bot: 0.38, kt: 5, kb: 2 }, { z: 2.92, w: 0.29, top: 0.9, mid: 0.38, bot: 0.35, kt: 4.5, kb: 2 },
      { z: 3.4, w: 0.3, top: 0.93, mid: 0.38, bot: 0.35, kt: 4.5, kb: 2 }, { z: 3.82, w: 0.28, top: 0.9, mid: 0.38, bot: 0.35, kt: 4, kb: 2 },
      { z: 4.35, w: 0.16, top: 0.66, mid: 0.46, bot: 0.42, kt: 2.6, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 6.95, y: 0.48, rudderY: 0.13,
    stab: [[0.03, 6.3, 1], [0.9, 6.42], [1.38, 6.52], [1.5, 6.68], [1.5, 6.938, 1], [0.03, 6.938, 1]],
    elev: [[0.05, 6.962, 1], [1.5, 6.962, 1], [1.48, 7.15], [1.3, 7.25], [0.5, 7.33], [0.2, 7.25, 1]],
    fin: [[6.2, 0.35, 1], [6.55, 0.75], [6.9, 1.05], [7.2, 1.18], [POST - 0.012, 1.2, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.2, 1], [POST + 0.2, 1.16], [POST + 0.4, 0.98], [POST + 0.55, 0.55], [POST + 0.5, 0.2], [POST + 0.2, 0]],
  },
  retract: { x: 0.98, y: -1.42, z: 1.75, r: 0.32, top: -0.48, door: 0xa3b9c0, third: { y: -0.4, z: 6.5, r: 0.14, top: -0.12 } },
  muzzles: [V(-0.13, 0.42, 0.6), V(0.13, 0.42, 0.6), V(-2.2, -0.18, 1.4), V(2.2, -0.18, 1.4)],
  prop: { radius: 1.55, z: -0.2, blades: 3 },
  side: { z: 5.1, y: 0.06, r: 0.32 },
  paint: {
    seed: 1941, tape: [DARK, SKY],
    top: (r) => camo(r, [DARK, GREY], 1.1, 0.9, 2), under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [DARK, GREY], 1.1, 0.9, 2);
      belly(r, body, SKY, 0.62);
      speckle(r, [DARK, GREY], 130, 0.09, -0.45, 0.32);
      panels(r, [1.7, 2.5, 4.05, 4.55, 5.65, 6.2], [-0.05]);
      r.text('6', 4.4, -0.17, 0.42, '#d6a92c');
      r.rect(5.72, -0.18, 6.1, -0.09, { c: '#d6a92c' });
    },
    metal: (r) => {
      r.base({ c: YELLOW, r: 0.5 });
      panels(r, [0.08, 0.6, 1.58], [-0.12, 0.3]);
      for (let i = 0; i < 6; i++) r.rect(0.8 + i * 0.07, -0.34, 0.83 + i * 0.07, -0.18, { c: '#2a2a26', h: 0.3 });
    },
    vert: (r) => { r.base({ c: SKY, r: 0.6 }); speckle(r, [DARK, GREY], 34, 0.08, 0.1, 1.1); r.rect(POST, -0.2, POST + 0.8, 1.4, { c: YELLOW }); },
    horiz: (r) => camo(r, [DARK, GREY], 0.9, 0.6, 2),
  },
  low: {
    hull: [[0, 0xdcb038], [0.8, 0xd6a92c], [1.62, 0x505a46], [2.8, 0x828a76], [3.9, 0x505a46], [4.7, 0x828a76], [5.6, 0x505a46]], belly: 0xaabfc6,
    wing: [0x596350, 0x7f8773], under: 0xaabfc6, tailplane: 0x596350, fin: 0x9fb2b6, rudder: [0xd6a92c],
  },
  fit: (b) => {
    b.turned(spinner(0.33, 0.58, 0.2), 0x4a5341, 0, b.props[0]);
    b.rod(0.05, 0.08, 'inside', 'z', 0, 0, -0.59);
    exhausts(b, 0.72, 6, 0.17, (z) => 0.37 + z * 0.02, -0.02);
    b.fairing([ // oil cooler
      { z: 0.55, w: 0.2, top: -0.4, mid: -0.52, bot: -0.66, kt: 3, kb: 3.5 }, { z: 0.95, w: 0.23, top: -0.4, mid: -0.56, bot: -0.7, kt: 3, kb: 3.5 }, { z: 1.4, w: 0.2, top: -0.45, mid: -0.56, bot: -0.64, kt: 3, kb: 3 },
    ], 0xd6a92c);
    b.box(0.3, 0.14, 0.02, 'inside', 0, -0.56, 0.545);
    b.rod(0.09, 0.5, 0xd6a92c, 'z', -0.42, 0.18, 1.15); // supercharger intake
    b.rod(0.075, 0.02, 'inside', 'z', -0.42, 0.18, 0.895);
    for (const s of [-1, 1] as const) {
      b.rod(0.022, 0.6, 'gun', 'z', s * 0.13, 0.4, 0.95);
      b.strut(V(s * 0.08, -0.06, 6.6), V(s * 0.85, 0.46, 6.65), 0.017, 0x7b8270, 2.2);
      b.on(s);
      b.fairing([
        { z: 2.65, w: 0.38, top: -0.26, mid: -0.38, bot: -0.5, kt: 6, kb: 6 }, { z: 3.0, w: 0.38, top: -0.26, mid: -0.38, bot: -0.53, kt: 6, kb: 6 }, { z: 3.6, w: 0.36, top: -0.24, mid: -0.33, bot: -0.42, kt: 6, kb: 6 },
      ], 0x93a8af, s * 1.35);
      b.box(0.68, 0.14, 0.02, 'inside', s * 1.35, -0.43, 2.645);
      b.rod(0.03, 0.5, 'gun', 'z', s * 2.2, -0.19, 1.65);
      b.on(0);
    }
    b.strut(V(0, 0.66, 4.3), V(0, 1.2, 4.36), 0.016, 0x4a5341, 1.6);
    b.wire(V(0, 1.18, 4.36), V(0, 1.2, 7.4));
    b.strut(V(0, -0.1, 6.3), V(0, -0.34, 6.5), 0.025, 'steel');
    b.wheel(0, -0.38, 6.52, 0.14, 0x7b8270);
  },
};
