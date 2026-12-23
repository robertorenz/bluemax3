import * as THREE from 'three';
import type { Region } from './paint';
import { rnd } from './paint';
import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Fokker D.VII (1918): 8.9 m span, 6.95 m long. Deep cantilever wings with no
 * bracing wires at all, N struts, a car-type nose radiator, and wings covered
 * in printed lozenge fabric. Red nose and blue fuselage of Jagdgeschwader II.
 */
const POST = 6.0;
const BLUE = '#2f4a68', RED = 0xa3301f;
const body = sections([
  { z: 0, w: 0.37, top: 0.42, mid: 0, bot: -0.42, kt: 3.6, kb: 4 },
  { z: 0.8, w: 0.415, top: 0.45, mid: 0, bot: -0.5, kt: 3.4, kb: 7 },
  { z: 2.0, w: 0.415, top: 0.5, mid: 0.06, bot: -0.5, kt: 3, kb: 11 },
  { z: 2.9, w: 0.38, top: 0.52, mid: 0.1, bot: -0.46, kt: 2.7, kb: 11 },
  { z: 4.0, w: 0.27, top: 0.43, mid: 0.12, bot: -0.34, kt: 2.8, kb: 11 },
  { z: 5.1, w: 0.14, top: 0.33, mid: 0.12, bot: -0.18, kt: 3.4, kb: 11 },
  { z: POST, w: 0.028, top: 0.26, mid: 0.1, bot: -0.06, kt: 5, kb: 9 },
]);

/** Squared-off oval of half-width `w` and half-height `h`; higher `k` is squarer. */
function rounded(w: number, h: number, k: number, y = 0): THREE.Shape {
  const pow = (t: number) => Math.sign(t) * Math.abs(t) ** (2 / k);
  return new THREE.Shape(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    return new THREE.Vector2(w * pow(Math.cos(a)), y + h * pow(Math.sin(a)));
  }));
}

/** Printed camouflage fabric: stretched hexagons in a repeating run of colours. */
function lozenge(r: Region, colors: string[]): void {
  const w = 0.19, h = 0.26;
  let row = 0;
  for (let v = r.m.v0; v < r.m.v1 + h; v += h * 0.75, row++) {
    for (let u = r.m.u0 - w; u < r.m.u1 + w; u += w) {
      const x = u + (row % 2) * w * 0.5, k = Math.floor(rnd() * colors.length);
      r.fill((c) => {
        for (const [dx, dy] of [[0, 0.5], [0.5, 0.25], [0.5, -0.25], [0, -0.5], [-0.5, -0.25], [-0.5, 0.25]]) c.lineTo(x + dx * w * 1.03, v + dy * h * 1.03);
      }, { c: colors[k], r: 0.7 });
    }
  }
}
const DARK = ['#3d4a3a', '#6b5f35', '#2f4657', '#5c6b4a', '#7a4a38'];
const PALE = ['#a9a878', '#7f9ba6', '#c2a878', '#93a58a', '#b98f78'];

export const D7: Airframe = {
  key: 'd7', insignia: 'balken', scale: 1.08, offset: V(0, 1.15, -2.5), body, post: POST, metal: [0, 1.55],
  wings: [
    { ...straight(1.6, 4.15, 4.45, 0.3, 0.25), y: 1.0, le: 0.5, thick: 0.12, camber: 0.03, spars: [0.2, 0.62], ribs: ribsAt(0, 4.15, 0.32), aileron: { x0: 2.7, x1: 4.15, chord: 0.38 }, top: { x: 3.3, f: 0.48, r: 0.56 }, sheet: 2048 },
    { ...straight(1.2, 3.2, 3.48, 0.3, 0.25), y: -0.52, le: 0.88, thick: 0.12, camber: 0.03, spars: [0.2, 0.62], ribs: ribsAt(0, 3.2, 0.32), under: { x: 2.6, f: 0.5, r: 0.44 }, sheet: 2048 },
  ],
  cockpit: { z: 2.55, half: 0.36, width: 0.27 },
  tail: {
    hingeZ: 5.5, y: 0.22, rudderY: 0.12,
    stab: [[0.03, 4.55, 1], [0.2, 4.58], [0.8, 5.05], [1.28, 5.488, 1], [0.03, 5.488, 1]],
    elev: [[0.05, 5.512, 1], [1.28, 5.512, 1], [1.36, 5.32], [1.55, 5.36], [1.62, 5.6], [1.5, 5.86], [0.9, 5.95], [0.3, 5.93], [0.12, 5.78, 1]],
    fin: [[5.1, 0.3, 1], [5.55, 0.56], [POST - 0.28, 0.66, 1], [POST - 0.012, 0.58, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.01, -0.1, 1], [POST + 0.3, -0.06], [POST + 0.5, 0.18], [POST + 0.52, 0.55], [POST + 0.38, 0.86], [POST + 0.08, 0.96], [POST - 0.18, 0.86], [POST - 0.22, 0.7], [POST + 0.01, 0.6, 1]],
  },
  gear: { y: -1.28, z: 0.95, track: 0.87, r: 0.37, legs: [V(0.36, -0.47, 0.6), V(0.38, -0.49, 1.7)], leg: 0x8a9088, cover: 0x2f4a68 },
  guns: { x: 0.15, y: 0.62, z: 1.15 },
  prop: { radius: 1.38, z: -0.18 },
  side: { z: 4.05, y: 0.04, r: 0.26 },
  rudderMark: { z: POST + 0.13, y: 0.42, r: 0.29 },
  paint: {
    seed: 1918, tape: ['#7d8c94', '#c3bfa0'],
    top: (r) => lozenge(r, DARK), under: (r) => lozenge(r, PALE),
    flank: (r) => {
      r.base({ c: BLUE, r: 0.6 });
      for (const z of [1.9, 3.15, 3.7, 4.5, 5.0, 5.5]) r.rect(z - 0.011, -0.9, z + 0.011, 0.9, { c: '#6c86a0', a: 0.35, h: 0.58 });
      // Swallow-tail pennant ahead of the cross.
      r.fill((c) => { c.moveTo(3.0, 0.16); c.lineTo(3.6, 0.02); c.lineTo(3.0, -0.14); c.lineTo(3.12, 0.01); }, { c: '#e9e4d6' });
    },
    metal: (r) => {
      r.base({ c: '#a3301f', r: 0.42, m: 0.05 });
      for (const u of [0.06, 0.8, 1.5]) { r.seam((c) => { c.moveTo(u, -1.1); c.lineTo(u, 1.1); }); r.screws(u + 0.03, -1, u + 0.03, 1); }
      for (let i = 0; i < 7; i++) r.rect(0.2 + i * 0.075, -0.25, 0.235 + i * 0.075, -0.02, { c: '#26282a', h: 0.3 });
    },
    vert: (r) => r.base({ c: '#e6e0d0', r: 0.7 }), horiz: (r) => lozenge(r, DARK),
  },
  low: {
    hull: [[0, 0xa3301f], [0.8, 0xb0382a], [1.55, 0x355374], [2.4, 0x2f4a68], [3.1, 0x355374], [3.6, 0x2f4a68], [4.5, 0x355374]],
    wing: [0x556148, 0x4a5f6e, 0x786a42, 0x5f6f50, 0x7a5140], under: 0xaeb39a, tailplane: 0x5f6f50, fin: 0xe6e0d0, rudder: [0xe6e0d0],
  },
  fit: (b) => {
    // Flat radiator with a header tank, the crankshaft running through it.
    b.face(rounded(0.372, 0.422, 3.8), -0.004, 'brass');
    b.face(rounded(0.31, 0.3, 5, -0.05), -0.012, 0x37362f);
    b.box(0.04, 0.6, 0.02, 'brass', 0, -0.05, -0.02);
    b.rod(0.09, 0.2, 'steel', 'z', 0, 0, -0.09);
    b.box(0.2, 0.12, 1.2, 'inside', 0, 0.41, 0.85);
    for (let i = 0; i < 6; i++) b.rod(0.062, 0.2, 'cylinder', 'y', 0, 0.52, 0.4 + i * 0.19);
    b.rod(0.028, 1.12, 'steel', 'z', 0, 0.65, 0.87);
    b.rod(0.042, 1.1, 'copper', 'z', 0.17, 0.54, 0.9);
    b.strut(V(0.17, 0.54, 1.42), V(0.5, 0.42, 1.85), 0.042, 'copper');
    for (const s of [-1, 1] as const) {
      const lo = [0.2, 0.62].map((f) => b.at(1, s, 2.55, f, true)), hi = [0.2, 0.62].map((f) => b.at(0, s, 2.65, f, false));
      b.strut(lo[0], hi[0], 0.02, 0x8a9088, 2); b.strut(lo[1], hi[1], 0.02, 0x8a9088, 2); b.strut(lo[1], hi[0], 0.018, 0x8a9088, 2);
      const cab = b.at(0, s, 0.6, 0.2, false);
      for (const p of [V(s * 0.38, 0.2, 0.5), V(s * 0.38, 0.2, 1.35), V(s * 0.4, -0.35, 0.75)]) b.strut(p, cab, 0.017, 0x8a9088, 1.6);
      b.strut(V(s * 0.38, 0.3, 1.5), b.at(0, s, 0.6, 0.62, false), 0.017, 0x8a9088, 1.6);
      b.strut(V(s * 0.8, 0.2, 5.35), V(s * 0.06, -0.08, 5.42), 0.012, 'steel', 1.6);
    }
    b.strut(V(-0.76, -1.28, 1), V(0.76, -1.28, 1), 0.032, RED, 8);
    b.strut(V(0, -0.14, 5.2), V(0, -0.5, 5.7), 0.022, 'ash', 1.4);
  },
};
