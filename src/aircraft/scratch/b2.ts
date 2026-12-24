import { type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, pane, seams, skinPoint } from './parts';

/**
 * Northrop B-2A Spirit (1997): 52.4 m span, 20.9 m long. A tailless wing drawn
 * with only two edge directions: a straight 35-degree leading edge, and a
 * saw-toothed trailing edge parallel to one side of it or the other. Engines are
 * buried either side of the cabin, breathing and exhausting over the top.
 */
const TIP = 26.2, SWEEP = 0.7, POST = 16.9, ENG = 4.5, MOUTH = 6.6, REAR = 13.4;
const TOP = '#5d6771', EDGE = '#48515a', UNDER = '#49525b';
const top = 0x5d6771, alt = 0x545e68, edge = 0x48515a, under = 0x49525b, WINDOW = 0x14181c, SCORCH = 0x57504a;
const body = sections([
  { z: 0.9, w: 0.2, top: 0.2, mid: 0, bot: -0.18, kt: 2, kb: 2 },
  { z: 2.2, w: 1.3, top: 0.95, mid: 0, bot: -0.7, kt: 2, kb: 2 },
  { z: 3.4, w: 1.85, top: 1.5, mid: 0, bot: -0.95, kt: 2.1, kb: 2 },
  { z: 5.2, w: 2.3, top: 2.0, mid: 0, bot: -1.2, kt: 2.1, kb: 2 },
  { z: 8, w: 2.4, top: 2.05, mid: 0, bot: -1.3, kt: 2.1, kb: 2 },
  { z: 12, w: 1.9, top: 1.45, mid: 0, bot: -1.0, kt: 2, kb: 2 },
  { z: 15.2, w: 0.9, top: 0.6, mid: 0, bot: -0.4, kt: 2, kb: 2 },
  { z: POST, w: 0.05, top: 0.08, mid: 0, bot: -0.06, kt: 2, kb: 2 },
]);
const pod = sections([
  { z: MOUTH, w: 1.75, top: 1.4, mid: 0, bot: -0.4, kt: 2.8, kb: 2 },
  { z: 9.5, w: 1.75, top: 1.5, mid: 0, bot: -0.4, kt: 2.6, kb: 2 },
  { z: REAR, w: 1.45, top: 0.85, mid: 0, bot: -0.2, kt: 2.8, kb: 2 },
]);
const W = cranked([[0, 0], [TIP, TIP * SWEEP]], [[0, 17.4], [2.9, 15.37], [5.6, 17.26], [11.5, 13.13], [22.56, 20.87], [TIP, TIP * SWEEP]], 1.4);

export const B2: Airframe = {
  key: 'b2', insignia: 'starGrey', scale: 0.29, offset: V(0, 0.62, -3), body, post: POST, metal: [0.9, 1.9], girth: 2.8, flex: true, modern: true, sealed: true,
  wings: [{
    ...W, y: 0, thick: 0.088, camber: 0, spars: [0.12, 0.8], taut: true, split: true,
    aileron: { x0: 13.4, x1: 21.6, chord: 1.25 }, top: { x: 17.5, f: 0.42, r: 1.0 }, sheet: 2048,
  }],
  pod: { at: pod, z0: MOUTH, z1: REAR, x: ENG, girth: 2.6 },
  cockpit: { z: 4, half: 0.5, width: 0.4 },
  retract: { x: 6, y: -3.0, z: 10.6, r: 0.55, top: -0.4, door: under, leg: 0.12, third: { y: -3.05, z: 4.4, r: 0.42, top: -0.8 } },
  muzzles: [V(-2.4, -0.4, 1.6), V(2.4, -0.4, 1.6)],
  paint: {
    seed: 1997, tape: [TOP, UNDER],
    top: (r, w) => {
      r.base({ c: TOP, r: 0.72 });
      const along = (f: (x: number) => number, xs: number[]) => (c: CanvasRenderingContext2D): void => { for (const x of xs) c.lineTo(x, -f(x)); };
      // Radar-absorbent edging, front and back.
      r.line(along((x) => w.lead(x) + 0.35, [0, TIP]), 0.75, { c: EDGE });
      r.line(along((x) => w.trail(x) - 0.25, [0, 2.9, 5.6, 11.5, 22.56, TIP]), 0.55, { c: EDGE });
      for (const x of [8.2, 11.5]) r.line((c) => { c.moveTo(x, -w.lead(x)); c.lineTo(x, -w.trail(x)); }, 0.05, { c: EDGE });
    },
    under: (r) => r.base({ c: UNDER, r: 0.72 }),
    flank: (r) => { r.base({ c: TOP, r: 0.72 }); seams(r, [6.4, 9.2, 12.4], [1.5]); },
    metal: (r) => r.base({ c: EDGE, r: 0.72 }),
    pod: (r) => { r.base({ c: TOP, r: 0.72 }); r.rect(12.3, -3, 14, 3, { c: '#57504a' }); seams(r, [7.6, 10], []); },
    vert: (r) => r.base({ c: TOP }), horiz: (r) => r.base({ c: TOP }),
  },
  low: {
    hull: [[0.9, edge], [2.2, alt], [3.4, top], [5.2, alt], [8, top], [12, alt], [15.2, edge]], belly: under,
    pod: [[MOUTH, top], [9.5, alt], [12.2, SCORCH]],
    wing: [top, alt], under, tailplane: top, fin: top, rudder: [top],
  },
  fit: (b) => {
    // Four big panes round the brow of the cabin.
    b.facets([...pane(body, 3.05, 4.55, 0.06, 0.62), ...pane(body, 3.35, 4.95, 0.7, 1.12)], WINDOW);
    const arch = (z: number): ReturnType<typeof V>[] => Array.from({ length: 11 }, (_, i) => skinPoint(pod, z, ((i - 5) / 5) * 1.45, -0.03).add(V(ENG, 0, 0)));
    b.facets([arch(MOUTH).map((p) => p.setZ(MOUTH + 0.04))], 'inside'); // intake, facing forward
    b.facets([arch(REAR).map((p) => p.setZ(REAR - 0.03)).reverse()], 'inside'); // exhaust slot, facing aft
    // Saw-toothed upper lip of the intake.
    b.facets([[V(ENG - 1.3, 1.27, MOUTH), V(ENG, 1.27, MOUTH), V(ENG - 0.65, 1.2, MOUTH - 0.85)], [V(ENG, 1.27, MOUTH), V(ENG + 1.3, 1.27, MOUTH), V(ENG + 0.65, 1.2, MOUTH - 0.85)]], edge);
    // Heat-stained decks the exhaust washes over.
    b.facets([[V(ENG - 1.35, 0.44, REAR - 0.05), V(ENG + 1.35, 0.44, REAR - 0.05), V(ENG + 1.0, 0.14, 16.0), V(ENG - 1.0, 0.14, 16.0)]], SCORCH);
    for (const s of [-1, 1]) for (const dx of [-0.75, 0, 0.75]) b.glow(s * ENG + dx, 0.6, REAR + 0.01, 0.17);
  },
};
