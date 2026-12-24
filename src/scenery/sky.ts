import * as THREE from 'three';
import { P } from '../palette';
import { world } from './materials';
import { canvasTexture, noiseTexture } from './textures';

const uniforms = {
  top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
  sunDir: world.uSunDir, sunCol: world.uSunCol, uTime: world.uTime,
  glow: { value: 1 }, night: { value: 0 }, storm: { value: 0 },
  /** Height of the far mountains, and how much of the left horizon is open sea. */
  ridge: { value: 1 }, sea: { value: 0 },
  uNoise: { value: null as THREE.Texture | null },
};

/** Sky dome: haze, sun or moon, stars, high cloud and distant mountains. It always surrounds the camera. */
export function makeSky(): THREE.Mesh {
  uniforms.uNoise.value = noiseTexture();
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); }`,
    fragmentShader: `varying vec3 vDir;
      uniform vec3 top, mid, hor, sunDir, sunCol; uniform float glow, night, storm, ridge, sea, uTime; uniform sampler2D uNoise;
      float hash(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.2, h));
        c = mix(c, top, smoothstep(0.1, 0.7, h));
        float s = max(dot(d, normalize(sunDir)), 0.0);
        c += sunCol * glow * (pow(s, 6.0) * 0.16 + pow(s, 60.0) * 0.34 + smoothstep(0.99905, 0.9994, s) * 1.4);
        // Stars and moon
        vec3 q = d * 210.0; vec3 id = floor(q);
        float star = step(0.988, hash(id)) * smoothstep(0.4, 0.05, length(fract(q) - 0.5));
        c += vec3(0.8, 0.88, 1.0) * star * night * smoothstep(0.02, 0.15, h) * (1.0 - storm);
        float m = dot(d, normalize(vec3(-0.3, 0.17, -0.94)));
        float mark = textureLod(uNoise, d.xy * 3.0, 0.0).b;
        c += night * (1.0 - storm) * vec3(0.95, 0.95, 0.88) * (smoothstep(0.99962, 0.99972, m) * (0.55 + mark * 0.5) + pow(max(m, 0.0), 400.0) * 0.16);
        // High thin cloud
        vec2 uv = d.xz / (max(h, 0.0) + 0.14);
        float n = texture2D(uNoise, uv * vec2(0.05, 0.13) + uTime * 0.0006).r * 0.65 + texture2D(uNoise, uv * vec2(0.16, 0.3)).b * 0.35;
        c = mix(c, mix(hor, vec3(1.0), 0.45 * (1.0 - night)), smoothstep(0.5, 0.8, n) * smoothstep(0.03, 0.22, h) * 0.55);
        // Two ranges of distant mountains sinking into the haze
        float a = atan(d.x, -d.z);
        float land = 1.0 - sea * smoothstep(0.12, -0.12, a);
        for (int i = 0; i < 2; i++) {
          float f = float(i);
          float r = textureLod(uNoise, vec2(a * (0.21 + f * 0.13) + f * 0.4, 0.31 + f * 0.27), 0.0).r;
          float peaks = textureLod(uNoise, vec2(a * (0.55 + f * 0.3), f * 0.5 + 0.1), 0.0).r;
          r += (0.5 - abs(peaks - 0.5) * 2.4) * 0.34 + (textureLod(uNoise, vec2(a * 1.7, 0.7 + f * 0.2), 0.0).b - 0.5) * 0.1;
          float y = (0.012 + max(r - 0.34, 0.0) * (0.17 - f * 0.09)) * ridge * land - 0.02 * (1.0 - land);
          vec3 rock = mix(hor, mid * vec3(0.46, 0.55, 0.62), 0.34 + f * 0.2);
          rock *= 1.0 + (textureLod(uNoise, vec2(a * 2.1 + h * 5.0, h * 4.0), 0.0).b - 0.5) * 0.14;
          rock = mix(rock, hor, smoothstep(0.07 - f * 0.02, -0.004, h));
          c = mix(c, rock, (1.0 - smoothstep(y - 0.0009, y + 0.0009, h)) * step(0.001, y));
        }
        c = mix(c, hor, smoothstep(0.0, -0.02, h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  return dome;
}

/** Light and shadow through the day; the light swings low ahead at dusk and dawn, with the moon between. */
const KEYS: [number, number, number, number][] = [
  [0, 0.43, 0.8, 0.43], [0.34, 0.43, 0.8, 0.43], [0.41, 0.6, 0.36, -0.55], [0.45, 0.36, 0.1, -0.93], [0.5, 0.34, 0, -0.94], [0.55, -0.35, 0.75, -0.5],
  [0.85, -0.35, 0.75, -0.5], [0.9, -0.34, 0, -0.94], [0.95, -0.36, 0.1, -0.93], [0.98, -0.2, 0.5, -0.5], [1, 0.43, 0.8, 0.43],
];
export function sunDirection(cycle: number, out: THREE.Vector3): THREE.Vector3 {
  let i = 1;
  while (KEYS[i][0] < cycle) i++;
  const a = KEYS[i - 1], b = KEYS[i], t = (cycle - a[0]) / (b[0] - a[0]);
  return out.set(a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t).normalize();
}

const C = (v: THREE.ColorRepresentation): THREE.Color => new THREE.Color(v);
const NIGHT = { top: C('#070d1a'), mid: C('#101c2e'), hor: C('#1b2836') };
const STORM = { top: C('#38434f'), mid: C('#5a6570'), hor: C('#6b7683') };
const DAY = { top: C(P.skyTop), mid: C(P.skyMid), hor: C(P.fog) };
const DUSK = { top: C('#2f527c'), mid: C('#8fa3ae'), hor: C('#f2a860') };

/** Colour the sky for storm w, daylight d and dusk warmth, and match the haze to its horizon. */
export function paintSky(w: number, d: number, dusk: number, fog: THREE.Fog): void {
  for (const k of ['top', 'mid', 'hor'] as const) {
    uniforms[k].value.copy(DAY[k]).lerp(NIGHT[k], 1 - d).lerp(DUSK[k], dusk * 0.9).lerp(STORM[k].clone().multiplyScalar(0.18 + 0.82 * d), w);
  }
  uniforms.glow.value = (1 - w) * Math.max(d, dusk);
  uniforms.night.value = Math.max(0, 1 - d * 2);
  uniforms.storm.value = w;
  world.uSky.value.copy(uniforms.mid.value);
  world.uSunCol.value.set(0xfff2dd).lerp(C(0xff8a45), dusk * 0.8).multiplyScalar((1 - w * 0.9) * (0.12 + 0.88 * d));
  fog.color.copy(uniforms.hor.value);
}

export function setHorizon(ridge: number, sea: number): void {
  uniforms.ridge.value = ridge;
  uniforms.sea.value = sea;
}

let smokeTex: THREE.Texture | null = null;

/** One soft puff of smoke. */
export function makeSmoke(shade: number): THREE.Sprite {
  smokeTex ??= canvasTexture(128, 128, (c) => {
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * 7, d = Math.sqrt(Math.random()) * 34, r = 13 + Math.random() * 15;
      const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, v = 255 - Math.max(0, y - 40) * 1.3 - Math.random() * 25;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${v},${v},${v},.3)`);
      g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }
  }, false);
  return new THREE.Sprite(new THREE.SpriteMaterial({
    map: smokeTex, color: new THREE.Color().setScalar(shade), rotation: Math.random() * 6.3, transparent: true, depthWrite: false,
  }));
}

// ---------------------------------------------------------------- clouds

type CloudKind = 'cumulus' | 'tower' | 'sheet';
const R = Math.random;
const cloudTex = new Map<string, THREE.Texture>();

/** Painted cloud: soft puffs lit from above, with a flat shaded base. */
function cloudTexture(kind: CloudKind, i: number): THREE.Texture {
  const key = kind + i;
  let t = cloudTex.get(key);
  if (t) return t;
  const W = 512, H = 256, base = H * 0.76;
  t = canvasTexture(W, H, (c) => {
    const puff = (x: number, y: number, r: number, v: number, a: number): void => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const rgb = `${v},${Math.min(255, v + 4)},${Math.min(255, v + 11)}`;
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(0.55, `rgba(${rgb},${a * 0.7})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    if (kind === 'sheet') {
      for (let n = 0; n < 130; n++) {
        const u = R() * 2 - 1;
        puff(W / 2 + u * W * 0.36, H / 2 + (R() - 0.5) * 60 * (1 - u * u), 22 + R() * 34, 225 + R() * 30, 0.1);
      }
      return;
    }
    const lumps = Array.from({ length: kind === 'tower' ? 4 : 5 }, (_, n) => ({
      x: W * (0.24 + 0.52 * ((n + 0.5) / (kind === 'tower' ? 4 : 5)) + (R() - 0.5) * 0.06),
      h: (kind === 'tower' ? 95 : 48) + R() * (kind === 'tower' ? 70 : 62), w: 46 + R() * 34,
    }));
    const pts: [number, number, number, number][] = [];
    for (let n = 0; n < 900; n++) {
      const l = lumps[Math.floor(R() * lumps.length)], a = R() * Math.PI, k = Math.sqrt(R());
      const up = Math.sin(a) * k;
      pts.push([l.x + Math.cos(a) * k * l.w * (1.15 - up * 0.3), base - 14 - up * l.h, 7 + R() * R() * 26, up * l.h]);
    }
    // Paint back to front: grey undersides first, sunlit crowns last.
    pts.sort((p, q) => p[3] - q[3]);
    for (const [x, y, r, up] of pts) puff(x, y + 6, r * 1.3, 172 + Math.min(up, 60) * 0.8, 0.2);
    for (const [x, y, r, up] of pts) puff(x + 3, y - 4, r * 0.85, 196 + Math.min(up, 70) * 0.84, 0.2 + R() * 0.16);
    c.globalCompositeOperation = 'destination-out';
    const g = c.createLinearGradient(0, base - 22, 0, base + 20);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = g;
    c.fillRect(0, base - 22, W, H);
  }, false);
  cloudTex.set(key, t);
  return t;
}

/** A cloud of one to three billboards; userData.yMin/yMax give its altitude band. */
export function makeCloud(): THREE.Group {
  const roll = R();
  const kind: CloudKind = roll < 0.62 ? 'cumulus' : roll < 0.8 ? 'tower' : 'sheet';
  const g = new THREE.Group();
  const mat = new THREE.SpriteMaterial({ map: cloudTexture(kind, Math.floor(R() * 3)), transparent: true, depthWrite: false });
  mat.userData.opacity = kind === 'sheet' ? 0.6 : 0.95;
  const n = kind === 'cumulus' ? 1 + Math.floor(R() * 3) : 1;
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(mat);
    const w = (kind === 'sheet' ? 150 : kind === 'tower' ? 120 : 80) * (0.75 + R() * 0.6) * (i ? 0.6 : 1);
    s.scale.set(w * (R() < 0.5 ? -1 : 1), w * (kind === 'sheet' ? 0.3 : 0.5), 1);
    s.position.set(i ? (R() - 0.5) * 90 : 0, i ? (R() - 0.5) * 12 : 0, i * 14);
    g.add(s);
  }
  g.userData.yMin = kind === 'sheet' ? 84 : 72;
  g.userData.yMax = kind === 'sheet' ? 120 : 112;
  return g;
}
