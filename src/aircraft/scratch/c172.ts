import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp, spat, spinner, stripeArt, stripes, type Stripe } from './parts';

/**
 * Cessna 172 Skyhawk (1956): 11 m span, 8.3 m long. The most-built aircraft of
 * all: a strutted wing over four seats, a swept fin, wrap-round rear window,
 * and three wheels in spats.
 */
const POST = 7.72, COWL = 0.95;
const WHITE = '#f0f1ee', paint = 0xf0f1ee, shade = 0xdfe3e3, navy = 0x1f4e79, sky = 0x5b9bc8;
const body = sections([
  { z: 0, w: 0.22, top: 0.2, mid: 0, bot: -0.24, kt: 2, kb: 2 },
  { z: 0.1, w: 0.37, top: 0.3, mid: 0, bot: -0.42, kt: 2.3, kb: 2.3 },
  { z: COWL, w: 0.5, top: 0.37, mid: 0, bot: -0.57, kt: 2.8, kb: 2.8 },
  { z: 1.5, w: 0.54, top: 0.4, mid: 0, bot: -0.6, kt: 3.4, kb: 3.2 },
  { z: 3.95, w: 0.53, top: 0.4, mid: 0, bot: -0.57, kt: 3.4, kb: 3.2 },
  { z: 4.75, w: 0.43, top: 0.52, mid: 0.02, bot: -0.43, kt: 2.8, kb: 3 },
  { z: 6.2, w: 0.24, top: 0.45, mid: 0.09, bot: -0.17, kt: 2.5, kb: 2.7 },
  { z: POST, w: 0.05, top: 0.36, mid: 0.2, bot: 0.05, kt: 2, kb: 2 },
]);
const W = cranked([[0, 2.05], [2.6, 2.05], [5.5, 2.2]], [[0, 3.7], [2.6, 3.7], [5.5, 3.32]], 0.42);
const rise = (z: number) => Math.max(0, z - 4) * 0.02;
const LINES: Stripe[] = [
  { z0: COWL, z1: 7.4, hi: (z) => 0.02 + rise(z), lo: (z) => -0.16 + rise(z) * 2.4, color: navy },
  { z0: COWL, z1: 7.1, hi: (z) => -0.2 + rise(z) * 2.6, lo: (z) => -0.26 + rise(z) * 3, color: sky },
];
const HULL: [number, number][] = [[0, paint], [0.1, paint], [COWL, shade], [1.5, paint], [3.95, shade], [4.75, paint], [6.2, shade]];
const hood = [
  { z: 1.42, w: 0.49, top: 0.42, mid: 0.36, bot: 0.3, kt: 3, kb: 2 }, { z: 2.1, w: 0.535, top: 0.98, mid: 0.36, bot: 0.3, kt: 3.6, kb: 2 },
  { z: 3.65, w: 0.525, top: 0.99, mid: 0.36, bot: 0.3, kt: 3.6, kb: 2 }, { z: 4.8, w: 0.4, top: 0.53, mid: 0.4, bot: 0.34, kt: 2.8, kb: 2 },
];

export const C172: Airframe = {
  key: 'c172', insignia: 'star43', scale: 0.92, offset: V(0, 1.0, -3.2), body, post: POST, metal: [0, COWL], girth: 1.2, flex: true, civil: true,
  wings: [{
    ...W, y: 1.0, rise: 0.03, thick: 0.12, camber: 0.02, spars: [0.3, 0.7], taut: true, split: true,
    aileron: { x0: 2.7, x1: 5.2, chord: 0.3 }, sheet: 2048,
  }],
  cockpit: { z: 2.42, half: 0.42, width: 0.47, depth: 0.7, abreast: 0.24 }, crew: [{ z: 3.4, half: 0.36, width: 0.46, depth: 0.7, abreast: 0.24 }],
  canopy: { frame: paint, clear: true, frames: [2.1, 2.9, 3.68], keys: hood },
  tail: {
    hingeZ: 7.44, y: 0.32, rudderY: 0.3, post: 7.64, rake: 0.2,
    stab: sharp([0.04, 6.72], [1.7, 6.98], [1.7, 7.42], [0.04, 7.42]),
    elev: sharp([0.12, 7.46], [1.7, 7.46], [1.66, 7.76], [0.12, 7.95]),
    fin: sharp([5.7, 0.44], [6.75, 0.62], [7.52, 1.86], [7.93, 1.86], [7.6, 0.2]),
    rudder: sharp([7.64, 0.14], [7.97, 1.86], [8.3, 1.86], [8.06, 0.24]),
  },
  muzzles: [V(-1.7, 0.98, 1.9), V(1.7, 0.98, 1.9)],
  prop: { radius: 0.95, z: -0.1, blades: 2, tip: 0xe9e6dc },
  paint: {
    seed: 172, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(4.95, -3, 5.6, 1, { c: '#1f4e79', r: 0.35 }); r.rect(4.8, -3, 4.88, 1, { c: '#5b9bc8', r: 0.35 }); },
    under: (r, _, side) => { r.base({ c: WHITE, r: 0.4 }); if (side < 0) r.text('N172BM', 3.4, -0.8, 0.6, '#1f4e79'); },
    flank: (r) => { r.base({ c: WHITE, r: 0.35 }); panels(r, [1.48, 5.2], []); stripes(r, LINES); r.text('N172BM', 5.45, 0.19, 0.2, '#1f4e79'); },
    metal: (r) => { r.base({ c: WHITE, r: 0.35 }); panels(r, [COWL - 0.02], []); r.rect(0.25, -0.16, 2, 0.02, { c: '#1f4e79', r: 0.35 }); r.rect(0.35, -0.26, 2, -0.2, { c: '#5b9bc8', r: 0.35 }); },
    vert: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(5, 1.3, 9, 1.56, { c: '#1f4e79', r: 0.35 }); r.rect(5, 1.2, 9, 1.26, { c: '#5b9bc8', r: 0.35 }); },
    horiz: (r) => { r.base({ c: WHITE, r: 0.35 }); r.rect(1.45, -9, 2, 0, { c: '#1f4e79', r: 0.35 }); },
  },
  low: {
    hull: HULL, art: stripeArt(body, [...HULL.map((h) => h[0]), POST], [{ ...LINES[0], z0: 0.25 }, { ...LINES[1], z0: 0.35 }]),
    wing: [paint, shade, paint, shade, paint, shade, paint, navy], under: shade, tailplane: paint, fin: navy, rudder: [paint],
  },
  fit: (b) => {
    b.turned(spinner(0.21, 0.36, 0.1), paint, 0, b.props[0]);
    b.box(0.3, 0.1, 0.03, 'inside', 0, -0.32, 0.07);
    b.strut(V(0, -0.5, 0.7), V(0, -1.15, 0.78), 0.035, 'alu');
    b.wheel(0, -1.2, 0.8, 0.18, paint);
    spat(b, 0, -1.2, 0.8, 0.2, paint);
    b.strut(V(0.18, -0.55, 0.9), V(0.18, -0.72, 1.02), 0.028, 'steel');
    b.blob(0.05, 0.06, 0.06, 0xb0202a, 0, 1.91, 7.8); // beacon
    b.strut(V(0, 1.1, 3.1), V(0, 1.42, 3.35), 0.008, 'steel');
    for (const s of [-1, 1] as const) {
      b.blob(0.09, 0.06, 0.05, 'inside', s * 0.24, 0.05, 0.07);
      b.strut(V(s * 0.4, -0.52, 3.2), V(s * 1.22, -1.14, 3.3), 0.035, paint, 3.2); // spring-steel legs
      b.wheel(s * 1.28, -1.2, 3.3, 0.2, paint);
      spat(b, s * 1.28, -1.2, 3.3, 0.22, paint);
      b.on(s);
      b.strut(V(s * 0.5, -0.4, 2.6), b.at(0, s, 2.7, 0.35, false), 0.038, paint, 2);
      const p = b.at(0, s, 5.46, 0.2, true);
      b.blob(0.05, 0.05, 0.09, s < 0 ? 0xb0202a : 0x2f8f56, p.x, p.y - 0.06, p.z);
      b.on(0);
    }
  },
};
