import * as THREE from 'three';
import { Game, OBJECTIVE_POOL, type Hud } from './game';
import { CAMPAIGN, DAILY_SECONDS, MISSIONS, dailyFor, goalText, utcDay, type Mission } from './missions';
import {
  makePlane, makeFoe, ENEMY_FORMS, makeBlimp, makeBridge, makeFactory, makeTank,
  makeShip, makeDepot, makeAAGun, makeCar, makeBuilding, makeCastle, makeWindmill,
  makeBalloon, makeEnemyBomber, makeLocomotive, makeTrainCar, makeWarship,
  makeHangar, makeLighthouse, makeControlTower,
} from './models';
import { ERAS, PLANES, PLANE_MAP, DEFAULT_PLANE, planesOf, type PlaneDef, type PlaneType } from './planes';
import { PLANE_STYLES, getPlaneStyle, setPlaneStyle, type PlaneStyle } from './aircraft';
import { SPECIALS } from './specials';
import { HISTORY } from './history';
import { Turntable, thumbUrl } from './turntable';
import {
  loadScores, addScore, qualifies, best, fetchGlobalScores, fetchRank, remoteEnabled,
  loadDaily, addDaily, fetchDaily,
  type ScoreEntry,
} from './highscores';

const $ = (id: string) => document.getElementById(id)!;

const hud: Hud = {
  score: $('score'),
  lives: $('lives'),
  bombs: $('bombs'),
  special: $('special'),
  fuelbar: $('fuelbar'),
  altbar: $('altbar'),
  heatbar: $('heatbar'),
  altval: $('altval'),
  refuel: $('refuel'),
};

const game = new Game($('app'), hud);
// Dev console access for debugging/testing.
(window as unknown as { game: Game }).game = game;

const menuEl = $('menu');
const overEl = $('gameover');
const hudEl = $('hud');

// ---------------------------------------------------------------- career XP

let careerXp = Number(localStorage.getItem('bluemax-xp') ?? 0);
if (!Number.isFinite(careerXp) || careerXp < 0) careerXp = 0;

const unlocked = (id: PlaneType): boolean => (PLANE_MAP[id]?.xp ?? 0) <= careerXp;

// ---------------------------------------------------------------- plane selection

const LEGACY_PLANES: Record<string, PlaneType> = { mono: 'eindecker', bi: 'camel', tri: 'dr1' };
let stored = localStorage.getItem('bluemax-plane') ?? DEFAULT_PLANE;
stored = LEGACY_PLANES[stored] ?? stored;
let selectedPlane: PlaneType =
  PLANE_MAP[stored] && unlocked(stored) ? stored : DEFAULT_PLANE;

/** Planes whose recorded picture is missing, waiting to be drawn from the model itself. */
const undrawn: { img: HTMLImageElement; def: PlaneDef; style: PlaneStyle }[] = [];
let drawing = false;

/** Stand in a still picture for a missing recording (see scripts/thumbs.mjs), one per task so the menu stays responsive. */
function drawMissing(img: HTMLImageElement, def: PlaneDef): void {
  undrawn.push({ img, def, style: getPlaneStyle() });
  if (drawing) return;
  drawing = true;
  const table = new Turntable();
  const step = (): void => {
    const next = undrawn.shift();
    if (!next) {
      table.dispose();
      drawing = false;
      return;
    }
    if (next.img.isConnected) {
      table.load(next.def, next.style);
      table.draw();
      next.img.src = table.canvas.toDataURL();
    }
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}

// ---------------------------------------------------------------- scoring help

/** Every scoreable target, best first, with a builder for its 3D thumbnail. */
const SCORE_TABLE: { label: string; pts: number; build: () => THREE.Object3D }[] = [
  { label: 'Enemy Ace', pts: 500, build: () => makePlane(ENEMY_FORMS.tri, 0x8c1f1f, 0x1f1f22, 0xeed8d4).group },
  { label: 'Castle', pts: 400, build: makeCastle },
  { label: 'Bomber', pts: 350, build: () => makeEnemyBomber().group },
  { label: 'Heinkel He 111', pts: 350, build: () => makeFoe('he111').group },
  { label: 'Zeppelin', pts: 300, build: () => makeBlimp().group },
  { label: 'Warship', pts: 250, build: makeWarship },
  { label: 'Balloon', pts: 250, build: () => makeBalloon().group },
  { label: 'Locomotive', pts: 200, build: makeLocomotive },
  { label: 'Enemy Su-27', pts: 200, build: () => makeFoe('su27').group },
  { label: 'Enemy Eagle', pts: 200, build: () => makeFoe('f15').group },
  { label: 'Enemy MiG-21', pts: 180, build: () => makeFoe('mig21').group },
  { label: 'Enemy Phantom', pts: 180, build: () => makeFoe('f4').group },
  { label: 'Enemy MiG-15', pts: 160, build: () => makeFoe('mig15').group },
  { label: 'Enemy Sabre', pts: 160, build: () => makeFoe('f86').group },
  { label: 'Enemy Triplane', pts: 150, build: () => makePlane(ENEMY_FORMS.tri, 0x9c3b34, 0xd0685c, 0xeed8d4).group },
  { label: 'Bridge', pts: 150, build: makeBridge },
  { label: 'Factory', pts: 125, build: makeFactory },
  { label: 'Enemy Corsair', pts: 140, build: () => makeFoe('corsair').group },
  { label: 'Enemy Bf 109', pts: 140, build: () => makeFoe('bf109').group },
  { label: 'Enemy Zero', pts: 130, build: () => makeFoe('zero').group },
  { label: 'Enemy Monoplane', pts: 120, build: () => makePlane(ENEMY_FORMS.mono, 0x5a5f66, 0x7d838c, 0xeed8d4).group },
  { label: 'Enemy Biplane', pts: 100, build: () => makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4).group },
  { label: 'Tank', pts: 100, build: () => makeTank().group },
  { label: 'Windmill', pts: 100, build: () => makeWindmill().group },
  { label: 'River Barge', pts: 100, build: makeShip },
  { label: 'Fuel Depot', pts: 100, build: makeDepot },
  { label: 'Hangar', pts: 150, build: makeHangar },
  { label: 'Lighthouse', pts: 150, build: makeLighthouse },
  { label: 'Control Tower', pts: 150, build: makeControlTower },
  { label: 'Parked Plane', pts: 120, build: () => makePlane(ENEMY_FORMS.bi, 0x8c4a45, 0xc47a6e, 0xeed8d4).group },
  { label: 'Train Car', pts: 80, build: makeTrainCar },
  { label: 'AA Gun', pts: 75, build: () => makeAAGun().group },
  { label: 'Truck', pts: 60, build: makeCar },
  { label: 'Building', pts: 50, build: makeBuilding },
];

/** Render each target model into a thumbnail, auto-framed by its bounding box. */
function buildScoreGrid(): void {
  const W = 220, H = 120;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W, H);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xbfd6e8, 0x55584a, 1.15));
  const sun = new THREE.DirectionalLight(0xfff2dd, 1.9);
  sun.position.set(-4, 7, -5);
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  const copy = document.createElement('canvas');
  copy.width = W;
  copy.height = H;
  const ctx = copy.getContext('2d')!;

  const grid = $('scoreGrid');
  for (const target of SCORE_TABLE) {
    const obj = target.build();
    scene.add(obj);
    const bbox = new THREE.Box3().setFromObject(obj);
    const size = bbox.getSize(new THREE.Vector3());
    const center = bbox.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z * 0.8);
    const dist = (maxDim / (2 * Math.tan((30 * Math.PI) / 360))) * 1.2;
    cam.position.set(center.x - dist * 0.55, center.y + dist * 0.42, center.z - dist * 0.62);
    cam.lookAt(center);
    renderer.render(scene, cam);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(renderer.domElement, 0, 0);
    scene.remove(obj);

    const item = document.createElement('div');
    item.className = 'score-item';
    const img = document.createElement('img');
    img.src = copy.toDataURL();
    img.alt = target.label;
    img.draggable = false;
    const name = document.createElement('div');
    name.className = 's-name';
    name.textContent = target.label;
    const pts = document.createElement('div');
    pts.className = 's-pts';
    pts.textContent = `${target.pts} PTS`;
    item.append(img, name, pts);
    grid.appendChild(item);
  }
  renderer.dispose();
}

const helpEl = $('help');
let scoreGridStale = true; // built the first time it is opened, not while the menu loads
$('helpBtn').addEventListener('click', () => {
  if (scoreGridStale) {
    $('scoreGrid').innerHTML = '';
    buildScoreGrid();
    scoreGridStale = false;
  }
  helpEl.classList.remove('hidden');
});
$('helpClose').addEventListener('click', () => helpEl.classList.add('hidden'));

function rebuildPlaneCards(): void {
  $('career').textContent = `CAREER ${careerXp.toLocaleString()} XP`;
  const grid = $('planeGrid');
  const jump = $('eraBar');
  const kept = grid.scrollTop;
  grid.innerHTML = jump.innerHTML = '';
  for (const era of ERAS) {
    const planes = planesOf(era.id);
    const head = document.createElement('div');
    head.className = 'era-head';
    const title = document.createElement('b');
    title.textContent = era.label.toUpperCase();
    const note = document.createElement('span');
    note.textContent = `${era.years} · ${planes.filter((p) => unlocked(p.id)).length} of ${planes.length} unlocked`;
    head.append(title, note);
    grid.appendChild(head);

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'era-btn';
    tab.textContent = era.short;
    tab.title = era.label;
    tab.addEventListener('click', () => showInGrid(head));
    jump.appendChild(tab);
    planes.forEach((def) => grid.appendChild(planeCard(def)));
  }
  if (kept) grid.scrollTop = kept; // a change of model style leaves the list where it was
  else showSelected();
  markEra();
}

const showSelected = (): void => showInGrid($('planeGrid').querySelector<HTMLElement>('.plane-card.selected'));

/** Scroll the hangar list to a section heading, or to a card just below its heading. */
function showInGrid(el: HTMLElement | null): void {
  if (!el) return;
  const grid = $('planeGrid');
  const heading = el.classList.contains('era-head');
  // Headings stick to the top, so measure a section from its first card.
  const card = heading ? (el.nextElementSibling as HTMLElement) : el;
  const headHeight = grid.querySelector<HTMLElement>('.era-head')!.offsetHeight;
  grid.scrollTop += card.getBoundingClientRect().top - grid.getBoundingClientRect().top - headHeight - 8;
}

/** Light the jump button of whichever era is at the top of the list. */
function markEra(): void {
  const grid = $('planeGrid');
  const top = grid.getBoundingClientRect().top + 60;
  let at = -1;
  grid.querySelectorAll('.era-head').forEach((h, i) => {
    if (h.nextElementSibling!.getBoundingClientRect().top <= top) at = i;
  });
  $('eraBar').querySelectorAll('.era-btn').forEach((b, i) => b.classList.toggle('selected', i === Math.max(0, at)));
}
$('planeGrid').addEventListener('scroll', markEra, { passive: true });

function pickPlane(id: PlaneType): void {
  selectedPlane = id;
  localStorage.setItem('bluemax-plane', id);
  $('planeGrid').querySelectorAll<HTMLElement>('.plane-card').forEach((c) => c.classList.toggle('selected', c.dataset.plane === id));
  game.choosePlane(id); // live preview behind the menu
}

function planeCard(def: PlaneDef): HTMLElement {
  const card = document.createElement('div');
  const isUnlocked = unlocked(def.id);
  card.className = 'plane-card';
  card.dataset.plane = def.id;
  card.classList.toggle('locked', !isUnlocked);
  card.classList.toggle('selected', def.id === selectedPlane);

  const icon = document.createElement('img');
  icon.className = 'p-thumb';
  icon.alt = ''; // the name is right below
  icon.addEventListener('error', () => drawMissing(icon, def), { once: true });
  icon.src = thumbUrl(def.id, getPlaneStyle());
  icon.draggable = false;
  const name = document.createElement('div');
  name.className = 'p-name';
  name.textContent = def.label.toUpperCase();
  const desc = document.createElement('div');
  desc.className = 'p-desc';
  desc.textContent = `${def.year} · ${def.desc}`;
  card.append(icon, name, desc);
  const special = SPECIALS[def.id]?.blurb ?? (def.crossing ? `Job: ${def.crossing.from} to ${def.crossing.to}, ${def.crossing.km.toLocaleString()} km non-stop over the sea` : def.era === 'civil' ? `Jobs: ${def.floats ? 'water rescues, ' : ''}supply drops, storm mail` : '');
  if (special) {
    const line = document.createElement('div');
    line.className = 'p-special';
    line.textContent = def.id === 'catalina' ? `${special}. Rescues crews at sea` : special;
    card.appendChild(line);
  }

  if (!isUnlocked) {
    const lock = document.createElement('div');
    lock.className = 'p-lock';
    lock.textContent = `UNLOCK AT ${def.xp.toLocaleString()} XP`;
    card.appendChild(lock);
  } else {
    card.addEventListener('click', () => pickPlane(def.id));
  }
  const about = document.createElement('button');
  about.type = 'button';
  about.className = 'about-btn';
  about.textContent = 'i';
  about.title = 'History and facts';
  about.setAttribute('aria-label', `History and facts: ${def.label}`);
  about.addEventListener('click', (e) => {
    e.stopPropagation(); // reading about an aircraft does not choose it
    showAbout(def.id);
  });
  card.appendChild(about);
  return card;
}

rebuildPlaneCards();
game.choosePlane(selectedPlane);

// ---------------------------------------------------------------- model style

/** Classic blocks, lofted detailed airframes, or weathered photoreal skins. */
function buildStyleBar(): void {
  const bar = $('styleBar');
  bar.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'style-label';
  label.textContent = 'MODELS';
  bar.appendChild(label);
  for (const st of PLANE_STYLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'style-btn' + (st.id === getPlaneStyle() ? ' selected' : '');
    btn.textContent = st.label.toUpperCase();
    btn.title = st.desc;
    btn.addEventListener('click', () => {
      if (st.id === getPlaneStyle()) return;
      setPlaneStyle(st.id);
      buildStyleBar();
      rebuildPlaneCards();
      game.choosePlane(selectedPlane); // live preview behind the menu
      scoreGridStale = true;
    });
    bar.appendChild(btn);
  }
  $('styleDesc').textContent = PLANE_STYLES.find((st) => st.id === getPlaneStyle())?.desc ?? '';
}
buildStyleBar();

// ---------------------------------------------------------------- high scores

let pendingScore: number | null = null;
const hsEntry = $('hsEntry');
const hsName = $('hsName') as HTMLInputElement;

function renderList(entries: ScoreEntry[], highlight: ScoreEntry | null, list = $('hsList')): void {
  list.innerHTML = '';
  for (const [i, s] of entries.slice(0, 10).entries()) {
    const li = document.createElement('li');
    if (highlight && s.name === highlight.name && s.score === highlight.score) {
      li.className = 'latest';
    }
    const name = document.createElement('span');
    name.className = 'hs-name';
    name.textContent = `${i + 1}. ${s.name}`;
    const score = document.createElement('span');
    score.className = 'hs-score';
    score.textContent = s.score.toLocaleString();
    li.append(name, score);
    list.appendChild(li);
  }
}

/** Today's board: this pilot's own flights at once, everybody's when the shared board answers. */
function renderDaily(heading: HTMLElement, list: HTMLElement, highlight: ScoreEntry | null): void {
  const date = utcDay(), own = loadDaily(date);
  heading.textContent = own.length ? 'YOUR BEST TODAY' : 'NOBODY HAS FLOWN IT HERE YET TODAY';
  renderList(own, highlight, list);
  void fetchDaily(date).then((all) => {
    if (!all) return;
    heading.textContent = "TODAY'S TOP 10, WORLDWIDE";
    renderList(all, highlight, list);
  });
}

function renderScores(highlight: ScoreEntry | null): void {
  if (flight.kind === 'daily') return renderDaily($('hsHeading'), $('hsList'), highlight);
  // Local table shows instantly; the shared leaderboard replaces it when it answers.
  $('hsHeading').textContent = 'YOUR TOP 10';
  renderList(loadScores(), highlight);
  if (remoteEnabled()) {
    void fetchGlobalScores().then((global) => {
      if (!global) return; // offline: these stay the pilot's own
      $('hsHeading').textContent = 'GLOBAL TOP 10';
      renderList(global, highlight);
    });
  }
}

function updateBest(): void {
  $('best').textContent = `HI ${best().toLocaleString()}`;
}
updateBest();

function saveHighScore(): void {
  if (pendingScore == null) return;
  const name = (hsName.value.trim().toUpperCase() || 'ACE').slice(0, 3);
  localStorage.setItem('bluemax-pilot', name);
  const entry: ScoreEntry = {
    name,
    score: pendingScore,
    plane: flownPlane(),
    date: flight.kind === 'daily' ? flight.date : utcDay(),
  };
  if (flight.kind === 'daily') addDaily(entry);
  else addScore(entry);
  pendingScore = null;
  hsEntry.classList.add('hidden');
  hsName.blur();
  renderScores(entry);
  updateBest();
  if (flight.kind === 'free') void fetchRank(entry.score).then((r) => {
    if (r) $('hsRank').textContent = `YOUR GLOBAL RANK: #${r.rank} OF ${r.total}`;
  });
  // Give the remote submit a moment to land, then refresh the global board.
  if (remoteEnabled()) setTimeout(() => renderScores(entry), 900);
}

$('hsSave').addEventListener('click', saveHighScore);
hsName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.stopPropagation();
    saveHighScore();
  }
});

// ---------------------------------------------------------------- achievements

const earnedAchv = new Set<string>(
  JSON.parse(localStorage.getItem('bluemax-achv') ?? '[]') as string[],
);

function toast(text: string): void {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  $('toasts').appendChild(el);
  setTimeout(() => el.remove(), 5200);
}

game.onAchievement = (id, label, bonus) => {
  if (earnedAchv.has(id)) return;
  earnedAchv.add(id);
  localStorage.setItem('bluemax-achv', JSON.stringify([...earnedAchv]));
  careerXp += bonus;
  localStorage.setItem('bluemax-xp', String(careerXp));
  // The hangar is out of sight; bankXp brings it up to date when the flight ends.
  toast(`🏆 ${label}  +${bonus.toLocaleString()} XP`);
};

// ---------------------------------------------------------------- game flow

/** What is being flown: a free flight in the chosen aircraft, or one in an aircraft lent for the occasion. */
type Flight = { kind: 'free' } | { kind: 'mission'; mission: Mission } | { kind: 'daily'; date: string };
let flight: Flight = { kind: 'free' };

const today = (date = utcDay()) => dailyFor(date, OBJECTIVE_POOL.length);

function flownPlane(): PlaneType {
  return flight.kind === 'mission' ? flight.mission.plane : flight.kind === 'daily' ? today(flight.date).plane : selectedPlane;
}

function startGame(): void {
  pendingScore = null;
  document.querySelectorAll('.overlay').forEach((el) => el.classList.add('hidden'));
  hudEl.classList.remove('hidden');
  updateBest();
  game.start(flownPlane(), flight.kind === 'mission' ? { mission: flight.mission } : flight.kind === 'daily' ? { daily: today(flight.date) } : {});
  updateTouchVisibility();
}

function fly(next: Flight): void {
  flight = next;
  startGame();
}

const KILL_LABELS: Record<string, string> = {
  plane: 'Enemy planes', ace: 'Aces', bomber: 'Bombers', zeppelin: 'Zeppelins',
  balloon: 'Balloons', building: 'Buildings', factory: 'Factories', tank: 'Tanks',
  aagun: 'AA guns', car: 'Trucks', ship: 'Barges', bridge: 'Bridges',
  depot: 'Fuel depots', windmill: 'Windmills', castle: 'Castles', train: 'Train cars',
  hangar: 'Hangars', tower: 'Control towers', parked: 'Parked planes',
  lighthouse: 'Lighthouses', warship: 'Warships', boss: 'Bosses',
  supply: 'Supplies delivered', mail: 'Mail runs', rescue: 'Crews rescued', crossing: 'Sea crossings',
};

/** Sortie report, biggest hauls first. */
function renderTally(stats: HTMLElement, tally: Record<string, number>): void {
  stats.innerHTML = '';
  const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  stats.classList.toggle('hidden', entries.length === 0);
  for (const [key, count] of entries) {
    const row = document.createElement('div');
    const label = document.createElement('span');
    label.textContent = KILL_LABELS[key] ?? key;
    const num = document.createElement('b');
    num.textContent = `×${count}`;
    row.append(label, num);
    stats.appendChild(row);
  }
}

/** Career XP accumulates across every sortie; new planes may unlock. */
function bankXp(score: number, unlockedEl: HTMLElement): void {
  const prevXp = careerXp;
  careerXp += score;
  localStorage.setItem('bluemax-xp', String(careerXp));
  const fresh = PLANES.filter((p) => p.xp > prevXp && p.xp <= careerXp);
  unlockedEl.classList.toggle('hidden', fresh.length === 0);
  unlockedEl.textContent = fresh.length
    ? `✈ NEW AIRCRAFT UNLOCKED: ${fresh.map((p) => p.label).join(', ')}`
    : '';
  rebuildPlaneCards();
}

game.onGameOver = (reason, score, tally) => {
  $('overReason').textContent = reason;
  $('finalScore').textContent = score.toLocaleString();
  $('hsRank').textContent = '';
  renderTally($('killStats'), tally);
  bankXp(score, $('unlocked'));
  $('changeBtn').textContent = flight.kind === 'daily' ? '✈\u00a0\u00a0HANGAR' : '✈\u00a0\u00a0CHANGE PLANE';

  const placed = flight.kind === 'daily' ? score > 0 && (loadDaily(flight.date).length < 10 || score > loadDaily(flight.date)[9].score) : qualifies(score);
  if (placed) {
    pendingScore = score;
    hsEntry.classList.remove('hidden');
    hsName.value = localStorage.getItem('bluemax-pilot') ?? '';
    setTimeout(() => hsName.focus(), 50);
  } else {
    hsEntry.classList.add('hidden');
  }
  renderScores(null);
  overEl.classList.remove('hidden');
  updateTouchVisibility();
};

// ---------------------------------------------------------------- campaign

const CAMPAIGN_KEY = 'bluemax-campaign';
const flown = new Set<string>(JSON.parse(localStorage.getItem(CAMPAIGN_KEY) ?? '[]') as string[]);
/** Missions open one after another. */
const openMissions = (): number => MISSIONS.findIndex((m) => !flown.has(m.id)) + 1 || MISSIONS.length;
let briefed: Mission = MISSIONS[openMissions() - 1];

function showThumb(img: HTMLImageElement, plane: PlaneType): void {
  img.onerror = () => {
    img.onerror = null;
    drawMissing(img, PLANE_MAP[plane]);
  };
  img.src = thumbUrl(plane, getPlaneStyle());
}

function brief(m: Mission): void {
  briefed = m;
  document.querySelectorAll<HTMLElement>('.mission').forEach((b) => b.classList.toggle('selected', b.dataset.id === m.id));
  showThumb($('briefThumb') as HTMLImageElement, m.plane);
  $('briefTitle').textContent = m.title;
  $('briefPlane').textContent = `${m.year} · ${PLANE_MAP[m.plane].label}`;
  $('briefBody').textContent = m.brief;
  $('briefGoals').replaceChildren(...m.goals.map((g) => {
    const li = document.createElement('li');
    li.textContent = goalText(g);
    return li;
  }));
}

function openCampaign(): void {
  const list = $('missionList'), open = openMissions();
  list.replaceChildren();
  let n = 0;
  for (const c of CAMPAIGN) {
    const head = document.createElement('div'), name = document.createElement('b'), years = document.createElement('span');
    head.className = 'chapter';
    name.textContent = c.name.toUpperCase();
    years.textContent = c.years;
    head.append(name, years);
    const row = document.createElement('div');
    row.className = 'missions';
    for (const m of c.missions) {
      const b = document.createElement('button'), title = document.createElement('b'), sub = document.createElement('span');
      const locked = n++ >= open;
      b.className = 'mission';
      b.dataset.id = m.id;
      b.disabled = locked;
      title.textContent = `${locked ? '🔒 ' : ''}${n}. ${m.title}`;
      sub.textContent = `${m.year} · ${PLANE_MAP[m.plane].label}`;
      if (flown.has(m.id)) {
        const tick = document.createElement('span');
        tick.className = 'tick';
        tick.textContent = '✔';
        b.append(tick);
      }
      b.append(title, sub);
      b.addEventListener('click', () => brief(m));
      row.append(b);
    }
    list.append(head, row);
  }
  $('campaign').classList.remove('hidden');
  brief(briefed);
  list.querySelector('.mission.selected')?.scrollIntoView({ block: 'nearest' });
}

game.onMission = (mission, won, reason, score, tally) => {
  const at = MISSIONS.indexOf(mission), next = MISSIONS[at + 1], title = $('debriefTitle');
  title.textContent = won ? 'MISSION COMPLETE' : 'MISSION FAILED';
  title.classList.toggle('won', won);
  const first = won && !flown.has(mission.id);
  if (won) {
    flown.add(mission.id);
    localStorage.setItem(CAMPAIGN_KEY, JSON.stringify([...flown]));
    briefed = next ?? mission;
  } else briefed = mission;
  const bonus = first ? 1500 : 0;
  $('debriefText').textContent = !won ? `${mission.title}: ${reason.toLowerCase()}`
    : next ? `${mission.title}${bonus ? `. First time: +${bonus.toLocaleString()} XP` : ''}`
    : 'You have flown from the first fighter to the last. The campaign is won!';
  $('debriefScore').textContent = score.toLocaleString();
  renderTally($('debriefStats'), tally);
  bankXp(score + bonus, $('debriefUnlocked'));
  $('debriefGo').textContent = !won ? '↻\u00a0\u00a0TRY AGAIN' : next ? '▶\u00a0\u00a0NEXT MISSION' : '↻\u00a0\u00a0FLY AGAIN';
  $('debriefGo').onclick = () => {
    if (!won || !next) return startGame();
    $('debrief').classList.add('hidden');
    backToMenu();
    openCampaign();
  };
  $('debrief').classList.remove('hidden');
  updateTouchVisibility();
};

$('campaignBtn').addEventListener('click', openCampaign);
$('campaignClose').addEventListener('click', () => $('campaign').classList.add('hidden'));
$('missionBtn').addEventListener('click', () => fly({ kind: 'mission', mission: briefed }));
$('debriefList').addEventListener('click', () => {
  $('debrief').classList.add('hidden');
  backToMenu();
  openCampaign();
});

// ---------------------------------------------------------------- daily challenge

function openDaily(): void {
  const d = today(), sky = d.sky;
  $('dailyDate').textContent = `${new Date(`${d.date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}: the same flight for everyone`;
  showThumb($('dailyThumb') as HTMLImageElement, d.plane);
  $('dailyPlane').textContent = PLANE_MAP[d.plane].label;
  const when = sky.time < 0.3 ? 'By day' : sky.time < 0.55 ? 'Towards dusk' : sky.time < 0.8 ? 'At night' : 'Before dawn';
  const what = sky.weather > 0.8 ? 'in a storm' : sky.weather > 0.3 ? 'under cloud' : 'in clear skies';
  const boss = { airship: 'a giant airship', fortress: 'a flying giant', battleship: 'a battleship' }[d.boss];
  $('dailyInfo').textContent = `${when}, ${what}. ${DAILY_SECONDS / 60} minutes to score as much as you can, with ${boss} on its way after ninety seconds.`;
  renderDaily($('dailyHeading'), $('dailyList'), null);
  $('daily').classList.remove('hidden');
}

$('dailyBtn').addEventListener('click', openDaily);
$('dailyClose').addEventListener('click', () => $('daily').classList.add('hidden'));
$('dailyGo').addEventListener('click', () => fly({ kind: 'daily', date: utcDay() }));

$('startBtn').addEventListener('click', () => fly({ kind: 'free' }));
$('againBtn').addEventListener('click', startGame);
function backToMenu(): void {
  flight = { kind: 'free' };
  overEl.classList.add('hidden');
  menuEl.classList.remove('hidden');
  game.choosePlane(selectedPlane); // hand back anything borrowed
  showSelected();
}
$('changeBtn').addEventListener('click', backToMenu);

// ---------------------------------------------------------------- history

const aboutEl = $('about');
/** Leafed through in the order they stand in the hangar. */
const SHELF: PlaneType[] = ERAS.flatMap((era) => planesOf(era.id).map((p) => p.id));
let reading: PlaneType = SHELF[0];

function showAbout(id: PlaneType): void {
  const def = PLANE_MAP[id], h = HISTORY[id];
  if (!def || !h) return;
  reading = id;
  showThumb($('aboutThumb') as HTMLImageElement, id);
  $('aboutEra').textContent = `${ERAS.find((e) => e.id === def.era)!.label.toUpperCase()} · ${SHELF.indexOf(id) + 1} OF ${SHELF.length}`;
  $('aboutName').textContent = def.label;
  $('aboutRole').textContent = `${h.role} by ${h.maker}, ${h.country}`;
  const speed = `${h.kmh.toLocaleString()} km/h (${Math.round(h.kmh / 1.609344).toLocaleString()} mph)${h.mach ? `, Mach ${h.mach}` : ''}`;
  const figures: [string, string][] = [
    ['First flight', h.flew], ['Built', h.built], ['Crew', h.crew],
    [h.pace ?? 'Top speed', speed], ['Wingspan', `${h.span} m (${Math.round(h.span / 0.3048)} ft)`], ['Engine', h.engine],
  ];
  $('aboutFigures').replaceChildren(...figures.map(([name, value]) => {
    const cell = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = name;
    dd.textContent = value;
    cell.append(dt, dd);
    return cell;
  }));
  $('aboutMark').textContent = `Speed, size, crew and engine are for the ${h.mark}.`;
  const lines = (tag: 'p' | 'li', texts: string[]) => texts.map((text) => Object.assign(document.createElement(tag), { textContent: text }));
  $('aboutStory').replaceChildren(...lines('p', h.story));
  $('aboutFacts').replaceChildren(...lines('li', h.facts));
  ($('aboutWiki') as HTMLAnchorElement).href = `https://en.wikipedia.org/wiki/${encodeURI(h.wiki)}`;
  // From a briefing the aircraft is already settled.
  const pick = $('aboutPick') as HTMLButtonElement, lent = [$('campaign'), $('daily')].some((s) => !s.classList.contains('hidden'));
  pick.classList.toggle('hidden', lent);
  pick.disabled = !unlocked(id);
  pick.textContent = pick.disabled ? `🔒 ${def.xp.toLocaleString()} XP` : 'CHOOSE THIS PLANE';
  aboutEl.classList.remove('hidden');
  aboutEl.querySelector('.modal')!.scrollTop = 0;
}

const closeAbout = (): void => aboutEl.classList.add('hidden');
const leaf = (step: number): void => showAbout(SHELF[(SHELF.indexOf(reading) + step + SHELF.length) % SHELF.length]);
$('aboutPrev').addEventListener('click', () => leaf(-1));
$('aboutNext').addEventListener('click', () => leaf(1));
$('aboutClose').addEventListener('click', closeAbout);
$('aboutPick').addEventListener('click', () => {
  pickPlane(reading);
  closeAbout();
  showSelected();
});
$('missionAbout').addEventListener('click', () => showAbout(briefed.plane));
$('dailyAbout').addEventListener('click', () => showAbout(today().plane));

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen();
}
$('fsBtn').addEventListener('click', toggleFullscreen);

window.addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
  if (!aboutEl.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAbout();
    else if (e.key === 'ArrowLeft') leaf(-1);
    else if (e.key === 'ArrowRight') leaf(1);
    return;
  }
  const sheets = [helpEl, $('campaign'), $('daily')];
  if (e.key === 'Escape') for (const s of sheets) s.classList.add('hidden');
  if (sheets.some((s) => !s.classList.contains('hidden')) || !$('debrief').classList.contains('hidden')) return; // a dialog is open
  if (e.key === 'Enter' && game.state !== 'playing' && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') startGame();
  if (e.key.toLowerCase() === 'f' && !e.repeat) toggleFullscreen();
});

// ---------------------------------------------------------------- touch controls

const touchEl = $('touch');
let touchEnabled = false;

/** Joystick and buttons appear only on touch devices, and only while flying. */
function updateTouchVisibility(): void {
  touchEl.classList.toggle('hidden', !(touchEnabled && game.state === 'playing'));
  $('specialBtn').classList.toggle('hidden', (SPECIALS[flownPlane()]?.kind ?? 'gunners') === 'gunners' && PLANE_MAP[flownPlane()].era !== 'civil');
}

function enableTouch(): void {
  if (touchEnabled) return;
  touchEnabled = true;
  wireTouch();
  updateTouchVisibility();
}

if (
  'ontouchstart' in window ||
  navigator.maxTouchPoints > 0 ||
  window.matchMedia('(pointer: coarse)').matches
) {
  enableTouch();
} else {
  // Fallback: the first real touch anywhere proves this is a touch device.
  window.addEventListener('touchstart', enableTouch, { once: true });
}

function wireTouch(): void {
  const stick = $('stick');
  const nub = $('stickNub');

  const DEAD = 14; // px of drag before a direction engages
  const held = new Set<string>();
  const setDir = (key: string, on: boolean) => {
    if (on && !held.has(key)) {
      held.add(key);
      game.press(key);
    } else if (!on && held.has(key)) {
      held.delete(key);
      game.release(key);
    }
  };

  let origin: { x: number; y: number } | null = null;
  const handle = (e: TouchEvent) => {
    e.preventDefault();
    const t = e.targetTouches[0];
    if (!t) return;
    if (!origin) origin = { x: t.clientX, y: t.clientY };
    const dx = t.clientX - origin.x;
    const dy = t.clientY - origin.y;
    const clamp = (v: number) => Math.max(-44, Math.min(44, v));
    nub.style.transform = `translate(${clamp(dx)}px, ${clamp(dy)}px)`;
    setDir('ArrowLeft', dx < -DEAD);
    setDir('ArrowRight', dx > DEAD);
    setDir('ArrowUp', dy < -DEAD);   // drag up = climb
    setDir('ArrowDown', dy > DEAD);
  };
  stick.addEventListener('touchstart', handle, { passive: false });
  stick.addEventListener('touchmove', handle, { passive: false });
  stick.addEventListener('touchend', (e) => {
    e.preventDefault();
    origin = null;
    nub.style.transform = '';
    for (const key of [...held]) setDir(key, false);
  });

  const bindButton = (id: string, key: string) => {
    const el = $(id);
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      game.press(key);
    }, { passive: false });
    el.addEventListener('touchend', (e) => {
      e.preventDefault();
      game.release(key);
    });
  };
  bindButton('fireBtn', ' ');
  bindButton('bombBtn', 'b');
  bindButton('zoomBtn', 'z');
  bindButton('specialBtn', 'x');
}

// Fixed-ish timestep loop with a delta clamp so tab-switches don't teleport things.
let last = performance.now();
function frame(now: number): void {
  // A frame's timestamp can predate `last` after a slow start; never run time backwards.
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
  last = now;
  game.update(dt, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
