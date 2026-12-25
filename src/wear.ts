import * as THREE from 'three';

/** Battle damage on the player's aircraft: a wingtip shot away, cut straight through whatever model is being flown. */
export class Wear {
  /** World-space cut; what lies beyond it is not drawn. */
  private cut = new THREE.Plane();
  private side = 1;
  private half = 0;
  private group: THREE.Group | null = null;
  private parts: { mesh: THREE.Mesh; whole: THREE.Material | THREE.Material[]; cut: THREE.Material | THREE.Material[] }[] = [];

  get torn(): boolean {
    return this.group !== null;
  }

  /** Get the cut materials ready for an aircraft, so that losing a wingtip costs no time in the air. */
  private prepare(group: THREE.Group): void {
    this.release();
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
      this.parts.push({ mesh: o, whole: o.material, cut: Array.isArray(o.material) ? o.material.map(copy) : copy(o.material) });
    });
  }

  /** The aircraft with its cut materials on, to be drawn once in advance. */
  sample(group: THREE.Group): THREE.Group {
    if (!this.fits(group)) this.prepare(group);
    const cut = new Map(this.parts.map((p) => [p.mesh.material, p.cut])), g = group.clone();
    g.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.material = cut.get(o.material) ?? o.material;
      // The aircraft itself goes on using this geometry.
      o.geometry = o.geometry.clone();
    });
    return g;
  }

  /** A downloaded model can replace the first one after the materials were made. */
  private fits(group: THREE.Group): boolean {
    let n = 0, same = true;
    group.traverse((o) => {
      if (o instanceof THREE.Mesh && this.parts[n++]?.mesh !== o) same = false;
    });
    return same && n === this.parts.length;
  }

  tear(group: THREE.Group, side: -1 | 1): void {
    if (this.group) return;
    if (!this.fits(group)) this.prepare(group);
    this.group = group;
    this.side = side;
    for (const p of this.parts) p.mesh.material = p.cut;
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
    if (this.group) for (const p of this.parts) p.mesh.material = p.whole;
    this.group = null;
  }

  /** Done with this aircraft. */
  release(): void {
    this.mend();
    for (const p of this.parts) for (const m of [p.cut].flat()) m.dispose();
    this.parts = [];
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
