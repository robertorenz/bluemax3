import { belly, insignia, panels, type Airframe } from './assemble';
import { V, sections } from './kit';
import { cranked, missile, nozzle, sharp } from './parts';

/**
 * Grumman F-14A Tomcat (1974): 19.55 m span with the wings spread at 20
 * degrees, 19.1 m long. Two crew, fixed gloves ahead of the swinging panels,
 * widely spaced engines with a flat deck between them, and black twin fins
 * over gull grey and white.
 */
const POST = 17.4, ENG = 1.42, FIN = 1.62;
const GREY = '#aeb6ba', WHITE = '#e6e7e3', BLACK = '#1e1f22', GOLD = '#d3a52e';
const body = sections([
  { z: 0, w: 0.03, top: 0.03, mid: 0, bot: -0.03, kt: 2, kb: 2 },
  { z: 0.9, w: 0.32, top: 0.3, mid: 0, bot: -0.34, kt: 2, kb: 2 },
  { z: 2.2, w: 0.49, top: 0.5, mid: 0, bot: -0.56, kt: 2, kb: 2.1 },
  { z: 4.2, w: 0.55, top: 0.68, mid: 0, bot: -0.68, kt: 2.1, kb: 2.4 },
  { z: 6.4, w: 0.58, top: 0.86, mid: 0, bot: -0.62, kt: 2.1, kb: 2.5 },
  { z: 8.2, w: 0.8, top: 0.82, mid: 0.1, bot: -0.35, kt: 2, kb: 3 },
  { z: 10.5, w: 1.15, top: 0.62, mid: 0.15, bot: -0.12, kt: 2, kb: 4 },
  { z: 14, w: 1.2, top: 0.4, mid: 0.1, bot: -0.08, kt: 2.4, kb: 4 },
  { z: POST, w: 0.95, top: 0.12, mid: 0.04, bot: -0.03, kt: 3, kb: 3 },
]);
const duct = sections([
  { z: 5.9, w: 0.44, top: 0.38, mid: -0.25, bot: -0.95, kt: 8, kb: 8 },
  { z: 7.4, w: 0.48, top: 0.4, mid: -0.25, bot: -1.0, kt: 7, kb: 7 },
  { z: 10, w: 0.56, top: 0.4, mid: -0.25, bot: -0.98, kt: 4, kb: 4.5 },
  { z: 13.5, w: 0.62, top: 0.44, mid: -0.18, bot: -0.85, kt: 2.8, kb: 2.8 },
  { z: 16.6, w: 0.56, top: 0.42, mid: -0.14, bot: -0.7, kt: 2, kb: 2 },
]);
const W = cranked([[0.6, 5.6], [1.4, 6.5], [2.9, 9.7], [9.1, 11.95], [9.77, 12.5]], [[0.6, 13.7], [2.9, 13.55], [9.77, 13.55]], 0.6);

export const F14: Airframe = {
  key: 'f14', insignia: 'star47', scale: 0.64, offset: V(0, 1.2, -6.3), body, post: POST, metal: [0, 1.7], girth: 1.5, flex: true, modern: true,
  wings: [{
    ...W, chord: 5.4, y: 0.3, rise: -0.01, thick: 0.05, camber: 0.006, spars: [0.2, 0.7], taut: true, split: true,
    aileron: { x0: 4.2, x1: 9.0, chord: 0.62 }, top: { x: 6.2, f: 0.48, r: 0.6 }, under: { x: 6.2, f: 0.48, r: 0.6 }, sheet: 2048,
  }],
  pod: { at: duct, z0: 5.9, z1: 16.6, x: ENG, girth: 1.4 },
  cockpit: { z: 4.0, half: 0.55, width: 0.34, depth: 0.8 },
  crew: [{ z: 5.45, half: 0.55, width: 0.34, depth: 0.8 }],
  canopy: {
    frame: 0x8d9599, blown: true, frames: [3.35, 4.75, 6.1],
    keys: [
      { z: 2.5, w: 0.16, top: 0.58, mid: 0.44, bot: 0.4, kt: 2.6, kb: 2 }, { z: 3.35, w: 0.39, top: 1.14, mid: 0.5, bot: 0.42, kt: 2.4, kb: 2 },
      { z: 4.3, w: 0.44, top: 1.38, mid: 0.56, bot: 0.46, kt: 2.1, kb: 2 }, { z: 5.5, w: 0.43, top: 1.42, mid: 0.64, bot: 0.54, kt: 2.1, kb: 2 },
      { z: 6.2, w: 0.38, top: 1.26, mid: 0.7, bot: 0.6, kt: 2, kb: 2 }, { z: 7.4, w: 0.12, top: 0.9, mid: 0.76, bot: 0.66, kt: 2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 16.7, y: -0.1, rudderY: 0.75, post: 16.28, twin: FIN, cant: 0.09, rake: 0.36,
    elev: sharp([2.05, 15.0], [4.7, 17.75], [4.98, 18.5], [4.6, 18.75], [2.05, 17.75]),
    fin: sharp([13.3, 0.25], [15.5, 3.05], [16.9, 3.05], [17.08, 2.85], [16.26, 0.72], [16.5, 0.72], [16.5, 0.25]),
    keel: sharp([14.6, -0.6], [15.1, -1.15], [16.3, -1.15], [16.5, -0.6]),
    rudder: sharp([16.27, 0.732], [17.085, 2.84], [17.6, 2.84], [16.95, 0.732]),
  },
  retract: { x: 1.75, y: -2.05, z: 10.6, r: 0.46, top: -0.6, door: 0xe6e7e3, third: { y: -2.1, z: 4.3, r: 0.3, top: -0.5 } },
  muzzles: [V(-0.5, -0.32, 2.3)],
  paint: {
    seed: 1974, tape: [GREY, WHITE],
    top: (r) => { r.base({ c: GREY, r: 0.45 }); r.line((c) => { c.moveTo(2.9, -20); c.lineTo(2.9, 5); }, 0.03, { c: '#4b5054', h: 0.3 }); },
    under: (r) => r.base({ c: WHITE, r: 0.45 }),
    flank: (r) => {
      r.base({ c: GREY, r: 0.45 });
      belly(r, body, WHITE, 0.42);
      r.fill((c) => { c.moveTo(1.6, 0.42); c.lineTo(3.4, 0.46); c.lineTo(3.4, 3); c.lineTo(1.6, 3); }, { c: BLACK, r: 0.75 }); // anti-glare
      r.fill((c) => { c.moveTo(1.6, -0.12); c.lineTo(7.4, 0.02); c.lineTo(7.4, 0.12); c.lineTo(1.6, 0.18); }, { c: BLACK });
      r.fill((c) => { c.moveTo(1.6, -0.06); c.lineTo(7.4, 0.04); c.lineTo(7.4, 0.1); c.lineTo(1.6, 0.12); }, { c: GOLD });
      r.text('NAVY', 3.9, -0.34, 0.3, '#2a2c2f');
      panels(r, [2.4, 3.3, 6.2, 8, 9.6, 11.5, 13.5, 15.5], [-0.62]);
    },
    metal: (r) => { r.base({ c: '#d9d5c6', r: 0.45 }); r.rect(1.5, -3, 1.9, 3, { c: BLACK }); panels(r, [1.5], []); },
    pod: (r) => {
      r.base({ c: GREY, r: 0.45 });
      belly(r, duct, WHITE, 0.72);
      r.rect(14.6, -2, 17, 2, { c: '#7d7b76', r: 0.42, m: 0.6 });
      panels(r, [6.5, 7.6, 9, 10.4, 12, 13.4, 14.6, 15.6], [-0.4, 0.2]);
      insignia(r, 'star47', 7.15, -0.1, 0.27);
      r.stain(14.6, 0, 2, 0, 0.8, '34,28,22', 0.5);
    },
    vert: (r) => {
      r.base({ c: BLACK, r: 0.5 });
      r.rect(10, 2.62, 20, 2.8, { c: GOLD }); r.rect(10, -2, 20, -0.58, { c: WHITE });
      // Skull and crossbones
      const u = 15.6, v = 1.6;
      for (const s of [-1, 1]) r.line((c) => { c.moveTo(u - s * 0.46, v - 0.52); c.lineTo(u + s * 0.46, v + 0.02); }, 0.085, { c: WHITE });
      r.fill((c) => c.ellipse(u, v + 0.12, 0.3, 0.29, 0, 0, 7), { c: WHITE });
      r.rect(u - 0.15, v - 0.32, u + 0.15, v - 0.05, { c: WHITE });
      for (const s of [-1, 1]) r.fill((c) => c.ellipse(u + s * 0.12, v + 0.08, 0.08, 0.085, 0, 0, 7), { c: BLACK });
      for (const s of [-0.06, 0.06]) r.line((c) => { c.moveTo(u + s, v - 0.32); c.lineTo(u + s, v - 0.18); }, 0.02, { c: BLACK });
    },
    horiz: (r) => { r.base({ c: GREY, r: 0.45 }); panels(r, [2.8, 3.8], []); },
  },
  low: {
    hull: [[0, 0xd9d5c6], [1.7, 0xb4bcc0], [3.0, 0xaab2b6], [4.8, 0xb4bcc0], [6.6, 0xaab2b6], [8.3, 0xb4bcc0], [10.5, 0xaab2b6], [14, 0x9fa7ab]], belly: 0xe6e7e3,
    pod: [[5.9, 0xb4bcc0], [7.4, 0xaab2b6], [10, 0xb4bcc0], [13.5, 0x7d7b76], [15.2, 0x716f6a]],
    art: [{ z: [1.7, 3.0], pts: [[1.72, -0.08], [2.98, -0.02], [2.98, 0.14], [1.72, 0.1]], color: 0xd3a52e }],
    wing: [0xb4bcc0, 0xaab2b6], under: 0xe6e7e3, tailplane: 0xb4bcc0, fin: 0x26272a, rudder: [0x202124],
  },
  fit: (b) => {
    b.rod(0.012, 0.7, 'steel', 'z', 0, 0, -0.3);
    b.rod(0.09, 0.5, 0x8d9599, 'z', 0, -0.52, 1.75); // chin camera
    b.facets([0.44, -0.44].map((q) => [V(ENG + q, 0.36, 5.1), V(ENG + q, 0.36, 6.0), V(ENG + q, -0.9, 6.0)]), 0xaab2b6);
    for (const s of [-1, 1] as const) {
      const x = s * ENG;
      b.box(0.8, 1.2, 0.03, 'inside', x, -0.28, 6.05);
      b.box(0.88, 0.05, 1.0, 0xb4bcc0, x, 0.38, 5.55, -0.06);
      b.fairing([ // tail boom
        { z: 13, w: 0.05, top: 0.35, mid: 0.2, bot: 0.05, kt: 2.5, kb: 2.5 }, { z: 14.6, w: 0.3, top: 0.36, mid: 0, bot: -0.36, kt: 3, kb: 3 },
        { z: 16.8, w: 0.24, top: 0.2, mid: -0.1, bot: -0.36, kt: 3, kb: 3 }, { z: 17.8, w: 0.06, top: 0, mid: -0.1, bot: -0.2, kt: 2, kb: 2 },
      ], 0xaab2b6, s * 1.86);
      nozzle(b, x, -0.14, 16.6, 1.25, 0.55, 0.42);
      for (const z of [7.4, 11.2]) missile(b, s * 0.45, -0.72, z, 3.9, 0.17); // Phoenix in the tunnel
      b.box(0.1, 0.5, 1.7, 0xaab2b6, s * 2.25, -0.05, 9.6);
      missile(b, s * 2.25, -0.4, 8.1, 3.6, 0.1);
      missile(b, s * 2.42, 0.0, 8.2, 2.9, 0.065);
    }
  },
};
