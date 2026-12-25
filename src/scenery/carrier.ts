import * as THREE from 'three';
import { Kit } from './kit';

/** Flight deck: half its width, half its length, and its height above the water, in metres. */
export const DECK = { w: 12, l: 52, h: 4.4 };

/** Tapering hull between two outlines, given as half-widths along z. */
function hull(k: Kit, line: [number, number][], h: number, color: number, y: number): void {
  for (let i = 0; i < line.length - 1; i++) {
    const [[w0, z0], [w1, z1]] = [line[i], line[i + 1]];
    const s = new THREE.Shape([[-w0, -z0], [w0, -z0], [w1, -z1], [-w1, -z1]].map(([x, z]) => new THREE.Vector2(x, z)));
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
    k.add('plain', g, color, 0, y, 0, -Math.PI / 2);
  }
}

/** Foam along a ship's sides and spreading out astern. */
export function makeWake(w: number, l: number): THREE.Mesh {
  // Rows from the bows to well astern: half-width and strength. Across each, foam gathers near the edges and fades out.
  const rows = [[-l - 5, 0.2, 0], [-l * 0.9, 0.75, 0.5], [-l * 0.5, 1.3, 0.55], [0, 1.45, 0.42], [l * 0.9, 1.5, 0.5], [l * 1.25, 1.55, 0.42], [l * 2.4, 2.3, 0]];
  const across = [[-1, 0], [-0.7, 1], [0, 0.55], [0.7, 1], [1, 0]];
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  rows.forEach(([z, half, a], r) => across.forEach(([x, f], c) => {
    pos.push(x * half * w, 0, z);
    col.push(0.9, 0.96, 1, a * f);
    const k = r * across.length + c;
    if (r && c) idx.push(k - across.length - 1, k - 1, k, k - across.length - 1, k, k - across.length);
  }));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12, side: THREE.DoubleSide }));
  m.position.y = 0.24;
  return m;
}

/** Aircraft carrier under way towards -z, with her island to starboard. */
export function makeCarrier(): THREE.Group {
  const k = new Kit(), GREY = 0x7d8790, DARK = 0x59626a, DECKC = 0x55595c, WHITE = 0xe6e8e4;
  const { w, l, h } = DECK;
  hull(k, [[0.6, -l + 1], [4.4, -l + 13], [7.4, -l + 28], [8, 0], [7.8, l - 14], [6.2, l - 2]], h - 0.6, GREY, 0);
  hull(k, [[0.7, -l + 1], [4.5, -l + 13], [7.5, -l + 28], [8.1, 0], [7.9, l - 14], [6.3, l - 2]], 0.4, 0x7a2f28, 0);
  k.box('plain', w * 2, 0.6, l * 2 - 8, DECKC, 0, h - 0.6, 3).box('plain', w * 1.3, 0.6, 9, DECKC, 0, h - 0.6, -l + 3.4);
  // Gun galleries under the deck edge.
  for (const s of [-1, 1]) for (const z of [-26, -10, 12, 30]) k.box('plain', 2, 1, 6, GREY, s * (w + 0.4), h - 1.8, z).cyl('plain', 0.12, 0.08, 2.4, DARK, s * (w + 1), h - 0.2, z, 'x', 6);
  // Paint: edges, a dashed centre line, the touchdown box and arrester wires.
  for (const s of [-1, 1]) k.box('plain', 0.45, 0.03, l * 2 - 12, WHITE, s * (w - 1.4), h, 3);
  for (let z = -l + 6; z < l - 6; z += 8) k.box('plain', 0.4, 0.03, 4.4, WHITE, 0, h, z);
  for (const z of [l - 4, 14]) k.box('plain', w * 2 - 3, 0.03, 0.5, 0xe0b04a, 0, h, z);
  for (const z of [18, 25, 32, 39]) k.cyl('plain', 0.09, 0.09, w * 2 - 4, 0x20262b, 0, h + 0.14, z, 'x', 6);
  // Island, funnel and mast.
  const x = w - 1.6;
  k.box('plain', 3, 3.4, 15, GREY, x, h, -4).box('plain', 2.6, 2.2, 7, 0x8b959e, x, h + 3.4, -7).box('lit', 2.7, 0.7, 5.6, 0xffffff, x, h + 4.4, -7.5);
  k.box('plain', 3, 0.2, 7.6, DARK, x, h + 5.6, -7).box('plain', 2, 3, 4.6, DARK, x, h + 3.4, 0, 0, 0, 0.12).cyl('plain', 0.2, 0.12, 8, 0x98a2aa, x, h + 9.4, -5, 'y', 8);
  k.box('plain', 3.6, 0.14, 0.14, 0x98a2aa, x, h + 11, -5).box('plain', 0.12, 1.3, 2.6, 0x98a2aa, x, h + 7.4, -4.4);
  // Aircraft ranged by the island, wings folded.
  for (const [px, pz] of [[w - 3, 11], [w - 3, 17.5], [w - 3, 24]]) {
    k.box('plain', 0.9, 0.9, 4.6, 0x33507a, px, h + 0.5, pz).box('plain', 0.14, 2.6, 1.5, 0x33507a, px - 1.1, h + 0.9, pz - 0.4, 0, 0.15).box('plain', 0.14, 2.6, 1.5, 0x33507a, px + 1.1, h + 0.9, pz - 0.4, 0, -0.15);
    k.box('plain', 0.12, 1.1, 0.9, 0x33507a, px, h + 1.2, pz + 1.9).box('plain', 2.2, 0.1, 0.8, 0x33507a, px, h + 1, pz + 1.9).cyl('plain', 0.5, 0.5, 0.5, 0xd9b13b, px, h + 0.95, pz - 2.4, 'z', 10);
  }
  const g = k.build();
  g.add(makeWake(8, l));
  // Landing lights on the stern, so that she is easy to line up on.
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial({ color: i ? 0xffd27a : 0x7dff9a, fog: false }));
    lamp.position.set(s * (w - 1.4), h + 0.3, l - 4 - i * 7);
    g.add(lamp);
  }
  return g;
}

/** A battleship's hull and upperworks, bows towards -z. Her turrets are separate. */
export function makeBattleship(): THREE.Group {
  const k = new Kit(), GREY = 0x6f7a84, DARK = 0x4c565e, DECKC = 0x8a7a5c;
  const line: [number, number][] = [[0.3, -46], [3.2, -36], [6, -22], [7.6, -4], [7.4, 18], [5.6, 36], [3.4, 43]];
  hull(k, line, 3.4, GREY, 0);
  hull(k, line.map(([x, z]): [number, number] => [x + 0.08, z]), 0.5, 0x7a2f28, 0);
  hull(k, line.map(([x, z]): [number, number] => [x * 0.95, z * 0.985]), 0.15, DECKC, 3.4);
  k.box('plain', 7, 2.4, 22, GREY, 0, 3.5, 1).box('plain', 5.4, 2.6, 9, 0x7d8891, 0, 5.9, -5).box('plain', 4.2, 3, 5, 0x7d8891, 0, 8.5, -5.5).box('lit', 4.3, 0.8, 4, 0xffffff, 0, 9.6, -5.8);
  k.box('plain', 5, 0.3, 5.6, DARK, 0, 11.5, -5.5).cyl('plain', 0.5, 0.25, 9, 0x98a2aa, 0, 16, -4.6, 'y', 8).box('plain', 6, 0.2, 0.2, 0x98a2aa, 0, 17, -4.6).box('plain', 4.4, 1, 0.5, DARK, 0, 12.4, -6.8);
  for (const z of [2.4, 8]) k.add('plain', new THREE.CylinderGeometry(1.3, 1.6, 6, 16), DARK, 0, 8.4, z, 0.12).add('plain', new THREE.CylinderGeometry(1.36, 1.36, 0.9, 16), 0x23292e, 0, 11.4, z + 0.4, 0.12);
  for (const s of [-1, 1]) for (const z of [-7, -1, 5, 10.5]) k.ball('plain', 0.9, 0.8, 1, DARK, s * 3.9, 5.2, z, 10).cyl('plain', 0.12, 0.09, 2.2, 0x2f373d, s * 5.2, 5.6, z, 'x', 6);
  k.box('plain', 0.15, 3.4, 0.15, 0x98a2aa, 0, 3.5, 42).box('plain', 0.1, 1.3, 2.2, 0xb23a2e, 0, 5.6, 40.8);
  const g = k.build();
  g.add(makeWake(7.4, 44));
  return g;
}
