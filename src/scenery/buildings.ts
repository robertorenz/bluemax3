import * as THREE from 'three';
import { Kit, pooled, type Face } from './kit';

/** Structures. Each group's last child is the part that slumps when the building is damaged. */

const R = Math.random;
const pick = <T>(a: readonly T[]): T => a[Math.floor(R() * a.length)];
const ROOFS = [0xb5573a, 0xa34a30, 0xc06b45, 0x6d6a68, 0x8a5a44];
const WALLS = [0xf0e8d6, 0xe8d9b8, 0xe6cdb0, 0xf4f0e6, 0xd9c7a4];
const SHUTTERS = [0x3f6b52, 0x47647d, 0x7a3b30, 0x5b5146];

/** Walls and roof as one group, with the roof last. */
const join = (body: Kit, roof: Kit, y: number): THREE.Group => {
  const g = body.build();
  g.add(roof.build(0, y, 0));
  return g;
};

/** Evenly spaced windows along a wall. */
function row(k: Kit, face: Face, n: number, span: number, at: number, y: number, w: number, h: number, shutter?: number): void {
  const flat = face === 's' || face === 'n';
  for (let i = 0; i < n; i++) {
    const o = n === 1 ? 0 : (i / (n - 1) - 0.5) * span;
    const x = flat ? o : at, z = flat ? at : o;
    k.window(face, x, y, z, w, h);
    if (shutter !== undefined) for (const s of [-1, 1]) {
      const d = s * (w / 2 + 0.3);
      k.box('planks', flat ? 0.4 : 0.1, h, flat ? 0.1 : 0.4, shutter, x + (flat ? d : 0), y, z + (flat ? 0 : d));
    }
  }
}

function chimney(k: Kit, x: number, y: number, z: number, h: number): void {
  k.box('brick', 0.75, h, 0.75, 0xb0654a, x, y, z);
  k.box('plain', 0.95, 0.16, 0.95, 0x8d8579, x, y + h, z);
  k.cyl('plain', 0.17, 0.14, 0.4, 0xa85a3c, x, y + h + 0.3, z, 'y', 8);
}

/** Whitewashed or half-timbered village cottage. */
export const makeCottage = (): THREE.Group => pooled('cottage', 9, () => {
  const w = 5 + R() * 1.2, d = 6 + R() * 1.6, h = 2.7 + R() * 0.5, rise = 2.1 + R() * 0.5;
  const wall = pick(WALLS), shutter = pick(SHUTTERS), timber = R() < 0.35;
  const k = new Kit(), roof = new Kit();
  k.box('stone', w + 0.16, 0.45, d + 0.16, 0xa59c8b);
  k.box('plaster', w, h, d, wall).gableWall('plaster', w, d, rise, wall, 0, h, 0);
  if (timber) {
    for (const z of [-d / 2, d / 2]) {
      for (const x of [-w / 2 + 0.1, -w / 6, w / 6, w / 2 - 0.1]) k.box('plain', 0.18, h, 0.12, 0x4d3a2b, x, 0, z);
      k.box('plain', w, 0.18, 0.14, 0x4d3a2b, 0, h - 0.1, z);
    }
    for (const x of [-w / 2, w / 2]) for (let i = 0; i < 5; i++) k.box('plain', 0.12, h, 0.18, 0x4d3a2b, x, 0, (i / 4 - 0.5) * (d - 0.2));
  }
  k.door('s', -w * 0.22, d / 2, 0.95, 1.9, shutter);
  k.window('s', w * 0.24, 1, d / 2, 0.85, 1);
  k.window('s', 0, h + 0.35, d / 2, 0.75, 0.8);
  row(k, 'n', 2, w * 0.5, -d / 2, 1, 0.8, 1);
  row(k, 'e', 2, d * 0.5, w / 2, 1, 0.85, 1, shutter);
  row(k, 'w', 2, d * 0.5, -w / 2, 1, 0.85, 1, shutter);
  if (R() < 0.5) { // lean-to
    k.box('planks', 2.2, 2, d * 0.5, 0x8a6f52, w / 2 + 1, 0, -d * 0.15);
    roof.box('tiles', 2.7, 0.16, d * 0.5 + 0.5, 0x8a5a44, w / 2 + 1.1, 2.25, -d * 0.15, 0, -0.3);
  }
  roof.gable('tiles', w, d, rise, pick(ROOFS), 0, h, 0);
  chimney(roof, w * 0.2, h + rise * 0.55, -d * 0.25, 1.5);
  const g = join(k, roof, h);
  g.rotation.y = pick([0, 0, Math.PI / 2, -Math.PI / 2]);
  return g;
});

/** Two-storey brick town house or farmstead. */
export const makeBuilding = (): THREE.Group => pooled('building', 7, () => {
  const w = 7 + R() * 2.4, d = 7 + R() * 2, h = 5.2 + R() * 0.8;
  const brick = R() < 0.6, wall = brick ? pick([0xb8694c, 0xa65b42, 0xc58a63]) : pick(WALLS), surf = brick ? 'brick' : 'plaster';
  const k = new Kit(), roof = new Kit();
  k.box('stone', w + 0.2, 0.6, d + 0.2, 0x9d9688).box(surf, w, h, d, wall);
  k.box('plain', w + 0.14, 0.2, d + 0.14, 0xe0d8c6, 0, 2.75, 0).box('plain', w + 0.3, 0.25, d + 0.3, 0xe0d8c6, 0, h - 0.2, 0);
  for (const [y, hh] of [[1, 1.25], [3.45, 1.15]]) {
    row(k, 'n', 3, w * 0.62, -d / 2, y, 0.95, hh);
    row(k, 'e', 3, d * 0.62, w / 2, y, 0.95, hh);
    row(k, 'w', 3, d * 0.62, -w / 2, y, 0.95, hh);
  }
  row(k, 's', 2, w * 0.62, d / 2, 1, 0.95, 1.25);
  row(k, 's', 3, w * 0.62, d / 2, 3.45, 0.95, 1.15);
  k.door('s', 0, d / 2, 1.2, 2.2, pick(SHUTTERS)).box('plain', 1.9, 0.2, 1.2, 0xb9b1a1, 0, 0, d / 2 + 0.6);
  const color = pick(ROOFS);
  if (R() < 0.55) {
    roof.hip('tiles', w, d, 2.5, color, 0, h, 0);
    chimney(roof, w * 0.18, h + 1.1, 0, 2);
  } else {
    k.gableWall(surf, w, d, 2.7, wall, 0, h, 0);
    k.window('s', 0, h + 0.5, d / 2, 0.8, 0.9);
    roof.gable('tiles', w, d, 2.7, color, 0, h, 0);
    chimney(roof, -w * 0.22, h + 1.3, d * 0.22, 1.9);
    chimney(roof, w * 0.22, h + 1.3, -d * 0.22, 1.9);
  }
  return join(k, roof, h);
});

/** Village church: buttressed nave, arched windows and a spired bell tower. */
export const makeChurch = (): THREE.Group => pooled('church', 2, () => {
  const stone = pick([0xd9d1bd, 0xc9c2b2]), slate = 0x5f6a74, k = new Kit(), roof = new Kit();
  k.box('stone', 5.4, 4.2, 9.6, stone, 0, 0, 1).gableWall('stone', 5.4, 9.6, 2.9, stone, 0, 4.2, 1);
  k.box('stone', 3.2, 9.2, 3.2, stone, 0, 0, -4.9).box('stone', 3.5, 0.35, 3.5, 0xb7af9d, 0, 6.2, -4.9).box('stone', 3.6, 0.4, 3.6, 0xb7af9d, 0, 9.1, -4.9);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    k.box('stone', 0.7, 3.2, 0.5, 0xbfb7a5, s * 2.9, 0, -2.6 + i * 2.7);
    if (i < 3) {
      k.box('lit', 0.08, 1.7, 0.75, 0xffffff, s * 2.72, 1.3, -1.25 + i * 2.7);
      k.cyl('lit', 0.375, 0.375, 0.08, 0xffffff, s * 2.72, 3, -1.25 + i * 2.7, 'x', 12);
    }
  }
  for (const [x, z, r] of [[1.62, -4.9, 0], [-1.62, -4.9, 0], [0, -6.52, 1], [0, -3.28, 1]]) {
    k.box('plain', r ? 0.9 : 0.1, 1.5, r ? 0.1 : 0.9, 0x2b2824, x, 7, z);
    k.cyl('plain', 0.5, 0.5, 0.12, 0xf2eee2, x, 5.4, z, r ? 'z' : 'x', 16);
  }
  k.door('s', 0, 5.8, 1.5, 2.5, 0x5a3f2c);
  k.cyl('lit', 0.75, 0.75, 0.12, 0xffffff, 0, 4.4, 5.82, 'z', 18);
  roof.gable('tiles', 5.4, 9.6, 2.9, slate, 0, 4.2, 1);
  roof.add('tiles', new THREE.ConeGeometry(2.5, 5.2, 4, 1), slate, 0, 12.1, -4.9, 0, Math.PI / 4);
  roof.box('plain', 0.09, 1.3, 0.09, 0xd9b75a, 0, 14.6, -4.9).box('plain', 0.7, 0.09, 0.09, 0xd9b75a, 0, 15.3, -4.9);
  return join(k, roof, 4.2);
});

/** Stone castle: battlemented curtain walls, round towers, gatehouse and keep. */
export const makeCastle = (): THREE.Group => pooled('castle', 1, () => {
  const stone = 0xb3aea2, dark = 0x98938a, slate = 0x5d5f6b, k = new Kit(), roof = new Kit();
  const battlements = (x: number, z: number, len: number, y: number, along: 'x' | 'z', off: number): void => {
    const n = Math.round(len / 1.7);
    for (let i = 0; i < n; i++) {
      const o = ((i + 0.5) / n - 0.5) * len;
      k.box('stone', along === 'x' ? 0.95 : 0.4, 0.85, along === 'x' ? 0.4 : 0.95, stone, x + (along === 'x' ? o : off), y, z + (along === 'x' ? off : o));
    }
  };
  for (const s of [-1, 1]) {
    k.box('stone', 20, 5, 1.6, stone, 0, 0, s * 10).box('stone', 1.6, 5, 20, stone, s * 10, 0, 0);
    battlements(0, s * 10, 18, 5, 'x', s * 0.6);
    battlements(s * 10, 0, 18, 5, 'z', s * 0.6);
  }
  for (const x of [-10, 10]) for (const z of [-10, 10]) {
    k.cyl('stone', 2.4, 2.15, 8.6, dark, x, 4.3, z, 'y', 18).cyl('stone', 2.2, 2.55, 0.9, stone, x, 8.7, z, 'y', 18);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.box('stone', 0.8, 0.8, 0.4, stone, x + Math.sin(a) * 2.35, 9.1, z + Math.cos(a) * 2.35, a);
    }
    k.box('lit', 0.35, 1.1, 0.2, 0xffffff, x, 5.6, z + 2.18);
    roof.cyl('tiles', 2.1, 0.05, 3.2, slate, x, 10.9, z, 'y', 16);
  }
  for (const s of [-1, 1]) k.cyl('stone', 1.6, 1.5, 7, dark, s * 2.9, 3.5, 10.6, 'y', 16).cyl('stone', 1.55, 1.8, 0.7, stone, s * 2.9, 7.2, 10.6, 'y', 16);
  k.box('stone', 4.6, 6.4, 2.4, stone, 0, 0, 10.2).box('planks', 2.6, 3.2, 0.2, 0x59402c, 0, 0, 11.45).cyl('planks', 1.3, 1.3, 0.2, 0x59402c, 0, 3.2, 11.45, 'z', 18);
  k.box('stone', 7.6, 9.4, 7.6, stone, 0, 0, -1).box('stone', 8, 0.5, 8, dark, 0, 9.3, -1);
  battlements(0, -1, 7.6, 9.8, 'x', 3.8); battlements(0, -1, 7.6, 9.8, 'x', -3.8);
  battlements(0, -1, 7.6, 9.8, 'z', 3.8); battlements(0, -1, 7.6, 9.8, 'z', -3.8);
  for (const y of [3, 6.2]) for (const x of [-2, 0, 2]) k.box('lit', 0.6, 1.3, 0.16, 0xffffff, x, y, 2.82);
  k.box('plaster', 5, 3.2, 4, 0xe0d3b6, -6, 0, -6).box('plaster', 4, 3, 5, 0xe0d3b6, 6.2, 0, 3);
  roof.gable('tiles', 5, 4, 1.8, 0x9a5340, -6, 3.2, -6).gable('tiles', 4, 5, 1.6, 0x9a5340, 6.2, 3, 3);
  roof.hip('tiles', 5.4, 5.4, 3, slate, 0, 9.8, -1, 0);
  roof.cyl('plain', 0.07, 0.05, 3, 0xd8d4c8, 0, 14, -1, 'y', 6).box('plain', 1.9, 1, 0.05, 0xb23a2e, 1, 14.4, -1);
  return join(k, roof, 9);
});

export interface AAGunModel {
  group: THREE.Group;
  barrel: THREE.Group;
}
/** Copy a pooled model that has a moving part. */
export const withBarrel = (group: THREE.Group): AAGunModel => ({ group, barrel: group.getObjectByName('barrel') as THREE.Group });

/** Tower mill; the sail cross (returned as barrel) spins until knocked out. */
export const makeWindmill = (): AAGunModel => withBarrel(pooled('windmill', 2, () => {
  const k = new Kit(), wall = pick([0xefe8d8, 0xc58a63]);
  k.cyl('stone', 2.9, 2.75, 1.4, 0xa59c8b, 0, 0.7, 0, 'y', 18);
  k.cyl(wall === 0xefe8d8 ? 'plaster' : 'brick', 2.5, 1.6, 8, wall, 0, 5.4, 0, 'y', 18);
  k.cyl('planks', 3.1, 3.1, 0.18, 0x7a6048, 0, 3.4, 0, 'y', 18);
  for (let i = 0; i < 12; i++) k.box('plain', 0.08, 0.8, 0.08, 0xe6e0d2, Math.sin(i * 0.5236) * 3, 3.5, Math.cos(i * 0.5236) * 3);
  k.ball('tiles', 1.85, 1.5, 1.95, 0x6b4f3c, 0, 9.5, 0, 16).cyl('plain', 0.2, 0.2, 2.4, 0x4a3c30, 0, 9.7, 1.4, 'z', 8);
  k.door('s', 0, 2.72, 1.1, 2, 0x4f7a5a);
  for (const y of [4.6, 6.8]) k.window('s', 0, y, 2.18 - (y - 4.6) * 0.115, 0.6, 0.8);
  k.window('n', 0, 5, -2.2, 0.6, 0.8);
  const s = new Kit();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, at = (x: number, y: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const bar = (w: number, h: number, c: number, x: number, y: number, z: number, surf: 'plain' | 'planks' = 'plain'): void => {
      const [px, py] = at(x, y);
      s.add(surf, new THREE.BoxGeometry(w, h, 0.08), c, px, py, z, 0, 0, a);
    };
    bar(0.17, 5.2, 0x5a4634, 0, 2.6, 0);
    bar(1.05, 3.9, 0xf1ecdf, 0.62, 3.1, -0.03);
    for (let j = 0; j < 6; j++) bar(1.2, 0.07, 0x5a4634, 0.58, 1.2 + j * 0.78, 0.05);
    bar(0.07, 4, 0x5a4634, 1.16, 3.1, 0.05);
  }
  s.cyl('plain', 0.32, 0.22, 0.5, 0x4a3c30, 0, 0, 0.05, 'z', 10);
  const g = k.build(), sails = s.build();
  sails.name = 'barrel';
  sails.position.set(0, 9.7, 2.65); // toward the approaching player
  g.add(sails);
  return g;
}));

/** Works with a saw-tooth glazed roof, loading bays and a tall banded stack. */
export const makeFactory = (): THREE.Group => pooled('factory', 3, () => {
  const k = new Kit(), stack = new Kit(), brick = pick([0xa8634a, 0x9a5b48, 0xb07a5a]);
  k.box('stone', 16.3, 0.7, 10.3, 0x8f887b).box('brick', 16, 4.8, 10, brick);
  for (let i = 0; i < 9; i++) k.box('brick', 0.5, 4.9, 0.3, 0x8d4f3c, -8 + i * 2, 0, 5.05).box('brick', 0.5, 4.9, 0.3, 0x8d4f3c, -8 + i * 2, 0, -5.05);
  for (let i = 0; i < 4; i++) { // saw-tooth bays: glass faces the left, tiles the right
    const x = -6 + i * 4;
    k.slab('brick', [[-2, 0], [2, 0], [-1.7, 1.9]], 10, brick, x, 4.8, 0);
    k.box('metal', 4.3, 0.14, 10.4, 0x7d8285, x + 0.12, 5.78, 0, 0, -0.475);
    k.box('lit', 0.1, 1.4, 9, 0xffffff, x - 1.92, 5, 0);
  }
  for (let i = 0; i < 8; i++) if (i !== 2 && i !== 5) k.window('s', -7 + i * 2, 1.6, 5, 1.15, 2);
  for (let i = 0; i < 8; i++) k.window('n', -7 + i * 2, 1.6, -5, 1.15, 2);
  for (const x of [-3, 3]) k.box('metal', 1.6, 3, 0.16, 0x5b7282, x, 0, 5.05).box('metal', 2.2, 0.12, 1.3, 0x7d8285, x, 3.3, 5.6);
  k.box('brick', 3.6, 3.4, 4.2, brick, -9.4, 0, 1.5).box('metal', 4, 0.2, 4.6, 0x7d8285, -9.4, 3.4, 1.5);
  k.cyl('metal', 1.5, 1.5, 4.4, 0xb9bec2, 9.8, 2.2, 2.6, 'y', 18).cyl('plain', 1.55, 0.2, 0.7, 0x8d9498, 9.8, 4.75, 2.6, 'y', 18);
  k.cyl('plain', 0.16, 0.16, 3, 0xb06a3a, 8.6, 3.6, 2.6, 'x', 8);
  stack.cyl('brick', 1.05, 0.7, 11, 0xb06a50, 6.5, 5.5, -3.2, 'y', 18);
  for (const y of [8.6, 10.2]) stack.cyl('plain', 0.84 - (y - 8.6) * 0.04, 0.82 - (y - 8.6) * 0.04, 0.7, 0xe9e4d8, 6.5, y, -3.2, 'y', 18);
  stack.cyl('plain', 0.82, 0.82, 0.3, 0x3a3532, 6.5, 11, -3.2, 'y', 18);
  const g = k.build();
  g.add(stack.build(6.5, 0, -3.2));
  return g;
});

/** Fuel depot: welded tanks on cradles with pipework, inside a low wall. */
export const makeDepot = (): THREE.Group => pooled('depot', 1, () => {
  const k = new Kit(), last = new Kit();
  k.box('plaster', 13.4, 0.15, 9.6, 0xaaa69c, 0.6);
  for (const s of [-1, 1]) k.box('brick', 13.4, 0.8, 0.3, 0xa8715a, 0.6, 0, s * 4.8).box('brick', 0.3, 0.8, 9.6, 0xa8715a, 0.6 + s * 6.7);
  for (let i = -1; i <= 1; i++) {
    const x = i * 3.7;
    k.cyl('metal', 1.45, 1.45, 6.2, 0xdfe3e5, x, 2, 0, 'z', 22);
    for (const s of [-1, 1]) k.ball('plain', 1.45, 1.45, 0.55, 0xd3d8db, x, 2, s * 3.1, 16).box('plain', 2.2, 0.95, 0.4, 0x7d7f80, x, 0.1, s * 1.9);
    k.cyl('plain', 1.47, 1.47, 0.5, 0xb8402f, x, 2, 0, 'z', 22).cyl('plain', 0.3, 0.3, 0.35, 0x8b9196, x, 3.5, 0.9, 'y', 12);
    k.cyl('plain', 0.1, 0.1, 1.6, 0x8b9196, x, 1.1, 3.9, 'y', 8);
  }
  k.cyl('plain', 0.12, 0.12, 9.4, 0x8b9196, 0.9, 0.5, 3.9, 'x', 8);
  last.box('planks', 1.3, 2.2, 1.6, 0x6f8a78, 5.9, 0.1, 0).box('metal', 1.7, 0.12, 2, 0x7d8285, 5.9, 2.3, 0);
  const g = k.build();
  g.add(last.build(5.9, 0, 0));
  return g;
});

/** Round-roofed airfield hangar with sliding doors. */
export const makeHangar = (): THREE.Group => pooled('hangar', 1, () => {
  const k = new Kit(), roof = new Kit(), arc: [number, number][] = [];
  for (let i = 0; i <= 14; i++) arc.push([Math.cos((i / 14) * Math.PI) * 4.9, Math.sin((i / 14) * Math.PI) * 2.6]);
  k.box('metal', 9.4, 3.6, 11, 0x93a096).slab('metal', arc, 11, 0x93a096, 0, 3.6, 0);
  k.box('plain', 7.4, 3.5, 0.14, 0x20262a, 0, 0, 5.5);
  for (const s of [-1, 1]) {
    k.box('metal', 1.9, 3.5, 0.16, 0x5f7468, s * 2.75, 0, 5.6).box('metal', 1.9, 3.5, 0.16, 0x6b8074, s * 1.4, 0, 5.75);
    for (const z of [-3.4, 0, 3.4]) k.window(s > 0 ? 'e' : 'w', s * 4.7, 1.6, z, 1.5, 1);
  }
  k.box('plain', 9.2, 0.25, 0.3, 0x4c5450, 0, 3.55, 5.65).box('lit', 0.5, 0.25, 0.3, 0xffffff, 0, 3.9, 5.75);
  const shell: [number, number][] = [...arc.map(([x, y]): [number, number] => [x * 1.05, y * 1.07]), ...arc.slice().reverse()];
  roof.slab('metal', shell, 11.7, 0x707b77, 0, 3.6, 0);
  roof.cyl('plain', 0.07, 0.05, 2, 0xd8d4c8, 4, 6.6, -4.8, 'y', 6).box('plain', 1.1, 0.5, 0.05, 0xe8651a, 4.6, 7, -4.8);
  return join(k, roof, 3.6);
});

/** Airfield control tower: braced legs under a glazed cab with a balcony. */
export const makeControlTower = (): THREE.Group => pooled('tower', 1, () => {
  const k = new Kit(), cab = new Kit();
  for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) k.box('planks', 0.35, 6, 0.35, 0x8d7a62, x, 0, z);
  for (const y of [0.3, 3.1]) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    k.box('plain', 3.5, 0.12, 0.12, 0x75644f, 0, y + 1.3, s * 1.3, 0, t * 0.82).box('plain', 0.12, 0.12, 3.5, 0x75644f, s * 1.3, y + 1.3, 0, 0, 0, t * 0.82);
  }
  cab.box('planks', 5, 0.2, 5, 0x8d7a62, 0, 5.9, 0).box('planks', 3.6, 1, 3.6, 0xd9d3c0, 0, 6.1, 0).box('lit', 3.5, 1.1, 3.5, 0xffffff, 0, 7.1, 0);
  for (const x of [-1.75, 0, 1.75]) for (const z of [-1.75, 0, 1.75]) if (x || z) cab.box('plain', 0.12, 1.1, 0.12, 0xf0ece0, x, 7.1, z);
  for (const s of [-1, 1]) {
    cab.box('plain', 5, 0.07, 0.07, 0xf0ece0, 0, 6.95, s * 2.45).box('plain', 0.07, 0.07, 5, 0xf0ece0, s * 2.45, 6.95, 0);
    for (let i = 0; i < 5; i++) cab.box('plain', 0.06, 0.9, 0.06, 0xf0ece0, -2.4 + i * 1.2, 6.1, s * 2.45).box('plain', 0.06, 0.9, 0.06, 0xf0ece0, s * 2.45, 6.1, -2.4 + i * 1.2);
  }
  cab.hip('metal', 3.6, 3.6, 0.8, 0x54707a, 0, 8.2, 0, 0.5).cyl('plain', 0.05, 0.03, 2.2, 0xd8d4c8, 0, 10, 0, 'y', 6).ball('lit', 0.14, 0.14, 0.14, 0xffffff, 0, 11.1, 0, 8);
  const g = k.build();
  g.add(cab.build(0, 6, 0));
  return g;
});

/** Red-and-white lighthouse with a railed gallery and glowing lamp. */
export const makeLighthouse = (): THREE.Group => pooled('lighthouse', 1, () => {
  const k = new Kit(), top = new Kit();
  k.cyl('stone', 2.6, 2.4, 0.9, 0x9a958a, 0, 0.45, 0, 'y', 20);
  for (let i = 0; i < 5; i++) k.cyl('plaster', 1.75 - i * 0.14, 1.61 - i * 0.14, 1.95, i % 2 ? 0xc23b2c : 0xf5f1e7, 0, 1.85 + i * 1.95, 0, 'y', 20);
  k.door('s', 0, 1.74, 0.8, 1.9, 0x47647d);
  for (const [y, z] of [[4, 1.56], [7.8, 1.27]]) k.window('s', 0, y, z, 0.4, 0.7);
  k.box('plaster', 3.4, 2.4, 4.4, 0xf0ebdf, 3.4, 0, -0.6).gableWall('plaster', 3.4, 4.4, 1.4, 0xf0ebdf, 3.4, 2.4, -0.6).gable('tiles', 3.4, 4.4, 1.4, 0xb5573a, 3.4, 2.4, -0.6);
  k.window('s', 3.4, 0.9, 1.6, 0.8, 0.9);
  top.cyl('plain', 1.65, 1.65, 0.2, 0x3a3f44, 0, 10.75, 0, 'y', 20).cyl('lit', 0.8, 0.8, 1.35, 0xffffff, 0, 11.5, 0, 'y', 14);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    top.box('plain', 0.05, 0.75, 0.05, 0xf0ece0, Math.sin(a) * 1.55, 10.85, Math.cos(a) * 1.55).box('plain', 0.84, 0.05, 0.05, 0xf0ece0, Math.sin(a) * 1.5, 11.58, Math.cos(a) * 1.5, a);
    if (i % 3 === 0) top.box('plain', 0.09, 1.35, 0.09, 0x3a3f44, Math.sin(a) * 0.82, 10.85, Math.cos(a) * 0.82);
  }
  top.cyl('plain', 1.1, 0.1, 0.95, 0xc23b2c, 0, 12.65, 0, 'y', 18).ball('plain', 0.16, 0.16, 0.16, 0xd9b75a, 0, 13.2, 0, 8);
  const g = k.build();
  g.add(top.build(0, 10.7, 0));
  return g;
});

/** Three-arched stone road bridge spanning the river along x. */
export const makeBridge = (): THREE.Group => pooled('bridge', 1, () => {
  const k = new Kit(), stone = 0xb5a88f, dark = 0x978b76;
  // Side wall outline with the arches cut out of it
  const wall = new THREE.Shape([[-15, 0], [-15, 3.4], [15, 3.4], [15, 0], [10.4, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const cx of [7.2, 0, -7.2]) {
    const r = cx ? 2.7 : 3;
    wall.lineTo(cx + r, 0);
    for (let i = 0; i <= 12; i++) wall.lineTo(cx + Math.cos((i / 12) * Math.PI) * r, 0.2 + Math.sin((i / 12) * Math.PI) * (r - 0.2));
    wall.lineTo(cx - r, 0);
  }
  const g = new THREE.ExtrudeGeometry(wall, { depth: 5.2, bevelEnabled: false });
  g.translate(0, 0, -2.6);
  k.add('stone', g, stone);
  for (const x of [-3.7, 3.7]) for (const s of [-1, 1]) k.cyl('stone', 0.85, 0.7, 2.5, dark, x, 1.25, s * 2.7, 'y', 10);
  k.box('plain', 30, 0.14, 4.4, 0x86837b, 0, 3.32, 0).box('plain', 30.4, 0.2, 5.7, dark, 0, 3.1, 0);
  for (const s of [-1, 1]) {
    k.box('stone', 30, 0.8, 0.45, stone, 0, 3.4, s * 2.55).box('stone', 30.2, 0.16, 0.65, dark, 0, 4.2, s * 2.55);
    for (const x of [-14.8, -3.7, 3.7, 14.8]) k.box('stone', 0.9, 1.25, 0.9, stone, x, 3.4, s * 2.55);
    k.slab('stone', [[-6, 0], [0, 0], [0, 3.4]], 5.2, stone, s * 15, 0, 0, s > 0 ? Math.PI : 0);
  }
  return k.build();
});

/** Collapsed bridge: charred abutments and deck stubs dropped into the water. */
export const makeBrokenBridge = (): THREE.Group => pooled('broken', 1, () => {
  const k = new Kit(), burnt = 0x5c544a;
  for (const s of [-1, 1]) {
    k.box('stone', 4.2, 3.4, 5.2, burnt, s * 12.9).slab('stone', [[-6, 0], [0, 0], [0, 3.4]], 5.2, burnt, s * 15, 0, 0, s > 0 ? Math.PI : 0);
    k.box('stone', 8, 0.8, 5, 0x4b443c, s * 8.2, 1.9, 0, 0, s * 0.42).box('stone', 1.6, 1.5, 1.8, burnt, s * 3.7, 0, 0.4, 0.3, s * 0.2);
  }
  for (let i = 0; i < 12; i++) k.box('stone', 0.6 + R(), 0.5 + R() * 0.7, 0.6 + R(), 0x4b443c, (R() - 0.5) * 14, -0.1, (R() - 0.5) * 6, R() * 3, R() * 0.5);
  return k.build();
});

/** Collapsed-building rubble left behind after a kill. */
export const makeRubble = (): THREE.Group => pooled('rubble', 5, () => {
  const k = new Kit();
  k.ball('plain', 4, 0.7, 4, 0x3d3732, 0, 0, 0, 12);
  for (const [w, h, x, z, ry] of [[4.2, 2.6, -1, -2.6, 0], [3, 1.7, 2.9, 0.4, 1.4]]) k.box('brick', w, h, 0.45, 0x6b4537, x, 0, z, ry + R() * 0.3).box('brick', w * 0.4, h * 0.6, 0.45, 0x5a3b30, x, h, z, ry);
  for (let i = 0; i < 24; i++) k.box(R() < 0.5 ? 'brick' : 'stone', 0.4 + R() * 1.1, 0.3 + R() * 0.6, 0.4 + R(), pick([0x6b4537, 0x4a423a, 0x3a342e, 0x7a6d5e]), (R() - 0.5) * 7, R() * 0.5, (R() - 0.5) * 7, R() * 3, R() * 0.6);
  for (let i = 0; i < 6; i++) k.box('planks', 0.22, 0.22, 3 + R() * 2, 0x2c2520, (R() - 0.5) * 4, 0.6 + R(), (R() - 0.5) * 4, R() * 3, 0, (R() - 0.5) * 1.1);
  return k.build();
});
