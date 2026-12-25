import type { PlaneType } from './planes';

/** What an aircraft carries besides its guns and bombs. The X key fires it, except for gunners, who need no telling. */
export type Special = { name: string; /** Shown on the hangar card. */ blurb: string } & (
  | { kind: 'gunners'; /** Milliseconds between bursts. */ every: number; /** They can also fire dead ahead. */ all?: boolean; /** Metres they open fire at. */ range: number }
  | ({ /** Shots ready at once, and the seconds each takes to come back. */ charges: number; reload: number } & (
    | { kind: 'missiles'; /** Fired together, each at its own target. */ salvo: number }
    | { kind: 'rockets'; at: 'air' | 'ground'; salvo: number; speed?: number }
    | { kind: 'shells'; salvo: number }
    | { kind: 'guided'; salvo: number }
    | { kind: 'carpet'; salvo: number }
    | { kind: 'boom' }
    | { kind: 'pace'; /** How fast the world goes by meanwhile: over 1 is a dash behind a shock wave, under 1 slows everything but you. */ factor: number; lasts: number }
    | { kind: 'wingmen'; /** How many join you, and for how many seconds. */ salvo: number; lasts: number }
    | { kind: 'rounds'; /** Seconds the guns fire hotter for. */ lasts: number }
  ))
);

const missiles = (name: string, salvo: number, charges = 3, reload = 9): Special => ({
  kind: 'missiles', name, salvo, charges, reload, blurb: salvo > 1 ? `${name}: ${salvo} homing missiles at a time` : `${name}: homing missile`,
});
const airRockets = (name: string, salvo: number, charges = 2, reload = 11, speed = 175): Special => ({
  kind: 'rockets', at: 'air', name, salvo, charges, reload, speed, blurb: `${name}: ${salvo} at a time, straight ahead`,
});
const groundRockets = (name: string, salvo: number): Special => ({
  kind: 'rockets', at: 'ground', name, salvo, charges: 2, reload: 12, blurb: `${name}: ${salvo} into the ground ahead`,
});
const gunners = (name: string, every: number, all = false): Special => ({ kind: 'gunners', name, every, all, range: all ? 85 : 140, blurb: `${name}: fires at fighters by itself` });
const guided = (name: string, salvo: number): Special => ({ kind: 'guided', name, salvo, charges: 2, reload: 13, blurb: `${name}: ${salvo} that steer to their targets` });

const bombs = (name: string, salvo: number): Special => ({ kind: 'carpet', name, salvo, charges: 2, reload: 12, blurb: `${name}: ${salvo} in one run` });
const shells = (name: string, salvo: number, charges = 3, reload = 6): Special => ({
  kind: 'shells', name, salvo, charges, reload, blurb: `${name}: heavy shells that burst near their target`,
});
const wingmen = (name: string, salvo: number): Special => ({
  kind: 'wingmen', name, salvo, lasts: 11, charges: 1, reload: 24, blurb: `${name}: ${salvo} wingmen join you and shoot`,
});
const rounds = (name: string): Special => ({
  kind: 'rounds', name, lasts: 8, charges: 1, reload: 20, blurb: `${name}: 8 seconds of fast, deadly fire that cannot overheat`,
});

export const SPECIALS: Partial<Record<PlaneType, Special>> = {
  wright: { kind: 'pace', name: 'Kitty Hawk wind', factor: 0.42, lasts: 8, charges: 1, reload: 20, blurb: 'Kitty Hawk wind: slows everything but you for 8 seconds' },
  eindecker: bombs('Hand grenades', 14),
  dr1: wingmen('Flying Circus', 2),
  albatros: rounds('Phosphorus rounds'),
  soptri: airRockets('Le Prieur rockets', 4, 2, 12, 120),
  d7: rounds('Incendiary rounds'),
  camel: airRockets('Le Prieur rockets', 4, 2, 12, 120),
  spad: airRockets('Le Prieur rockets', 6, 2, 12, 120),
  bristol: gunners('Rear gunner', 400),
  p26: bombs('Fragmentation bombs', 16),
  gladiator: wingmen('Faith, Hope and Charity', 2),
  i16: airRockets('RS-82 rockets', 6),
  stuka: gunners('Rear gunner', 380),
  he111: gunners('Gunners', 320),
  catalina: gunners('Blister gunners', 340),
  tbf: gunners('Turret gunner', 340),
  b17: gunners('Gunners all round', 300, true),
  hurricane: wingmen('Big Wing', 4),
  il2: groundRockets('RS-132 rockets', 8),
  spitfire: rounds('De Wilde rounds'),
  bf109: wingmen('Schwarm', 3),
  zero: shells('20 mm cannon', 4),
  p40: bombs('Parafrag bombs', 20),
  p51: wingmen('Mustang flight', 3),
  ho229: shells('30 mm cannon', 5),
  p38: groundRockets('Rocket racks', 6),
  corsair: groundRockets('Holy Moses rockets', 8),
  p47: groundRockets('Bazooka rockets', 6),
  mosquito: groundRockets('60-pounder rockets', 8),
  me262: airRockets('R4M rockets', 24, 2, 14, 200),
  f86: airRockets('Mighty Mouse rockets', 16, 2, 13, 200),
  mig15: shells('37 mm cannon', 3, 4, 5),
  f4: missiles('Sparrow', 2),
  mig21: missiles('Atoll', 1, 4, 6),
  mirage3: missiles('Matra R.530', 2, 3, 8),
  f14: missiles('Phoenix', 6, 1, 15),
  f15: missiles('Sidewinder', 2),
  f16: missiles('Sidewinder', 2, 3, 8),
  f18: missiles('AMRAAM', 3, 2, 10),
  su27: missiles('Archer', 2, 3, 8),
  f22: missiles('AMRAAM', 4, 2, 9),
  harrier: groundRockets('Hydra rockets', 14),
  f117: guided('Laser-guided bombs', 2),
  f35: guided('Small Diameter Bombs', 4),
  b2: guided('Satellite-guided bombs', 8),
  b52: { kind: 'carpet', name: 'Carpet bombing', salvo: 44, charges: 1, reload: 20, blurb: 'Carpet bombing: 44 extra bombs in one long run' },
  x1: { kind: 'pace', name: 'Rocket burn', factor: 2.3, lasts: 6, charges: 1, reload: 15, blurb: 'Rocket burn: 6 seconds of supersonic flight behind a shock wave that clears the way' },
  concorde: { kind: 'pace', name: 'Mach 2', factor: 1.9, lasts: 10, charges: 1, reload: 20, blurb: 'Mach 2: 10 seconds of supersonic flight behind a shock wave that clears the way' },
  sr71: { kind: 'boom', name: 'Sonic boom', charges: 1, reload: 14, blurb: 'Sonic boom: a shock wave that downs every aircraft in sight' },
};
