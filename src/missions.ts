import type { BossKind } from './boss';
import type { JobKind } from './jobs';
import { foeOf, PLANES, PLANE_MAP, type PlaneType } from './planes';
import type { Biome } from './terrain';

export type Goal =
  | { do: 'kill'; key: string; need: number }
  | { do: 'boss'; boss: BossKind; need: 1 }
  | { do: 'land'; on: 'runway' | 'deck'; need: number }
  | { do: 'job'; job: JobKind; need: number };

export interface Conditions { biome?: Biome; /** 0 clear, 1 storm. */ weather?: number; /** Part of the day: 0 morning, 0.45 dusk, 0.7 night. */ time?: number }

export interface Mission { id: string; title: string; year: number; plane: PlaneType; brief: string; goals: Goal[]; sky?: Conditions }
export interface Chapter { name: string; years: string; missions: Mission[] }

const kill = (key: string, need: number): Goal => ({ do: 'kill', key, need });
const boss = (kind: BossKind): Goal => ({ do: 'boss', boss: kind, need: 1 });
const land = (on: 'runway' | 'deck' = 'runway'): Goal => ({ do: 'land', on, need: 1 });
const job = (kind: JobKind, need: number): Goal => ({ do: 'job', job: kind, need });

export const CAMPAIGN: Chapter[] = [
  { name: 'The Great War', years: '1915–1918', missions: [
    { id: 'patrol', title: 'First Patrol', year: 1915, plane: 'eindecker', goals: [kill('plane', 3), land()],
      brief: 'The first real fighter has reached the front, and you are to show what it can do. Bring down three enemy aircraft and get it home in one piece.' },
    { id: 'balloons', title: 'Balloon Busters', year: 1917, plane: 'camel', goals: [kill('balloon', 3), kill('aagun', 3)],
      brief: 'Observers in balloons are directing the guns that shell our lines. Burn three of them, then silence the anti-aircraft guns that guard them.' },
    { id: 'whale', title: 'The Iron Whale', year: 1918, plane: 'spad', goals: [kill('plane', 2), boss('airship')], sky: { time: 0.41 },
      brief: 'A giant armed airship is on its way at dusk. Clear its escorts, knock out its guns one by one, and bring it down.' },
  ] },
  { name: 'Between the Wars', years: '1935–1939', missions: [
    { id: 'border', title: 'Border Trouble', year: 1937, plane: 'gladiator', goals: [kill('plane', 4), kill('tank', 4)],
      brief: 'Tanks have crossed the frontier under fighter cover. Win the sky first, then stop the column.' },
    { id: 'mail', title: 'The Mail Must Go', year: 1938, plane: 'cub', goals: [job('mail', 1)],
      brief: 'No fighting today. Collect the mail from the airfield and carry it through the storm to the next one before the time runs out. Mind the gusts.' },
    { id: 'duchess', title: 'The Iron Duchess', year: 1939, plane: 'i16', goals: [land(), boss('battleship')],
      brief: 'A battleship is shelling the coast. Fill up with bombs, then go to sea and find her. Use your guns while she is ahead, and your bombs when she drops back beneath you.' },
  ] },
  { name: 'World War II', years: '1940–1945', missions: [
    { id: 'summer', title: 'That Summer', year: 1940, plane: 'spitfire', goals: [kill('bomber', 2), kill('plane', 6)], sky: { biome: 'farmland' },
      brief: 'Bombers are coming in over the fields with their escorts. The bombers matter most: take two down first, then the fighters.' },
    { id: 'pacific', title: 'Back to the Carrier', year: 1944, plane: 'corsair', goals: [kill('warship', 3), land('deck')],
      brief: 'Sink three warships out at sea, then find your carrier and put the Corsair down on her deck. Come in over the stern, just above deck height.' },
    { id: 'giant', title: 'The Flying Citadel', year: 1944, plane: 'p47', goals: [land(), boss('fortress')],
      brief: 'They have built a bomber twice the size of anything flying. Refuel, climb and meet it. Its seven guns have to go before its armour will.' },
  ] },
  { name: 'The Cold War', years: '1950–1973', missions: [
    { id: 'alley', title: 'MiG Alley', year: 1951, plane: 'f86', goals: [kill('plane', 7), kill('ace', 2)],
      brief: 'The first war between jets. Hold the valley against seven of them, and then against the two aces who lead them.' },
    { id: 'mayday', title: 'Mayday', year: 1958, plane: 'beaver', goals: [job('rescue', 2), job('supply', 2)],
      brief: 'Two crews are down on the water, and villages are cut off by the floods. Land beside the rafts, then drop supplies on the crosses with X.' },
    { id: 'phantom', title: 'Goliath', year: 1972, plane: 'f4', goals: [kill('plane', 3), boss('fortress')], sky: { weather: 0.55 },
      brief: 'Radar shows something very large with fighters around it. Your missiles will find its guns. Finish it before it gets away.' },
  ] },
  { name: 'The Jet Age', years: '1980–today', missions: [
    { id: 'catshot', title: 'Fleet Defence', year: 1986, plane: 'f14', goals: [kill('plane', 5), land('deck'), kill('warship', 2)],
      brief: 'Protect the fleet. Five intruders, a landing on the carrier to rearm, and then the ships that sent them.' },
    { id: 'storm', title: 'Tank Country', year: 1991, plane: 'a10', goals: [kill('tank', 5), kill('depot', 2), land()], sky: { biome: 'steppe', time: 0.02 },
      brief: 'An armoured column in the desert at first light. Stop the tanks, burn their fuel, and come home.' },
    { id: 'last', title: 'The Last Boss', year: 2005, plane: 'f22', goals: [kill('ace', 2), land(), boss('fortress')], sky: { time: 0.44 },
      brief: 'Ninety years after your first patrol. Two aces, one landing, and the biggest aircraft ever armed. Finish it.' },
  ] },
];

export const MISSIONS: Mission[] = CAMPAIGN.flatMap((c) => c.missions);

const THINGS: Record<string, [string, string]> = {
  plane: ['AN ENEMY PLANE', 'ENEMY PLANES'], balloon: ['A BALLOON', 'BALLOONS'], aagun: ['AN AA GUN', 'AA GUNS'], tank: ['A TANK', 'TANKS'],
  bomber: ['A BOMBER', 'BOMBERS'], warship: ['A WARSHIP', 'WARSHIPS'], ace: ['THE ACE', 'ACES'], depot: ['A FUEL DEPOT', 'FUEL DEPOTS'],
};
const BOSS: Record<BossKind, string> = { airship: 'BRING DOWN THE GIANT AIRSHIP', fortress: 'BRING DOWN THE FLYING GIANT', battleship: 'SINK THE BATTLESHIP' };

export function goalText(g: Goal): string {
  if (g.do === 'boss') return BOSS[g.boss];
  if (g.do === 'land') return g.on === 'deck' ? 'LAND ON THE CARRIER' : 'LAND ON A RUNWAY';
  if (g.do === 'job') return g.job === 'crossing' ? 'CROSS THE SEA' : g.job === 'mail' ? 'CARRY THE MAIL THROUGH THE STORM' : g.job === 'rescue' ? `RESCUE ${g.need} CREWS` : `DROP ${g.need} LOADS OF SUPPLIES`;
  const [one, many] = THINGS[g.key] ?? [g.key.toUpperCase(), g.key.toUpperCase()];
  return `DESTROY ${g.need > 1 ? `${g.need} ${many}` : one}`;
}

/** True when what happened is what this goal asks for. */
export const meets = (g: Goal, act: Goal['do'], keys: string[]): boolean =>
  g.do === act && (g.do === 'boss' || keys.includes(g.do === 'kill' ? g.key : g.do === 'land' ? g.on : g.job));

// ---------------------------------------------------------------- the daily challenge

export interface Daily { /** Day it belongs to, in UTC, so that it changes for everyone at once. */ date: string; plane: PlaneType; sky: Required<Conditions>; boss: BossKind; /** Objectives, in the order they come up. */ order: number[] }

export const DAILY_SECONDS = 240;
export const utcDay = (d = new Date()): string => d.toISOString().slice(0, 10);

/** The same for every pilot on a given day. `pool` is how many objectives there are to choose from. */
export function dailyFor(date: string, pool: number): Daily {
  let s = 2166136261;
  for (const c of `bluemax ${date}`) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  const next = (): number => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T>(a: readonly T[]): T => a[Math.floor(next() * a.length)];
  const plane = pick(PLANES).id, def = PLANE_MAP[plane];
  const biome = pick<Biome>(['farmland', 'forest', 'steppe', 'meadow', 'alpine', 'coast']);
  const sky = { biome, weather: pick([0, 0, 0.55, 1]), time: pick([0.05, 0.2, 0.38, 0.6, 0.86]) };
  const giant: BossKind = foeOf(def) ? 'fortress' : 'airship';
  const big = next() < 0.35 && !def.broadside ? 'battleship' : giant;
  const order = Array.from({ length: pool }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { date, plane, sky, boss: big, order };
}
