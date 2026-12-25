import * as THREE from 'three';
import { makeAirship, makeTurret } from './boss';
import { makeSleigh } from './holiday';
import { makeDropZone, makeRaft, makeSupplies } from './jobs';
import {
  makeAAGun, makeBalloon, makeBlimp, makeBomb, makeBridge, makeBrokenBridge, makeBuilding, makeBullet, makeCanyon, makeCar,
  makeCastle, makeChurch, makeCloud, makeControlTower, makeCottage, makeDepot, makeFactory, makeHangar, makeHill, makeLake,
  makeLighthouse, makeLightning, makeLocomotive, makeRailway, makeRiver, makeRoad, makeRollingHill, makeRubble, makeRunway,
  makeSearchBeam, makeShip, makeTank, makeTrainCar, makeWarship, makeWindmill, type RiverParams,
} from './models';
import { makeRocket } from './ordnance';
import { makeCrate } from './pickups';
import { makeBattleship, makeCarrier } from './scenery/carrier';
import { char } from './scenery/kit';
import { makeSmoke } from './scenery/sky';

const LANE: RiverParams = { amp: 20, waveLen: 300, phase: 0, amp2: 8, waveLen2: 120, phase2: 0, sideIn: 1, sideOut: -1 };
const burnt = (g: THREE.Group): THREE.Group => (char(g, 0.3), g);
const ball = (m: THREE.MeshBasicMaterialParameters): THREE.Mesh => new THREE.Mesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial(m));

/** Everything that can turn up during a flight, whatever is being flown. The game adds the aircraft. */
const THINGS: (() => THREE.Object3D)[] = [
  makeCottage, makeBuilding, makeChurch, makeCastle, makeFactory, makeDepot, makeHangar, makeControlTower, makeLighthouse,
  makeBridge, makeBrokenBridge, makeRubble, makeCar, makeLocomotive, makeTrainCar, makeShip, makeWarship, makeRunway, makeLake,
  () => makeWindmill().group, () => makeAAGun().group, () => makeTank().group,
  () => makeRiver(LANE), () => makeRoad(LANE), () => makeRailway(LANE), () => makeCanyon(LANE),
  () => makeHill(20, 10), () => makeRollingHill(20, 10, 20),
  () => burnt(makeCottage()), () => burnt(makeTank().group), () => burnt(makeFactory()), () => burnt(makeLocomotive()),
  () => makeBlimp().group, () => makeBalloon().group, () => burnt(makeBalloon().group),
  makeAirship, () => makeTurret(1, 2), makeBattleship, makeCarrier,
  makeCloud, () => makeSmoke(0.5), makeLightning, makeSearchBeam,
  makeBomb, () => makeBullet(0xf2d16b), () => makeRocket(1, 0.1, 0xffffff, 0xffffff),
  () => makeCrate('life'), () => makeCrate('double'), () => makeCrate('special'), () => makeCrate('supplies'),
  makeSupplies, makeDropZone, makeRaft, () => makeSleigh().group,
  () => ball({ color: 0xffffff }), // sparks
  () => ball({ transparent: true, opacity: 0.5 }), // flashes
  () => ball({ transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false }), // vapour
  () => new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial()), // torn-off scraps
];

/** Frames between asking the card for a surface and drawing it, so that it can work on several at once. */
const LEAD = 8;

/**
 * A graphics card takes from 50 to 400 ms to get a new kind of surface ready, and the game stands
 * still meanwhile. So one of everything is built and drawn, out of sight below the ground, while the
 * menu is up. Whatever is left is done at take-off. The samples' materials are kept for good: a
 * surface nobody holds has to be made ready again.
 */
export class Warmup {
  private things = [...THINGS];
  private aircraft: (() => THREE.Object3D)[] = [];
  private asked: THREE.Object3D[] = [];
  private kept: THREE.Object3D[] = [];
  /** What the coming frame will draw. */
  private stage = new THREE.Group();

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.Camera) {
    this.stage.position.y = -400;
  }

  /** The aircraft to expect, now that another one has been chosen. */
  expect(aircraft: (() => THREE.Object3D)[]): void {
    this.aircraft = aircraft;
  }

  /** Do a little; called before every frame that the menu is up. */
  step(): void {
    this.clear();
    const more = this.ask();
    if (this.asked.length > (more ? LEAD : 0)) this.show(this.asked.shift()!);
  }

  /** Do all that is left. The next frame paints over it. */
  finish(): void {
    this.clear();
    while (this.ask());
    if (!this.asked.length) return;
    this.asked.forEach((o) => this.show(o));
    this.asked = [];
    this.renderer.render(this.scene, this.camera);
    this.clear();
  }

  private ask(): boolean {
    const make = this.aircraft.shift() ?? this.things.shift();
    if (!make) return false;
    const o = make();
    o.traverse((p) => {
      p.visible = true;
      p.frustumCulled = false;
    });
    this.renderer.compile(o, this.camera, this.scene); // starts the work without waiting for it
    this.asked.push(o);
    return true;
  }

  private show(o: THREE.Object3D): void {
    this.stage.add(o);
    this.scene.add(this.stage);
  }

  private clear(): void {
    if (!this.stage.children.length) return;
    this.scene.remove(this.stage);
    this.stage.traverse((o) => {
      if ((o instanceof THREE.Mesh || o instanceof THREE.LineSegments) && !o.geometry.userData.shared) o.geometry.dispose();
    });
    this.kept.push(...this.stage.children);
    this.stage.clear();
  }
}
