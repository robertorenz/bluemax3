import type { Builder, Role } from './assemble';
import { V, tipCurve } from './kit';

/** Shapes and fittings several types share. */

interface Taper { root: number; tipChord: number; tip: number; last: number; sweep: number; round?: number }
/** Straight-tapered planform with rounded tips; `sweep` is how far the leading edge runs aft per metre of span. */
export function tapered({ root, tipChord, tip, last, sweep, round = 0.4 }: Taper): { chord: number; tip: number; lead: (x: number) => number; trail: (x: number) => number } {
  const c = (x: number) => root + ((tipChord - root) * x) / tip;
  return {
    chord: root, tip,
    lead: (x) => sweep * x + c(x) * round * tipCurve(x, last, tip),
    trail: (x) => sweep * x + c(x) - c(x) * round * tipCurve(x, last, tip),
  };
}

/** Constant-chord wing with rounded tips. */
export const straight = (chord: number, last: number, tip: number, front = 0.45, back = 0.3) => ({
  chord, tip,
  lead: (x: number) => chord * front * tipCurve(x, last, tip),
  trail: (x: number) => chord - chord * back * tipCurve(x, last, tip),
});

/** Rounded spinner, tip first, for `turned`. */
export const spinner = (r: number, len: number, back = 0): [number, number][] =>
  [0.01, 0.35, 0.6, 0.8, 0.93, 1, 1].map((k, i) => [r * k, back - len + len * [0, 0.05, 0.18, 0.38, 0.62, 0.92, 1][i]]);

/** Ejector exhausts down both sides of an inline engine, the last one showing flame. */
export function exhausts(b: Builder, z0: number, n: number, gap: number, x: (z: number) => number, y: number, role: Role = 0x4a3c32): void {
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const z = z0 + i * gap;
      b.strut(V(s * (x(z) - 0.03), y, z), V(s * (x(z) + 0.075), y - 0.02, z + 0.13), 0.033, role, 1.4);
    }
    const z = z0 + n * gap;
    b.flame(s * (x(z) + 0.1), y - 0.02, z, 0.36, 0.045);
  }
}
