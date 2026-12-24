import * as THREE from 'three';
import { Kit, pooled } from './kit';
import { withBarrel, type AAGunModel } from './buildings';

/** Guns, vehicles, trains and ships. All face -z. */

const R = Math.random;
const pick = <T>(a: readonly T[]): T => a[Math.floor(R() * a.length)];
const TYRE = 0x26272a, STEEL = 0x3a3f43;

function wheel(k: Kit, x: number, y: number, z: number, r: number, w: number, hub: number): void {
  k.cyl('plain', r, r, w, TYRE, x, y, z, 'x', 16).cyl('plain', r * 0.55, r * 0.55, w + 0.06, hub, x, y, z, 'x', 12);
}

/** Dug-in anti-aircraft gun in a sandbag ring. */
export const makeAAGun = (): AAGunModel => withBarrel(pooled('aagun', 2, () => {
  const k = new Kit(), olive = 0x6a7150, barrel = new Kit();
  k.cyl('plain', 2.9, 2.9, 0.12, 0x9a8a62, 0, 0.06, 0, 'y', 20);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) {
    const a = ((i + (row % 2) / 2) / 16) * Math.PI * 2;
    if (Math.abs(a - Math.PI) > 0.35) k.ball('plain', 0.56, 0.2, 0.3, pick([0xb5a47a, 0xa8976d, 0xc0b087]), Math.sin(a) * 2.75, 0.22 + row * 0.34, Math.cos(a) * 2.75, 7);
  }
  k.cyl('plain', 1.1, 0.7, 0.9, olive, 0, 0.55, 0, 'y', 16).cyl('plain', 0.45, 0.45, 0.9, STEEL, 0, 1.4, 0, 'y', 12);
  for (const s of [-1, 1]) k.box('plain', 0.16, 1.3, 1, olive, s * 0.55, 1.5, 0).box('plain', 0.9, 1.4, 0.1, olive, s * 0.95, 1.5, -0.75, s * -0.25);
  k.box('plain', 0.5, 0.12, 0.5, 0x4a3c30, -0.9, 1.3, 0.9).box('plain', 0.9, 0.5, 0.6, 0x55603c, 1.5, 0.1, 1.2, 0.4);
  barrel.box('plain', 0.5, 0.5, 1.5, STEEL, 0, -0.25, 0.1).cyl('plain', 0.17, 0.12, 3.6, STEEL, 0, 0.05, -2.2, 'z', 12).cyl('plain', 0.12, 0.12, 2, 0x53595d, 0, -0.2, -1.3, 'z', 8).cyl('plain', 0.2, 0.2, 0.4, 0x2b2f28, 0, 0.05, -4, 'z', 12);
  const g = k.build(), b = barrel.build();
  b.name = 'barrel';
  b.position.set(0, 2.3, 0);
  b.rotation.x = 0.5; // resting elevation
  g.add(b);
  return g;
}));

/** Olive tank; the turret aims independently of the driving hull. */
export const makeTank = (): AAGunModel => withBarrel(pooled('tank', 1, () => {
  const k = new Kit(), t = new Kit(), olive = 0x6b7748, dark = 0x59643c;
  for (const s of [-1, 1]) {
    const x = s * 1.65;
    k.slab('plain', [[-2.7, 0.55], [-2.2, 0.05], [2.1, 0.05], [2.7, 0.6], [2.4, 1.05], [-2.4, 1.05]], 0.75, 0x2c2e2c, x, 0, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) k.cyl('plain', 0.36, 0.36, 0.82, dark, x, 0.42, -1.9 + i * 0.76, 'x', 12).cyl('plain', 0.14, 0.14, 0.9, STEEL, x, 0.42, -1.9 + i * 0.76, 'x', 8);
    k.box('plain', 0.95, 0.1, 5, olive, x, 1.05, 0).box('planks', 0.3, 0.3, 1.5, 0x77603f, x + s * 0.2, 1.15, 0.9);
  }
  k.slab('plain', [[-2.6, 0.5], [2.4, 0.4], [2.6, 1.1], [2.2, 1.55], [-1.3, 1.6], [-2.6, 1.0]], 2.5, olive, 0, 0, 0, -Math.PI / 2);
  k.box('plain', 1.7, 0.12, 1.2, dark, 0, 1.56, 1.6);
  for (const s of [-1, 1]) k.cyl('plain', 0.14, 0.14, 0.9, STEEL, s * 0.9, 1.35, 2.7, 'z', 8).cyl('plain', 0.13, 0.13, 0.1, 0xe8e2cc, s * 1, 1.25, -2.4, 'z', 10);
  t.cyl('plain', 1.15, 0.92, 0.85, olive, 0, 0.05, 0.1, 'y', 14).box('plain', 1.5, 0.6, 0.8, olive, 0, -0.2, 1).box('plain', 0.85, 0.55, 0.5, dark, 0, -0.2, -0.95);
  t.cyl('plain', 0.15, 0.11, 2.9, STEEL, 0, 0.08, -2.5, 'z', 12).cyl('plain', 0.18, 0.18, 0.35, STEEL, 0, 0.08, -3.9, 'z', 12).cyl('plain', 0.36, 0.33, 0.28, dark, 0.35, 0.6, 0.3, 'y', 12);
  t.cyl('plain', 0.02, 0.02, 2, STEEL, -0.6, 1.4, 0.8, 'y', 5);
  const g = k.build(), b = t.build();
  b.name = 'barrel';
  b.position.set(0, 1.95, 0.2);
  g.add(b);
  return g;
}));

/** Canvas-topped lorry for road traffic. */
export const makeCar = (): THREE.Group => pooled('truck', 4, () => {
  const paint = [0x6b7748, 0x7d5a45, 0x5f7280, 0x9a8a58][Math.floor(R() * 4)], k = new Kit(), top = new Kit();
  k.box('plain', 1.5, 0.22, 5, 0x35383a, 0, 0.5, 0.1);
  k.box('plain', 1.15, 0.7, 1.35, paint, 0, 0.65, -1.95).box('plain', 1.0, 0.6, 0.08, STEEL, 0, 0.68, -2.65);
  k.box('plain', 1.65, 0.75, 1.1, paint, 0, 0.65, -0.8).box('glass', 1.5, 0.55, 0.95, 0xffffff, 0, 1.4, -0.8).box('plain', 1.7, 0.1, 1.2, paint, 0, 1.95, -0.8);
  for (const s of [-1, 1]) {
    wheel(k, s * 0.8, 0.42, -1.85, 0.42, 0.26, 0xb9b1a0);
    for (const z of [1.1, 2]) wheel(k, s * 0.8, 0.42, z, 0.42, 0.3, 0xb9b1a0);
    k.box('plain', 0.36, 0.08, 1.2, paint, s * 0.8, 0.88, -1.85).ball('lit', 0.14, 0.14, 0.1, 0xffffff, s * 0.62, 1.05, -2.68, 8);
  }
  k.box('planks', 1.9, 0.6, 2.9, 0x86694a, 0, 0.72, 1.3);
  const arch: [number, number][] = Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * Math.PI) * 0.95, Math.sin((i / 8) * Math.PI) * 0.75]);
  top.box('plain', 1.9, 0.5, 2.8, 0xb0a67e, 0, 1.3, 1.3).slab('plain', arch, 2.8, 0xb0a67e, 0, 1.8, 1.3);
  const g = k.build();
  g.add(top.build(0, 1.3, 1.3));
  return g;
});

/** Steam locomotive with side rods, domes and tender. */
export const makeLocomotive = (): THREE.Group => pooled('loco', 1, () => {
  const k = new Kit(), cab = new Kit(), green = 0x2f4a3c, black = 0x24272a, red = 0xa33a2c, brass = 0xc9a24a;
  k.box('plain', 2.1, 0.3, 7.4, black, 0, 0.95, 0).box('plain', 2.3, 0.45, 0.25, red, 0, 0.8, -3.75);
  k.cyl('plain', 0.92, 0.92, 4.5, green, 0, 2.05, -1, 'z', 22).cyl('plain', 0.95, 0.95, 0.75, black, 0, 2.05, -3.4, 'z', 22).ball('plain', 0.8, 0.8, 0.25, black, 0, 2.05, -3.75, 16);
  for (const z of [-2.4, -1.1, 0.2]) k.cyl('plain', 0.95, 0.95, 0.09, brass, 0, 2.05, z, 'z', 22);
  k.cyl('plain', 0.24, 0.34, 0.95, black, 0, 3.3, -3.3, 'y', 14).cyl('plain', 0.42, 0.42, 0.14, brass, 0, 3.8, -3.3, 'y', 14);
  k.ball('plain', 0.36, 0.42, 0.36, brass, 0, 2.95, -1.7, 12).ball('plain', 0.32, 0.34, 0.32, green, 0, 2.95, -0.4, 12).ball('lit', 0.2, 0.2, 0.14, 0xffffff, 0, 2.95, -3.75, 10);
  for (const s of [-1, 1]) {
    for (const z of [-1.7, -0.3, 1.1]) k.cyl('plain', 0.66, 0.66, 0.16, red, s * 0.95, 0.66, z, 'x', 20).cyl('plain', 0.2, 0.2, 0.24, STEEL, s * 0.95, 0.66, z, 'x', 10);
    k.cyl('plain', 0.36, 0.36, 0.16, red, s * 0.95, 0.36, -3, 'x', 14).box('plain', 0.08, 0.14, 3.2, 0xb9c0c6, s * 1.1, 0.5, -0.3);
    k.cyl('plain', 0.32, 0.32, 0.9, black, s * 1.02, 0.85, -3, 'z', 12);
  }
  cab.box('plain', 2.2, 1.1, 1.7, green, 0, 1.2, 2.2).box('lit', 2.1, 0.7, 1.5, 0xffffff, 0, 2.3, 2.2).box('plain', 2.5, 0.14, 2.2, black, 0, 3.05, 2.2);
  for (const x of [-1.03, 1.03]) for (const z of [1.42, 2.98]) cab.box('plain', 0.14, 0.75, 0.14, green, x, 2.3, z);
  const g = k.build();
  g.add(cab.build(0, 1.2, 2.2));
  return g;
});

/** Goods wagon: covered van, open coal wagon or tank car. */
export const makeTrainCar = (): THREE.Group => pooled('wagon', 6, () => {
  const k = new Kit(), top = new Kit(), kind = Math.floor(R() * 3);
  k.box('plain', 2, 0.25, 6.6, 0x2d3033, 0, 0.8, 0);
  for (const s of [-1, 1]) for (const z of [-2.5, -1.7, 1.7, 2.5]) k.cyl('plain', 0.4, 0.4, 0.16, 0x4a4d50, s * 0.95, 0.4, z, 'x', 14);
  if (kind === 0) {
    const c = pick([0x8a4a38, 0x6f7a4a, 0x7b6a52]);
    k.box('planks', 2.2, 1.9, 6.3, c, 0, 1.05, 0);
    for (const s of [-1, 1]) k.box('planks', 0.1, 1.7, 1.7, 0x5b4a3c, s * 1.12, 1.1, 0);
    top.slab('plain', Array.from({ length: 9 }, (_, i): [number, number] => [Math.cos((i / 8) * Math.PI) * 1.2, Math.sin((i / 8) * Math.PI) * 0.4]), 6.5, 0x54595c, 0, 2.95, 0);
  } else if (kind === 1) {
    k.box('planks', 2.2, 1.2, 6.3, 0x5f7280, 0, 1.05, 0);
    top.ball('plain', 0.95, 0.5, 2.9, 0x232426, 0, 2.2, 0, 14);
  } else {
    k.cyl('metal', 0.95, 0.95, 5.6, 0x9aa3a8, 0, 2.05, 0, 'z', 20);
    for (const s of [-1, 1]) k.ball('plain', 0.95, 0.95, 0.3, 0x8b9498, 0, 2.05, s * 2.8, 14);
    k.cyl('plain', 0.97, 0.97, 0.5, 0xb8402f, 0, 2.05, 0, 'z', 20);
    top.cyl('plain', 0.35, 0.35, 0.4, 0x6f767a, 0, 3.1, 0, 'y', 12);
  }
  const g = k.build();
  g.add(top.build(0, 2, 0));
  return g;
});

/** Hull seen from above: pointed bow at -z. Outline points are half-beam, z. */
function hull(k: Kit, half: [number, number][], h: number, color: number, y: number, surf: 'plain' | 'planks' = 'plain'): void {
  const pts: [number, number][] = [...half, ...half.slice().reverse().map(([x, z]): [number, number] => [-x, z])];
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: h, bevelEnabled: false });
  k.add(surf, g, color, 0, y, 0, -Math.PI / 2);
}

/** River barge; the funnel is the last child so it tilts when damaged. */
export const makeShip = (): THREE.Group => pooled('barge', 3, () => {
  const k = new Kit(), f = new Kit(), trim = pick([0x9c3f30, 0x3f6b7d, 0x4d6b45]);
  const line: [number, number][] = [[0.15, -5.4], [1.1, -4.3], [1.6, -3], [1.65, 3.6], [1.2, 4.8]];
  hull(k, line, 1.1, 0x33383c, 0.1);
  hull(k, line.map(([x, z]): [number, number] => [x + 0.07, z * 1.01]), 0.2, trim, 1.15);
  hull(k, line.map(([x, z]): [number, number] => [x * 0.9, z * 0.96]), 0.1, 0x9a7f5c, 1.27, 'planks');
  for (const z of [-2.4, -0.2]) k.box('planks', 2.3, 0.45, 1.9, 0x7a6a52, 0, 1.35, z).box('plain', 2.4, 0.08, 2, 0xb0a67e, 0, 1.8, z);
  k.box('plain', 2.1, 1.3, 1.9, 0xefe9da, 0, 1.35, 2.7).box('lit', 2.14, 0.45, 1.5, 0xffffff, 0, 1.95, 2.7).box('plain', 2.4, 0.12, 2.3, trim, 0, 2.65, 2.7);
  k.cyl('plain', 0.05, 0.04, 2.4, 0x8a7355, 0, 2.5, -3.8, 'y', 6);
  f.cyl('plain', 0.34, 0.3, 1.5, 0x2c3033, 0, 3.45, 3.1, 'y', 14).cyl('plain', 0.36, 0.36, 0.3, trim, 0, 3.8, 3.1, 'y', 14);
  const g = k.build();
  g.add(f.build(0, 2.7, 3.1));
  return g;
});

/** Grey destroyer: flared bow, bridge, raked funnels, turrets and mast. */
export const makeWarship = (): THREE.Group => pooled('warship', 1, () => {
  const k = new Kit(), m = new Kit(), grey = 0x8b959e, dark = 0x6a747d, deck = 0x77705f;
  const line: [number, number][] = [[0.08, -10.5], [0.9, -8], [1.7, -5], [2.05, -1], [2, 5], [1.5, 8.6]];
  hull(k, line.map(([x, z]): [number, number] => [x * 0.9, z * 0.97]), 0.5, 0x7a2f28, -0.1);
  hull(k, line, 1.6, grey, 0.35);
  hull(k, line.map(([x, z]): [number, number] => [x * 0.93, z * 0.97]), 0.08, deck, 1.95, 'planks');
  hull(k, [[0.08, -10.6], [0.95, -8], [1.72, -5], [1.8, -3.6]], 0.55, grey, 1.95);
  k.box('plain', 2.5, 1.2, 3.4, grey, 0, 2, -2.2).box('plain', 2.1, 1, 2, 0x98a2aa, 0, 3.2, -2.3).box('lit', 2.14, 0.35, 1.7, 0xffffff, 0, 3.6, -2.3).box('plain', 2.5, 0.12, 2.3, dark, 0, 4.2, -2.2);
  k.box('plain', 2.2, 0.8, 5.4, grey, 0, 2, 2);
  for (const z of [0.4, 2.8]) k.add('plain', new THREE.CylinderGeometry(0.42, 0.52, 2, 16), dark, 0, 3.7, z, 0.14).add('plain', new THREE.CylinderGeometry(0.45, 0.45, 0.3, 16), 0x2f353a, 0, 4.6, z + 0.12, 0.14);
  for (const [z, y, d] of [[-6.4, 2.5, 1], [-4.6, 3.1, 1], [6.3, 2, -1]]) {
    k.cyl('plain', 0.75, 0.65, 0.7, dark, 0, y + 0.35, z, 'y', 12);
    for (const s of [-1, 1]) k.cyl('plain', 0.09, 0.07, 2, 0x4a5258, s * 0.24, y + 0.45, z - d * 1.5, 'z', 8);
  }
  for (const s of [-1, 1]) k.ball('plain', 0.3, 0.28, 0.95, 0xe6dfcc, s * 1.45, 2.4, 1.6, 10);
  m.cyl('plain', 0.1, 0.06, 4.4, 0x98a2aa, 0, 6.2, -1.4, 'y', 8).box('plain', 2, 0.07, 0.07, 0x98a2aa, 0, 7.3, -1.4).box('plain', 0.8, 0.5, 0.05, 0xb23a2e, 0.45, 7.8, -1.4);
  const g = k.build();
  g.add(m.build(0, 4.2, -1.4));
  return g;
});
