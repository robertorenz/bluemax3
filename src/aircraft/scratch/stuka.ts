import { belly, camo, panels, type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { exhausts, spinner, tapered } from './parts';

/**
 * Junkers Ju 87B Stuka (1938): 13.8 m span, 11.1 m long. Cranked wing with
 * the slotted "double wing" flaps behind it, trousered legs carrying the wind-
 * driven sirens, and the yellow nose, tips and rudder of the Balkan campaign.
 */
const POST = 10.1, KNEE = 2.15, LEG = 2.05;
const DARK = '#5a6e50', MID = '#75866a', SKY = '#a9c0c8', YELLOW = '#e0b32e';
const dark = 0x61775a, mid = 0x7a8c6e, sky = 0xadc4cc, yellow = 0xe0b32e;
const body = sections([
  { z: 0, w: 0.36, top: 0.36, mid: 0, bot: -0.42, kt: 2, kb: 2 },
  { z: 0.5, w: 0.44, top: 0.42, mid: 0, bot: -0.78, kt: 2.2, kb: 2.5 },
  { z: 1.7, w: 0.5, top: 0.5, mid: 0, bot: -0.88, kt: 2.3, kb: 2.6 },
  { z: 2.8, w: 0.55, top: 0.62, mid: 0, bot: -0.74, kt: 2.3, kb: 2.6 },
  { z: 4.4, w: 0.56, top: 0.74, mid: 0, bot: -0.68, kt: 2.2, kb: 2.5 },
  { z: 6.2, w: 0.48, top: 0.68, mid: 0.02, bot: -0.54, kt: 2.1, kb: 2.3 },
  { z: 8.2, w: 0.28, top: 0.5, mid: 0.08, bot: -0.28, kt: 2, kb: 2 },
  { z: POST, w: 0.06, top: 0.36, mid: 0.16, bot: 0, kt: 2, kb: 2 },
]);
const W = tapered({ root: 2.9, tipChord: 1.55, tip: 6.9, last: 6.55, sweep: 0.07, round: 0.2 });
const RISE = 0.13;
const bend = (x: number): number => -0.34 * (KNEE + x - Math.sqrt((x - KNEE) ** 2 + 0.03)) / 2;
const wingY = (x: number): number => -0.36 + x * RISE + bend(x);

export const STUKA: Airframe = {
  key: 'stuka', insignia: 'balken', scale: 0.88, offset: V(0, 1.5, -4.1), body, post: POST, metal: [0, 1.75], girth: 1.35, flex: true,
  wings: [{
    ...W, y: -0.36, le: 2.35, rise: RISE, bend, thick: 0.15, camber: 0.014, spars: [0.28, 0.66], ribs: ribsAt(0, 6.55, 0.42), taut: true, cuts: [1.2, 1.8, KNEE, 2.55],
    top: { x: 5.1, f: 0.48, r: 0.6 }, under: { x: 5.1, f: 0.48, r: 0.62 }, sheet: 2048,
  }],
  cockpit: { z: 3.75, half: 0.45, width: 0.32, depth: 0.85 },
  crew: [{ z: 5.35, half: 0.42, width: 0.3, depth: 0.8 }],
  canopy: {
    frame: dark, frames: [3.15, 3.35, 3.85, 4.35, 4.8, 5.2, 5.6],
    keys: [
      { z: 2.8, w: 0.22, top: 0.66, mid: 0.52, bot: 0.48, kt: 3, kb: 2 }, { z: 3.2, w: 0.36, top: 1.12, mid: 0.52, bot: 0.48, kt: 3, kb: 2 },
      { z: 3.8, w: 0.39, top: 1.26, mid: 0.54, bot: 0.5, kt: 2.6, kb: 2 }, { z: 5.2, w: 0.37, top: 1.18, mid: 0.54, bot: 0.5, kt: 2.4, kb: 2 },
      { z: 6.05, w: 0.24, top: 0.86, mid: 0.54, bot: 0.5, kt: 2.2, kb: 2 },
    ],
  },
  tail: {
    hingeZ: 9.55, y: 0.36, rudderY: 0.18,
    stab: [[0.03, 8.3, 1], [2.35, 8.55, 1], [2.45, 8.7], [2.45, 9.538, 1], [0.03, 9.538, 1]],
    elev: [[0.05, 9.562, 1], [2.45, 9.562, 1], [2.42, 10.05], [2.3, 10.15], [0.6, 10.3], [0.15, 10.15, 1]],
    fin: [[8.0, 0.45, 1], [9.0, 1.3], [9.45, 1.75], [9.7, 1.85, 1], [POST - 0.012, 1.85, 1], [POST - 0.012, 0.1, 1]],
    rudder: [[POST + 0.012, 0, 1], [POST + 0.012, 1.85, 1], [POST + 0.5, 1.8], [POST + 0.72, 1.55], [POST + 0.78, 0.6], [POST + 0.66, 0.1], [POST + 0.4, 0]],
  },
  muzzles: [V(-2.75, wingY(2.75), 2.2), V(2.75, wingY(2.75), 2.2)],
  prop: { radius: 1.68, z: -0.2, blades: 3, tip: yellow },
  side: { z: 7.15, y: 0.06, r: 0.38 },
  paint: {
    seed: 87, tape: [DARK, SKY],
    top: (r) => { camo(r, [DARK, MID], 1.7, 0.6, 2); r.rect(6.1, -9, 8, 2, { c: YELLOW }); },
    under: (r) => { r.base({ c: SKY, r: 0.6 }); r.rect(6.1, -9, 8, 2, { c: YELLOW }); },
    flank: (r) => {
      camo(r, [DARK, MID], 1.7, 0.6, 2);
      belly(r, body, SKY, 0.24);
      panels(r, [2.6, 3.0, 4.6, 6.0, 7.6, 8.8], [-0.12, 0.3]);
      r.text('T6', 5.95, -0.1, 0.42, '#1b1c1e'); r.text('A', 7.62, -0.06, 0.4, YELLOW); r.text('H', 8.0, -0.04, 0.38, '#1b1c1e');
      r.rect(8.5, -0.7, 8.82, 1, { c: YELLOW });
      r.stain(1.9, 0.1, 2.0, -0.05, 0.14, '26,22,16', 0.5);
    },
    metal: (r) => { r.base({ c: YELLOW, r: 0.5 }); panels(r, [0.5, 1.7], [0.2]); r.fill((c) => { c.moveTo(0, 0.3); c.lineTo(2, 0.42); c.lineTo(2, 2); c.lineTo(0, 2); }, { c: DARK }); },
    vert: (r) => { r.base({ c: MID, r: 0.6 }); r.rect(POST, -0.4, 12, 3, { c: YELLOW }); },
    horiz: (r) => camo(r, [DARK, MID], 1.3, 0.5, 2),
  },
  low: {
    hull: [[0, yellow], [1.75, dark], [2.9, mid], [4.4, dark], [6.2, mid], [7.9, dark], [8.5, yellow], [8.85, mid]], belly: sky,
    wing: [dark, mid], under: sky, tailplane: dark, fin: mid, rudder: [yellow],
  },
  fit: (b) => {
    b.turned(spinner(0.36, 0.7, 0.2), dark, 0, b.props[0]);
    exhausts(b, 0.75, 6, 0.19, (z) => 0.43 + z * 0.02, 0.16);
    b.box(0.6, 0.5, 0.02, 'inside', 0, -0.5, 0.4); // radiator bath
    for (let i = 0; i < 5; i++) b.box(0.62, 0.018, 0.05, 'alu', 0, -0.68 + i * 0.09, 0.385);
    // Half-ton bomb on its swinging crutch.
    b.blob(0.24, 0.24, 0.85, 0x4b5648, 0, -1.06, 3.5);
    for (const [w, h] of [[0.52, 0.02], [0.02, 0.52]]) b.box(w, h, 0.36, 0x4b5648, 0, -1.06, 4.3);
    b.strut(V(0, 1.1, 5.6), V(0, 1.24, 6.75), 0.03, 'gun'); // rear gunner's MG 15
    b.strut(V(0, 1.2, 4.55), V(0, 1.75, 4.65), 0.018, dark, 1.8);
    b.wire(V(0, 1.73, 4.65), V(0, 1.85, 9.9));
    for (const s of [-1, 1] as const) {
      const g = s * LEG, top = wingY(LEG);
      b.fairing([ // trouser and spat
        { z: 2.45, w: 0.05, top: top - 0.1, mid: -1.1, bot: -1.5, kt: 2.5, kb: 2 }, { z: 2.75, w: 0.2, top: top + 0.02, mid: -1.2, bot: -1.72, kt: 3, kb: 2.2 },
        { z: 3.35, w: 0.22, top: top + 0.02, mid: -1.25, bot: -1.78, kt: 3, kb: 2.2 }, { z: 4.05, w: 0.05, top: top - 0.15, mid: -1.2, bot: -1.5, kt: 2.5, kb: 2 },
      ], dark, g);
      b.wheel(g, -1.66, 3.05, 0.4, 0x7a7d80);
      // The "Jericho trumpet": a small siren airscrew on the front of each leg.
      b.rod(0.05, 0.3, 'steel', 'z', g, -0.92, 2.4);
      b.box(0.52, 0.06, 0.03, 'ash', g, -0.92, 2.24);
      b.strut(V(s * 0.22, 0.05, 9.0), V(s * 1.5, 0.34, 9.0), 0.03, dark, 2.4);
      b.on(s);
      b.rod(0.03, 0.5, 'gun', 'z', s * 2.75, wingY(2.75), 2.5);
      for (const [x0, x1] of [[0.75, 2.0], [2.35, 4.4], [4.5, 6.4]]) { // flaps and ailerons hung clear of the trailing edge
        const p = b.at(0, s, x0, 1, false), q = b.at(0, s, x1, 1, false);
        b.strut(V(p.x, p.y - 0.1, p.z + 0.1), V(q.x, q.y - 0.1, q.z + 0.1), 0.03, x0 > 4 ? mid : dark, 9);
      }
      const p = b.at(0, s, 3.0, 0.24, false), q = b.at(0, s, 4.7, 0.24, false); // dive brake
      b.strut(V(p.x, p.y - 0.16, p.z), V(q.x, q.y - 0.16, q.z), 0.045, 'steel', 1.6);
      for (const x of [3.5, 4.1]) {
        const c = b.at(0, s, x, 0.45, false);
        b.blob(0.11, 0.11, 0.5, 0x4b5648, c.x, c.y - 0.2, c.z);
        b.box(0.24, 0.02, 0.18, 0x4b5648, c.x, c.y - 0.2, c.z + 0.48);
      }
      b.on(0);
    }
  },
};
