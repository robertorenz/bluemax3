import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, radialPod, seams, tapered } from './parts';

/**
 * Consolidated PBY Catalina (1936): 31.7 m span, 19.5 m long. A boat hull
 * hung under one great wing by a pylon, waist blisters, tip floats and two
 * Twin Wasps, in the Navy's pre-war silver and chrome yellow.
 */
const POST = 18.4, ENG = 2.75, LE = 5.4, HIGH = 2.55;
const SILVER = { c: '#c4c9cb', r: 0.42, m: 0.35 }, YELLOW = '#e5ae2b', RED = '#b8352a', INK = '#1f2226';
const silver = 0xc5cacc, shade = 0xb3babd, yellow = 0xe5ae2b, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.3, top: 0.32, mid: 0.05, bot: -0.35, kt: 2, kb: 2 },
  { z: 0.6, w: 0.74, top: 0.68, mid: 0.05, bot: -0.95, kt: 2.1, kb: 1.8 },
  { z: 2.0, w: 1.16, top: 0.95, mid: 0.05, bot: -1.4, kt: 2.2, kb: 1.7 },
  { z: 3.4, w: 1.42, top: 1.05, mid: 0, bot: -1.6, kt: 2.3, kb: 1.8 },
  { z: 7.0, w: 1.5, top: 1.05, mid: 0, bot: -1.65, kt: 2.4, kb: 1.9 },
  { z: 9.4, w: 1.4, top: 1.0, mid: 0, bot: -1.6, kt: 2.3, kb: 1.9 },
  { z: 9.7, w: 1.38, top: 0.98, mid: 0, bot: -1.25, kt: 2.3, kb: 2 },
  { z: 12.5, w: 1.0, top: 0.86, mid: 0.08, bot: -0.85, kt: 2.2, kb: 2 },
  { z: 15.5, w: 0.5, top: 0.86, mid: 0.25, bot: -0.35, kt: 2, kb: 2 },
  { z: POST, w: 0.12, top: 0.9, mid: 0.6, bot: 0.25, kt: 2, kb: 2 },
]);
const W = tapered({ root: 4.6, tipChord: 2.6, tip: 15.85, last: 14.6, sweep: 0.055, round: 0.36 });

export const CATALINA: Airframe = {
  key: 'catalina', insignia: 'star30', scale: 0.46, offset: V(0, 0.75, -4.1), body, post: POST, metal: [0, 0.8], girth: 2.6, flex: true, sealed: true,
  wings: [{
    ...W, y: HIGH, le: LE, rise: 0.012, thick: 0.14, camber: 0.014, spars: [0.26, 0.66], ribs: ribsAt(0, 14.6, 0.9), taut: true,
    aileron: { x0: 8.6, x1: 14.2, chord: 0.8 }, top: { x: 11.6, f: 0.46, r: 1.15 }, under: { x: 11.6, f: 0.46, r: 1.15 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 17.6, y: 1.75, rudderY: 0.8, post: 17.9, thick: 0.2,
    stab: [[0.05, 15.6, 1], [2.8, 15.9], [4.3, 16.4], [4.65, 16.9], [4.7, 17.57, 1], [0.05, 17.57, 1]],
    elev: [[0.4, 17.63, 1], [4.7, 17.63, 1], [4.4, 18.25], [2.8, 18.6], [0.6, 18.7, 1]],
    fin: [[14.0, 0.8, 1], [15.4, 1.35], [16.2, 2.6], [16.8, 3.4], [17.4, 3.7], [17.87, 3.75, 1], [17.87, 0.7, 1]],
    rudder: [[17.93, 0.75, 1], [17.93, 3.75, 1], [18.6, 3.6], [19.2, 2.9], [19.35, 1.9], [19.1, 1.1], [18.6, 0.75]],
  },
  side: { z: 13.6, y: 0.2, r: 0.5 },
  retract: { x: 1.5, y: -1.75, z: 8.6, r: 0.62, top: -0.2, door: shade, leg: 0.11, third: { y: -1.95, z: 2.4, r: 0.36, top: -1.0 } },
  muzzles: [V(-0.12, 0.95, -0.2), V(0.12, 0.95, -0.2)],
  prop: { radius: 1.8, z: LE - 2.0, x: ENG, y: HIGH + 0.1, blades: 3, tip: 0xb8352a },
  paint: {
    seed: 5, tape: [YELLOW, '#c4c9cb'],
    top: (r) => {
      r.base({ c: YELLOW, r: 0.5 });
      r.rect(4.6, -9, 5.6, 2, { c: RED }); // section leader's band
    },
    under: (r) => r.base(SILVER),
    flank: (r) => {
      r.base(SILVER);
      seams(r, [2.0, 4.4, 6.0, 7.8, 9.6, 12, 14.8, 16.4], [-0.55]);
      r.text('11-P-1', 4.3, -0.05, 0.62, INK); r.text('U.S. NAVY', 15.1, 0.0, 0.32, INK);
      r.rect(12.55, -3, 12.9, 3, { c: RED, r: 0.5 });
      r.fill((c) => { c.moveTo(0, -1.55); c.lineTo(9.6, -1.55); c.lineTo(9.6, -4); c.lineTo(0, -4); }, { c: '#3a3f44', r: 0.6 }); // black-varnished bottom
    },
    metal: (r) => { r.base(SILVER); seams(r, [0.75], []); },
    vert: (r) => { r.base({ c: RED, r: 0.5 }); r.rect(13, -1, 15.9, 5, SILVER); r.rect(13, -1, 21, 1.3, SILVER); r.text('PBY', 17.1, 2.45, 0.55, '#e9e6dc'); },
    horiz: (r) => { r.base({ c: RED, r: 0.5 }); r.rect(0, -21, 1.0, 0, SILVER); },
  },
  low: {
    hull: [[0, silver], [2.0, shade], [3.4, silver], [7.0, shade], [9.7, silver], [12.5, shade], [15.5, silver]], belly: 0x5a6166,
    wing: [yellow, 0xdba527], under: silver, tailplane: 0xb8352a, fin: 0xb8352a, rudder: [0xb8352a],
  },
  fit: (b) => {
    // Cabin glazing, and the pylon that holds the wing.
    b.fairing([
      { z: 1.75, w: 0.6, top: 0.98, mid: 0.8, bot: 0.6, kt: 3, kb: 2 }, { z: 2.4, w: 0.92, top: 1.5, mid: 0.85, bot: 0.6, kt: 3, kb: 2 },
      { z: 3.6, w: 0.98, top: 1.56, mid: 0.85, bot: 0.6, kt: 2.8, kb: 2 }, { z: 5.2, w: 0.7, top: 1.25, mid: 0.85, bot: 0.6, kt: 2.4, kb: 2 },
    ], silver);
    const cab = sections([
      { z: 1.75, w: 0.6, top: 0.98, mid: 0.8, bot: 0.6, kt: 3, kb: 2 }, { z: 2.4, w: 0.92, top: 1.5, mid: 0.85, bot: 0.6, kt: 3, kb: 2 },
      { z: 3.6, w: 0.98, top: 1.56, mid: 0.85, bot: 0.6, kt: 2.8, kb: 2 }, { z: 5.2, w: 0.7, top: 1.25, mid: 0.85, bot: 0.6, kt: 2.4, kb: 2 },
    ]);
    b.facets([...pane(cab, 1.95, 2.4, 0.06, 0.6), ...pane(cab, 2.02, 2.45, 0.7, 1.15), ...pane(cab, 2.6, 3.1, 0.75, 1.2), ...pane(cab, 3.2, 3.7, 0.75, 1.2), ...pane(cab, 2.6, 3.5, 0.08, 0.5)], WINDOW);
    b.fairing([
      { z: 5.3, w: 0.08, top: 2.6, mid: 1.8, bot: 0.8, kt: 4, kb: 4 }, { z: 6.3, w: 0.56, top: 2.7, mid: 1.8, bot: 0.8, kt: 5, kb: 5 },
      { z: 8.4, w: 0.52, top: 2.7, mid: 1.8, bot: 0.8, kt: 5, kb: 5 }, { z: 10.4, w: 0.06, top: 2.5, mid: 1.8, bot: 0.8, kt: 4, kb: 4 },
    ], silver);
    b.blob(0.46, 0.42, 0.5, 'glass', 0, 0.68, 0.75); // bow turret
    b.box(0.5, 0.42, 0.03, WINDOW, 0, -0.12, 0.02);
    b.wire(V(0, 2.8, 8.5), V(0, 3.7, 17.4));
    for (const s of [-1, 1] as const) {
      b.rod(0.035, 0.8, 'gun', 'z', s * 0.12, 0.85, 0.15);
      b.blob(0.52, 0.6, 1.0, 'glass', s * 1.12, 0.35, 11.0); // waist blister
      for (const z of [10.5, 11.0, 11.5]) b.strut(V(s * 1.45, 0.86, z), V(s * 1.56, -0.12, z), 0.03, silver);
      b.strut(V(s * 1.5, 0.35, 11.0), V(s * 2.4, 0.3, 10.8), 0.045, 'gun');
      b.on(s);
      for (const z of [6.2, 8.4]) b.strut(V(s * 1.35, 0.35, z), V(s * 4.6, HIGH + 0.0, z), 0.07, silver, 2);
      radialPod(b, s * ENG, HIGH + 0.1, LE - 1.65, 1.0, silver, shade);
      const x = 13.4, hull = (z: number, w: number, t: number, q: number) => ({ z: 6.0 + z, w, top: 1.05 + t, mid: 1.05, bot: 1.05 - q, kt: 2, kb: 1.8 });
      b.fairing([hull(0, 0.05, 0.1, 0.02), hull(0.7, 0.34, 0.3, 0.4), hull(2.0, 0.38, 0.32, 0.46), hull(3.6, 0.04, 0.18, 0.02)], silver, s * x);
      for (const dx of [-0.45, 0.45]) b.strut(V(s * x, 1.3, 7.3), V(s * (x + dx), HIGH + 0.15, 7.6), 0.05, silver, 2);
      const p = b.at(0, s, 6.4, 0.45, false);
      b.blob(0.28, 0.28, 1.2, 0x5c6650, p.x, p.y - 0.4, p.z);
      b.on(0);
    }
  },
};
