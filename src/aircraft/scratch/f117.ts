import { panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, sharp } from './parts';

/**
 * Lockheed F-117A Nighthawk (1983): 13.2 m span, 20.1 m long. Every surface is
 * a flat facet: a pyramid of a fuselage on a 67-degree arrowhead, grilled
 * intakes, slot exhausts along the trailing edge, and a butterfly tail.
 */
const SWEEP = 2.41, POST = 16.6;
const lit = 0x555c63, mid = 0x495056, dim = 0x3e444a, under = 0x2f3438, PANE = 0x8a7038;
/** Only a guide for the paint sheets: the hull itself is built in `fit`. */
const body = sections([
  { z: 0, w: 0.05, top: 0.05, mid: 0, bot: -0.05, kt: 2, kb: 2 }, { z: 5, w: 1, top: 1, mid: 0, bot: -0.4, kt: 2, kb: 2 }, { z: POST, w: 0.2, top: 0.2, mid: 0, bot: -0.1, kt: 2, kb: 2 },
]);
const W = cranked([[2.45, 2.45 * SWEEP], [6.6, 6.6 * SWEEP]], [[2.45, 13.5], [6.6, 17.35]], 0.5);

// Corners of the starboard half: the ridge, the shoulder, and the sharp chine.
const nose = V(0, 0, 0);
const cowl0 = V(0, 0.7, 2.75), cowl1 = V(0.3, 0.68, 2.8), sill = V(0.86, 0.74, 4.1), post = V(1.12, 0.84, 5.6);
const apex0 = V(0, 1.78, 5.2), apex1 = V(0.16, 1.76, 5.25);
const ridge0 = V(0, 1.55, 9.2), ridge1 = V(0.34, 1.52, 9.2), rear0 = V(0, 0.86, 13.4), rear1 = V(0.3, 0.84, 13.4);
const chine1 = V(1.25, 0, 1.25 * SWEEP), chine2 = V(2.5, 0, 2.5 * SWEEP);
const lipTop = V(1.42, 1.02, 6.7), lipLow = V(2.3, 0.3, 6.55), shoulder1 = V(1.5, 1.06, 7.2), shoulder2 = V(1.75, 0.74, 11.4);
const root1 = V(2.75, 0.16, 8.4), root2 = V(2.75, 0.1, 13.75), tail0 = V(0, 0.2, 16.6), tail1 = V(0.3, 0.18, 16.35);
const keel1 = V(0.8, -0.5, 4.4), keel2 = V(1.4, -0.56, 9), keel3 = V(1.1, -0.36, 13.2);
const c1 = V(0, -0.5, 4.4), c2 = V(0, -0.56, 9), c3 = V(0, -0.36, 13.2);

export const F117: Airframe = {
  key: 'f117', insignia: 'starGrey', scale: 0.66, offset: V(0, 1.1, -7), body, post: POST, metal: [0, 1], girth: 1, flex: true, faceted: true,
  wings: [{
    ...W, chord: 5, y: 0, rise: 0.012, thick: 0.05, camber: 0, spars: [0.3, 0.7], taut: true,
    aileron: { x0: 3.3, x1: 6.1, chord: 0.85 }, sheet: 1024,
  }],
  cockpit: { z: 5, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 16, y: 0, rudderY: 0.42, post: 17.2, twin: 0.14, cant: 0.72, rake: 0.72,
    fin: sharp([14.8, 0.1], [15.1, 0.4], [17.5, 0.4], [17.2, 0.1]),
    rudder: sharp([15.12, 0.415], [18.1, 3.15], [19.6, 3.0], [17.52, 0.415]),
  },
  retract: { x: 1.5, y: -1.95, z: 9.8, r: 0.4, top: -0.4, door: 0x3e444a, third: { y: -2.0, z: 3.6, r: 0.3, top: -0.35 } },
  muzzles: [V(-0.5, -0.55, 4.2), V(0.5, -0.55, 4.2)],
  paint: {
    seed: 117, tape: ['#495056', '#2f3438'],
    top: (r) => r.base({ c: '#495056', r: 0.88 }), under: (r) => r.base({ c: '#2f3438', r: 0.88 }),
    flank: (r) => r.base({ c: '#495056' }), metal: (r) => r.base({ c: '#495056' }),
    vert: (r) => { r.base({ c: '#495056', r: 0.88 }); panels(r, [], [1.6]); }, horiz: (r) => r.base({ c: '#495056' }),
  },
  low: { hull: [[0, mid]], wing: [0x4d545a, 0x454b51], under, tailplane: mid, fin: dim, rudder: [0x4d545a] },
  fit: (b) => {
    b.facets([[nose, cowl0, cowl1], [cowl1, chine1, sill], [apex0, apex1, ridge1, ridge0], [shoulder1, shoulder2, root1]], lit);
    b.facets([[nose, cowl1, chine1], [post, lipTop, apex1], [ridge1, shoulder2, rear1], [ridge0, ridge1, rear1, rear0], [shoulder2, root2, root1]], mid);
    b.facets([[chine1, chine2, sill], [apex1, lipTop, shoulder1], [apex1, shoulder1, ridge1], [rear1, shoulder2, root2], [chine2, lipLow, post], [chine2, root1, lipLow]], dim);
    b.facets([[sill, chine2, post], [ridge1, shoulder1, shoulder2], [rear0, rear1, tail1, tail0], [lipLow, root1, shoulder1, lipTop]], mid);
    b.facets([[rear1, root2, tail1]], lit);
    // Tail boom under the butterfly fins.
    const crest = V(0, 0.62, 15.2), flank = V(0.3, 0.3, 15.2), foot = V(0.3, 0.1, 16.6), tip = V(0, 0.4, 18.0);
    b.facets([[rear0, rear1, flank, crest], [crest, flank, tip]], mid);
    b.facets([[flank, foot, tip]], dim);
    b.facets([[foot, V(0, 0.02, 16.6), tip]], under);
    b.facets([[nose, chine1, keel1], [nose, keel1, c1], [chine1, chine2, keel1], [chine2, keel2, keel1], [chine2, root1, keel2], [root1, root2, keel2], [root2, keel3, keel2], [root2, tail1, keel3], [tail1, tail0, c3, keel3], [c1, keel1, keel2, c2], [c2, keel2, keel3, c3]], under);
    b.facets([[post, lipLow, lipTop]], 'inside'); // intake, behind its grille
    // Gold-tinted panes, inset from the frames between them.
    const pane = (...p: THREE3[]) => {
      const m = p.reduce((q, v) => q.add(v), V(0, 0, 0)).multiplyScalar(1 / p.length);
      const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
      if (n.y < 0) n.negate();
      return p.map((v) => v.clone().lerp(m, 0.14).addScaledVector(n, 0.012));
    };
    b.facets([[cowl0, cowl1, apex1, apex0], [cowl1, sill, apex1], [sill, post, apex1]], dim);
    b.facets([pane(cowl1, sill, apex1), pane(sill, post, apex1)], PANE);
    const f0 = cowl0.clone().lerp(apex0, 0.08), f1 = cowl1.clone().lerp(apex1, 0.08), f2 = apex1.clone().lerp(cowl1, 0.1), f3 = apex0.clone().lerp(cowl0, 0.1);
    for (const p of [f0, f1, f2, f3]) { p.y += 0.012; p.x *= 0.82; }
    b.facets([[f0, f1, f2, f3]], PANE);
    b.rod(0.02, 1.0, 'steel', 'z', 0, 0.0, -0.4);
    b.blob(0.13, 0.1, 0.16, 'glass', 0, 0.62, 2.45); // infrared turret
    for (const s of [-1, 1] as const) {
      const on = (p: THREE3, dy = 0, dz = 0) => V(s * p.x, p.y + dy, p.z + dz);
      for (let i = 1; i < 6; i++) { // intake grille
        const f = i / 6;
        b.strut(on(post.clone().lerp(lipTop, f), 0.01, -0.02), on(post.clone().lerp(lipLow, f), 0.01, -0.02), 0.012, 0x4a5056);
      }
      // Slot exhaust along the trailing edge, on its heat-tiled shelf.
      b.strut(on(root2, 0.0, 0.03), on(tail1, 0.0, 0.03), 0.055, 0x6a4a35, 1.6);
      for (let i = 0; i < 7; i++) b.glow(s * (2.5 - i * 0.32), 0.13, 14.12 + i * 0.34, 0.035);
      b.box(0.02, 0.24, 0.02, 'steel', s * 0.9, -0.5, 6);
    }
  },
};
type THREE3 = ReturnType<typeof V>;
