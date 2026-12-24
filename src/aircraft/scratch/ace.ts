import { panels, type Airframe, type Builder } from './assemble';
import type { Region } from './paint';

const RED = 0xa52b22, DEEP = 0x92251d, BLACK = 0x27272b;
const WAS_PAINT = 0x303030; // fittings lighter than this were in the aircraft's own colours

/** Fittings laid on by `fit` follow the new colours; dark ones such as cowls and exhausts keep theirs. */
const recolour = (b: Builder): Builder => new Proxy(b, {
  get(target, key: keyof Builder) {
    const v = target[key];
    if (typeof v !== 'function') return v;
    return (...args: unknown[]) => (v as (...a: unknown[]) => unknown)(...args.map((a) => (typeof a === 'number' && a > WAS_PAINT && a !== 0x4a3c32 && a !== 0x5d5a57 ? RED : a)));
  },
});

/** An enemy ace's own aircraft: red all over, with black wings. */
export function aced(d: Airframe): Airframe {
  const red = (r: Region): void => { r.base({ c: '#a52b22', r: 0.45, m: 0 }); };
  const black = (r: Region): void => { r.base({ c: '#27272b', r: 0.5, m: 0 }); };
  const seams = d.low.hull.slice(1).map(([z]) => z);
  return {
    ...d, key: `${d.key}-ace`,
    canopy: d.canopy && { ...d.canopy, frame: RED },
    paint: {
      ...d.paint, tape: ['#27272b', '#27272b'], top: black, under: black, vert: red, horiz: black, metal: red,
      flank: (r) => { red(r); panels(r, seams, [-0.2]); },
      pod: d.paint.pod && red,
    },
    low: {
      ...d.low, hull: d.low.hull.map(([z], i): [number, number] => [z, i % 2 ? DEEP : RED]), belly: undefined, art: undefined,
      pod: d.low.pod?.map(([z], i): [number, number] => [z, i % 2 ? DEEP : RED]),
      wing: [BLACK], under: BLACK, tailplane: BLACK, fin: RED, rudder: [DEEP],
    },
    fit: (b) => d.fit(recolour(b)),
  };
}
