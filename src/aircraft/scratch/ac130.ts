import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, seams, spinner, tapered } from './parts';

/**
 * Lockheed AC-130H Spectre (1972): 40.4 m span, 29.8 m long. A Hercules
 * freighter with its cannon and a 105 mm howitzer all pointing out of the
 * port side.
 */
const POST = 28.4, IN = 5.0, OUT = 10.2, LE = 9.4, Y = 1.75, RISE = 0.03;
const GREY = '#77828a', DEEP = '#69747c', INK = '#343b41';
const grey = 0x7b868e, deep = 0x6d7880, WINDOW = 0x161b20;
const body = sections([
  { z: 0, w: 0.2, top: -0.25, mid: -0.5, bot: -0.75, kt: 2, kb: 2 },
  { z: 0.6, w: 1.0, top: 0.35, mid: -0.45, bot: -1.35, kt: 2, kb: 2 },
  { z: 1.9, w: 1.7, top: 1.0, mid: -0.25, bot: -1.85, kt: 2, kb: 2.2 },
  { z: 3.6, w: 2.05, top: 2.05, mid: 0, bot: -2.05, kt: 2.1, kb: 2.5 },
  { z: 6, w: 2.12, top: 2.12, mid: 0, bot: -2.12, kt: 2.1, kb: 2.7 },
  { z: 17, w: 2.12, top: 2.12, mid: 0, bot: -2.1, kt: 2.1, kb: 2.7 },
  { z: 22, w: 1.65, top: 2.0, mid: 0.3, bot: -0.95, kt: 2.1, kb: 2.4 },
  { z: POST, w: 0.4, top: 1.6, mid: 1.0, bot: 0.45, kt: 2, kb: 2 },
]);
const W = tapered({ root: 5.0, tipChord: 2.6, tip: 20.2, last: 19.0, sweep: 0.03, round: 0.25 });
const wingY = (x: number): number => Y + x * RISE;

export const AC130: Airframe = {
  key: 'ac130', insignia: 'starGrey', scale: 0.355, offset: V(0, 1.1, -5.0), body, post: POST, metal: [0, 1.6], girth: 3.6, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.2, 0.68], ribs: ribsAt(0, 19, 1.2), taut: true, split: true,
    aileron: { x0: 13.6, x1: 18.6, chord: 0.95 }, top: { x: 15.4, f: 0.44, r: 1.0 }, under: { x: 15.4, f: 0.44, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 27.2, y: 1.45, rudderY: 2.1, post: 27.3, thick: 0.34, rake: 0.05,
    stab: [[0.1, 23.6, 1], [7.6, 25.0, 1], [8.0, 25.4], [8.0, 27.15, 1], [0.1, 27.15, 1]],
    elev: [[0.7, 27.25, 1], [8.0, 27.25, 1], [7.9, 28.0], [0.7, 28.9, 1]],
    fin: [[19.0, 1.9, 1], [21.6, 2.5], [23.2, 4.0], [25.3, 8.0], [26.0, 8.5], [27.55, 8.55, 1], [27.25, 1.2, 1], [22, 1.2, 1]],
    rudder: [[27.32, 1.7, 1], [27.62, 8.5, 1], [28.5, 8.3, 1], [29.3, 1.8, 1]],
  },
  side: { z: 18.4, y: 0.2, r: 0.8 },
  retract: { x: 1.95, y: -2.75, z: 12.1, r: 0.72, top: -1.7, door: deep, leg: 0.14, third: { y: -2.95, z: 3.4, r: 0.5, top: -1.7 }, more: [{ x: 1.95, y: -2.75, z: 13.8, r: 0.72, top: -1.7 }] },
  muzzles: [V(-3.6, -0.9, 7.6), V(-4.0, -0.9, 15.4), V(-4.6, -0.9, 17.2)],
  prop: { radius: 2.05, z: LE - 3.2, x: IN, y: wingY(IN) - 0.35, outer: { x: OUT, y: wingY(OUT) - 0.35, z: LE - 3.05 }, blades: 4, tip: 0xc9a227 },
  paint: {
    seed: 130, tape: [GREY, DEEP],
    top: (r) => { r.base({ c: GREY, r: 0.62 }); }, under: (r) => r.base({ c: DEEP, r: 0.62 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.62 });
      seams(r, [5.0, 7.4, 9.6, 14.6, 17, 19.8, 22.4, 25], [1.3, -1.2]);
      r.text('U.S. AIR FORCE', 8.6, 0.75, 0.75, INK);
    },
    metal: (r) => { r.base({ c: INK, r: 0.6 }); r.rect(1.35, -4, 2, 4, { c: GREY, r: 0.62 }); },
    vert: (r) => { r.base({ c: GREY, r: 0.62 }); r.rect(20, 7.6, 30, 8.0, { c: '#2b3036' }); r.text('SPECTRE', 25.6, 4.4, 0.55, INK); r.text('69-6572', 25.6, 3.7, 0.42, INK); },
    horiz: (r) => { r.base({ c: GREY, r: 0.62 }); seams(r, [3, 6], []); },
  },
  low: {
    hull: [[0, 0x343b41], [1.6, grey], [3.6, deep], [6, grey], [10, deep], [14, grey], [17, deep], [22, grey]], belly: deep,
    wing: [grey, 0x737e86], under: deep, tailplane: grey, fin: grey, rudder: [deep],
  },
  fit: (b) => {
    b.facets([
      ...pane(body, 2.35, 3.2, 0.06, 0.5), ...pane(body, 2.4, 3.25, 0.58, 0.95), ...pane(body, 3.4, 4.1, 0.9, 1.2), ...pane(body, 4.25, 4.8, 0.9, 1.2),
      ...pane(body, 2.0, 2.6, 1.15, 1.4), ...pane(body, 5.4, 5.8, 1.2, 1.36),
    ], WINDOW);
    for (const p of b.props) b.turned(spinner(0.42, 0.85, 0.25), deep, 0, p);
    // Port broadside: a 20 mm pair forward, the 40 mm Bofors and 105 mm howitzer aft, all pointing down and out.
    const gun = (z: number, len: number, r: number): void => {
      b.box(0.3, 1.1, 1.0, 'inside', -2.05, -0.55, z);
      b.strut(V(-1.9, -0.45, z), V(-1.9 - len, -0.45 - len * 0.28, z), r, 'gun');
      b.strut(V(-1.9 - len * 0.86, -0.45 - len * 0.24, z), V(-1.9 - len, -0.45 - len * 0.28, z), r * 1.5, 'steel');
    };
    gun(7.2, 1.7, 0.1); gun(8.1, 1.7, 0.1); gun(15.3, 2.2, 0.13); gun(17.2, 2.8, 0.2);
    b.blob(0.42, 0.42, 0.5, deep, -1.95, -1.0, 5.2); // sensor ball
    b.blob(0.7, 0.34, 1.6, deep, 0, 2.15, 14.5);
    for (const s of [-1, 1] as const) {
      b.fairing([ // undercarriage sponson
        { z: 9.4, w: 0.1, top: -1.2, mid: -1.6, bot: -1.9, kt: 2, kb: 2 }, { z: 10.8, w: 0.6, top: -0.85, mid: -1.6, bot: -2.2, kt: 2.4, kb: 2.6 },
        { z: 14.8, w: 0.6, top: -0.85, mid: -1.6, bot: -2.2, kt: 2.4, kb: 2.6 }, { z: 17, w: 0.1, top: -1.2, mid: -1.6, bot: -1.9, kt: 2, kb: 2 },
      ], deep, s * 1.95);
      b.on(s);
      for (const [x, dz] of [[IN, 0], [OUT, 0.15]]) {
        const y = wingY(x) - 0.35, z = LE - 2.95 + dz;
        const n = (d: number, w: number, top: number, bot: number) => ({ z: z + d, w, top: y + top, mid: y, bot: y - bot, kt: 2.2, kb: 2.4 });
        b.fairing([n(0, 0.44, 0.44, 0.5), n(0.6, 0.56, 0.52, 0.86), n(2.4, 0.6, 0.6, 0.82), n(5.0, 0.5, 0.4, 0.66), n(7.0, 0.3, 0.02, 0.5)], grey, s * x);
        b.box(0.6, 0.34, 0.03, 'inside', s * x, y - 0.62, z + 0.32);
        b.rod(0.24, 0.3, 'steel', 'z', s * x, y - 0.25, z + 7.05);
        b.flame(s * x, y - 0.25, z + 7.2, 1.3, 0.16);
      }
      const x = 7.6, y = wingY(x) - 0.95; // tank between the engines
      const t = (d: number, r: number) => ({ z: LE - 1.6 + d, w: r, top: y + r, mid: y, bot: y - r, kt: 2, kb: 2 });
      b.fairing([t(0, 0.05), t(1.2, 0.5), t(4.6, 0.52), t(7.4, 0.05)], deep, s * x);
      b.box(0.16, 0.9, 2.0, deep, s * x, y + 0.7, LE + 1.4);
      b.on(0);
    }
  },
};
