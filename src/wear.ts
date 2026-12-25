import * as THREE from 'three';

/** Battle damage on the player's aircraft: a wingtip shot away, cut straight through whatever model is being flown. */
export class Wear {
  /** World-space cut; what lies beyond it is not drawn. */
  private cut = new THREE.Plane();
  private side = 1;
  private half = 0;
  private group: THREE.Group | null = null;
  private saved: { mesh: THREE.Mesh; was: THREE.Material | THREE.Material[] }[] = [];

  get torn(): boolean {
    return this.group !== null;
  }

  tear(group: THREE.Group, side: -1 | 1): void {
    if (this.group) return;
    this.group = group;
    this.side = side;
    this.half = halfSpan(group);
    const copies = new Map<THREE.Material, THREE.Material>();
    const copy = (m: THREE.Material): THREE.Material => {
      let c = copies.get(m);
      if (c) return c;
      c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      c.customProgramCacheKey = m.customProgramCacheKey;
      c.clippingPlanes = [this.cut];
      c.clipShadows = true;
      c.side = THREE.DoubleSide; // the hollow inside shows at the break
      copies.set(m, c);
      return c;
    };
    group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      this.saved.push({ mesh: o, was: o.material });
      o.material = Array.isArray(o.material) ? o.material.map(copy) : copy(o.material);
    });
    this.follow();
  }

  /** Keep the cut in place on the moving aircraft; call after it has moved. */
  follow(): void {
    if (!this.group) return;
    this.group.updateMatrixWorld();
    // Skewed and leaning, so that it looks torn off rather than sawn.
    this.cut.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(-this.side, 0.22, -0.34).normalize(),
      new THREE.Vector3(this.side * this.half * 0.74, 0, 0),
    ).applyMatrix4(this.group.matrixWorld);
  }

  mend(): void {
    for (const { mesh, was } of this.saved) {
      for (const m of [mesh.material].flat()) m.dispose();
      mesh.material = was;
    }
    this.saved = [];
    this.group = null;
  }
}

/** Half the wingspan, in the aircraft's own units. */
export function halfSpan(group: THREE.Group): number {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), box = new THREE.Box3(), one = new THREE.Box3();
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox();
    box.union(one.copy(o.geometry.boundingBox!).applyMatrix4(o.matrixWorld).applyMatrix4(inv));
  });
  return Math.max(box.max.x, -box.min.x);
}
