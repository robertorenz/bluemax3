import type { JetVoice } from './audio';
import type { PlaneForm } from './models';

/** The sections of the hangar, in the order they are shown. */
export const ERAS = [
  { id: 'pioneer', label: 'The Pioneers', short: 'PIONEERS', years: '1903–1914' },
  { id: 'ww1', label: 'World War I', short: 'WWI', years: '1914–1918' },
  { id: 'interwar', label: 'Between the Wars', short: '1930s', years: '1919–1938' },
  { id: 'ww2', label: 'World War II', short: 'WWII', years: '1939–1945' },
  { id: 'coldwar', label: 'Korea to Vietnam', short: 'COLD WAR', years: '1947–1973' },
  { id: 'modern', label: 'Modern Jets', short: 'MODERN', years: '1974 on' },
  { id: 'record', label: 'Record Breakers', short: 'RECORDS', years: 'First, fastest, farthest' },
  { id: 'civil', label: 'Civil Aircraft', short: 'CIVIL', years: 'Light, business and airline' },
] as const;
export type Era = (typeof ERAS)[number]['id'];

/** A pilot's aircraft: geometry recipe, livery, handling, armament, unlock cost. */
export interface PlaneDef {
  id: string;
  label: string;
  year: number;
  /** Which section of the hangar it stands in. */
  era: Era;
  desc: string;
  form: PlaneForm;
  steer: number;
  climb: number;
  dive: number;
  bombs: number;
  gunMs: number;
  /** Hits it can take in a sortie; 3 unless given. */
  lives?: number;
  /** A tank-busting gun: every burst also rakes the ground ahead. */
  cannon?: boolean;
  /** Dive sirens on the undercarriage. */
  siren?: boolean;
  /** Swivelling nozzles: it can set down on any open ground. */
  hover?: boolean;
  /** A flying boat: it can set down on the sea, lakes and rivers. */
  floats?: boolean;
  /** A famous sea crossing it can fly again: its length on the map, and in this world's metres. */
  crossing?: { from: string; to: string; km: number; run: number };
  /** Share of the usual fuel it burns. */
  thirst?: number;
  /** Supplies it drops at once, one behind the other. */
  stick?: number;
  /** Few bombs, but each is a ten-ton one. */
  giant?: boolean;
  /** Its guns point out of the port side, and it circles what it shoots at. */
  broadside?: boolean;
  body: number;
  wing: number;
  detail: number;
  xp: number; // career score required to unlock
}

export type PlaneType = string;

/**
 * Every aircraft in the hangar. The menu groups them by era, each in unlock order. Career XP = cumulative score across all runs.
 * `wings` drives the classic block models; the lofted builders also read
 * era/tail/planform/gear/blades (and `wingsDetailed` where the classic
 * approximation differs from the real planform).
 */
export const PLANES: PlaneDef[] = [
  { id: 'wright', label: 'Wright Flyer', year: 1903, era: 'pioneer', desc: 'Where it all began: 12 horsepower and a pilot lying on his stomach',
    form: { airframe: 'wright', fuselage: 'slim', nose: 'flat', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 40, climb: 11, dive: 13, bombs: 14, gunMs: 170,
    body: 0xe2d8bd, wing: 0xd3c7a8, detail: 0x8f673c, xp: 0 },
  { id: 'bleriot', label: 'Blériot XI', year: 1909, era: 'pioneer', desc: 'First across the English Channel',
    form: { airframe: 'bleriot', fuselage: 'slim', nose: 'flat', nation: 'fr', era: 'ww2', gear: 'open', wings: [] },
    steer: 47, climb: 11.5, dive: 16, bombs: 18, gunMs: 160, thirst: 0.55, crossing: { from: 'Calais', to: 'Dover', km: 37, run: 2600 },
    body: 0xd9c48d, wing: 0xc8b27a, detail: 0x9a7040, xp: 1500 },
  { id: 'eindecker', label: 'Fokker Eindecker', year: 1915, era: 'ww1', desc: 'Fast steering, weak climb',
    form: { airframe: 'eindecker', fuselage: 'box', nose: 'flat', nation: 'de', dihedral: 0.02, guns: true, era: 'ww1', livery: 'linen', tail: 'comma',
      wings: [{ y: 0.95, span: 10.8, chord: 2.1 }] },
    steer: 58, climb: 11.5, dive: 20, bombs: 30, gunMs: 150,
    body: 0xb8a878, wing: 0xd6c79a, detail: 0x6b5f47, xp: 0 },
  { id: 'camel', label: 'Sopwith Camel', year: 1917, era: 'ww1', desc: 'Balanced and agile',
    form: { airframe: 'camel', fuselage: 'box', nose: 'radial', struts: 'quad', canopy: 'hump', nation: 'uk', guns: true,
      era: 'ww1', livery: 'pc10', tail: 'rounded', finScale: 0.62,
      wings: [{ y: 1.95, span: 9, chord: 1.9 }, { y: 0.3, span: 8, chord: 1.7 }] },
    steer: 48, climb: 14.5, dive: 17, bombs: 30, gunMs: 150,
    body: 0x5d6b3f, wing: 0x8a9460, detail: 0xd8e4ee, xp: 0 },
  { id: 'dr1', label: 'Fokker Dr.I', year: 1917, era: 'ww1', desc: 'Climbs like a demon',
    form: { airframe: 'dr1', fuselage: 'box', nose: 'flat', struts: 'quad', axleWing: true, nation: 'de', dihedral: 0, guns: true,
      era: 'ww1', livery: 'streak', tail: 'comma',
      wings: [
        { y: 2.55, span: 7.4, chord: 1.6 },
        { y: 1.4, span: 8.4, chord: 1.8 },
        { y: 0.25, span: 7, chord: 1.6 },
      ] },
    steer: 38, climb: 17.5, dive: 15, bombs: 30, gunMs: 150,
    body: 0x4a6d8c, wing: 0x7fa8c9, detail: 0xd8e4ee, xp: 0 },
  { id: 'aa1', label: 'Grumman AA-1', year: 1969, era: 'civil', desc: 'Sporty two-seat trainer in white and orange',
    form: { airframe: 'aa1', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 50, climb: 14, dive: 18, bombs: 26, gunMs: 145,
    body: 0xf1efe8, wing: 0xe2dfd6, detail: 0xe8651a, xp: 0 },
  { id: 'albatros', label: 'Albatros D.III', year: 1917, era: 'ww1', desc: 'Quick guns, light bomb load',
    form: { airframe: 'albatros', fuselage: 'round', nose: 'spinner', struts: 'pair', nation: 'de', guns: true, exhaust: true,
      era: 'ww1', livery: 'wood', tail: 'rounded', finScale: 0.7, cylinders: true,
      wings: [{ y: 1.7, span: 9.4, chord: 1.7, stagger: -0.25 }, { y: 0.35, span: 8.2, chord: 1.4 }] },
    steer: 52, climb: 13, dive: 19, bombs: 24, gunMs: 125,
    body: 0x6e7f6a, wing: 0x9aa98e, detail: 0x3c4a3a, xp: 2000 },
  { id: 'spad', label: 'SPAD S.XIII', year: 1917, era: 'ww1', desc: 'Dives hard, sturdy gun platform',
    form: { airframe: 'spad', fuselage: 'box', nose: 'flat', struts: 'quad', headrest: true, nation: 'fr', guns: true,
      era: 'ww1', livery: 'french', tail: 'rounded', finScale: 0.6, cylinders: true,
      wings: [{ y: 1.8, span: 9.2, chord: 1.8, stagger: -0.1 }, { y: 0.3, span: 8.6, chord: 1.6 }] },
    steer: 54, climb: 13.5, dive: 20, bombs: 26, gunMs: 130,
    body: 0x8a7a4a, wing: 0xb8a86a, detail: 0x384048, xp: 4000 },
  { id: 'soptri', label: 'Sopwith Triplane', year: 1916, era: 'ww1', desc: 'The original three-decker climber',
    form: { airframe: 'soptri', fuselage: 'slim', nose: 'radial', struts: 'quad', nation: 'uk', guns: true,
      era: 'ww1', livery: 'pc10', tail: 'rounded', finScale: 0.6,
      wings: [
        { y: 2.5, span: 8.2, chord: 1.3 },
        { y: 1.4, span: 8.8, chord: 1.4 },
        { y: 0.3, span: 7.8, chord: 1.3 },
      ] },
    steer: 42, climb: 18, dive: 16, bombs: 30, gunMs: 140,
    body: 0x6b5340, wing: 0x9a7d5c, detail: 0xd8e4ee, xp: 6500 },
  { id: 'bristol', label: 'Bristol F.2', year: 1917, era: 'ww1', desc: 'Two-seater: heavy bomb load',
    form: { airframe: 'bristol', fuselage: 'deep', nose: 'flat', struts: 'quad', gunner: true, nation: 'uk', guns: true,
      era: 'ww1', livery: 'pc10', tail: 'rounded', finScale: 0.75,
      wings: [{ y: 2.05, span: 11, chord: 1.9 }, { y: 0.1, span: 10, chord: 1.7 }] },
    steer: 46, climb: 14, dive: 18, bombs: 34, gunMs: 145,
    body: 0x4f5d44, wing: 0x7a8a68, detail: 0xd8e4ee, xp: 9000 },
  { id: 'd7', label: 'Fokker D.VII', year: 1918, era: 'ww1', desc: 'The best all-round of the Great War',
    form: { airframe: 'd7', fuselage: 'box', nose: 'flat', struts: 'quad', nation: 'de', guns: true,
      era: 'ww1', livery: 'lozenge', tail: 'fokker', cylinders: true,
      wings: [{ y: 1.95, span: 9.6, chord: 2.0 }, { y: 0.35, span: 8.6, chord: 1.8 }] },
    steer: 50, climb: 16, dive: 18, bombs: 30, gunMs: 130,
    body: 0x3f4a68, wing: 0x6a7899, detail: 0xd8e4ee, xp: 12000 },
  { id: 'p26', label: 'P-26 Peashooter', year: 1932, era: 'interwar', desc: 'Interwar speedster',
    form: { airframe: 'p26', fuselage: 'box', nose: 'radial', gear: 'spat', headrest: true, nation: 'us', dihedral: 0.05, guns: true,
      era: 'ww1', livery: 'interwar', tail: 'rounded', finScale: 0.8, blades: 2,
      wings: [{ y: 0.55, span: 9.8, chord: 1.9, planform: 'taper', taper: 0.7 }] },
    steer: 56, climb: 14, dive: 21, bombs: 28, gunMs: 120,
    body: 0x2a5a8c, wing: 0xd6b93a, detail: 0x1e3c5c, xp: 16000 },
  { id: 'gladiator', label: 'Gloster Gladiator', year: 1937, era: 'interwar', desc: 'The last great biplane',
    form: { airframe: 'gladiator', fuselage: 'box', nose: 'radial', struts: 'pair', canopy: 'closed', gear: 'spat', nation: 'uk', dihedral: 0.04, guns: true,
      era: 'ww2', livery: 'raf', tail: 'rounded', finScale: 0.85, blades: 2, wires: true,
      wings: [{ y: 1.95, span: 9.4, chord: 1.7 }, { y: 0.3, span: 8.2, chord: 1.5 }] },
    steer: 50, climb: 16.5, dive: 19, bombs: 30, gunMs: 125,
    body: 0x5a6b5a, wing: 0x8b9b83, detail: 0xd8e4ee, xp: 20000 },
  { id: 'i16', label: 'Polikarpov I-16', year: 1934, era: 'interwar', desc: 'Stubby, twitchy, fast',
    form: { airframe: 'i16', fuselage: 'stubby', nose: 'radial', headrest: true, nation: 'ussr', dihedral: 0.06,
      era: 'ww2', livery: 'soviet', tail: 'rounded', finScale: 0.8, gear: 'retract', blades: 2,
      wings: [{ y: 0.55, span: 9.4, chord: 2.0, planform: 'taper', taper: 0.5 }] },
    steer: 58, climb: 15, dive: 22, bombs: 28, gunMs: 115,
    body: 0x4a6b4a, wing: 0x87a06b, detail: 0x2f4a2f, xp: 25000 },
  { id: 'hurricane', label: 'Hawker Hurricane', year: 1937, era: 'ww2', desc: 'Did most of the work in the Battle of Britain: steady, tough and hard-hitting',
    form: { airframe: 'hurricane', fuselage: 'slim', nose: 'spinner', nation: 'uk', era: 'ww2', gear: 'retract', wings: [] },
    steer: 56, climb: 15.5, dive: 21, bombs: 32, gunMs: 100,
    body: 0x4f5e43, wing: 0x7f6c4c, detail: 0xb4c2aa, xp: 27500 },
  { id: 'il2', label: 'Il-2 Sturmovik', year: 1941, era: 'ww2', desc: 'The flying tank: its armour is worth 5 lives',
    form: { airframe: 'il2', fuselage: 'slim', nose: 'spinner', nation: 'ussr', era: 'ww2', gear: 'retract', wings: [] },
    steer: 47, climb: 13.5, dive: 21, bombs: 42, gunMs: 115, lives: 5,
    body: 0x5c6e45, wing: 0x836e4e, detail: 0xb0342a, xp: 42000 },
  { id: 'spitfire', label: 'Spitfire Mk I', year: 1938, era: 'ww2', desc: 'Legendary handling',
    form: { airframe: 'spitfire', fuselage: 'slim', nose: 'spinner', canopy: 'closed', scoop: true, nation: 'uk', dihedral: 0.08, exhaust: true,
      era: 'ww2', livery: 'raf', tail: 'rounded', finScale: 1.1, gear: 'retract', blades: 3,
      // Two overlapped spans approximate the elliptical wing in the classic blocks.
      wings: [{ y: 0.5, span: 11.4, chord: 2.0 }, { y: 0.52, span: 7.2, chord: 2.8 }],
      wingsDetailed: [{ y: 0.5, span: 11.4, chord: 2.7, planform: 'elliptical', thick: 0.12 }] },
    steer: 60, climb: 17, dive: 22, bombs: 30, gunMs: 105,
    body: 0x4a5d43, wing: 0x6f7f5a, detail: 0xb8c4cc, xp: 30000 },
  { id: 'catalina', label: 'PBY Catalina', year: 1936, era: 'ww2', desc: 'Flying boat: sets down on the sea, lakes and rivers to refuel',
    form: { airframe: 'catalina', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 43, climb: 12.5, dive: 17, bombs: 34, gunMs: 130, floats: true,
    body: 0xc5cacc, wing: 0xe5ae2b, detail: 0xb8352a, xp: 33000 },
  { id: 'bf109', label: 'Bf 109 E', year: 1939, era: 'ww2', desc: 'Ruthless diving attacker',
    form: { airframe: 'bf109', fuselage: 'slim', nose: 'spinner', canopy: 'closed', nation: 'de', dihedral: 0.07, exhaust: true,
      era: 'ww2', livery: 'splinter', tail: 'angular', gear: 'retract', blades: 3,
      wings: [{ y: 0.5, span: 9.8, chord: 2.1, planform: 'taper', taper: 0.55 }] },
    steer: 58, climb: 16, dive: 23, bombs: 28, gunMs: 110,
    body: 0x5a6470, wing: 0x828c98, detail: 0x3a424c, xp: 36000 },
  { id: 'he111', label: 'He 111', year: 1939, era: 'ww2', desc: 'Glass-nosed medium bomber with 50 bombs',
    form: { airframe: 'he111', fuselage: 'slim', nose: 'spinner', nation: 'de', era: 'ww2', gear: 'retract', wings: [] },
    steer: 44, climb: 13, dive: 18, bombs: 50, gunMs: 125,
    body: 0x64775d, wing: 0x82917a, detail: 0xdfb22f, xp: 38000 },
  { id: 'zero', label: 'A6M Zero', year: 1940, era: 'ww2', desc: 'Out-turns its rivals, but carries no armour: 2 lives',
    form: { airframe: 'zero', fuselage: 'slim', nose: 'radial', era: 'ww2', gear: 'retract', wings: [] },
    steer: 70, climb: 18, dive: 19, bombs: 20, gunMs: 110, lives: 2,
    body: 0xc3c7b2, wing: 0xb7bba6, detail: 0x24262b, xp: 40000 },
  { id: 'stuka', label: 'Ju 87 Stuka', year: 1938, era: 'ww2', desc: 'Dives steeper than anything else in the war, siren wailing',
    form: { airframe: 'stuka', fuselage: 'slim', nose: 'spinner', nation: 'de', era: 'ww2', gear: 'retract', wings: [] },
    steer: 50, climb: 14, dive: 29, bombs: 38, gunMs: 125, siren: true,
    body: 0x61775a, wing: 0x7a8c6e, detail: 0xe0b32e, xp: 41500 },
  { id: 'p40', label: 'P-40 Flying Tiger', year: 1941, era: 'ww2', desc: 'Shark mouth, heavy bomb load',
    form: { airframe: 'p40', fuselage: 'deep', nose: 'chin', mouth: true, canopy: 'closed', nation: 'us', dihedral: 0.07, exhaust: true,
      era: 'ww2', livery: 'olive', tail: 'square', gear: 'retract', blades: 3,
      wings: [{ y: 0.5, span: 11, chord: 2.5, planform: 'taper', taper: 0.55 }] },
    steer: 55, climb: 15, dive: 21, bombs: 36, gunMs: 115,
    body: 0x55663f, wing: 0x6b7c4d, detail: 0xd8e4ee, xp: 43000 },
  { id: 'p38', label: 'P-38 Lightning', year: 1941, era: 'ww2', desc: 'Fork-tailed devil: twin booms, nose cannon, 40 bombs',
    form: { airframe: 'p38', fuselage: 'p38', nose: 'spinner', nation: 'us', era: 'ww2', livery: 'olive', gear: 'retract', dihedral: 0.08, wings: [],
      wingsDetailed: [{ y: 0.55, span: 15.6, chord: 2.7, planform: 'taper', taper: 0.5, thick: 0.13 }] },
    steer: 57, climb: 16, dive: 23, bombs: 40, gunMs: 105,
    body: 0x556049, wing: 0x68705a, detail: 0x9aa2ab, xp: 46000 },
  { id: 'p51', label: 'P-51 Mustang', year: 1944, era: 'ww2', desc: 'Silver bullet — the finest of all',
    form: { airframe: 'p51', fuselage: 'slim', nose: 'spinner', canopy: 'bubble', scoop: true, nation: 'us', dihedral: 0.09, exhaust: true,
      era: 'ww2', livery: 'metal', tail: 'square', gear: 'retract', blades: 4, metal: true,
      wings: [{ y: 0.5, span: 11, chord: 2.2, planform: 'taper', taper: 0.55 }] },
    steer: 62, climb: 17.5, dive: 24, bombs: 32, gunMs: 100,
    body: 0x9aa2ab, wing: 0xc2c9d1, detail: 0x4a5560, xp: 50000 },
  { id: 'corsair', label: 'F4U Corsair', year: 1942, era: 'ww2', desc: 'Bent wings, huge propeller, and a load of bombs and rockets',
    form: { airframe: 'corsair', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 61, climb: 18, dive: 26, bombs: 38, gunMs: 92,
    body: 0x35558a, wing: 0x2e4a78, detail: 0xc9a227, xp: 52000 },
  { id: 'p47', label: 'P-47 Thunderbolt', year: 1942, era: 'ww2', desc: 'Eight guns and a hide like a tank: 4 lives',
    form: { airframe: 'p47', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 57, climb: 15.5, dive: 27, bombs: 40, gunMs: 72, lives: 4,
    body: 0xb9bfc4, wing: 0xaab1b6, detail: 0xa92f25, xp: 53500 },
  { id: 'tbf', label: 'TBF Avenger', year: 1942, era: 'ww2', desc: 'Navy torpedo bomber: 46 bombs, built like a tank',
    form: { airframe: 'tbf', fuselage: 'tbf', nose: 'radial', nation: 'us', era: 'ww2', livery: 'navy', tail: 'rounded', finScale: 1.4, gear: 'retract', blades: 3, wings: [],
      wingsDetailed: [{ y: 1.0, span: 15.4, chord: 2.9, planform: 'taper', taper: 0.5, thick: 0.15, dihedral: 0.1 }] },
    steer: 44, climb: 13, dive: 19, bombs: 46, gunMs: 135,
    body: 0x3d5166, wing: 0x51677e, detail: 0x8fa3b5, xp: 55000 },
  { id: 'mosquito', label: 'DH Mosquito', year: 1942, era: 'ww2', desc: 'The Wooden Wonder: a bomber that handles like a fighter',
    form: { airframe: 'mosquito', fuselage: 'slim', nose: 'spinner', nation: 'uk', era: 'ww2', gear: 'retract', wings: [] },
    steer: 63, climb: 17, dive: 25, bombs: 44, gunMs: 82,
    body: 0x657a5a, wing: 0x8b959d, detail: 0xb2c3bc, xp: 56500 },
  { id: 'b17', label: 'B-17 Flying Fortress', year: 1943, era: 'ww2', desc: 'Four engines, 60 bombs, guns all round: 4 lives',
    form: { airframe: 'b17', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 41, climb: 12.5, dive: 17, bombs: 60, gunMs: 72, lives: 4,
    body: 0xc3c9cd, wing: 0xb3babf, detail: 0xa92f25, xp: 58000 },
  { id: 'lancaster', label: 'Avro Lancaster', year: 1942, era: 'ww2', desc: 'Only 8 bombs, but each is a ten-ton Grand Slam: 4 lives',
    form: { airframe: 'lancaster', fuselage: 'slim', nose: 'spinner', nation: 'uk', era: 'ww2', gear: 'retract', wings: [] },
    steer: 40, climb: 12, dive: 17, bombs: 8, gunMs: 95, lives: 4, giant: true,
    body: 0x64775a, wing: 0x907a57, detail: 0x30333a, xp: 60000 },
  { id: 'me262', label: 'Me 262 Schwalbe', year: 1944, era: 'ww2', desc: 'The first jet — nothing else comes close',
    form: { airframe: 'me262', fuselage: 'me262', nose: 'spinner', nation: 'de', era: 'ww2', livery: 'rlmlate', tail: 'angular', finScale: 1.3, gear: 'retract', wings: [],
      wingsDetailed: [{ y: 0.45, span: 12.6, chord: 2.4, planform: 'taper', taper: 0.45, sweep: 0.3, thick: 0.11 }] },
    steer: 66, climb: 15, dive: 26, bombs: 24, gunMs: 90,
    body: 0x5c6258, wing: 0x6b7265, detail: 0x3a424c, xp: 62000 },
  { id: 'ho229', label: 'Horten Ho 229', year: 1945, era: 'ww2', desc: 'Flying wing — decades ahead of its time',
    form: { airframe: 'ho229', fuselage: 'ho229', nose: 'spinner', nation: 'de', era: 'ww2', livery: 'rlmlate', gear: 'retract', wings: [] },
    steer: 62, climb: 16, dive: 25, bombs: 34, gunMs: 95,
    body: 0x474c50, wing: 0x565c60, detail: 0x2f3438, xp: 70000 },
  { id: 'f86', label: 'F-86 Sabre', year: 1949, era: 'coldwar', desc: 'Swept-wing dogfighter with six fast guns and a steep dive',
    form: { airframe: 'f86', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 68, climb: 17, dive: 28, bombs: 28, gunMs: 74,
    body: 0xc3c9cd, wing: 0xb2b9be, detail: 0xdfb32c, xp: 73000 },
  { id: 'mig15', label: 'MiG-15', year: 1949, era: 'coldwar', desc: 'The Sabre\'s rival: out-climbs it on a lighter load',
    form: { airframe: 'mig15', fuselage: 'slim', nose: 'spinner', nation: 'ussr', era: 'ww2', gear: 'retract', wings: [] },
    steer: 66, climb: 20, dive: 25, bombs: 24, gunMs: 95,
    body: 0xbcc4c9, wing: 0xaab2b8, detail: 0xb02c22, xp: 76000 },
  { id: 'f4', label: 'F-4 Phantom II', year: 1960, era: 'coldwar', desc: 'Big, smoky and brutal: 48 bombs at twice the speed of sound',
    form: { airframe: 'f4', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 62, climb: 19, dive: 28, bombs: 48, gunMs: 92,
    body: 0xaeb6b9, wing: 0x9fa8ac, detail: 0xb22f25, xp: 78000 },
  { id: 'mig21', label: 'MiG-21', year: 1959, era: 'coldwar', desc: 'Tiny delta dart: quick on the turn, light on bombs',
    form: { airframe: 'mig21', fuselage: 'slim', nose: 'spinner', nation: 'ussr', era: 'ww2', gear: 'retract', wings: [] },
    steer: 70, climb: 20.5, dive: 27, bombs: 22, gunMs: 95,
    body: 0xbac3c9, wing: 0xa8b1b8, detail: 0x3f7a5b, xp: 79000 },
  { id: 'f14', label: 'F-14 Tomcat', year: 1974, era: 'modern', desc: 'Swing-wing fleet defender, black tails',
    form: { airframe: 'f14', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 64, climb: 18, dive: 27, bombs: 38, gunMs: 85,
    body: 0xb4babd, wing: 0xa9b0b4, detail: 0x3a424c, xp: 80000 },
  { id: 'a10', label: 'A-10 Warthog', year: 1977, era: 'modern', desc: 'Its cannon strafes the ground ahead: 60 bombs, 4 lives',
    form: { airframe: 'a10', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 50, climb: 14, dive: 22, bombs: 60, gunMs: 64, lives: 4, cannon: true,
    body: 0x717c85, wing: 0x95a0a7, detail: 0x363d43, xp: 85000 },
  { id: 'f15', label: 'F-15 Eagle', year: 1976, era: 'modern', desc: 'Air superiority: climbs like nothing else',
    form: { airframe: 'f15', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 66, climb: 21, dive: 28, bombs: 36, gunMs: 80,
    body: 0x77828c, wing: 0x6c7781, detail: 0x3a424c, xp: 90000 },
  { id: 'harrier', label: 'AV-8B Harrier', year: 1985, era: 'modern', desc: 'Lands anywhere: dive over open ground and it hovers down',
    form: { airframe: 'harrier', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 63, climb: 17, dive: 25, bombs: 38, gunMs: 88, hover: true,
    body: 0x828d95, wing: 0x76818a, detail: 0x222428, xp: 95000 },
  { id: 'f16', label: 'F-16 Fighting Falcon', year: 1978, era: 'modern', desc: 'The Viper: only a Raptor turns tighter',
    form: { airframe: 'f16', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 72, climb: 19, dive: 27, bombs: 34, gunMs: 75,
    body: 0x6b747c, wing: 0x5b646c, detail: 0x3a424c, xp: 100000 },
  { id: 'su27', label: 'Su-27 Flanker', year: 1985, era: 'modern', desc: 'The Eagle\'s great rival, in splinter blue',
    form: { airframe: 'su27', fuselage: 'slim', nose: 'spinner', nation: 'ussr', era: 'ww2', gear: 'retract', wings: [] },
    steer: 71, climb: 20.5, dive: 28, bombs: 36, gunMs: 80,
    body: 0xacc7d5, wing: 0x7fa4be, detail: 0xb02c22, xp: 106000 },
  { id: 'f18', label: 'F/A-18 Hornet', year: 1983, era: 'modern', desc: 'Carrier strike fighter: nimble with a heavy load',
    form: { airframe: 'f18', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 69, climb: 18.5, dive: 26, bombs: 44, gunMs: 78,
    body: 0x9aa4ab, wing: 0x8f99a1, detail: 0x3a424c, xp: 112000 },
  { id: 'f117', label: 'F-117A Nighthawk', year: 1983, era: 'modern', desc: 'Stealth attack jet: 50 bombs, all angles',
    form: { airframe: 'f117', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 60, climb: 16, dive: 24, bombs: 50, gunMs: 105,
    body: 0x25282c, wing: 0x202327, detail: 0x3a424c, xp: 125000 },
  { id: 'ac130', label: 'AC-130 Spectre', year: 1972, era: 'coldwar', desc: 'Hold fire and it circles the target, guns blazing from its side: 4 lives',
    form: { airframe: 'ac130', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 42, climb: 13, dive: 17, bombs: 40, gunMs: 210, lives: 4, broadside: true,
    body: 0x7b868e, wing: 0x6d7880, detail: 0x343b41, xp: 140000 },
  { id: 'sr71', label: 'SR-71 Blackbird', year: 1966, era: 'coldwar', desc: 'Mach 3 spyplane: the fastest climb and dive of all',
    form: { airframe: 'sr71', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 58, climb: 23, dive: 30, bombs: 30, gunMs: 85,
    body: 0x404750, wing: 0x4a525b, detail: 0x343a42, xp: 150000 },
  { id: 'b52', label: 'B-52 Stratofortress', year: 1961, era: 'coldwar', desc: 'Eight engines, 80 bombs: slow, huge, unstoppable',
    form: { airframe: 'b52', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 42, climb: 13, dive: 18, bombs: 80, gunMs: 120,
    body: 0x7d868e, wing: 0x747d85, detail: 0x3f474e, xp: 175000 },
  { id: 'b2', label: 'B-2 Spirit', year: 1997, era: 'modern', desc: 'Stealth flying wing: 64 bombs and light on its feet',
    form: { airframe: 'b2', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 58, climb: 17, dive: 24, bombs: 64, gunMs: 100,
    body: 0x5d6771, wing: 0x545e68, detail: 0x48515a, xp: 200000 },
  { id: 'f22', label: 'F-22 Raptor', year: 2005, era: 'modern', desc: 'Stealth fighter: the sharpest turn of all, and the last word',
    form: { airframe: 'f22', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 75, climb: 22, dive: 29.5, bombs: 38, gunMs: 68,
    body: 0x7b8790, wing: 0x5a656e, detail: 0xa9b3b9, xp: 225000 },
  { id: 'mirage3', label: 'Mirage III', year: 1961, era: 'coldwar', desc: 'French delta: the first in Western Europe to pass Mach 2 in level flight',
    form: { airframe: 'mirage3', fuselage: 'slim', nose: 'spinner', nation: 'fr', era: 'ww2', gear: 'retract', wings: [] },
    steer: 62, climb: 21, dive: 28, bombs: 30, gunMs: 82,
    body: 0x52634f, wing: 0x6b7d8f, detail: 0xa8301f, xp: 98000 },
  { id: 'f35', label: 'F-35B Lightning II', year: 2015, era: 'modern', desc: 'Stealth fighter that sets down on any open ground',
    form: { airframe: 'f35', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 66, climb: 20, dive: 27, bombs: 40, gunMs: 74, hover: true,
    body: 0x6f7981, wing: 0x646e76, detail: 0x8f999f, xp: 215000 },
  // Record breakers
  { id: 'spirit', label: 'Spirit of St. Louis', year: 1927, era: 'record', desc: 'New York to Paris alone and without a stop: sips its fuel',
    form: { airframe: 'spirit', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 46, climb: 12, dive: 16, bombs: 20, gunMs: 145, thirst: 0.4, crossing: { from: 'New York', to: 'Paris', km: 5800, run: 5200 },
    body: 0xc6cbcd, wing: 0xb2b8bb, detail: 0x1b1c1e, xp: 8000 },
  { id: 'x1', label: 'Bell X-1', year: 1947, era: 'record', desc: 'First through the sound barrier',
    form: { airframe: 'x1', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 57, climb: 20, dive: 28, bombs: 16, gunMs: 100,
    body: 0xe2701c, wing: 0xcc6216, detail: 0xefe9dc, xp: 60000 },
  { id: 'concorde', label: 'Concorde', year: 1969, era: 'record', desc: 'A hundred passengers across the Atlantic at twice the speed of sound',
    form: { airframe: 'concorde', fuselage: 'slim', nose: 'spinner', nation: 'uk', era: 'ww2', gear: 'retract', wings: [] },
    steer: 49, climb: 18, dive: 25, bombs: 36, gunMs: 95, lives: 4,
    body: 0xf4f4f1, wing: 0xe0e2e2, detail: 0x1c2f57, xp: 140000 },
  // Civil types
  { id: 'cub', label: 'Piper J-3 Cub', year: 1938, era: 'civil', desc: 'Everybody\'s first aeroplane: slow, light and quick to turn',
    form: { airframe: 'cub', fuselage: 'slim', nose: 'flat', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 56, climb: 12, dive: 15, bombs: 18, gunMs: 145,
    body: 0xf0b01e, wing: 0xe2a318, detail: 0x1d1d1f, xp: 0 },
  { id: 'c172', label: 'Cessna 172 Skyhawk', year: 1956, era: 'civil', desc: 'The most-built aircraft of all: steady and forgiving',
    form: { airframe: 'c172', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 50, climb: 13.5, dive: 18, bombs: 24, gunMs: 140,
    body: 0xf0f1ee, wing: 0xdfe3e3, detail: 0x1f4e79, xp: 3000 },
  { id: 'cherokee', label: 'Piper Cherokee', year: 1961, era: 'civil', desc: 'Low-winged family tourer, stubby and sturdy',
    form: { airframe: 'cherokee', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 51, climb: 13.5, dive: 20, bombs: 26, gunMs: 135,
    body: 0xf2efe6, wing: 0xe2ded2, detail: 0xb3261e, xp: 5500 },
  { id: 'bonanza', label: 'Beechcraft Bonanza', year: 1947, era: 'civil', desc: 'The fast one, with a tail in the shape of a V',
    form: { airframe: 'bonanza', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 57, climb: 15.5, dive: 22, bombs: 26, gunMs: 125,
    body: 0xf1ead6, wing: 0xe0d8c1, detail: 0x1f5a45, xp: 10500 },
  { id: 'beaver', label: 'DHC-2 Beaver', year: 1947, era: 'civil', desc: 'Bush plane on floats: sets down on the sea, lakes and rivers to refuel',
    form: { airframe: 'beaver', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 46, climb: 14, dive: 17, bombs: 32, gunMs: 130, floats: true,
    body: 0xb8321f, wing: 0xa32b1a, detail: 0xf0e9d8, xp: 14000 },
  { id: 'caravan', label: 'Cessna 208 Caravan', year: 1984, era: 'civil', desc: 'Island airliner and parcel van: 44 bombs in the freight bay',
    form: { airframe: 'caravan', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'open', wings: [] },
    steer: 45, climb: 14.5, dive: 18, bombs: 44, gunMs: 130,
    body: 0xf1f3f2, wing: 0xdde3e3, detail: 0x0f7f86, xp: 18000 },
  { id: 'kingair', label: 'Beechcraft King Air', year: 1974, era: 'civil', desc: 'Twin-turboprop commuter: quick, smooth and well loaded',
    form: { airframe: 'kingair', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 53, climb: 17, dive: 23, bombs: 40, gunMs: 115,
    body: 0xf2f2ef, wing: 0xdfe2e2, detail: 0x18324f, xp: 27000 },
  { id: 'dc3', label: 'Douglas DC-3', year: 1935, era: 'civil', desc: 'The airliner that made flying pay: drops supplies three at a time',
    form: { airframe: 'dc3', fuselage: 'slim', nose: 'radial', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 44, climb: 13, dive: 18, bombs: 44, gunMs: 130, lives: 4, stick: 3,
    body: 0xc7cdd0, wing: 0xb4bbbf, detail: 0x1f4e79, xp: 22000 },
  { id: 'learjet', label: 'Learjet 35', year: 1973, era: 'civil', desc: 'Business jet that climbs like a fighter',
    form: { airframe: 'learjet', fuselage: 'slim', nose: 'spinner', nation: 'us', era: 'ww2', gear: 'retract', wings: [] },
    steer: 64, climb: 20.5, dive: 27, bombs: 28, gunMs: 95,
    body: 0xf3f4f3, wing: 0xdfe3e4, detail: 0xb3261e, xp: 65000 },
];

/** One era's aircraft, in unlock order. */
export const planesOf = (era: Era): PlaneDef[] => PLANES.filter((p) => p.era === era).sort((a, b) => a.xp - b.xp);

export const PLANE_MAP: Record<string, PlaneDef> =
  Object.fromEntries(PLANES.map((p) => [p.id, p]));

export const DEFAULT_PLANE = 'camel';

/** Engine sound of every jet in the hangar; the rest have propellers. */
export const JET_VOICES: Partial<Record<PlaneType, JetVoice>> = {
  me262: { whine: 2100, hiss: 0.75, roar: 0.75, burner: 0 }, // early axial jets: thin and whistling
  ho229: { whine: 1950, hiss: 0.7, roar: 0.7, burner: 0 },
  f86: { whine: 2300, hiss: 0.8, roar: 0.9, burner: 0 },
  mig15: { whine: 1900, hiss: 0.75, roar: 0.95, burner: 0 }, // one big centrifugal turbojet
  f4: { whine: 2500, hiss: 1.1, roar: 1.3, burner: 1.1 }, // two howling J79s
  mig21: { whine: 2200, hiss: 0.95, roar: 1.05, burner: 0.9 },
  harrier: { whine: 3000, hiss: 1.15, roar: 0.95, burner: 0 }, // one big fan, no afterburner
  a10: { whine: 4300, hiss: 0.8, roar: 0.5, burner: 0 }, // small fans: a hollow, high whistle
  f14: { whine: 2900, hiss: 1, roar: 1.1, burner: 1 },
  f15: { whine: 3200, hiss: 1.05, roar: 1.1, burner: 1 },
  f16: { whine: 3500, hiss: 1, roar: 0.95, burner: 0.9 },
  f18: { whine: 3800, hiss: 1.05, roar: 0.95, burner: 0.9 },
  su27: { whine: 3000, hiss: 1.1, roar: 1.2, burner: 1 },
  learjet: { whine: 3900, hiss: 0.8, roar: 0.55, burner: 0 }, // two small fans
  f22: { whine: 3400, hiss: 1, roar: 1.15, burner: 1 },
  f117: { whine: 2600, hiss: 0.6, roar: 0.6, burner: 0 }, // shrouded exhausts, no afterburner
  sr71: { whine: 2400, hiss: 1.1, roar: 1.3, burner: 1.2 },
  b52: { whine: 1700, hiss: 0.9, roar: 1.3, burner: 0 }, // eight big fans: a deep rumble
  mirage3: { whine: 2350, hiss: 1, roar: 1.1, burner: 1 },
  f35: { whine: 2700, hiss: 1.15, roar: 1.25, burner: 1 }, // the most powerful engine in any fighter
  x1: { whine: 900, hiss: 1.4, roar: 1.35, burner: 1.3 }, // a rocket: all roar, no turbine
  concorde: { whine: 2500, hiss: 1.1, roar: 1.35, burner: 1.1 },
  b2: { whine: 2200, hiss: 0.6, roar: 0.75, burner: 0 }, // buried and muffled
};

/** What the enemy flies against a hangar type; `null` is the old mixed bag of biplanes, triplanes and monoplanes. */
export type Foe = 'zero' | 'bf109' | 'corsair' | 'mig15' | 'f86' | 'mig21' | 'f4' | 'su27' | 'f15';
const RIVALS: Partial<Record<PlaneType, Foe>> = { mig15: 'f86', mig21: 'f4', su27: 'f15' };
const AXIS = ['bf109', 'stuka', 'he111', 'zero', 'me262', 'ho229'];
/** Types that fought over Europe rather than the Pacific. */
const EUROPE = ['gladiator', 'i16', 'spitfire', 'hurricane', 'il2', 'p38', 'p51', 'p47', 'mosquito', 'b17', 'lancaster'];
export function foeOf(def: PlaneDef): Foe | null {
  if (RIVALS[def.id]) return RIVALS[def.id]!;
  if (AXIS.includes(def.id)) return 'corsair';
  if (EUROPE.includes(def.id)) return 'bf109';
  if (def.era === 'civil' || def.year < 1930) return null; // civil types meet only the easy ones
  return def.year < 1947 ? 'zero' : def.year < 1958 ? 'mig15' : def.year < 1973 ? 'mig21' : 'su27';
}

/** The heavy bomber that comes with them; `null` is the old generic one. */
export type Bomber = 'he111' | 'b17' | 'b52';
export function bomberOf(foe: Foe | null): Bomber | null {
  if (foe === 'bf109') return 'he111';
  if (foe === 'corsair' || foe === 'f86') return 'b17';
  return foe === 'f4' || foe === 'f15' ? 'b52' : null;
}
