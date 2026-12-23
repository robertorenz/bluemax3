import { bands, belly, type Airframe } from './assemble';
import { V, ribsAt, sections, tipCurve } from './kit';

/**
 * SPAD S.XIII (1917): 8.08 m span, 6.25 m long. A round shuttered radiator,
 * bulged fairings over the Hispano V8's cylinder banks, long exhausts down
 * the flanks, and flat wings whose extra mid-bay struts stop the wires
 * thrashing in a dive. Finished in the French five-colour camouflage.
 */
const POST = 5.4, STRUT = 3.0, HALF = 1.55;
const CAMO = ['#b6a36f', '#4c5b3c', '#80613f', '#7c8c54'];
const ECRU = '#cfc19a';

const body = sections([
  { z: 0.05, w: 0.43, top: 0.45, mid: 0, bot: -0.46, kt: 2, kb: 2 },
  { z: 0.5, w: 0.455, top: 0.49, mid: 0.01, bot: -0.51, kt: 2.2, kb: 2.3 },
  { z: 1.2, w: 0.44, top: 0.51, mid: 0.03, bot: -0.53, kt: 2.4, kb: 3.2 },
  { z: 2.1, w: 0.42, top: 0.53, mid: 0.06, bot: -0.5, kt: 2.3, kb: 4.5 },
  { z: 2.65, w: 0.375, top: 0.61, mid: 0.08, bot: -0.44, kt: 1.9, kb: 5 },
  { z: 3.5, w: 0.27, top: 0.46, mid: 0.1, bot: -0.31, kt: 2.1, kb: 6 },
  { z: 4.5, w: 0.14, top: 0.32, mid: 0.11, bot: -0.13, kt: 2.6, kb: 7 },
  { z: POST, w: 0.028, top: 0.24, mid: 0.11, bot: 0.0, kt: 4, kb: 7 },
]);

const edges = (chord: number, last: number, tip: number) => ({
  lead: (x: number) => chord * 0.4 * tipCurve(x, last, tip),
  trail: (x: number) => chord - chord * 0.34 * tipCurve(x, last, tip),
});
const top = edges(1.4, 3.65, 4.04);

export const SPAD: Airframe = {
  key: 'spad', insignia: 'french', scale: 1.13, offset: V(0, 1.17, -2.4), body, post: POST, metal: [0.05, 1.25],
  wings: [
    { y: 0.96, le: 0.62, chord: 1.4, tip: 4.04, ribs: ribsAt(0, 3.65, 0.3), lead: top.lead,
      trail: (x) => top.trail(x) - 0.27 * Math.sqrt(Math.max(0, 1 - (x / 0.42) ** 2)), cuts: [0.2, 0.42],
      thick: 0.055, camber: 0.04, spars: [0.13, 0.66], aileron: { x0: 2.15, x1: 3.65, chord: 0.38 }, top: { x: 3.2, f: 0.5, r: 0.52 }, sheet: 2048 },
    { y: -0.42, le: 0.74, chord: 1.28, tip: 3.9, ribs: ribsAt(0, 3.52, 0.3), ...edges(1.28, 3.52, 3.9),
      thick: 0.055, camber: 0.04, spars: [0.13, 0.66], under: { x: 3.1, f: 0.5, r: 0.48 }, sheet: 2048 },
  ],
  cockpit: { z: 2.1, half: 0.33, width: 0.28 },
  tail: {
    hingeZ: 4.95, y: 0.16, rudderY: 0.12,
    stab: [[0.03, 4.1, 1], [0.3, 4.15], [0.95, 4.45], [1.4, 4.75], [1.5, 4.938, 1], [0.03, 4.938, 1]],
    elev: [[0.05, 4.962, 1], [1.5, 4.962, 1], [1.5, 5.18], [1.36, 5.33], [0.8, 5.38], [0.3, 5.36], [0.1, 5.22, 1]],
    fin: [[4.45, 0.3, 1], [4.65, 0.52], [4.95, 0.76], [5.2, 0.86], [POST - 0.012, 0.88, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.08, 1], [POST + 0.012, 0.88, 1], [POST + 0.2, 0.88], [POST + 0.42, 0.74], [POST + 0.53, 0.42], [POST + 0.47, 0.1], [POST + 0.25, -0.1]],
  },
  gear: { y: -1.2, z: 0.82, track: 0.78, r: 0.36, legs: [V(0.33, -0.44, 0.58), V(0.37, -0.48, 1.45)], leg: 'spruce', cover: 0xb6a36f },
  guns: { x: 0.12, y: 0.63, z: 0.82 },
  prop: { radius: 1.25, z: -0.14 },
  side: { z: 3.3, y: 0.06, r: 0.235 },
  paint: {
    seed: 1913,
    tape: ['#a39a6c', '#e4d9b6'],
    top: (r) => bands(r, CAMO, 0.95, 0.8),
    under: (r) => r.base({ c: ECRU, r: 0.74 }),
    flank: (r) => {
      bands(r, CAMO, 0.75, 0.6);
      belly(r, body, ECRU);
      for (const z of [2.75, 3.75, 4.3, 4.85]) r.rect(z - 0.011, -0.9, z + 0.011, 0.9, { c: '#d9cc9e', a: 0.2, h: 0.58 });
      r.text('4', 3.78, -0.08, 0.3, '#e9e4d6');
      r.text('S.4523', 4.62, -0.03, 0.09, '#e9e4d6');
    },
    metal: (r) => {
      bands(r, CAMO, 0.75, 0.5, 0.45);
      belly(r, body, ECRU);
      for (const u of [0.42, 1.2]) { r.seam((c) => { c.moveTo(u, -1.1); c.lineTo(u, 1.1); }); r.screws(u + 0.03, -1, u + 0.03, 1, 0.07); }
      for (let i = 0; i < 9; i++) r.rect(0.55 + i * 0.06, -0.3, 0.575 + i * 0.06, -0.1, { c: '#26282a', h: 0.3, r: 0.8 }); // cooling louvres
    },
    vert: (r) => {
      r.base({ c: CAMO[0], r: 0.68 });
      r.fill((c) => { c.moveTo(4.3, 0.1); c.lineTo(4.95, 0.1); c.lineTo(5.3, 1); c.lineTo(4.3, 1); }, { c: CAMO[1] });
      ['#2f4f86', '#e9e4d6', '#a8301f'].forEach((c, i) => r.rect(POST + 0.18 * i, -0.3, POST + 0.18 * (i + 1) + 0.04, 1.1, { c, r: 0.68 }));
    },
    horiz: (r) => bands(r, CAMO, 0.6, 0.4),
  },
  low: {
    hull: [[0.05, 0xb6a36f], [0.55, 0x5a6a48], [1.25, 0x8c6c49], [2.05, 0xb6a36f], [2.98, 0x5a6a48], [3.65, 0x88985f], [4.5, 0x8c6c49]],
    wing: [0x88985f, 0x8c6c49, 0x5a6a48, 0xb6a36f], under: 0xd6c9a4, tailplane: 0x88985f, fin: 0x5a6a48, rudder: [0x2f4f86, 0xe9e4d6, 0xb0372a],
  },
  fit: (b) => {
    // ---- round radiator behind vertical shutters
    b.turned([[0.36, 0.05], [0.375, 0.01], [0.4, 0], [0.43, 0.02], [0.448, 0.08], [0.458, 0.2]], 'metal');
    b.rod(0.385, 0.01, 'inside', 'z', 0, 0, 0.06);
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.064;
      b.box(0.038, 2 * Math.sqrt(0.375 ** 2 - x * x), 0.012, 0x6f7478, x, 0, 0.04);
    }
    b.rod(0.05, 0.22, 'steel', 'z', 0, 0, -0.02);
    // ---- cylinder-bank fairings and the long exhausts
    for (const s of [-1, 1] as const) {
      b.blob(0.13, 0.12, 0.5, 0x7c8c54, s * 0.27, 0.38, 0.72);
      b.rod(0.042, 2.1, 0x5b4636, 'z', s * 0.475, 0.1, 1.95);
      for (let i = 0; i < 4; i++) b.strut(V(s * 0.4, 0.17, 0.5 + i * 0.17), V(s * 0.47, 0.1, 0.94 + i * 0.05), 0.026, 0x5b4636);

      for (const f of [0.13, 0.66]) {
        const up = b.at(0, s, STRUT, f, false), low = b.at(1, s, STRUT, f, true), cab = b.at(0, s, 0.58, f, false);
        b.strut(low, up, 0.021, 'spruce', 2.3);
        b.strut(b.at(1, s, HALF, f, true), b.at(0, s, HALF, f, false), 0.015, 'spruce', 2);
        b.strut(V(s * 0.38, 0.24, f < 0.5 ? 0.85 : 1.6), cab, 0.019, 'spruce', 2.2);
        b.wire(V(s * 0.4, -0.38, 0.74 + 1.28 * f), up);
        b.wire(cab, low);
      }
      b.wire(b.at(0, s, STRUT, 0.13, false), b.at(1, s, STRUT, 0.66, true));
      b.wire(V(s * 0.8, 0.16, 4.7), V(0, 0.7, 5.1));
      b.strut(V(s * 0.75, 0.14, 4.8), V(s * 0.06, -0.02, 4.9), 0.012, 'steel', 1.6);
    }
    b.box(1.3, 0.05, 0.14, 'spruce', 0, -1.2, 0.82);
    b.strut(V(0, -0.1, 4.7), V(0, -0.42, 5.12), 0.02, 'ash', 1.4);
  },
};
