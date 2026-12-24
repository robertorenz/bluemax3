import { type Airframe } from './assemble';
import { V, ribsAt, sections } from './kit';
import { pane, seams, tapered } from './parts';

/**
 * Boeing B-17G Flying Fortress (1943): 31.6 m span, 22.7 m long. Four turbo-
 * charged Cyclones, thirteen guns, and the great sweeping dorsal fin, in bare
 * metal with the red bands and Triangle L of the 381st Bomb Group.
 */
const POST = 20.4;
const METAL = { c: '#c3c8cb', r: 0.36, m: 0.55 };
const RED = '#a92f25', DARK = '#23262a', GLARE = '#58614a';
const red = 0xa92f25, WINDOW = 0x1b2329, silver = 0xc3c9cd, shade = 0xb3babf;
const body = sections([
  { z: 0, w: 0.12, top: 0.0, mid: -0.12, bot: -0.24, kt: 2, kb: 2 },
  { z: 0.35, w: 0.6, top: 0.44, mid: -0.12, bot: -0.68, kt: 2, kb: 2 },
  { z: 1.2, w: 0.95, top: 0.8, mid: -0.08, bot: -1.02, kt: 2, kb: 2 },
  { z: 2.7, w: 1.12, top: 1.06, mid: 0, bot: -1.2, kt: 2, kb: 2 },
  { z: 3.5, w: 1.15, top: 1.72, mid: 0, bot: -1.25, kt: 2.3, kb: 2 },
  { z: 5.0, w: 1.16, top: 1.74, mid: 0, bot: -1.28, kt: 2.2, kb: 2 },
  { z: 6.6, w: 1.16, top: 1.36, mid: 0, bot: -1.28, kt: 2, kb: 2 },
  { z: 11.5, w: 1.12, top: 1.26, mid: 0, bot: -1.2, kt: 2, kb: 2 },
  { z: 15.5, w: 0.82, top: 1.06, mid: 0.1, bot: -0.76, kt: 2, kb: 2 },
  { z: 19.0, w: 0.5, top: 0.86, mid: 0.24, bot: -0.3, kt: 2, kb: 2 },
  { z: POST, w: 0.42, top: 0.78, mid: 0.28, bot: -0.14, kt: 2, kb: 2 },
]);
const W = tapered({ root: 5.8, tipChord: 2.3, tip: 15.8, last: 14.2, sweep: 0.15, round: 0.45 });
const LE = 5.1, Y = -0.72, RISE = 0.08, IN = 4.0, OUT = 8.2;
const wingY = (x: number): number => Y + x * RISE;
const noseOf = (x: number): number => LE + x * 0.15 - 2.0;

export const B17: Airframe = {
  key: 'b17', insignia: 'star43', scale: 0.46, offset: V(0, 1.32, -4.75), body, post: POST, metal: [0, 1.3], girth: 2.6, flex: true, sealed: true,
  wings: [{
    ...W, y: Y, le: LE, rise: RISE, thick: 0.15, camber: 0.012, spars: [0.28, 0.66], ribs: ribsAt(0, 14.2, 0.9), taut: true, split: true,
    aileron: { x0: 9.4, x1: 14.2, chord: 0.75 }, top: { x: 11.3, f: 0.46, r: 1.0 }, under: { x: 11.3, f: 0.46, r: 1.0 }, sheet: 2048,
  }],
  cockpit: { z: 4, half: 0.4, width: 0.3 },
  tail: {
    hingeZ: 19.0, y: 0.5, rudderY: 0.75, post: 19.9, thick: 0.2,
    stab: [[0.05, 16.4, 1], [3.2, 17.0], [5.6, 17.7], [6.4, 18.25], [6.55, 18.97, 1], [0.05, 18.97, 1]],
    elev: [[0.4, 19.03, 1], [6.55, 19.03, 1], [6.2, 19.6], [4.4, 19.95], [1.8, 20.15], [0.7, 20.05, 1]],
    fin: [[11.6, 1.1, 1], [14.6, 1.6], [16.6, 2.5], [17.9, 3.75], [18.9, 4.7], [19.5, 4.95], [19.87, 4.98, 1], [19.87, 0.6, 1]],
    rudder: [[19.93, 0.8, 1], [19.93, 4.98, 1], [20.5, 4.85], [21.1, 4.3], [21.45, 3.2], [21.4, 1.9], [21.2, 0.85, 1]],
  },
  side: { z: 14.4, y: 0.1, r: 0.55 },
  retract: { x: IN, y: -2.95, z: 5.9, r: 0.68, top: -0.8, door: shade, leg: 0.13, third: { y: -1.3, z: 17.0, r: 0.33, top: -0.3 } },
  muzzles: [V(-0.22, -1.28, 0.1), V(0.22, -1.28, 0.1), V(-0.2, 2.05, 4.2), V(0.2, 2.05, 4.2)],
  prop: { radius: 1.77, z: noseOf(IN) - 0.35, x: IN, y: wingY(IN) + 0.1, outer: { x: OUT, y: wingY(OUT) + 0.1, z: noseOf(OUT) - 0.35 }, blades: 3, tip: 0xc9a227 },
  paint: {
    seed: 381, tape: ['#c3c8cb', '#c3c8cb'],
    top: (r, w) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(13.6, 1); c.lineTo(17, 1); c.lineTo(17, -8); c.lineTo(13.6, -8); }, { c: RED, r: 0.5, m: 0 });
      const at = (x: number, f: number): number => -(w.lead(x) + (w.trail(x) - w.lead(x)) * f);
      r.line((c) => { for (let x = 0.5; x < 13.5; x += 1) c.lineTo(x, at(x, 0.015)); }, 0.34, { c: '#33363a', r: 0.8, m: 0 }); // de-icing boots
    },
    under: (r) => { r.base(METAL); r.rect(13.6, -8, 17, 1, { c: RED, r: 0.5, m: 0 }); },
    flank: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(1.2, 0.75); c.lineTo(3.0, 1.0); c.lineTo(3.0, 4); c.lineTo(1.2, 4); }, { c: GLARE, r: 0.75, m: 0 });
      seams(r, [2.7, 5.2, 6.8, 8.7, 10.6, 12.4, 15.6, 17.4, 19], [0.62, -0.75]);
      r.text('VE', 11.1, -0.25, 0.8, DARK);
      r.text('N', 15.75, -0.12, 0.8, DARK);
      r.text('BLUE MAX', 1.55, -0.62, 0.32, RED);
      for (const z of [8.9, 9.8]) r.rect(z, 0.42, z + 0.42, 0.78, { c: '#1b2329', r: 0.25, m: 0 });
    },
    metal: (r) => { // plexiglass nose with its ribs
      r.base({ c: '#8fb0bd', r: 0.12, m: 0.2 });
      for (const v of [-0.75, 0, 0.75]) r.line((c) => { c.moveTo(0, v); c.lineTo(1.3, v); }, 0.035, { c: '#d3d7da' });
      r.line((c) => { c.moveTo(0.42, -3); c.lineTo(0.42, 3); }, 0.035, { c: '#d3d7da' });
      r.rect(1.2, -3, 1.5, 3, { c: '#c3c8cb', r: 0.36, m: 0.55 });
    },
    vert: (r) => {
      r.base(METAL);
      r.fill((c) => { c.moveTo(16.2, 1.75); c.lineTo(23, 1.75); c.lineTo(23, 2.75); c.lineTo(16.2, 2.75); }, { c: RED, r: 0.5, m: 0 });
      r.fill((c) => { c.moveTo(18.35, 3.0); c.lineTo(19.8, 3.0); c.lineTo(19.075, 4.35); c.closePath(); }, { c: DARK, r: 0.5, m: 0 });
      r.text('L', 18.93, 3.12, 0.6, '#e9e6dc');
      r.text('297849', 17.75, 1.95, 0.55, '#e9e6dc');
    },
    horiz: (r) => { r.base(METAL); seams(r, [2, 4], []); },
  },
  low: {
    hull: [[0, 0x9dbcc8], [1.2, silver], [2.7, silver], [3.5, shade], [5, silver], [6.6, shade], [11.5, silver], [15.5, shade]], belly: shade,
    wing: [silver, 0xbac1c5], under: shade, tailplane: silver, fin: silver, rudder: [red],
  },
  fit: (b) => {
    // Flight-deck glazing, cheek and waist windows.
    b.facets([
      ...pane(body, 2.86, 3.4, 0.05, 0.5), ...pane(body, 2.9, 3.42, 0.56, 0.95),
      ...pane(body, 3.6, 4.1, 0.86, 1.14), ...pane(body, 4.2, 4.8, 0.86, 1.14),
      ...pane(body, 1.75, 2.35, 1.3, 1.62), ...pane(body, 12.7, 13.7, 1.0, 1.4),
    ], WINDOW);
    b.blob(0.44, 0.32, 0.55, shade, 0, -1.2, 1.3); // chin turret
    b.blob(0.52, 0.42, 0.52, 'glass', 0, 1.82, 5.35); // top turret on its ring
    b.rod(0.55, 0.16, 'alu', 'y', 0, 1.66, 5.35);
    b.blob(0.56, 0.56, 0.56, shade, 0, -1.45, 10.3); // ball turret
    b.rod(0.2, 0.05, WINDOW, 'z', 0, -1.55, 9.76);
    b.fairing([ // tail gunner
      { z: 20.1, w: 0.42, top: 0.95, mid: 0.4, bot: -0.12, kt: 2.4, kb: 2.2 }, { z: 21.3, w: 0.38, top: 0.86, mid: 0.4, bot: 0.02, kt: 2.4, kb: 2.2 }, { z: 21.75, w: 0.24, top: 0.68, mid: 0.4, bot: 0.16, kt: 2.2, kb: 2.2 },
    ], shade);
    b.box(0.5, 0.28, 0.3, WINDOW, 0, 0.72, 21.35);
    for (const s of [-1, 1] as const) {
      b.rod(0.045, 1.2, 'gun', 'z', s * 0.2, -1.28, 0.65);
      b.rod(0.045, 1.3, 'gun', 'z', s * 0.2, 1.95, 4.65);
      b.rod(0.045, 1.0, 'gun', 'z', s * 0.24, -1.6, 9.5);
      b.rod(0.045, 1.1, 'gun', 'z', s * 0.12, 0.35, 22.2);
      b.strut(V(s * 0.95, 0.1, 13.2), V(s * 2.0, 0.05, 13.0), 0.05, 'gun');
      b.strut(V(s * 0.85, 0.2, 2.0), V(s * 1.35, 0.15, 1.2), 0.045, 'gun');
      b.on(s);
      for (const x of [IN, OUT]) {
        const y = wingY(x) + 0.1, z = noseOf(x);
        const ring = (dz: number, r: number, drop = 0) => ({ z: z + dz, w: r, top: y + r - drop, mid: y - drop / 2, bot: y - r, kt: 2, kb: 2 });
        b.fairing([ring(0, 0.6), ring(0.22, 0.69), ring(1.0, 0.71), ring(1.12, 0.64), ring(2.6, 0.6), ring(4.4, 0.42, 0.1), ring(5.6, 0.08, 0.1)], silver, s * x);
        b.rod(0.62, 0.1, shade, 'z', s * x, y, z + 0.03, 0.58);
        b.rod(0.53, 0.03, 'inside', 'z', s * x, y, z - 0.02);
        for (let i = 0; i < 9; i++) { // cylinders behind the propeller
          const a = (i * Math.PI * 2) / 9;
          b.rod(0.1, 0.05, 'cylinder', 'z', s * x + 0.35 * Math.cos(a), y + 0.35 * Math.sin(a), z - 0.04);
        }
        b.blob(0.19, 0.19, 0.24, 'steel', s * x, y, z - 0.08);
        b.rod(0.25, 0.08, 'copper', 'y', s * x, y - 0.62, z + 3.5); // turbo-supercharger
        b.flame(s * x + 0.2, y - 0.66, z + 3.6, 0.8, 0.09);
      }
      b.on(0);
    }
    b.strut(V(0, 1.35, 7.4), V(0, 2.1, 7.5), 0.035, shade, 2);
    b.wire(V(0, 2.08, 7.5), V(0, 4.9, 19.4));
  },
};
