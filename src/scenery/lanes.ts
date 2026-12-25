import * as THREE from 'three';
import { Planter, type Plant } from './flora';
import { groundMat, roadMat, soilMat, surfMat, waterMat } from './materials';
import { Kit, pooled } from './kit';
import { canvasTexture, noise } from './textures';
import type { Biome } from '../terrain';

export const CANYON_WIDTH = 30;
export const CANYON_WALL_H = 16;
export const RIVER_LEN = 2000;
export const RIVER_WIDTH = 14;
const EDGE_PUSH = 460;  // how far off-corridor the ends swing
const EDGE_RAMP = 280;  // over how many units the swing happens
const R = Math.random;

export interface RiverParams {
  amp: number;
  waveLen: number;
  phase: number;
  amp2: number;
  waveLen2: number;
  phase2: number;
  sideIn: -1 | 1;  // side the far end swings off to
  sideOut: -1 | 1; // side the near end swings off to
  edgePush?: number; // override the end swing distance (0 = ends stay in line)
}

/** Height taper at the canyon ends so you can fly in and out over them. */
export function canyonTaper(relZ: number): number {
  return Math.max(0, Math.min((relZ + RIVER_LEN / 2) / 150, (RIVER_LEN / 2 - relZ) / 150, 1));
}

const smooth01 = (t: number): number => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

/**
 * X offset of the river centerline at a z relative to the river's center.
 * Two superimposed sine wanders make it drift off the play corridor and
 * return; both ends push far off to one side so the river enters and exits
 * the world laterally instead of stopping dead.
 */
export function riverXAt(p: RiverParams, relZ: number): number {
  const wander =
    p.amp * Math.sin((relZ * Math.PI * 2) / p.waveLen + p.phase) +
    p.amp2 * Math.sin((relZ * Math.PI * 2) / p.waveLen2 + p.phase2);
  const push = p.edgePush ?? EDGE_PUSH;
  const tIn = smooth01((-relZ - (RIVER_LEN / 2 - EDGE_RAMP)) / EDGE_RAMP);
  const tOut = smooth01((relZ - (RIVER_LEN / 2 - EDGE_RAMP)) / EDGE_RAMP);
  return wander + p.sideIn * push * tIn + p.sideOut * push * tOut;
}

/** Unit vector across the lane, in the ground plane. */
function across(p: RiverParams, z: number): { nx: number; nz: number } {
  const dx = riverXAt(p, z + 6) - riverXAt(p, z - 6), len = Math.hypot(dx, 12);
  return { nx: 12 / len, nz: -dx / len };
}

/**
 * Winding ribbon along a lane, kept at a constant true width through the
 * bends and tapering out at both ends. Carries aShore (0 middle, 1 rim) and
 * aLane (metres across, metres along) for the scenery shaders.
 */
function ribbon(p: RiverParams, width: number, y: number, mat: THREE.Material, color?: number, lateral = 0): THREE.Mesh {
  const pos: number[] = [], nor: number[] = [], shore: number[] = [], lane: number[] = [], col: number[] = [], idx: number[] = [];
  const c = new THREE.Color(color ?? 0xffffff), marks = [-1, -0.6, 0, 0.6, 1], step = 10;
  let run = 0, row = 0, px = 0;
  for (let z = -RIVER_LEN / 2; z <= RIVER_LEN / 2; z += step, row++) {
    const cx = riverXAt(p, z), { nx, nz } = across(p, z);
    if (row) run += Math.hypot(cx - px, step);
    px = cx;
    const half = (width / 2) * Math.max(0.05, Math.min((z + RIVER_LEN / 2) / 90, (RIVER_LEN / 2 - z) / 90, 1));
    for (const m of marks) {
      const o = lateral + m * half;
      pos.push(cx + nx * o, y, z + nz * o);
      nor.push(0, 1, 0);
      shore.push(Math.abs(m));
      lane.push((m * width) / 2, run);
      col.push(c.r, c.g, c.b);
    }
    if (row) {
      const a = (row - 1) * marks.length;
      for (let i = 0; i < marks.length - 1; i++) idx.push(a + i, a + i + marks.length, a + i + marks.length + 1, a + i, a + i + marks.length + 1, a + i + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
  g.setAttribute('aLane', new THREE.Float32BufferAttribute(lane, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/** River with muddy banks, reeds, and trees where it runs clear of the targets. */
export function makeRiver(p: RiverParams): THREE.Group {
  const g = new THREE.Group();
  g.add(ribbon(p, 25, 0.03, soilMat(), 0x8f8258));
  g.add(ribbon(p, RIVER_WIDTH, 0.07, waterMat()));
  const plants = new Planter();
  for (let z = -RIVER_LEN / 2 + 90; z < RIVER_LEN / 2 - 90; z += 5 + R() * 5) {
    const x = riverXAt(p, z), { nx, nz } = across(p, z), side = R() < 0.5 ? -1 : 1;
    const far = Math.abs(x) > 62;
    const kind: Plant = far && R() < 0.4 ? (R() < 0.5 ? 'oakB' : 'birch') : R() < 0.6 ? 'reed' : 'bush';
    const o = side * (kind === 'reed' ? 7.6 + R() : 10.5 + R() * 4);
    plants.put(kind, x + nx * o, z + nz * o, 0);
  }
  plants.plant(g);
  return g;
}

/** Country road: gravel shoulders and worn, dashed tarmac. */
export function makeRoad(p: RiverParams): THREE.Group {
  const g = new THREE.Group();
  g.add(ribbon(p, 17, 0.03, soilMat(), 0x9c8f70));
  g.add(ribbon(p, 11.4, 0.08, roadMat()));
  return g;
}

/** Railway: ballast, sleepers, a pair of rails and a line of telegraph poles. */
export function makeRailway(p: RiverParams): THREE.Group {
  const g = new THREE.Group();
  g.add(ribbon(p, 7.4, 0.04, soilMat(), 0x8d867b));
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  const quad = (pts: number[][], c: THREE.Color): void => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(...pts[i]);
      nor.push(0, 1, 0);
      col.push(c.r, c.g, c.b);
    }
  };
  const wood = new THREE.Color(0x5d4c3d), steel = new THREE.Color(0xb9c0c6);
  const at = (z: number, o: number, y: number): number[] => {
    const { nx, nz } = across(p, z);
    return [riverXAt(p, z) + nx * o, y, z + nz * o];
  };
  for (let z = -RIVER_LEN / 2 + 40; z < RIVER_LEN / 2 - 40; z += 1.9) {
    quad([at(z, -1.55, 0.12), at(z + 0.6, -1.55, 0.12), at(z + 0.6, 1.55, 0.12), at(z, 1.55, 0.12)], wood);
  }
  for (const s of [-1, 1]) for (let z = -RIVER_LEN / 2 + 40; z < RIVER_LEN / 2 - 40; z += 10) {
    quad([at(z, s * 1.05 - 0.11, 0.2), at(z + 10, s * 1.05 - 0.11, 0.2), at(z + 10, s * 1.05 + 0.11, 0.2), at(z, s * 1.05 + 0.11, 0.2)], steel);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const track = new THREE.Mesh(geo, surfMat('plain'));
  track.receiveShadow = true;
  g.add(track);
  const poles = new Planter();
  for (let z = -RIVER_LEN / 2 + 60; z < RIVER_LEN / 2 - 60; z += 34) {
    const [x, , pz] = at(z, 5.2, 0), { nx, nz } = across(p, z);
    poles.put('pole', x, pz, 0, 1, Math.atan2(-nz, nx));
  }
  poles.plant(g);
  return g;
}

/** Land-shaded surface from a grid of points; `at` gives position and colour. */
function sheet(nu: number, nv: number, snow: boolean, at: (u: number, v: number) => [number, number, number, THREE.Color]): THREE.Mesh {
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const [x, y, z, c] = at(i / nu, j / nv);
    pos.push(x, y, z);
    col.push(c.r, c.g, c.b);
    const a = j * (nu + 1) + i;
    if (i < nu && j < nv) idx.push(a, a + nu + 1, a + nu + 2, a, a + nu + 2, a + 1);
  }
  const n = pos.length / 3, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aPlot', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  g.setAttribute('aCell', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
  g.setAttribute('aKind', new THREE.BufferAttribute(new Float32Array(n).fill(snow ? 2 : 0), 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, groundMat());
  mesh.receiveShadow = true;
  return mesh;
}

/** Grass, rock and high-ground colours that suit the country a hill stands in. */
const HILL: Record<Biome, [number, number, number]> = {
  farmland: [0x6f9747, 0x8b826e, 0x86a052], forest: [0x4c6c34, 0x7f7866, 0x5d7a3d], meadow: [0x76a049, 0x8b826e, 0x92b057],
  steppe: [0xb59a62, 0xa8653f, 0xc08a58], alpine: [0xe2e9ee, 0x7c838a, 0xf5f8fa], coast: [0x759a4a, 0x8f8772, 0x8ba654],
  ocean: [0x759a4a, 0x8f8772, 0x8ba654],
};

/**
 * Canyon: banded rock walls rising to grassy mesas on both sides of a gorge,
 * with a gravel floor and a stream. Wall height tapers to zero at the ends so
 * the gorge can be entered and exited along its length.
 */
export function makeCanyon(p: RiverParams, biome: Biome = 'farmland'): THREE.Group {
  const g = new THREE.Group();
  const W = CANYON_WIDTH / 2, [grass, , high] = HILL[biome];
  g.add(ribbon(p, CANYON_WIDTH + 14, 0.03, soilMat(), 0x9a8566));
  g.add(ribbon(p, 6, 0.07, waterMat()));
  // Lateral profile: distance from the centre line, share of the wall height, colour.
  const prof: [number, number, number][] = [
    [W - 1, -0.02, 0x7c6448], [W + 1.2, 0.2, 0x9a6f4b], [W + 1.8, 0.4, 0xb98a5e], [W + 3.2, 0.45, 0x8d6243], [W + 3.8, 0.7, 0xb07d52],
    [W + 5, 0.76, 0x94694a], [W + 6, 1, 0xa88a62], [W + 11, 1.03, grass], [W + 26, 1.06, high], [W + 44, 1, grass], [W + 50, 0.45, grass], [W + 57, -0.02, grass],
  ];
  const cols = prof.map(([, , c]) => new THREE.Color(c)), seed = Math.floor(R() * 999), rows = 200;
  for (const side of [-1, 1]) {
    // The point grid runs outward on one side and inward on the other, so both face up.
    g.add(sheet(prof.length - 1, rows, biome === 'alpine', (u, v) => {
      const i = Math.round((side > 0 ? u : 1 - u) * (prof.length - 1)), z = (v - 0.5) * RIVER_LEN;
      const [o, f] = prof[i], k = canyonTaper(z);
      const wall = i > 0 && i < 7 ? (noise(z * 0.09, i * 0.35, seed + side) - 0.35) * 3.2 * k : 0;
      const roll = i >= 7 && i < 10 ? (noise(z * 0.03, i, seed) - 0.5) * 0.12 : 0;
      return [riverXAt(p, z) + side * (o + Math.max(-0.6, wall)), (f + roll) * CANYON_WALL_H * k, z, cols[i]];
    }));
  }
  const plants = new Planter();
  for (let z = -RIVER_LEN / 2 + 160; z < RIVER_LEN / 2 - 160; z += 7) {
    const side = R() < 0.5 ? -1 : 1, o = W + 12 + R() * 28;
    plants.put(biome === 'steppe' ? 'scrub' : 'bush', riverXAt(p, z) + side * o, z, CANYON_WALL_H * 0.98, 0.6 + R() * 0.6);
    if (R() < 0.3) plants.put('rock', riverXAt(p, z) + side * (6 + R() * 7), z, -0.1, 0.4 + R() * 0.6);
  }
  plants.plant(g);
  return g;
}

/** Irregular lake: rippling water, a sandy rim, reeds and bushes. userData.r is its reach. */
export function makeLake(): THREE.Group {
  const g = new THREE.Group();
  const base = 10 + R() * 13, ph = [R() * 7, R() * 7, R() * 7];
  const radius = (a: number): number => base * (1 + 0.2 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1]) + 0.05 * Math.sin(a * 5 + ph[2]));
  const disc = (rings: [number, number][], grow: number, y: number, mat: THREE.Material, color = 0xffffff): THREE.Mesh => {
    const pos: number[] = [], nor: number[] = [], shore: number[] = [], col: number[] = [], idx: number[] = [], n = 56, c = new THREE.Color(color);
    rings.forEach(([k, s], j) => {
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, r = radius(a) * k + grow * k;
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
        nor.push(0, 1, 0);
        shore.push(s);
        col.push(c.r, c.g, c.b);
        const q = j * (n + 1) + i;
        if (j < rings.length - 1 && i < n) idx.push(q, q + n + 2, q + n + 1, q, q + 1, q + n + 2);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat);
    m.receiveShadow = true;
    return m;
  };
  g.add(disc([[0, 0], [0.7, 0], [1, 1]], 5, 0.03, soilMat(), 0xb6a475));
  g.add(disc([[0, 0], [0.55, 0], [0.85, 0.6], [1, 1]], 0, 0.07, waterMat()));
  const plants = new Planter();
  for (let i = 0; i < 40; i++) {
    const a = R() * Math.PI * 2, reed = R() < 0.65, r = radius(a) + (reed ? 0.3 + R() : 4 + R() * 3);
    plants.put(reed ? 'reed' : 'bush', Math.cos(a) * r, Math.sin(a) * r, 0);
  }
  plants.plant(g);
  g.userData.r = base * 1.35 + 5;
  /** Distance from the middle to the water's edge in a direction. */
  g.userData.edge = radius;
  return g;
}

/** Shared by both hills: a polar grid with ragged rock where it is steep. */
function mound(r: number, rz: number, h: number, biome: Biome, rocky: number, profile: (d: number, a: number) => number): THREE.Mesh {
  const [grass, rock, high] = HILL[biome].map((c) => new THREE.Color(c)), c = new THREE.Color(), seed = Math.floor(R() * 999);
  const mesh = sheet(44, 14, biome === 'alpine', (u, v) => {
    const a = u * Math.PI * 2, d = 1 - v, w = u === 1 ? 0 : a; // the seam reuses the first column
    const y = profile(d, w) * h;
    const n = noise(Math.cos(w) * d * 5 + 9, Math.sin(w) * d * 5 + 9, seed);
    c.copy(grass).lerp(high, d < 0.7 ? 0.5 + n * 0.5 : n * 0.5);
    c.lerp(rock, Math.min(1, Math.max(0, rocky * (1.25 - d) + (n - 0.62) * 2.2 * (rocky > 0 ? 1 : 0.55))));
    if (biome === 'alpine' && d < 0.45) c.lerp(high, 0.8);
    return [Math.cos(w) * d * r, y - (v === 0 ? 0.3 : 0), Math.sin(w) * d * rz, c.clone()];
  });
  mesh.castShadow = true;
  return mesh;
}

/** Smooth rolling hill: a wide dome, stretched a little along z, dotted with bushes. */
export function makeRollingHill(r: number, h: number, rz: number, biome: Biome = 'farmland'): THREE.Group {
  const g = new THREE.Group();
  const shape = (d: number): number => Math.pow(Math.max(0, 1 - d * d), 0.65);
  g.add(mound(r * 1.12, rz * 1.12, h, biome, 0, shape));
  const plants = new Planter();
  for (let i = 0; i < 16; i++) {
    const a = R() * 7, d = 0.25 + R() * 0.75;
    const kind: Plant = biome === 'steppe' ? 'scrub' : biome === 'alpine' ? 'rock' : 'bush';
    plants.put(kind, Math.cos(a) * d * r * 1.12, Math.sin(a) * d * rz * 1.12, shape(d) * h - 0.15, 0.5 + R() * 0.6);
  }
  plants.plant(g);
  return g;
}

/** Steep hill with ribbed rock showing through — a solid obstacle you must climb over. */
export function makeHill(r: number, h: number, biome: Biome = 'farmland'): THREE.Group {
  const g = new THREE.Group(), ph = R() * 7;
  g.add(mound(r * 1.18, r * 1.18, h, biome, 0.75, (d, a) => {
    const rib = 1 + (0.13 * Math.sin(a * 5 + ph) + 0.08 * Math.sin(a * 11 + ph * 2)) * Math.sin(Math.min(1, d) * Math.PI);
    return Math.pow(1 - d, 0.95) * rib;
  }));
  const plants = new Planter();
  for (let i = 0; i < 9; i++) {
    const a = R() * 7, d = 0.92 + R() * 0.12;
    plants.put('rock', Math.cos(a) * d * r * 1.18, Math.sin(a) * d * r * 1.18, 0, 0.5 + R() * 0.7);
  }
  plants.plant(g);
  return g;
}

let runwayMat: THREE.MeshLambertMaterial | null = null;

/** Tarmac strip with painted markings, edge lights and a windsock. */
export function makeRunway(): THREE.Group {
  runwayMat ??= new THREE.MeshLambertMaterial({
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12,
    map: canvasTexture(256, 1280, (c) => {
      const M = 256 / 14; // pixels per metre
      c.fillStyle = '#6f7173';
      c.fillRect(0, 0, 256, 1280);
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = `rgba(${R() < 0.5 ? '40,42,44' : '170,168,160'},${0.05 + R() * 0.09})`;
        c.fillRect(R() * 256, R() * 1280, 1 + R() * 5, 1 + R() * 5);
      }
      c.strokeStyle = 'rgba(45,46,48,.45)';
      c.lineWidth = 1.4;
      for (let y = 0; y < 1280; y += 7 * M) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + (R() - 0.5) * 5); c.stroke(); }
      for (let i = 0; i < 26; i++) { // tyre marks at both touchdown zones
        const y = R() < 0.5 ? 150 + R() * 200 : 930 + R() * 200;
        c.fillStyle = `rgba(28,28,30,${0.1 + R() * 0.16})`;
        c.fillRect(128 + (R() < 0.5 ? -1 : 1) * (16 + R() * 14), y, 3 + R() * 3, 60 + R() * 110);
      }
      c.fillStyle = 'rgba(236,234,224,.9)';
      for (const x of [4, 249]) c.fillRect(x, 10, 3, 1260);
      for (let y = 230; y < 1060; y += 7 * M) c.fillRect(124, y, 8, 3.6 * M);
      c.font = 'bold 74px Arial, sans-serif';
      c.textAlign = 'center';
      for (const [turn, label] of [[0, '36'], [Math.PI, '18']] as const) {
        c.save();
        c.translate(128, 640);
        c.rotate(turn);
        for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) c.fillRect(-100 + i * 27, 545, 13, 78);
        c.fillText(label, 0, 522);
        c.restore();
      }
    }, false),
  });
  runwayMat.userData.shared = true;
  const g = pooled('runway', 1, () => {
    const k = new Kit();
    for (let z = -34; z <= 34; z += 8.5) for (const s of [-1, 1]) {
      k.box('plain', 0.24, 0.3, 0.24, 0x3b3f43, s * 7.5, 0, z);
      k.box('lit', 0.3, 0.22, 0.3, 0xffffff, s * 7.5, 0.3, z);
    }
    k.cyl('plain', 0.09, 0.06, 5, 0xd9d9d4, 11, 2.5, 22);
    [0xe8651a, 0xf2efe6, 0xe8651a, 0xf2efe6].forEach((c, i) => k.cyl('plain', 0.42 - i * 0.06, 0.36 - i * 0.06, 0.65, c, 11.4 + i * 0.63, 4.85 - i * 0.09, 22, 'x', 10));
    return k.build();
  });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(14, 70).rotateX(-Math.PI / 2), runwayMat);
  strip.position.y = 0.12;
  strip.receiveShadow = true;
  g.add(apron(), strip);
  return g;
}

/** Worn earth around the runway, fraying into the grass. */
function apron(): THREE.Mesh {
  const pos: number[] = [], shore: number[] = [], nor: number[] = [], col: number[] = [], c = new THREE.Color(0x978a68);
  const ring = (k: number): number[][] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * (7 + k * 6), z * (35 + k * 7), k]);
  const a = ring(0), b = ring(1);
  const put = (...pts: number[][]): void => { for (const [x, z, s] of pts) { pos.push(x, 0.04, z); nor.push(0, 1, 0); shore.push(s); col.push(c.r, c.g, c.b); } };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    put(b[i], a[j], b[j], b[i], a[i], a[j]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, soilMat());
  m.receiveShadow = true;
  return m;
}
