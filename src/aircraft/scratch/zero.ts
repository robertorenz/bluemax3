import { panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Mitsubishi A6M2 Zero (1940): 12.0 m span, 9.06 m long. Light and slender
 * behind a small black cowl, with long rounded wings, a many-framed greenhouse
 * canopy, and the pale grey-green lacquer of the carrier air groups.
 */
const POST = 8.15;
const PALE = '#c3c7b2', LINE = 'rgba(40,42,34,0.45)', BLUE = '#2f5d9b';
const pale = 0xc3c7b2, shade = 0xb7bba6, black = 0x24262b;
const body = sections([
  { z: 0.95, w: 0.58, top: 0.57, mid: 0, bot: -0.6, kt: 2, kb: 2 },
  { z: 1.9, w: 0.56, top: 0.58, mid: 0, bot: -0.64, kt: 2, kb: 2.1 },
  { z: 3.0, w: 0.52, top: 0.6, mid: 0, bot: -0.66, kt: 2, kb: 2.2 },
  { z: 4.2, w: 0.46, top: 0.6, mid: 0.01, bot: -0.6, kt: 2, kb: 2.2 },
  { z: 5.5, w: 0.33, top: 0.5, mid: 0.05, bot: -0.42, kt: 2, kb: 2.1 },
  { z: 6.9, w: 0.19, top: 0.38, mid: 0.09, bot: -0.2, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.24, mid: 0.12, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.6, tipChord: 1.2, tip: 6.0, last: 5.0, sweep: 0.045, round: 0.44 });
const wingY = (x: number): number => -0.42 + x * 0.1;

export const ZERO: Airframe = {
  key: 'zero', insignia: 'hinomaru', scale: 0.98, offset: V(0, 1.2, -3.3), body, post: POST, metal: [0.95, 1.4], girth: 1.2, flex: true,
  wings: [{
    ...W, y: -0.42, le: 1.75, rise: 0.1, thick: 0.125, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 5.0, 0.4), taut: true,
    aileron: { x0: 3.2, x1: 5.0, chord: 0.38 }, top: { x: 4.35, f: 0.47, r: 0.62 }, under: { x: 4.35, f: 0.47, r: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 3.25, half: 0.46, width: 0.3, depth: 0.8 },
  canopy: {
    frame: pale, frames: [2.75, 2.95, 3.35, 3.8, 4.25, 4.7],
    keys: [
      { z: 2.4, w: 0.2, top: 0.6, mid: 0.46, bot: 0.42, kt: 2.8, kb: 2 }, { z: 2.75, w: 0.32, top: 0.98, mid: 0.44, bot: 0.4, kt: 2.6, kb: 2 },
      { z: 3.3, w: 0.35, top: 1.1, mid: 0.44, bot: 0.4, kt: 2.3, kb: 2 }, { z: 4.2, w: 0.33, top: 1.02, mid: 0.44, bot: 0.4, kt: 2.1, kb: 2 },
      { z: 5.15, w: 0.1, top: 0.6, mid: 0.48, bot: 0.42, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.6, y: 0.18, rudderY: 0.12,
    stab: [[0.03, 6.6, 1], [1.0, 6.78], [1.8, 7.08], [2.2, 7.35], [2.25, 7.588, 1], [0.03, 7.588, 1]],
    elev: [[0.05, 7.612, 1], [2.25, 7.612, 1], [2.1, 7.86], [1.5, 7.99], [0.6, 8.02], [0.14, 7.9, 1]],
    fin: [[6.1, 0.4, 1], [6.8, 0.62], [7.4, 1.12], [7.8, 1.42], [POST - 0.012, 1.5, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.05, 1], [POST + 0.012, 1.5, 1], [POST + 0.2, 1.44], [POST + 0.48, 1.05], [POST + 0.6, 0.55], [POST + 0.5, 0.16], [POST + 0.2, -0.06]],
  },
  retract: { x: 1.72, y: -1.42, z: 2.2, r: 0.32, top: -0.4, door: pale, third: { y: -0.4, z: 7.1, r: 0.12, top: 0 } },
  muzzles: [V(-0.18, 0.5, 0.35), V(0.18, 0.5, 0.35), V(-2.3, wingY(2.3), 1.5), V(2.3, wingY(2.3), 1.5)],
  prop: { radius: 1.5, z: -0.08, blades: 3, tip: 0xb3261e },
  side: { z: 5.55, y: 0.05, r: 0.36 },
  paint: {
    seed: 1940, tape: [PALE, PALE],
    top: (r) => r.base({ c: PALE, r: 0.42 }), under: (r) => r.base({ c: PALE, r: 0.42 }),
    flank: (r) => {
      r.base({ c: PALE, r: 0.42 });
      r.fill((c) => { c.moveTo(1.3, 0.42); c.lineTo(2.7, 0.42); c.lineTo(2.7, 2); c.lineTo(1.3, 2); }, { c: '#24262b', r: 0.7 }); // anti-glare panel
      panels(r, [1.95, 2.6, 4.3, 5.0, 6.2, 7.0], [-0.2, 0.22], LINE);
      for (const z of [6.35, 6.65]) r.rect(z, -0.8, z + 0.16, 1, { c: BLUE });
      r.stain(1.5, -0.42, 2.2, -0.05, 0.14, '30,26,20', 0.45);
    },
    metal: (r) => { r.base({ c: '#24262b', r: 0.42 }); r.rect(1.2, -2, 1.5, 0.42, { c: PALE, r: 0.42 }); },
    vert: (r) => { r.base({ c: PALE, r: 0.42 }); r.text('AI-155', 7.38, 0.7, 0.2, '#b3261e'); },
    horiz: (r) => r.base({ c: PALE, r: 0.42 }),
  },
  low: {
    hull: [[0.95, pale], [1.9, shade], [3.0, pale], [4.9, shade], [6.3, 0x3f6aa3], [6.5, pale]],
    wing: [0xc9cdb8, shade], under: shade, tailplane: 0xc9cdb8, fin: pale, rudder: [shade],
  },
  fit: (b) => {
    b.radial(0.47, 14, 0.5);
    b.turned([[0.38, 0.3], [0.42, 0.22], [0.48, 0.2], [0.55, 0.27], [0.6, 0.45], [0.605, 0.85], [0.565, 1.08]], black);
    b.rod(0.53, 0.01, 'inside', 'z', 0, 0, 0.86);
    b.rod(0.13, 0.4, 'steel', 'z', 0, 0, 0.18);
    b.turned([[0.01, -0.4], [0.09, -0.36], [0.16, -0.22], [0.19, -0.05], [0.2, 0.08]], 0xb9bdc0, 0, b.props[0]);
    b.box(0.26, 0.12, 0.02, 'inside', 0, -0.58, 0.3);
    b.fairing([ // carburettor lip under the cowl
      { z: 0.32, w: 0.15, top: -0.48, mid: -0.58, bot: -0.66, kt: 3, kb: 3 }, { z: 1.0, w: 0.13, top: -0.5, mid: -0.6, bot: -0.7, kt: 3, kb: 3 }, { z: 1.7, w: 0.04, top: -0.56, mid: -0.6, bot: -0.65, kt: 2, kb: 2 },
    ], black);
    b.strut(V(0.12, 0.95, 4.6), V(0.14, 1.75, 4.75), 0.018, pale, 1.8);
    b.wire(V(0.14, 1.73, 4.75), V(0, 1.48, 8.0));
    for (const s of [-1, 1] as const) {
      b.rod(0.03, 0.7, 'gun', 'z', s * 0.18, 0.5, 0.75);
      b.strut(V(s * 0.5, -0.36, 1.1), V(s * 0.62, -0.4, 1.55), 0.06, 0x4a3c32);
      b.flame(s * 0.63, -0.4, 1.56, 0.35, 0.05);
      b.on(s);
      b.rod(0.035, 0.55, 'gun', 'z', s * 2.3, wingY(2.3), 1.9);
      b.on(0);
    }
  },
};
