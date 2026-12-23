import { belly, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Sopwith Triplane (1916): three identical narrow wings of 8.07 m span and
 * 0.99 m chord, all with ailerons, on single broad struts. In the black
 * cowl and fin of the RNAS "Black Flight".
 */
const POST = 4.9;
const PC10 = '#665a33', LINEN = '#d2c090', BLACK = 0x26262a;
const body = sections([
  { z: 0.4, w: 0.445, top: 0.445, mid: 0, bot: -0.445, kt: 2, kb: 2 },
  { z: 1.0, w: 0.41, top: 0.48, mid: 0.06, bot: -0.46, kt: 2.3, kb: 5 },
  { z: 1.9, w: 0.38, top: 0.49, mid: 0.1, bot: -0.45, kt: 2.3, kb: 10 },
  { z: 3.0, w: 0.28, top: 0.41, mid: 0.12, bot: -0.35, kt: 2.3, kb: 11 },
  { z: 4.0, w: 0.155, top: 0.3, mid: 0.12, bot: -0.2, kt: 2.4, kb: 10 },
  { z: POST, w: 0.025, top: 0.19, mid: 0.08, bot: -0.05, kt: 2.6, kb: 8 },
]);
const wing = { ...straight(0.99, 3.72, 4.035), thick: 0.062, camber: 0.045, spars: [0.2, 0.62], aileron: { x0: 2.7, x1: 3.72, chord: 0.27 }, ribs: ribsAt(0, 3.72, 0.31) };
const STRUT = 2.45;

export const SOPTRI: Airframe = {
  key: 'soptri', insignia: 'rfc', scale: 1.09, offset: V(0, 1.06, -2.2), body, post: POST, metal: [0.4, 0.98],
  wings: [
    { ...wing, y: 1.2, le: 0.5, top: { x: 3.1, f: 0.5, r: 0.38 }, sheet: 2048 },
    { ...wing, y: 0.36, le: 0.78, ribs: ribsAt(0.3, 3.72, 0.31), sheet: 1024 },
    { ...wing, y: -0.46, le: 1.05, under: { x: 3.1, f: 0.5, r: 0.38 }, sheet: 1024 },
  ],
  cockpit: { z: 2.12, half: 0.33, width: 0.26 },
  tail: {
    hingeZ: 4.42, y: 0.14, rudderY: 0.1,
    stab: [[0.03, 3.72, 1], [0.6, 3.76], [1.05, 3.9], [1.25, 4.15], [1.28, 4.408, 1], [0.03, 4.408, 1]],
    elev: [[0.05, 4.432, 1], [1.28, 4.432, 1], [1.24, 4.68], [1.05, 4.84], [0.5, 4.88], [0.14, 4.7, 1]],
    fin: [[4.15, 0.24, 1], [4.3, 0.5], [4.55, 0.7], [POST - 0.012, 0.76, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, -0.2, 1], [POST + 0.012, 0.76, 1], [POST + 0.2, 0.76], [POST + 0.42, 0.6], [POST + 0.53, 0.3], [POST + 0.48, 0.02], [POST + 0.2, -0.22]],
  },
  gear: { y: -1.2, z: 0.92, track: 0.8, r: 0.34, legs: [V(0.34, -0.42, 0.7), V(0.36, -0.44, 1.5)], leg: 'spruce', cover: BLACK },
  guns: { x: 0, y: 0.6, z: 0.62 },
  prop: { radius: 1.29, z: 0.22, rotary: 0.42 },
  side: { z: 3.0, y: 0.02, r: 0.25 },
  paint: {
    seed: 1916, tape: ['#7f7245', '#e4d5ab'],
    top: (r) => r.base({ c: PC10, r: 0.62 }), under: (r) => r.base({ c: LINEN, r: 0.74 }),
    flank: (r) => {
      r.base({ c: PC10, r: 0.62 });
      belly(r, body, LINEN);
      r.plywood(0.9, -0.5, 1.75, 0.5, '#80502c');
      for (const z of [2.45, 3.45, 3.95, 4.4]) r.rect(z - 0.011, -0.8, z + 0.011, 0.8, { c: '#8b7e4e', a: 0.4, h: 0.58 });
      r.rect(3.5, -0.4, 3.58, 0.34, { c: '#e4dfd0' });
      r.text('BLACK MARIA', 2.3, -0.12, 0.085, '#e4dfd0');
      r.text('N533', 4.05, -0.03, 0.1, '#e4dfd0');
    },
    metal: (r) => { r.base({ c: '#26262a', r: 0.38, m: 0.1 }); r.rect(0.54, -1.1, 1.2, 1.1, { c: '#b9bdbd', r: 0.42, m: 0.7 }); r.screws(0.58, -1, 0.58, 1); r.screws(0.94, -1, 0.94, 1); },
    vert: (r) => { r.base({ c: '#26262a', r: 0.5 }); ['#243a6b', '#e9e4d6', '#a8301f'].forEach((c, i) => r.rect(POST + 0.18 * i, -0.3, POST + 0.18 * (i + 1) + 0.04, 1, { c })); },
    horiz: (r) => r.base({ c: PC10, r: 0.62 }),
  },
  low: {
    hull: [[0.4, 0xb4bcc2], [0.98, 0x935a31], [1.75, 0x7a7040], [2.5, 0x746a3c], [3.5, 0x7a7040]], belly: 0xcdbb8c,
    wing: [0x8a7f4a], under: 0xdcca98, tailplane: 0x8a7f4a, fin: BLACK, rudder: [0x27407a, 0xece6d6, 0xb0372a],
  },
  fit: (b) => {
    b.turned([[0.32, 0.1], [0.325, 0.03], [0.36, 0], [0.42, 0.03], [0.46, 0.14], [0.472, 0.3], [0.468, 0.5], [0.38, 0.54]], BLACK);
    b.rod(0.43, 0.01, 'inside', 'z', 0, 0, 0.41);
    for (const s of [-1, 1] as const) {
      for (const [lo, hi] of [[2, 1], [1, 0]]) b.strut(b.at(lo, s, STRUT, 0.4, true), b.at(hi, s, STRUT, 0.4, false), 0.019, 'spruce', 4);
      b.strut(V(s * 0.4, -0.35, 1.38), b.at(0, s, 0.5, 0.4, false), 0.019, 'spruce', 4);
      b.wire(b.at(2, s, 0.4, 0.4, false), b.at(0, s, STRUT, 0.4, false));
      b.wire(b.at(0, s, 0.5, 0.4, false), b.at(2, s, STRUT, 0.4, true));
      b.wire(b.at(0, s, 3.2, 0.8, false), b.at(2, s, 3.2, 0.8, true));
      b.wire(V(s * 0.8, 0.14, 4.2), V(0, 0.6, 4.6));
    }
    b.box(1.35, 0.05, 0.14, 'spruce', 0, -1.2, 0.92);
    b.strut(V(0, -0.14, 4.3), V(0, -0.46, 4.72), 0.02, 'ash', 1.4);
  },
};
