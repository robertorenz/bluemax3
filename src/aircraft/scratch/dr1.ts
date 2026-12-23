import * as THREE from 'three';
import { belly, streaks, type Airframe } from './assemble';
import { V, ribsAt, sections, tipCurve } from './kit';

/**
 * Fokker Dr.I (1917): 7.19 m span, 5.77 m long. Three thick cantilever wings
 * of 1 m chord joined by one broad strut a side, ailerons on the top wing
 * only, an aerofoil fairing over the axle, and a comma rudder with no fin.
 * Painted in Fokker's streaked olive with the red trim of Jasta 11.
 */
const POST = 4.95, CHORD = 1.0, STRUT = 2.4;
const RED = 0xa3281c;
const OLIVE = ['#4d5231', '#5b5f3a', '#444a2e'];

const body = sections([
  { z: 0.42, w: 0.455, top: 0.455, mid: 0, bot: -0.455, kt: 2, kb: 2.1 },
  { z: 0.75, w: 0.43, top: 0.48, mid: 0.03, bot: -0.47, kt: 2.3, kb: 3.5 },
  { z: 1.2, w: 0.4, top: 0.5, mid: 0.08, bot: -0.47, kt: 2.6, kb: 8 },
  { z: 2.05, w: 0.385, top: 0.5, mid: 0.1, bot: -0.46, kt: 2.6, kb: 11 },
  { z: 3.0, w: 0.29, top: 0.43, mid: 0.1, bot: -0.37, kt: 2.6, kb: 11 },
  { z: 4.1, w: 0.15, top: 0.3, mid: 0.09, bot: -0.2, kt: 3.4, kb: 11 },
  { z: POST, w: 0.025, top: 0.22, mid: 0.08, bot: -0.06, kt: 5, kb: 9 },
]);

const edges = (last: number, tip: number) => ({
  lead: (x: number) => CHORD * 0.42 * tipCurve(x, last, tip),
  trail: (x: number) => CHORD - CHORD * 0.3 * tipCurve(x, last + 0.1, tip),
});
const common = { chord: CHORD, thick: 0.115, camber: 0.03, spars: [0.3] };
const mid = edges(2.8, 3.11);

/** Cowl face: open below the crankshaft, with the two cooling "eyes" above it. */
function cowlFace(): THREE.Shape {
  const a0 = (-40 * Math.PI) / 180, a1 = (220 * Math.PI) / 180;
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.455, a0, a1, false);
  s.absarc(0, 0, 0.17, a1, a0, true);
  for (const x of [-0.215, 0.215]) {
    const eye = new THREE.Path();
    eye.absarc(x, 0.2, 0.09, 0, Math.PI * 2, true);
    s.holes.push(eye);
  }
  return s;
}

export const DR1: Airframe = {
  key: 'dr1', insignia: 'cross', scale: 1.16, offset: V(0, 1.24, -2.3), body, post: POST, metal: [0.42, 0.95],
  wings: [
    { ...common, y: 1.14, le: 0.52, tip: 3.595, ribs: ribsAt(0, 3.3, 0.3), ...edges(3.3, 3.595), aileron: { x0: 2.1, x1: 3.3, chord: 0.3 }, top: { x: 2.72, f: 0.5, r: 0.4 }, sheet: 2048 },
    { ...common, y: 0.33, le: 0.78, tip: 3.11, ribs: ribsAt(0.3, 2.8, 0.3), lead: mid.lead,
      trail: (x) => mid.trail(x) - 0.2 * Math.max(0, 1 - Math.max(0, x - 0.4) / 0.25), cuts: [0.42, 0.65], sheet: 1024 },
    { ...common, y: -0.5, le: 1.04, tip: 2.86, ribs: ribsAt(0, 2.56, 0.3), ...edges(2.56, 2.86), under: { x: 2.05, f: 0.5, r: 0.4 }, sheet: 1024 },
  ],
  cockpit: { z: 2.08, half: 0.33, width: 0.27 },
  tail: {
    hingeZ: 4.7, y: 0.2, rudderY: 0.1,
    stab: [[0.03, 3.8, 1], [0.16, 3.84], [0.62, 4.25], [1.1, 4.688, 1], [0.03, 4.688, 1]],
    elev: [[0.06, 4.712, 1], [1.1, 4.712, 1], [1.17, 4.53], [1.33, 4.54], [1.42, 4.76], [1.33, 5.0], [0.8, 5.08], [0.3, 5.07], [0.12, 4.92, 1]],
    rudder: [
      [POST + 0.01, -0.1, 1], [POST + 0.28, -0.07], [POST + 0.48, 0.14], [POST + 0.53, 0.44], [POST + 0.42, 0.72], [POST + 0.14, 0.88],
      [POST - 0.14, 0.82], [POST - 0.27, 0.6], [POST - 0.2, 0.41], [POST - 0.07, 0.32], [POST + 0.01, 0.28, 1],
    ],
  },
  gear: { y: -1.25, z: 0.88, track: 0.82, r: 0.33, legs: [V(0.36, -0.43, 0.72), V(0.37, -0.46, 1.4)], leg: RED, cover: RED },
  guns: { x: 0.135, y: 0.58, z: 0.62 },
  prop: { radius: 1.3, z: 0.22, rotary: 0.42 },
  side: { z: 3.35, y: 0.03, r: 0.23 },
  rudderMark: { z: POST + 0.13, y: 0.4, r: 0.25 },
  paint: {
    seed: 1425,
    tape: ['#7d7a50', '#a9c6c3'],
    top: (r) => { r.base({ c: '#8f8758', r: 0.66 }); streaks(r, OLIVE, 75, 0.1); },
    under: (r) => r.base({ c: '#8fb3b0', r: 0.7 }),
    flank: (r) => {
      r.base({ c: '#8f8758', r: 0.66 });
      streaks(r, OLIVE, 75, -0.12);
      belly(r, body, '#8fb3b0');
      for (const z of [1.65, 2.5, 3.1, 3.7, 4.25]) r.rect(z - 0.011, -0.9, z + 0.011, 0.9, { c: '#b9ad7c', a: 0.25, h: 0.58 });
      // Ply fillet that fairs the flank in behind the lower wing.
      r.seam((c) => { c.moveTo(0.95, 0.2); c.lineTo(2.9, 0); c.lineTo(0.95, -0.45); });
      r.text('Fok. DR.I 425/17', 4.15, -0.01, 0.075, '#e4dfd0');
    },
    metal: (r) => {
      r.base({ c: '#565b38', r: 0.5, m: 0.1 });
      r.rect(-0.1, -1.1, 0.56, 1.1, { c: '#a3281c', r: 0.45, m: 0 });
      for (const u of [0.58, 0.92]) r.screws(u, -1, u, 1, 0.07);
      r.seam((c) => { c.moveTo(0.56, 0.3); c.lineTo(1.1, 0.3); c.moveTo(0.56, -0.35); c.lineTo(1.1, -0.35); });
    },
    vert: (r) => r.base({ c: '#e6e0d0', r: 0.7 }),
    horiz: (r) => { r.base({ c: '#8f8758', r: 0.66 }); streaks(r, OLIVE, 75, 0.1); },
  },
  low: {
    hull: [[0.42, 0x6d7345], [0.95, 0x737849], [1.9, 0x6a7043], [2.95, 0x737849], [3.78, 0x6a7043]],
    wing: [0x7c8150, 0x737849], under: 0x97bab7, tailplane: 0x7c8150, fin: 0x737849, rudder: [0xe6e0d0],
  },
  fit: (b) => {
    b.turned([[0.455, 0], [0.478, 0.03], [0.485, 0.12], [0.485, 0.3], [0.478, 0.46], [0.44, 0.54]], RED, 0.87);
    b.face(cowlFace(), 0.002, RED);
    b.rod(0.43, 0.01, 'inside', 'z', 0, 0, 0.43);
    for (const s of [-1, 1] as const) {
      // One broad plank ties the three wings together.
      b.strut(b.at(2, s, STRUT, 0.3, true), b.at(1, s, STRUT, 0.3, false), 0.02, RED, 5);
      b.strut(b.at(1, s, STRUT, 0.3, true), b.at(0, s, STRUT, 0.3, false), 0.02, RED, 5);
      const top = b.at(0, s, 0.6, 0.3, false);
      b.strut(V(s * 0.35, 0.3, 0.7), top, 0.017, RED, 1.7);
      b.strut(V(s * 0.35, 0.32, 1.42), top, 0.017, RED, 1.7);
      b.wire(V(s * 0.35, 0.36, 0.72), b.at(0, s < 0 ? 1 : -1, 0.6, 0.3, false));
      // Tailplane struts and the ash skids under the lower wingtips.
      b.strut(V(s * 0.75, 0.18, 4.55), V(s * 0.05, -0.1, 4.62), 0.011, 'steel', 1.6);
      b.strut(b.at(2, s, STRUT, 0.35, false), b.at(2, s, STRUT, 0.85, false).add(V(0, -0.12, 0)), 0.012, 'ash');
    }
    b.strut(V(-0.72, -1.25, 0.93), V(0.72, -1.25, 0.93), 0.034, 0x737849, 8.5); // the "fourth wing" on the axle
    b.strut(V(0, -0.12, 4.3), V(0, -0.46, 4.78), 0.02, 'ash', 1.4);
  },
};
