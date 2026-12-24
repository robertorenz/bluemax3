import { belly, camo, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, seams, spinner, tapered } from './parts';

/**
 * Heinkel He 111H (1939): 22.6 m span, 16.4 m long. Stepless glasshouse nose,
 * broad tapering wing with two Jumos, rounded tail, and guns above and below.
 */
const POST = 15.2, ENG = 2.75, Y = -0.4, RISE = 0.095, LE = 3.9;
const DARK = '#5d6f57', MID = '#7c8b72', SKY = '#a9bfc8', YELLOW = '#dfb22f';
const dark = 0x64775d, mid = 0x82917a, sky = 0xadc3cb, yellow = 0xdfb22f, WINDOW = 0x1b2329;
const body = sections([
  { z: 0, w: 0.16, top: 0.05, mid: -0.12, bot: -0.3, kt: 2, kb: 2 },
  { z: 0.35, w: 0.52, top: 0.36, mid: -0.12, bot: -0.62, kt: 2, kb: 2 },
  { z: 1.2, w: 0.8, top: 0.72, mid: -0.08, bot: -0.9, kt: 2, kb: 2 },
  { z: 2.6, w: 0.94, top: 1.05, mid: 0, bot: -1.02, kt: 2, kb: 2.1 },
  { z: 4.6, w: 0.98, top: 1.1, mid: 0, bot: -1.02, kt: 2.1, kb: 2.2 },
  { z: 8.2, w: 0.92, top: 1.04, mid: 0, bot: -0.92, kt: 2.1, kb: 2.1 },
  { z: 11.5, w: 0.6, top: 0.82, mid: 0.08, bot: -0.5, kt: 2, kb: 2 },
  { z: POST, w: 0.1, top: 0.52, mid: 0.24, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 4.9, tipChord: 1.7, tip: 11.3, last: 9.8, sweep: 0.15, round: 0.42 });
const wingY = (x: number): number => Y + x * RISE;

export const HE111: Airframe = {
  key: 'he111', insignia: 'balken', scale: 0.62, offset: V(0, 1.18, -4.75), body, post: POST, metal: [0, 2.3], girth: 1.95, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 9.8, 0.7), taut: true,
    aileron: { x0: 6.2, x1: 9.8, chord: 0.6 }, top: { x: 7.9, f: 0.46, r: 0.85 }, under: { x: 7.9, f: 0.46, r: 0.95 }, sheet: 2048,
  }],
  cockpit: { z: 2, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 14.35, y: 0.45, rudderY: 0.35, post: 14.75, thick: 0.14,
    stab: [[0.05, 12.4, 1], [1.9, 12.75], [3.1, 13.35], [3.7, 13.95], [3.8, 14.33, 1], [0.05, 14.33, 1]],
    elev: [[0.1, 14.37, 1], [3.8, 14.37, 1], [3.5, 14.9], [2.4, 15.3], [1.0, 15.4], [0.3, 15.2, 1]],
    fin: [[11.6, 0.72, 1], [12.9, 1.35], [13.7, 2.2], [14.25, 2.7], [14.73, 2.85, 1], [14.73, 0.3, 1]],
    rudder: [[14.77, 0.2, 1], [14.77, 2.85, 1], [15.3, 2.68], [15.85, 2.05], [16.05, 1.2], [15.9, 0.5], [15.4, 0.15]],
  },
  side: { z: 9.9, y: 0.1, r: 0.55 },
  retract: { x: ENG, y: -1.95, z: 4.7, r: 0.56, top: -0.5, door: sky, leg: 0.09, third: { y: -0.75, z: 13.2, r: 0.22, top: 0 } },
  muzzles: [V(0.15, -0.2, -0.5), V(0, 1.55, 6.0)],
  prop: { radius: 1.75, z: 1.35, x: ENG, y: wingY(ENG), blades: 3, tip: yellow },
  paint: {
    seed: 111, tape: [DARK, SKY],
    top: (r) => { camo(r, [DARK, MID], 2.4, 0.6, 1); r.rect(10.2, -9, 13, 2, { c: YELLOW }); },
    under: (r) => { r.base({ c: SKY, r: 0.6 }); r.rect(10.2, -9, 13, 2, { c: YELLOW }); },
    flank: (r) => {
      camo(r, [DARK, MID], 2.4, 0.6, 1);
      belly(r, body, SKY, 0.35);
      seams(r, [3.4, 5.0, 6.6, 8.4, 11.2, 12.8], [0.5]);
      r.text('A1', 8.35, 0.5, 0.62, '#1b1c1e'); r.text('D', 10.75, -0.12, 0.66, YELLOW); r.text('N', 11.45, -0.1, 0.62, '#1b1c1e');
      r.rect(12.5, -1.2, 13.0, 1.6, { c: YELLOW });
    },
    metal: (r) => { // the glasshouse and its framing
      r.base({ c: '#86a8b6', r: 0.12, m: 0.2 });
      const bar = { c: DARK, r: 0.6 };
      for (const v of [-1.1, -0.6, -0.15, 0.3, 0.75, 1.2]) r.line((c) => { c.moveTo(0, v * 0.5); c.lineTo(1.2, v); c.lineTo(2.3, v * 1.08); }, 0.045, bar);
      for (const u of [0.35, 0.95, 1.6]) r.line((c) => { c.moveTo(u, -3); c.lineTo(u, 3); }, 0.045, bar);
      r.rect(2.15, -3, 2.6, 3, bar);
      r.fill((c) => { c.moveTo(0.9, -0.62); c.lineTo(2.4, -0.62); c.lineTo(2.4, -3); c.lineTo(0.9, -3); }, { c: SKY, r: 0.6 });
    },
    vert: (r) => { camo(r, [DARK, MID], 1.8, 0.5, 1); r.rect(14.75, -1, 17, 3.2, { c: MID }); },
    horiz: (r) => camo(r, [DARK, MID], 1.8, 0.5, 1),
  },
  low: {
    hull: [[0, 0x93b3c0], [1.2, 0x86a8b6], [2.3, dark], [4.6, mid], [6.8, dark], [8.6, mid], [11.4, dark], [12.4, yellow], [13.0, mid]], belly: sky,
    wing: [dark, mid], under: sky, tailplane: dark, fin: mid, rudder: [dark],
  },
  fit: (b) => {
    b.facets([...pane(body, 6.9, 7.5, 1.15, 1.42), ...pane(body, 7.7, 8.3, 1.15, 1.42)], WINDOW);
    b.blob(0.42, 0.44, 0.95, 'glass', 0, 1.1, 6.2); // dorsal gunner
    b.strut(V(0, 1.45, 6.6), V(0, 1.62, 7.7), 0.04, 'gun');
    b.rod(0.04, 0.9, 'gun', 'z', 0.15, -0.2, -0.2);
    b.fairing([ // the "bola" under the belly
      { z: 4.4, w: 0.12, top: -0.8, mid: -0.95, bot: -1.05, kt: 2, kb: 2 }, { z: 5.2, w: 0.46, top: -0.7, mid: -1.0, bot: -1.42, kt: 2.4, kb: 2.4 },
      { z: 7.4, w: 0.44, top: -0.7, mid: -0.98, bot: -1.38, kt: 2.4, kb: 2.4 }, { z: 8.6, w: 0.1, top: -0.7, mid: -0.82, bot: -0.92, kt: 2, kb: 2 },
    ], sky);
    b.strut(V(0, -1.2, 7.9), V(0, -1.32, 8.9), 0.035, 'gun');
    b.strut(V(0, 1.05, 4.2), V(0, 1.85, 4.3), 0.03, dark, 2);
    b.wire(V(0, 1.82, 4.3), V(0, 2.8, 14.4));
    for (const p of b.props) b.turned(spinner(0.4, 0.8, 0.25), mid, 0, p);
    for (const s of [-1, 1] as const) {
      const x = s * ENG, y = wingY(ENG);
      b.on(s);
      const n = (z: number, w: number, top: number, bot: number) => ({ z, w, top: y + top, mid: y, bot: y - bot, kt: 2.2, kb: 2.4 });
      b.fairing([n(1.55, 0.4, 0.4, 0.42), n(2.3, 0.5, 0.5, 0.74), n(3.6, 0.56, 0.56, 0.86), n(5.4, 0.52, 0.5, 0.72), n(7.6, 0.3, 0.26, 0.4), n(9.2, 0.04, 0.02, 0.1)], mid, x);
      b.box(0.68, 0.36, 0.03, 'inside', x, y - 0.5, 2.0);
      for (const q of [-1, 1]) {
        for (let i = 0; i < 6; i++) b.strut(V(x + q * 0.44, y + 0.2, 2.2 + i * 0.22), V(x + q * 0.56, y + 0.18, 2.34 + i * 0.22), 0.04, 0x4a3c32, 1.4);
        b.flame(x + q * 0.6, y + 0.18, 3.6, 0.5, 0.06);
      }
      b.on(0);
      b.box(0.5, 0.06, 0.05, dark, s * 0.45, 0.62, 2.35); // cabin roof rail
    }
  },
};
