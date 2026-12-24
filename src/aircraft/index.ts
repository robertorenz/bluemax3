import { makePlaneClassic, makeEnemyBomberClassic } from './classic';
import { makePlaneDetailed, makeEnemyBomberDetailed } from './detailed';
import * as THREE from 'three';
import { ACES, SCRATCH } from './scratch';
import { clearSkinCache, setSkinCaching } from './skins';
import { upgradeToRealModel, rememberFit } from './gltf';
import type { Airframe, PlaneForm, PlaneModel, PlaneShape, PlaneStyle } from './types';

export type { PlaneForm, PlaneModel, PlaneShape, PlaneStyle, Nation, WingSpec } from './types';
export { setSkinCaching, clearSkinCache };

const STYLE_KEY = 'bluemax-style';

export const PLANE_STYLES: { id: PlaneStyle; label: string; desc: string }[] = [
  { id: 'classic', label: 'Classic', desc: 'Low-poly shapes in flat colours' },
  { id: 'detailed', label: 'Detailed', desc: 'Lofted airframes, painted markings, working control surfaces' },
  { id: 'photoreal', label: 'Photoreal', desc: 'Weathered PBR skins, rivets, reflections (heavier)' },
];

function readStyle(): PlaneStyle {
  const s = localStorage.getItem(STYLE_KEY);
  return s === 'classic' || s === 'photoreal' || s === 'detailed' ? s : 'detailed';
}

let style: PlaneStyle = readStyle();

export function getPlaneStyle(): PlaneStyle {
  return style;
}

export function setPlaneStyle(s: PlaneStyle): void {
  if (s === style) return;
  style = s;
  localStorage.setItem(STYLE_KEY, s);
  clearSkinCache();
  prototypes.clear();
}

/**
 * Build an aircraft in the selected style. `id` is the hangar id (or an enemy
 * tag) so the photoreal style can swap in a real model when one is provided.
 */
export function makePlane(
  form: PlaneForm, body: number, wing: number, detail: number, id?: string, override?: PlaneStyle,
): PlaneModel {
  const s = override ?? style;
  const scratch = form.airframe && SCRATCH[form.airframe];
  if (s === 'classic') return scratch ? scratch(s) : makePlaneClassic(form, body, wing, detail);
  const model = scratch ? scratch(s) : makePlaneDetailed(form, body, wing, detail, s);
  if (s === 'photoreal' && id) {
    rememberFit(model);
    upgradeToRealModel(id, model);
  }
  return model;
}

export function makeEnemyBomber(override?: PlaneStyle): PlaneModel {
  const s = override ?? style;
  if (s === 'classic') return makeEnemyBomberClassic();
  const model = makeEnemyBomberDetailed(s);
  if (s === 'photoreal') {
    rememberFit(model);
    upgradeToRealModel('enemy-bomber', model);
  }
  return model;
}

const prototypes = new Map<string, PlaneModel>();

/**
 * A hangar type flown by the enemy. These carry far more detail than the plain
 * enemy archetypes, so each is built once and copied: copies share geometry,
 * which is marked so that nobody disposes of it with one aircraft.
 */
export function makeFoe(id: Airframe, ace = false): PlaneModel {
  const key = ace ? `${id}-ace` : id;
  let first = prototypes.get(key);
  if (!first) {
    first = ((ace && ACES[id]) || SCRATCH[id])(style);
    first.group.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.userData.shared = true; });
    prototypes.set(key, first);
  }
  return copyModel(first);
}

function copyModel(m: PlaneModel): PlaneModel {
  const group = m.group.clone();
  const from: THREE.Object3D[] = [], to: THREE.Object3D[] = [];
  m.group.traverse((o) => { from.push(o); });
  group.traverse((o) => { to.push(o); });
  const twin = new Map(from.map((o, i) => [o, to[i]]));
  // clone() flattens userData to JSON, which would spoil the hinge quaternions kept there.
  from.forEach((o, i) => { to[i].userData = { ...o.userData }; });
  const one = <T extends THREE.Object3D>(o: T): T => (twin.get(o) as T | undefined) ?? o;
  const all = <T extends THREE.Object3D>(list?: T[]): T[] | undefined => list?.map(one);
  return {
    group, prop: one(m.prop), prop2: m.prop2 && one(m.prop2), propsOuter: all(m.propsOuter), propDiscs: all(m.propDiscs),
    aileronsL: all(m.aileronsL), aileronsR: all(m.aileronsR), elevators: all(m.elevators), rudders: all(m.rudders),
    gear: m.gear && one(m.gear), flames: all(m.flames), swivels: all(m.swivels), muzzles: all(m.muzzles), wingHalves: all(m.wingHalves), warp: all(m.warp),
  };
}

/** Enemy archetype geometry: generic mono/bi/tri forms for the red air force. */
export const ENEMY_FORMS: Record<PlaneShape, PlaneForm> = {
  mono: {
    fuselage: 'box', nose: 'flat', era: 'ww1', nation: 'de', tail: 'comma', livery: 'enemy',
    wings: [{ y: 0.95, span: 10.5, chord: 2.2 }],
  },
  bi: {
    fuselage: 'box', nose: 'flat', struts: 'quad', era: 'ww1', nation: 'de', tail: 'fokker', livery: 'enemy',
    wings: [{ y: 1.95, span: 9, chord: 1.9 }, { y: 0.3, span: 8, chord: 1.7 }],
  },
  tri: {
    fuselage: 'box', nose: 'flat', struts: 'quad', axleWing: true, era: 'ww1', nation: 'de', tail: 'comma', livery: 'enemy',
    wings: [
      { y: 2.55, span: 7.4, chord: 1.6 },
      { y: 1.4, span: 8.4, chord: 1.8 },
      { y: 0.25, span: 7, chord: 1.6 },
    ],
  },
};
