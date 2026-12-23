import * as THREE from 'three';
import { environment } from '../skins';

/**
 * Metric paint sheets for the scratch-built airframes. A Sheet is an albedo
 * canvas with matching height and roughness/metalness canvases; a Region maps
 * a rectangle of it to real metres on the airframe, so insignia stay round and
 * rib tapes land on the ribs whatever the texture resolution.
 */

type Ctx = CanvasRenderingContext2D;
export type Path = (c: Ctx) => void;

/** What one brush stroke leaves behind on each layer; omitted layers are untouched. */
export interface Ink {
  /** CSS colour for the albedo layer. */
  c?: string;
  /** Relief, 0..1 with 0.5 = the bare surface. */
  h?: number;
  /** Roughness and metalness (painted together). */
  r?: number;
  m?: number;
  /** Opacity on every layer. */
  a?: number;
}

export interface Metric { u0: number; u1: number; v0: number; v1: number }

let seed = 1;
export function reseed(n: number): void { seed = n; }
export const rnd = (): number => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const NOISE = 256;
let noiseEl: HTMLCanvasElement | null = null;
/** A tile of neutral-grey random texels, upscaled for mottling and used 1:1 for grain. */
function noise(): HTMLCanvasElement {
  if (noiseEl) return noiseEl;
  const keep = seed;
  seed = 4242;
  noiseEl = document.createElement('canvas');
  noiseEl.width = noiseEl.height = NOISE;
  const ctx = noiseEl.getContext('2d')!;
  const img = ctx.createImageData(NOISE, NOISE);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rnd() + rnd() - 1) * 127;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  seed = keep;
  return noiseEl;
}

export class Sheet {
  readonly W: number;
  readonly H: number;
  readonly albedo: Ctx;
  readonly height: Ctx;
  readonly rough: Ctx;

  constructor(W: number, H: number) {
    this.W = W;
    this.H = H;
    const make = (fill: string, read = false): Ctx => {
      const el = document.createElement('canvas');
      el.width = W;
      el.height = H;
      const ctx = el.getContext('2d', { willReadFrequently: read })!;
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, W, H);
      return ctx;
    };
    this.albedo = make('#888');
    this.height = make('#808080', true);
    this.rough = make('rgb(0,190,0)');
  }

  /** Claim a rectangle (canvas fractions, top-left origin) and give it metric axes; v runs up. */
  region(x: number, y: number, w: number, h: number, m: Metric): Region {
    return new Region(this, x * this.W, y * this.H, w * this.W, h * this.H, m);
  }

  material(o: { relief?: number; env?: number; cutout?: boolean } = {}): THREE.MeshStandardMaterial {
    const tex = (el: HTMLCanvasElement, srgb: boolean): THREE.CanvasTexture => {
      const t = new THREE.CanvasTexture(el);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };
    const rm = tex(this.rough.canvas, false);
    return new THREE.MeshStandardMaterial({
      map: tex(this.albedo.canvas, true),
      normalMap: tex(this.normals(o.relief ?? 2), false),
      roughnessMap: rm,
      metalnessMap: rm,
      roughness: 1,
      metalness: 1,
      envMap: environment(),
      envMapIntensity: o.env ?? 0.5,
      ...(o.cutout ? { alphaTest: 0.5, side: THREE.DoubleSide } : {}),
    });
  }

  /** Tangent-space normal map from the height layer. */
  private normals(strength: number): HTMLCanvasElement {
    const { W, H } = this;
    const src = this.height.getImageData(0, 0, W, H).data;
    const el = document.createElement('canvas');
    el.width = W;
    el.height = H;
    const ctx = el.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    const d = img.data;
    const k = strength / 255;
    for (let y = 0; y < H; y++) {
      const row = y * W;
      const up = (y > 0 ? y - 1 : y) * W;
      const dn = (y < H - 1 ? y + 1 : y) * W;
      for (let x = 0; x < W; x++) {
        const l = x > 0 ? x - 1 : x;
        const r = x < W - 1 ? x + 1 : x;
        const dx = (src[(row + l) * 4] - src[(row + r) * 4]) * k;
        const dy = (src[(dn + x) * 4] - src[(up + x) * 4]) * k;
        const inv = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
        const i = (row + x) * 4;
        d[i] = dx * inv + 127.5;
        d[i + 1] = dy * inv + 127.5;
        d[i + 2] = inv + 127.5;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return el;
  }
}

export class Region {
  constructor(
    readonly sheet: Sheet,
    readonly x: number, readonly y: number, readonly w: number, readonly h: number,
    readonly m: Metric,
  ) {}

  /** Texture coordinate of a metric point. */
  uv(u: number, v: number): [number, number] {
    const { m } = this;
    const px = this.x + ((u - m.u0) / (m.u1 - m.u0)) * this.w;
    const py = this.y + ((m.v1 - v) / (m.v1 - m.v0)) * this.h;
    return [px / this.sheet.W, 1 - py / this.sheet.H];
  }

  private on(ctx: Ctx, metric: boolean, fn: (c: Ctx) => void): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.x, this.y, this.w, this.h);
    ctx.clip();
    if (metric) {
      const { m } = this;
      const sx = this.w / (m.u1 - m.u0);
      const sy = this.h / (m.v1 - m.v0);
      ctx.transform(sx, 0, 0, -sy, this.x - m.u0 * sx, this.y + m.v1 * sy);
    }
    ctx.beginPath();
    fn(ctx);
    ctx.restore();
  }

  private layers(ink: Ink, fn: (c: Ctx, style: string) => void, metric = true): void {
    const go = (ctx: Ctx, style: string) => this.on(ctx, metric, (c) => {
      c.globalAlpha = ink.a ?? 1;
      fn(c, style);
    });
    if (ink.c) go(this.sheet.albedo, ink.c);
    if (ink.h != null) { const g = Math.round(ink.h * 255); go(this.sheet.height, `rgb(${g},${g},${g})`); }
    if (ink.r != null) go(this.sheet.rough, `rgb(0,${Math.round(ink.r * 255)},${Math.round((ink.m ?? 0) * 255)})`);
  }

  fill(path: Path, ink: Ink): void {
    this.layers(ink, (c, s) => { path(c); c.fillStyle = s; c.fill(); });
  }

  line(path: Path, width: number, ink: Ink): void {
    this.layers(ink, (c, s) => { path(c); c.strokeStyle = s; c.lineWidth = width; c.stroke(); });
  }

  rect(u0: number, v0: number, u1: number, v1: number, ink: Ink): void {
    this.fill((c) => c.rect(Math.min(u0, u1), Math.min(v0, v1), Math.abs(u1 - u0), Math.abs(v1 - v0)), ink);
  }

  base(ink: Ink): void {
    this.layers(ink, (c, s) => { c.fillStyle = s; c.fillRect(this.x, this.y, this.w, this.h); }, false);
  }

  /** Cut a hole (the material needs `cutout`). */
  hole(path: Path): void {
    this.on(this.sheet.albedo, true, (c) => {
      c.globalCompositeOperation = 'destination-out';
      path(c);
      c.fill();
    });
  }

  /** Soft, cloudy tone variation: each octave is a cell size in metres and a strength. */
  mottle(octaves: [number, number][]): void {
    const n = noise();
    const spanU = Math.abs(this.m.u1 - this.m.u0);
    const spanV = Math.abs(this.m.v1 - this.m.v0);
    for (const [cell, amp] of octaves) {
      const sw = Math.min(NOISE, Math.max(2, spanU / cell));
      const sh = Math.min(NOISE, Math.max(2, spanV / cell));
      const sx = rnd() * (NOISE - sw);
      const sy = rnd() * (NOISE - sh);
      this.on(this.sheet.albedo, false, (c) => {
        c.globalCompositeOperation = 'soft-light';
        c.globalAlpha = amp;
        c.imageSmoothingQuality = 'high';
        c.drawImage(n, sx, sy, sw, sh, this.x, this.y, this.w, this.h);
      });
    }
  }

  /** Pixel-level weave or grain in colour and relief. */
  grain(amp: number, relief = 0): void {
    const go = (ctx: Ctx, a: number) => this.on(ctx, false, (c) => {
      c.globalCompositeOperation = 'soft-light';
      c.globalAlpha = a;
      c.fillStyle = c.createPattern(noise(), 'repeat')!;
      c.fillRect(this.x, this.y, this.w, this.h);
    });
    go(this.sheet.albedo, amp);
    if (relief > 0) go(this.sheet.height, relief);
  }

  /** A stain that starts dense at (u, v) and fades out over (du, dv), `w` metres wide. */
  stain(u: number, v: number, du: number, dv: number, w: number, rgb: string, a: number): void {
    const len = Math.hypot(du, dv);
    const nx = -dv / len, ny = du / len;
    this.on(this.sheet.albedo, true, (c) => {
      const q = a / 5;
      const g = c.createLinearGradient(u, v, u + du, v + dv);
      g.addColorStop(0, `rgba(${rgb},0)`);
      g.addColorStop(0.08, `rgba(${rgb},${q})`);
      g.addColorStop(0.4, `rgba(${rgb},${q * 0.5})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      // Nested wedges build a soft-edged streak without a blur filter.
      for (let i = 0; i < 6; i++) {
        const k = w * (0.25 + i * 0.25);
        c.beginPath();
        c.moveTo(u + nx * k * 0.35, v + ny * k * 0.35);
        c.lineTo(u + du + nx * k, v + dv + ny * k);
        c.lineTo(u + du - nx * k, v + dv - ny * k);
        c.lineTo(u - nx * k * 0.35, v - ny * k * 0.35);
        c.fill();
      }
    });
  }

  /** Lettering centred at (u, v), `size` metres tall; reads correctly on mirrored regions. */
  text(s: string, u: number, v: number, size: number, color: string, font = 'bold 100px "Arial Narrow", Arial, sans-serif'): void {
    const mirrored = this.m.u1 < this.m.u0;
    this.on(this.sheet.albedo, true, (c) => {
      c.translate(u, v);
      c.scale((mirrored ? -1 : 1) * (size / 72), -size / 72);
      c.font = font;
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.fillStyle = color;
      c.fillText(s, 0, 36);
    });
  }

  // ---------------------------------------------------------------- finishes

  /** Fabric over ribs: a sewn tape along each rib, with the cloth dipping between them. */
  ribTapes(at: number[], v0: number, v1: number, tape: string, width = 0.032): void {
    for (const u of at) {
      this.rect(u - width * 1.7, v0, u + width * 1.7, v1, { c: '#000', a: 0.05 });
      this.rect(u - width / 2, v0, u + width / 2, v1, { c: tape, a: 0.5, h: 0.6 });
      this.rect(u - width / 7, v0, u + width / 7, v1, { h: 0.68 });
      this.rect(u + width / 2, v0, u + width * 0.7, v1, { c: '#1a1409', a: 0.22 });
    }
  }

  /** A seam between metal or ply panels. */
  seam(path: Path, ink = 'rgba(15,13,10,0.75)'): void {
    this.line(path, 0.009, { c: ink, h: 0.3 });
  }

  /** Fastener heads at a spacing along a straight run. */
  screws(u0: number, v0: number, u1: number, v1: number, gap = 0.07, color = 'rgba(30,28,24,0.7)'): void {
    const n = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / gap));
    this.fill((c) => {
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n, v = v0 + ((v1 - v0) * i) / n;
        c.moveTo(u + 0.006, v);
        c.arc(u, v, 0.006, 0, Math.PI * 2);
      }
    }, { c: color, h: 0.66 });
  }

  /** Engine-turned aluminium: overlapping burnished swirls, as on Fokker's cowlings. */
  swirls(pitch: number): void {
    const { m } = this;
    const lo = Math.min(m.u0, m.u1), hi = Math.max(m.u0, m.u1);
    let odd = 0;
    for (let v = m.v0; v < m.v1 + pitch; v += pitch * 0.78) {
      odd ^= 1;
      for (let u = lo + (odd * pitch) / 2; u < hi + pitch; u += pitch) {
        const a0 = rnd() * Math.PI * 2;
        const r = pitch * (0.56 + rnd() * 0.08);
        this.fill((c) => c.arc(u, v, r, 0, Math.PI * 2), { c: '#b9bbb9', r: 0.45, m: 0.72, a: 0.6 });
        for (let i = 0; i < 4; i++) {
          const q = r * (0.25 + i * 0.22);
          this.line((c) => c.arc(u, v, q, a0 + i * 0.5, a0 + i * 0.5 + 2.4), pitch * 0.09, { c: '#eceeea', r: 0.3, m: 0.72, a: 0.5 });
          this.line((c) => c.arc(u, v, q + pitch * 0.07, a0 + 3 + i * 0.4, a0 + 5 + i * 0.4), pitch * 0.07, { c: '#8b8e8e', r: 0.55, m: 0.72, a: 0.45 });
        }
      }
    }
  }

  /** Varnished plywood grain running along u. */
  plywood(u0: number, v0: number, u1: number, v1: number, base: string): void {
    this.rect(u0, v0, u1, v1, { c: base, r: 0.42, m: 0 });
    for (let i = 0; i < 90; i++) {
      const v = v0 + rnd() * (v1 - v0);
      const amp = 0.01 + rnd() * 0.02, ph = rnd() * 6;
      this.line((c) => {
        c.moveTo(u0, v);
        for (let k = 1; k <= 8; k++) c.lineTo(u0 + ((u1 - u0) * k) / 8, v + Math.sin(ph + k * 0.9) * amp);
      }, 0.003 + rnd() * 0.006, { c: rnd() < 0.6 ? '#2c1507' : '#d59a5c', a: 0.1 + rnd() * 0.14 });
    }
  }

  // ---------------------------------------------------------------- insignia

  /** 1915-16 iron cross with flared arms on its white field. */
  ironCross(u: number, v: number, r: number, field: 'square' | 'outline' = 'square'): void {
    const flare = (k: number, grow: number): Path => (c) => {
      const L = r * k + grow, w0 = r * 0.13 * k + grow * 0.6, w1 = r * 0.46 * k + grow;
      const arm = (cos: number, sin: number, first: boolean) => {
        const p = (a: number, b: number): [number, number] => [u + a * cos - b * sin, v + a * sin + b * cos];
        if (first) c.moveTo(...p(w0, -w0)); else c.lineTo(...p(w0, -w0));
        c.quadraticCurveTo(...p(L * 0.62, -w0 * 1.25), ...p(L, -w1));
        c.lineTo(...p(L, w1));
        c.quadraticCurveTo(...p(L * 0.62, w0 * 1.25), ...p(w0, w0));
      };
      arm(1, 0, true); arm(0, 1, false); arm(-1, 0, false); arm(0, -1, false);
      c.closePath();
    };
    if (field === 'square') this.rect(u - r * 1.12, v - r * 1.12, u + r * 1.12, v + r * 1.12, { c: '#ebe5d4', a: 0.95 });
    else this.fill(flare(1, r * 0.09), { c: '#ebe5d4' });
    this.fill(flare(1, 0), { c: '#1b1a1c', a: 0.95 });
  }

  /** Roundel, outer ring first: RFC / RNAS colours by default, with the narrow white outline used over PC10. */
  roundel(u: number, v: number, r: number, outline = true, colors = ['#243a6b', '#e9e4d6', '#a8301f']): void {
    const disc = (k: number, col: string) => this.fill((c) => c.arc(u, v, r * k, 0, Math.PI * 2), { c: col });
    if (outline) disc(1.07, '#e4dfd0');
    colors.forEach((c, i) => disc([1, 0.66, 0.33][i], c));
  }
}
