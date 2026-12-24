import { camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { merlinPod, pane, seams, spinner, tapered } from './parts';

/**
 * Avro Lancaster B.I Special (1942): 31.1 m span, 21.1 m long. Four Merlins,
 * three turrets, oval twin fins, and a bomb bay left open round a ten-ton
 * Grand Slam. Brown and green over night black, with red codes.
 */
const POST = 19.6, IN = 3.6, OUT = 7.6, LE = 5.3, Y = -0.15, FIN = 5.0;
const EARTH = '#8c7654', GREEN = '#5f7252', NIGHT = '#2c2f35', RED = '#c23a2c';
const earth = 0x907a57, green = 0x64775a, night = 0x30333a, WINDOW = 0x9fbcc8;
const body = sections([
  { z: 0, w: 0.4, top: 0.42, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: 0.5, w: 0.62, top: 0.78, mid: 0, bot: -0.82, kt: 2.1, kb: 2.1 },
  { z: 1.8, w: 0.82, top: 1.06, mid: 0, bot: -1.12, kt: 2.4, kb: 2.6 },
  { z: 3.4, w: 0.88, top: 1.12, mid: 0, bot: -1.2, kt: 2.6, kb: 3.2 },
  { z: 11.5, w: 0.88, top: 1.12, mid: 0, bot: -1.16, kt: 2.6, kb: 3 },
  { z: 15.5, w: 0.66, top: 0.98, mid: 0.08, bot: -0.7, kt: 2.4, kb: 2.5 },
  { z: POST, w: 0.42, top: 0.8, mid: 0.2, bot: -0.32, kt: 2.2, kb: 2.2 },
]);
const W = tapered({ root: 4.9, tipChord: 2.2, tip: 15.55, last: 14.0, sweep: 0.07, round: 0.42 });
const bend = (x: number): number => 0.115 * Math.max(0, x - IN);
const wingY = (x: number): number => Y + bend(x);
const engineY = (x: number): number => wingY(x) - 0.12;
const nose = (x: number): number => LE + x * 0.07 - 2.55;

export const LANCASTER: Airframe = {
  key: 'lancaster', insignia: 'rafB', scale: 0.47, offset: V(0, 1.28, -4.6), body, post: POST, metal: [0, 0.6], girth: 2.4, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, bend, thick: 0.15, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 14.0, 0.9), taut: true, cuts: [IN],
    aileron: { x0: 9.4, x1: 13.8, chord: 0.7 }, top: { x: 11.4, f: 0.47, r: 1.15 }, sheet: 2048,
  }],
  cockpit: { z: 3, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 18.3, y: 0.55, rudderY: 0.6, post: 18.35, twin: FIN, thick: 0.18,
    stab: [[0.05, 16.4, 1], [4.85, 16.9, 1], [4.9, 17.2], [4.9, 18.27, 1], [0.05, 18.27, 1]],
    elev: [[0.5, 18.33, 1], [4.7, 18.33, 1], [4.6, 18.95], [3.0, 19.15], [0.6, 19.1, 1]],
    fin: [[16.6, 0.6, 1], [16.7, 1.4], [17.3, 2.2], [18.0, 2.5], [18.32, 2.52, 1], [18.32, 0.6, 1]],
    keel: [[16.6, 0.6, 1], [18.32, 0.6, 1], [18.32, -0.95, 1], [17.7, -0.85], [17.0, -0.3]],
    rudder: [[18.38, -0.95, 1], [18.38, 2.52, 1], [18.9, 2.3], [19.35, 1.6], [19.45, 0.7], [19.25, -0.2], [18.85, -0.8]],
  },
  side: { z: 13.7, y: 0.15, r: 0.62, kind: 'rafA1' },
  retract: { x: IN, y: -2.65, z: 6.3, r: 0.78, top: -0.6, door: night, leg: 0.13, third: { y: -1.2, z: 18.2, r: 0.33, top: -0.1 } },
  muzzles: [V(-0.2, 0.55, -0.7), V(0.2, 0.55, -0.7), V(-0.2, 1.6, 8.4), V(0.2, 1.6, 8.4)],
  prop: { radius: 1.98, z: nose(IN) - 0.16, x: IN, y: engineY(IN), outer: { x: OUT, y: engineY(OUT), z: nose(OUT) - 0.16 }, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 617, tape: [GREEN, NIGHT],
    top: (r) => camo(r, [EARTH, GREEN], 3.0, 0.7, 1), under: (r) => r.base({ c: NIGHT, r: 0.7 }),
    flank: (r) => {
      r.base({ c: NIGHT, r: 0.7 });
      camo(r, [EARTH, GREEN], 3.0, 0.7, 1);
      r.rect(-1, -4, 21, 0.55, { c: NIGHT, r: 0.7 });
      seams(r, [4.6, 7.4, 10.4, 12.2, 15.8, 17.6], [0.55]);
      r.text('YZ', 11.0, -0.35, 1.0, RED); r.text('J', 14.6, -0.3, 1.0, RED);
      for (let i = 0; i < 12; i++) r.fill((c) => c.ellipse(1.75 + (i % 6) * 0.2, -0.2 - Math.floor(i / 6) * 0.24, 0.05, 0.09, 0, 0, 7), { c: '#d8b23c' }); // a bomb painted for each trip
    },
    metal: (r) => { r.base({ c: NIGHT, r: 0.6 }); r.rect(-1, 0.4, 1, 3, { c: GREEN }); },
    vert: (r) => { camo(r, [EARTH, GREEN], 2.4, 0.6, 1); ['#9c3226', '#e9e4d6', '#24365f'].forEach((c, i) => r.rect(17.1 + i * 0.36, 0.95, 17.46 + i * 0.36, 1.85, { c })); },
    horiz: (r) => camo(r, [EARTH, GREEN], 2.4, 0.6, 1),
  },
  low: {
    hull: [[0, night], [0.5, green], [2.4, earth], [5.4, green], [8.6, earth], [11.5, green], [14.8, earth], [17.4, green]], belly: night,
    wing: [green, earth], under: night, tailplane: green, fin: earth, rudder: [green],
  },
  fit: (b) => {
    for (const p of b.props) b.turned(spinner(0.36, 0.7, 0.18), night, 0, p);
    // Glasshouse cockpit, with its blister and astrodome.
    b.fairing([
      { z: 2.3, w: 0.42, top: 1.14, mid: 1.0, bot: 0.85, kt: 3, kb: 2 }, { z: 2.9, w: 0.56, top: 1.72, mid: 1.0, bot: 0.85, kt: 3, kb: 2 },
      { z: 4.3, w: 0.56, top: 1.76, mid: 1.0, bot: 0.85, kt: 2.8, kb: 2 }, { z: 6.0, w: 0.34, top: 1.42, mid: 1.0, bot: 0.85, kt: 2.4, kb: 2 }, { z: 6.7, w: 0.1, top: 1.16, mid: 1.0, bot: 0.9, kt: 2, kb: 2 },
    ], WINDOW);
    for (const z of [2.9, 3.4, 3.9, 4.4, 5.0]) b.strut(V(-0.57, 1.02, z), V(-0.5, 1.6, z), 0.035, green, 1);
    for (const z of [2.9, 3.4, 3.9, 4.4, 5.0]) { b.strut(V(0.57, 1.02, z), V(0.5, 1.6, z), 0.035, green, 1); b.strut(V(-0.5, 1.6, z), V(0.5, 1.6, z), 0.035, green, 1); }
    b.blob(0.5, 0.46, 0.46, 'glass', 0, -0.42, 0.25); // bomb-aimer's blister
    b.blob(0.52, 0.56, 0.6, 'glass', 0, 0.62, 0.3); // nose turret
    b.blob(0.58, 0.46, 0.62, 'glass', 0, 1.3, 9.2); // mid-upper turret and its fairing
    b.fairing([{ z: 8.3, w: 0.2, top: 1.2, mid: 1.0, bot: 0.9, kt: 2, kb: 2 }, { z: 9.2, w: 0.7, top: 1.3, mid: 1.0, bot: 0.9, kt: 2, kb: 2 }, { z: 10.3, w: 0.2, top: 1.18, mid: 1.0, bot: 0.9, kt: 2, kb: 2 }], green);
    b.blob(0.56, 0.6, 0.62, 'glass', 0, 0.3, 19.95); // rear turret
    b.facets([...pane(body, 6.9, 7.3, 1.25, 1.5), ...pane(body, 12.4, 12.8, 1.25, 1.5)], WINDOW);
    // Grand Slam: ten tons, hanging half out of the bay.
    const slam = (dz: number, r: number) => ({ z: 4.4 + dz, w: r, top: -1.25 + r, mid: -1.25, bot: -1.25 - r, kt: 2, kb: 2 });
    b.fairing([slam(0, 0.03), slam(0.5, 0.3), slam(1.6, 0.56), slam(3.0, 0.58), slam(4.6, 0.42), slam(6.9, 0.12)], 0x6d7a5c);
    for (const [w, h] of [[1.1, 0.04], [0.04, 1.1]]) b.box(w, h, 0.8, 0x6d7a5c, 0, -1.25, 10.7);
    b.strut(V(0, 1.7, 5.2), V(0, 2.5, 5.3), 0.035, green, 2);
    for (const s of [-1, 1] as const) {
      b.wire(V(0, 2.48, 5.3), V(s * FIN, 2.5, 18.0));
      b.rod(0.045, 1.1, 'gun', 'z', s * 0.2, 0.62, -0.35);
      b.rod(0.045, 1.1, 'gun', 'z', s * 0.18, 1.45, 8.5);
      for (const y of [0.15, 0.45]) b.rod(0.04, 1.0, 'gun', 'z', s * 0.28, y, 20.7);
      b.on(s);
      merlinPod(b, s * IN, engineY(IN), nose(IN), 7.6, night);
      merlinPod(b, s * OUT, engineY(OUT), nose(OUT), 5.6, night);
      b.on(0);
    }
  },
};
