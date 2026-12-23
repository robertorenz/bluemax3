import type { PlaneForm, PlaneModel } from '../types';
import { ALBATROS } from './albatros';
import { assemble, type Style } from './assemble';
import { makeCamel } from './camel';
import { makeCamelClassic, makeEindeckerClassic } from './classic';
import { DR1 } from './dr1';
import { makeEindecker } from './eindecker';
import { SPAD } from './spad';

/** Every scratch-built aircraft, in every style. */
export const SCRATCH: Record<NonNullable<PlaneForm['airframe']>, (style: Style) => PlaneModel> = {
  eindecker: (s) => (s === 'classic' ? makeEindeckerClassic() : makeEindecker(s)),
  camel: (s) => (s === 'classic' ? makeCamelClassic() : makeCamel(s)),
  dr1: (s) => assemble(DR1, s),
  albatros: (s) => assemble(ALBATROS, s),
  spad: (s) => assemble(SPAD, s),
};
