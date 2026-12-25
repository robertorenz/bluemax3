import * as THREE from 'three';
import { Kit } from './scenery/kit';
import { makeParachute } from './pickups';

/** Peaceful work: supply drops, mail through a storm, picking people up off the water, and flying a famous sea crossing again. */
export type JobKind = 'supply' | 'mail' | 'rescue' | 'crossing';
/** A sea crossing: its length on the map, and in this world's metres. */
export interface Crossing { from: string; to: string; km: number; run: number }
export type SpotKind = 'dropzone' | 'raft';

/** Somewhere on the map a job has to be done. */
export interface Spot { group: THREE.Group }

export interface JobWorld {
  now(): number;
  plane(): THREE.Vector3;
  scroll(): number;
  /** Set out a drop zone or a raft ahead; null when there is no room just now. */
  place(kind: SpotKind): Spot | null;
  /** Still on the map. */
  exists(spot: Spot): boolean;
  puff(at: THREE.Vector3, color: number, size: number): void;
  /** Bad weather on or off. */
  storm(on: boolean): void;
  /** Keep airfields away until the mail has gone some distance, then have one ready. */
  fields(waitMs: number): void;
  /** Head for the open sea and stay there, or make for land with an airfield on it. */
  sea(on: boolean): void;
  /** Nothing but water below. */
  offshore(): boolean;
  /** A boss is about: a crossing waits until it has gone. */
  busy(): boolean;
  earn(points: number, text: string): void;
  /** One delivery or rescue made. */
  did(kind: JobKind): void;
  /** The whole job is done. */
  finished(kind: JobKind): void;
  say(text: string): void;
}

const NEED: Record<JobKind, number> = { supply: 3, mail: 1, rescue: 2, crossing: 1 };
const LEG = 2700;       // metres the mail has to travel
const MAIL_TIME = 100;  // seconds to be on time
const LANDFALL = 750;   // metres from the far shore at which it comes into sight
const BULL = 8, NEAR = 22, ALONGSIDE = 46;
const GREEN = 0x5fe05a, CANVAS = 0xff7a1a; // orange shows up on grass and on snow alike

/** A canvas ring and cross laid out on a field, with tents and people waiting beside it. */
export function makeDropZone(): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshBasicMaterial({ color: CANVAS, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const lay = (geo: THREE.BufferGeometry, turn = 0): void => {
    const m = new THREE.Mesh(geo, paint);
    m.rotation.set(-Math.PI / 2, 0, turn);
    m.position.y = 0.2;
    g.add(m);
  };
  lay(new THREE.RingGeometry(7.6, 9.8, 40));
  lay(new THREE.PlaneGeometry(12, 2.2), Math.PI / 4);
  lay(new THREE.PlaneGeometry(12, 2.2), -Math.PI / 4);
  const k = new Kit(), TENT = 0xb7a57a;
  for (const [x, z, ry] of [[13.5, -3, 0.2], [14, 3.5, -0.1], [-13.5, 1, 0.1]]) k.slab('plain', [[-2, 0], [2, 0], [0, 2.4]], 4.4, TENT, x, 0, z, ry).box('plain', 0.8, 1.3, 0.1, 0x4a4030, x, 0, z + 2.2, ry);
  for (const [x, z, c] of [[11, 5, 0x3f6a94], [11.8, 6.2, 0xb0423a], [-11, -4, 0xd8b04a], [-11.8, -2.6, 0x4f7f4a]]) {
    k.box('plain', 0.5, 1.3, 0.4, c, x, 0, z).ball('plain', 0.25, 0.28, 0.25, 0xd9a982, x, 1.6, z, 8).box('plain', 0.14, 0.9, 0.14, c, x - 0.35, 1.2, z).box('plain', 0.14, 0.9, 0.14, c, x + 0.35, 1.2, z);
  }
  g.add(k.build());
  g.userData.paint = paint;
  return g;
}

/** Orange life raft with two people waving. */
export function makeRaft(): THREE.Group {
  const k = new Kit(), ORANGE = 0xf07a1e;
  k.add('plain', new THREE.TorusGeometry(2.3, 0.55, 8, 20), ORANGE, 0, 0.5, 0, Math.PI / 2).add('plain', new THREE.CylinderGeometry(2.2, 2.2, 0.2, 18), 0xc65f16, 0, 0.35, 0);
  for (const [x, z, c] of [[-0.8, 0.2, 0x3f6a94], [0.9, -0.3, 0xe6d34a]]) k.box('plain', 0.7, 1.2, 0.5, c, x, 0.5, z).ball('plain', 0.32, 0.36, 0.32, 0xd9a982, x, 2.05, z, 8).box('plain', 0.18, 1.3, 0.18, c, x - 0.5, 1.4, z, 0, 0.5).box('plain', 0.18, 1.3, 0.18, c, x + 0.5, 1.4, z, 0, -0.5);
  const g = k.build();
  g.scale.setScalar(1.4);
  return g;
}

/** Supplies under a small parachute. */
export function makeSupplies(): THREE.Group {
  const k = new Kit();
  k.box('plain', 1.5, 1.3, 1.5, 0xa87b45, 0, -0.6, 0).box('plain', 1.6, 0.25, 1.6, 0x6f4e2a, 0, 0, 0).box('plain', 0.3, 1.36, 1.56, 0xd8e0e0, 0, -0.62, 0);
  const chute = makeParachute(2.6, 0xf3ead2, 0xe8762a);
  chute.position.y = 4.2;
  const g = new THREE.Group().add(k.build(), chute);
  g.scale.setScalar(1.25);
  return g;
}

/** Hands out one job after another and keeps score of each. */
export class Jobs {
  kind: JobKind | null = null;
  private round: JobKind[] = [];
  private turn = 0;
  private rest = 0;
  private need = 1;
  private have = 0;
  private spots: { spot: Spot; done: boolean }[] = [];
  private nextSpotAt = 0;
  private nextPuffAt = 0;
  private stage: 'collect' | 'carry' = 'collect';
  private left = 0;
  private lateAt = 0;
  private route: Crossing | null = null;
  /** It has rested on a carrier on the way over. */
  private stopped = false;
  /** People are on their way over the water to the aircraft. */
  boarding = false;

  constructor(private world: JobWorld) {}

  /** `round`: the jobs that come up in turn; none for aircraft that only fight. */
  reset(round: JobKind[], route: Crossing | null = null): void {
    this.route = route;
    this.kind = null;
    this.boarding = false;
    this.round = round;
    this.turn = 0;
    this.rest = round.length > 1 ? 4 : route ? 7 : 20;
    this.spots = [];
  }

  begin(kind: JobKind, need = NEED[kind]): void {
    const w = this.world;
    this.kind = kind;
    this.need = need;
    this.have = 0;
    this.spots = [];
    this.nextSpotAt = w.now() + 500;
    this.stage = 'collect';
    this.boarding = false;
    if (kind === 'mail') w.fields(2500);
    if (kind === 'crossing' && this.route) {
      this.left = this.route.run;
      this.stopped = false;
      w.sea(true);
      w.say(`🌊 ${this.name(this.route)}: HEAD OUT TO SEA`);
      return;
    }
    w.say(kind === 'supply' ? '📦 NEW JOB: DROP SUPPLIES ON THE CROSS' : kind === 'mail' ? '✉ NEW JOB: LAND AND COLLECT THE MAIL' : '🛟 MAYDAY! LAND ON THE WATER BY THE RAFT');
  }

  /** What to show on screen; null between jobs. */
  get text(): string | null {
    const count = this.need > 1 ? ` (${this.have}/${this.need})` : '';
    if (this.kind === 'supply') return `📦 DROP SUPPLIES ON THE CROSS${count}`;
    if (this.kind === 'rescue') return `🛟 LAND BESIDE THE RAFT${count}`;
    if (this.kind === 'crossing' && this.route) {
      const { run, km } = this.route;
      return `🌊 ${this.name(this.route)} · ${this.stage === 'collect' ? 'HEAD OUT TO SEA' : this.left > LANDFALL ? `${Math.ceil((this.left / run) * km).toLocaleString()} KM TO GO` : 'LAND ON THE AIRFIELD'}`;
    }
    if (this.kind !== 'mail') return null;
    if (this.stage === 'collect') return `✉ LAND TO COLLECT THE MAIL${count}`;
    const late = Math.ceil((this.lateAt - this.world.now()) / 1000);
    return `✉ ${this.left > 0 ? `${(this.left / 1000).toFixed(1)} KM TO GO` : 'LAND TO DELIVER'} · ${late > 0 ? `${late}s` : 'LATE'}`;
  }

  private name(r: Crossing): string {
    return `${r.from} TO ${r.to}`.toUpperCase();
  }

  /** Buffeting while the mail goes through the storm, and a lighter sea wind on a crossing, in metres a second. */
  gust(): { x: number; y: number } {
    if (this.stage !== 'carry' || (this.kind !== 'mail' && (this.kind !== 'crossing' || this.left <= 0))) return { x: 0, y: 0 };
    const t = this.world.now() * 0.001, k = this.kind === 'mail' ? 1 : 0.4;
    return { x: k * (Math.sin(t * 0.9) * 11 + Math.sin(t * 2.3) * 7), y: k * (Math.sin(t * 1.4) * 2.6 + Math.sin(t * 3.1) * 1.6) };
  }

  update(dt: number, afloat: boolean): void {
    const w = this.world, now = w.now(), p = w.plane();
    if (!this.kind) {
      if (!this.round.length || (this.rest -= dt) > 0 || (this.route && w.busy())) return;
      this.begin(this.round[this.turn++ % this.round.length]);
      return;
    }
    if (this.kind === 'mail') {
      if (this.stage === 'carry') this.left = Math.max(0, this.left - w.scroll() * dt);
      return;
    }
    if (this.kind === 'crossing') {
      this.cross(dt);
      return;
    }
    this.spots = this.spots.filter((s) => w.exists(s.spot));
    const ahead = this.spots.filter((s) => !s.done && s.spot.group.position.z < p.z - 40).length;
    if (now > this.nextSpotAt && ahead < 2) {
      const spot = w.place(this.kind === 'supply' ? 'dropzone' : 'raft');
      if (spot) this.spots.push({ spot, done: false });
      this.nextSpotAt = now + (spot ? (this.kind === 'supply' ? 6500 : 9000) : 700);
    }
    const smoke = now > this.nextPuffAt;
    if (smoke) this.nextPuffAt = now + 130;
    this.boarding = false;
    for (const s of this.spots) {
      const at = s.spot.group.position;
      if (s.done) continue;
      if (smoke && at.z > -440 && at.z < 20) w.puff(at.clone().add(new THREE.Vector3(this.kind === 'supply' ? -10 : 2, 1, this.kind === 'supply' ? 6 : 0)), 0xf0741c, 2.4);
      if (this.kind === 'supply') {
        // The canvas shows green when a crate let go now would come down on it.
        const fall = Math.sqrt((2 * Math.max(1, p.y)) / 25), lands = p.z + 7 * fall * fall, will = at.z + w.scroll() * fall;
        (s.spot.group.userData.paint as THREE.MeshBasicMaterial).color.setHex(Math.hypot(at.x - p.x, will - lands) < 11 ? GREEN : CANVAS);
      } else if (afloat && Math.hypot(at.x - p.x, at.z - p.z) < ALONGSIDE) {
        // They paddle across, and are taken on board.
        const dx = p.x - at.x, dz = p.z - at.z, d = Math.hypot(dx, dz), go = Math.min(d, 24 * dt);
        at.x += (dx / (d || 1)) * go;
        at.z += (dz / (d || 1)) * go;
        if (d > 6) {
          this.boarding = true;
          continue;
        }
        s.done = true;
        s.spot.group.visible = false;
        this.count(800, '🛟 RESCUED!');
        if (!this.kind) return;
      }
    }
  }

  private cross(dt: number): void {
    const w = this.world;
    if (this.stage === 'collect') {
      w.sea(true);
      if (!w.offshore()) return;
      this.stage = 'carry';
      w.say(`🌊 OPEN SEA. NEXT STOP: ${this.route!.to.toUpperCase()}`);
    } else if (this.left > 0) {
      const before = this.left;
      this.left = Math.max(0, before - w.scroll() * dt);
      if (this.left > LANDFALL) w.sea(true);
      else if (before > LANDFALL) {
        w.sea(false);
        w.say('🔭 LAND AHEAD!');
      }
    }
  }

  /** A crate has come down. True if it was meant for somebody. */
  landed(at: THREE.Vector3): boolean {
    if (this.kind !== 'supply') return false;
    const dist = (s: { spot: Spot }): number => Math.hypot(s.spot.group.position.x - at.x, s.spot.group.position.z - at.z);
    const near = this.spots.filter((s) => !s.done && dist(s) < NEAR).sort((a, b) => dist(a) - dist(b))[0];
    if (!near) return false;
    near.done = true;
    (near.spot.group.userData.paint as THREE.MeshBasicMaterial).color.setHex(GREEN);
    if (dist(near) < BULL) this.count(600, '📦 BULLSEYE!');
    else this.count(300, '📦 DELIVERED!');
    return true;
  }

  /** The wheels are on an airfield or a deck. */
  touchdown(ship = false): void {
    const w = this.world;
    if (this.kind === 'crossing' && this.stage === 'carry') {
      if (ship) this.stopped = true;
      if (ship || this.left > LANDFALL) return;
      const r = this.route!;
      this.count(Math.round(r.run / 200) * 100, `🏁 ${this.name(r)}${this.stopped ? '' : ', NON-STOP'}!`);
      this.route = { ...r, from: r.to, to: r.from }; // the next one is the way back
      return;
    }
    if (this.kind !== 'mail') return;
    if (this.stage === 'collect') {
      this.stage = 'carry';
      this.left = LEG;
      this.lateAt = w.now() + MAIL_TIME * 1000;
      w.fields((LEG / 65 - 6) * 1000);
      w.storm(true);
      w.say('✉ MAIL ON BOARD. STORM AHEAD!');
    } else if (this.left <= 0) {
      const late = w.now() > this.lateAt;
      this.stage = 'collect';
      w.storm(false);
      this.count(late ? 700 : 1400, late ? '✉ MAIL DELIVERED, BUT LATE' : '✉ MAIL DELIVERED ON TIME!');
      if (this.kind) w.fields(2500);
    }
  }

  private count(points: number, text: string): void {
    const w = this.world, kind = this.kind!;
    this.have++;
    w.earn(points, `${text}  +${points.toLocaleString()}`);
    if (this.have >= this.need) {
      this.kind = null;
      this.rest = this.round.length > 1 ? 7 : 45; // warplanes have other things to do in between
      w.finished(kind);
    }
    w.did(kind);
  }
}
