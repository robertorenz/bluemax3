import * as THREE from 'three';
import { floraMat } from './materials';

/** Plants, rocks and livestock, each merged into one small geometry and drawn as instances. */

const R = Math.random;
const V3 = THREE.Vector3;

class Sprout {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private c = new THREE.Color();

  private vert(p: THREE.Vector3, n: THREE.Vector3, u: number, v: number, color: number, shade: number): void {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.uv.push(u, v);
    this.c.setHex(color).multiplyScalar(shade);
    this.col.push(this.c.r, this.c.g, this.c.b);
  }

  /** Copy a solid in, textured from the solid middle of the leaf clump. */
  solid(g: THREE.BufferGeometry, color: number, lo = 1, hi = 1, tip?: number): this {
    const s = g.index ? g.toNonIndexed() : g;
    const p = s.getAttribute('position'), n = s.getAttribute('normal');
    s.computeBoundingBox();
    const { min, max } = s.boundingBox!;
    for (let i = 0; i < p.count; i++) {
      const v = new V3().fromBufferAttribute(p, i);
      const t = (v.y - min.y) / (max.y - min.y || 1);
      const c = tip !== undefined ? new THREE.Color(color).lerp(new THREE.Color(tip), t * t).getHex() : color;
      this.vert(v, new V3().fromBufferAttribute(n, i), 0.38 + 0.24 * Math.abs((v.x * 0.37 + v.z * 0.21) % 1), 0.38 + 0.24 * Math.abs((v.y * 0.31) % 1), c, lo + (hi - lo) * t);
    }
    return this;
  }

  trunk(r0: number, r1: number, h: number, color: number, x = 0, y = 0, z = 0, rz = 0, seg = 5): this {
    const g = new THREE.CylinderGeometry(r1, r0, h, seg, 1, true);
    g.translate(0, h / 2, 0);
    g.rotateZ(rz);
    g.translate(x, y, z);
    return this.solid(g, color, 0.8, 1);
  }

  /** Lumpy ball, darker underneath. */
  lump(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, rough = 0.16, detail = 0, lo = 0.5, hi = 1): this {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      const v = new V3().fromBufferAttribute(p, i);
      n.setXYZ(i, v.x, v.y, v.z);
      // Same jitter for coincident corners, so the skin stays closed.
      const k = 1 + rough * Math.sin(v.x * 5.1 + x * 3) * Math.cos(v.z * 4.7 + v.y * 3.9 + z);
      p.setXYZ(i, x + v.x * rx * k, y + v.y * ry * k, z + v.z * rz * k);
    }
    return this.solid(g, color, lo, hi);
  }

  /** Leaf clumps scattered over a crown, shaded as if part of one round mass. */
  leaves(n: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, size: number, color: number): this {
    for (let i = 0; i < n; i++) {
      // Even spread over the ball
      const v = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + R() * 0.5, s = Math.sqrt(1 - v * v);
      const dir = new V3(Math.cos(a) * s, v, Math.sin(a) * s);
      const c = new V3(x + dir.x * rx, y + dir.y * ry, z + dir.z * rz);
      const face = dir.clone().add(new V3(R() - 0.5, R() - 0.2, R() - 0.5)).normalize();
      const u = new V3(R() - 0.5, R() - 0.5, R() - 0.5).cross(face).normalize();
      const w = face.clone().cross(u);
      const h = size * (0.75 + R() * 0.5);
      const shade = 0.62 + 0.24 * (dir.y + 1) + R() * 0.12;
      const q = (su: number, sw: number): void => {
        const p = c.clone().addScaledVector(u, su * h).addScaledVector(w, sw * h);
        const nrm = p.clone().sub(new V3(x, y - ry * 0.3, z)).normalize();
        this.vert(p, nrm, su * 0.5 + 0.5, sw * 0.5 + 0.5, color, shade);
      };
      q(-1, -1); q(1, -1); q(1, 1); q(-1, -1); q(1, 1); q(-1, 1);
    }
    return this;
  }

  /** Drooping, jagged tier of a conifer. */
  tier(y: number, r: number, h: number, color: number, snow: number): this {
    const n = 7, top = new V3(0, y + h, 0);
    const rim = Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 0.68 : 1 + (R() - 0.5) * 0.2;
      return new V3(Math.cos(a) * r * k, y - (i % 2 ? 0 : h * 0.14), Math.sin(a) * r * k);
    });
    const white = new THREE.Color(0xeef3f6);
    rim.forEach((p, i) => {
      const q = rim[(i + 1) % rim.length];
      const nrm = (v: THREE.Vector3): THREE.Vector3 => new V3(v.x, r * 0.55, v.z).normalize();
      // Snow lies thick near the trunk and thins to green at the bough ends.
      const tip = new THREE.Color(color).lerp(white, snow * 0.3).getHex(), crown = new THREE.Color(color).lerp(white, snow).getHex();
      this.vert(top, new V3(p.x + q.x, r, p.z + q.z).normalize(), 0.5, 0.6, crown, snow ? 1.05 : 0.8);
      this.vert(q, nrm(q), 0.6, 0.4, i % 2 ? tip : color, i % 2 ? 1.12 : 0.6);
      this.vert(p, nrm(p), 0.4, 0.4, i % 2 ? color : tip, i % 2 ? 0.6 : 1.12);
    });
    return this;
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.userData.shared = true;
    return g;
  }
}

const BARK = 0x5b4632;
const box = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

function oak(leaf: number, w: number, h: number): Sprout {
  const s = new Sprout().trunk(0.42, 0.26, h * 0.5, BARK);
  s.lump(0, h * 0.62, 0, w * 0.82, h * 0.3, w * 0.82, leaf, 0.2, 0, 0.35, 0.75);
  s.leaves(14, 0, h * 0.64, 0, w * 0.82, h * 0.31, w * 0.82, w * 0.6, leaf);
  return s;
}

function pine(h: number, r: number, leaf: number, snow: number): Sprout {
  const s = new Sprout().trunk(0.3, 0.16, h * 0.3, BARK);
  for (let i = 0; i < 4; i++) s.tier(h * (0.15 + i * 0.2), r * (1 - i * 0.23), h * 0.31, leaf, snow);
  return s;
}

const PROTOS = {
  oakA: () => oak(0x5f8a3c, 3.6, 8.6),
  oakB: () => oak(0x4c7836, 3.1, 7.2),
  oakC: () => oak(0x7a9444, 3.9, 7.8),
  birch: () => new Sprout().trunk(0.17, 0.1, 5.4, 0xdedcd2).lump(0, 5.7, 0, 1.4, 2.1, 1.4, 0x86a653, 0.2, 0, 0.45, 0.8).leaves(12, 0, 5.7, 0, 1.6, 2.4, 1.6, 1.2, 0x9ab765),
  poplar: () => new Sprout().trunk(0.28, 0.18, 2.6, BARK).lump(0, 6.4, 0, 1.0, 4.4, 1.0, 0x4f7a38, 0.14, 0, 0.45, 0.85).leaves(16, 0, 6.3, 0, 1.0, 4.5, 1.0, 0.95, 0x5b8740),
  pineA: () => pine(9.6, 2.7, 0x3d6137, 0),
  pineB: () => pine(7.4, 2.3, 0x46693a, 0),
  snowPineA: () => pine(9.6, 2.7, 0x2f5a3c, 0.8),
  snowPineB: () => pine(7.0, 2.3, 0x35614a, 0.92),
  sequoia: () => {
    const s = new Sprout().trunk(1.25, 0.55, 13, 0x8a4f35, 0, 0, 0, 0, 8);
    for (let i = 0; i < 5; i++) s.lump(Math.sin(i * 2.4) * 0.7, 10 + i * 2.3, Math.cos(i * 2.4) * 0.7, 2.9 - i * 0.42, 1.7, 2.9 - i * 0.42, 0x3c5f33, 0.25, 0, 0.45, 0.9).leaves(7, 0, 10 + i * 2.3, 0, 2.7 - i * 0.4, 1.4, 2.7 - i * 0.4, 1.3, 0x4b7340);
    return s;
  },
  snag: () => new Sprout().trunk(0.3, 0.12, 5.2, 0x7b6a58).trunk(0.11, 0.05, 2.2, 0x7b6a58, 0, 2.6, 0, 0.8).trunk(0.1, 0.04, 1.8, 0x7b6a58, 0, 3.4, 0, -0.9),
  bush: () => new Sprout().lump(0, 0.6, 0, 1.0, 0.75, 1.0, 0x547a38, 0.2, 0, 0.4, 0.8).leaves(8, 0, 0.7, 0, 1.0, 0.7, 1.0, 0.8, 0x628a40),
  scrub: () => new Sprout().leaves(7, 0, 0.4, 0, 0.7, 0.4, 0.7, 0.6, 0x8d8a4e),
  reed: () => new Sprout().leaves(6, 0, 0.6, 0, 0.7, 0.6, 0.7, 0.6, 0x8d9a4c),
  /** Eight metres of hedge along z. */
  hedge: () => {
    const s = new Sprout();
    for (let i = 0; i < 4; i++) s.lump(0, 0.75, -3 + i * 2, 0.85, 0.85, 1.35, 0x49702f, 0.16, 0, 0.4, 0.85);
    return s.leaves(9, 0, 0.95, 0, 0.7, 0.5, 3.7, 0.85, 0x5a813a);
  },
  saguaro: () => {
    const s = new Sprout();
    const green = 0x5f8a4c;
    s.trunk(0.34, 0.3, 4.4, green, 0, 0, 0, 0, 8).lump(0, 4.4, 0, 0.3, 0.3, 0.3, green, 0, 0, 0.95);
    s.trunk(0.17, 0.17, 0.95, green, 0, 1.7, 0, -1.5, 6).trunk(0.2, 0.18, 1.7, green, 0.95, 1.65, 0, 0, 7).lump(0.95, 3.35, 0, 0.18, 0.2, 0.18, green, 0, 0, 0.95);
    return s.trunk(0.16, 0.16, 0.85, green, 0, 2.4, 0, 1.5, 6).trunk(0.18, 0.16, 1.2, green, -0.85, 2.35, 0, 0, 7).lump(-0.85, 3.55, 0, 0.16, 0.18, 0.16, green, 0, 0, 0.95);
  },
  barrel: () => new Sprout().lump(0, 0.5, 0, 0.6, 0.65, 0.6, 0x6a9150, 0.05, 1, 0.6),
  rock: () => new Sprout().lump(0, 0.35, 0, 1.3, 0.85, 1.0, 0x97938a, 0.3, 1, 0.55, 1.05),
  bale: () => new Sprout().solid(new THREE.CylinderGeometry(0.85, 0.85, 1.3, 12).rotateX(Math.PI / 2).translate(0, 0.82, 0), 0xd0ab56, 0.65, 1.05),
  pole: () => new Sprout().trunk(0.13, 0.09, 6.4, 0x6e5a45).solid(box(1.9, 0.12, 0.12, 0, 5.9, 0), 0x6e5a45).solid(box(1.5, 0.12, 0.12, 0, 5.3, 0), 0x6e5a45),
  cow: () => {
    const s = new Sprout().lump(0, 0.95, 0, 0.42, 0.44, 0.95, 0xece7da, 0.06, 1, 0.75, 1.1);
    s.lump(0.13, 1.08, -0.3, 0.34, 0.33, 0.33, 0x2e2a26, 0.1, 1, 0.9).lump(-0.12, 1.06, 0.42, 0.34, 0.34, 0.36, 0x2e2a26, 0.1, 1, 0.9);
    s.lump(0, 0.78, -1.12, 0.17, 0.2, 0.34, 0xe2dccd, 0.05, 0, 0.8).solid(box(0.5, 0.07, 0.12, 0, 0.95, -0.95), 0x2e2a26);
    for (const x of [-0.24, 0.24]) for (const z of [-0.6, 0.6]) s.trunk(0.08, 0.09, 0.65, 0xd9d2c2, x, 0, z);
    return s;
  },
  sheep: () => {
    const s = new Sprout().lump(0, 0.66, 0, 0.4, 0.38, 0.62, 0xf1ede2, 0.12, 1, 0.75, 1.1).lump(0, 0.68, -0.72, 0.13, 0.16, 0.22, 0x37312b, 0, 0, 0.9);
    for (const x of [-0.18, 0.18]) for (const z of [-0.34, 0.34]) s.trunk(0.05, 0.05, 0.4, 0x37312b, x, 0, z);
    return s;
  },
};
export type Plant = keyof typeof PROTOS;
const geos: Partial<Record<Plant, THREE.BufferGeometry>> = {};

/** Fewer plants on phones and tablets. */
export const DENSITY = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 0.45 : 1;

/** Collects plant positions and turns them into one instanced mesh per kind. */
export class Planter {
  private spots = new Map<Plant, number[]>();

  put(kind: Plant, x: number, z: number, y = 0, scale = 0.8 + R() * 0.45, turn = R() * 7, stretch = 1): void {
    const list = this.spots.get(kind) ?? [];
    list.push(x, y, z, scale, turn, stretch);
    this.spots.set(kind, list);
  }

  plant(into: THREE.Group): void {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), c = new THREE.Color();
    for (const [kind, s] of this.spots) {
      const mesh = new THREE.InstancedMesh((geos[kind] ??= PROTOS[kind]().geometry()), floraMat(), s.length / 6);
      const animal = kind === 'cow' || kind === 'sheep' || kind === 'pole';
      for (let i = 0; i < mesh.count; i++) {
        const [x, y, z, k, turn, stretch] = s.slice(i * 6, i * 6 + 6);
        m.compose(new V3(x, y, z), q.setFromAxisAngle(up, turn), new V3(k, k, k * stretch));
        mesh.setMatrixAt(i, m);
        const v = animal ? 1 : 0.78 + R() * 0.42;
        mesh.setColorAt(i, c.setRGB(v * (animal ? 1 : 0.92 + R() * 0.2), v, v * (animal ? 1 : 0.85 + R() * 0.2)));
      }
      mesh.castShadow = kind !== 'scrub' && kind !== 'reed';
      into.add(mesh);
    }
  }
}

/** Drop half the trees and scrub to help a slow computer. Hedges stay, or fields would lose their edges. */
export function thinPlants(group: THREE.Object3D): void {
  for (const m of group.children) if (m instanceof THREE.InstancedMesh && m.geometry !== geos.hedge) m.count = Math.ceil(m.count / 2);
}

/** Remove plants that stand where `hit` (in the group's own coordinates) says something else is. */
export function clearPlants(group: THREE.Object3D, hit: (x: number, z: number) => boolean): void {
  for (const mesh of group.children) {
    if (!(mesh instanceof THREE.InstancedMesh)) continue;
    const a = mesh.instanceMatrix.array;
    let changed = false;
    for (let i = 0; i < a.length; i += 16) {
      if (a[i + 5] !== 0 && hit(a[i + 12], a[i + 14])) {
        a.fill(0, i, i + 12);
        changed = true;
      }
    }
    if (changed) mesh.instanceMatrix.needsUpdate = true;
  }
}
