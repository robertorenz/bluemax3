import type { Airframe, PlaneModel } from '../types';
import { ALBATROS } from './albatros';
import { assemble, type Style } from './assemble';
import { makeCamel } from './camel';
import { makeCamelClassic, makeEindeckerClassic } from './classic';
import { DR1 } from './dr1';
import { makeEindecker } from './eindecker';
import { SPAD } from './spad';
import { SOPTRI } from './soptri';
import { BRISTOL } from './bristol';
import { D7 } from './d7';
import { P26 } from './p26';
import { GLADIATOR } from './gladiator';
import { I16 } from './i16';
import { SPITFIRE } from './spitfire';
import { BF109 } from './bf109';
import { P40 } from './p40';
import { P38 } from './p38';
import { P51 } from './p51';
import { TBF } from './tbf';
import { ME262 } from './me262';
import { HO229 } from './ho229';
import { F14 } from './f14';
import { F15 } from './f15';
import { F16 } from './f16';
import { F18 } from './f18';
import { F117 } from './f117';
import { SR71 } from './sr71';
import { AA1 } from './aa1';
import { B52 } from './b52';
import { B2 } from './b2';
import { ZERO } from './zero';
import { CORSAIR } from './corsair';
import { B17 } from './b17';
import { F86 } from './f86';
import { MIG15 } from './mig15';
import { A10 } from './a10';
import { STUKA } from './stuka';
import { HE111 } from './he111';
import { P47 } from './p47';
import { MOSQUITO } from './mosquito';
import { LANCASTER } from './lancaster';
import { CATALINA } from './catalina';
import { F4 } from './f4';
import { MIG21 } from './mig21';
import { HARRIER } from './harrier';
import { F22 } from './f22';
import { SU27 } from './su27';
import { AC130 } from './ac130';
import { CUB } from './cub';
import { C172 } from './c172';
import { CHEROKEE } from './cherokee';
import { BONANZA } from './bonanza';
import { BEAVER } from './beaver';
import { CARAVAN } from './caravan';
import { KINGAIR } from './kingair';
import { LEARJET } from './learjet';
import { WRIGHT } from './wright';
import { BLERIOT } from './bleriot';
import { SPIRIT } from './spirit';
import { HURRICANE } from './hurricane';
import { IL2 } from './il2';
import { DC3 } from './dc3';
import { X1 } from './x1';
import { MIRAGE3 } from './mirage3';
import { F35 } from './f35';
import { CONCORDE } from './concorde';
import { aced } from './ace';

/** Every scratch-built aircraft, in every style. */
export const SCRATCH: Record<Airframe, (style: Style) => PlaneModel> = {
  eindecker: (s) => (s === 'classic' ? makeEindeckerClassic() : makeEindecker(s)),
  camel: (s) => (s === 'classic' ? makeCamelClassic() : makeCamel(s)),
  dr1: (s) => assemble(DR1, s),
  albatros: (s) => assemble(ALBATROS, s),
  spad: (s) => assemble(SPAD, s),
  soptri: (s) => assemble(SOPTRI, s),
  bristol: (s) => assemble(BRISTOL, s),
  d7: (s) => assemble(D7, s),
  p26: (s) => assemble(P26, s),
  gladiator: (s) => assemble(GLADIATOR, s),
  i16: (s) => assemble(I16, s),
  spitfire: (s) => assemble(SPITFIRE, s),
  bf109: (s) => assemble(BF109, s),
  p40: (s) => assemble(P40, s),
  p38: (s) => assemble(P38, s),
  p51: (s) => assemble(P51, s),
  tbf: (s) => assemble(TBF, s),
  me262: (s) => assemble(ME262, s),
  ho229: (s) => assemble(HO229, s),
  f14: (s) => assemble(F14, s),
  f15: (s) => assemble(F15, s),
  f16: (s) => assemble(F16, s),
  f18: (s) => assemble(F18, s),
  f117: (s) => assemble(F117, s),
  sr71: (s) => assemble(SR71, s),
  aa1: (s) => assemble(AA1, s),
  b52: (s) => assemble(B52, s),
  b2: (s) => assemble(B2, s),
  zero: (s) => assemble(ZERO, s),
  corsair: (s) => assemble(CORSAIR, s),
  b17: (s) => assemble(B17, s),
  f86: (s) => assemble(F86, s),
  mig15: (s) => assemble(MIG15, s),
  a10: (s) => assemble(A10, s),
  stuka: (s) => assemble(STUKA, s),
  he111: (s) => assemble(HE111, s),
  p47: (s) => assemble(P47, s),
  mosquito: (s) => assemble(MOSQUITO, s),
  lancaster: (s) => assemble(LANCASTER, s),
  catalina: (s) => assemble(CATALINA, s),
  f4: (s) => assemble(F4, s),
  mig21: (s) => assemble(MIG21, s),
  harrier: (s) => assemble(HARRIER, s),
  f22: (s) => assemble(F22, s),
  su27: (s) => assemble(SU27, s),
  ac130: (s) => assemble(AC130, s),
  cub: (s) => assemble(CUB, s),
  c172: (s) => assemble(C172, s),
  cherokee: (s) => assemble(CHEROKEE, s),
  bonanza: (s) => assemble(BONANZA, s),
  beaver: (s) => assemble(BEAVER, s),
  caravan: (s) => assemble(CARAVAN, s),
  kingair: (s) => assemble(KINGAIR, s),
  learjet: (s) => assemble(LEARJET, s),
  wright: (s) => assemble(WRIGHT, s),
  bleriot: (s) => assemble(BLERIOT, s),
  spirit: (s) => assemble(SPIRIT, s),
  hurricane: (s) => assemble(HURRICANE, s),
  il2: (s) => assemble(IL2, s),
  dc3: (s) => assemble(DC3, s),
  x1: (s) => assemble(X1, s),
  mirage3: (s) => assemble(MIRAGE3, s),
  f35: (s) => assemble(F35, s),
  concorde: (s) => assemble(CONCORDE, s),
};

/** The same fighters in an enemy ace's red and black. */
export const ACES: Partial<Record<Airframe, (style: Style) => PlaneModel>> = {
  zero: (s) => assemble(aced(ZERO), s),
  corsair: (s) => assemble(aced(CORSAIR), s),
  f86: (s) => assemble(aced(F86), s),
  mig15: (s) => assemble(aced(MIG15), s),
  bf109: (s) => assemble(aced(BF109), s),
  mig21: (s) => assemble(aced(MIG21), s),
  f4: (s) => assemble(aced(F4), s),
  su27: (s) => assemble(aced(SU27), s),
  f15: (s) => assemble(aced(F15), s),
};
