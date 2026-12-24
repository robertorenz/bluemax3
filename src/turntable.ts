import * as THREE from 'three';
import { makePlane, setSkinCaching } from './aircraft';
import type { PlaneStyle } from './aircraft';
import type { PlaneDef } from './planes';

/** Size of a hangar picture, twice what the card shows so it stays sharp on dense screens. */
export const THUMB_W = 240, THUMB_H = 140;

/** Where `npm run thumbs` leaves the spinning picture of a plane. */
export const thumbUrl = (id: string, style: PlaneStyle): string => `thumbs/${style}/${id}.webp`;

/** Free a model's private geometry and textures (shared materials are kept). */
function disposeModel(obj: THREE.Object3D): void {
  obj.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (m.userData.shared) continue;
      const st = m as THREE.MeshStandardMaterial;
      st.map?.dispose();
      st.normalMap?.dispose();
      st.roughnessMap?.dispose();
      m.dispose();
    }
  });
}

/** A small stage that shows one aircraft at a time, sized to stay in frame through a full turn. */
export class Turntable {
  readonly canvas = document.createElement('canvas');
  private readonly ctx = this.canvas.getContext('2d')!;
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  private readonly scene = new THREE.Scene();
  private readonly table = new THREE.Group();
  private readonly cam = new THREE.PerspectiveCamera(26, THUMB_W / THUMB_H, 0.1, 200);
  private model: ReturnType<typeof makePlane> | null = null;

  constructor() {
    this.canvas.width = THUMB_W;
    this.canvas.height = THUMB_H;
    this.renderer.setSize(THUMB_W, THUMB_H);
    const sun = new THREE.DirectionalLight(0xfff2dd, 1.9);
    sun.position.set(-4, 7, -5);
    this.scene.add(new THREE.HemisphereLight(0xbfd6e8, 0x55584a, 1.15), sun, this.table);
  }

  load(def: PlaneDef, style: PlaneStyle): void {
    this.unload();
    setSkinCaching(false);
    this.model = makePlane(def.form, def.body, def.wing, def.detail, undefined, style);
    setSkinCaching(true);
    const { group } = this.model;
    group.updateMatrixWorld(true);
    const mid = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
    let reach = 0;
    const p = new THREE.Vector3();
    group.traverseVisible((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const at = o.geometry.getAttribute('position');
      for (let i = 0; i < at.count; i++) {
        p.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld);
        reach = Math.max(reach, Math.hypot(p.x - mid.x, p.z - mid.z));
      }
    });
    group.position.sub(mid);
    this.table.add(group);
    // From ahead, to the left and a little above; models face -z.
    this.cam.position.set(-0.64, 0.33, -0.71).normalize().multiplyScalar(reach * 2.85);
    this.cam.lookAt(0, 0, 0);
  }

  /** Draw the loaded aircraft turned by `turn` of a revolution. */
  draw(turn = 0): void {
    this.table.rotation.y = turn * Math.PI * 2;
    if (this.model) {
      this.model.prop.rotation.z = turn * Math.PI * 14;
      if (this.model.prop2) this.model.prop2.rotation.z = -turn * Math.PI * 14;
      for (const p of this.model.propsOuter ?? []) p.rotation.z = turn * Math.PI * 14;
    }
    this.renderer.render(this.scene, this.cam);
    this.ctx.clearRect(0, 0, THUMB_W, THUMB_H);
    this.ctx.drawImage(this.renderer.domElement, 0, 0);
  }

  private unload(): void {
    if (!this.model) return;
    this.table.remove(this.model.group);
    disposeModel(this.model.group);
    this.model = null;
  }

  dispose(): void {
    this.unload();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
