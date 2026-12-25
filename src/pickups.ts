import * as THREE from 'three';

/** What a crate on a parachute gives to whoever flies through it. */
export type Prize = 'life' | 'special' | 'double' | 'supplies';

const LOOK: Record<Prize, { mark: string; color: string }> = {
  life: { mark: '+1', color: '#4f8f45' },
  special: { mark: '★', color: '#c97a1c' },
  double: { mark: '×2', color: '#3b76a8' },
  supplies: { mark: 'FUEL', color: '#b0423a' },
};
const SINK = 3.2, DRIFT = 46, LOWEST = 7.5, REACH = 7;

const faces = new Map<Prize, THREE.MeshLambertMaterial>();
function face(prize: Prize): THREE.MeshLambertMaterial {
  let m = faces.get(prize);
  if (m) return m;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = LOOK[prize].color;
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#f3ead2';
  g.lineWidth = 12;
  g.strokeRect(6, 6, 116, 116);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `900 ${LOOK[prize].mark.length > 2 ? 40 : 72}px system-ui, sans-serif`;
  g.fillText(LOOK[prize].mark, 64, 68);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  m = new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 });
  m.userData.shared = true;
  faces.set(prize, m);
  return m;
}

/** Canopy with alternating gores, its rim at y = 0. */
export function makeParachute(r: number, a: number, b: number): THREE.Group {
  const g = new THREE.Group(), gores = 10;
  for (let i = 0; i < gores; i++) {
    const geo = new THREE.SphereGeometry(r, 3, 6, (i / gores) * Math.PI * 2, (Math.PI * 2) / gores, 0, Math.PI * 0.46);
    geo.scale(1, 0.72, 1);
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: i % 2 ? a : b, side: THREE.DoubleSide }));
    m.castShadow = true;
    g.add(m);
  }
  const pts: number[] = [];
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2;
    pts.push(Math.cos(t) * r * 0.98, 0.1, Math.sin(t) * r * 0.98, 0, -r * 1.35, 0);
  }
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: 0xe9e4d8 })));
  return g;
}

export function makeCrate(prize: Prize): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 3.4), face(prize));
  box.castShadow = true;
  g.add(box);
  const chute = makeParachute(4.2, 0xf3ead2, new THREE.Color(LOOK[prize].color).getHex());
  chute.position.y = 7.2;
  g.add(chute);
  g.scale.setScalar(1.3);
  return g;
}

export interface PickupWorld {
  scene: THREE.Scene;
  plane(): THREE.Vector3;
  drop(o: THREE.Object3D): void;
  take(prize: Prize, at: THREE.Vector3): void;
}

/** Crates drifting down on parachutes, back towards the player. */
export class Pickups {
  crates: { group: THREE.Group; prize: Prize; t: number }[] = [];

  constructor(private world: PickupWorld) {}

  reset(): void {
    for (const c of this.crates) this.world.drop(c.group);
    this.crates = [];
  }

  /** Let one go where something was shot down, but never too close to steer for. */
  release(at: THREE.Vector3, prize: Prize): void {
    const group = makeCrate(prize);
    group.position.set(at.x, Math.max(at.y, 13), Math.min(at.z, this.world.plane().z - 75));
    this.world.scene.add(group);
    this.crates.push({ group, prize, t: Math.random() * 6 });
  }

  update(dt: number, flying: boolean): void {
    const p = this.world.plane();
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i], pos = c.group.position;
      c.t += dt;
      pos.z += DRIFT * dt;
      pos.y = Math.max(LOWEST, pos.y - SINK * dt);
      // The slipstream draws it in a little for a pilot who is nearly there.
      if (Math.abs(pos.z - p.z) < 60 && Math.abs(pos.x - p.x) < 22) pos.x += THREE.MathUtils.clamp(p.x - pos.x, -1, 1) * 7 * dt;
      c.group.rotation.set(Math.sin(c.t * 1.3) * 0.12, c.t * 0.5, Math.cos(c.t * 1.1) * 0.14);
      const taken = flying && Math.hypot(pos.x - p.x, (pos.y - p.y) * 0.75, (pos.z - p.z) * 0.8) < REACH;
      if (taken) this.world.take(c.prize, pos);
      if (!taken && pos.z < 60) continue;
      this.world.drop(c.group);
      this.crates.splice(i, 1);
    }
  }
}
