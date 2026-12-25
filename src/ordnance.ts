import * as THREE from 'three';
import type { Special } from './specials';

/** What the special weapons need to know about something they can hit. */
export interface Foe { group: THREE.Group; hitR: number; speed: number; kind: string; /** Nothing gets through for now, so nothing aims at it. */ armoured?: boolean }
export interface Mark { group: THREE.Group; dead?: boolean }

/** The parts of the game the special weapons act on. */
export interface Range<E extends Foe, G extends Mark> {
  scene: THREE.Scene;
  now(): number;
  plane(): THREE.Vector3;
  /** Ground speed of the world, towards the camera. */
  scroll(): number;
  enemies(): readonly E[];
  /** Everything standing on the ground that is worth points. */
  marks(): G[];
  hit(e: E, damage: number, at: THREE.Vector3): void;
  /** Burst on the ground: damage to everything within `reach` metres. */
  blast(at: THREE.Vector3, reach: number, damage: number): void;
  spark(at: THREE.Vector3, count: number, size: number): void;
  trail(at: THREE.Vector3, size: number): void;
  bomb(dx: number): void;
  tracer(from: THREE.Vector3, vel: THREE.Vector3): void;
  shockwave(at: THREE.Vector3, reach: number, seconds: number): void;
  /** Sweep away hostile rounds within `reach` metres. */
  hush(at: THREE.Vector3, reach: number): void;
  sound(kind: 'rocket' | 'gun' | 'boom'): void;
  say(text: string): void;
  drop(o: THREE.Object3D): void;
  /** Another of the player's own aircraft, already in the scene. */
  wingman(): Wingman;
}

export interface Wingman { group: THREE.Group; /** Turn the propeller, work the controls. */ animate(dt: number): void; gone(): void }

interface Shot<E, G> {
  mesh: THREE.Object3D;
  vel: THREE.Vector3;
  dieAt: number;
  damage: number;
  /** Bursts this close to an enemy, beyond the enemy's own size. */
  fuse: number;
  homing?: E;
  /** Homing missile: finds another target if its own is gone. */
  seeks?: boolean;
  /** Guided bomb: its target, the height it fell from, and its fall so far. */
  glide?: { mark: G; from: number; t: number };
  smoke: number;
  nextPuffAt: number;
}

/** Where wingmen fly, measured from the leader. */
const SLOTS = [[-13, 1.5, 9], [13, 1.5, 9], [-25, 3, 18], [25, 3, 18]].map((v) => new THREE.Vector3(...v));
const FALL = 1.7; // seconds a guided bomb takes to arrive
const BLAST = { rocket: 8, guided: 15 };
/** The sonic boom reaches as far as enemies can be seen, and hurts what stands on the ground nearby. */
const BOOM = { reach: 340, speed: 420, ground: 60, damage: 10 };
/** At supersonic speed: the wave it sets out with, and how close to it aircraft and rounds are swept away. */
const SHOCK = { reach: 130, foes: 46, rounds: 30, damage: 10 };
const flat = (color: number) => new THREE.MeshLambertMaterial({ color });

/** Where something at `at`, carried towards the camera at `drift`, will be when a shot from `from` can reach it. */
function meet(from: THREE.Vector3, at: THREE.Vector3, drift: number, speed: number): THREE.Vector3 {
  const to = at.clone();
  for (let i = 0; i < 5; i++) to.z = at.z + (from.distanceTo(to) / speed) * drift;
  return to;
}

/** Rocket or missile, nose along +z, its motor burning. */
export function makeRocket(len: number, r: number, body: number, fins: number): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z: number, turn = Math.PI / 2) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.z = z;
    m.rotation.x = turn;
    g.add(m);
  };
  add(new THREE.CylinderGeometry(r, r, len, 8), flat(body), 0);
  add(new THREE.ConeGeometry(r, r * 4, 8), flat(0x3a4046), len / 2 + r * 2);
  if (fins) for (const [w, h] of [[fins, 0.04], [0.04, fins]]) add(new THREE.BoxGeometry(w, h, len * 0.2), flat(0x8b9297), -len * 0.4, 0);
  add(new THREE.ConeGeometry(r * 1.3, len * 0.9, 8), new THREE.MeshBasicMaterial({ color: 0xffb347 }), -len * 0.95, -Math.PI / 2);
  g.scale.setScalar(1.9); // larger than life, to be seen from the game's distant camera
  return g;
}

/** Fires, steers and bursts the special weapon of whichever aircraft is being flown. */
export class Ordnance<E extends Foe, G extends Mark> {
  /** Shots ready to fire; the fraction is the next one on its way. */
  ready = 0;
  private special: Special | null = null;
  private shots: Shot<E, G>[] = [];
  /** A salvo leaves one after another. */
  private queue: { at: number; fire: () => void }[] = [];
  private held = false;
  private nextBurstAt = 0;
  private wingmen: { craft: Wingman; slot: THREE.Vector3; leaveAt: number; fireAt: number }[] = [];
  /** Until when the special rounds or the wingmen last. */
  private until = 0;
  private nextWaveAt = 0;
  private hotUntil = 0;
  /** A sonic boom on its way out. */
  private wave: { at: THREE.Vector3; r: number; struck: Set<E> } | null = null;

  constructor(private world: Range<E, G>) {}

  reset(special: Special | null): void {
    for (const s of this.shots) this.world.drop(s.mesh);
    this.shots = [];
    this.queue = [];
    this.wave = null;
    for (const m of this.wingmen) m.craft.gone();
    this.wingmen = [];
    this.until = this.hotUntil = 0;
    this.special = special;
    this.rearm();
  }

  /** Special rounds are in the guns. */
  get hot(): boolean {
    return this.world.now() < this.hotUntil;
  }

  /** Seconds left of a special that lasts a while. */
  get left(): number {
    return Math.max(0, (this.until - this.world.now()) / 1000);
  }

  /** How fast the world should go by: 1 unless a special changes it. */
  get pace(): number {
    return this.special?.kind === 'pace' && this.left > 0 ? this.special.factor : 1;
  }

  rearm(): void {
    if (this.special && this.special.kind !== 'gunners') this.ready = this.special.charges;
  }

  update(dt: number, trigger: boolean, flying: boolean): void {
    const s = this.special;
    if (s && s.kind !== 'gunners') this.ready = Math.min(s.charges, this.ready + dt / s.reload);
    if (s && flying) {
      if (s.kind === 'gunners') this.defend(s.every, s.range, s.all);
      else if (trigger && !this.held) {
        if (this.left > 0) { /* still at work */ }
        else if (this.ready < 1) this.world.say(`${s.name.toUpperCase()}: RELOADING`);
        else if (this.launch(s)) this.ready -= 1;
        else this.world.say('NO TARGET IN RANGE');
      }
    }
    this.held = trigger;
    const now = this.world.now();
    if (!flying) this.queue = [];
    while (this.queue.length && this.queue[0].at <= now) this.queue.shift()!.fire();
    this.fly(dt);
    this.spread(dt);
    if (s?.kind === 'pace') this.cleave(flying);
    this.escort(dt, flying);
  }

  /** Let go one salvo. False if there is nothing to aim it at. */
  private launch(s: Exclude<Special, { kind: 'gunners' }>): boolean {
    const w = this.world, now = w.now();
    const ripple = (n: number, gap: number, fire: (i: number) => void) => {
      for (let i = 0; i < n; i++) this.queue.push({ at: now + i * gap, fire: () => fire(i) });
      this.queue.sort((a, b) => a.at - b.at);
    };
    const wing = (i: number, out: number) => w.plane().clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * out, -0.5, -1));
    switch (s.kind) {
      case 'missiles': {
        const targets = this.inSight();
        if (!targets.length) return false;
        ripple(s.salvo, 130, (i) => {
          const side = i % 2 ? 1 : -1;
          this.add(makeRocket(2.4, 0.15, 0xe4e7e8, 0.9), wing(i, 2 + (i >> 1) * 0.7), new THREE.Vector3(side * 22, -3, -70), {
            damage: 4, fuse: 2, life: 3.6, smoke: 20, homing: targets[i % targets.length], seeks: true,
          });
        });
        return true;
      }
      case 'rockets':
        if (s.at === 'air') {
          const wide = s.salvo > 12 ? 13 : 5;
          ripple(s.salvo, s.salvo > 12 ? 32 : 85, (i) => this.add(
            makeRocket(1.5, 0.1, 0xb9a26a, 0.45), wing(i, 1.6 + (i % 4) * 0.5),
            new THREE.Vector3((Math.random() - 0.5) * 2 * wide, (Math.random() - 0.5) * wide, -(s.speed ?? 175)),
            { damage: 2, fuse: 2.4, life: s.speed === 120 ? 1.5 : 1.4, smoke: s.salvo > 12 ? 90 : 38 },
          ));
        } else {
          const near = this.ahead(16, 35, 170)[0];
          ripple(s.salvo, 80, (i) => {
            const from = wing(i, 2 + (i % 4) * 0.4), speed = 165;
            const to = near ? meet(from, near.group.position.clone().setY(0), w.scroll(), speed) : new THREE.Vector3(from.x, 0, from.z - 85 - i * 5);
            to.x += (Math.random() - 0.5) * 9;
            to.z += (Math.random() - 0.5) * 11;
            this.add(makeRocket(1.7, 0.13, 0x6b7268, 0.55), from, to.sub(from).normalize().multiplyScalar(speed), { damage: 1, fuse: 1, life: 2.5, smoke: 36 });
          });
        }
        return true;
      case 'shells':
        ripple(s.salvo, 150, () => {
          const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc766 }));
          ball.scale.z = 3;
          this.add(ball, w.plane().clone().add(new THREE.Vector3(0, -0.3, -4)), new THREE.Vector3(0, 0, -205), { damage: 3, fuse: 4.5, life: 1.8, smoke: 70 });
        });
        return true;
      case 'guided': {
        const marks = this.ahead(95, 5, 185).slice(0, s.salvo);
        if (!marks.length) return false;
        ripple(marks.length, 120, (i) => {
          const from = w.plane().clone().add(new THREE.Vector3((i % 2 ? 1 : -1) * 0.8, -1, 0));
          this.add(makeRocket(1.9, 0.26, 0x5c6650, 1), from, new THREE.Vector3(0, -1, -10), {
            damage: 2, fuse: 0, life: 9, smoke: 0, glide: { mark: marks[i], from: from.y, t: 0 },
          }).children.at(-1)!.visible = false; // no motor
        });
        return true;
      }
      case 'carpet':
        ripple(s.salvo, s.salvo > 30 ? 80 : 130, () => w.bomb((Math.random() - 0.5) * (s.salvo > 30 ? 38 : 22)));
        return true;
      case 'rounds':
        this.until = this.hotUntil = now + s.lasts * 1000;
        w.say(`${s.name.toUpperCase()}: OPEN FIRE!`);
        return true;
      case 'wingmen':
        this.until = now + s.lasts * 1000;
        w.say(`${s.name.toUpperCase()}: WITH YOU!`);
        ripple(s.salvo, 220, (i) => {
          const craft = w.wingman(), slot = SLOTS[i % SLOTS.length];
          craft.group.position.copy(w.plane()).add(new THREE.Vector3(slot.x * 2.2, 9, 75));
          this.wingmen.push({ craft, slot, leaveAt: now + s.lasts * 1000, fireAt: now + 900 + i * 130 });
        });
        return true;
      case 'pace':
        this.until = now + s.lasts * 1000;
        w.say(s.factor > 1 ? `${s.name.toUpperCase()}: THROUGH THE SOUND BARRIER!` : `${s.name.toUpperCase()}: TIME SLOWS DOWN`);
        if (s.factor > 1) {
          this.nextWaveAt = now + 450;
          w.shockwave(w.plane().clone(), SHOCK.reach, 0.5);
          w.sound('boom');
        }
        return true;
      case 'boom': {
        const at = w.plane().clone();
        w.shockwave(at, BOOM.reach, BOOM.reach / BOOM.speed);
        this.wave = { at, r: 0, struck: new Set() };
        w.blast(at.clone().setY(0), BOOM.ground, 1);
        w.sound('boom');
        return true;
      }
    }
  }

  private add(mesh: THREE.Object3D, from: THREE.Vector3, vel: THREE.Vector3, o: { damage: number; fuse: number; life: number; smoke: number } & Partial<Shot<E, G>>): THREE.Object3D {
    const { life, ...rest } = o, now = this.world.now();
    mesh.position.copy(from);
    mesh.lookAt(from.clone().add(vel));
    this.world.scene.add(mesh);
    this.shots.push({ mesh, vel, dieAt: now + life * 1000, nextPuffAt: now + 40, ...rest });
    this.world.sound('rocket');
    return mesh;
  }

  /** Enemies ahead and in view, nearest first. */
  private inSight(): E[] {
    const p = this.world.plane();
    const far = (e: E) => e.group.position.distanceTo(p);
    return this.world.enemies().filter((e) => !e.armoured && e.group.position.z < p.z - 8 && far(e) < 330).sort((a, b) => far(a) - far(b));
  }

  /** Ground targets within `wide` metres either side, between two distances ahead, nearest first. */
  private ahead(wide: number, near: number, far: number): G[] {
    const p = this.world.plane();
    return this.world.marks()
      .filter(({ group: { position: q } }) => Math.abs(q.x - p.x) < wide && p.z - q.z > near && p.z - q.z < far)
      .sort((a, b) => b.group.position.z - a.group.position.z);
  }

  /** Gunners pick the nearest enemy they can bear on and lead it. */
  private defend(every: number, range: number, all = false): void {
    const w = this.world, now = w.now(), p = w.plane();
    if (now < this.nextBurstAt) return;
    let best: E | null = null, least = range;
    for (const e of w.enemies()) {
      const d = e.group.position.distanceTo(p);
      if (!e.armoured && d < least && (all || (e.group.position.z - p.z) / d > -0.93)) [best, least] = [e, d];
    }
    if (!best) return;
    this.nextBurstAt = now + every * (0.8 + Math.random() * 0.4);
    const speed = 200, from = p.clone().add(new THREE.Vector3(0, 1.4, 1.5)), drift = best.kind === 'balloon' ? w.scroll() : w.scroll() * 0.35 + best.speed;
    const to = meet(from, best.group.position, drift, speed);
    to.x += (Math.random() - 0.5) * 3;
    to.y += (Math.random() - 0.5) * 3;
    w.tracer(from, to.sub(from).normalize().multiplyScalar(speed));
    w.sound('gun');
  }

  /** Wingmen slide into formation, shoot at whatever is ahead of them, and climb away when their time is up. */
  private escort(dt: number, flying: boolean): void {
    const w = this.world, now = w.now(), p = w.plane();
    if (!flying && this.wingmen.length) {
      this.until = 0;
      for (const m of this.wingmen) m.leaveAt = 0;
    }
    for (let i = this.wingmen.length - 1; i >= 0; i--) {
      const m = this.wingmen[i], g = m.craft.group, pos = g.position;
      const leaving = now > m.leaveAt;
      m.craft.animate(dt);
      if (leaving) {
        pos.add(new THREE.Vector3(Math.sign(m.slot.x) * 20 * dt, 24 * dt, -75 * dt));
        g.rotation.x += (0.35 - g.rotation.x) * Math.min(1, 3 * dt);
        g.rotation.z += (-Math.sign(m.slot.x) * 0.5 - g.rotation.z) * Math.min(1, 3 * dt);
        if (pos.z < -260) {
          m.craft.gone();
          this.wingmen.splice(i, 1);
        }
        continue;
      }
      const to = p.clone().add(m.slot).setY(Math.max(7, p.y + m.slot.y));
      const x = pos.x;
      pos.lerp(to, 1 - Math.exp(-2.6 * dt));
      if (dt > 0) g.rotation.z += (THREE.MathUtils.clamp(-(pos.x - x) / dt * 0.03, -0.6, 0.6) - g.rotation.z) * Math.min(1, 6 * dt);
      if (now < m.fireAt) continue;
      let best: E | null = null, least = 230;
      for (const e of w.enemies()) {
        const q = e.group.position, d = q.distanceTo(pos);
        if (!e.armoured && d < least && q.z < pos.z - 12 && Math.abs(q.x - pos.x) < (pos.z - q.z) * 0.6) [best, least] = [e, d];
      }
      if (!best) continue;
      m.fireAt = now + 230 + Math.random() * 90;
      const from = pos.clone().add(new THREE.Vector3(0, 1, -4)), drift = best.kind === 'balloon' ? w.scroll() : w.scroll() * 0.35 + best.speed;
      const aim = meet(from, best.group.position, drift, 230).add(new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, 0));
      w.tracer(from, aim.sub(from).normalize().multiplyScalar(230));
      if (i === 0) w.sound('gun'); // one voice for them all
    }
  }

  /** A supersonic dash sweeps aside whatever comes near. Landing ends it. */
  private cleave(flying: boolean): void {
    const w = this.world, p = w.plane();
    if (!flying) this.until = 0;
    if (this.pace <= 1) return;
    if (w.now() > this.nextWaveAt) {
      this.nextWaveAt = w.now() + 450;
      w.shockwave(p.clone(), SHOCK.foes, 0.5); // as wide as what it sweeps away
    }
    w.hush(p, SHOCK.rounds);
    for (const e of [...w.enemies()]) if (e.group.position.distanceTo(p) < SHOCK.foes + e.hitR) w.hit(e, SHOCK.damage, e.group.position.clone());
  }

  /** The boom strikes each aircraft as its front passes. */
  private spread(dt: number): void {
    const wave = this.wave, w = this.world;
    if (!wave) return;
    wave.r += BOOM.speed * dt;
    w.hush(wave.at, wave.r);
    for (const e of [...w.enemies()]) {
      if (wave.struck.has(e) || e.group.position.distanceTo(wave.at) > wave.r) continue;
      wave.struck.add(e);
      w.hit(e, BOOM.damage, e.group.position.clone());
    }
    if (wave.r >= BOOM.reach) this.wave = null;
  }

  private fly(dt: number): void {
    const w = this.world, now = w.now();
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i], pos = s.mesh.position;
      if (s.glide) this.steerBomb(s, s.glide, dt);
      else {
        if (s.seeks) this.steerMissile(s, dt);
        pos.addScaledVector(s.vel, dt);
      }
      s.mesh.lookAt(pos.clone().add(s.vel));
      if (s.smoke && now > s.nextPuffAt) {
        s.nextPuffAt = now + s.smoke;
        w.trail(pos.clone().addScaledVector(s.vel, -3 / s.vel.length()), s.seeks ? 1.9 : 1.4);
      }
      let spent = now > s.dieAt || pos.z < -520 || pos.z > 130;
      if (pos.y <= 0.4) {
        w.blast(pos.clone().setY(0.4), s.glide ? BLAST.guided : BLAST.rocket, s.damage);
        spent = true;
      }
      const near = spent || s.glide ? undefined : w.enemies().find((e) => pos.distanceTo(e.group.position) < e.hitR + s.fuse);
      if (near) {
        w.spark(pos, 7, 4.5);
        w.hit(near, s.damage, pos);
        spent = true;
      }
      if (!spent) continue;
      w.drop(s.mesh);
      this.shots.splice(i, 1);
    }
  }

  private steerMissile(s: Shot<E, G>, dt: number): void {
    const w = this.world, pos = s.mesh.position;
    if (!s.homing || !w.enemies().includes(s.homing)) s.homing = this.inSight().sort((a, b) => a.group.position.distanceTo(pos) - b.group.position.distanceTo(pos))[0];
    const speed = Math.min(200, s.vel.length() + 190 * dt);
    const dir = s.vel.clone().normalize();
    if (s.homing) {
      const to = s.homing.group.position.clone();
      to.z += (pos.distanceTo(to) / (speed + 80)) * (w.scroll() * 0.35 + s.homing.speed);
      const want = to.sub(pos).normalize(), off = dir.angleTo(want);
      if (off > 0.001) dir.lerp(want, Math.min(1, (4.2 * dt) / off)).normalize();
    }
    s.vel.copy(dir).multiplyScalar(speed);
  }

  /** Falls along a parabola while closing on its target, which the ground carries along. */
  private steerBomb(s: Shot<E, G>, g: NonNullable<Shot<E, G>['glide']>, dt: number): void {
    const pos = s.mesh.position, to = g.mark.group.position, left = Math.max(dt, FALL - g.t);
    const before = pos.clone();
    pos.x += ((to.x - pos.x) / left) * dt;
    pos.z += ((to.z - pos.z) / left) * dt;
    g.t += dt;
    pos.y = g.from * (1 - Math.min(1, g.t / FALL) ** 2);
    if (dt > 0) s.vel.copy(pos).sub(before).divideScalar(dt);
  }
}
