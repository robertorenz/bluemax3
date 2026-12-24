import * as THREE from 'three';
export { makePlane, makeFoe, makeEnemyBomber, ENEMY_FORMS } from './aircraft';
export type { PlaneForm, PlaneModel, PlaneShape, Nation } from './aircraft/types';
import type { PlaneModel } from './aircraft/types';
export {
  makeCottage, makeBuilding, makeChurch, makeCastle, makeWindmill, makeFactory, makeDepot,
  makeHangar, makeControlTower, makeLighthouse, makeBridge, makeBrokenBridge, makeRubble,
  type AAGunModel,
} from './scenery/buildings';
export {
  makeAAGun, makeTank, makeCar, makeLocomotive, makeTrainCar, makeShip, makeWarship,
} from './scenery/vehicles';
export {
  makeRiver, makeRoad, makeRailway, makeCanyon, makeLake, makeRollingHill, makeHill, makeRunway,
  canyonTaper, riverXAt, CANYON_WIDTH, CANYON_WALL_H, RIVER_LEN, RIVER_WIDTH,
  type RiverParams,
} from './scenery/lanes';
export { makeCloud } from './scenery/sky';

const lambert = (color: number) => new THREE.MeshLambertMaterial({ color });

function box(
  w: number, h: number, d: number,
  color: number,
  x = 0, y = 0, z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

export interface BirdFlock {
  group: THREE.Group;
  wingsL: THREE.Group[];
  wingsR: THREE.Group[];
}

/** Birds: either geese in a V-formation or a loose low pack of ducks. */
export function makeBirdFlock(): BirdFlock {
  const geese = Math.random() < 0.6;
  const s = geese ? 1 : 0.7; // ducks are smaller
  const color = geese ? 0x3a3f44 : 0x4a3f30;
  const group = new THREE.Group();
  const wingsL: THREE.Group[] = [];
  const wingsR: THREE.Group[] = [];
  const n = geese ? 5 + Math.floor(Math.random() * 4) : 6 + Math.floor(Math.random() * 5);
  for (let i = 0; i < n; i++) {
    const bird = new THREE.Group();
    bird.add(box(0.16 * s, 0.08 * s, 0.5 * s, color, 0, 0, 0)); // body
    // Neck and head reaching forward — long on geese, stubby on ducks.
    const neckLen = geese ? 0.34 : 0.18;
    bird.add(box(0.07 * s, 0.06 * s, neckLen, color, 0, 0.04 * s, -(0.25 + neckLen / 2) * s));
    bird.add(box(0.09 * s, 0.08 * s, 0.12 * s, color, 0, 0.07 * s, -(0.3 + neckLen) * s));
    const mkWing = (side: -1 | 1): THREE.Group => {
      const holder = new THREE.Group();
      holder.position.set(side * 0.08 * s, 0.02, 0);
      holder.add(box(0.72 * s, 0.04, 0.24 * s, color, side * 0.36 * s, 0, 0));
      bird.add(holder);
      return holder;
    };
    wingsL.push(mkWing(-1));
    wingsR.push(mkWing(1));
    if (geese) {
      // Staggered V behind the leader.
      const row = Math.ceil(i / 2);
      const side = i % 2 === 0 ? 1 : -1;
      bird.position.set(side * row * 1.1, (Math.random() - 0.5) * 0.6, row * 1.0);
    } else {
      // Ducks bunch up in a loose pack.
      bird.position.set(
        (Math.random() - 0.5) * 3.2,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 3.2,
      );
    }
    group.add(bird);
  }
  group.userData.low = !geese; // duck packs fly lower
  return { group, wingsL, wingsR };
}

/** Tethered observation balloon ("Drachen"): sausage envelope, basket, tether. */
export function makeBalloon(): PlaneModel {
  const g = new THREE.Group();
  const env = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 5, 12), lambert(0xb8b09a));
  env.rotation.x = Math.PI / 2;
  env.castShadow = true;
  g.add(env);
  for (const ez of [-2.5, 2.5]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(2.3, 10, 8), lambert(0xb8b09a));
    cap.position.z = ez;
    cap.scale.z = 0.7;
    cap.castShadow = true;
    g.add(cap);
  }
  g.add(box(0.3, 2.4, 2.6, 0xa39b85, 0, -1.4, 3.4));
  g.add(box(0.9, 0.8, 0.9, 0x5b4632, 0, -3.6, 0));
  g.add(box(0.06, 24, 0.06, 0x2b2f33, 0, -15.5, 0));
  const prop = box(0.01, 0.01, 0.01, 0xb8b09a, 0, 0, 0);
  prop.visible = false;
  g.add(prop);
  return { group: g, prop };
}

/** Night searchlight beam for AA guns; aim the holder, cone follows. */
export function makeSearchBeam(): THREE.Group {
  const holder = new THREE.Group();
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(5, 55, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff2c8, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide,
    }),
  );
  cone.rotation.x = Math.PI;
  cone.position.y = 27.5;
  holder.add(cone);
  return holder;
}

/** Jagged lightning bolt from cloud height to the ground. */
export function makeLightning(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xeaf2ff });
  let x = 0, y = 48, z = 0;
  while (y > 2) {
    const ny = y - (5 + Math.random() * 6);
    const nx = x + (Math.random() - 0.5) * 8;
    const nz = z + (Math.random() - 0.5) * 3;
    const dir = new THREE.Vector3(nx - x, ny - y, nz - z);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.5, dir.length(), 0.5), mat);
    seg.position.set((x + nx) / 2, (y + ny) / 2, (z + nz) / 2);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    g.add(seg);
    x = nx; y = ny; z = nz;
  }
  return g;
}

/** Big slow zeppelin: ellipsoid hull, tail fins, gondola with a pusher prop. */
export function makeBlimp(): PlaneModel {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), lambert(0x8e939b));
  hull.scale.set(3.1, 3.1, 9);
  hull.castShadow = true;
  g.add(hull);
  g.add(box(0.25, 3.6, 2.6, 0x767b83, 0, 0, 7.6));   // vertical fin
  g.add(box(4.8, 0.25, 2.6, 0x767b83, 0, 0, 7.6));   // horizontal fins
  g.add(box(1.5, 1.2, 4.4, 0x4d5157, 0, -3.5, 0));   // gondola
  const prop = box(0.12, 1.5, 0.08, 0x3c342a, 0, -3.5, 2.5);
  g.add(prop);
  return { group: g, prop };
}

/** Proper aerial bomb: cylindrical body, ogive nose, tapered tail with fins.
 *  Built nose-down (-y); rotate x by PI/2 to carry it level. */
export function makeBomb(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.15, 10), lambert(0x3a4046));
  body.castShadow = true;
  g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), lambert(0x2f3540));
  nose.position.y = -0.58;
  nose.scale.y = 1.5;
  nose.castShadow = true;
  g.add(nose);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 10), lambert(0xd6b93a));
  ring.position.y = -0.3;
  g.add(ring);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.55, 10), lambert(0x4d5560));
  tail.position.y = 0.85;
  g.add(tail);
  g.add(box(0.95, 0.5, 0.06, 0x4d5560, 0, 1.05, 0)); // fins
  g.add(box(0.06, 0.5, 0.95, 0x4d5560, 0, 1.05, 0));
  return g;
}

export function makeBullet(color: number): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.22, 2.2),
    new THREE.MeshBasicMaterial({ color }),
  );
}
