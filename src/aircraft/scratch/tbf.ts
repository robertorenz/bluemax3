import { belly, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { tapered } from './parts';

/**
 * Grumman TBF Avenger (1942): 16.51 m span, 12.2 m long. Barrel body with a
 * stepped belly for the torpedo bay, a long greenhouse ending in a ball
 * turret, and the Navy's three-tone scheme.
 */
const POST = 11.0;
const SEA = '#33485a', MID = '#5b748a', WHITE = '#d8d8d0';
const body = sections([
  { z: 1.1, w: 0.72, top: 0.72, mid: 0, bot: -0.76, kt: 2, kb: 2 },
  { z: 2.2, w: 0.74, top: 0.82, mid: 0, bot: -1.0, kt: 2.1, kb: 2.3 },
  { z: 3.6, w: 0.72, top: 0.88, mid: 0, bot: -1.12, kt: 2.1, kb: 2.5 },
  { z: 5.4, w: 0.66, top: 0.88, mid: 0, bot: -1.1, kt: 2.1, kb: 2.5 },
  { z: 6.7, w: 0.56, top: 0.8, mid: 0.05, bot: -0.92, kt: 2, kb: 2.4 },
  { z: 7.5, w: 0.46, top: 0.62, mid: 0.1, bot: -0.52, kt: 2, kb: 2.2 },
  { z: 9.2, w: 0.25, top: 0.48, mid: 0.16, bot: -0.18, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.4, mid: 0.22, bot: 0.04, kt: 2, kb: 2 },
]);
const W = tapered({ root: 3.55, tipChord: 1.7, tip: 8.255, last: 7.2, sweep: 0.09, round: 0.42 });

export const TBF: Airframe = {
  key: 'tbf', insignia: 'star42', scale: 0.933, offset: V(0, 1.45, -4.35), body, post: POST, metal: [1.1, 1.6], girth: 1.75, flex: true,
  wings: [{
    ...W, y: -0.35, le: 2.35, rise: 0.09, thick: 0.14, camber: 0.012, spars: [0.28, 0.68], ribs: ribsAt(0, 7.2, 0.55), taut: true, split: true,
    aileron: { x0: 4.7, x1: 7.2, chord: 0.5 }, top: { x: 5.9, f: 0.48, r: 0.72 }, under: { x: 5.9, f: 0.48, r: 0.72 }, sheet: 2048,
  }],
  cockpit: { z: 3.5, half: 0.46, width: 0.32, depth: 0.85 },
  crew: [{ z: 5.0, half: 0.42, width: 0.32, depth: 0.85 }],
  canopy: {
    frame: 0x33485a, frames: [2.95, 3.2, 3.8, 4.2, 4.75, 5.3, 5.8],
    keys: [
      { z: 2.6, w: 0.24, top: 0.86, mid: 0.7, bot: 0.66, kt: 2.8, kb: 2 }, { z: 3.0, w: 0.37, top: 1.28, mid: 0.68, bot: 0.62, kt: 2.8, kb: 2 },
      { z: 3.5, w: 0.4, top: 1.4, mid: 0.68, bot: 0.62, kt: 2.5, kb: 2 }, { z: 5.0, w: 0.4, top: 1.36, mid: 0.68, bot: 0.62, kt: 2.4, kb: 2 },
      { z: 6.0, w: 0.37, top: 1.26, mid: 0.66, bot: 0.6, kt: 2.3, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 10.25, y: 0.36, rudderY: 0.22,
    stab: [[0.03, 8.95, 1], [1.4, 9.2], [2.35, 9.55], [2.65, 9.85], [2.7, 10.238, 1], [0.03, 10.238, 1]],
    elev: [[0.05, 10.262, 1], [2.7, 10.262, 1], [2.55, 10.6], [2.0, 10.8], [0.8, 10.92], [0.2, 10.75, 1]],
    fin: [[8.3, 0.52, 1], [9.0, 0.7], [9.7, 1.25], [10.4, 1.95], [10.75, 2.12], [POST - 0.012, 2.15, 1], [POST - 0.012, 0.15, 1]],
    rudder: [[POST + 0.012, 0.05, 1], [POST + 0.012, 2.15, 1], [POST + 0.3, 2.05], [POST + 0.6, 1.6], [POST + 0.78, 0.9], [POST + 0.68, 0.35], [POST + 0.3, 0.05]],
  },
  retract: { x: 1.75, y: -1.75, z: 3.0, r: 0.45, top: -0.45, door: 0xd8d8d0, third: { y: -0.42, z: 9.6, r: 0.18, top: 0 } },
  muzzles: [V(-1.9, -0.18, 2.1), V(1.9, -0.18, 2.1)],
  prop: { radius: 2.0, z: 0.05, blades: 3, tip: 0xc9a227 },
  side: { z: 8.1, y: 0.1, r: 0.4 },
  paint: {
    seed: 1945, tape: [SEA, WHITE],
    top: (r) => r.base({ c: SEA, r: 0.6 }), under: (r) => r.base({ c: WHITE, r: 0.6 }),
    flank: (r) => {
      r.base({ c: MID, r: 0.62 });
      r.rect(0, 0.36, 12, 2, { c: SEA, r: 0.6 });
      belly(r, body, WHITE, 0.3);
      panels(r, [2.3, 3.1, 4.4, 5.6, 6.6, 7.4, 8.9, 9.8], [-0.25, 0.2]);
      r.line((c) => { c.moveTo(2.9, -0.78); c.lineTo(6.6, -0.72); }, 0.016, { c: '#20221f', a: 0.6 }); // bomb-bay door
      r.text('T-41', 6.6, -0.12, 0.36, '#e4e2da');
      r.text('NAVY', 9.5, 0.02, 0.14, '#1d1e20');
      r.stain(1.7, -0.45, 2.6, -0.05, 0.2, '30,26,20', 0.45);
    },
    metal: (r) => { r.base({ c: MID, r: 0.5 }); r.rect(0, 0.36, 4, 2, { c: SEA, r: 0.5 }); belly(r, body, WHITE, 0.3); panels(r, [1.15, 1.54], []); },
    vert: (r) => { r.base({ c: MID, r: 0.62 }); r.rect(8, 1.5, 13, 3, { c: SEA }); r.text('T-41', 10.35, 0.95, 0.26, '#e4e2da'); },
    horiz: (r) => r.base({ c: SEA, r: 0.6 }),
  },
  low: {
    hull: [[1.1, 0x5b748a], [2.2, 0x546c81], [3.6, 0x5b748a], [5.4, 0x546c81], [6.7, 0x5b748a], [7.5, 0x546c81], [8.9, 0x5b748a]], belly: 0xdededa,
    wing: [0x3d5468, 0x384e61], under: 0xdededa, tailplane: 0x3d5468, fin: 0x5b748a, rudder: [0x546c81],
  },
  fit: (b) => {
    b.radial(0.64, 14, 0.62);
    b.turned([[0.5, 0.42], [0.53, 0.34], [0.6, 0.31], [0.68, 0.36], [0.735, 0.52], [0.745, 0.85], [0.7, 1.14]], 0x5b748a);
    b.rod(0.66, 0.01, 'inside', 'z', 0, 0, 0.98);
    b.rod(0.16, 0.5, 'steel', 'z', 0, 0, 0.3);
    b.turned([[0.02, -0.3], [0.09, -0.26], [0.13, -0.15], [0.14, 0.1]], 'steel', 0, b.props[0]);
    // Ball turret with its single fifty.
    b.blob(0.46, 0.5, 0.46, 'glass', 0, 1.0, 6.42);
    for (const y of [0.85, 1.15]) b.strut(V(-0.42, y, 6.5), V(0.42, y, 6.5), 0.025, 0x33485a);
    b.strut(V(0, 0.75, 6.02), V(0, 1.47, 6.35), 0.025, 0x33485a, 2);
    b.strut(V(0.06, 1.12, 6.75), V(0.06, 1.24, 7.75), 0.035, 'gun');
    b.box(0.3, 0.16, 0.02, 'inside', 0, 0.66, 0.5);
    b.strut(V(0, -0.5, 7.2), V(0, -0.42, 8.0), 0.03, 'gun');
    b.strut(V(0, 1.38, 4.3), V(0, 2.0, 4.4), 0.022, 0x33485a, 1.8);
    b.wire(V(0, 1.98, 4.4), V(0, 2.12, 10.9));
    for (const s of [-1, 1] as const) {
      for (const y of [-0.42, -0.3]) b.rod(0.05, 0.4, 0x4a3c32, 'z', s * 0.74, y, 1.5);
      b.flame(s * 0.76, -0.36, 1.7, 0.4, 0.05);
      b.on(s);
      b.rod(0.03, 0.4, 'gun', 'z', s * 1.9, -0.18, 2.4);
      b.on(0);
    }
  },
};
