import { bands, type Airframe } from './assemble';
import { V, ribsAt, sections, tipCurve } from './kit';

/**
 * Albatros D.III (1917): 9.05 m span, 7.33 m long. A moulded plywood fuselage
 * behind a big spinner, the Mercedes six standing out of the cowling, and a
 * narrow lower wing hung on V struts from the broad upper one.
 */
const POST = 6.3;
const PLY = '#b98544';
const GREY = 0x7f8d82;
const GREEN = '#59663b', BROWN = '#7d4c36', SKY = '#a8c0c4';

const body = sections([
  { z: 0, w: 0.365, top: 0.365, mid: 0, bot: -0.365, kt: 2, kb: 2 },
  { z: 0.5, w: 0.405, top: 0.4, mid: 0, bot: -0.45, kt: 2.3, kb: 2.3 },
  { z: 1.4, w: 0.43, top: 0.44, mid: 0.02, bot: -0.53, kt: 2.7, kb: 2.7 },
  { z: 2.7, w: 0.43, top: 0.5, mid: 0.04, bot: -0.55, kt: 2.6, kb: 2.8 },
  { z: 3.9, w: 0.335, top: 0.45, mid: 0.06, bot: -0.44, kt: 2.5, kb: 2.7 },
  { z: 5.2, w: 0.165, top: 0.34, mid: 0.1, bot: -0.22, kt: 2.4, kb: 2.5 },
  { z: POST, w: 0.03, top: 0.26, mid: 0.12, bot: -0.02, kt: 2.4, kb: 2.4 },
]);

// Raked tips, longer at the trailing edge.
const edges = (chord: number, last: number, tip: number) => ({
  lead: (x: number) => chord * 0.62 * tipCurve(x, last, tip),
  trail: (x: number) => chord - chord * 0.12 * tipCurve(x, last + 0.2, tip),
});
const top = edges(1.5, 3.98, 4.525);

export const ALBATROS: Airframe = {
  key: 'albatros', insignia: 'cross', scale: 1.04, offset: V(0, 1.19, -2.65), body, post: POST, metal: [0, 0.42],
  wings: [
    { y: 0.95, le: 0.92, chord: 1.5, tip: 4.525, ribs: ribsAt(0, 3.98, 0.33), lead: top.lead,
      trail: (x) => top.trail(x) - 0.16 * Math.max(0, 1 - Math.max(0, x - 0.2) / 0.3), cuts: [0.22, 0.5],
      thick: 0.058, camber: 0.045, spars: [0.14, 0.66], aileron: { x0: 2.65, x1: 3.98, chord: 0.42 }, top: { x: 3.35, f: 0.5, r: 0.56 }, sheet: 2048 },
    { y: -0.44, le: 1.22, chord: 1.1, tip: 4.4, ribs: ribsAt(0, 3.95, 0.33), ...edges(1.1, 3.95, 4.4), rise: 0.026,
      thick: 0.058, camber: 0.045, spars: [0.36], under: { x: 3.4, f: 0.5, r: 0.44 }, sheet: 2048 },
  ],
  cockpit: { z: 2.75, half: 0.37, width: 0.29 },
  tail: {
    hingeZ: 5.72, y: 0.14, rudderY: 0.14,
    stab: [[0.03, 4.62, 1], [0.3, 4.72], [0.85, 5.05], [1.28, 5.44], [1.44, 5.708, 1], [0.03, 5.708, 1]],
    elev: [[0.05, 5.732, 1], [1.445, 5.732, 1], [1.4, 5.98], [1.15, 6.16], [0.7, 6.22], [0.3, 6.2], [0.09, 6.08, 1]],
    fin: [[4.95, 0.3, 1], [5.2, 0.52], [5.6, 0.8], [6.0, 0.94], [POST - 0.012, 0.96, 1], [POST - 0.012, 0.12, 1]],
    keel: [[5.25, -0.12, 1], [5.6, -0.34], [5.95, -0.42], [POST - 0.1, -0.36], [POST - 0.012, -0.05, 1], [POST - 0.012, 0.05, 1]],
    rudder: [[POST + 0.012, -0.03, 1], [POST + 0.012, 0.96, 1], [POST + 0.18, 0.93], [POST + 0.4, 0.74], [POST + 0.5, 0.44], [POST + 0.42, 0.14], [POST + 0.2, -0.02]],
  },
  gear: { y: -1.33, z: 1.1, track: 0.92, r: 0.38, legs: [V(0.33, -0.42, 0.72), V(0.35, -0.48, 1.85)], leg: GREY, cover: GREY },
  guns: { x: 0.17, y: 0.6, z: 1.32 },
  prop: { radius: 1.38, z: -0.17 },
  side: { z: 4.3, y: 0.05, r: 0.29 },
  rudderMark: { z: POST - 0.02, y: 0.52, r: 0.3 },
  paint: {
    seed: 1916,
    tape: ['#8a8a5c', '#c2d3d4'],
    top: (r) => bands(r, [GREEN, BROWN], 1.35, 0.9),
    under: (r) => r.base({ c: SKY, r: 0.7 }),
    flank: (r) => {
      r.plywood(-0.1, -1.1, POST + 0.1, 1.1, PLY);
      // Ply panels butt-jointed on the formers, each cut from a different sheet.
      const seams = [1.15, 1.95, 3.25, 3.95, 4.65, 5.3];
      seams.forEach((z, i) => {
        r.rect(z, -1.1, seams[i + 1] ?? POST + 0.1, 1.1, { c: i % 2 ? '#5a3010' : '#ffd890', a: 0.09 });
        r.seam((c) => { c.moveTo(z, -1.1); c.lineTo(z, 1.1); });
        for (const o of [-0.022, 0.022]) r.screws(z + o, -0.95, z + o, 0.95, 0.055, 'rgba(70,40,12,0.7)');
      });
      r.seam((c) => { c.moveTo(0.4, 0.32); c.lineTo(3.2, 0.36); c.lineTo(POST, 0.12); c.moveTo(0.4, -0.4); c.lineTo(3.2, -0.42); c.lineTo(POST, -0.12); });
      r.text('D.III', 5.0, -0.02, 0.1, '#1d1a16');
    },
    metal: (r) => {
      r.base({ c: '#7f8d82', r: 0.42, m: 0.25 });
      for (const u of [0.05, 0.38]) r.screws(u, -1, u, 1, 0.07);
      for (const v of [-0.3, 0.25]) r.seam((c) => { c.moveTo(0, v); c.lineTo(0.6, v); });
      for (let i = 0; i < 5; i++) r.rect(0.12, -0.1 - i * 0.04, 0.3, -0.085 - i * 0.04, { c: '#26282a', h: 0.3, r: 0.8 });
    },
    vert: (r) => { r.base({ c: PLY, r: 0.42 }); r.plywood(4.8, -0.6, 7, 1.2, PLY); r.rect(POST, -0.6, 7, 1.2, { c: '#5b673d', r: 0.66 }); },
    horiz: (r) => bands(r, [GREEN, BROWN], 0.95, 0.5),
  },
  low: {
    hull: [[0, GREY], [0.42, 0xc08d4c], [1.35, 0xb98544], [2.35, 0xc08d4c], [3.2, 0xb98544], [3.88, 0xc08d4c], [4.75, 0xb98544]],
    wing: [0x67754a, 0x67754a, 0x875641], under: 0xb0c7cb, tailplane: 0x67754a, fin: 0xb98544, rudder: [0x67754a],
  },
  fit: (b) => {
    // ---- spinner turns with the propeller
    b.turned([[0.004, -0.33], [0.1, -0.31], [0.2, -0.25], [0.285, -0.14], [0.335, 0], [0.36, 0.14], [0.36, 0.17]], GREY, 0, b.props[0]);
    b.rod(0.35, 0.02, 'inside', 'z', 0, 0, 0.01);
    // ---- Mercedes D.III: six separate cylinders under one camshaft, exhaust to starboard
    b.box(0.24, 0.12, 1.3, 'inside', 0, 0.375, 1.08);
    for (let i = 0; i < 6; i++) {
      const z = 0.56 + i * 0.2;
      b.rod(0.068, 0.3, 'cylinder', 'y', 0, 0.53, z);
      b.rod(0.05, 0.05, 'steel', 'y', 0, 0.7, z);
      b.strut(V(0.03, 0.64, z), V(0.17, 0.62, z + 0.03), 0.02, 'copper');
      b.strut(V(-0.05, 0.6, z), V(-0.14, 0.5, z), 0.016, 'brass');
    }
    b.rod(0.03, 1.2, 'steel', 'z', 0, 0.74, 1.06);
    b.rod(0.045, 1.15, 'copper', 'z', 0.19, 0.61, 1.12);
    b.strut(V(0.19, 0.61, 1.66), V(0.4, 0.47, 2.0), 0.043, 'copper');
    b.rod(0.02, 1.1, 'brass', 'z', -0.15, 0.49, 1.06);
    // ---- radiator let into the top wing, right of centre, and its plumbing
    b.box(0.5, 0.085, 0.42, 'brass', 0.42, b.at(0, 1, 0.42, 0.35, true).y - 0.035, 1.52);
    b.strut(V(0.03, 0.7, 0.62), b.at(0, 1, 0.24, 0.3, false), 0.018, 'steel');

    for (const s of [-1, 1] as const) {
      const low = b.at(1, s, 3.3, 0.36, true);
      for (const f of [0.14, 0.66]) {
        const up = b.at(0, s, 3.3, f, false), cab = b.at(0, s, 0.62, f, false);
        b.strut(low, up, 0.02, GREY, 2.2);
        b.strut(V(s * 0.36, 0.26, f < 0.5 ? 0.95 : 2.05), cab, 0.018, GREY, 2);
        b.wire(V(s * 0.38, -0.4, 1.22 + 1.1 * f), up);
        b.wire(cab, low);
      }
      b.strut(V(s * 0.36, 0.26, 0.95), b.at(0, s, 0.62, 0.66, false), 0.014, GREY, 1.6);
    }
    b.rod(0.05, 1.6, GREY, 'x', 0, -1.33, 1.1);
    b.strut(V(0, -0.35, 5.75), V(0, -0.55, 6.12), 0.022, 'ash', 1.5);
  },
};
