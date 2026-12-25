import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surfMat, type Surf } from './materials';
import { TILE_M } from './textures';

export type Face = 'n' | 's' | 'e' | 'w';
const TURN: Record<Face, number> = { s: 0, e: Math.PI / 2, n: Math.PI, w: -Math.PI / 2 };

/** Lay a tile texture on in metres, following walls and roof slopes. */
function metricUv(g: THREE.BufferGeometry): void {
  const p = g.getAttribute('position'), n = g.getAttribute('normal');
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const nx = (n.getX(i) + n.getX(i + 1) + n.getX(i + 2)) / 3;
    const ny = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3;
    const nz = (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / 3;
    const acrossX = Math.abs(nx) > Math.abs(nz);
    for (let k = i; k < i + 3; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      const flat = ny > 0.2;
      uv[k * 2] = (acrossX ? z : x) / TILE_M;
      uv[k * 2 + 1] = (flat ? -(acrossX ? x * Math.sign(nx || 1) : z * Math.sign(nz || 1)) / ny : y) / TILE_M;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/**
 * Collects simple solids and merges them into one mesh per surface, so a
 * detailed building costs only a handful of draw calls.
 */
export class Kit {
  private parts = new Map<Surf, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();

  add(s: Surf, src: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): this {
    const round = src instanceof THREE.CylinderGeometry; // cones included
    const g = src.index ? src.toNonIndexed() : src;
    g.applyMatrix4(this.m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z));
    if (round) {
      const { radiusBottom: r, height: h } = (src as THREE.CylinderGeometry).parameters;
      const uv = g.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * Math.PI * 2 * r) / TILE_M, (uv.getY(i) * h) / TILE_M);
    } else metricUv(g);
    const c = new THREE.Color(color), n = g.getAttribute('position').count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const list = this.parts.get(s) ?? [];
    list.push(g);
    this.parts.set(s, list);
    return this;
  }

  /** Box centred on x, z and standing on y. */
  box(s: Surf, w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0): this {
    return this.add(s, new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, rx, ry, rz);
  }

  /** Cylinder centred on x, y, z along an axis; r1 is the far (top) radius. */
  cyl(s: Surf, r0: number, r1: number, len: number, color: number, x: number, y: number, z: number, axis: 'x' | 'y' | 'z' = 'y', seg = 14): this {
    return this.add(s, new THREE.CylinderGeometry(r1, r0, len, seg), color, x, y, z, axis === 'z' ? -Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0);
  }

  ball(s: Surf, rx: number, ry: number, rz: number, color: number, x: number, y: number, z: number, seg = 12): this {
    const g = new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7));
    g.scale(rx, ry, rz);
    return this.add(s, g, color, x, y, z);
  }

  /** Flat shape in the x/y plane given a thickness in z, centred on z. */
  slab(s: Surf, pts: [number, number][], depth: number, color: number, x = 0, y = 0, z = 0, ry = 0): this {
    const shape = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return this.add(s, g, color, x, y, z, 0, ry);
  }

  /** Pitched roof with its ridge along z (or along x when turned); y is the eaves. */
  gable(s: Surf, w: number, d: number, rise: number, color: number, x: number, y: number, z: number, along: 'z' | 'x' = 'z', over = 0.45): this {
    const half = w / 2, slope = Math.atan2(rise, half), len = Math.hypot(half, rise) + over;
    for (const side of [-1, 1]) {
      const g = new THREE.BoxGeometry(len, 0.2, d + over * 2);
      g.translate(side * (len / 2), 0, 0);
      g.rotateZ(-side * slope);
      this.add(s, g, color, x, y + rise + 0.08, z, 0, along === 'x' ? Math.PI / 2 : 0);
    }
    return this;
  }

  /** The triangular wall that fills a gable. */
  gableWall(s: Surf, w: number, d: number, rise: number, color: number, x: number, y: number, z: number, along: 'z' | 'x' = 'z'): this {
    return this.slab(s, [[-w / 2, 0], [w / 2, 0], [0, rise]], d, color, x, y, z, along === 'x' ? Math.PI / 2 : 0);
  }

  /** Four-sided hipped or pyramid roof. */
  hip(s: Surf, w: number, d: number, rise: number, color: number, x: number, y: number, z: number, over = 0.4): this {
    const a = w / 2 + over, b = d / 2 + over, r = Math.max(0, d - w) / 2, q = Math.max(0, w - d) / 2;
    const A = [-a, 0, b], B = [a, 0, b], C = [a, 0, -b], D = [-a, 0, -b], E = [q, rise, r], F = [-q, rise, -r];
    const G = q > 0 ? [-q, rise, 0] : E, H = q > 0 ? [q, rise, 0] : F;
    const tris = [A, B, G, B, H, G, C, D, H, D, G, H, B, C, H, B, H, H, D, A, G];
    if (r > 0) tris.splice(0, tris.length, A, B, E, C, D, F, B, C, F, B, F, E, D, A, E, D, E, F);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(tris.length * 2), 2));
    g.computeVertexNormals();
    return this.add(s, g, color, x, y, z);
  }

  /** Framed window on a wall whose outer face is at x, z; y is the sill. */
  window(face: Face, x: number, y: number, z: number, w: number, h: number, frame = 0xe9e4d8): this {
    const ry = TURN[face], ox = Math.sin(ry), oz = Math.cos(ry);
    this.box('plain', w + 0.24, h + 0.24, 0.1, frame, x, y - 0.12, z, ry);
    this.box(Math.random() < 0.65 ? 'lit' : 'glass', w, h, 0.1, 0xffffff, x + ox * 0.04, y, z + oz * 0.04, ry);
    this.box('plain', 0.07, h, 0.1, frame, x + ox * 0.07, y, z + oz * 0.07, ry);
    return this.box('plain', w + 0.5, 0.12, 0.3, frame, x + ox * 0.08, y - 0.2, z + oz * 0.08, ry);
  }

  door(face: Face, x: number, z: number, w: number, h: number, color: number): this {
    const ry = TURN[face];
    this.box('plain', w + 0.3, h + 0.15, 0.1, 0xd9d3c4, x, 0, z, ry);
    return this.box('planks', w, h, 0.1, color, x + Math.sin(ry) * 0.05, 0, z + Math.cos(ry) * 0.05, ry);
  }

  /** Merge everything into a group of meshes around a pivot. */
  build(px = 0, py = 0, pz = 0): THREE.Group {
    const group = new THREE.Group();
    group.position.set(px, py, pz);
    for (const [s, list] of this.parts) {
      const geo = mergeGeometries(list)!;
      geo.translate(-px, -py, -pz);
      geo.userData.shared = true;
      const mesh = new THREE.Mesh(geo, surfMat(s));
      mesh.castShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

const pools = new Map<string, THREE.Group[]>();

/** Build up to n variants of a model, then hand out copies that share their geometry. */
export function pooled(key: string, n: number, make: () => THREE.Group): THREE.Group {
  const pool = pools.get(key) ?? [];
  pools.set(key, pool);
  if (pool.length < n) {
    pool.push(make());
    return pool[pool.length - 1].clone();
  }
  return pool[Math.floor(Math.random() * n)].clone();
}

/** Free a model's own geometry and materials, leaving anything shared alone. */
export function disposeGroup(group: THREE.Object3D): void {
  group.traverse((o) => {
    if (o instanceof THREE.Sprite) o.material.dispose();
    if (o instanceof THREE.LineSegments) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    if (!(o instanceof THREE.Mesh)) return;
    if (!o.geometry.userData.shared) o.geometry.dispose();
    if (o instanceof THREE.InstancedMesh) o.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m.userData.shared) m.dispose();
  });
}

/** Blacken a model. Shared materials are copied first so its neighbours stay clean. */
export function char(group: THREE.Object3D, k: number): void {
  const done = new Map<THREE.Material, THREE.Material>();
  const burn = (m: THREE.Material): THREE.Material => {
    let c = done.get(m);
    if (!c) {
      c = m.clone();
      c.userData = {};
      const lit = c as THREE.MeshLambertMaterial;
      lit.color?.multiplyScalar(k);
      lit.emissive?.set(0);
      done.set(m, c);
    }
    return c;
  };
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.material = Array.isArray(o.material) ? o.material.map(burn) : burn(o.material);
  });
}
