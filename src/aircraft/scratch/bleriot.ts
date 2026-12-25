import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Blériot XI (1909): 7.8 m span, 7.6 m long. The machine that crossed the
 * Channel: a warping monoplane with a three-cylinder Anzani on the nose,
 * wheels that swivel for landing in a crosswind, and a bare ash frame behind
 * the pilot.
 */
const BACK = 3.35, STERN = 6.95;
const CLOTH = '#d9c48d', cloth = 0xd9c48d, shade = 0xc8b27a;
const body = sections([
  { z: 0.3, w: 0.32, top: 0.34, mid: 0, bot: -0.42, kt: 9, kb: 9 },
  { z: 1.4, w: 0.34, top: 0.36, mid: 0, bot: -0.44, kt: 9, kb: 9 },
  { z: 2.5, w: 0.33, top: 0.34, mid: 0, bot: -0.42, kt: 9, kb: 9 },
  { z: BACK, w: 0.29, top: 0.29, mid: 0, bot: -0.37, kt: 9, kb: 9 },
]);
/** Corners of the open frame at station z, from the back of the cloth to the sternpost. */
const corner = (s: number, up: boolean, z: number) => {
  const f = (z - BACK) / (STERN - BACK);
  return V(s * (0.28 - 0.25 * f), up ? 0.27 - 0.06 * f : -0.35 + 0.33 * f, z);
};

export const BLERIOT: Airframe = {
  key: 'bleriot', insignia: 'french', scale: 1.2, offset: V(0, 1.42, -2.7), body, post: BACK, metal: [0.3, 0.8],
  wings: [{
    ...straight(1.8, 3.35, 3.9, 0.12, 0.62), y: 0.2, le: 0.75, ribs: ribsAt(0.34, 3.35, 0.3), rise: 0.045,
    thick: 0.035, camber: 0.055, spars: [0.16, 0.66], sheet: 2048,
  }],
  cockpit: { z: 2.35, half: 0.42, width: 0.25, depth: 0.6 },
  tail: {
    hingeZ: 6.1, y: -0.2, rudderY: 0.1, post: STERN + 0.05,
    stab: [[0.04, 5.45, 1], [0.95, 5.45, 1], [0.95, 6.3, 1], [0.04, 6.3, 1]],
    elev: [[0.98, 5.47, 1], [1.3, 5.52], [1.45, 5.85], [1.42, 6.2], [1.2, 6.36], [0.98, 6.36, 1]],
    rudder: [[STERN - 0.12, -0.28, 1], [STERN + 0.45, -0.24], [STERN + 0.64, 0.06], [STERN + 0.62, 0.4], [STERN + 0.4, 0.64], [STERN - 0.12, 0.66, 1]],
  },
  muzzles: [V(-0.9, 0.2, 0.6), V(0.9, 0.2, 0.6)],
  prop: { radius: 1.03, z: -0.12 },
  paint: {
    seed: 1909, tape: ['#ead9a8', '#e6d4a0'],
    top: (r) => r.base({ c: CLOTH, r: 0.75 }), under: (r) => r.base({ c: '#cdb880', r: 0.78 }),
    flank: (r) => { r.base({ c: CLOTH, r: 0.75 }); for (const z of [1.5, 2.3, 3.0]) r.rect(z - 0.012, -1, z + 0.012, 1, { c: '#8a7446', a: 0.35, h: 0.58 }); r.text('BLÉRIOT', 1.45, 0.02, 0.17, '#5a3b22'); },
    metal: (r) => { r.base({ c: CLOTH, r: 0.75 }); r.rect(0, -2, 0.36, 2, { c: '#8f673c', r: 0.5 }); },
    vert: (r) => r.base({ c: CLOTH, r: 0.75 }), horiz: (r) => r.base({ c: CLOTH, r: 0.75 }),
  },
  low: { hull: [[0.3, 0x9a7040], [0.5, cloth], [1.6, shade], [2.5, cloth]], wing: [cloth, shade], under: shade, tailplane: cloth, fin: cloth, rudder: [cloth] },
  fit: (b) => {
    b.box(0.6, 0.72, 0.03, 'ash', 0, -0.04, 0.3);
    b.box(0.55, 0.6, 0.02, 'inside', 0, -0.04, BACK + 0.002);
    // ---- Anzani "fan" engine: three cylinders fanned out above a round crankcase
    b.rod(0.17, 0.24, 'cylinder', 'z', 0, 0, 0.12);
    b.rod(0.05, 0.2, 'steel', 'z', 0, 0, -0.05);
    for (const t of [-1, 0, 1]) {
      const x = Math.sin(t), y = Math.cos(t);
      b.strut(V(x * 0.12, y * 0.12, 0.12), V(x * 0.52, y * 0.52, 0.12), 0.066, 'gun');
      for (let i = 0; i < 6; i++) b.strut(V(x * (0.22 + i * 0.045), y * (0.22 + i * 0.045), 0.12), V(x * (0.235 + i * 0.045), y * (0.235 + i * 0.045), 0.12), 0.1, 'cylinder');
      b.strut(V(x * 0.5, y * 0.5, 0.16), V(x * 0.62 + 0.06, y * 0.5, 0.34), 0.026, 'copper');
    }
    b.rod(0.16, 0.6, 'copper', 'z', 0, 0.1, 1.2); // fuel tank between the longerons
    // ---- open frame
    const bays = [BACK, 4.0, 4.65, 5.3, 5.95, 6.5, STERN];
    for (const s of [-1, 1] as const) {
      for (const up of [true, false]) b.strut(corner(s, up, BACK - 0.1), corner(s, up, STERN), 0.02, 'ash');
      bays.forEach((z, i) => {
        b.strut(corner(s, true, z), corner(s, false, z), 0.013, 'ash');
        const next = bays[i + 1];
        if (!next) return;
        b.wire(corner(s, true, z), corner(s, false, next));
        b.wire(corner(s, false, z), corner(s, true, next));
      });
      // ---- bedstead undercarriage, with a leading wheel each side
      const x = s * 0.72;
      b.strut(V(x, -1.05, 0.42), V(x, 0.36, 0.42), 0.026, 0x4a4f4a);
      b.strut(V(x, -0.82, 0.42), V(x, -1.05, 0.92), 0.022, 'ash', 1.5);
      b.strut(V(x, -0.2, 0.42), V(x, -1.02, 0.92), 0.018, 0x4a4f4a);
      b.wheel(x + s * 0.09, -1.05, 0.95, 0.33, 0xd8cba4);
      // ---- wing wires to the pylons above and below the pilot
      const top = V(0, 1.0, 1.35), low = V(0, -0.95, 1.55);
      for (const at of [1.7, 3.0]) for (const f of [0.16, 0.66]) { b.wire(top, b.at(0, s, at, f, true)); b.wire(low, b.at(0, s, at, f, false)); }
      for (const z of [0.9, 1.75]) b.strut(V(s * 0.3, 0.32, z), V(0, 1.0, 1.35), 0.018, 0x4a4f4a);
      b.strut(V(s * 0.28, -0.42, 1.5), low, 0.018, 0x4a4f4a);
      b.wire(V(s * 0.9, -0.2, 5.6), corner(s, true, 5.3));
    }
    b.strut(V(-0.85, -0.3, 0.42), V(0.85, -0.3, 0.42), 0.03, 'ash', 1.6);
    b.strut(V(-0.85, 0.36, 0.42), V(0.85, 0.36, 0.42), 0.03, 'ash', 1.6);
    for (const s of [-1, 1]) for (const y of [-0.28, 0.3]) b.strut(V(s * 0.3, y, 0.3), V(s * 0.72, y, 0.42), 0.02, 'ash');
    b.strut(V(0, -0.2, 5.3), V(0, -0.62, 5.0), 0.02, 0x4a4f4a); // tail skid hoop
    b.strut(V(0, -0.2, 4.7), V(0, -0.62, 5.0), 0.02, 0x4a4f4a);
  },
};
