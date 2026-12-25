import * as THREE from 'three';
import { AudioFx } from './audio';
import { Ordnance, type Mark, type Range } from './ordnance';
import { Boss, type BossKind } from './boss';
import { festive, Santa } from './holiday';
import { Jobs, makeDropZone, makeRaft, makeSupplies } from './jobs';
import { DAILY_SECONDS, goalText, meets, type Conditions, type Daily, type Goal, type Mission } from './missions';
import { Pickups, type Prize } from './pickups';
import { P } from './palette';
import type { PlaneModel } from './aircraft/types';
import {
  makePlane, makeFoe, makeBlimp, ENEMY_FORMS, makeBuilding, makeAAGun, makeRunway, makeBomb, makeBullet,
  makeCloud, makeBirdFlock, makeRubble, makeFactory, makeTank, makeDepot,
  makeRiver, makeRoad, makeCar, makeBridge, makeBrokenBridge, makeShip, makeLightning,
  makeCottage, makeChurch, makeCastle, makeHill, makeRollingHill, makeWindmill, makeCanyon, makeLake,
  RIVER_WIDTH,
  makeRailway, makeLocomotive, makeTrainCar, makeBalloon, makeEnemyBomber,
  makeHangar, makeControlTower, makeLighthouse, makeWarship, makeSearchBeam,
  canyonTaper, CANYON_WIDTH, CANYON_WALL_H,
  riverXAt, RIVER_LEN,
  type AAGunModel, type RiverParams, type PlaneShape,
} from './models';
import { PLANE_MAP, DEFAULT_PLANE, JET_VOICES, bomberOf, foeOf, type Foe, type PlaneDef, type PlaneType } from './planes';
import { SPECIALS } from './specials';
import { Warmup } from './warm';
import { halfSpan, Wear } from './wear';

export type { PlaneType };

type EnemyKind = 'bi' | 'mono' | 'tri' | 'blimp' | 'balloon' | 'bomber';

/** No keyboard to speak of: name the on-screen button instead of the key. */
const TOUCH = 'ontouchstart' in window && matchMedia('(pointer: coarse)').matches;

/** How far ahead of the nose a cannon's rounds meet the ground. */
const STRAFE_RANGE = 115;

const ENEMY_INFO: Record<EnemyKind, {
  hp: number; score: number; hitR: number;
  shape: PlaneShape | 'blimp' | 'balloon' | 'bomber';
  body: number; wing: number;
}> = {
  bi:      { hp: 2, score: 100, hitR: 4.2, shape: 'bi',      body: 0x8c4a45, wing: 0xc47a6e },
  mono:    { hp: 1, score: 120, hitR: 4.2, shape: 'mono',    body: 0x5a5f66, wing: 0x7d838c },
  tri:     { hp: 3, score: 150, hitR: 4.2, shape: 'tri',     body: 0x9c3b34, wing: 0xd0685c },
  blimp:   { hp: 7, score: 300, hitR: 10,  shape: 'blimp',   body: 0, wing: 0 },
  balloon: { hp: 4, score: 250, hitR: 6,   shape: 'balloon', body: 0, wing: 0 },
  bomber:  { hp: 5, score: 350, hitR: 7,   shape: 'bomber',  body: 0, wing: 0 },
};

/** Fighters met by the later hangar types, faster than the old archetypes. */
const FOES: Record<Foe, { hp: number; score: number; speed: number; aces: string[] }> = {
  zero:    { hp: 2, score: 130, speed: 45, aces: ['KURO TAKA', 'AKAI TORA', 'RED LOTUS', 'KAZE', 'RAIJIN'] },
  corsair: { hp: 3, score: 140, speed: 45, aces: ['TEXAS RED', 'IRON DUKE', 'LUCKY MCCOY', 'HOLLYWOOD', 'THE KID'] },
  mig15:   { hp: 2, score: 160, speed: 58, aces: ['CASEY JONES', 'HONCHO', 'KRASNY OREL', 'VOLK', 'BURAN'] },
  bf109:   { hp: 2, score: 140, speed: 46, aces: ['GELBE VIER', 'DER FUCHS', 'ROTE DREI', 'NACHTIGALL', 'KAPITAN WOLFF'] },
  mig21:   { hp: 2, score: 180, speed: 62, aces: ['DRAGON', 'SON TINH', 'RED THIRTEEN', 'LIGHTNING', 'NIGHT TIGER'] },
  f4:      { hp: 3, score: 180, speed: 60, aces: ['SHOWTIME', 'SMOKEY', 'OLD NICK', 'RHINO', 'STEEL TIGER'] },
  su27:    { hp: 3, score: 200, speed: 64, aces: ['ZHURAVL', 'KRASNY VOLK', 'GROZA', 'BERKUT', 'SIBIRYAK'] },
  f15:     { hp: 3, score: 200, speed: 64, aces: ['MUSTANG SALLY', 'GRIM', 'TALON', 'DEALER', 'RAMBLER'] },
  f86:     { hp: 2, score: 160, speed: 58, aces: ['YALU KID', 'DUKE', 'SILVER FOX', 'BIG TEX', 'LADY LUCK'] },
};

const ACE_NAMES = ['VON RICHTER', 'DER FALKE', 'HIMMELWOLF', 'ROTER BARON', 'EISENHAND'];

export const OBJECTIVE_POOL: { key: string; label: string; need: number; bonus: number }[] = [
  { key: 'tank', label: 'TANKS', need: 3, bonus: 500 },
  { key: 'building', label: 'BUILDINGS', need: 5, bonus: 400 },
  { key: 'bridge', label: 'BRIDGES', need: 2, bonus: 600 },
  { key: 'ship', label: 'BARGES', need: 2, bonus: 500 },
  { key: 'factory', label: 'FACTORIES', need: 2, bonus: 500 },
  { key: 'aagun', label: 'AA GUNS', need: 3, bonus: 450 },
  { key: 'car', label: 'TRUCKS', need: 3, bonus: 400 },
  { key: 'depot', label: 'FUEL DEPOTS', need: 2, bonus: 450 },
  { key: 'windmill', label: 'WINDMILLS', need: 2, bonus: 450 },
  { key: 'plane', label: 'ENEMY PLANES', need: 5, bonus: 600 },
  { key: 'zeppelin', label: 'ZEPPELIN', need: 1, bonus: 700 },
  { key: 'balloon', label: 'BALLOONS', need: 2, bonus: 600 },
  { key: 'castle', label: 'CASTLE', need: 1, bonus: 800 },
  { key: 'train', label: 'TRAIN CARS', need: 3, bonus: 600 },
];
import { makeChunk, CHUNK_D, LATERAL_RANGE, CHUNK_COUNT, type Biome } from './terrain';
import { makeSky, makeSmoke, paintSky, setHorizon, sunDirection } from './scenery/sky';
import { SCROLL_WRAP, setNight, world } from './scenery/materials';
import { clearPlants, thinPlants } from './scenery/flora';
import { char, disposeGroup } from './scenery/kit';
import { DECK, makeCarrier } from './scenery/carrier';

const BIOMES: { biome: Biome; weight: number }[] = [
  { biome: 'farmland', weight: 0.2 },
  { biome: 'forest', weight: 0.18 },
  { biome: 'steppe', weight: 0.14 },
  { biome: 'meadow', weight: 0.12 },
  { biome: 'alpine', weight: 0.1 },
  { biome: 'coast', weight: 0.12 },
  { biome: 'ocean', weight: 0.14 },
];

const HINGE_X = new THREE.Vector3(1, 0, 0);
const HINGE_Y = new THREE.Vector3(0, 1, 0);
const hingeQ = new THREE.Quaternion();

/** Rotate a control surface about its hinge, on top of the hinge's own alignment. */
function deflect(p: THREE.Object3D, axis: THREE.Vector3, angle: number): void {
  const base = p.userData.base as THREE.Quaternion | undefined;
  hingeQ.setFromAxisAngle(axis, angle);
  if (base) p.quaternion.copy(base).multiply(hingeQ);
  else p.quaternion.copy(hingeQ);
}

/** Flicker exhaust and jet flames around their built scale. */
function flickerFlames(a: PlaneModel): void {
  for (const f of a.flames ?? []) {
    const b = (f.userData.base as THREE.Vector3 | undefined) ?? (f.userData.base = f.scale.clone());
    f.scale.set(
      b.x * (0.8 + Math.random() * 0.5),
      b.y * (0.5 + Math.random() * 0.9),
      b.z * (0.8 + Math.random() * 0.5),
    );
  }
}

/** Enemy airframes get a steady prop blur and a little control-surface life. */
function dressEnemy(parts: PlaneModel): PlaneModel {
  for (const d of parts.propDiscs ?? []) (d.material as THREE.MeshBasicMaterial).opacity = 0.45;
  return parts;
}

function animateEnemyParts(a: PlaneModel, wobble: number): void {
  flickerFlames(a);
  const s = Math.sin(wobble);
  for (const p of a.rudders ?? []) deflect(p, HINGE_Y, s * 0.12);
  for (const p of a.aileronsL ?? []) deflect(p, HINGE_X, -s * 0.15);
  for (const p of a.aileronsR ?? []) deflect(p, HINGE_X, s * 0.15);
  for (const p of a.elevators ?? []) deflect(p, HINGE_X, Math.cos(wobble * 0.7) * 0.08);
}

const WORLD_SPEED = 65;   // ground scroll speed, units/s
const ZOOM = 5;             // Z key: how much bigger the plane gets on screen
const ZOOM_IN = 0.45;       // seconds to close in, hold, and pull back out
const ZOOM_HOLD = 3;
const ZOOM_OUT = 0.7;
const PLAYER_Z = -48;     // plane sits well ahead of the camera so bomb impacts land mid-screen
const MAX_ALT = 38;
const MIN_SAFE_ALT = 0.6; // below this off-runway = crash
const GRAVITY = 25;
const REPAIR_TIME = 0.45;  // seconds on the ground to mend one hit
const SET_DOWN = 20;      // ground covered while a hovering plane or flying boat comes to rest
const SHIP_SPEED = 10;    // a carrier under way
const ORBIT_R = 34;       // the gunship's circle around its target, and how high it flies it
const ORBIT_ALT = 24;

interface AirEnemy {
  group: THREE.Group;
  prop: THREE.Object3D;
  prop2?: THREE.Object3D;
  parts?: PlaneModel;
  kind: EnemyKind;
  mode: 'attack' | 'overtake';
  alt: number;
  speed: number;
  wobble: number;
  hp: number;
  hitR: number;
  score: number;
  /** One of the parts of a boss, moved by it. */
  boss?: boolean;
  armoured?: boolean;
  ace?: string;
  fireAt: number;
}

type GroundKind =
  | 'building' | 'aagun' | 'runway' | 'factory' | 'tank' | 'depot'
  | 'river' | 'bridge' | 'ship' | 'road' | 'car' | 'castle'
  | 'hill' | 'windmill' | 'canyon' | 'lake'
  | 'rail' | 'train' | 'hangar' | 'tower' | 'parked' | 'lighthouse' | 'warship' | 'carrier' | 'dropzone' | 'raft';

/** Lane kinds share the long wandering-strip behavior. */
const isLane = (k: GroundKind): boolean =>
  k === 'river' || k === 'road' || k === 'canyon' || k === 'rail';

/** Friendly or part of the land: nothing the player drops can hurt it. */
const isSafe = (k: GroundKind): boolean => k === 'runway' || k === 'carrier' || k === 'dropzone' || k === 'raft' || isLane(k);

interface GroundObj {
  group: THREE.Group;
  kind: GroundKind;
  barrel?: THREE.Group;
  hp: number;
  fireAt: number;
  vx?: number;
  homeX?: number; // tanks patrol around this
  vz?: number;
  river?: RiverParams;
  host?: GroundObj;
  hillR?: number;
  hillH?: number;
  hillRz?: number;
  hillShape?: 'cone' | 'dome';
  loco?: boolean;
  scoreOverride?: number;
  beam?: THREE.Group;
  sweepSeed?: number;
  damaged?: boolean;
  dead?: boolean;
  cleared?: boolean;
  nextSmokeAt?: number;
}

/** Solid extents for plane-vs-structure crashes: square half-width and height. */
const STRUCT_HIT: Partial<Record<GroundKind, { r: number; h: number }>> = {
  building: { r: 5.5, h: 9 },
  factory:  { r: 8.5, h: 7.5 },
  aagun:    { r: 2.8, h: 3.4 },
  tank:     { r: 2.8, h: 3 },
  depot:    { r: 5, h: 3.6 },
  ship:     { r: 4, h: 4 },
  car:      { r: 2.2, h: 2.4 },
  castle:   { r: 12, h: 11 },
  windmill: { r: 2.6, h: 11.5 },
  train:    { r: 2.4, h: 3.6 },
  hangar:   { r: 5.5, h: 6.5 },
  tower:    { r: 2.4, h: 8.5 },
  parked:   { r: 3, h: 3 },
  lighthouse: { r: 2.2, h: 13 },
  warship:  { r: 4.5, h: 5.5 },
};

/** Ground each kind needs clear of trees and hedges: half-width and half-depth. */
const CLEARING: Partial<Record<GroundKind, [number, number]>> = {
  building: [8, 8], factory: [15, 10], aagun: [6, 6], depot: [10, 8], castle: [18, 18], windmill: [6, 6],
  hangar: [9, 11], tower: [6, 6], parked: [10, 10], lighthouse: [8, 6], runway: [17, 46], dropzone: [17, 14],
  river: [11, 0], road: [9, 0], rail: [7, 0], canyon: [74, 0],
};

const GROUND_STATS: Record<GroundKind, { hp: number; score: number; radius: number }> = {
  building: { hp: 2, score: 50, radius: 16 },
  aagun:    { hp: 1, score: 75, radius: 16 },
  factory:  { hp: 2, score: 125, radius: 20 },
  tank:     { hp: 1, score: 100, radius: 14 },
  depot:    { hp: 1, score: 100, radius: 18 },
  bridge:   { hp: 2, score: 150, radius: 16 },
  ship:     { hp: 1, score: 100, radius: 14 },
  car:      { hp: 1, score: 60, radius: 12 },
  castle:   { hp: 3, score: 400, radius: 22 },
  windmill: { hp: 1, score: 100, radius: 14 },
  train:    { hp: 1, score: 80, radius: 12 },
  hangar:   { hp: 2, score: 150, radius: 16 },
  tower:    { hp: 2, score: 150, radius: 14 },
  parked:   { hp: 1, score: 120, radius: 12 },
  lighthouse: { hp: 2, score: 150, radius: 14 },
  warship:  { hp: 3, score: 250, radius: 16 },
  hill:     { hp: 99, score: 0, radius: 0 },
  lake:     { hp: 99, score: 0, radius: 0 },
  canyon:   { hp: 99, score: 0, radius: 0 },
  rail:     { hp: 99, score: 0, radius: 0 },
  river:    { hp: 99, score: 0, radius: 0 },
  road:     { hp: 99, score: 0, radius: 0 },
  runway:   { hp: 99, score: 0, radius: 0 },
  carrier:  { hp: 99, score: 0, radius: 0 },
  dropzone: { hp: 99, score: 0, radius: 0 },
  raft:     { hp: 99, score: 0, radius: 0 },
};

interface Bullet {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  hostile: boolean;
  /** A round aimed at the ground: the damage it does there. */
  strafe?: number;
  /** Howitzer shell: bursts like a bomb. */
  shell?: boolean;
  /** Special rounds: they do this much harm and need only pass close. */
  hot?: number;
  /** Fired by the player's own guns. */
  own?: boolean;
  dieAt: number;
}

interface Bomb {
  mesh: THREE.Group;
  giant?: boolean;
  /** One of a carpet: a smaller burst. */
  light?: boolean;
  /** Supplies on a parachute. */
  gift?: boolean;
  vy: number;
  vz: number;
}

interface Particle {
  mesh: THREE.Mesh | THREE.Sprite;
  vel: THREE.Vector3;
  grav: number;
  life: number;
  maxLife: number;
}

interface Flash {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
  opacity0: number;
  /** Stays bright until near its end. */
  late?: boolean;
}

export interface Hud {
  score: HTMLElement;
  lives: HTMLElement;
  bombs: HTMLElement;
  special: HTMLElement;
  fuelbar: HTMLElement;
  altbar: HTMLElement;
  heatbar: HTMLElement;
  altval: HTMLElement;
  refuel: HTMLElement;
}

export class Game {
  state: 'menu' | 'playing' | 'over' = 'menu';
  onGameOver: (reason: string, score: number, tally: Record<string, number>) => void = () => {};
  /** A campaign mission has ended. */
  onMission: (mission: Mission, won: boolean, reason: string, score: number, tally: Record<string, number>) => void = () => {};

  private audio = new AudioFx();
  private planeType: PlaneType = DEFAULT_PLANE;
  private maxBombs = 30;
  private mode: 'flying' | 'landing' | 'takeoff' = 'flying';
  private speedFactor = 1;
  /** Down, or on the way down, away from a runway: hovering over open ground, or afloat. */
  private pad: 'hover' | 'water' | 'deck' | null = null;
  /** How quickly the ground comes to rest under it, per second. */
  private padBrake = 3;
  private nozzles = 0;
  private nextPuffAt = 0;
  private nextNoRoomAt = 0;
  private siren = 0;
  /** Gunship: the target being circled, how long the trigger has been held, and the heading. */
  private orbit: GroundObj | null = null;
  private held = 0;
  private yaw = 0;
  private cameraRoll = 0;
  private activeRunway: GroundObj | null = null;

  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private keys = new Set<string>();

  private player!: THREE.Group;
  private playerProp!: THREE.Object3D;
  private playerProp2?: THREE.Object3D;
  private airframe!: PlaneModel;
  private ctrl = { ail: 0, elev: 0, rud: 0, yaw: 0, flex: 0 };
  private muzzleUntil = 0;
  private chunks: THREE.Group[] = [];
  private clouds: THREE.Group[] = [];
  private cloudMats: THREE.SpriteMaterial[] = [];
  private ridge = 1;
  /** Smoothed frame time in seconds, how long it has been poor, and how many savings are on. */
  private pace = { dt: 1 / 60, slow: 0, saving: 0 };
  private seaView = 0;
  private flocks: { group: THREE.Group; wingsL: THREE.Group[]; wingsR: THREE.Group[]; phase: number; vz: number }[] = [];

  // Weather: 0 = clear skies, 1 = full storm.
  private sun!: THREE.DirectionalLight;
  private hemi!: THREE.HemisphereLight;
  private rain!: THREE.Points;
  private rainPos!: Float32Array;
  private currentBiome: Biome = 'farmland';
  private nextBiomeAt = 45000;
  private weather = 0;
  private weatherTarget = 0;
  private nextWeatherAt = 0;
  private lightningBoost = 0;
  private nextStrikeAt = 0;

  private enemies: AirEnemy[] = [];
  private groundObjs: GroundObj[] = [];
  private bullets: Bullet[] = [];
  private bombs: Bomb[] = [];
  private ordnance = new Ordnance<AirEnemy, Mark>(this.ordnanceRange());
  private pickups = new Pickups({
    scene: this.scene,
    plane: () => this.player.position,
    drop: (o) => this.drop(o),
    take: (prize, at) => this.takePrize(prize, at),
  });
  private boss = new Boss<AirEnemy>({
    scene: this.scene,
    now: () => this.now,
    plane: () => this.player.position,
    scroll: () => this.scroll,
    part: (group, hp, hitR) => {
      const e: AirEnemy = { group, prop: group, kind: 'bomber', mode: 'attack', alt: 0, speed: 0, wobble: 0, hp, hitR, score: 0, fireAt: Infinity, boss: true };
      this.enemies.push(e);
      this.scene.add(group);
      return e;
    },
    gone: (e) => {
      const i = this.enemies.indexOf(e);
      if (i >= 0) this.removeEnemy(i);
    },
    drop: (o) => this.drop(o),
    heavy: () => {
      // Jets meet a jet.
      const m = dressEnemy(this.foe && FOES[this.foe].speed > 55 ? makeFoe('b52') : this.makeBomber());
      let t = 0;
      return {
        group: m.group,
        animate: (dt) => {
          t += dt;
          for (const q of [m.prop, m.prop2, ...(m.propsOuter ?? [])]) if (q) q.rotation.z += 45 * dt;
          animateEnemyParts(m, t);
        },
      };
    },
    fire: (from, dir) => {
      this.spawnBullet(from, dir.multiplyScalar(72), true, P.flak);
      this.bullets[this.bullets.length - 1].mesh.scale.set(1.8, 1.8, 1.4);
    },
    explode: (at, count, size, ring) => this.explode(at, count, size, ring),
    smoke: (at, size) => this.spawnSmoke(at, size),
    say: (text) => this.showAlert(text),
    horn: () => this.audio.chime([38, 38, 33], 0.42, 'sawtooth', 0.13),
    silenced: () => {
      this.award(250);
      this.audio.explosion(true);
    },
    bar: (s) => {
      const el = document.getElementById('boss');
      if (!el) return;
      el.classList.toggle('hidden', !s);
      if (!s) return;
      el.querySelector('.name')!.textContent = s.name;
      el.querySelector('.pips')!.textContent = '●'.repeat(s.left) + '○'.repeat(s.guns - s.left);
      el.querySelector<HTMLElement>('.bar div')!.style.width = `${s.health * 100}%`;
    },
    over: (beaten, at) => {
      this.nextBossAt = this.now + (this.run ? 12000 : 180000);
      if (this.goal?.do === 'boss') this.bossDue = this.goal.boss; // it comes round again until it is beaten
      this.nextBiomeAt = Math.min(this.nextBiomeAt, this.now + 20000);
      if (!beaten) return;
      this.award(3000);
      this.audio.explosion(true);
      this.showAlert('★ BOSS DESTROYED!  +3,000');
      this.emitAchv('giant-killer', 'Giant Killer', 1500);
      this.registerKill('boss');
      this.note('boss', []);
      const y = Math.max(14, at.y);
      for (const [dx, prize] of [[-14, 'life'], [0, 'double'], [14, 'supplies']] as const) this.pickups.release(new THREE.Vector3(this.player.position.x + dx, y, Math.min(at.z, -150) - Math.abs(dx)), prize);
    },
  });
  private jobs = new Jobs({
    now: () => this.now,
    plane: () => this.player.position,
    scroll: () => this.scroll,
    place: (kind) => this.placeSpot(kind),
    exists: (s) => this.groundObjs.some((o) => o.group === s.group),
    puff: (at, color, size) => this.addPuff(at, color, size, 1.7, new THREE.Vector3((Math.random() - 0.5) * 2, 7, 0)),
    storm: (on) => {
      this.weatherTarget = on ? 1 : 0;
      this.nextWeatherAt = this.now + (on ? 120000 : 40000);
    },
    fields: (wait) => { this.nextRunwayAt = this.now + wait; },
    sea: (on) => {
      if (!on) {
        this.currentBiome = 'meadow';
        this.seaFor = 0;
        this.nextBiomeAt = this.now + 60000;
        this.nextRunwayAt = this.now;
      } else if (this.currentBiome !== 'ocean') this.seaFor ||= 60000;
      else this.nextBiomeAt = Math.max(this.nextBiomeAt, this.now + 30000);
    },
    busy: () => this.boss.active,
    offshore: () => [PLAYER_Z - 60, PLAYER_Z, PLAYER_Z + 40].every((z) => this.shoreAt(z) > LATERAL_RANGE),
    earn: (points, text) => {
      this.award(points);
      this.showAlert(text);
      this.audio.chime([72, 76, 79], 0.09);
    },
    did: (kind) => {
      this.killTally[kind] = (this.killTally[kind] ?? 0) + 1;
      this.note('job', [kind]);
      if (kind === 'rescue') this.emitAchv('lifeguard', 'Lifeguard', 800);
      if (kind === 'crossing') this.emitAchv('ocean-crossing', 'Across the Water', 1000);
      if (kind === 'mail') this.emitAchv('postman', 'Neither Snow nor Rain', 800);
    },
    finished: (kind) => {
      if (this.run) return;
      this.award(500);
      if (kind === 'supply') this.emitAchv('good-samaritan', 'Good Samaritan', 800);
      if (kind !== 'mail' && kind !== 'crossing') this.pickups.release(this.player.position.clone().add(new THREE.Vector3(0, 2, -190)), this.pickPrize());
    },
    say: (text) => this.showAlert(text),
  });
  private nextGiftAt = 0;
  /** Crates of a stick still to go out of the door. */
  private giftsLeft = 0;
  /** The campaign mission being flown: which goal is next, and how much of it is done. */
  private run: { mission: Mission; at: number; have: number } | null = null;
  private daily: Daily | null = null;
  private dailyPick = 0;
  private endAt = Infinity;
  /** A mission is won and about to close. */
  private wonAt = 0;
  private nextHelpAt = 0;
  private nextBossAt = 0;
  private bossDue: BossKind | null = null;
  /** How long to stay over open sea once the last roads and rivers are behind; 0 when not going there. */
  private seaFor = 0;
  private nextCarrierAt = 0;
  private wear = new Wear();
  private snowy = festive();
  private santa = new Santa({
    scene: this.scene,
    plane: () => this.player.position,
    drop: (o) => this.drop(o),
    sparkle: (at) => this.addPuff(at, 0xffdf8a, 0.75, 0.9, new THREE.Vector3((Math.random() - 0.5) * 2, -1.5, 14)),
    jingle: () => {
      this.audio.chime([88, 88, 88, 91, 84, 86, 88], 0.13, 'sine', 0.1);
      this.showAlert('🎅 SANTA! FLY BESIDE HIM');
    },
    greet: (at) => {
      this.award(1000);
      this.showAlert('🎁 MERRY CHRISTMAS!  +1,000');
      this.audio.chime([79, 83, 86, 91, 95], 0.1, 'sine', 0.14);
      this.pickups.release(at, this.lives < this.fullLives ? 'life' : 'double');
      this.emitAchv('santas-wingman', "Santa's Wingman", 1225);
    },
    scold: () => {
      this.score = Math.max(0, this.score - 500);
      this.showAlert('🎅 NAUGHTY LIST!  −500');
      this.audio.chime([60, 56, 51], 0.18, 'sawtooth', 0.08);
    },
  });
  /** Points count twice until then. */
  private doubleUntil = 0;
  /** What the aircraft sets out with; repairs do not go beyond it. */
  private fullLives = 3;
  private repairT = 0;
  /** Kills since the last crate; the longer it goes on, the likelier the next one. */
  private dryKills = 0;
  private nextTrailAt = 0;
  private particles: Particle[] = [];
  private flashes: Flash[] = [];

  private alt = 15;
  private fuel = 100;
  private bombsLeft = 30;
  private gunHeat = 0;
  private overheated = false;
  private lives = 3;
  private score = 0;
  private now = 0;
  private invulnUntil = 0;
  private nextGunAt = 0;
  private nextBombAt = 0;
  private nextEnemyAt = 0;
  private nextGroundAt = 0;
  private nextRunwayAt = 0;
  private nextRiverAt = 0;
  private nextRoadAt = 0;
  private nextVillageAt = 0;
  private nextCastleAt = 0;
  private nextHillsAt = 0;
  private nextCanyonAt = 0;
  private nextLakeAt = 0;
  private nextRailAt = 0;
  private nextFormationAt = 0;
  private nextAceAt = 0;
  private nextAirfieldAt = 0;
  private nextCoastAt = 0;
  private startedAt = 0;

  // Day/night cycle (0..1 dayness), photo mode, objectives, achievements.
  private dayPhase = 0;
  private dayness = 1;
  private photo = false;
  /** Seconds into the close-up, or -1 when the camera is in its normal place. */
  private zoomT = -1;
  private zoomKeyDown = false;
  private photoYaw = 0.6;
  private photoPitch = 0.45;
  private photoDist = 55;
  private alertTimer = 0;
  private objective: { key: string; label: string; need: number; have: number; bonus: number } | null = null;
  private sortieKills = 0;
  private trainKills = 0;
  private balloonKills = 0;
  private killTally: Record<string, number> = {};
  private canyonLow = 0;
  private lastHitAt = 0;
  private achFired = new Set<string>();
  onAchievement: (id: string, label: string, bonus: number) => void = () => {};
  private warmup: Warmup;

  constructor(container: HTMLElement, private hud: Hud) {
    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(W, H);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.localClippingEnabled = true; // a torn wing on the player's plane
    world.uSnow.value = this.snowy ? 1 : 0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.prepend(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(55, W / H, 1, 900);

    window.addEventListener('resize', () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    });

    this.buildSky();
    this.buildLights();
    this.buildWorld();
    this.warmup = new Warmup(this.renderer, this.scene, this.camera);
    this.buildPlayer();
    this.bindInput();
  }

  // ------------------------------------------------------------- setup

  private buildSky(): void {
    this.scene.add(makeSky());
    this.scene.fog = new THREE.Fog(P.fog, 105, 640);
    paintSky(0, 1, 0, this.scene.fog as THREE.Fog);
  }

  private buildLights(): void {
    this.hemi = new THREE.HemisphereLight(0xbfd6e8, 0x3a5230, 0.95);
    this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(0xfff2dd, 1.7);
    this.sun = sun;
    sun.target.position.set(0, 0, -120);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const cam = sun.shadow.camera;
    cam.left = -160;
    cam.right = 160;
    cam.near = 10;
    cam.far = 760;
    this.scene.add(sun, sun.target);
    this.aimSun(0);
  }

  /** Take something out of the world and free its graphics memory. */
  private drop(o: THREE.Object3D): void {
    this.scene.remove(o);
    disposeGroup(o);
  }

  /** The same for aircraft, whose painted skins are cached for the next one. */
  private dropPlane(o: THREE.Object3D): void {
    this.scene.remove(o);
    o.traverse((m) => {
      if (m instanceof THREE.Mesh && !m.geometry.userData.shared) m.geometry.dispose();
    });
  }

  private dropGround(o: GroundObj): void {
    if (o.kind === 'parked') this.dropPlane(o.group);
    else this.drop(o.group);
  }

  /** If frames stay slow, first draw at plain screen resolution, then thin out the woods. */
  private keepPace(dt: number): void {
    const p = this.pace;
    p.dt += (dt - p.dt) * 0.05;
    p.slow = p.dt > 0.026 ? p.slow + dt : 0;
    if (p.slow < 3 || p.saving >= 2) return;
    p.slow = 0;
    if (++p.saving === 1 && this.renderer.getPixelRatio() > 1) this.renderer.setPixelRatio(1);
    else {
      p.saving = 2;
      this.chunks.forEach(thinPlants);
    }
  }

  /** Point the light for this moment of the day and keep the shadow map over the ground ahead. */
  private aimSun(cycle: number): void {
    const dir = sunDirection(cycle, world.uSunDir.value);
    // The light stays a little above the sun you see, or shadows would run on for ever.
    this.sun.position.set(dir.x, Math.max(dir.y, 0.34), dir.z).normalize().multiplyScalar(320).add(this.sun.target.position);
    const cam = this.sun.shadow.camera;
    const top = dir.z > 0 ? 300 : 160;
    if (cam.top !== top) {
      cam.top = top;
      cam.bottom = top - 460;
      cam.updateProjectionMatrix();
    }
  }

  private buildWorld(): void {
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const chunk = makeChunk();
      chunk.position.z = 120 - i * CHUNK_D;
      this.chunks.push(chunk);
      this.scene.add(chunk);
    }
    for (let i = 0; i < 24; i++) {
      const cloud = makeCloud();
      const yMin = (cloud.userData.yMin as number) ?? 44;
      const yMax = (cloud.userData.yMax as number) ?? 60;
      cloud.position.set(
        (Math.random() - 0.5) * 1140,
        yMin + Math.random() * (yMax - yMin),
        60 - Math.random() * 600,
      );
      this.clouds.push(cloud);
      this.cloudMats.push((cloud.children[0] as THREE.Sprite).material);
      this.scene.add(cloud);
    }
    for (let i = 0; i < 4; i++) {
      const flock = makeBirdFlock();
      const low = flock.group.userData.low === true;
      flock.group.position.set(
        (Math.random() - 0.5) * 260,
        low ? 4 + Math.random() * 6 : 8 + Math.random() * 14,
        -100 - Math.random() * 400,
      );
      this.flocks.push({ ...flock, phase: Math.random() * 10, vz: 4 + Math.random() * 6 });
      this.scene.add(flock.group);
    }
    this.buildRain();
  }

  private buildRain(): void {
    const COUNT = 900;
    this.rainPos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      this.rainPos[i * 3] = (Math.random() - 0.5) * 480;
      this.rainPos[i * 3 + 1] = Math.random() * 55;
      this.rainPos[i * 3 + 2] = 80 - Math.random() * 500;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    this.rain = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: this.snowy ? 0xffffff : 0xaebfce,
        size: this.snowy ? 0.75 : 0.4,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.rain.visible = false;
    this.scene.add(this.rain);
  }

  /** Slow weather cycles: clear → overcast → rain and back. */
  private updateWeather(dt: number): void {
    if (this.now > this.nextWeatherAt) {
      const roll = Math.random();
      this.weatherTarget = roll < 0.45 ? 0 : roll < 0.75 ? 0.55 : 1;
      this.nextWeatherAt = this.now + 45000 + Math.random() * 40000;
    }
    this.weather = THREE.MathUtils.damp(this.weather, this.weatherTarget, 0.12, dt);
    const w = this.weather;

    // Lightning strikes during a full storm.
    if (w > 0.85 && this.now > this.nextStrikeAt) {
      this.strikeLightning();
      this.nextStrikeAt = this.now + 3500 + Math.random() * 8500;
    } else if (w < 0.5) {
      this.nextStrikeAt = Math.max(this.nextStrikeAt, this.now + 4000);
    }
    this.lightningBoost = THREE.MathUtils.damp(this.lightningBoost, 0, 9, dt);

    // Day/night cycle: ~2min day, dusk, ~2min night, dawn (5-minute loop).
    this.dayPhase += (dt * Math.PI * 2) / 300;
    const cyc = (this.dayPhase / (Math.PI * 2)) % 1;
    const d =
      cyc < 0.4 ? 1 :
      cyc < 0.5 ? 1 - (cyc - 0.4) * 10 :
      cyc < 0.9 ? 0 : (cyc - 0.9) * 10;
    const dusk = (cyc >= 0.4 && cyc < 0.5) || cyc >= 0.9 ? 1 - Math.abs(2 * d - 1) : 0;
    this.dayness = d;

    this.sun.intensity =
      THREE.MathUtils.lerp(1.7, 0.55, w) * THREE.MathUtils.lerp(0.14, 1, d) + this.lightningBoost * 0.9;
    this.hemi.intensity =
      THREE.MathUtils.lerp(0.95, 0.55, w) * THREE.MathUtils.lerp(0.32, 1, d) + this.lightningBoost * 1.3;
    this.sun.color.set(0xfff2dd).lerp(new THREE.Color(0xff9a5a), dusk * 0.7).lerp(new THREE.Color(0xb9cdf0), d < 0.05 ? 1 : 0);
    this.sun.target.position.x = this.player.position.x; // shadows follow the player across country
    this.aimSun(cyc);
    const fog = this.scene.fog as THREE.Fog;
    paintSky(w, d, dusk, fog);
    setNight(Math.max(1 - d, w * 0.5));
    // Haze starts just beyond the player's plane, so aircraft stand out from the fields behind them.
    fog.near = THREE.MathUtils.lerp(105, 90, w);
    fog.far = THREE.MathUtils.lerp(640, 430, w);
    for (const m of this.cloudMats) {
      m.color.set(0xffffff).lerp(new THREE.Color(0xf2a679), dusk * 0.75).lerp(new THREE.Color(0x4b525c), w * 0.85).lerp(new THREE.Color(0x1d2735), (1 - d) * 0.92);
    }
    // Rain streaks fade in past the overcast stage.
    const rainAmount = Math.max(this.snowy ? 0.6 : 0, THREE.MathUtils.clamp((w - 0.6) / 0.4, 0, 1));
    this.rain.visible = rainAmount > 0.02;
    this.rain.position.x = this.camera.position.x;
    (this.rain.material as THREE.PointsMaterial).opacity = 0.55 * rainAmount;
    if (this.rain.visible) {
      for (let i = 0; i < this.rainPos.length; i += 3) {
        this.rainPos[i + 1] -= (this.snowy ? 9 : 58) * dt;
        if (this.snowy) {
          this.rainPos[i] += Math.sin(this.now * 0.001 + i) * 2.5 * dt;
          this.rainPos[i + 2] += this.scroll * dt;
          if (this.rainPos[i + 2] > 60) this.rainPos[i + 2] -= 500;
        }
        if (this.rainPos[i + 1] < 0) {
          this.rainPos[i] = (Math.random() - 0.5) * 480;
          this.rainPos[i + 1] = 50 + Math.random() * 8;
          this.rainPos[i + 2] = 80 - Math.random() * 500;
        }
      }
      (this.rain.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    }
    this.audio.setRain(this.snowy ? 0 : rainAmount);
  }

  /** One lightning strike: bolt in the distance, screen flash, delayed thunder. */
  strikeLightning(lifeMs = 170): void {
    const bolt = makeLightning();
    bolt.position.set(this.camera.position.x + (Math.random() - 0.5) * 440, 0, -120 - Math.random() * 280);
    this.scene.add(bolt);
    setTimeout(() => this.drop(bolt), lifeMs);
    this.lightningBoost = 1;
    const flash = document.getElementById('flash');
    if (flash) {
      flash.style.opacity = '0.3';
      setTimeout(() => { flash.style.opacity = '0'; }, 70);
    }
    this.audio.thunder(0.5 + Math.random() * 2);
  }

  private buildPlayer(): void {
    this.choosePlane(this.planeType);
  }

  /** Swap the player's airframe; safe to call from the menu for a live preview. */
  choosePlane(type: PlaneType): void {
    const def = PLANE_MAP[type] ?? PLANE_MAP[DEFAULT_PLANE];
    this.planeType = def.id;
    this.audio.setJet(JET_VOICES[def.id] ?? null);
    this.maxBombs = def.bombs;
    const pos = this.player?.position.clone();
    this.wear.release();
    if (this.player) this.dropPlane(this.player);
    const model = makePlane(def.form, def.body, def.wing, def.detail, def.id);
    const { group, prop, prop2 } = model;
    group.position.copy(pos ?? new THREE.Vector3(0, this.alt, PLAYER_Z));
    group.scale.setScalar(1.25); // offset the extra camera distance
    this.player = group;
    this.playerProp = prop;
    this.playerProp2 = prop2;
    this.airframe = model;
    for (const w of model.wingHalves ?? []) w.userData.baseRz = w.rotation.z;
    this.ctrl = { ail: 0, elev: 0, rud: 0, yaw: 0, flex: 0 };
    this.scene.add(group);
    this.warmup.expect(this.airTraffic());
  }

  private bindInput(): void {
    const typing = (e: KeyboardEvent) =>
      (e.target as HTMLElement | null)?.tagName === 'INPUT';
    window.addEventListener('keydown', (e) => {
      if (typing(e)) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    window.addEventListener('keydown', (e) => {
      if (typing(e)) return;
      if (e.key.toLowerCase() === 'm' && !e.repeat) {
        this.showAlert(this.audio.toggleSfx() ? '🔇 SOUND FX MUTED' : '🔊 SOUND FX ON');
      }
      if (e.key.toLowerCase() === 'n' && !e.repeat) {
        this.showAlert(this.audio.toggleMusic() ? '🔇 MUSIC MUTED' : '🎵 MUSIC ON');
      }
      if (e.key.toLowerCase() === 'p' && !e.repeat && this.state === 'playing') this.togglePhoto();
    });
  }

  private togglePhoto(): void {
    this.photo = !this.photo;
    this.audio.setSiren(0);
    document.getElementById('hud')?.classList.toggle('hidden', this.photo);
    document.getElementById('objective')?.classList.toggle('hidden', this.photo);
    document.getElementById('touch')?.classList.add('hidden');
    document.getElementById('photoHint')?.classList.toggle('hidden', !this.photo);
    if (this.photo) this.audio.setEngine(0.1);
  }

  // ---------------------------------------------------------- objectives & feats

  private showAlert(text: string): void {
    const el = document.getElementById('alert');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(this.alertTimer);
    this.alertTimer = window.setTimeout(() => el.classList.add('hidden'), 3500);
  }

  private pickObjective(fresh = false): void {
    if (this.run || (!this.daily && this.def.era === 'civil')) {
      this.objective = null;
      this.updateObjectiveHud();
      return;
    }
    if (this.daily) {
      const o = this.daily.order;
      this.objective = { ...OBJECTIVE_POOL[o[this.dailyPick++ % o.length]], have: 0 };
      this.updateObjectiveHud();
      return;
    }
    const prev = this.objective?.key;
    let pick = OBJECTIVE_POOL[Math.floor(Math.random() * OBJECTIVE_POOL.length)];
    while (pick.key === prev) pick = OBJECTIVE_POOL[Math.floor(Math.random() * OBJECTIVE_POOL.length)];
    this.objective = { ...pick, have: 0 };
    this.updateObjectiveHud();
    if (!fresh) this.showAlert(`🎯 NEW OBJECTIVE: DESTROY ${pick.need} ${pick.label}`);
  }

  private updateObjectiveHud(): void {
    const el = document.getElementById('objective');
    if (!el) return;
    const ob = this.objective, goal = this.goal, run = this.run;
    let text = ob ? `🎯 DESTROY ${ob.need} ${ob.label} (${ob.have}/${ob.need})` : '✈ FREE FLIGHT';
    if (run) text = goal ? `${run.at + 1}/${run.mission.goals.length}  ${this.jobs.text ?? `🎯 ${goalText(goal)}`}${goal.do !== 'job' && goal.need > 1 ? ` (${run.have}/${goal.need})` : ''}` : '★ MISSION COMPLETE';
    else if (this.jobs.text) text = this.jobs.text;
    if (this.daily) {
      const s = Math.max(0, Math.ceil((this.endAt - this.now) / 1000));
      text = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ${text}`;
    }
    if (el.textContent !== text) el.textContent = text;
  }

  private registerKill(key: string, tallyKey = key): void {
    this.killTally[tallyKey] = (this.killTally[tallyKey] ?? 0) + 1;
    this.sortieKills++;
    if (this.sortieKills === 1) this.emitAchv('first-blood', 'First Blood', 250);
    if (key === 'train' && ++this.trainKills >= 4) this.emitAchv('train-robber', 'Train Robber', 600);
    if (key === 'balloon' && ++this.balloonKills >= 2) this.emitAchv('balloon-buster', 'Balloon Buster', 500);
    if (key === 'zeppelin') this.emitAchv('zeppelin-down', 'Zeppelin Down', 500);
    if (this.score >= 2000) this.emitAchv('high-roller', 'High Roller (2,000 in one sortie)', 500);
    this.note('kill', [key, tallyKey]);
    const ob = this.objective;
    if (ob && key === ob.key) {
      ob.have++;
      if (ob.have >= ob.need) {
        this.award(ob.bonus);
        this.showAlert(`✔ OBJECTIVE COMPLETE  +${ob.bonus}`);
        this.pickObjective();
      } else {
        this.updateObjectiveHud();
      }
    }
  }

  // ---------------------------------------------------------- missions

  private get goal(): Goal | null {
    return this.run?.mission.goals[this.run.at] ?? null;
  }

  /** Something happened that a mission may be waiting for. */
  private note(act: Goal['do'], keys: string[]): void {
    const run = this.run, goal = this.goal;
    if (!run || !goal || this.state !== 'playing' || !meets(goal, act, keys)) return;
    if (++run.have >= goal.need) {
      run.at++;
      run.have = 0;
      this.award(500);
      if (this.goal) {
        this.showAlert(`✔ DONE!  NEXT: ${goalText(this.goal)}`);
        this.audio.chime([67, 72, 76], 0.1);
        this.openGoal();
      } else {
        this.wonAt = this.now + 3000;
        this.showAlert('★ MISSION COMPLETE');
        this.audio.chime([60, 64, 67, 72, 76, 79, 84], 0.12);
      }
    }
    this.updateObjectiveHud();
  }

  /** Set the world up for the goal that has just come up. */
  private openGoal(): void {
    const g = this.goal;
    this.nextBossAt = Infinity;
    this.bossDue = null;
    this.nextHelpAt = this.now + 1500;
    if (g?.do === 'boss') {
      this.bossDue = g.boss;
      this.nextBossAt = this.now + 5000;
    } else if (g?.do === 'job') this.jobs.begin(g.job, g.need);
    else if (g?.do === 'land' && g.on === 'runway') this.nextRunwayAt = Math.min(this.nextRunwayAt, this.now + 3000);
  }

  /** See that what the mission asks for keeps turning up. */
  private helpGoal(): void {
    const g = this.goal;
    if (!g || this.now < this.nextHelpAt) return;
    this.nextHelpAt = this.now + 3500;
    const key = g.do === 'kill' ? g.key : '';
    if (key === 'warship' || (g.do === 'land' && g.on === 'deck')) {
      if (this.currentBiome !== 'ocean') this.seaFor ||= 90000;
      else this.nextBiomeAt = Math.max(this.nextBiomeAt, this.now + 40000);
      return;
    }
    // Anything on land: leave the sea behind.
    const ashore = g.do === 'land' || (g.do === 'job' && g.job !== 'rescue') || key in { tank: 1, aagun: 1, depot: 1, balloon: 1 };
    if (ashore && this.currentBiome === 'ocean') this.nextBiomeAt = 0;
    const flying = (kind: EnemyKind): boolean => this.enemies.some((e) => e.kind === kind && !e.boss && e.group.position.z < PLAYER_Z - 40);
    if (key === 'ace') {
      if (!this.enemies.some((e) => e.ace)) this.spawnAce();
    } else if (key === 'bomber') {
      if (!flying('bomber')) this.spawnFormation();
    } else if (key === 'balloon') {
      if (!flying('balloon') && this.shoreAt(-480) < 0) this.spawnEnemy('balloon');
    } else if (key === 'plane') {
      if (this.enemies.filter((e) => e.group.position.z < PLAYER_Z - 60).length < 2) this.nextEnemyAt = Math.min(this.nextEnemyAt, this.now + 300);
    } else if (key === 'tank' || key === 'aagun' || key === 'depot') {
      if (this.groundObjs.filter((o) => o.kind === key && !o.dead && o.group.position.z < -200 && Math.abs(o.group.position.x - this.player.position.x) < 70).length < 2) this.spawnGroundObj(key);
    }
  }

  /** Set the season of the sky and the country below it. */
  private setConditions(c: Conditions): void {
    if (c.biome) this.currentBiome = c.biome;
    this.nextBiomeAt = this.now + 70000;
    this.seaFor = 0;
    this.weather = this.weatherTarget = c.weather ?? 0;
    this.nextWeatherAt = this.now + 120000;
    this.dayPhase = (c.time ?? 0.1) * Math.PI * 2;
  }

  /** A drop zone in the fields, or a raft on the nearest water. */
  private placeSpot(kind: 'dropzone' | 'raft'): GroundObj | null {
    let x = this.nearX(38), z = -505;
    if (kind === 'dropzone') {
      if (this.blocksRunwayLane('dropzone', x, 6)) return null;
    } else {
      const shore = Math.min(...[-470, -505, -540].map((q) => this.shoreAt(q)));
      if (shore > -110) x = Math.min(x, shore - 24);
      else {
        // Inland they are waiting on a lake big enough to land on.
        if (this.blocksRunwayLane('lake', x, 34)) return null;
        let lake = makeLake();
        for (let i = 0; i < 30 && lake.userData.r < 27; i++) {
          disposeGroup(lake);
          lake = makeLake();
        }
        z = -530;
        lake.scale.set(1.75, 1, 1.75);
        lake.userData.r *= 1.75;
        lake.position.set(x, 0, z);
        this.scene.add(lake);
        this.groundObjs.push({ group: lake, kind: 'lake', hp: 99, fireAt: Infinity, hillR: lake.userData.r });
        z -= 5;
      }
    }
    const group = kind === 'dropzone' ? makeDropZone() : makeRaft();
    group.position.set(x, 0, z);
    this.scene.add(group);
    const o: GroundObj = { group, kind, hp: 99, fireAt: Infinity };
    this.groundObjs.push(o);
    return o;
  }

  /** Civil aircraft carry supplies where others have a special weapon. */
  private dropSupplies(): void {
    if (this.def.era !== 'civil' || this.alt < 4) return;
    const next = this.giftsLeft > 0 && this.now >= this.nextGiftAt;
    if (!next && (!this.keys.has('x') || this.giftsLeft > 0 || this.now < this.nextGiftAt)) return;
    this.giftsLeft = (next ? this.giftsLeft : this.def.stick ?? 1) - 1;
    this.nextGiftAt = this.now + (this.giftsLeft > 0 ? 190 : 1100);
    const p = this.player.position, mesh = makeSupplies();
    mesh.position.set(p.x, p.y - 1, p.z);
    this.scene.add(mesh);
    this.bombs.push({ mesh, vy: 0, vz: 0, gift: true });
    this.audio.bombWhistle(0.3);
  }

  private emitAchv(id: string, label: string, bonus: number): void {
    if (this.achFired.has(id)) return;
    this.achFired.add(id);
    this.onAchievement(id, label, bonus);
  }

  // ------------------------------------------------------------- lifecycle

  start(plane?: PlaneType, order: { mission?: Mission; daily?: Daily } = {}): void {
    if (plane && plane !== this.planeType) this.choosePlane(plane);
    this.run = order.mission ? { mission: order.mission, at: 0, have: 0 } : null;
    this.daily = order.daily ?? null;
    this.dailyPick = this.wonAt = this.nextGiftAt = this.giftsLeft = 0;
    this.endAt = this.daily ? this.now + DAILY_SECONDS * 1000 : Infinity;
    // Clear any leftover entities from the previous sortie.
    for (const e of this.enemies) this.dropPlane(e.group);
    for (const o of this.groundObjs) this.dropGround(o);
    for (const b of this.bullets) this.drop(b.mesh);
    for (const b of this.bombs) this.drop(b.mesh);
    for (const p of this.particles) this.drop(p.mesh);
    for (const f of this.flashes) this.drop(f.mesh);
    this.enemies = [];
    this.groundObjs = [];
    this.bullets = [];
    this.bombs = [];
    this.particles = [];
    this.flashes = [];

    this.boss.reset();
    this.bossDue = null;
    this.nextBossAt = this.now + 120000;
    this.seaFor = 0;
    this.nextCarrierAt = 0;

    const special = SPECIALS[this.planeType] ?? null;
    this.ordnance.reset(special);
    if (special) this.showAlert(special.kind === 'gunners' ? `${special.name.toUpperCase()} ON BOARD` : `PRESS ${TOUCH ? '✨' : 'X'}: ${special.name.toUpperCase()}`);

    this.zoomT = -1;
    this.alt = 15;
    this.fuel = 100;
    this.bombsLeft = this.maxBombs;
    this.gunHeat = 0;
    this.overheated = false;
    this.lives = this.fullLives = PLANE_MAP[this.planeType].lives ?? 3;
    this.wear.mend();
    this.pickups.reset();
    this.santa.reset();
    this.doubleUntil = this.dryKills = 0;
    this.score = 0;
    this.invulnUntil = 0;
    this.nextEnemyAt = this.now + 2500;
    this.nextGroundAt = this.now + 800;
    this.nextRunwayAt = this.now + 13000;
    this.nextRiverAt = this.now + 8000;
    this.nextRoadAt = this.now + 24000;
    this.nextVillageAt = this.now + 30000;
    this.nextCastleAt = this.now + 80000;
    this.nextHillsAt = this.now + 14000;
    this.nextCanyonAt = this.now + 90000 + Math.random() * 30000;
    this.nextLakeAt = this.now + 9000;
    this.nextRailAt = this.now + 55000;
    this.nextFormationAt = this.now + 75000;
    this.nextAceAt = this.now + 120000;
    this.nextAirfieldAt = this.now + 90000;
    this.nextCoastAt = this.now + 5000;
    this.startedAt = this.now;
    this.lastHitAt = this.now;
    this.sortieKills = 0;
    this.trainKills = 0;
    this.balloonKills = 0;
    this.killTally = {};
    this.canyonLow = 0;
    this.photo = false;
    const sky = this.run ? this.run.mission.sky ?? {} : this.daily?.sky;
    if (sky) this.setConditions(sky);
    if (this.daily) {
      this.nextBossAt = this.now + 90000;
      this.bossDue = this.daily.boss;
    }
    this.jobs.reset(this.run || this.daily ? [] : this.def.crossing ? ['crossing'] : this.def.era === 'civil' ? (this.def.floats ? ['rescue', 'supply', 'mail'] : ['supply', 'mail']) : this.def.floats ? ['rescue'] : [], this.def.crossing);
    this.pickObjective(true);
    document.getElementById('objective')?.classList.remove('hidden');
    this.player.position.set(0, this.alt, PLAYER_Z);
    this.camera.position.x = 0;
    this.player.visible = true;
    this.mode = 'flying';
    this.speedFactor = 1;
    this.activeRunway = null;
    this.pad = null;
    this.orbit = null;
    this.held = this.yaw = this.siren = 0;
    this.audio.init();
    this.audio.startMusic();
    this.warmup.finish();
    this.state = 'playing';
    if (this.run) {
      this.openGoal();
      this.updateObjectiveHud();
    }
  }

  /** The aircraft that a flight in this one may bring on, and this one with a wingtip gone. */
  private airTraffic(): (() => THREE.Object3D)[] {
    const foe = this.foe, heavy = bomberOf(foe), list: (() => THREE.Object3D)[] = [];
    if (foe) {
      list.push(() => makeFoe(foe).group, () => makeFoe(foe, true).group);
      if (FOES[foe].speed > 55) list.push(() => makeFoe('b52').group); // their flying giant
    } else {
      for (const k of ['mono', 'bi', 'tri'] as const) {
        const info = ENEMY_INFO[k];
        list.push(() => makePlane(ENEMY_FORMS[info.shape as PlaneShape], info.body, info.wing, 0xeed8d4, `enemy-${k}`).group);
      }
      list.push(
        () => makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4, 'enemy-bi').group,
        () => makePlane(ENEMY_FORMS.tri, 0x8c1f1f, 0x1f1f22, 0xeed8d4, 'enemy-ace').group,
      );
    }
    list.push(() => (heavy ? makeFoe(heavy) : makeEnemyBomber()).group);
    const player = this.player;
    list.push(() => this.wear.sample(player));
    return list;
  }

  /** The enemy's fighter of the player's own time, if it has one. */
  private get foe(): Foe | null {
    return foeOf(PLANE_MAP[this.planeType]);
  }

  private makeBomber(): PlaneModel {
    const heavy = bomberOf(this.foe);
    return heavy ? makeFoe(heavy) : makeEnemyBomber();
  }

  /** An enemy escort or parked fighter. */
  private makeEscort(): PlaneModel {
    return this.foe ? makeFoe(this.foe) : makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4, 'enemy-bi');
  }

  /** Current ground-scroll speed; the world slows while rolling down a runway. */
  private get scroll(): number {
    return WORLD_SPEED * this.speedFactor;
  }

  /** Touch-control hooks: virtual buttons feed the same key set as the keyboard. */
  press(key: string): void {
    this.keys.add(key);
  }

  release(key: string): void {
    this.keys.delete(key);
  }

  update(dt: number, now: number): void {
    this.now = now;
    if (this.state === 'menu') this.warmup.step();
    this.keepPace(dt);
    this.animateAirframe(dt);

    // Photo mode: freeze the world, orbit the camera.
    if (this.photo) {
      const rot = 1.6 * dt;
      if (this.keys.has('ArrowLeft')) this.photoYaw -= rot;
      if (this.keys.has('ArrowRight')) this.photoYaw += rot;
      if (this.keys.has('ArrowUp')) this.photoPitch = Math.min(1.4, this.photoPitch + rot);
      if (this.keys.has('ArrowDown')) this.photoPitch = Math.max(0.05, this.photoPitch - rot);
      if (this.keys.has('w')) this.photoDist = Math.max(14, this.photoDist - 45 * dt);
      if (this.keys.has('s')) this.photoDist = Math.min(220, this.photoDist + 45 * dt);
      const t = this.player.position;
      this.camera.position.set(
        t.x + Math.sin(this.photoYaw) * Math.cos(this.photoPitch) * this.photoDist,
        t.y + Math.sin(this.photoPitch) * this.photoDist,
        t.z + Math.cos(this.photoYaw) * Math.cos(this.photoPitch) * this.photoDist,
      );
      this.camera.up.set(0, 1, 0);
      this.camera.lookAt(t);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.playerProp.rotation.z += (30 + 20 * this.speedFactor) * dt;
    if (this.playerProp2) this.playerProp2.rotation.z -= (30 + 20 * this.speedFactor) * dt; // counter-rotating
    for (const q of this.airframe.propsOuter ?? []) q.rotation.z = this.playerProp.rotation.z;

    // A hovering plane rises clear before it moves off; the gunship holds its target in view while it circles.
    const still = this.pad && (this.mode === 'landing' || (this.pad === 'hover' && this.alt < 5));
    if (this.orbit) this.speedFactor = THREE.MathUtils.clamp((PLAYER_Z - this.orbit.group.position.z) / 40, 0, 1);
    else this.speedFactor = THREE.MathUtils.damp(this.speedFactor, still ? (this.pad === 'deck' ? SHIP_SPEED / WORLD_SPEED : 0) : this.mode === 'landing' ? 0.35 : this.mode === 'flying' ? this.ordnance.pace : 1, still ? this.padBrake : 2.5, dt);
    if (still || this.orbit || this.ordnance.pace !== 1) this.delaySpawns(dt * 1000 * (1 - this.speedFactor));

    if (this.state === 'playing') {
      const throttle =
        this.keys.has('ArrowUp') ? 0.25 : this.keys.has('ArrowDown') ? -0.1 : 0;
      this.audio.setEngine(THREE.MathUtils.clamp(
        0.4 * (this.orbit ? 1 : this.speedFactor) + throttle + (this.alt / MAX_ALT) * 0.25 +
          (this.mode === 'takeoff' ? 0.35 : 0) + (this.pad === 'hover' ? 0.35 : 0),
        0.12,
        1,
      ));
    } else {
      this.audio.setEngine(this.state === 'over' ? 0 : 0.1);
    }
    this.updateSiren(dt);

    if (this.state === 'playing') {
      if (this.now - this.lastHitAt > 180000) {
        this.emitAchv('untouchable', 'Untouchable (3 min unhit)', 600);
      }
      this.updatePlayer(dt);
      this.updateFuel(dt);
      this.updateSpawns();
      this.updateBoss(dt);
      const calm = this.slowMotion(dt);
      this.updateEnemies(dt * calm);
      this.updateGroundObjs(dt);
      this.updateBullets(dt * calm);
      this.updateBombs(dt);
      this.ordnance.update(dt, this.keys.has('x'), this.mode === 'flying');
      this.pickups.update(dt, this.mode === 'flying');
      if (this.snowy) this.santa.update(dt, this.mode === 'flying');
      this.jobs.update(dt, this.mode === 'landing' && this.pad === 'water' && this.alt < 1);
      this.dropSupplies();
      this.helpGoal();
      this.updateWear();
      this.updateObjectiveHud();
      this.updateHud();
      if (this.wonAt && this.now > this.wonAt) this.close('MISSION COMPLETE');
      else if (this.now > this.endAt) this.close('TIME UP');
    }

    this.updateTerrain(dt);
    this.updateWeather(dt);
    this.updateEffects(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  // ------------------------------------------------------------- player

  /** Control surfaces, prop blur, exhaust, gear, and a little sideslip on the player's airframe. */
  private animateAirframe(dt: number): void {
    const a = this.airframe;
    if (!a) return;
    const flying = this.mode === 'flying' && this.state === 'playing';
    const steer = flying ? (this.keys.has('ArrowLeft') ? 1 : this.keys.has('ArrowRight') ? -1 : 0) : 0;
    const pitchIn = flying ? (this.keys.has('ArrowUp') ? 1 : this.keys.has('ArrowDown') ? -1 : 0) : 0;
    const c = this.ctrl;
    c.ail = THREE.MathUtils.damp(c.ail, steer * 0.45, 14, dt);
    c.elev = THREE.MathUtils.damp(c.elev, -pitchIn * 0.4, 14, dt);
    c.rud = THREE.MathUtils.damp(c.rud, -steer * 0.3, 10, dt);
    c.yaw = THREE.MathUtils.damp(c.yaw, this.player.rotation.z * 0.35, 2.2, dt);
    c.flex = THREE.MathUtils.damp(c.flex, pitchIn * 0.035, 5, dt);
    for (const p of a.aileronsL ?? []) deflect(p, HINGE_X, -c.ail);
    for (const p of a.aileronsR ?? []) deflect(p, HINGE_X, c.ail);
    for (const p of a.elevators ?? []) deflect(p, HINGE_X, c.elev);
    for (const p of a.rudders ?? []) deflect(p, HINGE_Y, c.rud);
    for (const w of a.wingHalves ?? []) {
      w.rotation.z = (w.userData.baseRz as number) + (w.userData.side as number) * c.flex;
    }
    for (const w of a.warp ?? []) w.morphTargetInfluences![0] = (-(w.userData.side as number) * c.ail) / 0.45;
    // The nose lags the bank a little, like a real turn entry.
    this.player.rotation.y = flying ? c.yaw + this.yaw : THREE.MathUtils.damp(this.player.rotation.y, 0, 6, dt);
    const spin = this.orbit ? 1 : THREE.MathUtils.clamp(this.speedFactor, 0.35, 1);
    for (const d of a.propDiscs ?? []) (d.material as THREE.MeshBasicMaterial).opacity = 0.5 * spin;
    flickerFlames(a);
    if (a.gear) {
      const p = this.player.position;
      const low = this.mode !== 'flying' || this.alt < 5;
      a.gear.visible = low && this.pad !== 'water' && !(this.def.floats && this.waterRun(p.x, p.z) > 0);
    }
    if (a.swivels?.length) {
      const down = this.pad === 'hover' && (this.mode === 'landing' || this.alt < 8);
      this.nozzles = THREE.MathUtils.damp(this.nozzles, down ? Math.PI / 2 : 0, 4, dt);
      for (const s of a.swivels) s.rotation.x = this.nozzles;
    }
    if (this.now > this.muzzleUntil) for (const m of a.muzzles ?? []) m.visible = false;
  }

  private updatePlayer(dt: number): void {
    const p = this.player.position;

    if (this.mode === 'landing') {
      // Rolling down the runway: wheels on, level attitude, tanks filling.
      if (this.pad === 'hover') this.alt = THREE.MathUtils.damp(this.alt, 0.45, 1.9, dt);
      else if (this.pad === 'water') this.alt = THREE.MathUtils.damp(this.alt, -0.1 + Math.sin(this.now * 0.002) * 0.07, 6, dt);
      else if (this.pad === 'deck' && this.activeRunway) {
        this.alt = DECK.h + 0.45 + this.activeRunway.group.position.y;
        p.x += (this.activeRunway.group.position.x - (this.activeRunway.homeX ?? 0)) - this.deckX;
        this.deckX = this.activeRunway.group.position.x - (this.activeRunway.homeX ?? 0);
      } else this.alt = 0.45;
      if (this.pad && this.pad !== 'deck') this.kickUp(this.pad);
      p.y = this.alt;
      this.player.rotation.z = THREE.MathUtils.lerp(this.player.rotation.z, 0, 0.15);
      this.player.rotation.x = THREE.MathUtils.lerp(this.player.rotation.x, 0, 0.15);
      const runwayEnding =
        !this.activeRunway || this.activeRunway.group.position.z > this.player.position.z + 18;
      // Away from a runway it stays put until fully loaded, or until told to climb.
      const leave = this.pad
        ? this.keys.has('ArrowUp') || (this.fuel >= 100 && this.bombsLeft >= this.maxBombs && !this.repairing && !this.jobs.boarding)
        : (this.fuel >= 100 && !this.repairing) || runwayEnding;
      if (leave) {
        this.mode = 'takeoff';
        this.hud.refuel.textContent = 'TAKING OFF';
      }
      return;
    }

    if (this.mode === 'takeoff') {
      // Off a carrier it is catapulted to the bows before it climbs.
      const rolling = this.pad === 'deck' && this.activeRunway && p.z > this.activeRunway.group.position.z - DECK.l + 6;
      if (!rolling) this.alt += 10 * dt;
      p.y = this.alt;
      if (this.pad && this.pad !== 'deck' && this.alt < 6) this.kickUp(this.pad);
      this.player.rotation.x = THREE.MathUtils.lerp(this.player.rotation.x, rolling ? 0 : this.pad === 'hover' ? 0.05 : 0.24, 0.1);
      if (this.alt >= 12) {
        this.mode = 'flying';
        this.activeRunway = null;
        this.pad = null;
      }
      return;
    }

    const stats = this.def;
    let bank = 0;
    let pitch = 0;

    if (stats.broadside) bank = this.flyGunship(dt);
    if (this.orbit) {
      // Flown by flyGunship until the trigger is released or the pilot steers away.
    } else if (this.keys.has('ArrowLeft')) {
      p.x -= stats.steer * dt;
      bank = 0.42;
    } else if (this.keys.has('ArrowRight')) {
      p.x += stats.steer * dt;
      bank = -0.42;
    }
    if (this.orbit) {
      this.alt = THREE.MathUtils.damp(this.alt, Math.max(this.alt, ORBIT_ALT), 1.6, dt);
    } else if (this.keys.has('ArrowUp')) {
      this.alt = Math.min(MAX_ALT, this.alt + stats.climb * dt);
      pitch = 0.28; // nose up
    } else if (this.keys.has('ArrowDown')) {
      this.alt -= stats.dive * dt;
      pitch = -0.3; // nose down
    }

    const gust = this.jobs.gust();
    p.x += gust.x * dt;
    this.alt = Math.min(MAX_ALT, this.alt + (this.alt > 5 ? gust.y : 0) * dt);

    const reach = LATERAL_RANGE + (this.orbit ? ORBIT_R * 1.5 : 0);
    p.x = THREE.MathUtils.clamp(p.x, -reach, reach);
    p.y = Math.max(0.2, this.alt);
    this.player.rotation.z = THREE.MathUtils.lerp(this.player.rotation.z, bank, 0.12);
    this.player.rotation.x = THREE.MathUtils.lerp(this.player.rotation.x, pitch, 0.12);

    // Flying into a structure is an immediate crash.
    this.checkStructureCollision();

    const ship = this.deckUnder();
    if (ship) {
      this.beginDeck(ship);
      return;
    }
    if (this.setDown(stats)) return;

    // Ground contact: touching down on a runway starts the landing rollout;
    // anywhere else it's a crash.
    if (this.alt <= MIN_SAFE_ALT) {
      const runway = this.runwayUnder();
      if (runway) {
        this.beginLanding(runway);
        return;
      }
      if (this.alt <= 0.25) {
        this.playerHit(true);
        this.alt = 12;
      }
    }

    // Weapons.
    // Guns build heat with every shot; overheating locks them until they cool.
    this.gunHeat = Math.max(0, this.gunHeat - 22 * dt);
    if (this.overheated && this.gunHeat <= 55) this.overheated = false;
    const fired = this.keys.has(' ') && this.now > this.nextGunAt && (!this.overheated || this.ordnance.hot);
    if (fired) {
      const hot = this.ordnance.hot;
      this.nextGunAt = this.now + stats.gunMs * (hot ? 0.6 : 1);
      // Tuned so every airframe gets ~30 continuous shots before overheating,
      // regardless of its fire rate (cooling runs during the burst).
      if (!hot) this.gunHeat += 100 / 30 + 0.022 * stats.gunMs;
      if (this.gunHeat >= 100) {
        this.gunHeat = 100;
        this.overheated = true;
        this.showAlert('⚠ GUNS OVERHEATED');
      }
      this.audio.gun();
      this.muzzleUntil = this.now + 55;
      for (const m of this.airframe.muzzles ?? []) {
        m.visible = true;
        m.rotation.z = Math.random() * Math.PI;
        m.scale.setScalar(0.8 + Math.random() * 0.5);
      }
      if (stats.broadside) this.fireBroadside(false);
      else for (const gx of [-1.1, 1.1]) {
        this.spawnBullet(
          new THREE.Vector3(p.x + gx, p.y + 1.1, p.z - 3.2),
          new THREE.Vector3(0, 0, -230),
          false,
          hot ? 0xffffff : undefined,
        );
        const b = this.bullets[this.bullets.length - 1];
        b.own = true;
        if (!hot) continue;
        b.hot = 3;
        b.mesh.scale.set(2.2, 2.2, 2);
      }
    }
    if (fired && stats.cannon) {
      // Aimed at the ground a fixed way ahead, whatever the height.
      const from = new THREE.Vector3(p.x, p.y - 0.4, p.z - 5), t = STRAFE_RANGE / 230;
      this.spawnBullet(from, new THREE.Vector3((Math.random() - 0.5) * 6, -from.y / t, -230), false);
      this.bullets[this.bullets.length - 1].strafe = 0.5;
    }
    if (this.keys.has('b') && this.now > this.nextBombAt && this.alt > 3 && this.bombsLeft >= 1) {
      // Quick stick drops: hold B to walk bombs across a target.
      this.nextBombAt = this.now + (stats.giant ? 1500 : stats.broadside ? 900 : 320);
      this.bombsLeft -= 1;
      if (stats.broadside) this.fireBroadside(true);
      else this.dropBomb(stats.giant);
    }

    // Damage blink.
    this.player.visible =
      this.now > this.invulnUntil || Math.floor(this.now / 90) % 2 === 0;
  }

  private dropBomb(giant?: boolean, light = false, dx = 0): void {
    const p = this.player.position;
    if (!light) this.audio.bombWhistle(Math.sqrt((2 * Math.max(1, p.y)) / GRAVITY));
    const bomb = makeBomb();
    if (giant) bomb.scale.setScalar(2.6);
    bomb.position.set(p.x + dx, p.y - 0.8, p.z);
    bomb.rotation.x = Math.PI / 2; // carried level, nose forward
    this.bombs.push({ mesh: bomb, vy: 0, vz: 0, giant, light });
    this.scene.add(bomb);
  }

  /** Data for the aircraft being flown. */
  private get def(): PlaneDef {
    return PLANE_MAP[this.planeType] ?? PLANE_MAP[DEFAULT_PLANE];
  }

  // ------------------------------------------------------------- special types

  /** The Stuka's siren winds up as it dives. */
  private updateSiren(dt: number): void {
    const diving = !!this.def.siren && this.state === 'playing' && this.mode === 'flying' && this.keys.has('ArrowDown');
    this.siren = THREE.MathUtils.damp(this.siren, diving ? 1 : 0, diving ? 2.2 : 5, dt);
    this.audio.setSiren(this.siren);
  }

  /** How fast others move while a special slows the world down, 1 being normal; they shoot as much slower. */
  private slowMotion(dt: number): number {
    const calm = this.mode === 'flying' && this.ordnance.pace < 1 ? THREE.MathUtils.clamp(this.speedFactor, 0, 1) : 1;
    if (calm < 1) {
      const wait = dt * 1000 * (1 - calm);
      this.nextEnemyAt += wait;
      for (const e of this.enemies) e.fireAt += wait;
      for (const o of this.groundObjs) o.fireAt += wait;
    }
    return calm;
  }

  /** Hold back everything due to appear on the ground while the ground itself stands still. */
  private delaySpawns(ms: number): void {
    this.nextGroundAt += ms;
    this.nextRunwayAt += ms;
    this.nextRiverAt += ms;
    this.nextRoadAt += ms;
    this.nextVillageAt += ms;
    this.nextCastleAt += ms;
    this.nextHillsAt += ms;
    this.nextCanyonAt += ms;
    this.nextLakeAt += ms;
    this.nextRailAt += ms;
    this.nextAirfieldAt += ms;
    this.nextCoastAt += ms;
  }

  /** Start a landing away from a runway, if this aircraft can and there is room. */
  private setDown(stats: PlaneDef): boolean {
    const p = this.player.position;
    const sinking = this.keys.has('ArrowDown') || this.fuel <= 0;
    if (stats.hover && sinking && this.alt < 4.5) {
      if ([0, SET_DOWN / 2, SET_DOWN].every((d) => this.openGround(p.x, p.z - d))) {
        this.beginPad('hover', SET_DOWN);
        for (const chunk of this.chunks) clearPlants(chunk, (x, z) => Math.hypot(x - p.x, z + chunk.position.z - p.z + SET_DOWN) < 9);
        return true;
      }
      if (this.now > this.nextNoRoomAt && !this.nearRunway(p.x, p.z)) {
        this.nextNoRoomAt = this.now + 4000;
        this.showAlert('⚠ NO ROOM TO SET DOWN HERE');
      }
    }
    if (stats.floats && this.alt <= MIN_SAFE_ALT) {
      const run = this.waterRun(p.x, p.z);
      if (run > 0) {
        this.beginPad('water', run);
        return true;
      }
    }
    return false;
  }

  private beginPad(pad: 'hover' | 'water', run: number): void {
    if (this.fuel < 10) this.emitAchv('dead-stick', 'Dead-Stick Landing', 500);
    this.mode = 'landing';
    this.pad = pad;
    this.padBrake = this.scroll / run;
    this.hud.refuel.textContent = 'REFUELING';
    this.hud.refuel.classList.remove('hidden');
  }

  /** Sideways travel of the deck when it was last looked at, to carry the aircraft along. */
  private deckX = 0;

  /** The carrier the aircraft is about to touch down on. */
  private deckUnder(): GroundObj | null {
    const p = this.player.position;
    return this.groundObjs.find((o) => {
      const dz = p.z - o.group.position.z, dx = p.x - o.group.position.x;
      return o.kind === 'carrier' && dz > -14 && dz < DECK.l + 1 && dx > -DECK.w + 2 && dx < DECK.w - 4 && this.alt > DECK.h - 1 && this.alt < DECK.h + 0.75;
    }) ?? null;
  }

  /** Down on the deck: the wires stop it in a few lengths. */
  private beginDeck(ship: GroundObj): void {
    if (this.fuel < 10) this.emitAchv('dead-stick', 'Dead-Stick Landing', 500);
    this.mode = 'landing';
    this.pad = 'deck';
    this.activeRunway = ship;
    this.deckX = ship.group.position.x - (ship.homeX ?? 0);
    this.padBrake = (this.scroll - SHIP_SPEED) / THREE.MathUtils.clamp(this.player.position.z - ship.group.position.z + DECK.l * 0.45, 9, 42);
    this.hud.refuel.textContent = 'REFUELING';
    this.hud.refuel.classList.remove('hidden');
    this.award(500);
    this.showAlert('⚓ DECK LANDING!  +500');
    this.audio.chime([74, 79], 0.1);
    this.emitAchv('tailhook', 'Tailhook', 1000);
    this.jobs.touchdown(true);
    this.note('land', ['deck']);
  }

  private nearRunway(x: number, z: number): boolean {
    return this.groundObjs.some((o) => o.kind === 'runway' && Math.abs(o.group.position.x - x) < 14 && Math.abs(o.group.position.z - z) < 60);
  }

  /** True when nothing but fields lies around this spot. */
  private openGround(x: number, z: number): boolean {
    if (x < this.shoreAt(z) + 8 || this.nearRunway(x, z)) return false;
    return this.groundObjs.every((o) => {
      const at = o.group.position;
      if (o.kind === 'runway') return true;
      if (o.river) {
        const rel = z - at.z;
        return Math.abs(rel) > RIVER_LEN / 2 || Math.abs(x - at.x - riverXAt(o.river, rel)) > CLEARING[o.kind]![0] + 3;
      }
      const r = o.hillR ? Math.max(o.hillR, o.hillRz ?? 0) : STRUCT_HIT[o.kind]?.r ?? 16;
      return Math.hypot(x - at.x, z - at.z) > r + 5;
    });
  }

  /** Open water ahead of a flying boat touching down here; 0 when this is land, or something is in the way. */
  private waterRun(x: number, z: number): number {
    let run = 0;
    if (x < this.shoreAt(z) - 4 && x < this.shoreAt(z - SET_DOWN) - 2) run = SET_DOWN;
    for (const o of this.groundObjs) {
      if (run) break;
      const dx = x - o.group.position.x, dz = z - o.group.position.z;
      if (o.kind === 'lake') {
        // Inside its uneven shore, with some water left ahead.
        const edge = (x: number, z: number): number => (o.group.userData.edge as (a: number) => number)(Math.atan2(z, x)) * o.group.scale.x - 2;
        const wet = (d: number): boolean => Math.hypot(dx, dz - d) < edge(dx, dz - d);
        if (wet(0) && wet(4)) {
          run = 4;
          while (run < SET_DOWN && wet(run + 3)) run += 1;
        }
      } else if (o.kind === 'river' && o.river && Math.abs(dz) < RIVER_LEN / 2 - 90) {
        if (Math.abs(dx - riverXAt(o.river, dz)) < RIVER_WIDTH / 2 - 1) run = 12;
      }
    }
    if (!run) return 0;
    const blocked = this.groundObjs.some((o) => {
      if (o.kind === 'carrier') return Math.abs(x - o.group.position.x) < DECK.w + 8 && Math.abs(z - run / 2 - o.group.position.z) < DECK.l + run;
      const r = o.kind === 'bridge' ? 9 : STRUCT_HIT[o.kind]?.r ?? (o.kind === 'hill' ? o.hillR! : 0);
      return r > 0 && Math.hypot(x - o.group.position.x, z - run - o.group.position.z) < r + 7;
    });
    return blocked ? 0 : run;
  }

  /** Dust blown out from under a hovering jet, or spray round a flying boat's hull. */
  private kickUp(pad: 'hover' | 'water'): void {
    if (this.now < this.nextPuffAt || (pad === 'water' && this.speedFactor < 0.08)) return;
    this.nextPuffAt = this.now + 45;
    const p = this.player.position, a = Math.random() * Math.PI * 2, light = 0.3 + 0.7 * this.dayness;
    const puff = makeSmoke((pad === 'water' ? 0.95 : 0.62) * light);
    if (pad === 'hover') puff.material.color.multiply(new THREE.Color(1, 0.9, 0.72));
    puff.userData.size = pad === 'water' ? 1.3 : 1.9;
    puff.scale.setScalar(0.01);
    puff.position.set(p.x + Math.cos(a) * 2, 1.4, p.z + Math.sin(a) * 2);
    const out = pad === 'water' ? 5 : 13, life = pad === 'water' ? 0.7 : 1.1;
    this.particles.push({ mesh: puff, vel: new THREE.Vector3(Math.cos(a) * out, 1.2, Math.sin(a) * out), grav: 0, life, maxLife: life });
    this.scene.add(puff);
  }

  /**
   * Gunship: hold a trigger with something on the ground in reach and it flies a left-hand circle around
   * it, port guns bearing, taking the next target when that one is gone. Returns the bank.
   */
  private flyGunship(dt: number): number {
    const p = this.player.position;
    const firing = (this.keys.has(' ') || this.keys.has('b')) && !this.boss.active && !this.keys.has('ArrowLeft') && !this.keys.has('ArrowRight');
    this.held = firing ? this.held + dt : 0;
    if (!firing) this.orbit = null;
    else if (this.orbit ? this.orbit.dead || this.orbit.group.position.z > 10 : this.held > 0.3) this.orbit = this.groundTarget(this.orbit ? 110 : 170);

    if (!this.orbit) {
      if (this.yaw === 0) return 0;
      // Roll out the short way, back to the usual heading and place on the screen.
      this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
      p.x -= Math.sin(this.yaw) * 45 * dt;
      const bank = -this.yaw * 0.3;
      this.yaw = THREE.MathUtils.damp(this.yaw, 0, 2.6, dt);
      p.z = THREE.MathUtils.damp(p.z, PLAYER_Z, 2, dt);
      if (Math.abs(this.yaw) < 0.005 && Math.abs(p.z - PLAYER_Z) < 0.05) {
        this.yaw = 0;
        p.z = PLAYER_Z;
      }
      return THREE.MathUtils.clamp(bank, -0.5, 0.5);
    }
    const t = this.orbit.group.position;
    const dx = p.x - t.x, dz = p.z - t.z;
    // Heading along the circle here, turned inward when outside it and outward when inside.
    const want = Math.atan2(-dz, dx) + THREE.MathUtils.clamp((Math.hypot(dx, dz) - ORBIT_R) / 22, -1.2, 1.2);
    const turn = THREE.MathUtils.clamp(Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw)) * 4, -1.9, 1.9);
    this.yaw += turn * dt;
    const v = 45 + (WORLD_SPEED - 45) * this.speedFactor;
    p.x -= Math.sin(this.yaw) * v * dt;
    p.z += (this.scroll - Math.cos(this.yaw) * v) * dt;
    return turn * 0.28;
  }

  /** Nearest thing worth shooting on the ground, preferring the port side. */
  private groundTarget(range: number): GroundObj | null {
    const p = this.player.position;
    let best: GroundObj | null = null, least = Infinity;
    for (const o of this.groundObjs) {
      if (o.dead || !GROUND_STATS[o.kind].score) continue;
      const dx = o.group.position.x - p.x, dz = o.group.position.z - p.z;
      const d = Math.hypot(dx, dz), port = (-Math.cos(this.yaw) * dx + Math.sin(this.yaw) * dz) / (d || 1);
      if (d > range || o.group.position.z > 0 || Math.abs(o.group.position.x) > LATERAL_RANGE + 20) continue;
      const cost = d + (port < -0.1 ? 45 : 0);
      if (cost < least) [best, least] = [o, cost];
    }
    return best;
  }

  /** One round from the port guns, led onto the nearest fighter to that side or the target on the ground. */
  private fireBroadside(shell: boolean): void {
    const p = this.player.position, speed = shell ? 150 : 230;
    const port = new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw));
    const from = p.clone().addScaledVector(port, 3).setY(p.y - 0.4);
    const to = p.clone().addScaledVector(port, 50).setY(0);
    const lead = new THREE.Vector3(0, 0, this.scroll);
    const nearest = (reach: number) => this.enemies
      .filter((e) => !e.armoured && e.group.position.distanceTo(p) < reach && e.group.position.clone().sub(p).normalize().dot(port) > -0.3)
      .sort((a, b) => a.group.position.distanceTo(p) - b.group.position.distanceTo(p))[0];
    const near = this.orbit && this.orbit.group.position.distanceTo(p) < (shell ? 150 : 100) ? this.orbit : null;
    const ground = near ?? this.groundTarget(shell ? 150 : 100);
    const air = shell ? undefined : nearest(this.boss.active ? 170 : ground ? 60 : 120);
    if (air) {
      to.copy(air.group.position);
      lead.z = air.kind === 'balloon' ? this.scroll : this.scroll * 0.35 + air.speed;
    } else if (ground) {
      to.copy(ground.group.position).setY(0.3);
      lead.z += ground.vz ?? 0;
      if (ground.kind === 'tank') lead.x = ground.vx ?? 0;
    }
    const spread = air ? 1 : shell ? 0 : 5;
    to.addScaledVector(lead, from.distanceTo(to) / speed);
    to.x += (Math.random() - 0.5) * spread;
    to.z += (Math.random() - 0.5) * spread;
    this.spawnBullet(from, to.sub(from).normalize().multiplyScalar(speed), false);
    const round = this.bullets[this.bullets.length - 1];
    round.strafe = 0.25;
    if (!shell) return;
    round.shell = true;
    round.mesh.scale.setScalar(2.4);
    this.audio.explosion();
  }

  private updateFuel(dt: number): void {
    if (this.mode === 'landing') {
      if (this.pad && this.pad !== 'deck' && this.alt > 1) return; // not down yet
      this.fuel = Math.min(100, this.fuel + 45 * dt);
      this.ordnance.rearm();
      this.repairT += dt;
      if (this.repairT >= REPAIR_TIME && this.repairT - dt < REPAIR_TIME && this.lives < this.fullLives) {
        this.lives++;
        this.wear.mend();
        this.showAlert(this.lives < this.fullLives ? '🔧 PATCHED UP: ONE HIT REPAIRED' : '🔧 GOOD AS NEW');
        this.audio.chime([67, 71, 74], 0.08);
      }
      this.bombsLeft = Math.min(this.maxBombs, this.bombsLeft + (this.def.giant ? 2.5 : 12) * dt); // ground crew rearming
      return;
    }
    if (this.mode === 'flying') this.hud.refuel.classList.add('hidden');
    this.fuel -= (this.burning ? 1.7 : 1.3) * (this.def.thirst ?? 1) * dt; // a holed tank leaks

    if (this.fuel <= 0) {
      this.fuel = 0;
      this.alt -= 6 * dt; // engine out, forced descent — a runway can still save you
      if (this.alt <= 0.3 && !this.runwayUnder()) {
        this.gameOver('OUT OF FUEL');
      }
    }
  }

  /** Crash when the plane occupies the same space as solid structure or terrain. */
  private checkStructureCollision(): void {
    const p = this.player.position;
    if (this.boss.struck(p)) {
      this.playerHit(true);
      this.alt = 18;
      return;
    }
    for (const o of this.groundObjs) {
      const pos = o.group.position;
      const dx = Math.abs(pos.x - p.x);
      const dz = Math.abs(pos.z - p.z);
      let hit = false;
      let safeAlt = 14;
      if (o.kind === 'bridge' && !o.dead) {
        // The deck is solid, but a daring pilot can fly under it.
        hit = dz < 3.5 && dx < 15.5 && this.alt > 2.6 && this.alt < 5.4;
        if (!hit && dz < 2.5 && dx < 15 && this.alt <= 2.6) {
          this.emitAchv('limbo', 'Under the Bridge', 500);
        }
      } else if (o.kind === 'carrier') {
        // Below the deck is steel; the island stands along her starboard side.
        const fx = p.x - pos.x, fz = p.z - pos.z;
        hit = dz < DECK.l && dx < DECK.w && this.alt <= DECK.h - 1;
        hit ||= fx > DECK.w - 4 && fx < DECK.w + 1 && fz > -12 && fz < 4 && this.alt < DECK.h + 7;
      } else if (o.kind === 'hill') {
        // Terrain: height falls off from the summit; domes are round, peaks conical.
        const r = o.hillR ?? 10;
        const h = o.hillH ?? 10;
        if (o.hillShape === 'dome') {
          const rz = o.hillRz ?? r;
          const n = Math.hypot((pos.x - p.x) / r, (pos.z - p.z) / rz);
          hit = n < 1 && this.alt < h * Math.sqrt(1 - n * n) + 0.7;
        } else {
          const d = Math.hypot(pos.x - p.x, pos.z - p.z);
          hit = d < r && this.alt < h * (1 - d / r) + 0.7;
        }
        safeAlt = Math.min(MAX_ALT - 4, h + 5);
      } else if (o.kind === 'canyon' && o.river) {
        // Inside the gorge you can fly below the rims; the walls are solid.
        const rel = p.z - pos.z;
        if (Math.abs(rel) < RIVER_LEN / 2) {
          const wallH = CANYON_WALL_H * canyonTaper(rel);
          const dxc = p.x - (pos.x + riverXAt(o.river, rel));
          hit = Math.abs(dxc) > CANYON_WIDTH / 2 - 2 && this.alt < wallH + 0.7;
          safeAlt = wallH + 6;
          // Canyon running: distance covered inside the gorge, below the rims.
          if (!hit && Math.abs(dxc) < CANYON_WIDTH / 2 - 2 && this.alt < 12 && wallH > 10) {
            this.canyonLow += this.scroll * (1 / 60);
            if (this.canyonLow > 600) this.emitAchv('canyon-runner', 'Canyon Runner', 600);
          }
        }
      } else {
        const dims = STRUCT_HIT[o.kind];
        if (!dims) continue;
        const h = o.dead ? 2.2 : dims.h; // wreckage is low enough to skim over
        hit = dz < dims.r && dx < dims.r && this.alt < h;
      }
      if (hit) {
        this.playerHit(true); // crash explosion + lost life
        this.alt = safeAlt;
        return;
      }
    }
  }

  private runwayUnder(): GroundObj | null {
    const p = this.player.position;
    return (
      this.groundObjs.find(
        (o) =>
          o.kind === 'runway' &&
          Math.abs(o.group.position.x - p.x) < 6.5 &&
          Math.abs(o.group.position.z - p.z) < 34,
      ) ?? null
    );
  }

  private beginLanding(runway: GroundObj): void {
    if (this.fuel < 10) this.emitAchv('dead-stick', 'Dead-Stick Landing', 500);
    this.mode = 'landing';
    this.activeRunway = runway;
    this.alt = 0.45;
    this.hud.refuel.textContent = 'REFUELING';
    this.hud.refuel.classList.remove('hidden');
    this.jobs.touchdown();
    this.note('land', ['runway']);
  }

  // ------------------------------------------------------------- spawning

  private updateSpawns(): void {
    this.callBoss();
    if (this.now > this.nextEnemyAt) {
      this.nextEnemyAt = this.now + (2300 + Math.random() * 2200) * (this.boss.active ? 2.6 : this.jobs.kind ? 1.7 : 1);
      this.spawnEnemy();
    }
    if (this.now > this.nextGroundAt) {
      this.nextGroundAt = this.now + 1700 + Math.random() * 1800;
      const roll = (): GroundKind => {
        const r = Math.random();
        return r < 0.26 ? 'building' :
          r < 0.46 ? 'aagun' :
          r < 0.62 ? 'tank' :
          r < 0.75 ? 'factory' :
          r < 0.87 ? 'depot' : 'windmill';
      };
      // One where the player is heading, and more off to the sides to go after.
      this.spawnGroundObj(roll());
      this.spawnGroundObj(roll(), true);
      this.spawnGroundObj(roll(), true);
    }
    if (this.now > this.nextRunwayAt) {
      // If targets are blocking the lane right now, retry shortly instead.
      this.nextRunwayAt = this.spawnGroundObj('runway')
        ? this.now + (this.jobs.kind === 'crossing' ? 9000 : 15000 + Math.random() * 9000)
        : this.now + (this.jobs.kind === 'crossing' ? 700 : 4000); // somebody is looking for one
    }
    // Canyons and railways check first so rivers/roads don't monopolize the lane slot.
    if (this.now > this.nextCanyonAt) {
      this.nextCanyonAt = this.spawnCanyon()
        ? this.now + 90000 + Math.random() * 60000
        : this.now + 9000;
    }
    if (this.now > this.nextRailAt) {
      this.nextRailAt = this.spawnRailway()
        ? this.now + 80000 + Math.random() * 50000
        : this.now + 8000;
    }
    if (this.now > this.nextFormationAt && !this.boss.active) {
      this.spawnFormation();
      this.nextFormationAt = this.now + 100000 + Math.random() * 60000;
    }
    if (this.now > this.nextAceAt && !this.boss.active && this.jobs.kind !== 'mail') {
      this.spawnAce();
      this.nextAceAt = this.now + 150000 + Math.random() * 90000;
    }
    if (this.now > this.nextAirfieldAt) {
      this.nextAirfieldAt = this.spawnAirfield()
        ? this.now + 130000 + Math.random() * 80000
        : this.now + 10000;
    }
    if (this.now > this.nextCoastAt) {
      const open = this.shoreAt(-520) > LATERAL_RANGE;
      if (open) this.spawnWarship();
      else if (this.currentBiome === 'coast') this.spawnCoastTarget();
      this.nextCoastAt = this.now + (open ? 4500 + Math.random() * 3500 : 14000 + Math.random() * 12000);
    }
    if (this.now > this.nextCarrierAt && this.shoreAt(-600) > 100 && this.shoreAt(-500) > 100) {
      this.nextCarrierAt = this.spawnCarrier() ? this.now + 17000 + Math.random() * 6000 : this.now + 1500;
    }
    if (this.now > this.nextRiverAt) {
      this.nextRiverAt = this.spawnRiver()
        ? this.now + 40000 + Math.random() * 16000
        : this.now + 6000;
    }
    if (this.now > this.nextRoadAt) {
      this.nextRoadAt = this.spawnRoad()
        ? this.now + 40000 + Math.random() * 16000
        : this.now + 6000;
    }
    if (this.now > this.nextVillageAt) {
      this.nextVillageAt = this.spawnVillage()
        ? this.now + 55000 + Math.random() * 35000
        : this.now + 8000;
    }
    if (this.now > this.nextCastleAt) {
      this.nextCastleAt = this.spawnCastle()
        ? this.now + 140000 + Math.random() * 80000
        : this.now + 10000;
    }
    if (this.now > this.nextHillsAt) {
      this.nextHillsAt = this.spawnHills()
        ? this.now + 9000 + Math.random() * 8000
        : this.now + 7000;
    }
    if (this.now > this.nextLakeAt) {
      this.nextLakeAt = this.spawnLake()
        ? this.now + 9000 + Math.random() * 8000
        : this.now + 6000;
    }
  }

  /** Every few minutes something huge turns up. */
  private callBoss(): void {
    if (this.boss.active || this.now < this.nextBossAt || this.mode !== 'flying' || this.jobs.kind === 'crossing') return;
    const gunship = !!this.def.broadside;
    this.bossDue ??= !gunship && Math.random() < 0.4 ? 'battleship' : this.foe ? 'fortress' : 'airship';
    if (this.bossDue === 'battleship') {
      // She needs open water, and for as long as the fight lasts.
      if (this.currentBiome !== 'ocean') this.seaFor ||= 150000;
      else this.nextBiomeAt = Math.max(this.nextBiomeAt, this.now + 130000);
      if (this.shoreAt(-620) < 300 || this.shoreAt(-420) < 300) return;
    }
    // Slow-firing guns meet a softer target.
    this.boss.start(this.bossDue, THREE.MathUtils.clamp((130 / this.def.gunMs) ** 1.4, 0.5, 1.7), gunship);
    this.bossDue = null;
  }

  private updateBoss(dt: number): void {
    this.boss.update(dt, this.mode !== 'flying');
  }

  /** Room between ships about to appear. */
  private seaRoom(x: number, gap: number): boolean {
    return this.groundObjs.every((o) => (o.kind !== 'warship' && o.kind !== 'carrier') || o.group.position.z > -400 || Math.abs(o.group.position.x - x) > gap);
  }

  private spawnWarship(): void {
    const x = Math.random() < 0.6 ? this.nearX(45) : this.anyX();
    if (this.boss.afloat || !this.seaRoom(x, 34)) return;
    const ship = makeWarship();
    ship.position.set(x, 0, -510);
    ship.rotation.y = (Math.random() - 0.5) * 1.2;
    this.scene.add(ship);
    this.groundObjs.push({ group: ship, kind: 'warship', hp: GROUND_STATS.warship.hp, fireAt: this.now + 1500 });
  }

  /** A friendly carrier steaming the same way, weaving a little. */
  private spawnCarrier(): boolean {
    const x = this.nearX(this.fuel < 40 ? 20 : 42, LATERAL_RANGE - 20);
    if (!this.seaRoom(x, 40)) return false;
    const group = makeCarrier();
    group.position.set(x, 0, -570);
    this.scene.add(group);
    this.groundObjs.push({ group, kind: 'carrier', hp: 99, fireAt: Infinity, homeX: x, vz: -SHIP_SPEED, sweepSeed: Math.random() * 6 });
    this.showAlert('⚓ CARRIER AHEAD: LAND TO REFUEL');
    return true;
  }

  /** A random x within `spread` of the player, inside the country they can reach. */
  private nearX(spread: number, limit = LATERAL_RANGE): number {
    return THREE.MathUtils.clamp(this.player.position.x + (Math.random() - 0.5) * 2 * spread, -limit, limit);
  }

  /** A random x anywhere in that country. */
  private anyX(): number {
    return (Math.random() - 0.5) * 2 * LATERAL_RANGE;
  }

  private spawnEnemy(only?: EnemyKind): void {
    const roll = Math.random();
    const kind: EnemyKind = only ??
      (      roll >= 0.84 && this.shoreAt(-480) > 0 ? 'blimp' : // no balloon can be moored at sea
      roll < 0.36 ? 'bi' : roll < 0.53 ? 'mono' : roll < 0.7 ? 'tri' : roll < 0.84 ? 'blimp' : 'balloon');
    const foe = kind === 'blimp' || kind === 'balloon' ? null : this.foe;
    const info = { ...ENEMY_INFO[kind], ...(foe && FOES[foe]) };

    // Deeper into the sortie, some fighters come from behind and overtake you.
    const fromBehind =
      kind !== 'blimp' && kind !== 'balloon' &&
      this.now - this.startedAt > 45000 && Math.random() < 0.35;

    const parts = dressEnemy(
      kind === 'blimp' ? makeBlimp() :
      kind === 'balloon' ? makeBalloon() :
      foe ? makeFoe(foe) :
      makePlane(ENEMY_FORMS[info.shape as PlaneShape], info.body, info.wing, 0xeed8d4, `enemy-${kind}`),
    );
    const { group, prop } = parts;

    const alt =
      kind === 'blimp' ? 22 + Math.random() * 12 :
      kind === 'balloon' ? 20 + Math.random() * 8 :
      6 + Math.random() * 30;
    if (fromBehind) {
      group.rotation.y = 0; // flying away from the camera, faster than you
      group.position.set(this.nearX(26), alt, 70);
    } else {
      group.rotation.y = Math.PI; // heading toward the player
      group.position.set(this.nearX(40), alt, -480);
    }
    this.scene.add(group);

    const speed =
      kind === 'blimp' ? 8 + Math.random() * 8 :
      kind === 'balloon' ? 0 :
      foe ? FOES[foe].speed + Math.random() * 35 :
      kind === 'mono' ? 55 + Math.random() * 30 :
      kind === 'tri' ? 30 + Math.random() * 30 :
      35 + Math.random() * 40;

    this.enemies.push({
      group,
      prop,
      parts,
      kind,
      mode: fromBehind ? 'overtake' : 'attack',
      alt,
      speed: fromBehind ? -(WORLD_SPEED * 0.35) - (45 + Math.random() * 30) : speed,
      wobble: Math.random() * Math.PI * 2,
      hp: info.hp,
      hitR: info.hitR,
      score: info.score,
      fireAt: this.now + 1000 + Math.random() * 1500,
    });
  }

  private spawnGroundObj(kind: GroundKind, anywhere = false): boolean {
    const place = (): number => (anywhere ? this.anyX() : this.nearX(kind === 'runway' ? 30 : 40));
    let x = place();
    for (let tries = 0; tries < 8 && this.blocksRunwayLane(kind, x); tries++) x = place();
    if (this.blocksRunwayLane(kind, x)) return false;

    let group: THREE.Group;
    let barrel: THREE.Group | undefined;
    let vx: number | undefined;
    if (kind === 'building') group = makeBuilding();
    else if (kind === 'runway') group = makeRunway();
    else if (kind === 'factory') group = makeFactory();
    else if (kind === 'depot') group = makeDepot();
    else if (kind === 'windmill') {
      const model = makeWindmill();
      group = model.group;
      barrel = model.barrel;
    }
    else if (kind === 'tank') {
      const model = makeTank();
      group = model.group;
      barrel = model.barrel;
      vx = (Math.random() < 0.5 ? -1 : 1) * (3.5 + Math.random() * 3.5);
    } else {
      const model: AAGunModel = makeAAGun();
      group = model.group;
      barrel = model.barrel;
    }
    let beam: THREE.Group | undefined;
    if (kind === 'aagun') {
      beam = makeSearchBeam();
      beam.position.set(0, 2.5, 0);
      beam.visible = false;
      group.add(beam);
    }
    group.position.set(x, 0, -500);
    this.scene.add(group);
    this.groundObjs.push({
      group, kind, barrel, vx, beam, homeX: x,
      sweepSeed: Math.random() * 10,
      hp: GROUND_STATS[kind].hp,
      fireAt: this.now + 1500,
    });
    return true;
  }

  /** True when another long lane (river/road) still overlaps the spawn horizon. */
  private laneBusy(): boolean {
    if (this.seaFor || [-460, -560, -700].some((z) => this.shoreAt(z) > -30)) return true;
    return this.groundObjs.some(
      (o) => isLane(o.kind) && o.group.position.z - RIVER_LEN / 2 < -480,
    );
  }

  /** Village: a church surrounded by a loose cluster of cottages. */
  private spawnVillage(): boolean {
    const cx = this.nearX(60);
    if (this.blocksRunwayLane('building', cx, 10)) return false;
    const church = makeChurch();
    church.position.set(cx, 0, -520);
    this.scene.add(church);
    this.groundObjs.push({ group: church, kind: 'building', hp: 2, fireAt: Infinity });
    let placed = 1;
    const count = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const hx = cx + (Math.random() - 0.5) * 42;
      if (this.blocksRunwayLane('building', hx)) continue;
      const house = Math.random() < 0.7 ? makeCottage() : makeBuilding();
      house.position.set(hx, 0, -498 - Math.random() * 85);
      this.scene.add(house);
      this.groundObjs.push({ group: house, kind: 'building', hp: 2, fireAt: Infinity });
      placed++;
    }
    return placed >= 4;
  }

  /** Rare landmark fortress — the biggest prize on the map. */
  private spawnCastle(): boolean {
    const x = this.nearX(60);
    if (this.blocksRunwayLane('building', x, 10)) return false;
    const castle = makeCastle();
    castle.position.set(x, 0, -515);
    this.scene.add(castle);
    this.groundObjs.push({ group: castle, kind: 'castle', hp: GROUND_STATS.castle.hp, fireAt: Infinity });
    return true;
  }

  /** Railway with a rolling train: a locomotive and 4-6 freight cars. */
  private spawnRailway(): boolean {
    if (this.laneBusy()) return false;
    const params: RiverParams = {
      amp: 14 + Math.random() * 12,
      waveLen: 800 + Math.random() * 300,
      phase: Math.random() * Math.PI * 2,
      amp2: 4 + Math.random() * 4,
      waveLen2: 200 + Math.random() * 100,
      phase2: Math.random() * Math.PI * 2,
      sideIn: Math.random() < 0.5 ? -1 : 1,
      sideOut: Math.random() < 0.5 ? -1 : 1,
    };
    const baseX = this.nearX(40, 165);
    const group = makeRailway(params);
    const centerZ = -500 - RIVER_LEN / 2;
    group.position.set(baseX, 0, centerZ);
    this.scene.add(group);
    const rail: GroundObj = { group, kind: 'rail', hp: 99, fireAt: Infinity, river: params };
    this.groundObjs.push(rail);

    const dir = Math.random() < 0.5 ? -1 : 1;
    const vz = dir * (13 + Math.random() * 6);
    const startRel = -dir * (RIVER_LEN / 2 - 200);
    const cars = 5 + Math.floor(Math.random() * 3);
    for (let i = 0; i < cars; i++) {
      const rel = startRel - dir * 7.6 * i;
      const car = i === 0 ? makeLocomotive() : makeTrainCar();
      car.position.set(baseX + riverXAt(params, rel), 0, centerZ + rel);
      this.scene.add(car);
      this.groundObjs.push({
        group: car, kind: 'train', host: rail, vz,
        loco: i === 0,
        hp: i === 0 ? 2 : 1,
        scoreOverride: i === 0 ? 200 : undefined,
        fireAt: Infinity,
      });
    }
    return true;
  }

  /** Bomber formation: a heavy bomber with two fighter escorts. */
  private spawnFormation(): void {
    const alt = 18 + Math.random() * 10;
    const cx = this.nearX(20);
    const bomberModel = dressEnemy(this.makeBomber());
    bomberModel.group.rotation.y = Math.PI;
    bomberModel.group.position.set(cx, alt, -480);
    this.scene.add(bomberModel.group);
    const info = ENEMY_INFO.bomber;
    this.enemies.push({
      group: bomberModel.group, prop: bomberModel.prop, prop2: bomberModel.prop2, parts: bomberModel,
      kind: 'bomber', mode: 'attack', alt,
      speed: 22 + Math.random() * 8, wobble: Math.random() * 6,
      hp: info.hp, hitR: info.hitR, score: info.score,
      fireAt: this.now + 2000,
    });
    for (const side of [-1, 1]) {
      const esc = dressEnemy(this.makeEscort());
      esc.group.rotation.y = Math.PI;
      esc.group.position.set(cx + side * 13, alt + 2, -470);
      this.scene.add(esc.group);
      const bi = { ...ENEMY_INFO.bi, ...(this.foe && FOES[this.foe]) };
      this.enemies.push({
        group: esc.group, prop: esc.prop, parts: esc, kind: 'bi', mode: 'attack', alt: alt + 2,
        speed: 26 + Math.random() * 8, wobble: Math.random() * 6,
        hp: bi.hp, hitR: bi.hitR, score: bi.score,
        fireAt: this.now + 1500 + Math.random() * 1000,
      });
    }
    this.showAlert('⚠ BOMBER FORMATION SIGHTED');
  }

  /** A named enemy ace: tough, fast, aggressive. */
  private spawnAce(): void {
    const foe = this.foe, names = foe ? FOES[foe].aces : ACE_NAMES;
    const name = names[Math.floor(Math.random() * names.length)];
    const model = dressEnemy(foe ? makeFoe(foe, true) : makePlane(ENEMY_FORMS.tri, 0x8c1f1f, 0x1f1f22, 0xeed8d4, 'enemy-ace'));
    model.group.rotation.y = Math.PI;
    const alt = 10 + Math.random() * 20;
    model.group.position.set(this.nearX(26), alt, -480);
    this.scene.add(model.group);
    this.enemies.push({
      group: model.group, prop: model.prop, parts: model, kind: 'tri', mode: 'attack', alt,
      speed: 60 + Math.random() * 25, wobble: Math.random() * 6,
      hp: 6, hitR: 4.2, score: 500, ace: name,
      fireAt: this.now + 800,
    });
    this.showAlert(`⚠ ACE ATTACK: ${name}`);
  }

  /** Enemy airfield compound: hangars, tower, parked planes, and a guard gun. */
  private spawnAirfield(): boolean {
    const side = Math.random() < 0.5 ? -1 : 1;
    const bx = THREE.MathUtils.clamp(this.player.position.x + side * (28 + Math.random() * 12), -LATERAL_RANGE, LATERAL_RANGE);
    if (this.blocksRunwayLane('building', bx, 14)) return false;
    const push = (group: THREE.Group, kind: GroundKind, dx: number, dz: number, extra?: Partial<GroundObj>): void => {
      group.position.set(bx + dx, 0, -500 - dz);
      this.scene.add(group);
      this.groundObjs.push({
        group, kind, hp: GROUND_STATS[kind].hp, fireAt: this.now + 1500, ...extra,
      });
    };
    push(makeHangar(), 'hangar', -9, 8);
    push(makeHangar(), 'hangar', 9, 26);
    push(makeControlTower(), 'tower', -6, 48);
    const parkedCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < parkedCount; i++) {
      const parked = this.makeEscort();
      if (parked.gear) parked.gear.visible = true;
      for (const d of parked.propDiscs ?? []) d.visible = false;
      for (const f of parked.flames ?? []) f.visible = false;
      const plane = parked.group;
      plane.rotation.y = Math.random() * Math.PI * 2;
      push(plane, 'parked', 6 + Math.random() * 6, 60 + i * 14);
    }
    const gun = makeAAGun();
    const beam = makeSearchBeam();
    beam.position.set(0, 2.5, 0);
    beam.visible = false;
    gun.group.add(beam);
    push(gun.group, 'aagun', -side * 14, 40, { barrel: gun.barrel, beam, sweepSeed: Math.random() * 10 });
    return true;
  }

  /** Coastal targets while flying the coast biome: warships at sea, lighthouses ashore. */
  private spawnCoastTarget(): void {
    const shore = this.shoreAt(-510);
    if (shore < -100) return; // the sea has not reached this stretch yet
    if (Math.random() < 0.6) {
      const ship = makeWarship();
      ship.position.set(-(95 + Math.random() * 125), 0, -510);
      ship.rotation.y = (Math.random() - 0.5) * 0.6;
      this.scene.add(ship);
      this.groundObjs.push({ group: ship, kind: 'warship', hp: GROUND_STATS.warship.hp, fireAt: Infinity });
    } else {
      const lh = makeLighthouse();
      lh.position.set(shore + 9, 0, -510);
      this.scene.add(lh);
      this.groundObjs.push({ group: lh, kind: 'lighthouse', hp: GROUND_STATS.lighthouse.hp, fireAt: Infinity });
    }
  }

  /** X of the waterline at a world z; far off to the left when there is no sea. */
  private shoreAt(z: number): number {
    const chunk = this.chunks.find((c) => Math.abs(c.position.z - z) <= CHUNK_D / 2);
    return chunk ? (chunk.userData.shore as (z: number) => number)(z - chunk.position.z) : -920;
  }

  /** Clear trees and hedges from under a ground object. */
  private makeClearing(o: GroundObj, chunks: THREE.Group[]): void {
    const at = o.group.position;
    const size = CLEARING[o.kind] ?? (o.hillR ? [o.hillR * 1.15, (o.hillRz ?? o.hillR) * 1.15] : null);
    if (!size) return;
    const [w, d] = size;
    for (const chunk of chunks) {
      const cz = chunk.position.z;
      if (Math.abs(cz - at.z) > CHUNK_D / 2 + (o.river ? RIVER_LEN / 2 : d)) continue;
      clearPlants(chunk, (x, z) => {
        const rel = z + cz - at.z;
        if (!o.river) return Math.abs(x - at.x) < w && Math.abs(rel) < d;
        if (Math.abs(rel) > RIVER_LEN / 2) return false;
        const off = Math.abs(x - at.x - riverXAt(o.river, rel));
        if (off > w * 4) return false;
        const slope = (riverXAt(o.river, rel + 6) - riverXAt(o.river, rel - 6)) / 12;
        return off / Math.hypot(1, slope) < w;
      });
    }
  }

  /** A pond or small lake off in the fields. */
  private spawnLake(): boolean {
    const x = this.anyX();
    if (this.blocksRunwayLane('lake', x, 8)) return false;
    const lake = makeLake();
    lake.position.set(x, 0, -510 - Math.random() * 30);
    this.scene.add(lake);
    this.groundObjs.push({ group: lake, kind: 'lake', hp: 99, fireAt: Infinity, hillR: lake.userData.r });
    return true;
  }

  /** Terrain ridges: mostly chains of smooth rolling hills, sometimes steep peaks. */
  private spawnHills(): boolean {
    const cx = this.anyX();
    let placed = 0;
    if (Math.random() < 0.7) {
      // Rolling country: 2-4 wide overlapping grassy domes.
      let x = cx;
      const count = 2 + Math.floor(Math.random() * 3);
      let z = -505 - Math.random() * 30;
      for (let i = 0; i < count; i++) {
        const r = 13 + Math.random() * 9;
        const h = 5 + Math.random() * 6;
        const rz = r * (0.8 + Math.random() * 0.5);
        if (!this.blocksRunwayLane('hill', x, r - 10)) {
          const hill = makeRollingHill(r, h, rz, this.currentBiome);
          hill.position.set(x, 0, z);
          this.scene.add(hill);
          this.groundObjs.push({
            group: hill, kind: 'hill', hp: 99, fireAt: Infinity,
            hillR: r, hillH: h, hillRz: rz, hillShape: 'dome',
          });
          placed++;
        }
        x += r * (0.9 + Math.random() * 0.6) * (Math.random() < 0.3 ? -1 : 1);
        z -= Math.random() * 24;
      }
    } else {
      // Steep peaks with rocky crowns.
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const r = 9 + Math.random() * 8;
        const h = 9 + Math.random() * 11;
        const hx = cx + i * (r * 1.5) * (Math.random() < 0.5 ? -1 : 1);
        if (this.blocksRunwayLane('hill', hx, r - 10)) continue;
        const hill = makeHill(r, h, this.currentBiome);
        hill.position.set(hx, 0, -505 - Math.random() * 40);
        this.scene.add(hill);
        this.groundObjs.push({
          group: hill, kind: 'hill', hp: 99, fireAt: Infinity,
          hillR: r, hillH: h, hillShape: 'cone',
        });
        placed++;
      }
    }
    return placed > 0;
  }

  /** A long canyon run: dive below the rim, follow the gorge, climb out. */
  private spawnCanyon(): boolean {
    if (this.laneBusy()) return false;
    const params: RiverParams = {
      amp: 18 + Math.random() * 20,
      waveLen: 700 + Math.random() * 300,
      phase: Math.random() * Math.PI * 2,
      amp2: 4 + Math.random() * 4,
      waveLen2: 160 + Math.random() * 80,
      phase2: Math.random() * Math.PI * 2,
      sideIn: 1,
      sideOut: 1,
      edgePush: 0, // canyon ends stay in line; you fly in over the tapered walls
    };
    const baseX = this.nearX(10, 130);
    const group = makeCanyon(params, this.currentBiome);
    group.position.set(baseX, 0, -500 - RIVER_LEN / 2);
    this.scene.add(group);
    this.groundObjs.push({ group, kind: 'canyon', hp: 99, fireAt: Infinity, river: params });
    return true;
  }

  /** True when placing here would land in the sea or collide with a runway or a lane's course. */
  private blocksRunwayLane(kind: GroundKind, x: number, extra = 0): boolean {
    if ([-450, -500, -550, -600].some((z) => x < this.shoreAt(z) + 22 + extra)) return true;
    for (const o of this.groundObjs) {
      if (isLane(o.kind) && o.river) {
        // Everything scrolls at the same speed, so a newly spawned object stays
        // aligned with the river section sharing its spawn z forever — check
        // the course at exactly that section (plus the object's z extent).
        const rel = -500 - o.group.position.z;
        const halfSpan = kind === 'runway' ? 45 : 20;
        const laneMargin = o.kind === 'canyon' ? 56 : 24;
        for (let dz = -halfSpan; dz <= halfSpan; dz += 15) {
          const r = rel + dz;
          if (Math.abs(r) > RIVER_LEN / 2) continue;
          if (Math.abs(o.group.position.x + riverXAt(o.river, r) - x) < laneMargin + extra) return true;
        }
      } else if ((kind === 'runway' || o.kind === 'runway') && o.kind !== 'river') {
        if (o.group.position.z < -380 && Math.abs(o.group.position.x - x) < 18 + extra) return true;
      }
    }
    return false;
  }

  /** Long meandering river with bridges where it crosses the corridor, and barges. */
  private spawnRiver(): boolean {
    if (this.laneBusy()) return false;
    const params: RiverParams = {
      amp: 60 + Math.random() * 70,
      waveLen: 500 + Math.random() * 400,
      phase: Math.random() * Math.PI * 2,
      amp2: 10 + Math.random() * 14,
      waveLen2: 120 + Math.random() * 100,
      phase2: Math.random() * Math.PI * 2,
      sideIn: Math.random() < 0.5 ? -1 : 1,
      sideOut: Math.random() < 0.5 ? -1 : 1,
    };
    const baseX = this.nearX(40, 75);
    const group = makeRiver(params);
    const centerZ = -500 - RIVER_LEN / 2;
    group.position.set(baseX, 0, centerZ);
    this.scene.add(group);
    const river: GroundObj = { group, kind: 'river', hp: 99, fireAt: Infinity, river: params };
    this.groundObjs.push(river);

    // Bridges only where the river is within the player's reach.
    const bridgeSpots: number[] = [];
    for (let tries = 0; tries < 40 && bridgeSpots.length < 5; tries++) {
      const rz = (Math.random() - 0.5) * (RIVER_LEN - 400);
      if (Math.abs(baseX + riverXAt(params, rz)) > LATERAL_RANGE) continue;
      if (bridgeSpots.some((s) => Math.abs(s - rz) < 200)) continue;
      bridgeSpots.push(rz);
    }
    for (const rz of bridgeSpots) {
      const bridge = makeBridge();
      bridge.position.set(baseX + riverXAt(params, rz), 0, centerZ + rz);
      this.scene.add(bridge);
      this.groundObjs.push({ group: bridge, kind: 'bridge', hp: GROUND_STATS.bridge.hp, fireAt: Infinity });
    }

    const shipCount = 2 + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < shipCount; i++) {
      const rz = (Math.random() - 0.5) * (RIVER_LEN - 300);
      const ship = makeShip();
      ship.position.set(baseX + riverXAt(params, rz), 0, centerZ + rz);
      this.scene.add(ship);
      this.groundObjs.push({
        group: ship, kind: 'ship', hp: GROUND_STATS.ship.hp, fireAt: Infinity,
        host: river, vz: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5),
      });
    }
    return true;
  }

  /** Country road with truck traffic running both directions. */
  private spawnRoad(): boolean {
    if (this.laneBusy()) return false;
    const params: RiverParams = {
      amp: 40 + Math.random() * 55,
      waveLen: 620 + Math.random() * 380,
      phase: Math.random() * Math.PI * 2,
      amp2: 6 + Math.random() * 9,
      waveLen2: 150 + Math.random() * 120,
      phase2: Math.random() * Math.PI * 2,
      sideIn: Math.random() < 0.5 ? -1 : 1,
      sideOut: Math.random() < 0.5 ? -1 : 1,
    };
    const baseX = this.nearX(40, 115);
    const group = makeRoad(params);
    const centerZ = -500 - RIVER_LEN / 2;
    group.position.set(baseX, 0, centerZ);
    this.scene.add(group);
    const road: GroundObj = { group, kind: 'road', hp: 99, fireAt: Infinity, river: params };
    this.groundObjs.push(road);

    const carCount = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < carCount; i++) {
      const rz = (Math.random() - 0.5) * (RIVER_LEN - 300);
      const car = makeCar();
      car.position.set(baseX + riverXAt(params, rz), 0, centerZ + rz);
      this.scene.add(car);
      this.groundObjs.push({
        group: car, kind: 'car', hp: GROUND_STATS.car.hp, fireAt: Infinity,
        host: road,
        // Alternate direction so traffic runs both ways.
        vz: (i % 2 === 0 ? 1 : -1) * (9 + Math.random() * 6),
      });
    }
    return true;
  }

  // ------------------------------------------------------------- entities

  private updateEnemies(dt: number): void {
    const p = this.player.position;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.boss) continue;
      const pos = e.group.position;
      e.wobble += dt * 2.2;
      e.prop.rotation.z += 45 * dt;
      if (e.prop2) e.prop2.rotation.z -= 45 * dt;
      for (const q of e.parts?.propsOuter ?? []) q.rotation.z = e.prop.rotation.z;
      if (e.parts) animateEnemyParts(e.parts, e.wobble);

      const blimp = e.kind === 'blimp';
      const balloon = e.kind === 'balloon';
      const bomber = e.kind === 'bomber';

      if (balloon) {
        // Tethered to the ground: moves with the world, just bobs.
        pos.z += this.scroll * dt;
        pos.y = e.alt + Math.sin(e.wobble * 0.5) * 0.5;
      } else {
        pos.z += (this.scroll * 0.35 + e.speed) * dt;

        // Overtakers race ahead, then swing around and join the attack.
        if (e.mode === 'overtake' && pos.z < -350) {
          e.mode = 'attack';
          e.speed = 35 + Math.random() * 40;
          e.group.rotation.y = Math.PI;
        }

        // Pursue the player at range, but commit to the attack line on final
        // approach so head-on collisions stay dodgeable. Aces press harder;
        // blimps and bombers hold course.
        const track = blimp || bomber ? 0 : e.ace ? 14 : 9;
        const pursuing = track > 0 && e.mode === 'attack' && pos.z < PLAYER_Z - 70 ? 1 : 0;
        // The further you slip away to one side, the harder they turn after you.
        const aside = p.x - pos.x;
        pos.x += (THREE.MathUtils.clamp(aside, -1, 1) * (track + Math.min(40, Math.max(0, Math.abs(aside) - 15) * 0.6)) * pursuing +
          Math.sin(e.wobble) * (blimp ? 0.6 : e.ace ? 6 : 3)) * dt;
        e.alt += THREE.MathUtils.clamp(p.y - e.alt, -1, 1) * 2.4 * pursuing * dt;
        pos.y = e.alt;
        e.group.rotation.z = Math.sin(e.wobble) * (blimp ? 0.03 : 0.15);

        // Fire when in the approach window.
        if (e.mode === 'attack' && this.now > e.fireAt && pos.z > -300 && pos.z < PLAYER_Z - 10) {
          e.fireAt = this.now + (
            blimp || bomber ? 2600 + Math.random() * 1600 :
            e.ace ? 900 + Math.random() * 500 :
            1500 + Math.random() * 1400
          );
          const muzzle = blimp ? pos.clone().setY(pos.y - 3.5) : pos.clone();
          const dir = new THREE.Vector3().subVectors(p, muzzle).normalize()
            .multiplyScalar(blimp || bomber ? 65 : 85);
          this.spawnBullet(muzzle, dir, true, blimp || bomber ? P.flak : undefined);
        }
      }

      // Mid-air collision.
      if (pos.distanceTo(p) < e.hitR) {
        this.explode(pos, blimp ? 40 : 16);
        this.removeEnemy(i);
        this.playerHit(false);
        continue;
      }

      if (pos.z > 120) this.removeEnemy(i);
    }
  }

  private updateGroundObjs(dt: number): void {
    const p = this.player.position;
    for (const o of this.groundObjs) {
      if (o.cleared) continue;
      o.cleared = true;
      this.makeClearing(o, this.chunks);
    }
    for (let i = this.groundObjs.length - 1; i >= 0; i--) {
      const o = this.groundObjs[i];
      const pos = o.group.position;
      pos.z += this.scroll * dt;

      if (o.kind === 'carrier') {
        const t = this.now * 0.0004 + (o.sweepSeed ?? 0);
        pos.z += o.vz! * dt;
        pos.x = o.homeX! + Math.sin(t) * 9;
        pos.y = 0.16 + Math.sin(t * 3.1) * 0.15;
        o.group.rotation.z = Math.sin(t * 2.3) * 0.008;
      }

      // Warships put up flak.
      if (o.kind === 'warship' && !o.damaged && this.now > o.fireAt && pos.z > -320 && pos.z < PLAYER_Z && Math.abs(pos.x - p.x) < 110) {
        o.fireAt = this.now + 2300 + Math.random() * 1500;
        const muzzle = pos.clone().setY(4);
        this.spawnBullet(muzzle, p.clone().sub(muzzle).normalize().multiplyScalar(68), true, P.flak);
      }

      // Windmill sails turn until the mill is knocked out.
      if (o.kind === 'windmill' && o.barrel && !o.damaged) {
        o.barrel.rotation.z += 1.1 * dt;
      }

      // Tanks patrol laterally until knocked out; they can't swim, so rivers
      // block them unless a bridge spans their path (which they drive across).
      if (o.kind === 'tank' && o.vx && !o.damaged) {
        const nextX = pos.x + o.vx * dt;
        let blocked = false;
        let onBridge = false;
        for (const lane of this.groundObjs) {
          if (lane.kind !== 'river' || !lane.river) continue;
          const rel = pos.z - lane.group.position.z;
          if (Math.abs(rel) > RIVER_LEN / 2) continue;
          const waterX = lane.group.position.x + riverXAt(lane.river, rel);
          if (Math.abs(nextX - waterX) < RIVER_WIDTH / 2 + 1.5) {
            const bridge = this.groundObjs.some(
              (b) =>
                b.kind === 'bridge' && !b.dead &&
                Math.abs(b.group.position.z - pos.z) < 5 &&
                Math.abs(b.group.position.x - nextX) < 16,
            );
            if (bridge) onBridge = true;
            else blocked = true;
            break;
          }
        }
        if (blocked) o.vx = -o.vx;
        else pos.x = nextX;
        pos.y = onBridge ? 3.35 : 0; // ride the bridge deck
        // Stay on the home patch, and out of the sea.
        const home = o.homeX ?? pos.x;
        if ((pos.x - home) * o.vx > 0 && (Math.abs(pos.x - home) > 26 || pos.x < this.shoreAt(pos.z) + 14)) o.vx = -o.vx;
        o.group.rotation.y = o.vx > 0 ? -Math.PI / 2 : Math.PI / 2;
      }

      // Barges, trucks, and trains follow their lane's course.
      if ((o.kind === 'ship' || o.kind === 'car' || o.kind === 'train') && o.host?.river && o.vz && !o.damaged) {
        pos.z += o.vz * dt;
        const rel = pos.z - o.host.group.position.z;
        // Trains run straight off the ends; boats and trucks turn back.
        if (o.kind !== 'train' && Math.abs(rel) > RIVER_LEN / 2 - 130) o.vz = -o.vz;
        // Trucks keep to their side: right lane heads away, left lane comes toward you.
        const laneOffset = o.kind === 'car' ? (o.vz < 0 ? 2.4 : -2.4) : 0;
        pos.x = o.host.group.position.x + riverXAt(o.host.river, rel) + laneOffset;
        // Point the nose along the local course direction.
        const dzs = o.vz > 0 ? 6 : -6;
        const dx = o.host.group.position.x + riverXAt(o.host.river, rel + dzs) + laneOffset - pos.x;
        o.group.rotation.y = Math.atan2(-dx, -dzs);
      }

      // The locomotive puffs coal smoke while running.
      if (o.kind === 'train' && o.loco && !o.damaged && pos.z > -420 && this.now > (o.nextSmokeAt ?? 0)) {
        o.nextSmokeAt = this.now + 260;
        this.spawnSmoke(new THREE.Vector3(pos.x, 2.8, pos.z), 0.55);
      }

      // Night searchlights: sweep the sky, lock on when you come close.
      if (o.kind === 'aagun' && o.beam) {
        const night = this.dayness < 0.35;
        o.beam.visible = night && !o.damaged;
        if (o.beam.visible) {
          const base = pos.clone().setY(2.5);
          const toP = new THREE.Vector3().subVectors(p, base);
          if (toP.length() < 240) {
            o.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), toP.normalize());
          } else {
            const t = this.now * 0.0006 + (o.sweepSeed ?? 0);
            o.beam.rotation.set(Math.sin(t) * 0.38, 0, Math.cos(t * 0.8) * 0.38);
          }
        }
      }

      // Damaged or destroyed objects trail smoke instead of fighting back.
      if (o.damaged && this.now > (o.nextSmokeAt ?? 0) && pos.z > -420) {
        o.nextSmokeAt = this.now + (o.dead ? 100 : 190);
        this.spawnSmoke(pos, o.dead ? 1.3 : 0.8);
      }

      if ((o.kind === 'aagun' || o.kind === 'tank') && o.barrel && !o.damaged) {
        // Track the player: AA guns swivel their whole mount, tanks just the turret.
        const toPlayer = new THREE.Vector3().subVectors(p, pos);
        const yaw = Math.atan2(-toPlayer.x, -toPlayer.z) + Math.PI;
        if (o.kind === 'aagun') {
          o.group.rotation.y = yaw;
          const horiz = Math.hypot(toPlayer.x, toPlayer.z);
          o.barrel.rotation.x = Math.atan2(p.y - 2.3, horiz) + Math.PI / 2 - 0.4;
        } else {
          o.barrel.rotation.y = yaw - o.group.rotation.y;
        }

        const tank = o.kind === 'tank';
        const zMin = tank ? -280 : -340;
        if (this.now > o.fireAt && pos.z > zMin && pos.z < PLAYER_Z + 5 && Math.abs(toPlayer.x) < 120) {
          // Searchlit guns shoot faster at night once they have you.
          const lit = !tank && this.dayness < 0.35 &&
            Math.hypot(pos.x - p.x, pos.z - p.z) < 240 ? 0.65 : 1;
          o.fireAt = this.now + (tank ? 3400 + Math.random() * 1600 : (2000 + Math.random() * 1400) * lit);
          const muzzle = pos.clone().setY(2.5);
          const dir = new THREE.Vector3()
            .subVectors(p, muzzle)
            .normalize()
            .multiplyScalar(tank ? 58 : 70);
          this.spawnBullet(muzzle, dir, true, P.flak);
        }
      }

      if (pos.z > (isLane(o.kind) ? RIVER_LEN / 2 + 200 : 140)) {
        this.dropGround(o);
        this.groundObjs.splice(i, 1);
      }
    }
  }

  private spawnBullet(pos: THREE.Vector3, vel: THREE.Vector3, hostile: boolean, color?: number): void {
    const mesh = makeBullet(color ?? (hostile ? P.flak : P.bullet));
    mesh.position.copy(pos);
    mesh.lookAt(pos.clone().add(vel));
    this.bullets.push({ mesh, vel, hostile, dieAt: this.now + 2600 });
    this.scene.add(mesh);
  }

  private updateBullets(dt: number): void {
    const p = this.player.position;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      const pos = b.mesh.position;
      pos.addScaledVector(b.vel, dt);

      let dead = this.now > b.dieAt || pos.z < -520 || pos.z > 130 || Math.abs(pos.x) > LATERAL_RANGE + 250;

      if (!dead && b.strafe && pos.y <= 0.6) {
        if (b.shell) this.detonate(pos);
        else this.strafe(pos, b.strafe);
        dead = true;
      }
      if (!dead && b.hostile) {
        if (this.now > this.invulnUntil && pos.distanceTo(p) < 2.6) {
          this.playerHit(false);
          dead = true;
        }
      } else if (!dead && b.own && this.santa.struck(pos)) {
        dead = true;
      } else if (!dead) {
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (pos.distanceTo(e.group.position) < e.hitR + (b.hot ? 2.5 : 0)) {
            dead = true;
            this.hitEnemy(e, b.hot ?? 1, pos);
            break;
          }
        }
      }

      if (dead) {
        this.drop(b.mesh);
        this.bullets.splice(i, 1);
      }
    }
  }

  /** A round, rocket or blast strikes an enemy aircraft. */
  private hitEnemy(e: AirEnemy, damage: number, at: THREE.Vector3): void {
    if (e.boss) return this.boss.damage(e, damage, at.clone());
    e.hp -= damage;
    if (e.hp > 0) {
      this.explode(at, 4);
      return;
    }
    const pos = e.group.position;
    this.explode(pos, e.kind === 'blimp' || e.kind === 'balloon' ? 44 : 18);
    if (e.kind === 'blimp') {
      // A burning airship goes up along its whole length.
      this.explode(pos.clone().add(new THREE.Vector3(0, 1, -6)), 18);
      this.explode(pos.clone().add(new THREE.Vector3(0, -1, 6)), 18);
    }
    this.award(e.score);
    if (e.ace) this.emitAchv('ace-hunter', 'Ace Hunter', 750);
    const key = e.kind === 'blimp' ? 'zeppelin' : e.kind === 'balloon' ? 'balloon' : 'plane';
    this.registerKill(key, e.ace ? 'ace' : e.kind === 'bomber' ? 'bomber' : key);
    this.maybeDrop(e);
    this.removeEnemy(this.enemies.indexOf(e));
  }

  private updateBombs(dt: number): void {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.vy -= GRAVITY * dt;
      b.vz = Math.min(b.vz + 14 * dt, this.scroll * 0.55); // falls behind as drag bleeds airspeed
      const pos = b.mesh.position;
      pos.y += b.vy * dt;
      pos.z += b.vz * dt;
      if (!b.gift) b.mesh.rotation.x = Math.PI / 2 - Math.min(Math.PI / 2, -b.vy * 0.06); // noses over as it falls

      if (pos.y <= 0.4) {
        if (b.gift) {
          if (!this.jobs.landed(pos)) this.spawnSmoke(pos.clone().setY(-0.5), 0.5);
          for (let k = 0; k < 6; k++) this.addPuff(pos, 0xe9e2cf, 1, 0.7, new THREE.Vector3((Math.random() - 0.5) * 12, 3, (Math.random() - 0.5) * 12));
        } else if (b.light) this.blast(pos, 10, 2, 12);
        else this.detonate(pos, b.giant);
        this.drop(b.mesh);
        this.bombs.splice(i, 1);
      }
    }
  }

  /** A round strikes the ground: two of the A-10's finish a tank or gun, and one pass leaves a building burning. */
  private strafe(at: THREE.Vector3, damage: number): void {
    this.boss.blast(at, 3, damage * 2);
    for (const o of this.groundObjs) {
      if (isSafe(o.kind) || o.dead) continue;
      const pos = o.group.position, full = GROUND_STATS[o.kind];
      if (Math.hypot(pos.x - at.x, pos.z - at.z) >= full.radius * 0.45) continue;
      o.hp -= damage;
      this.explode(at.clone().setY(1.5), 3, 2.5);
      if (o.hp <= 0) this.destroyGroundObj(o);
      else if (o.hp <= full.hp * 0.5) this.damageGroundObj(o);
      return;
    }
    this.spawnSmoke(at.clone().setY(-0.5), 0.35); // a kick of dust
  }

  private detonate(at: THREE.Vector3, giant = false): void {
    this.boss.blast(at, giant ? 20 : 8, giant ? 26 : 9);
    this.explode(at, giant ? 90 : 42, giant ? 27 : 11, true);
    if (giant) for (let i = 0; i < 14; i++) this.spawnSmoke(at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 22, 0, (Math.random() - 0.5) * 22)), 2.6);
    for (const o of this.groundObjs) {
      if (isSafe(o.kind) || o.dead) continue;
      const pos = o.group.position;
      const dist = Math.hypot(pos.x - at.x, pos.z - at.z);
      if (dist >= GROUND_STATS[o.kind].radius * (giant ? 2.3 : 1)) continue;
      // Direct hits flatten the target; near misses leave it damaged and burning.
      o.hp -= giant ? 4 : dist < 9 ? 2 : 1;
      if (o.hp <= 0) this.destroyGroundObj(o);
      else this.damageGroundObj(o);
    }
  }

  /** A lesser burst: hurts whatever stands within `reach` metres of it. */
  private blast(at: THREE.Vector3, reach: number, damage: number, sparks = 9): void {
    this.boss.blast(at, reach * 0.8, damage * 3);
    this.explode(at, sparks, 6);
    for (const o of this.groundObjs) {
      if (isSafe(o.kind) || o.dead) continue;
      const pos = o.group.position;
      if (Math.hypot(pos.x - at.x, pos.z - at.z) > reach + (STRUCT_HIT[o.kind]?.r ?? 3) * 0.5) continue;
      o.hp -= damage;
      if (o.hp <= 0) this.destroyGroundObj(o);
      else if (o.hp <= GROUND_STATS[o.kind].hp * 0.5) this.damageGroundObj(o);
    }
  }

  /** What the special weapons may see and do. */
  private ordnanceRange(): Range<AirEnemy, Mark> {
    return {
      scene: this.scene,
      now: () => this.now,
      plane: () => this.player.position,
      scroll: () => this.scroll,
      enemies: () => this.enemies,
      marks: () => [...this.groundObjs.filter((o) => !o.dead && GROUND_STATS[o.kind].score > 0), ...this.boss.marks()],
      hit: (e, damage, at) => this.hitEnemy(e, damage, at),
      blast: (at, reach, damage) => this.blast(at, reach, damage),
      spark: (at, count, size) => this.explode(at, count, size),
      trail: (at, size) => {
        const mesh = makeSmoke(0.95 * (0.3 + 0.7 * this.dayness));
        mesh.userData.size = size;
        mesh.scale.setScalar(0.01);
        mesh.position.copy(at);
        this.particles.push({ mesh, vel: new THREE.Vector3(0, 0.6, 0), grav: 0, life: 1.1, maxLife: 1.1 });
        this.scene.add(mesh);
      },
      bomb: (dx) => this.dropBomb(false, true, dx),
      tracer: (from, vel) => this.spawnBullet(from, vel, false),
      hush: (at, reach) => {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
          const b = this.bullets[i];
          if (!b.hostile || b.mesh.position.distanceTo(at) > reach) continue;
          this.drop(b.mesh);
          this.bullets.splice(i, 1);
        }
      },
      shockwave: (at, reach, seconds) => {
        for (const [geo, opacity0] of [[new THREE.SphereGeometry(1, 28, 18), 0.22], [new THREE.TorusGeometry(1, 0.035, 6, 48).rotateX(Math.PI / 2), 0.8]] as const) {
          const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xeaf4fb, transparent: true, opacity: opacity0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
          mesh.position.copy(at);
          this.flashes.push({ mesh, life: seconds, maxLife: seconds, maxScale: reach, opacity0, late: true });
          this.scene.add(mesh);
        }
      },
      sound: (kind) => (kind === 'gun' ? this.audio.gun() : kind === 'boom' ? this.audio.thunder(0) : this.audio.rocket()),
      say: (text) => this.showAlert(text),
      drop: (o) => this.drop(o),
      wingman: () => {
        const def = this.def, model = dressEnemy(makePlane(def.form, def.body, def.wing, def.detail, def.id));
        model.group.scale.setScalar(1.25);
        this.scene.add(model.group);
        let t = Math.random() * 6;
        return {
          group: model.group,
          animate: (dt) => {
            t += dt * 2.2;
            model.prop.rotation.z += 45 * dt;
            if (model.prop2) model.prop2.rotation.z -= 45 * dt;
            animateEnemyParts(model, t);
          },
          gone: () => this.dropPlane(model.group),
        };
      },
    };
  }

  /** Char the meshes and tilt the roof — the "damaged and burning" state. */
  private damageGroundObj(o: GroundObj): void {
    if (o.damaged) return;
    o.damaged = true;
    o.fireAt = Infinity; // damaged AA guns stop firing
    char(o.group, 0.5);
    const roof = o.group.children[o.group.children.length - 1];
    roof.rotation.z += 0.18;
    roof.position.y -= 0.5;
  }

  /** Destroyed: score it, then leave burning wreckage on the map instead of vanishing. */
  private destroyGroundObj(o: GroundObj): void {
    const pos = o.group.position;
    const big = o.kind === 'depot' || o.kind === 'castle';
    this.explode(pos.clone().setY(2), big ? 44 : 22, big ? 13 : 6, big);
    this.award(o.scoreOverride ?? GROUND_STATS[o.kind].score);
    // A dead locomotive stops the whole train.
    if (o.kind === 'train' && o.loco) {
      for (const t of this.groundObjs) {
        if (t.kind === 'train' && t.host === o.host) t.vz = 0;
      }
    }
    if (o.kind === 'castle') this.emitAchv('castle-crusher', 'Castle Crusher', 750);
    this.registerKill(o.kind);
    o.dead = true;
    o.damaged = true;
    o.fireAt = Infinity;
    if (o.kind === 'building' || o.kind === 'factory' || o.kind === 'castle') {
      o.group.clear();
      const rubble = makeRubble();
      if (o.kind === 'factory') rubble.scale.set(1.7, 1, 1.3);
      if (o.kind === 'castle') rubble.scale.set(2.6, 1.4, 2.6);
      o.group.add(rubble);
    } else if (o.kind === 'bridge') {
      o.group.clear();
      o.group.add(makeBrokenBridge());
      // Two for one: anything crossing goes down with the bridge.
      for (const t of this.groundObjs) {
        if (
          t.kind === 'tank' && !t.dead &&
          Math.abs(t.group.position.z - pos.z) < 5 &&
          Math.abs(t.group.position.x - pos.x) < 16
        ) {
          this.destroyGroundObj(t);
          t.group.position.y = 0; // dropped into the river
        }
      }
    } else {
      // Tanks, guns, and depots burn out in place.
      char(o.group, 0.3);
      if (o.barrel) o.barrel.rotation.x = 1.5; // barrel slumps
      if (o.kind === 'ship') o.group.position.y = -0.55; // settles into the water
    }
  }

  private spawnSmoke(at: THREE.Vector3, scale: number): void {
    const s = (0.7 + Math.random() * 0.7) * scale;
    const mesh = makeSmoke((0.05 + Math.random() * 0.1) * (0.25 + 0.75 * this.dayness));
    mesh.userData.size = s * 2.6;
    mesh.scale.setScalar(0.01);
    mesh.position.set(
      at.x + (Math.random() - 0.5) * 2,
      at.y + 1 + Math.random() * 2,
      at.z + (Math.random() - 0.5) * 2,
    );
    const vel = new THREE.Vector3((Math.random() - 0.5) * 1.5, 5 + Math.random() * 3, (Math.random() - 0.5) * 1.5);
    const life = 1.8 + Math.random() * 0.9;
    this.particles.push({ mesh, vel, grav: -1.5, life, maxLife: life });
    this.scene.add(mesh);
  }

  // ------------------------------------------------------------- world & fx

  private updateTerrain(dt: number): void {
    world.uTime.value = (world.uTime.value + dt) % 3600;
    world.uScroll.value = (world.uScroll.value + this.scroll * dt) % SCROLL_WRAP;
    this.ridge = THREE.MathUtils.damp(this.ridge, { alpine: 1.7, steppe: 0.7, coast: 0.8, forest: 1.1, farmland: 0.9, meadow: 1, ocean: 0.12 }[this.currentBiome], 0.15, dt);
    this.seaView = THREE.MathUtils.damp(this.seaView, this.shoreAt(-560) > -300 ? 1 : 0, 0.4, dt);
    setHorizon(this.ridge, this.seaView);
    // The landscape drifts between biome regions over time.
    if (this.now > this.nextBiomeAt) {
      this.nextBiomeAt = this.now + 50000 + Math.random() * 40000;
      let roll = Math.random();
      for (const { biome, weight } of BIOMES) {
        roll -= weight;
        if (roll <= 0) {
          // A mission goes to sea only when its orders say so.
          if (biome === 'ocean' && this.run) this.currentBiome = 'meadow';
          else if (biome === 'ocean') this.seaFor = 55000 + Math.random() * 20000;
          else this.currentBiome = biome;
          break;
        }
      }
    }
    // Out to sea only when no road or river still runs on ahead.
    if (this.seaFor && !this.groundObjs.some((o) => isLane(o.kind) && o.group.position.z - RIVER_LEN / 2 < -590)) {
      this.currentBiome = 'ocean';
      this.nextBiomeAt = this.now + this.seaFor;
      this.seaFor = 0;
    }
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      chunk.position.z += this.scroll * dt;
      if (chunk.position.z > 120 + CHUNK_D / 2) {
        // Recycle by rebuilding in the current biome.
        const z = chunk.position.z - CHUNK_D * CHUNK_COUNT;
        this.drop(chunk);
        // The chunk nearer the camera sets how this one's near edge must look.
        const next = this.chunks.find((c) => Math.abs(c.position.z - z - CHUNK_D) < CHUNK_D / 2);
        const fresh = makeChunk(this.currentBiome, next?.userData.biome as Biome | undefined);
        fresh.position.z = z;
        for (const o of this.groundObjs) this.makeClearing(o, [fresh]);
        if (this.pace.saving === 2) thinPlants(fresh);
        this.scene.add(fresh);
        this.chunks[i] = fresh;
      }
    }
    for (const cloud of this.clouds) {
      cloud.position.z += this.scroll * 1.15 * dt;
      if (cloud.position.z > 60) {
        cloud.position.z = -620;
        cloud.position.x = (Math.random() - 0.5) * 1140;
      }
      // Drift in out of the haze and melt away before passing the camera.
      const mat = (cloud.children[0] as THREE.Sprite).material;
      const { smoothstep } = THREE.MathUtils;
      mat.opacity = (mat.userData.opacity as number) * smoothstep(cloud.position.z, -620, -430) * (1 - smoothstep(cloud.position.z, -110, 20));
    }
    // Bird flocks flap along below the flight paths.
    for (const f of this.flocks) {
      f.phase += dt * 9;
      const flap = Math.sin(f.phase) * 0.6;
      for (const w of f.wingsL) w.rotation.z = flap;
      for (const w of f.wingsR) w.rotation.z = -flap;
      f.group.position.z += (this.scroll * 0.55 + f.vz) * dt;
      f.group.position.x += Math.sin(f.phase * 0.08) * 2.5 * dt;
      if (f.group.position.z > 110) {
        const low = f.group.userData.low === true;
        f.group.position.set(
          this.nearX(130),
          low ? 4 + Math.random() * 6 : 8 + Math.random() * 14,
          -620 - Math.random() * 120,
        );
      }
    }
  }

  private explode(at: THREE.Vector3, count: number, flashScale = 6, ring = false): void {
    this.audio.explosion(count >= 20);
    for (let i = 0; i < count; i++) {
      const s = 0.3 + Math.random() * 0.5;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(s, s, s),
        new THREE.MeshBasicMaterial({
          color: P.fire[Math.floor(Math.random() * P.fire.length)],
        }),
      );
      mesh.position.copy(at);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 1.2,
        (Math.random() - 0.5) * 2,
      ).normalize().multiplyScalar(8 + Math.random() * 16);
      const life = 0.5 + Math.random() * 0.3;
      this.particles.push({ mesh, vel, grav: GRAVITY * 0.6, life, maxLife: life });
      this.scene.add(mesh);
    }
    const flash = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9 }),
    );
    flash.position.copy(at);
    this.flashes.push({ mesh: flash, life: 0.32, maxLife: 0.32, maxScale: flashScale, opacity0: 0.9 });
    this.scene.add(flash);

    if (ring) {
      // Expanding ground shockwave.
      const wave = new THREE.Mesh(
        new THREE.CylinderGeometry(1.2, 1.2, 0.1, 22),
        new THREE.MeshBasicMaterial({ color: 0xd8c9a8, transparent: true, opacity: 0.5 }),
      );
      wave.position.set(at.x, 0.3, at.z);
      this.flashes.push({ mesh: wave, life: 0.55, maxLife: 0.55, maxScale: 16, opacity0: 0.5 });
      this.scene.add(wave);
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.drop(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.grav * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.mesh instanceof THREE.Sprite) { // smoke swells and fades, and drifts back with the land
        const age = 1 - p.life / p.maxLife;
        p.mesh.position.z += this.scroll * 0.75 * dt;
        p.mesh.scale.setScalar((p.mesh.userData.size as number) * (0.7 + age * 2.4));
        p.mesh.material.opacity = Math.min(1, age * 8) * (1 - age) * 0.9;
        continue;
      }
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      const s = p.life / p.maxLife;
      p.mesh.scale.setScalar(s);
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.drop(f.mesh);
        this.flashes.splice(i, 1);
        continue;
      }
      const t = 1 - f.life / f.maxLife;
      f.mesh.scale.setScalar(1 + t * (f.maxScale - 1));
      (f.mesh.material as THREE.MeshBasicMaterial).opacity = f.opacity0 * (1 - (f.late ? t ** 3 : t));
    }
  }

  private updateCamera(dt: number): void {
    const p = this.player.position;
    // Follow the player across country; the lag lets the plane swing out to the side in a turn.
    const focus = this.orbit ? this.orbit.group.position.x : p.x; // steady on the target while the gunship circles it
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, focus, this.orbit ? 1.4 : 2.6, dt);
    this.camera.position.y = 38 + p.y * 0.22;
    this.camera.position.z = 44;
    // Roll the horizon gently with the player's bank.
    this.cameraRoll = THREE.MathUtils.damp(this.cameraRoll, -this.player.rotation.z * 0.35, 4, dt);
    this.camera.up.set(Math.sin(this.cameraRoll), Math.cos(this.cameraRoll), 0);
    this.camera.lookAt(THREE.MathUtils.lerp(this.camera.position.x, focus, 0.45), 2 + p.y * 0.35, -90);
    this.applyZoom(dt);
  }

  /** Z key: swoop in on the plane, hold for a few seconds, and pull back out. Flying carries on throughout. */
  private applyZoom(dt: number): void {
    // Edge-triggered from the key set, so the touch button works and holding Z does not loop.
    const down = this.keys.has('z');
    if (down && !this.zoomKeyDown && this.zoomT < 0 && this.state === 'playing') this.zoomT = 0;
    this.zoomKeyDown = down;
    if (this.zoomT < 0) return;
    this.zoomT += dt;
    const left = ZOOM_IN + ZOOM_HOLD + ZOOM_OUT - this.zoomT;
    if (left <= 0) {
      this.zoomT = -1;
      return;
    }
    const k = THREE.MathUtils.smoothstep(Math.min(this.zoomT / ZOOM_IN, left / ZOOM_OUT), 0, 1);

    const cam = this.camera;
    const p = this.player.position;
    const back = cam.position.clone().sub(p);
    const dist = back.length();
    // Size on screen goes with depth along the view axis, so that is what gets divided by ZOOM.
    const depth = -back.dot(cam.getWorldDirection(new THREE.Vector3()));
    // On narrow (portrait) screens stop where the wings still fit.
    const fit = 20 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect);
    const near = Math.min(dist, Math.max(depth / ZOOM, fit));
    const wide = cam.quaternion.clone();
    cam.position.copy(p).addScaledVector(back, Math.pow(near / dist, k)); // even-looking growth
    cam.lookAt(p);
    cam.quaternion.slerpQuaternions(wide, cam.quaternion.clone(), k);
  }

  // ------------------------------------------------------------- damage

  private removeEnemy(i: number): void {
    this.dropPlane(this.enemies[i].group);
    this.enemies.splice(i, 1);
  }

  private playerHit(crash: boolean): void {
    if ((this.now < this.invulnUntil && !crash) || this.wonAt) return;
    this.lastHitAt = this.now;
    this.invulnUntil = this.now + 1600;
    this.explode(this.player.position, crash ? 30 : 12);
    this.shedPieces();
    if (--this.lives <= 0) {
      this.gameOver(crash ? 'CRASHED' : 'SHOT DOWN');
    } else if (this.burning) this.showAlert('🔥 ON FIRE! LAND TO REPAIR');
  }

  private gameOver(reason: string): void {
    if (this.state !== 'playing' || this.wonAt) return;
    this.player.visible = false;
    this.explode(this.player.position, 36);
    this.close(reason);
  }

  /** The flight is over, one way or another. */
  private close(reason: string): void {
    this.state = 'over';
    this.photo = false;
    document.getElementById('objective')?.classList.add('hidden');
    document.getElementById('photoHint')?.classList.add('hidden');
    this.hud.refuel.classList.add('hidden');
    document.getElementById('boss')?.classList.add('hidden');
    if (this.run) this.onMission(this.run.mission, !!this.wonAt, reason, this.score, { ...this.killTally });
    else this.onGameOver(reason, this.score, { ...this.killTally });
  }

  /** The last hit it can take has set it alight. */
  private get burning(): boolean {
    return this.lives === 1 && this.fullLives > 1;
  }

  private get repairing(): boolean {
    return this.lives < this.fullLives && this.repairT < REPAIR_TIME;
  }

  /** Smoke from the first hit, a torn wingtip from the second, and fire when the next one would be the last. */
  private updateWear(): void {
    if (this.mode !== 'landing') this.repairT = 0;
    const lost = this.fullLives - this.lives;
    if (lost <= 0) return;
    if (!this.wear.torn && (lost > 1 || this.burning)) this.wear.tear(this.player, Math.random() < 0.5 ? -1 : 1);
    this.wear.follow();
    if (this.now < this.nextTrailAt) return;
    this.nextTrailAt = this.now + (this.burning ? 45 : 75);
    const p = this.player.position, jitter = () => (Math.random() - 0.5) * 0.9;
    const at = new THREE.Vector3(p.x + 0.8 + jitter(), p.y + 1.5 + jitter() * 0.5, p.z + 0.5);
    const shade = (lost > 1 || this.burning ? 0.09 : 0.42) * (0.3 + 0.7 * this.dayness);
    this.addPuff(at, new THREE.Color().setScalar(shade).getHex(), lost > 1 || this.burning ? 2.3 : 1.5, 1.5, new THREE.Vector3(0, 2.2, -8));
    if (this.burning) for (let i = 0; i < 2; i++) this.addPuff(at.clone().add(new THREE.Vector3(jitter(), jitter() - 0.2, jitter())), i ? 0xffb43a : 0xff6a1f, 1.35, 0.3, new THREE.Vector3(0, 2, -36)); // clings to the engine
  }

  /** One soft puff in any colour. */
  private addPuff(at: THREE.Vector3, color: number, size: number, life: number, vel: THREE.Vector3): void {
    const mesh = makeSmoke(1);
    mesh.material.color.setHex(color);
    mesh.userData.size = size;
    mesh.scale.setScalar(0.01);
    mesh.position.copy(at);
    this.particles.push({ mesh, vel, grav: 0, life, maxLife: life });
    this.scene.add(mesh);
  }

  /** Bits of skin in the aircraft's own colours, flung off by a hit. */
  private shedPieces(): void {
    const half = halfSpan(this.player) * 0.6, def = this.def;
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.7 + Math.random() * 1.1, 0.07, 0.5 + Math.random() * 0.8), new THREE.MeshLambertMaterial({ color: i % 2 ? def.wing : def.body }));
      mesh.position.copy(this.player.position).add(new THREE.Vector3((Math.random() - 0.5) * 2 * half, 1, 0));
      const vel = new THREE.Vector3((Math.random() - 0.5) * 18, 3 + Math.random() * 8, 14 + Math.random() * 16);
      this.particles.push({ mesh, vel, grav: 14, life: 1.5, maxLife: 1.5 });
      this.scene.add(mesh);
    }
  }

  /** Points, doubled while a ×2 crate lasts. */
  private award(points: number): void {
    this.score += points * (this.now < this.doubleUntil ? 2 : 1);
  }

  /** Big kills always leave a crate behind, others now and then. */
  private maybeDrop(e: AirEnemy): void {
    const odds = e.ace || e.kind === 'bomber' ? 1 : e.kind === 'blimp' ? 0.6 : 0.05 + this.dryKills * 0.03;
    this.dryKills++;
    if (Math.random() >= odds) return;
    this.dryKills = 0;
    this.pickups.release(e.group.position, this.pickPrize());
  }

  private pickPrize(): Prize {
    const special = SPECIALS[this.planeType];
    const bag: Prize[] = ['double', 'double', 'supplies'];
    if (this.lives < this.fullLives || (this.lives === this.fullLives && Math.random() < 0.3)) bag.push('life');
    if (special && special.kind !== 'gunners' && this.ordnance.ready < special.charges - 0.5) bag.push('special', 'special');
    if (this.fuel < 40) bag.push('supplies', 'supplies');
    return bag[Math.floor(Math.random() * bag.length)];
  }

  private takePrize(prize: Prize, at: THREE.Vector3): void {
    this.audio.chime([72, 76, 79, 84], 0.07);
    for (let i = 0; i < 10; i++) this.addPuff(at, 0xffe2a0, 0.9, 0.6, new THREE.Vector3((Math.random() - 0.5) * 22, (Math.random() - 0.3) * 16, -20 + Math.random() * 20));
    if (prize === 'life') {
      // One more than it set out with is the most it can carry.
      if (this.lives <= this.fullLives) this.lives++;
      else this.award(500);
      if (this.lives >= this.fullLives) this.wear.mend();
      this.showAlert('📦 EXTRA LIFE!');
    } else if (prize === 'double') {
      this.doubleUntil = Math.max(this.now, this.doubleUntil) + 20000;
      this.showAlert('📦 DOUBLE POINTS FOR 20 SECONDS!');
    } else if (prize === 'special') {
      this.ordnance.rearm();
      this.showAlert('📦 SPECIAL WEAPON RELOADED!');
    } else {
      this.fuel = 100;
      this.bombsLeft = this.maxBombs;
      this.showAlert('📦 FULL FUEL AND BOMBS!');
    }
  }

  // ------------------------------------------------------------- hud

  private updateHud(): void {
    const twice = Math.ceil((this.doubleUntil - this.now) / 1000);
    this.hud.score.textContent = `SCORE ${this.score}${twice > 0 ? ` ×2 ${twice}s` : ''}`;
    this.hud.score.style.color = twice > 0 ? 'var(--accent)' : '';
    this.hud.lives.textContent = this.lives > 5 ? `✈ ×${this.lives}` : '✈ '.repeat(Math.max(0, this.lives)).trim();
    const bombCount = Math.floor(this.bombsLeft);
    this.hud.bombs.textContent = `💣 ${bombCount}`;
    this.hud.bombs.style.color = bombCount <= Math.min(5, this.maxBombs / 6) ? 'var(--danger)' : 'var(--text)';
    const special = SPECIALS[this.planeType], ready = Math.floor(this.ordnance.ready);
    const armed = !!special && special.kind !== 'gunners', civil = this.def.era === 'civil';
    this.hud.special.classList.toggle('hidden', !armed && !civil);
    if (civil) {
      this.hud.special.textContent = '📦 X';
      this.hud.special.style.color = this.now > this.nextGiftAt ? 'var(--accent)' : 'var(--text-dim)';
    }
    if (armed) {
      const left = this.ordnance.left;
      this.hud.special.textContent = left ? `🔥 ${Math.ceil(left)}s` : ready ? `🚀 ${ready}` : `🚀 ${Math.floor((this.ordnance.ready % 1) * 100)}%`;
      this.hud.special.style.color = ready || left ? 'var(--accent)' : 'var(--text-dim)';
    }
    (this.hud.fuelbar as HTMLElement).style.width = `${Math.max(0, this.fuel)}%`;
    (this.hud.fuelbar as HTMLElement).style.background =
      this.fuel < 25 ? 'var(--danger)' : 'var(--good)';
    (this.hud.altbar as HTMLElement).style.width = `${(this.alt / MAX_ALT) * 100}%`;
    this.hud.altval.textContent = String(Math.round(this.alt));
    (this.hud.heatbar as HTMLElement).style.width = `${this.gunHeat}%`;
    (this.hud.heatbar as HTMLElement).style.background =
      this.overheated ? 'var(--danger)' : this.gunHeat > 60 ? 'var(--accent)' : 'var(--steel)';
  }
}
