import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Bristol F.2B Fighter (1917): 11.96 m span, 7.87 m long. The fuselage hangs
 * between the wings with daylight below it, two bays of struts a side, and
 * the observer stands in a gun ring right behind the pilot.
 */
const POST = 7.0;
const PC10 = '#62562f', LINEN = '#d2c090';
const body = sections([
  { z: 0, w: 0.36, top: 0.37, mid: 0, bot: -0.42, kt: 2.8, kb: 3 },
  { z: 0.6, w: 0.41, top: 0.43, mid: 0, bot: -0.52, kt: 2.8, kb: 3.4 },
  { z: 1.5, w: 0.43, top: 0.48, mid: 0.03, bot: -0.57, kt: 2.8, kb: 6 },
  { z: 2.8, w: 0.43, top: 0.52, mid: 0.08, bot: -0.57, kt: 2.8, kb: 9 },
  { z: 3.8, w: 0.4, top: 0.5, mid: 0.1, bot: -0.48, kt: 3, kb: 10 },
  { z: 5.2, w: 0.25, top: 0.41, mid: 0.14, bot: -0.24, kt: 3.2, kb: 10 },
  { z: POST, w: 0.03, top: 0.31, mid: 0.17, bot: 0.02, kt: 5, kb: 8 },
]);
const wing = { ...straight(1.68, 5.5, 5.98), thick: 0.058, camber: 0.045, spars: [0.12, 0.64], aileron: { x0: 3.7, x1: 5.5, chord: 0.42 }, ribs: ribsAt(0, 5.5, 0.37), rise: 0.06 };

export const BRISTOL: Airframe = {
  key: 'bristol', insignia: 'rfc', scale: 0.92, offset: V(0, 1.36, -2.7), body, post: POST, metal: [0, 1.45],
  wings: [
    { ...wing, y: 1.02, le: 0.92, top: { x: 4.6, f: 0.5, r: 0.68 }, sheet: 2048 },
    { ...wing, y: -0.92, le: 1.35, under: { x: 4.6, f: 0.5, r: 0.68 }, sheet: 2048 },
  ],
  cockpit: { z: 2.85, half: 0.37, width: 0.28 },
  crew: [{ z: 3.85, half: 0.4, width: 0.3 }],
  tail: {
    hingeZ: 6.45, y: 0.26, rudderY: 0.17,
    stab: [[0.03, 5.45, 1], [0.7, 5.5], [1.5, 5.8], [1.85, 6.15], [1.92, 6.438, 1], [0.03, 6.438, 1]],
    elev: [[0.05, 6.462, 1], [1.92, 6.462, 1], [1.9, 6.72], [1.7, 6.92], [1.0, 6.98], [0.35, 6.94], [0.12, 6.75, 1]],
    fin: [[5.75, 0.36, 1], [6.05, 0.66], [6.45, 0.9], [6.8, 1.0], [POST - 0.012, 1.02, 1], [POST - 0.012, 0.15, 1]],
    keel: [[6.2, 0.06, 1], [6.5, -0.14], [6.8, -0.22], [POST - 0.012, -0.22, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.24, 1], [POST + 0.012, 1.02, 1], [POST + 0.22, 1.0], [POST + 0.45, 0.8], [POST + 0.56, 0.4], [POST + 0.48, 0], [POST + 0.22, -0.22]],
  },
  gear: { y: -1.74, z: 1.25, track: 0.85, r: 0.38, legs: [V(0.36, -0.5, 0.9), V(0.38, -0.56, 2.2)], leg: 'spruce', cover: 0xd3c194 },
  guns: { x: 0, y: 0.56, z: 1.35 },
  prop: { radius: 1.45, z: -0.16 },
  side: { z: 5.0, y: 0.07, r: 0.27 },
  paint: {
    seed: 1917, tape: ['#7b6e42', '#e4d5ab'],
    top: (r) => r.base({ c: PC10, r: 0.62 }), under: (r) => r.base({ c: LINEN, r: 0.74 }),
    flank: (r) => {
      r.base({ c: PC10, r: 0.62 });
      belly(r, body, LINEN);
      for (const z of [2.1, 3.35, 4.4, 5.5, 6.1]) r.rect(z - 0.011, -0.9, z + 0.011, 0.9, { c: '#7b6e42', a: 0.4, h: 0.58 });
      r.rect(4.42, -0.5, 4.54, 0.44, { c: '#e4dfd0' });
      r.text('B 1112', 5.85, -0.03, 0.11, '#e4dfd0');
      r.text('5', 3.35, -0.2, 0.36, '#e4dfd0');
    },
    metal: (r) => {
      r.base({ c: '#6e6444', r: 0.48, m: 0.2 });
      for (const u of [0.05, 0.75, 1.42]) { r.seam((c) => { c.moveTo(u, -1.1); c.lineTo(u, 1.1); }); r.screws(u + 0.03, -1, u + 0.03, 1); }
      for (const v of [-0.3, 0.3]) r.seam((c) => { c.moveTo(0, v); c.lineTo(1.6, v); });
      for (let i = 0; i < 6; i++) r.rect(0.85 + i * 0.07, -0.22, 0.88 + i * 0.07, -0.02, { c: '#26282a', h: 0.3 });
    },
    vert: (r) => { r.base({ c: PC10, r: 0.62 }); ['#243a6b', '#e9e4d6', '#a8301f'].forEach((c, i) => r.rect(POST + 0.19 * i, -0.4, POST + 0.19 * (i + 1) + 0.05, 1.2, { c })); },
    horiz: (r) => r.base({ c: PC10, r: 0.62 }),
  },
  low: {
    hull: [[0, 0x6e6444], [0.7, 0x7a7040], [1.45, 0x746a3c], [3.35, 0x7a7040], [4.55, 0x746a3c], [5.5, 0x7a7040]], belly: 0xcdbb8c,
    wing: [0x8a7f4a], under: 0xdcca98, tailplane: 0x8a7f4a, fin: 0x7a7040, rudder: [0x27407a, 0xece6d6, 0xb0372a],
  },
  fit: (b) => {
    // Radiator block with its shutters, and the cut-out for the prop shaft.
    b.box(0.6, 0.62, 0.04, 0x8b7b4f, 0, -0.03, 0);
    for (let i = -5; i <= 5; i++) b.box(0.03, 0.56, 0.02, 0x4b4a3e, i * 0.052, -0.03, -0.025);
    b.rod(0.07, 0.22, 'steel', 'z', 0, 0, -0.06);
    for (const s of [-1, 1] as const) {
      b.rod(0.04, 2.5, 0x5b4636, 'z', s * 0.46, 0.16, 2.2);
      for (let i = 0; i < 4; i++) b.strut(V(s * 0.38, 0.22, 0.6 + i * 0.22), V(s * 0.46, 0.17, 1.0 + i * 0.12), 0.026, 0x5b4636);
      for (const f of [0.12, 0.64]) {
        const cab = b.at(0, s, 0.55, f, false), root = b.at(1, s, 0.5, f, true);
        b.strut(V(s * 0.38, 0.3, cab.z + 0.12), cab, 0.021, 'spruce', 2.2);
        b.strut(V(s * 0.36, -0.52, root.z), root, 0.021, 'spruce', 2.2);
        let inner = [cab, root];
        for (const x of [2.0, 4.3]) {
          const up = b.at(0, s, x, f, false), lo = b.at(1, s, x, f, true);
          b.strut(lo, up, 0.022, 'spruce', 2.3);
          b.wire(inner[1], up);
          b.wire(inner[0], lo);
          inner = [up, lo];
        }
      }
      b.wire(V(s * 1.1, 0.26, 6.1), V(0, 0.85, 6.6));
    }
    // Scarff ring with a pair of Lewis guns.
    const ring = Array.from({ length: 15 }, (_, i) => V(Math.sin((i / 14) * Math.PI * 2) * 0.4, 0.58, 3.85 + Math.cos((i / 14) * Math.PI * 2) * 0.42));
    ring.slice(1).forEach((p, i) => b.strut(ring[i], p, 0.02, 'steel'));
    for (const x of [-0.06, 0.06]) {
      b.strut(V(x, 0.78, 4.15), V(x, 1.04, 5.0), 0.035, 'gun');
      b.strut(V(x, 0.8, 4.2), V(x, 0.92, 4.24), 0.07, 'gun');
    }
    b.strut(V(0, 0.58, 4.27), V(0, 0.82, 4.25), 0.02, 'steel');
    b.box(1.45, 0.05, 0.14, 'spruce', 0, -1.74, 1.25);
    b.strut(V(0, -0.06, 6.0), V(0, -0.5, 6.7), 0.024, 'ash', 1.4);
  },
};
