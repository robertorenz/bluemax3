import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner } from './parts';

/**
 * Supermarine Spitfire Mk I (1938): 11.23 m span, 9.12 m long. The elliptical
 * wing is a true pair of ellipses sharing the quarter-chord line, with eight
 * Brownings behind red doped patches and one radiator under the starboard wing.
 */
const POST = 7.85;
const EARTH = '#7a6748', GREEN = '#4b5a40', SKY = '#aebda4';
const body = sections([
  { z: 0, w: 0.33, top: 0.33, mid: 0, bot: -0.33, kt: 2, kb: 2 },
  { z: 0.9, w: 0.385, top: 0.38, mid: 0, bot: -0.5, kt: 2.3, kb: 2.3 },
  { z: 2.1, w: 0.43, top: 0.42, mid: 0, bot: -0.62, kt: 2.3, kb: 2.4 },
  { z: 3.2, w: 0.455, top: 0.5, mid: 0, bot: -0.63, kt: 2.1, kb: 2.4 },
  { z: 4.4, w: 0.42, top: 0.7, mid: 0.02, bot: -0.56, kt: 1.75, kb: 2.3 },
  { z: 5.6, w: 0.3, top: 0.52, mid: 0.06, bot: -0.4, kt: 1.9, kb: 2.2 },
  { z: 6.8, w: 0.165, top: 0.36, mid: 0.1, bot: -0.2, kt: 2, kb: 2.1 },
  { z: POST, w: 0.045, top: 0.26, mid: 0.12, bot: -0.02, kt: 2, kb: 2 },
]);
const TIP = 5.615, C = 2.54;
const chord = (x: number) => C * Math.sqrt(Math.max(0, 1 - (x / TIP) ** 2));

export const SPITFIRE: Airframe = {
  key: 'spitfire', insignia: 'rafB', scale: 1.015, offset: V(0, 1.18, -3.1), body, post: POST, metal: [0, 0.06], girth: 1.1, flex: true,
  wings: [{
    chord: C, tip: TIP, lead: (x) => 0.27 * (C - chord(x)), trail: (x) => 0.27 * (C - chord(x)) + chord(x),
    y: -0.42, le: 1.85, rise: 0.105, thick: 0.125, camber: 0.015, spars: [0.27, 0.66], ribs: ribsAt(0, 5.0, 0.42), taut: true,
    aileron: { x0: 3.1, x1: 5.0, chord: 0.42 }, top: { x: 3.9, f: 0.5, r: 0.7 }, under: { x: 3.9, f: 0.5, r: 0.62, kind: 'rafA' }, sheet: 2048,
  }],
  cockpit: { z: 3.5, half: 0.42, width: 0.28, depth: 0.75 },
  canopy: {
    frame: 0x4b5a40, frames: [3.0, 3.2, 3.95],
    keys: [
      { z: 2.72, w: 0.16, top: 0.5, mid: 0.38, bot: 0.36, kt: 2.6, kb: 2 }, { z: 3.05, w: 0.29, top: 0.84, mid: 0.36, bot: 0.33, kt: 2.6, kb: 2 },
      { z: 3.5, w: 0.325, top: 0.96, mid: 0.36, bot: 0.33, kt: 2.2, kb: 2 }, { z: 3.95, w: 0.32, top: 0.92, mid: 0.36, bot: 0.33, kt: 2, kb: 2 },
      { z: 4.5, w: 0.2, top: 0.72, mid: 0.5, bot: 0.45, kt: 1.8, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 7.3, y: 0.2, rudderY: 0.15,
    stab: [[0.03, 6.45, 1], [0.7, 6.58], [1.25, 6.85], [1.55, 7.12], [1.6, 7.288, 1], [0.03, 7.288, 1]],
    elev: [[0.05, 7.312, 1], [1.6, 7.312, 1], [1.5, 7.55], [1.1, 7.7], [0.5, 7.74], [0.12, 7.6, 1]],
    fin: [[6.5, 0.38, 1], [6.95, 0.72], [7.35, 1.15], [7.65, 1.34], [POST - 0.012, 1.38, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.06, 1], [POST + 0.012, 1.38, 1], [POST + 0.22, 1.3], [POST + 0.5, 0.95], [POST + 0.62, 0.5], [POST + 0.5, 0.12], [POST + 0.2, -0.06]],
  },
  retract: { x: 0.86, y: -1.42, z: 2.15, r: 0.32, top: -0.5, door: 0xaebda4, third: { y: -0.42, z: 7.2, r: 0.13, top: -0.1 } },
  muzzles: [2.0, 2.6].flatMap((x) => [-x, x].map((q) => V(q, -0.42 + Math.abs(q) * 0.105, 1.7))),
  prop: { radius: 1.6, z: -0.2, blades: 3, tip: 0xc9a227 },
  side: { z: 5.35, y: 0.06, r: 0.34, kind: 'rafA1' },
  paint: {
    seed: 1940, tape: [GREEN, SKY],
    top: (r) => {
      camo(r, [EARTH, GREEN], 1.35, 0.7, 0.4);
      for (const x of [2.0, 2.6, 3.0, 4.6]) r.rect(x - 0.05, -(0.27 * (C - chord(x)) + 0.05), x + 0.05, 0.1, { c: '#9c3226' });
      r.line((c) => { c.moveTo(0.5, -2.2); c.lineTo(0.95, -2.2); c.lineTo(0.95, -0.7); }, 0.012, { c: '#20221d', a: 0.5 }); // walkway edge
    },
    under: (r) => r.base({ c: SKY, r: 0.6 }),
    flank: (r) => {
      camo(r, [EARTH, GREEN], 1.35, 0.7, 0.4);
      belly(r, body, SKY, 0.26);
      panels(r, [0.35, 1.9, 2.75, 4.3, 5.0, 6.1, 6.9], [-0.12]);
      r.text('QV', 4.72, -0.12, 0.44, '#a9aca4');
      r.text('K', 5.98, -0.02, 0.4, '#a9aca4');
      r.text('K9906', 6.6, -0.04, 0.09, '#20221d');
      r.stain(1.6, 0.12, 1.7, -0.05, 0.12, '26,22,16', 0.5);
    },
    metal: (r) => r.base({ c: '#26272a', r: 0.4 }),
    vert: (r) => { r.base({ c: GREEN, r: 0.62 }); camo(r, [EARTH, GREEN], 1.1, 0.5, 1.4); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(7.3 + i * 0.16, 0.55, 7.46 + i * 0.16, 1.2, { c })); },
    horiz: (r) => camo(r, [EARTH, GREEN], 1.1, 0.5),
  },
  low: {
    hull: [[0, 0x4f5e43], [0.9, 0x7f6c4c], [2.1, 0x4f5e43], [3.3, 0x7f6c4c], [4.5, 0x4f5e43], [5.85, 0x7f6c4c], [6.8, 0x4f5e43]], belly: 0xb4c2aa,
    wing: [0x57664a, 0x877351], under: 0xb4c2aa, tailplane: 0x57664a, fin: 0x7f6c4c, rudder: [0x57664a],
  },
  fit: (b) => {
    b.turned(spinner(0.33, 0.6, 0.2), 0x26272a, 0, b.props[0]);
    exhausts(b, 0.75, 6, 0.19, (z) => 0.37 + z * 0.02, 0.13);
    for (const s of [-1, 1] as const) {
      b.on(s);
      // Radiator to starboard, slim oil cooler to port.
      if (s > 0) b.fairing([
        { z: 2.75, w: 0.3, top: -0.3, mid: -0.42, bot: -0.6, kt: 5, kb: 6 }, { z: 3.3, w: 0.3, top: -0.3, mid: -0.42, bot: -0.62, kt: 5, kb: 6 }, { z: 3.95, w: 0.28, top: -0.28, mid: -0.38, bot: -0.5, kt: 5, kb: 6 },
      ], 0x9fac95, 1.75);
      else b.rod(0.12, 1.0, 0x9fac95, 'z', -1.7, -0.42, 3.2);
      b.box(s > 0 ? 0.54 : 0.15, s > 0 ? 0.2 : 0.12, 0.02, 'inside', s * 1.74, s > 0 ? -0.5 : -0.44, s > 0 ? 2.745 : 2.7);
      b.on(0);
    }
    b.fairing([ // carburettor intake
      { z: 1.55, w: 0.08, top: -0.5, mid: -0.62, bot: -0.7, kt: 3, kb: 2.5 }, { z: 2.0, w: 0.09, top: -0.52, mid: -0.64, bot: -0.74, kt: 3, kb: 2.5 }, { z: 2.7, w: 0.03, top: -0.58, mid: -0.62, bot: -0.65, kt: 2, kb: 2 },
    ], 0x9fac95);
    b.strut(V(0, 0.95, 4.05), V(0, 1.5, 4.1), 0.018, 0x4b5a40, 1.8);
    b.wire(V(0, 1.48, 4.1), V(0, 1.36, 7.8));
    b.wheel(0, -0.34, 7.2, 0.13, 0x9fac95);
  },
};
