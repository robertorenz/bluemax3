import * as THREE from 'three';
import { Kit } from './scenery/kit';

/** Snow and Santa from 10 December to 6 January, by the player's own calendar. */
export function festive(d = new Date()): boolean {
  const forced = new URLSearchParams(location.search).get('snow');
  if (forced) return forced !== '0';
  const m = d.getMonth(), day = d.getDate();
  return (m === 11 && day >= 10) || (m === 0 && day <= 6);
}

/** Santa, his sleigh and nine reindeer, flying towards -z. */
export function makeSleigh(): { group: THREE.Group; deer: THREE.Group[] } {
  const group = new THREE.Group(), deer: THREE.Group[] = [];
  const RED = 0xb3261e, GOLD = 0xe0b04a, WHITE = 0xf4f1ea, SKIN = 0xe3b48f, BROWN = 0x7a5233;
  const k = new Kit();
  k.box('plain', 2.6, 1.1, 3.8, RED, 0, 0.5, 1).box('plain', 2.6, 1.5, 0.4, RED, 0, 1.4, 2.8, 0, 0, 0.25);
  k.box('plain', 2.8, 0.16, 4, GOLD, 0, 1.55, 1).box('plain', 2.5, 0.8, 0.3, RED, 0, 1.2, -1);
  for (const x of [-1.1, 1.1]) {
    k.box('plain', 0.18, 0.18, 5.2, GOLD, x, -0.1, 0.8).box('plain', 0.16, 0.9, 0.16, GOLD, x, -0.05, 2.2).box('plain', 0.16, 0.9, 0.16, GOLD, x, -0.05, -0.4);
    k.box('plain', 0.18, 1.1, 0.18, GOLD, x, -0.05, -1.95, 0, 0, -0.5);
  }
  k.ball('plain', 1.1, 1.2, 1.1, 0x6d4a2c, 0, 2.3, 2.1); // sack
  k.box('plain', 0.7, 0.7, 0.7, 0x3f8a4a, -0.6, 3, 2, 0.4).box('plain', 0.6, 0.6, 0.6, 0x3b76a8, 0.5, 3.1, 2.3, 0.9).box('plain', 0.5, 0.9, 0.5, GOLD, 0.1, 3.2, 1.7, 0.2);
  k.ball('plain', 0.85, 1, 0.8, RED, 0, 2, 0).box('plain', 1.5, 0.2, 1.4, WHITE, 0, 1.45, 0);
  k.ball('plain', 0.5, 0.5, 0.5, SKIN, 0, 3.2, 0).ball('plain', 0.52, 0.5, 0.4, WHITE, 0, 2.95, -0.25);
  k.cyl('plain', 0.52, 0.06, 0.95, RED, 0, 3.95, 0.1).cyl('plain', 0.56, 0.56, 0.2, WHITE, 0, 3.5, 0.05).ball('plain', 0.17, 0.17, 0.17, WHITE, 0, 4.45, 0.15);
  k.box('plain', 0.3, 0.3, 1.2, RED, -0.7, 2.2, -0.6).box('plain', 0.3, 0.3, 1.2, RED, 0.7, 2.2, -0.6);
  group.add(k.build());

  for (let i = 0; i < 9; i++) {
    const d = new Kit(), row = Math.ceil(i / 2), lead = i === 0;
    d.ball('plain', 0.42, 0.5, 1.05, BROWN, 0, 0, 0).box('plain', 0.3, 0.95, 0.34, BROWN, 0, 0.15, -0.95, 0, 0, -0.5);
    d.ball('plain', 0.25, 0.27, 0.46, BROWN, 0, 1.15, -1.4).ball('plain', lead ? 0.2 : 0.09, lead ? 0.2 : 0.09, lead ? 0.2 : 0.09, lead ? 0xff3322 : 0x2b2018, 0, 1.12, -1.86);
    d.box('plain', 0.3, 0.2, 0.2, WHITE, 0, 0.2, 1.05);
    for (const x of [-1, 1]) {
      d.box('plain', 0.07, 0.8, 0.07, 0xcdb58c, x * 0.3, 1.3, -1.2, 0, -x * 0.5).box('plain', 0.07, 0.45, 0.07, 0xcdb58c, x * 0.5, 1.75, -1.2, 0, x * 0.4);
      d.box('plain', 0.13, 0.9, 0.13, BROWN, x * 0.24, -1.1, -0.7, 0, 0, 0.7).box('plain', 0.13, 0.9, 0.13, BROWN, x * 0.24, -1.1, 0.75, 0, 0, -0.6);
    }
    d.box('plain', 0.95, 0.14, 0.14, RED, 0, 0.36, -0.45);
    const one = d.build();
    if (lead) {
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4433 }));
      nose.position.set(0, 1.12, -1.9);
      one.add(nose);
    }
    one.position.set(lead ? 0 : (i % 2 ? -1 : 1) * 0.95, 0.8, -4.5 - (4 - row) * 2.9 - (lead ? 0 : 0));
    deer.push(one);
    group.add(one);
  }
  const rein = new THREE.BufferGeometry().setFromPoints([-0.75, 0.75].flatMap((x) => [new THREE.Vector3(x, 2.2, -1.2), new THREE.Vector3(x * 0.6, 1.2, -16)]));
  group.add(new THREE.LineSegments(rein, new THREE.LineBasicMaterial({ color: 0x6b3b22 })));
  return { group, deer };
}

export interface SkyWorld {
  scene: THREE.Scene;
  plane(): THREE.Vector3;
  drop(o: THREE.Object3D): void;
  sparkle(at: THREE.Vector3): void;
  greet(at: THREE.Vector3): void;
  scold(): void;
  jingle(): void;
}

const TOGETHER = 3, CLOSE = 14, STAY = 17;

/** Santa passes now and then: fly beside him for a present, but do not shoot. */
export class Santa {
  sleigh: { group: THREE.Group; deer: THREE.Group[]; t: number; side: number; /** The course he keeps, off to one side of where he found you. */ homeX: number; near: number; done: boolean; nextStarAt: number } | null = null;
  private wait = 0;

  constructor(private world: SkyWorld) {}

  reset(first = 28): void {
    if (this.sleigh) this.world.drop(this.sleigh.group);
    this.sleigh = null;
    this.wait = first;
  }

  update(dt: number, flying: boolean): void {
    const p = this.world.plane();
    if (!this.sleigh) {
      if (!flying || (this.wait -= dt) > 0) return;
      const side = Math.random() < 0.5 ? -1 : 1, model = makeSleigh();
      model.group.scale.setScalar(1.15);
      model.group.position.set(p.x + side * 60, 34, 70);
      this.world.scene.add(model.group);
      this.sleigh = { ...model, t: 0, side, homeX: THREE.MathUtils.clamp(p.x + side * 36, -165, 165), near: 0, done: false, nextStarAt: 0 };
      this.world.jingle();
      return;
    }
    const s = this.sleigh, pos = s.group.position;
    s.t += dt;
    const leaving = s.done || s.t > STAY;
    // He comes past from behind, keeps the player company off one wing, then climbs away.
    const to = leaving
      ? new THREE.Vector3(pos.x + s.side * 14, pos.y + 16, pos.z - 60)
      : new THREE.Vector3(s.homeX + Math.sin(s.t * 0.6) * 12, 17 + Math.sin(s.t * 0.9) * 4, p.z - 8);
    const was = pos.clone();
    pos.lerp(to, 1 - Math.exp(-(leaving ? 1.1 : 0.95) * dt));
    if (dt > 0) {
      s.group.rotation.z = THREE.MathUtils.clamp((was.x - pos.x) / dt * 0.02, -0.4, 0.4);
      s.group.rotation.x = THREE.MathUtils.clamp((pos.y - was.y) / dt * 0.02, -0.25, 0.45);
    }
    s.deer.forEach((d, i) => { d.position.y = 0.8 + Math.sin(s.t * 9 + i * 1.3) * 0.22; d.rotation.x = Math.sin(s.t * 9 + i * 1.3 + 1) * 0.13; });
    if (s.t > s.nextStarAt) {
      s.nextStarAt = s.t + 0.05;
      this.world.sparkle(pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0, 3)));
    }
    if (!leaving && flying && Math.hypot(pos.x - p.x, pos.y - p.y) < CLOSE && Math.abs(pos.z - p.z) < 26) {
      s.near += dt;
      if (s.near > TOGETHER) {
        s.done = true;
        this.world.greet(pos);
      }
    }
    if (pos.z < -420 || pos.y > 130) this.reset(70 + Math.random() * 30);
  }

  /** True if a round at `at` hit the sleigh or a reindeer. */
  struck(at: THREE.Vector3): boolean {
    const s = this.sleigh;
    if (!s || s.done) return false;
    const d = at.clone().sub(s.group.position);
    if (Math.abs(d.x) > 2.6 || Math.abs(d.y - 1.5) > 3.2 || d.z > 5 || d.z < -19) return false;
    s.done = true;
    this.world.scold();
    return true;
  }
}
