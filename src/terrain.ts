import * as THREE from 'three';
import { DENSITY, Planter, type Plant } from './scenery/flora';
import { groundMat, waterMat } from './scenery/materials';
import { noise } from './scenery/textures';

export const CHUNK_D = 240; // depth (z) of one terrain chunk
export const CHUNK_COUNT = 4;
/** How far the player can roam either side of the middle; the land is level a little beyond this. */
export const LATERAL_RANGE = 200;
const CHUNK_W = 1520;
const COLS = 38;
const ROWS = 8;
const PERIOD = 8; // noise cells per chunk depth

/** Landscape regions the world drifts between as you fly. */
export type Biome = 'farmland' | 'forest' | 'meadow' | 'steppe' | 'alpine' | 'coast' | 'ocean';

const R = Math.random;
const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const pick = <T>(a: readonly T[]): T => a[Math.floor(R() * a.length)];

/** Ground colours (low to high noise) and how high the far country rises, in metres. */
const LAND: Record<Biome, { ground: number[]; relief: number }> = {
  farmland: { ground: [0x5f8a3e, 0x74984a, 0x8aa352], relief: 34 },
  forest: { ground: [0x3f5f2c, 0x4d6c34, 0x64793c], relief: 52 },
  meadow: { ground: [0x679440, 0x7ba54c, 0x95b25a], relief: 36 },
  steppe: { ground: [0xa98f5c, 0xbca268, 0xc9ad76], relief: 58 },
  alpine: { ground: [0xd3dde4, 0xe6ecf0, 0xf3f6f8], relief: 150 },
  coast: { ground: [0x668f43, 0x7c9d4e, 0x93a75b], relief: 30 },
  ocean: { ground: [0x668f43, 0x7c9d4e, 0x93a75b], relief: 0 },
};
/** Crops: colour, row spacing in metres (0 = none), row strength. */
const CROPS: [number, number, number][] = [
  [0xc9a950, 1.7, 0.09], [0xbd9641, 1.7, 0.1], [0xd2b765, 2.6, 0.13], // wheat, barley, stubble
  [0x5f8f3b, 2.2, 0.2], [0x4d7f3a, 1.9, 0.22], [0x7ea348, 2.6, 0.13], // greens
  [0x74994a, 0, 0], [0x688f42, 0, 0], [0x85a354, 0, 0], // pasture
  [0x86643f, 2.4, 0.24], [0x75563a, 2.0, 0.24], // ploughed
  [0xd9c02f, 0, 0], // rape in flower
];
const GREENS = CROPS.slice(3, 9);
const SAND = 0xd8c48f, WET = 0xa08a5c, CLIFF: Record<string, number> = { alpine: 0x7c838a, steppe: 0xa8653f };

/** Height of the far hills for one biome. Level across the width the player can roam. */
function hills(b: Biome, x: number, z: number, win: number, seed: number): number {
  const ramp = smooth(LATERAL_RANGE + 25, LATERAL_RANGE + 310, Math.abs(x));
  if (!ramp) return 0;
  const side = x < 0 ? 31 : 77;
  let n = noise(Math.abs(x) * 0.012, 0.5, side) * (1 - win * 0.75) + win * 0.75 * noise(x * 0.011 + seed, z * 0.012 + seed, side);
  if (b === 'alpine') n = n * 0.7 + win * 0.42 * (1 - Math.abs(noise(x * 0.022 + seed, z * 0.024, 5) * 2 - 1));
  let h = ramp * LAND[b].relief * (0.22 + n);
  if (b === 'steppe') { // stepped mesas
    const s = h / 12;
    h = 12 * (Math.floor(s) + smooth(0.55, 0.92, s - Math.floor(s)));
  }
  return h;
}

/**
 * One terrain chunk. `prev` is the biome of the chunk in front of the camera
 * side: colours, hills and the shoreline all start from it at the near edge,
 * so regions flow into each other. The chunk's `userData.shore(z)` gives the
 * x of the waterline.
 */
export function makeChunk(biome: Biome = 'farmland', prev: Biome = biome): THREE.Group {
  const group = new THREE.Group();
  const seed = 100 + Math.floor(R() * 5000);
  const near = (z: number): number => (CHUNK_D / 2 - z) / CHUNK_D; // 0 at the near edge, 1 at the far one
  const window_ = (z: number): number => Math.cos((z / CHUNK_D) * Math.PI) ** 2; // 0 at both edges

  const edge = (b: Biome): number => (b === 'coast' ? -62 : b === 'ocean' ? 900 : -920);
  const shore = (z: number): number =>
    mix(edge(prev), edge(biome), smooth(0, 1, near(z))) + Math.sin((z / CHUNK_D) * Math.PI * 2) * 13 + Math.sin((z / CHUNK_D) * Math.PI * 6) * 5;
  const wet = [biome, prev].some((b) => b === 'coast' || b === 'ocean');
  group.userData.shore = shore;
  group.userData.biome = biome;

  const height = (x: number, z: number): number => {
    const win = window_(z);
    let h = hills(biome, x, z, win, seed);
    if (prev !== biome) h = mix(hills(prev, x, z, win, seed), h, smooth(0, 1, near(z)));
    if (wet) {
      const inland = x - shore(z);
      if (inland < 0) return Math.max(-4, inland * 0.12);
      if (x < 0 || biome === 'ocean' || prev === 'ocean') h *= smooth(0, 160, inland);
    }
    return h;
  };

  /** Noise that joins up at the chunk edges but differs from chunk to chunk in between. */
  const drift = (x: number, z: number, s: number): number => {
    const u = x / (CHUNK_D / PERIOD), v = z / (CHUNK_D / PERIOD), w = window_(z);
    return noise(u, v, s, 0, PERIOD) * (1 - w) + noise(u, v, seed + s) * w;
  };
  const biomeAt = (x: number, z: number): Biome => (smooth(0.02, 0.5, near(z) + (drift(x, z, 3) - 0.5) * 0.3) > 0.5 ? biome : prev);

  const ca = new THREE.Color(), cb = new THREE.Color();
  const grass = (b: Biome, x: number, z: number, h: number, slope: number, out: THREE.Color): THREE.Color => {
    const g = LAND[b].ground, n = drift(x, z, 1) * 0.65 + drift(x * 2.3, z, 2) * 0.35;
    out.setHex(g[0]).lerp(cb.setHex(g[1]), smooth(0.2, 0.5, n)).lerp(cb.setHex(g[2]), smooth(0.5, 0.85, n));
    if (b === 'alpine' || b === 'steppe') out.lerp(cb.setHex(CLIFF[b]), smooth(b === 'alpine' ? 0.5 : 0.35, 0.95, slope));
    else if (h > 4) out.lerp(cb.setHex(0x4c6a35), smooth(4, 26, h) * 0.55);
    return out;
  };
  const tint = new THREE.Color();
  const colorAt = (x: number, z: number, h: number, slope: number): THREE.Color => {
    const t = prev === biome ? 1 : smooth(0, 0.5, near(z) + (drift(x, z, 3) - 0.5) * 0.3 * window_(z));
    grass(biome, x, z, h, slope, ca);
    if (t < 1) ca.lerp(grass(prev, x, z, h, slope, tint), 1 - t);
    if (wet) {
      const inland = x - shore(z) + (drift(x, z, 4) - 0.5) * 8;
      ca.lerp(cb.setHex(SAND), 1 - smooth(9, 17, inland)).lerp(cb.setHex(WET), 1 - smooth(-2, 4, inland));
    }
    return ca;
  };

  const pos: number[] = [], nor: number[] = [], col: number[] = [], plot: number[] = [], cell: number[] = [], kind: number[] = [], idx: number[] = [];
  const plants = new Planter();

  // Jittered field corners; the chunk's own edges stay straight so chunks tile.
  const cw = CHUNK_W / COLS, cd = CHUNK_D / ROWS;
  const corner: [number, number][][] = [];
  for (let r = 0; r <= ROWS; r++) {
    corner[r] = [];
    for (let c = 0; c <= COLS; c++) {
      corner[r][c] = [
        -CHUNK_W / 2 + c * cw + (c > 0 && c < COLS ? (R() - 0.5) * cw * 0.5 : 0) * (r > 0 && r < ROWS ? 1 : 0),
        -CHUNK_D / 2 + r * cd + (r > 0 && r < ROWS ? (R() - 0.5) * cd * 0.5 : 0),
      ];
    }
  }

  const hedge = (a: [number, number], b: [number, number]): void => {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 8));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = a[0] + dx * t, z = a[1] + dz * t;
      plants.put('hedge', x, z, height(x, z) - 0.05, 0.85 + R() * 0.3, Math.atan2(dx, dz), len / n / 8);
      if (R() < 0.17) plants.put(pick<Plant>(['oakA', 'oakB', 'oakC', 'poplar']), x, z, height(x, z), 0.7 + R() * 0.5);
    }
  };

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const A = corner[r][c], B = corner[r][c + 1], C = corner[r + 1][c + 1], D = corner[r + 1][c];
      const mx = (A[0] + B[0] + C[0] + D[0]) / 4, mz = (A[1] + B[1] + C[1] + D[1]) / 4;
      const b = biomeAt(mx, mz);
      const inland = wet ? mx - shore(mz) : 999;
      const farmed = (b === 'farmland' || b === 'coast') && inland > 44 && Math.abs(mx) < 620;
      // Mostly green wherever the player can fly: tan and brown planes vanish against wheat and ploughland.
      const crop = farmed ? pick(Math.abs(mx) < LATERAL_RANGE + 50 && R() < 0.8 ? GREENS : CROPS) : null;
      const k = b === 'alpine' ? 2 : b === 'meadow' ? 1 : 0;
      const n = Math.abs(mx) > LATERAL_RANGE || inland < 60 ? 5 : 2;
      const first = pos.length / 3;
      const along = R() < 0.5, turn = (along ? Math.atan2(D[0] - A[0], D[1] - A[1]) : Math.atan2(B[0] - A[0], B[1] - A[1])) + Math.PI / 2;
      const f = crop && crop[1] ? (Math.PI * 2) / crop[1] : 0;
      const shade = 0.93 + R() * 0.14;
      for (let j = 0; j <= n; j++) {
        for (let i = 0; i <= n; i++) {
          const u = i / n, v = j / n;
          const x = mix(mix(A[0], B[0], u), mix(D[0], C[0], u), v), z = mix(mix(A[1], B[1], u), mix(D[1], C[1], u), v);
          const h = height(x, z);
          const gx = (height(x + 2, z) - height(x - 2, z)) / 4, gz = (height(x, z + 2) - height(x, z - 2)) / 4;
          const l = 1 / Math.hypot(gx, 1, gz);
          pos.push(x, h, z);
          nor.push(-gx * l, l, -gz * l);
          const t = crop ? tint.setHex(crop[0]).multiplyScalar(shade) : colorAt(x, z, h, Math.hypot(gx, gz));
          col.push(t.r, t.g, t.b);
          plot.push(Math.sin(turn) * f, Math.cos(turn) * f, crop ? crop[2] : 0, crop ? 1 : 0);
          cell.push(u * cw, (1 - u) * cw, v * cd, (1 - v) * cd);
          kind.push(k);
          if (i < n && j < n) {
            const a = first + j * (n + 1) + i;
            idx.push(a, a + n + 1, a + n + 2, a, a + n + 2, a + 1);
          }
        }
      }
      if (farmed) {
        const hedged = Math.abs(mx) < LATERAL_RANGE ? 0.2 : 0.38; // fewer behind the action
        if (R() < hedged) hedge(A, B);
        if (R() < hedged) hedge(A, D);
        if (crop && crop[0] === 0xd2b765) { // bales left on the stubble
          for (let i = 0; i < 7; i++) {
            const x = mix(A[0], C[0], 0.2 + R() * 0.6), z = mix(A[1], C[1], 0.2 + R() * 0.6);
            plants.put('bale', x, z, height(x, z), 0.95 + R() * 0.2);
          }
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  const set = (name: string, a: number[], size: number): unknown => geo.setAttribute(name, new THREE.Float32BufferAttribute(a, size));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('aPlot', plot, 4); set('aCell', cell, 4); set('aKind', kind, 1);
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, groundMat());
  mesh.receiveShadow = true;
  group.add(mesh);

  if (wet) group.add(sea(shore));
  sow(plants, biomeAt, height, (x, z) => !wet || x > shore(z) + 14);
  plants.plant(group);
  return group;
}

/** Sea from the shoreline out to the west edge. */
function sea(shore: (z: number) => number): THREE.Mesh {
  const pos: number[] = [], nor: number[] = [], shoreness: number[] = [], idx: number[] = [];
  const out = [0, 5, 14, 40, 0], near = [1, 0.8, 0.5, 0, 0];
  const n = 24, w = out.length;
  for (let j = 0; j <= n; j++) {
    const z = CHUNK_D * (j / n - 0.5);
    out.forEach((d, i) => {
      pos.push(i === w - 1 ? -1160 : shore(z) - d, 0.2, z);
      nor.push(0, 1, 0);
      shoreness.push(near[i]);
      if (i < w - 1 && j < n) {
        const a = j * w + i;
        idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w);
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shoreness, 1));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, waterMat());
  m.receiveShadow = true;
  return m;
}

const TREES: Record<Biome, { kinds: Plant[]; count: number; clump: number }> = {
  farmland: { kinds: ['oakA', 'oakB', 'oakC', 'oakA', 'poplar', 'birch', 'bush'], count: 420, clump: 0.62 },
  forest: { kinds: ['pineA', 'pineB', 'pineA', 'oakA', 'oakB', 'pineB', 'birch', 'bush', 'snag'], count: 2100, clump: 0.3 },
  meadow: { kinds: ['oakA', 'oakC', 'birch', 'birch', 'bush', 'bush'], count: 260, clump: 0.66 },
  steppe: { kinds: ['saguaro', 'scrub', 'scrub', 'barrel', 'scrub', 'rock', 'saguaro'], count: 460, clump: 0.3 },
  alpine: { kinds: ['snowPineA', 'snowPineB', 'snowPineA', 'snowPineB', 'rock'], count: 620, clump: 0.52 },
  coast: { kinds: ['oakA', 'oakC', 'poplar', 'bush', 'bush', 'pineB'], count: 340, clump: 0.6 },
  ocean: { kinds: ['bush'], count: 0, clump: 1 },
};

/** Woods, scrub and livestock. Trees gather into woods, thinner with wide glades where the player flies and the targets are. */
function sow(
  plants: Planter, biomeAt: (x: number, z: number) => Biome,
  height: (x: number, z: number) => number, dry: (x: number, z: number) => boolean,
): void {
  const seed = Math.floor(R() * 5000);
  const spot = (): [number, number] => {
    const x = (R() < 0.5 ? -1 : 1) * 720 * Math.pow(R(), 1.25);
    return [x, (R() - 0.5) * CHUNK_D];
  };
  for (let i = 0; i < 3700 * DENSITY; i++) {
    const [x, z] = spot();
    const t = TREES[biomeAt(x, z)];
    if (i >= t.count * DENSITY * 2.4 || !dry(x, z)) continue;
    const open = 1 - smooth(LATERAL_RANGE - 20, LATERAL_RANGE + 60, Math.abs(x));
    if (noise(x * 0.021 + seed, z * 0.021, 9) < mix(t.clump, Math.max(t.clump, 0.56), open)) continue;
    const h = height(x, z), slope = Math.abs(height(x + 3, z) - height(x - 3, z)) / 6;
    if (slope > 0.75) continue;
    plants.put(pick(t.kinds), x, z, h - 0.1, 0.75 + R() * 0.55);
  }

  const zMid = (R() - 0.5) * 120, xMid = (R() < 0.5 ? -1 : 1) * (60 + R() * 180);
  const home = biomeAt(xMid, zMid);
  if ((home === 'forest' || home === 'farmland' || home === 'meadow') && R() < 0.25) {
    for (let i = 0; i < 5; i++) plants.put('sequoia', xMid + (R() - 0.5) * 26, zMid + (R() - 0.5) * 26, height(xMid, zMid), 0.8 + R() * 0.3);
  }

  const herds = { meadow: 4, farmland: 3, coast: 1, steppe: 2, forest: 0, alpine: 0, ocean: 0 }[biomeAt(0, 0)];
  for (let h = 0; h < herds; h++) {
    const animal: Plant = R() < 0.45 ? 'sheep' : 'cow';
    const hx = (R() < 0.5 ? -1 : 1) * R() * LATERAL_RANGE, hz = (R() - 0.5) * (CHUNK_D - 40);
    if (!dry(hx - 10, hz)) continue;
    for (let i = 5 + Math.floor(R() * 7); i > 0; i--) plants.put(animal, hx + (R() - 0.5) * 22, hz + (R() - 0.5) * 18, 0, 0.95 + R() * 0.3);
  }
}
