import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp, spinner } from './parts';
import type { Region } from './paint';

/**
 * Grumman American AA-1 (1969): 7.47 m span, 5.87 m long. Two-seat trainer
 * with a sliding canopy, square wingtips, a castering nosewheel, and the white
 * and orange scheme with checkered tips worn by LV-CYP.
 */
const POST = 4.95, COWL = 0.66;
const WHITE = '#f1efe8', ORANGE = '#e8651a', PAINT = 0xf1efe8, SHADE = 0xe2dfd6, FLAME = 0xe8651a;
const body = sections([
  { z: 0, w: 0.24, top: 0.23, mid: 0, bot: -0.25, kt: 2, kb: 2 },
  { z: 0.07, w: 0.36, top: 0.28, mid: 0, bot: -0.38, kt: 2.3, kb: 2.3 },
  { z: 0.25, w: 0.46, top: 0.32, mid: 0, bot: -0.5, kt: 2.6, kb: 2.6 },
  { z: COWL, w: 0.51, top: 0.37, mid: 0, bot: -0.56, kt: 3, kb: 3 },
  { z: 1.2, w: 0.53, top: 0.41, mid: 0, bot: -0.58, kt: 3.6, kb: 3.4 },
  { z: 2.32, w: 0.52, top: 0.42, mid: 0, bot: -0.55, kt: 3.6, kb: 3.4 },
  { z: 2.42, w: 0.515, top: 0.5, mid: 0, bot: -0.54, kt: 3, kb: 3.4 },
  { z: 2.54, w: 0.51, top: 0.84, mid: 0, bot: -0.53, kt: 2.7, kb: 3.4 },
  { z: 2.66, w: 0.5, top: 0.87, mid: 0, bot: -0.51, kt: 2.7, kb: 3.3 },
  { z: 3.5, w: 0.36, top: 0.67, mid: 0.04, bot: -0.32, kt: 2.6, kb: 3 },
  { z: 4.25, w: 0.2, top: 0.48, mid: 0.1, bot: -0.12, kt: 2.5, kb: 2.7 },
  { z: POST, w: 0.05, top: 0.32, mid: 0.17, bot: 0.03, kt: 2, kb: 2 },
]);
const W = cranked([[0.3, 1.08], [0.72, 1.32], [3.73, 1.36]], [[0.3, 2.86], [0.72, 2.6], [3.73, 2.6]], 0.42);

/** Edges of the orange stripe, measured from the waist: it runs level, then swallows the whole tail. */
const upper = (z: number) => 0.1 + (z - COWL) * 0.008;
const lower = (z: number) => (z < 3.5 ? -0.09 - (z - COWL) * 0.045 : -0.218 - (z - 3.5) * 0.35);

/** Checkerboard of `s`-metre squares over cells (i, j) that pass `keep`. */
const checks = (r: Region, u: number, v: number, du: number, dv: number, ni: number, nj: number, keep: (i: number, j: number) => boolean, ink: string) => {
  for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) if ((i + j) % 2 === 0 && keep(i, j)) r.rect(u + i * du, v + j * dv, u + (i + 1) * du, v + (j + 1) * dv, { c: ink });
};
const wingtip = (r: Region) => checks(r, 3.73, -1.26, -0.1, 0.105, 7, 12, (i, j) => i < 2 + j * 0.42, ORANGE);

export const AA1: Airframe = {
  key: 'aa1', insignia: 'star43', scale: 1.22, offset: V(0, 1.1, -3.0), body, post: POST, metal: [0, COWL], girth: 1.15, flex: true, civil: true,
  wings: [{
    ...W, y: -0.42, rise: 0.087, thick: 0.13, camber: 0.012, spars: [0.3, 0.72], taut: true,
    aileron: { x0: 2.3, x1: 3.5, chord: 0.26 }, sheet: 2048,
  }],
  cockpit: { z: 1.84, half: 0.42, width: 0.45, depth: 0.75, abreast: 0.22 },
  canopy: {
    frame: 0x232527, blown: true, clear: true, frames: [1.5, 2.5],
    keys: [
      { z: 0.95, w: 0.4, top: 0.42, mid: 0.33, bot: 0.3, kt: 3, kb: 2 }, { z: 1.5, w: 0.485, top: 0.83, mid: 0.32, bot: 0.29, kt: 2.7, kb: 2 },
      { z: 2.0, w: 0.49, top: 0.91, mid: 0.32, bot: 0.29, kt: 2.6, kb: 2 }, { z: 2.56, w: 0.49, top: 0.87, mid: 0.32, bot: 0.29, kt: 2.6, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 4.9, y: 0.17, rudderY: 0.1,
    stab: sharp([0.03, 4.36], [1.2, 4.52], [1.2, 4.888], [0.03, 4.888]),
    elev: sharp([0.05, 4.912], [1.2, 4.912], [1.2, 5.2], [0.12, 5.27]),
    fin: sharp([3.95, 0.45], [4.28, 0.52], [4.66, 1.26], [POST - 0.012, 1.26], [POST - 0.012, 0.08]),
    rudder: sharp([POST + 0.012, 0.02], [POST + 0.012, 1.26], [POST + 0.2, 1.26], [POST + 0.45, 0.06]),
  },
  muzzles: [V(-1.5, -0.29, 1.2), V(1.5, -0.29, 1.2)],
  prop: { radius: 0.9, z: -0.1, blades: 2 },
  paint: {
    seed: 1969, tape: [WHITE, WHITE],
    top: (r) => { r.base({ c: WHITE, r: 0.35 }); wingtip(r); },
    under: (r) => { r.base({ c: WHITE, r: 0.4 }); wingtip(r); },
    flank: (r) => {
      r.base({ c: WHITE, r: 0.35 });
      panels(r, [1.22, 2.62], []);
      r.fill((c) => {
        for (let i = 0; i <= 30; i++) { const z = COWL + 0.03 + (i / 30) * 4.6; c.lineTo(z, upper(z)); }
        for (let i = 30; i >= 0; i--) { const z = COWL + 0.03 + (i / 30) * 4.6; c.lineTo(z, lower(z)); }
      }, { c: ORANGE, r: 0.35 });
      r.fill((c) => { c.moveTo(0.73, 0.045); c.lineTo(2.92, 0.05); c.lineTo(2.84, -0.07); c.lineTo(1.0, -0.045); c.lineTo(0.73, -0.02); }, { c: WHITE, r: 0.35 });
      r.line((c) => { c.moveTo(0.69, 0.012); c.lineTo(1.25, 0.012); }, 0.022, { c: ORANGE });
      r.text('LV-CYP', 3.58, -0.055, 0.17, WHITE);
      // Rear cabin window
      const pane = (c: CanvasRenderingContext2D) => c.roundRect(2.76, 0.32, 0.56, 0.24, [0.05, 0.1, 0.09, 0.05]);
      r.line(pane, 0.03, { c: '#c9c6bd' });
      r.fill(pane, { c: '#2a3940', r: 0.08 });
    },
    metal: (r) => {
      r.base({ c: WHITE, r: 0.35 });
      panels(r, [COWL - 0.01], []);
      r.rect(0.03, -0.045, 0.14, 0.045, { c: ORANGE });
      for (let i = 0; i < 5; i++) r.rect(0.2 + i * 0.09, -0.075, 0.24 + i * 0.09, 0.075, { c: ORANGE });
    },
    vert: (r) => {
      r.base({ c: WHITE, r: 0.35 });
      for (const y of [0.99, 0.89]) r.rect(3, y, 6, y + 0.045, { c: ORANGE });
      for (let i = 0; i < 5; i++) r.rect(POST + 0.02, 0.79 - i * 0.09, 6, 0.835 - i * 0.09, { c: ORANGE });
      r.rect(3, -1, 6, 0.34, { c: ORANGE });
      r.fill((c) => { c.moveTo(4.6, 0.8); c.lineTo(4.88, 0.8); c.lineTo(4.79, 0.765); c.lineTo(4.77, 0.7); c.lineTo(4.72, 0.765); }, { c: '#1c1d1f' }); // Grumman's black swoosh
    },
    horiz: (r) => { r.base({ c: ORANGE, r: 0.35 }); checks(r, 1.22, -5.3, -0.075, 0.075, 5, 14, (i, j) => i < 5 - j * 0.3, WHITE); },
  },
  low: {
    hull: [[0, PAINT], [0.07, PAINT], [0.25, PAINT], [COWL, SHADE], [1.2, PAINT], [2.32, SHADE], [2.42, SHADE], [2.54, PAINT], [2.66, PAINT], [3.5, SHADE], [4.25, PAINT]],
    art: [
      ...[0.28, 0.38, 0.48, 0.58].map((z) => ({ z: [0.25, COWL] as [number, number], pts: [[z, -0.075], [z + 0.045, -0.075], [z + 0.045, 0.075], [z, 0.075]] as [number, number][], color: FLAME })),
      ...[[COWL, 1.2], [1.2, 2.32], [2.32, 2.42], [2.42, 2.54], [2.54, 2.66], [2.66, 3.5], [3.5, 4.25], [4.25, POST]].map(([p, q]) => {
        const y = (z: number, v: number) => Math.max(body(z).bot + 0.02, body(z).mid + v);
        return { z: [p, q] as [number, number], pts: [[p, y(p, lower(p))], [q, y(q, lower(q))], [q, y(q, upper(q))], [p, y(p, upper(p))]] as [number, number][], color: FLAME };
      }),
      { z: [1.2, 2.32], pts: [[1.2, -0.05], [2.32, -0.06], [2.32, 0.05], [1.2, 0.05]], color: PAINT },
      { z: [2.66, 3.5], pts: [[2.78, 0.33], [3.3, 0.33], [3.22, 0.53], [2.78, 0.56]], color: 0x2a3940 },
    ],
    wing: [PAINT, SHADE, PAINT, SHADE, PAINT, FLAME, FLAME, FLAME, FLAME, FLAME], under: SHADE, tailplane: FLAME, fin: PAINT, rudder: [FLAME],
  },
  fit: (b) => {
    b.turned(spinner(0.235, 0.42, 0.1), PAINT, 0, b.props[0]);
    for (const s of [-1, 1] as const) {
      b.blob(0.075, 0.06, 0.05, 'inside', s * 0.3, 0.06, 0.06); // cooling inlets
      // Glass-fibre main legs
      b.strut(V(s * 0.3, -0.5, 2.25), V(s * 1.18, -0.9, 2.3), 0.032, PAINT, 3);
      b.wheel(s * 1.25, -0.9, 2.3, 0.2, PAINT);
      b.strut(V(0, -0.86, 0.44), V(s * 0.085, -0.93, 0.76), 0.018, 'alu', 1.5); // nose fork
      b.on(s);
      const p = b.at(0, s, 3.62, 0.03, true);
      b.blob(0.07, 0.035, 0.06, 'glass', p.x, p.y - 0.03, p.z + 0.02); // tip light
      b.on(0);
    }
    b.strut(V(0, -0.45, 0.78), V(0, -0.87, 0.42), 0.03, PAINT);
    b.wheel(0, -0.94, 0.76, 0.165, PAINT);
    b.box(0.26, 0.1, 0.03, 'inside', 0, -0.4, 0.09);
    b.strut(V(0.18, -0.5, 0.72), V(0.18, -0.68, 0.86), 0.025, 'steel');
    b.strut(V(0, 0.72, 3.2), V(0, 1.08, 3.5), 0.008, 'steel'); // aerials
    b.strut(V(0, 0.48, 4.15), V(0, 0.66, 4.3), 0.006, 'steel');
    b.rod(0.025, 0.05, 'alu', 'y', 0, 1.27, 4.8);
    b.blob(0.035, 0.06, 0.035, 0xb0202a, 0, 1.33, 4.8); // beacon
  },
};
