import * as THREE from 'three';

/** Procedural noise and the tiling surface textures shared by the scenery. */

const hash = (x: number, y: number, s: number): number => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** Smooth value noise in 0..1; px/py make the lattice repeat after that many cells. */
export function noise(x: number, y: number, seed = 0, px = 0, py = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const at = (i: number, j: number): number => hash(px ? mod(i, px) : i, py ? mod(j, py) : j, seed);
  const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

let noiseTex: THREE.DataTexture | null = null;

/** Tiling noise with a mean of one half: R broad, G fine grain, B in between. */
export function noiseTexture(): THREE.DataTexture {
  if (noiseTex) return noiseTex;
  const N = 256;
  const data = new Uint8Array(N * N * 4).fill(255);
  [[4, 5], [32, 3], [12, 4]].forEach(([base, octaves], ch) => {
    const v = new Float32Array(N * N);
    let sum = 0, sq = 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let s = 0, amp = 1;
        for (let o = 0; o < octaves; o++) {
          const f = base << o;
          s += amp * noise((x / N) * f, (y / N) * f, ch * 10 + o, f, f);
          amp *= 0.55;
        }
        v[y * N + x] = s;
        sum += s;
        sq += s * s;
      }
    }
    const mean = sum / v.length, sd = Math.sqrt(sq / v.length - mean * mean);
    v.forEach((s, i) => { data[i * 4 + ch] = Math.max(0, Math.min(255, 127.5 + ((s - mean) / sd) * 46)); });
  });
  noiseTex = new THREE.DataTexture(data, N, N);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.minFilter = THREE.LinearMipmapLinearFilter;
  noiseTex.generateMipmaps = true;
  noiseTex.anisotropy = 8;
  noiseTex.needsUpdate = true;
  return noiseTex;
}

export function canvasTexture(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void, repeat = true): THREE.CanvasTexture {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  paint(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const grey = (v: number, a = 1): string => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
const R = Math.random;

/** Blotches that wrap round the tile edges. */
function mottle(c: CanvasRenderingContext2D, n: number, r: number, lo: number, hi: number, a: number): void {
  for (let i = 0; i < n; i++) {
    const x = R() * 256, y = R() * 256, s = r * (0.4 + R());
    c.fillStyle = grey(lo + R() * (hi - lo), a);
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
      c.beginPath();
      c.ellipse(x + ox, y + oy, s, s * (0.5 + R() * 0.5), 0, 0, 7);
      c.fill();
    }
  }
}

/** Pale tiles, tinted by vertex colour. Each is 256 px square and covers TILE_M metres. */
const PAINTERS = {
  plaster: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(240);
    c.fillRect(0, 0, 256, 256);
    mottle(c, 60, 26, 205, 255, 0.12);
    mottle(c, 260, 3, 170, 235, 0.16);
  },
  brick: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(196);
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) {
      c.fillStyle = grey(205 + R() * 50);
      c.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 13.5);
    }
  },
  stone: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(150);
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) {
      const off = R() * 40;
      for (let x = 0; x < 256;) {
        const w = Math.min(28 + R() * 34, 256 - x);
        c.fillStyle = grey(192 + R() * 60);
        for (const o of [0, -256]) c.fillRect(x + off + o + 1, y * 32 + 1.5, w - 2, 29);
        x += w;
      }
    }
    mottle(c, 120, 6, 140, 250, 0.12);
  },
  tiles: (c: CanvasRenderingContext2D) => {
    c.fillStyle = grey(125);
    c.fillRect(0, 0, 256, 256);
    for (let y = 9; y >= 0; y--) for (let x = -1; x < 12; x++) {
      const px = x * 21.33 + (y % 2) * 10.67, py = y * 25.6;
      c.fillStyle = grey(196 + R() * 58);
      c.beginPath();
      c.roundRect(px + 0.8, py - 4, 19.8, 26.5, [0, 0, 8, 8]);
      c.fill();
    }
    mottle(c, 26, 22, 120, 255, 0.09);
  },
  planks: (c: CanvasRenderingContext2D) => {
    for (let x = 0; x < 12; x++) {
      const v = 200 + R() * 50;
      c.fillStyle = grey(v);
      c.fillRect(x * 21.33, 0, 22, 256);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = grey(v - 35, 0.3);
        c.fillRect(x * 21.33 + R() * 20, R() * 200, 1, 40 + R() * 90);
      }
      c.fillStyle = grey(110);
      c.fillRect(x * 21.33, 0, 1.6, 256);
    }
  },
  metal: (c: CanvasRenderingContext2D) => {
    for (let x = 0; x < 256; x++) {
      c.fillStyle = grey(212 + Math.sin((x / 256) * Math.PI * 2 * 16) * 34);
      c.fillRect(x, 0, 1, 256);
    }
    for (let i = 0; i < 26; i++) {
      c.fillStyle = grey(130, 0.12);
      c.fillRect(R() * 250, R() * 160, 3 + R() * 9, 40 + R() * 90);
    }
    c.fillStyle = grey(120, 0.7);
    for (const y of [0, 128]) c.fillRect(0, y, 256, 2);
  },
};
export type Tile = keyof typeof PAINTERS;
export const TILE_M = 3.6;

const tiles: Partial<Record<Tile, THREE.Texture>> = {};
export const tileTexture = (k: Tile): THREE.Texture => (tiles[k] ??= canvasTexture(256, 256, PAINTERS[k]));

let leafTex: THREE.DataTexture | null = null;

/** A ragged clump of leaves: opaque in the middle, loose leaves at the rim. */
export function leafTexture(): THREE.DataTexture {
  if (leafTex) return leafTex;
  const N = 128;
  const el = document.createElement('canvas');
  el.width = el.height = N;
  const c = el.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < 620; i++) {
    const a = R() * 7, d = Math.pow(R(), 0.62) * N * 0.45;
    c.save();
    c.translate(N / 2 + Math.cos(a) * d, N / 2 + Math.sin(a) * d);
    c.rotate(R() * 7);
    c.fillStyle = grey(150 + R() * 105);
    c.beginPath();
    c.ellipse(0, 0, 5.4, 2.7, 0, 0, 7);
    c.fill();
    c.restore();
  }
  const px = c.getImageData(0, 0, N, N).data;
  // Clear texels keep a leaf shade so the smaller mip levels do not go dark at the rim.
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] < 128) px[i] = px[i + 1] = px[i + 2] = 200;
  leafTex = new THREE.DataTexture(new Uint8Array(px), N, N);
  leafTex.colorSpace = THREE.SRGBColorSpace;
  leafTex.magFilter = THREE.LinearFilter;
  leafTex.minFilter = THREE.LinearMipmapLinearFilter;
  leafTex.generateMipmaps = true;
  leafTex.needsUpdate = true;
  return leafTex;
}
