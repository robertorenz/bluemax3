import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { straight } from './parts';

/**
 * Wright Flyer (1903): 12.3 m span, 6.4 m long. No fuselage and no wheels:
 * two muslin wings that droop at the tips, elevators out in front, rudders
 * behind, a pair of propellers driven by bicycle chains, and a pilot lying on
 * the lower wing beside a 12 horsepower engine.
 */
const LE = 2.55, CHORD = 1.98, GAP = 1.88, LOW = -0.35, HIGH = LOW + GAP, PROP_X = 1.55, PROP_Y = LOW + GAP * 0.52;
const MUSLIN = '#e2d8bd', muslin = 0xe2d8bd, shade = 0xd3c7a8;
const wing = (y: number): Airframe['wings'][number] => ({
  ...straight(CHORD, 5.75, 6.14, 0.22, 0.3), y, le: LE, ribs: ribsAt(0, 5.75, 0.36), rise: -0.035,
  thick: 0.035, camber: 0.05, spars: [0.04, 0.72], sheet: 2048,
});
const flat = (z: number) => ({ z, w: 0.2, top: 0.2, mid: 0, bot: -0.2, kt: 2, kb: 2 });

export const WRIGHT: Airframe = {
  key: 'wright', insignia: 'star43', scale: 0.95, offset: V(0, 1.12, -3.3), body: sections([flat(0), flat(6)]), post: 5.85, metal: [0, 1], faceted: true,
  wings: [wing(LOW), wing(HIGH)],
  cockpit: { z: 3.4, half: 0.3, width: 0.3 },
  tail: {
    hingeZ: 5.95, y: PROP_Y - 0.1, rudderY: PROP_Y, post: 6.0, twin: 0.3,
    rudder: [[5.86, PROP_Y - 0.9, 1], [6.42, PROP_Y - 0.86], [6.5, PROP_Y], [6.42, PROP_Y + 0.86], [5.86, PROP_Y + 0.9, 1]],
  },
  muzzles: [V(-1.1, 0.1, 2.3), V(1.1, 0.1, 2.3)],
  prop: { radius: 1.3, z: 4.95, x: PROP_X, y: PROP_Y },
  paint: {
    seed: 1903, tape: ['#f0e8d2', '#eadfc4'],
    top: (r) => r.base({ c: MUSLIN, r: 0.85 }), under: (r) => r.base({ c: '#d9cdae', r: 0.85 }),
    flank: (r) => r.base({ c: MUSLIN }), metal: (r) => r.base({ c: MUSLIN }),
    vert: (r) => r.base({ c: MUSLIN, r: 0.85 }), horiz: (r) => r.base({ c: MUSLIN, r: 0.85 }),
  },
  low: { hull: [[0, muslin]], wing: [muslin, shade], under: shade, tailplane: muslin, fin: muslin, rudder: [muslin] },
  fit: (b) => {
    const posts = [0.72, 2.1, 3.45, 4.75, 5.8];
    for (const s of [-1, 1] as const) {
      const lo = (x: number, f: number) => b.at(0, s, x, f, true), hi = (x: number, f: number) => b.at(1, s, x, f, false);
      for (const f of [0.04, 0.72]) {
        posts.forEach((x, i) => {
          b.strut(lo(x, f), hi(x, f), 0.02, 'spruce', 1.7);
          const out = posts[i + 1];
          if (!out) return;
          b.wire(lo(x, f), hi(out, f));
          b.wire(hi(x, f), lo(out, f));
        });
      }
      for (const x of posts) { b.wire(lo(x, 0.04), hi(x, 0.72)); b.wire(hi(x, 0.04), lo(x, 0.72)); }
      // Runners: from under the wing, sweeping up in front to carry the elevators.
      const r = s * 0.62;
      b.strut(V(r, -0.98, 4.5), V(r, -0.98, 1.5), 0.024, 'spruce', 1.4);
      b.strut(V(r, -0.98, 1.5), V(r, -0.72, 0.8), 0.024, 'spruce', 1.4);
      b.strut(V(r, -0.72, 0.8), V(r, -0.1, 0.25), 0.024, 'spruce', 1.4);
      b.strut(V(r, -0.1, 0.25), V(r, 0.62, 0.55), 0.02, 'spruce');
      for (const z of [2.65, 4.0]) b.strut(V(r, -0.98, z), V(r, LOW, z), 0.02, 'spruce', 1.6);
      b.strut(V(r, -0.72, 0.8), lo(0.72, 0.04), 0.018, 'spruce');
      b.strut(V(r, 0.3, 0.42), hi(0.72, 0.04), 0.016, 'spruce');
      b.wire(V(r, 0.62, 0.55), lo(0.72, 0.04));
      // Tail outriggers.
      for (const y of [LOW + 0.12, HIGH - 0.1]) b.strut(V(s * 0.72, y, 4.3), V(s * 0.3, PROP_Y + Math.sign(y - PROP_Y) * 0.8, 5.9), 0.018, 'spruce');
      b.wire(V(s * 0.72, LOW + 0.12, 4.4), V(s * 0.3, PROP_Y + 0.8, 5.9));
      b.wire(V(s * 0.72, HIGH - 0.1, 4.4), V(s * 0.3, PROP_Y - 0.8, 5.9));
      // Propeller shafts on their tripods, and the chains in tubes.
      const x = s * PROP_X;
      b.rod(0.035, 1.05, 'steel', 'z', x, PROP_Y, 4.45);
      b.rod(0.17, 0.03, 'steel', 'z', x, PROP_Y, 3.95);
      for (const z of [3.95, 4.7]) { b.strut(V(x, PROP_Y, z), b.at(0, s, PROP_X, 0.72, true), 0.016, 'steel'); b.strut(V(x, PROP_Y, z), b.at(1, s, PROP_X, 0.72, false), 0.016, 'steel'); }
      for (const q of [-0.12, 0.12]) b.strut(V(x, PROP_Y + q, 3.95), V(0.5, LOW + 0.42 + q * 0.5, 3.95), 0.02, 'gun');
    }
    for (const y of [-0.12, 0.6]) { // biplane elevator
      const z = y < 0 ? 0.3 : 0.6;
      b.strut(V(-1.83, y, z), V(1.83, y, z), 0.018, muslin, 19);
      b.strut(V(-1.83, y + 0.012, z - 0.31), V(1.83, y + 0.012, z - 0.31), 0.02, 'spruce');
    }
    for (const x of [-1.3, 1.3]) b.strut(V(x, -0.12, 0.3), V(x, 0.6, 0.6), 0.015, 'spruce');
    // ---- the engine, its radiator and fuel tank
    const ex = 0.42;
    b.box(0.34, 0.24, 0.74, 'cylinder', ex, LOW + 0.24, 3.35);
    for (let i = 0; i < 4; i++) b.rod(0.075, 0.3, 'alu', 'x', ex + 0.26, LOW + 0.3, 3.08 + i * 0.17);
    b.rod(0.24, 0.05, 'steel', 'z', ex, LOW + 0.3, 3.82);
    b.box(0.09, 1.2, 0.2, 'steel', 0.72, LOW + 0.85, 2.7);
    b.rod(0.055, 0.4, 'copper', 'y', 0.72, HIGH - 0.4, 3.4);
    // ---- the pilot, prone in a hip cradle
    const px = -0.32, py = LOW + 0.22;
    b.blob(0.2, 0.13, 0.46, 0x2c2f36, px, py, 3.15);
    b.blob(0.16, 0.1, 0.52, 0x24262b, px, py - 0.02, 3.85);
    for (const q of [-1, 1]) {
      b.strut(V(px + q * 0.17, py + 0.03, 2.85), V(px + q * 0.2, py - 0.05, 2.5), 0.05, 0x2c2f36);
      b.blob(0.05, 0.05, 0.12, 0x2b1d14, px + q * 0.08, py - 0.02, 4.38);
    }
    b.blob(0.1, 0.11, 0.12, 0xd3a07c, px, py + 0.16, 2.62);
    b.blob(0.12, 0.06, 0.14, 0x3a3f47, px, py + 0.25, 2.62);
    b.blob(0.09, 0.03, 0.05, 0xf1ede2, px, py + 0.08, 2.72); // starched collar
    b.box(0.5, 0.05, 0.18, 'ash', px, LOW + 0.1, 3.45);
  },
};
