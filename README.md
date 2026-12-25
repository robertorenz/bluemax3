# Wings Through Time

Fly from the Wright Flyer of 1903 to the F-35, in one arcade game. It is an isometric 3D
shooter with 64 real aircraft, each with its own hand-made model, its own history page and
its own way of flying. Built with **Three.js + TypeScript + Vite**: a tilted chase camera,
dynamic shadows and distance fog over a landscape that never repeats. All models are built
in code (zero external assets), in three selectable styles, from simple blocks to lofted,
textured, weathered airframes.

The game was called Blue Max until December 2026. It began as a homage to **Blue Max**
(Synapse Software, 1983), the classic isometric WWI biplane shooter, and has long since flown
past it. The address and the saved progress are the same as before.

**▶ Play it now: [robertorenz.github.io/bluemax3](https://robertorenz.github.io/bluemax3/)**

## Gameplay

**Career progression:** every point you score adds to your career XP, which
unlocks new aircraft. The hangar holds 64 aircraft spanning 1903–2015, grouped by
era, with buttons above the list that jump to each one. Within a group they stand in
unlock order (XP in brackets; those without a number are free):

| Era | Aircraft |
|-----|----------|
| **The Pioneers** | Wright Flyer, Blériot XI (1,500) |
| **World War I** | Fokker Eindecker, Sopwith Camel, Fokker Dr.I, Albatros D.III (2,000), SPAD S.XIII (4,000), Sopwith Triplane (6,500), Bristol F.2 (9,000), Fokker D.VII (12,000) |
| **Between the Wars** | P-26 Peashooter (16,000), Gloster Gladiator (20,000), Polikarpov I-16 (25,000) |
| **World War II** | Hawker Hurricane (27,500), Spitfire Mk I (30,000), PBY Catalina (33,000), Bf 109 E (36,000), He 111 (38,000), A6M Zero (40,000), Ju 87 Stuka (41,500), Il-2 Sturmovik (42,000), P-40 Flying Tiger (43,000), P-38 Lightning (46,000), P-51 Mustang (50,000), F4U Corsair (52,000), P-47 Thunderbolt (53,500), TBF Avenger (55,000), DH Mosquito (56,500), B-17 Flying Fortress (58,000), Avro Lancaster (60,000), Me 262 Schwalbe (62,000), Horten Ho 229 (70,000) |
| **Korea to Vietnam** | F-86 Sabre (73,000), MiG-15 (76,000), F-4 Phantom II (78,000), MiG-21 (79,000), Mirage III (98,000), AC-130 Spectre (140,000), SR-71 Blackbird (150,000), B-52 Stratofortress (175,000) |
| **Modern Jets** | F-14 Tomcat (80,000), A-10 Warthog (85,000), F-15 Eagle (90,000), AV-8B Harrier (95,000), F-16 Fighting Falcon (100,000), Su-27 Flanker (106,000), F/A-18 Hornet (112,000), F-117A Nighthawk (125,000), B-2 Spirit (200,000), F-35B Lightning II (215,000), F-22 Raptor (225,000) |
| **Record Breakers** | Spirit of St. Louis (8,000), Bell X-1 (60,000), Concorde (140,000) |
| **Civil Aircraft** | Grumman AA-1, Piper J-3 Cub, Cessna 172 Skyhawk (3,000), Piper Cherokee (5,500), Beechcraft Bonanza (10,500), DHC-2 Beaver (14,000), Cessna 208 Caravan (18,000), Douglas DC-3 (22,000), Beechcraft King Air (27,000), Learjet 35 (65,000) |

**Aircraft with tricks of their own:**

- **Ju 87 Stuka** — the steepest dive of the war, with a siren that winds up as you go down.
- **AV-8B Harrier** — dive over any open ground and it swings its nozzles down, hovers to a landing,
  refuels and rearms, and rises straight up again when full (or as soon as you climb). It
  needs clear fields: over water, buildings or hills you are told there is no room.
- **F-35B Lightning II** — lands and rises the same way, with its tail pipe turned down.
- **Blériot XI** and **Spirit of St. Louis** — fly their famous sea crossings again (see *Jobs* below), and
  use little fuel.
- **Douglas DC-3** — drops supplies three at a time.
- **Il-2 Sturmovik** — armoured like a tank: it starts with 5 lives.
- **PBY Catalina** — sets down on the sea, lakes and rivers in the same way, as well as on runways.
- **DHC-2 Beaver** — a floatplane that does the same, with wheels in its floats for runways.
- **Avro Lancaster** — carries only 8 bombs, but each is a ten-ton Grand Slam that flattens a village.
- **AC-130 Spectre** — its guns point out of the port side. Hold SPACE (or B for the howitzer) and it
  circles the nearest target on the left, moving to the next when that one is gone; let go
  or steer to break away. It also picks off fighters that pass to port.

**Special weapons (X):** 49 aircraft carry one, named on their hangar card. Each has a few
shots that recharge in flight and refill whenever you land; the 🚀 counter shows what is ready.

| Weapon | Aircraft |
|--------|----------|
| Homing missiles, each to its own target | F-4, MiG-21, Mirage III, F-14 (six Phoenixes at once), F-15, F-16, F/A-18, Su-27, F-22 |
| Rockets fired straight ahead at aircraft | Camel, Sopwith Triplane, SPAD, I-16, Me 262 (24 at once), F-86 |
| Rockets aimed at the ground ahead | P-38, Corsair, P-47, Mosquito, Il-2, Harrier |
| Guided bombs that steer to their targets | F-117A (two), F-35 (four), B-2 (eight) |
| Carpet bombing: 44 extra bombs | B-52 |
| Heavy shells that burst near their target | MiG-15, Zero, Ho 229 |
| Wingmen who join you for 11 seconds and shoot | Fokker Dr.I, Gladiator, Bf 109, P-51, Hurricane (four of them) |
| Special rounds: 8 seconds of fast, deadly gunfire that cannot overheat | Albatros, Fokker D.VII, Spitfire |
| A stick of small bombs in one run | Eindecker, P-26, P-40 |
| Sonic boom: a shock wave that downs every aircraft in sight, with their bullets | SR-71 |
| Supersonic dash: 6 to 10 seconds at about twice the speed, behind a shock wave that clears aircraft and bullets out of the way | Bell X-1, Concorde |
| A headwind that slows everything but you for 8 seconds | Wright Flyer |
| Gunners who fire by themselves, no key needed | Bristol, Stuka, He 111, Avenger, Catalina, B-17 |

`src/specials.ts` lists what each aircraft carries; `src/ordnance.ts` fires, steers and bursts it.

**Power-ups:** bombers and aces always leave a crate drifting down on a parachute, other
kills now and then. Fly through it for an extra life, a reloaded special weapon, full fuel and
bombs, or double points for 20 seconds.

**Bosses:** two minutes in, and every few minutes after, something huge turns up: an armed
airship for the early aircraft, a flying fortress for later ones, or a battleship at sea. Each has
six or seven guns. Knock those out one by one and only then does its armour give way. It leaves after
about two minutes. Sinking one scores 3,000 and drops three crates. The battleship drops back
beneath you now and then: that is the moment for bombs, and her guns cannot follow you there.

**Open sea and carriers:** the landscape now and then gives way to open water, with warships that
fire back. There are no runways out there, so land on a carrier: come in over the stern just above
the deck, lined up left of the island. The wires stop you, the crew refuels, rearms and repairs, and
the catapult sends you off. Every deck landing scores 500.

**History of every aircraft:** press ⓘ on any hangar card, locked ones included, for the real story:
who built it, when it flew, how many were made, speed, size, crew and engine, what it was known
for, and a few surprises. The arrows leaf through all 64. The campaign and daily challenge have
the same page for the aircraft they lend you. The texts are in `src/history.ts`, checked against
the Wikipedia articles they link to.

**Campaign:** fifteen missions in five chapters, from the Eindecker in 1915 to the F-22. Each has
two or three goals shown at the top of the screen, and every chapter ends with a boss. The
aircraft are lent to you, so nothing needs unlocking first. Winning a mission opens the next.

**Daily challenge:** one aircraft, sky, boss and list of objectives a day, the same for everyone,
changing at midnight UTC. You have four minutes. Scores go on the day's own board: yours on this
device, and everybody's when the shared leaderboard is online.

**Jobs:** instead of targets to destroy, the civil aircraft get work to do, one job after
another. The Blériot and the Spirit of St. Louis have one of their own between fights:

- **Supplies:** drop crates with X on the canvas crosses. A cross turns green when a crate let go now would land on it.
- **Storm mail:** land to collect the mail, carry it 2.7 km through gusts and lightning, and land again within 100 seconds.
- **Rescues** (Beaver, and the Catalina between fights): land on the water near an orange raft and wait while the crew paddles over.
- **Sea crossings:** Calais to Dover (Blériot, 37 km) or New York to Paris (Spirit of St. Louis, 5,800 km), shortened to a minute or so of open sea. The top of the screen counts down the real distance. Land on the airfield on the far side; the next crossing is the way back.

**Battle damage:** the first hit leaves you trailing smoke, the next takes off a wingtip, and
when one more would finish you the engine burns and fuel leaks faster. Every landing repairs one hit.

**Christmas:** from 10 December to 6 January snow lies on the fields and Santa flies past now
and then. Keep him company for a present; shoot him and you are on the naughty list. Add
`?snow=1` to the address to see it at any time of year, or `?snow=0` to turn it off.

**High scores:** arcade-style 3-letter initials feed a **shared global leaderboard**
(Supabase, read/insert-only via row-level security), with a local top-10 fallback
when offline. The HUD shows your all-time personal best.

**Enemies of your own time:** WWI and civil aircraft meet biplanes, triplanes and
monoplanes. After that the enemy matches your aircraft, as lone fighters, bomber escorts, parked
aircraft and red-and-black aces:

| You fly | You meet | Their heavy bomber |
|---------|----------|--------------------|
| Types that fought over Europe (Spitfire, Hurricane, Il-2, P-47, P-51, Lancaster…) | Bf 109 (140 pts) | He 111 |
| Pacific types (P-40, Corsair, Avenger, Catalina…) | Zero (130 pts) | generic |
| Bf 109, Stuka, He 111, Zero, Me 262, Ho 229 | Corsair (140 pts) | B-17 |
| F-86 Sabre | MiG-15 (160 pts) | generic |
| MiG-15 | F-86 Sabre (160 pts) | B-17 |
| Jets of the 1960s, and the AC-130 | MiG-21 (180 pts) | generic |
| MiG-21 | F-4 Phantom (180 pts) | B-52 |
| Jets from the F-14 on | Su-27 (200 pts) | generic |
| Su-27 | F-15 Eagle (200 pts) | B-52 |

Early enemy air traffic is mixed too: biplanes (100 pts), fast monoplanes (120 pts),
tough triplanes (150 pts), and, in every era, huge slow **zeppelins** (300 pts, 7 hits) that lob
flak from their gondolas and go up in a chain of fireballs.

Fly your biplane over scrolling low-poly farmland. Bomb buildings and AA guns,
dogfight enemy planes at matching altitude, and manage your fuel — line up with a
runway and **dive to touch down**: the plane rolls out, refuels, and takes off again
automatically. Touch down early on the runway for a longer rollout and a fuller tank.

| Control | Action |
|---------|--------|
| ← → | Steer left / right |
| ↑ ↓ | Climb / dive (altitude) |
| SPACE | Machine guns (they overheat — watch the GUNS bar); hold to circle a target in the AC-130 |
| B | Drop bombs (hold to walk a stick of bombs across a target) |
| X | Special weapon, on aircraft that have one; drops supplies from civil aircraft (✨ button on touch screens) |
| Z | Zoom in on your plane for 3 seconds (you keep flying) |
| M | Mute sound effects |
| N | Mute music |
| F | Fullscreen |

On phones and tablets a **virtual joystick** (left) and fire/bomb/zoom buttons (right)
appear automatically — drag the stick to steer and climb/dive.

**Mechanics carried over from the original:**

- **Altitude matters** — your real cast shadow shows your height; you can only hit
  enemies near your altitude, and bombs dropped from low altitude land more accurately.
- **Fuel management** — fuel drains constantly; running dry forces you into a descent
  (a runway underneath can still save you).
- **Landing** — a real touchdown-rollout-takeoff sequence on runways; the world slows
  while you're on the ground and the camera banks with your turns in flight.
- **Damage states** — a direct bomb hit flattens a target; a near miss leaves it
  charred, smoking, and out of action. Wreckage stays on the map instead of vanishing.
- **Room to roam** — fly up to 200 m either side of the middle. The camera follows, runways
  and enemies turn up wherever you are, and more targets are scattered across the country.
- **Living landscape** — the world drifts between biome regions as you fly:
  hedged farmland with crop rows and hay bales, dense forest, flower meadows, cactus
  steppe with stepped mesas, snowy alpine valleys, and a sandy coast. Regions blend into
  each other, hills rise on both sides, and lakes, canyons, villages, windmills, and
  castles punctuate the terrain.
- **Sky and light** — distant mountains, painted clouds and drifting cloud shadows; the
  sun sets ahead of you, then the moon, stars and lit windows come out.
- **Jet engines** — every jet has its own turbine whine and roar, with afterburner
  crackle at high power on the types that had one.
- **Rivers & roads** — long meandering rivers and country roads arrive from the
  distance, wander across the corridor and off to the sides (and back). Rivers
  carry bombable bridges and barges; roads carry truck convoys driving both
  directions, keeping to their side of the road.
- **Limited ordnance** — you carry 30 bombs; the ground crew rearms you during a
  landing rollout alongside refueling.
- **Solid structures** — flying into a building, factory, tank, depot, or ship is
  an instant crash. Bridge decks are solid too, but you can fly *under* them.
- **Overtakers** — a minute into the sortie, some enemy planes come from *behind*,
  blow past you, then swing around and attack head-on.
- **Ground contact** — touching the ground away from a runway is a crash, except in the Harrier
  (open ground) and the Catalina and Beaver (water).

**More to fight:** trains on winding railways (kill the locomotive to stop the
whole train), tethered observation balloons, named enemy aces with kill
announcements, bomber formations with fighter escorts, enemy airfields (hangars,
control tower, parked planes, a searchlit guard gun), and — on the coast —
warships and lighthouses.

**Sortie objectives & achievements:** every flight gets a target ("destroy 3
tanks") worth bonus points, with a fresh one after each completion. One-time
achievements (fly under a bridge, run the canyon low, dead-stick landing, down
an ace...) award career XP.

**Day & night:** a five-minute cycle from bright day through orange dusk into
night — when AA searchlights sweep the sky, lock onto you, and shoot faster.

**Photo mode:** press P in flight to freeze the world and orbit the camera
(arrows orbit, W/S zoom).

## Aircraft models

The hangar menu has a **MODELS** switch with three looks for every aircraft
(yours and the enemy's). The choice is remembered between sessions.

| Style | What you get |
|-------|--------------|
| **Classic** | Low-poly models in flat colours, laid out from the same dimensions as their detailed versions. |
| **Detailed** | Airframes lofted from real cross-sections and airfoil profiles: rounded fuselages, elliptical / tapered / rounded-tip wings with dihedral and sweep, proper fins and rudders, radial engines with visible cylinders, spinners, exposed inline cylinder heads and exhaust stacks, framed or bubble canopies with a pilot inside, V-strut undercarriages, spats, interplane and cabane struts with rigging wires. Skins are painted procedurally: doped-fabric rib tapes or panel lines, and period-correct roundels, crosses, stars, fin flashes and rudder stripes. |
| **Photoreal** | The same airframes in their historical liveries: PC10 over clear-doped linen on the Camel and Bristol, *Black Maria*'s black cowl on the Sopwith Triplane, Fokker streaked dope on the Dr.I, printed lozenge wings on a blue and red D.VII, varnished plywood on the Albatros, French five-colour camouflage on the SPAD, Army blue and yellow on the P-26, RAF Dark Earth / Dark Green with Sky undersides, with squadron codes on the Spitfire and Gladiator, Luftwaffe splinter with mottled flanks and a yellow nose on the Bf 109, late-war greens on the Me 262, two greys on the Ho 229, the Flying Tigers' shark mouth on the P-40, olive drab over neutral grey on the P-38, bare metal with invasion stripes on the Mustang, Navy tri-colour on the Avenger, Soviet green over blue on the I-16. Over that: sun-faded mottle, panel lines and rivet rows baked into normal maps, exhaust staining, chipped leading edges, roughness/metalness maps and sky reflections on canopies and bare metal. Heavier on the GPU; skins are built once and cached. |

**No pauses in flight.** `src/warm.ts` builds and draws one of everything while the menu is up,
because a graphics card can hold the game up for 50 to 400 ms the first time it meets a new kind of
surface. When you add a new object or effect, add it to the list there.

**Scratch-built aircraft.** All 64 aircraft have their own hand-modelled airframe
(`src/aircraft/scratch/`), used by every style. They are laid out in metres from
the real types' dimensions, still entirely in code with no asset files:

- **Wright Flyer** — two drooping wings, elevators in front, two pushing propellers on chains, the
  pilot lying beside the engine. Its wingtips warp in a turn.
- **Blériot XI** — open lattice tail, wing-warping wires over a pylon, fan-shaped Anzani engine.
- **Fokker E.III** — shoulder wing braced from a pylon and a lower frame, horseshoe
  cowl in engine-turned aluminium, all-moving comma rudder and tailplane, 1915-style
  iron crosses. It has no ailerons, so the wings visibly *warp* in a turn, as the
  real one's did.
- **Sopwith F.1 Camel** — flat top wing over a dihedralled lower wing, gun hump with
  twin Vickers, ply cockpit panels, PC10 over clear-doped linen, ailerons on both wings.
- **Fokker Dr.I** — three thick wings tied by one broad strut a side, open-bottomed cowl
  with its two cooling holes, aerofoil axle fairing, finless comma rudder, streaked
  olive dope with red cowl, struts and wheels.
- **Albatros D.III** — moulded ply fuselage behind a big spinner, exposed Mercedes six
  with its exhaust manifold, V struts to a narrow lower wing, radiator in the top wing.
- **SPAD S.XIII** — round shuttered radiator, cylinder-bank fairings, long flank
  exhausts, extra mid-bay struts, French multi-colour camouflage.
- **Sopwith Triplane** — three narrow wings on single full-height struts, ailerons on all three.
- **Bristol F.2B** — fuselage slung between the wings, gunner facing aft with a ring-mounted Lewis.
- **Fokker D.VII** — car-type radiator, N struts and no bracing wires, lozenge fabric.
- **Boeing P-26** — wire-braced low wing, spatted wheels, open ring cowl.
- **Gloster Gladiator** — enclosed cockpit on a biplane, cantilever sprung legs.
- **Polikarpov I-16** — barrel body, shuttered cowl, enormous wing fillets.
- **Spitfire Mk I** — true elliptical wing, one radiator to starboard, patched gun ports.
- **Bf 109 E** — square-framed canopy, strut-braced tailplane, twin wing radiators.
- **P-40B** — deep chin, shark mouth, gear fairings under the wing.
- **P-51D** — bubble canopy, belly scoop, dorsal fin, D-Day stripes.
- **P-38** — twin turbocharged booms, nose guns, single tailplane with oval fins.
- **TBF Avenger** — torpedo-bay belly, long greenhouse, ball turret.
- **A6M2 Zero** — small black cowl, long rounded wings, many-framed greenhouse, red discs on pale lacquer.
- **F4U-1D Corsair** — inverted gull wing, long nose, 4 m propeller, rockets, glossy sea blue.
- **B-17G Flying Fortress** — four engines, plexiglass nose, chin, top, ball and tail turrets,
  sweeping dorsal fin, bare metal with red bands and a Triangle L.
- **Me 262** — triangular shark-nosed fuselage, swept wing, underslung jets.
- **Ho 229** — all wing, with buried jets, a bat tail and tip drag-rudder slots.
- **Piper J-3 Cub** — yellow fabric and a black lightning bolt, cylinders in the breeze, two seats in line.
- **Cessna 172 Skyhawk** — strutted high wing, glazed cabin for four, swept fin, wheel spats.
- **Piper Cherokee** — stubby untapered low wing, one-piece moving tailplane.
- **Beechcraft Bonanza** — V-tail, tapered wing, retracting wheels.
- **DHC-2 Beaver** — radial engine, plank wing, amphibious floats.
- **Cessna 208 Caravan** — long turboprop nose, freight pannier, island-airline colours.
- **Beechcraft King Air 200** — two turboprops, T-tail, cabin windows.
- **Learjet 35** — tip tanks, engines on the tail, T-tail.
- **Grumman AA-1** — sliding canopy, two seats side by side, castering nosewheel, white and
  orange paint with checkered tips.
- **Ju 87B Stuka** — cranked wing with flaps hung behind it, trousered legs with siren airscrews, yellow nose.
- **He 111H** — stepless glasshouse nose, dorsal and belly gunners, broad tapered wing.
- **P-47D Thunderbolt** — deep oval cowl in black and white checks, elliptical wings, eight guns.
- **Mosquito FB VI** — two seats side by side, two Merlins, four cannon and four guns in the nose, invasion stripes.
- **Lancaster B.I** — four Merlins, three turrets, oval twin fins, a Grand Slam slung in the open bomb bay.
- **PBY-5A Catalina** — boat hull under a pylon-mounted wing, waist blisters, tip floats, pre-war silver and chrome yellow.
- **F-86F Sabre** — lipped nose intake, swept wings and tail, six gun ports, yellow Korea bands.
- **MiG-15bis** — barrel body, split intake, wing fences, tailplane high on a huge fin.
- **F-4J Phantom II** — upturned wingtips, downturned tailplane, two crew, splitter-plate intakes, red and black tail.
- **MiG-21bis** — inlet cone, fat spine, small delta wing, brake-chute can under the fin.
- **AV-8B Harrier II** — half-round intakes with blow-in doors, drooping wing with outriggers, four
  nozzles that swing down to hover.
- **Su-27 Flanker** — drooping nose, engines in separate tunnels, long tail sting, splinter blues.
- **F-22A Raptor** — chined body, clipped-diamond wings and tailplanes, canted fins, flat nozzles.
- **AC-130H Spectre** — Hercules freighter with four guns in the port side, sensor ball, four-bladed propellers.
- **A-10C Warthog** — seven-barrelled cannon under a shark mouth, straight cranked wings hung with
  stores, engines high on the rear fuselage, twin fins.
- **F-14A Tomcat** — wings spread, fixed gloves, two crew, Phoenix missiles between the
  engines, black fins with skull and crossbones.
- **F-15C Eagle** — raked box intakes, upright twin fins on tail booms, snag-toothed tailplane.
- **F-16C Fighting Falcon** — frameless bubble canopy, chin intake, blended strakes, wingtip missiles.
- **F/A-18C Hornet** — curved leading-edge extensions, canted fins set ahead of the tailplane.
- **F-117A Nighthawk** — flat facets throughout, gold-tinted panes, grilled intakes, slot
  exhausts and a butterfly tail.
- **SR-71A Blackbird** — chines running from nose to delta wing, spiked inlets in mid-wing
  nacelles, inward-leaning all-moving fins, long afterburner plumes.
- **B-52H Stratofortress** — eight engines in four twin pods, drop tanks, chin turrets, tall
  fin with a gold band, and four-legged gear with wing outriggers.
- **Spirit of St. Louis** — no front window, a periscope, engine-turned cowl, N-X-211 on the wing.
- **Hawker Hurricane** — humped back, thick wing, eight guns, belly radiator, fabric ribs behind the cockpit.
- **Il-2M Sturmovik** — armoured nose, rear gunner, wheels in pods, rockets under a wooden wing.
- **Douglas DC-3** — swept leading edges, a row of cabin windows, polished metal in the game's own airline colours.
- **Bell X-1** — an orange bullet with four rocket chambers.
- **Mirage III** — delta wing, intake half-cones, blue, white and red rudder, two drop tanks and two missiles.
- **F-35B** — canted fins, lift-fan door, tail pipe that swings down to hover.
- **Concorde** — curved ogee wing, needle nose, four engines in two boxes.
- **B-2A Spirit** — saw-toothed flying wing, wraparound cabin windows, engines breathing and
  exhausting over the top.

The modern jets have all-moving tailplanes, afterburner flames, and pilots in helmets and visors.

The biplanes and triplanes have fabric that sags between the ribs; the later types
have panelled metal skins and retracting undercarriages. All have a pilot and
instruments, and the rotary engines spin with the propeller. To add another, describe
it as an `Airframe` (measurements, paint, fittings; `spad.ts` is a good template):
`assemble.ts` builds all three styles from that one description. Then register it in
`scratch/index.ts` and set `airframe` in `src/planes.ts`. `paint.ts` and `kit.ts` hold
the shared painting and geometry tools, and `classic.ts` the low-poly ones.

In the detailed and photoreal styles the planes also *move* like aircraft:
ailerons, elevators and rudder deflect with your inputs, the nose lags into a
turn, wings flex under a pull-up, the propeller blurs into a disc at speed,
exhausts flicker, the guns throw muzzle flashes, and retractable undercarriages
come down for landings and takeoffs.

**Drop-in real models (optional).** The photoreal style will use a real glTF
model for any aircraft you provide. Put `.glb` files under `public/models/` and
describe them in `public/models/manifest.json`, keyed by hangar id
(`spitfire`, `p51`, ...) or enemy tag (`enemy-bi`, `enemy-tri`, `enemy-mono`,
`enemy-ace`, `enemy-bomber`):

```json
{ "spitfire": { "file": "spitfire.glb", "rotY": 3.1416 } }
```

A loaded model is fitted automatically: its wingspan is laid along x, the nose
turned toward −z (the fin is taken as the tall end), then it is scaled to the
procedural airframe's span and centred on it. If the guess is wrong, add
`rotY` (radians) to the entry — `3.1416` for backwards, `1.5708` or `-1.5708`
for sideways — and `scale`, `x`, `y`, `z` to fine-tune. Set `"enabled": false` to
keep a model's files but fly the built-in one. Anything missing falls
back to the procedural build. The swap happens when the download finishes, so a
big model appears a few seconds into the first flight.

Free, downloadable, Creative Commons models exist on Sketchfab for every plane
in the hangar; `public/models/manifest.example.json` lists one suggestion per
aircraft with its source link (mostly CC-BY, one CC0 — credit the authors if
you redistribute). The workflow:

1. Sign in to Sketchfab (a free account is required to download).
2. Open a link from the example manifest and click **Download 3D Model → glTF**.
   You get a zip containing `scene.gltf`, `scene.bin` and a `textures` folder.
3. Extract the zip, and move that folder into `public/models/` renamed to the
   hangar id, e.g. `public/models/spitfire/scene.gltf`. (A single `.glb` saved
   as `public/models/spitfire.glb` works too.)
4. Run `npm run models`. It writes `public/models/manifest.json` for every
   model folder it finds, carrying over the source credits.
5. `npm run dev`, switch **MODELS** to Photoreal, pick the plane. If it flies
   backwards, set that entry's `"rotY"` to `3.1416` in `manifest.json` and
   reload; `scale`, `x`, `y`, `z` fine-tune the fit.
6. Shrink it before committing. Sketchfab exports are big (a single `scene.bin`
   can top 100 MB, which GitHub refuses outright, and every visitor downloads
   whatever you ship). One command compresses the mesh and caps the textures:
   ```bash
   npx @gltf-transform/cli optimize public/models/dr1/scene.gltf public/models/dr1/scene.glb --texture-size 1024
   ```
   then delete the original `scene.gltf`, `scene.bin` and `textures/` folder, and
   rerun `npm run models` so the manifest points at the new `.glb`. A few MB per
   plane is a good target.
7. Commit `public/models/` and push — the Pages workflow deploys it.

## Scoring

| Target | Points |
|--------|--------|
| Enemy ace | 500 |
| Castle | 400 |
| Heavy bomber | 350 |
| Zeppelin | 300 |
| Enemy triplane | 150 |
| Bridge | 150 |
| Factory | 125 |
| Enemy monoplane | 120 |
| Enemy biplane | 100 |
| Tank (mobile, fires back) | 100 |
| Ship (river barge) | 100 |
| Fuel depot | 100 |
| AA gun | 75 |
| Truck | 60 |
| Building | 50 |

## The 8-bit version

[`x16/`](x16/) holds a second, independent take on the same game: a ground-up
**65C02 assembly** port for the [Commander X16](https://www.commanderx16.com/),
the machine Blue Max would have been written for. None of the TypeScript carries
over — only the design.

It runs a diagonally scrolling VERA tile layer for the landscape, 55 sprites for
everything that moves, the KERNAL text layer as a transparent HUD, and the VERA
PSG for engine, guns, explosions and a three-voice theme. Terrain is generated on
the fly from a permutation hash, so the world is endless out of a 64×64 map. As
with the 3D version there are no external assets: every tile, sprite and palette
entry is drawn by a generator script.

Grab [`x16/BLUEMAX.PRG`](x16/BLUEMAX.PRG) and run it in
[x16-emulator](https://github.com/X16Community/x16-emulator) or on real hardware.
See [`x16/README.md`](x16/README.md) for controls and build instructions.

[`bluemax3d/`](bluemax3d/) is a second X16 build that goes after *this* game's
look instead: sky and horizon, the ground falling away in perspective, and the
aeroplane seen from behind with its shadow tracking underneath. VERA has no
Mode 7, so the perspective is done with raster bands — the vertical scroll is
rewritten on every band so each screen row samples the tilemap at a different
depth. Run [`bluemax3d/BLUEMAX3D.PRG`](bluemax3d/BLUEMAX3D.PRG); details in
[`bluemax3d/README.md`](bluemax3d/README.md).

## Development

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # type-check + production build to dist/
npm run thumbs   # re-record the hangar's spinning pictures (needs Chrome or Edge)
```

The hangar menu shows recordings of the models, so it opens without building any. They are
animated WebP files in `public/thumbs/<style>/`, made by `scripts/thumbs.mjs`. After adding or
changing an aircraft run `npm run thumbs -- <id>` and commit the result; a plane with no
recording is drawn live as a still picture instead.

## Deployment

Pushes to `master` auto-deploy to GitHub Pages via the workflow in
`.github/workflows/deploy.yml` (build → upload `dist/` → deploy).

## Scenery

Everything is generated in code, with no image or model files. `src/terrain.ts` builds the
land in chunks; `src/scenery/` holds the rest: `sky.ts`, `flora.ts` (plants and animals),
`lanes.ts` (rivers, roads, railways, hills), `buildings.ts`, `vehicles.ts`, and the shared
`materials.ts`, `textures.ts` and `kit.ts`. If frames stay slow for a few seconds the game
lowers the drawing resolution, then thins out the trees.

## Stack

- [Three.js](https://threejs.org/) — WebGL renderer (instanced plants, merged
  building meshes, shader-drawn ground and water, directional shadows, fog)
- WebAudio — fully procedural sound (propeller and jet engines, guns, bomb whistle, explosions,
  rain, thunder, the Stuka's siren) **and a generative adventure theme**: an 8-bar heroic loop with
  bass, chord pads, soaring lead, and percussion, all sequenced from oscillators;
  no audio files anywhere
- [TypeScript](https://www.typescriptlang.org/) — strict mode
- [Vite](https://vitejs.dev/) — dev server + bundler
- DOM/CSS HUD and modal overlays (no in-canvas UI); fills the browser window and
  supports fullscreen (F key or the ⛶ button)
