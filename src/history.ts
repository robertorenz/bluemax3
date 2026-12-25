/**
 * The real history of every aircraft in the hangar. Figures and stories were checked against the
 * English Wikipedia articles named in `wiki` in December 2026.
 */
export interface History {
  maker: string;
  country: string;
  role: string;
  /** The version the figures are for. */
  mark: string;
  flew: string;
  built: string;
  crew: string;
  engine: string;
  kmh: number;
  /** What `kmh` is, unless it is the top speed. */
  pace?: 'Cruising speed' | 'Estimated speed';
  mach?: number;
  /** Wingspan in metres. */
  span: number;
  story: [string, string];
  facts: string[];
  wiki: string;
}

export const HISTORY: Record<string, History> = {
  // ------------------------------------------------------------------ World War I
  eindecker: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'E.III', flew: '1915', built: '249', crew: '1',
    engine: 'Oberursel U.I rotary, 100 hp', kmh: 140, span: 9.52, wiki: 'Fokker_E.III',
    story: [
      'Before this aeroplane, pilots had no good way of shooting forwards: the propeller was in the way. The Eindecker ("one-wing") carried a synchroniser that let its machine gun fire between the turning blades, so the pilot could simply point the whole aircraft at the target.',
      'From the summer of 1915 it caused such losses that the Allies called the period the "Fokker Scourge". It ended in early 1916, when new fighters such as the Airco DH.2 arrived.',
    ],
    facts: ['Max Immelmann and Oswald Boelcke, the first famous German aces, made their names in it.', 'It had no ailerons. To roll, the pilot bent the whole wing with cables.'],
  },
  camel: {
    maker: 'Sopwith', country: 'United Kingdom', role: 'Fighter', mark: 'F.1', flew: 'December 1916', built: '5,490', crew: '1',
    engine: 'Clerget 9B rotary, 130 hp', kmh: 182, span: 8.53, wiki: 'Sopwith_Camel',
    story: [
      'Camels were credited with 1,294 enemy aircraft, more than any other Allied fighter of the war. Engine, guns, fuel and pilot were all packed into the front seven feet, which made it wonderfully quick to turn.',
      'It was also dangerous to its own pilots. The heavy spinning engine pulled the nose about, and many beginners crashed on take-off. Those who mastered it had one of the best dogfighters in the sky.',
    ],
    facts: ['The name comes from the metal "hump" over the gun breeches. It was never official.', 'Because of the spinning engine it turned right much faster than left.'],
  },
  dr1: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'Dr.I', flew: 'July 1917', built: '320', crew: '1',
    engine: 'Oberursel Ur.II rotary, 110 hp', kmh: 180, span: 7.19, wiki: 'Fokker_Dr.I',
    story: [
      'Germany was so impressed by the Sopwith Triplane that its makers rushed to build three-winged fighters of their own. Fokker\'s climbed superbly and turned tightly, but it was slower than the Allied fighters it met.',
      'It is remembered for one pilot: Manfred von Richthofen, the Red Baron, who was killed in his red triplane on 21 April 1918. In late 1917 the type had been grounded after wing failures blamed on poor workmanship.',
    ],
    facts: ['Only 19 of the Red Baron\'s 80 victories were scored in a triplane.', 'No complete original survives. One of Richthofen\'s was in a Berlin museum until bombs destroyed it in World War II.'],
  },
  albatros: {
    maker: 'Albatros', country: 'Germany', role: 'Fighter', mark: 'D.III, German-built', flew: 'August 1916', built: '1,866', crew: '1',
    engine: 'Mercedes D.IIIa, 170 hp', kmh: 175, span: 9.05, wiki: 'Albatros_D.III',
    story: [
      'With two machine guns and a smooth plywood body, the D.III ruled the Western Front in the spring of 1917. The Royal Flying Corps lost so many aircraft that it remembered the month as "Bloody April".',
      'Its narrow lower wing was borrowed from the French Nieuport, and so was the Nieuport\'s weakness: it could twist and crack in a fast dive. Richthofen himself landed one with a cracked wing in January 1917.',
    ],
    facts: ['British airmen called it the "V-strutter", after the V-shaped struts between its wings.', 'The versions built in Austria were stronger. Poland flew them until 1923.'],
  },
  spad: {
    maker: 'SPAD', country: 'France', role: 'Fighter', mark: 'S.XIII', flew: 'April 1917', built: '8,472', crew: '1',
    engine: 'Hispano-Suiza 8B V8, 200 hp', kmh: 211, span: 8.25, wiki: 'SPAD_S.XIII',
    story: [
      'The French ace Georges Guynemer wrote to SPAD\'s designer to complain that his old fighter was no longer a match for the enemy. The answer was the S.XIII: faster, stronger and with two guns.',
      'It did not turn as tightly as its rivals, but it could dive away from almost anything. René Fonck, the highest-scoring Allied ace with 75 victories, flew it, and so did America\'s Eddie Rickenbacker, who had 26.',
    ],
    facts: ['The Italian ace Francesco Baracca flew SPADs with a prancing black horse on the side. Enzo Ferrari later put that horse on his cars.'],
  },
  soptri: {
    maker: 'Sopwith', country: 'United Kingdom', role: 'Fighter', mark: 'Triplane, Clerget 9B', flew: 'May 1916', built: '147', crew: '1',
    engine: 'Clerget 9B rotary, 130 hp', kmh: 188, span: 8.08, wiki: 'Sopwith_Triplane',
    story: [
      'Three narrow wings gave the pilot a better view and the aircraft a tremendous climb. The Royal Naval Air Service took it to France at the end of 1916, and it soon outclassed what the Germans had.',
      'Only 147 were built, yet it alarmed the enemy so much that German and Austrian makers produced 34 different triplane prototypes. The best known became the Fokker Dr.I.',
    ],
    facts: ['The "Black Flight" of 10 Naval Squadron claimed 87 German aircraft in three months. Its leader Raymond Collishaw flew one called Black Maria.', 'Pilots called it the Tripehound.'],
  },
  bristol: {
    maker: 'Bristol', country: 'United Kingdom', role: 'Two-seat fighter', mark: 'F.2B', flew: 'September 1916', built: '5,329', crew: '2',
    engine: 'Rolls-Royce Falcon III V12, 275 hp', kmh: 198, span: 11.96, wiki: 'Bristol_F.2_Fighter',
    story: [
      'Its first patrol was a disaster. On 5 April 1917 six Bristols met five Albatros fighters led by Richthofen, and four of the six were shot down. The crews had held formation and relied on the gunners in the back, as they had been taught.',
      'Then pilots tried something else: flying it like a small fighter, with the gunner as a bonus. It turned out to be fast, tough and agile, and became one of the most successful aircraft of the war.',
    ],
    facts: ['The Canadian Andrew McKeever claimed 30 victories in it by the end of 1917.', 'The "Brisfit" served the RAF until 1932.'],
  },
  d7: {
    maker: 'Fokker', country: 'Germany', role: 'Fighter', mark: 'D.VII, Mercedes engine', flew: 'January 1918', built: 'About 3,300', crew: '1',
    engine: 'Mercedes D.III, 160 hp', kmh: 189, span: 8.9, wiki: 'Fokker_D.VII',
    story: [
      'Many think this was the best fighter of the war. It was easy to fly, and it could hang on its propeller to shoot at an enemy from below without stalling. People said it could turn a mediocre pilot into a good one and a good pilot into an ace.',
      'Richthofen tested the prototype, asked for changes and then praised it as the best in the contest. He died days before it reached the front.',
    ],
    facts: ['It has the honour of being named in the Armistice, which demanded that Germany hand over every D.VII.', 'Anthony Fokker smuggled many of them into the Netherlands by train.'],
  },

  // ------------------------------------------------------------------ Between the wars
  p26: {
    maker: 'Boeing', country: 'United States', role: 'Fighter', mark: 'P-26A', flew: 'March 1932', built: '151', crew: '1',
    engine: 'Pratt & Whitney R-1340 Wasp, 600 hp', kmh: 377, span: 8.5, wiki: 'Boeing_P-26_Peashooter',
    story: [
      'The Peashooter stands between two ages. It was America\'s first all-metal production fighter and its first monoplane fighter, yet it still had an open cockpit, fixed wheels and wires holding up the wings. No later US Army fighter had any of those.',
      'By 1941 it was hopelessly out of date, but Filipino pilots led by Captain Jesús Villamor still took theirs up against Japanese Zeros, and claimed four victories.',
    ],
    facts: ['The tall headrest was added to protect the pilot if the aircraft turned over on landing.', 'Guatemala flew its last ones until 1956.'],
  },
  gladiator: {
    maker: 'Gloster', country: 'United Kingdom', role: 'Fighter', mark: 'Mk I', flew: 'September 1934', built: '747', crew: '1',
    engine: 'Bristol Mercury IX, 830 hp', kmh: 407, span: 9.83, wiki: 'Gloster_Gladiator',
    story: [
      'This was Britain\'s last biplane fighter and its first with a closed cockpit. It entered service in 1937, only a year before the Spitfire, so it was old-fashioned almost at once.',
      'It fought all the same, in Norway, Greece, the desert and over Malta. South African ace Pat Pattle scored 15 of his victories in one.',
    ],
    facts: ['The story that three Gladiators called Faith, Hope and Charity defended Malta alone is a myth. There were more, and the names came later.', 'Roald Dahl, who wrote Charlie and the Chocolate Factory, was a Gladiator pilot.'],
  },
  i16: {
    maker: 'Polikarpov', country: 'Soviet Union', role: 'Fighter', mark: 'Type 24', flew: 'December 1933', built: '10,292', crew: '1',
    engine: 'Shvetsov M-63 radial, 1,100 hp', kmh: 489, span: 9, wiki: 'Polikarpov_I-16',
    story: [
      'When other air forces were still buying biplanes, the Soviet Union had this: the first fighter in service with a single unbraced low wing and wheels that folded away. In the mid-1930s nothing else was so modern.',
      'It fought in Spain, in China, against Japan in Mongolia and against Finland. By 1941 German fighters had overtaken it, but it had to hold the line until better ones were ready.',
    ],
    facts: ['In Spain its friends called it Mosca (the fly), and its enemies called it Rata (the rat).', 'The pilot wound the wheels up by hand with a crank.'],
  },

  // ------------------------------------------------------------------ World War II
  spitfire: {
    maker: 'Supermarine', country: 'United Kingdom', role: 'Fighter', mark: 'Mk I', flew: 'March 1936', built: 'More than 20,300', crew: '1',
    engine: 'Rolls-Royce Merlin II V12, 1,030 hp', kmh: 583, span: 11.23, wiki: 'Supermarine_Spitfire',
    story: [
      'Its thin, curved wing made the Spitfire fast and beautiful at the same time. In the Battle of Britain in 1940 it generally took on the German fighters while the more numerous Hurricane flew more of the missions.',
      'It was the only British fighter built from the first day of the war to the last. The final versions had twice the engine power of the first.',
    ],
    facts: ['Its designer, R. J. Mitchell, died of cancer in 1937, aged 42. He never saw it go to war.', 'Mitchell is said to have called Spitfire "just the sort of bloody silly name they would choose".'],
  },
  catalina: {
    maker: 'Consolidated', country: 'United States', role: 'Flying boat', mark: 'PBY-5A', flew: 'March 1935', built: '3,308', crew: '8',
    engine: '2 × Pratt & Whitney Twin Wasp, 1,200 hp each', kmh: 315, span: 31.7, wiki: 'Consolidated_PBY_Catalina',
    story: [
      'The Catalina was slow, but it could stay in the air for most of a day, land on the sea and look for almost anything. It hunted submarines, laid mines, carried supplies and rescued airmen from the water.',
      'A Catalina found the German battleship Bismarck in May 1941. Another spotted the Japanese fleet on its way to Midway in June 1942.',
    ],
    facts: ['In 1945 one landed in high seas to save 56 men from the cruiser Indianapolis. When the cabin was full, the crew tied sailors to the wings.', 'Qantas flew them across the Indian Ocean for up to 32 hours. Passengers saw the sun rise twice.'],
  },
  bf109: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Fighter', mark: 'Bf 109 E', flew: 'May 1935', built: '34,248', crew: '1',
    engine: 'Daimler-Benz DB 601 V12, about 1,100 hp', kmh: 560, span: 9.87, wiki: 'Messerschmitt_Bf_109',
    story: [
      'No fighter has ever been built in greater numbers. It first fought in the Spanish Civil War and was still in production when Germany surrendered in 1945.',
      'In the Battle of Britain it was an even match for the Spitfire, but it carried too little fuel to stay with the bombers over England for long. Its narrow wheels also made it tricky on the ground.',
    ],
    facts: ['The first prototype flew with a British Rolls-Royce engine, because the German ones were not ready.', 'Erich Hartmann, the highest-scoring ace in history with 352 victories, flew it.'],
  },
  he111: {
    maker: 'Heinkel', country: 'Germany', role: 'Bomber', mark: 'H-16', flew: 'February 1935', built: 'About 6,500', crew: '5',
    engine: '2 × Junkers Jumo 211 V12, about 1,300 hp each', kmh: 440, span: 22.6, wiki: 'Heinkel_He_111',
    story: [
      'Germany was not allowed to have bombers in the early 1930s, so this one was developed under the cover of a civil transport. A dozen really were built as airliners.',
      'It did well in Spain and at the start of the war. In the Battle of Britain its few guns could not keep fighters away, but with nothing to replace it, it served to the end as a bomber, torpedo carrier and transport.',
    ],
    facts: ['Two were joined wing to wing, with a fifth engine in the middle, to tow giant gliders.', 'Spain went on building its own version after the war.'],
  },
  zero: {
    maker: 'Mitsubishi', country: 'Japan', role: 'Carrier fighter', mark: 'A6M2 Model 21', flew: 'April 1939', built: '10,939', crew: '1',
    engine: 'Nakajima Sakae 12 radial, 940 hp', kmh: 533, span: 12, wiki: 'Mitsubishi_A6M_Zero',
    story: [
      'The Zero could out-turn every fighter it met, and it could fly more than 2,600 km. In 1941 it kept appearing in places where the Allies thought no Japanese fighter could reach.',
      'The price was protection: to save weight it had almost no armour. Allied pilots learned never to turn with it, but to dive, shoot and climb away. By 1943 newer American fighters had the upper hand.',
    ],
    facts: ['The name comes from its year of service, 1940. That was 2600 in the Japanese imperial calendar, and it was named after the last digit.', 'In 1942 the Americans recovered an almost intact Zero in Alaska and used it to learn its weaknesses.'],
  },
  stuka: {
    maker: 'Junkers', country: 'Germany', role: 'Dive bomber', mark: 'Ju 87 B', flew: 'September 1935', built: 'About 6,000', crew: '2',
    engine: 'Junkers Jumo 211 V12, 1,200 hp', kmh: 383, span: 13.8, wiki: 'Junkers_Ju_87',
    story: [
      'Stuka is short for the German word for dive bomber. It dived almost straight down at its target, which made it far more accurate than bombers of the time, and it led the attacks on Poland and France.',
      'It was slow and nearly helpless against fighters. Over Britain in 1940 it needed a heavy escort, so it was moved to fronts where the sky was safer.',
    ],
    facts: ['The famous wail came from sirens on the wheel legs. They slowed the aircraft by 20 to 25 km/h.', 'It could pull itself out of the dive, in case the pilot had blacked out.', 'Films still use its siren as the sound of any crashing aeroplane.'],
  },
  p40: {
    maker: 'Curtiss', country: 'United States', role: 'Fighter', mark: 'P-40E', flew: 'October 1938', built: '13,738', crew: '1',
    engine: 'Allison V-1710 V12, 1,240 hp', kmh: 581, span: 11.37, wiki: 'Curtiss_P-40_Warhawk',
    story: [
      'The P-40 was never the best fighter of its day, but it was sturdy, it dived well and it was there when it was needed: in North Africa, the Soviet Union, the Pacific and China.',
      'It is best known for the Flying Tigers, American volunteers who fought for China. Their records claim 297 enemy aircraft destroyed in about six months, for four of their own lost in air combat.',
    ],
    facts: ['The shark mouth was a copy of a copy. The Tigers saw it in a picture of RAF P-40s in Africa, and the RAF had taken it from German Bf 110s.', 'Only the Mustang and the Thunderbolt were built in greater numbers among US fighters.'],
  },
  p38: {
    maker: 'Lockheed', country: 'United States', role: 'Fighter', mark: 'P-38L', flew: 'January 1939', built: '10,037', crew: '1',
    engine: '2 × Allison V-1710 V12, 1,600 hp each', kmh: 666, span: 15.85, wiki: 'Lockheed_P-38_Lightning',
    story: [
      'Two engines, two tails and the pilot in a pod between them: nothing else looked like it. With all its guns in the nose, it could hit targets much farther away than fighters with guns in the wings.',
      'It was at its best over the Pacific, where long range and a spare engine mattered. In April 1943, P-38s flew a very long way over the sea to shoot down Admiral Yamamoto, who had planned the attack on Pearl Harbor.',
    ],
    facts: ['America\'s top ace, Richard Bong, scored all 40 of his victories in P-38s.', 'Antoine de Saint-Exupéry, who wrote The Little Prince, vanished in one in 1944. Its wreck was recovered from the Mediterranean in 2003.', 'Its propellers turned in opposite directions, so it did not pull to one side.'],
  },
  p51: {
    maker: 'North American', country: 'United States', role: 'Fighter', mark: 'P-51D', flew: 'October 1940', built: '15,686', crew: '1',
    engine: 'Packard Merlin V12, 1,490 hp', kmh: 708, span: 11.28, wiki: 'North_American_P-51_Mustang',
    story: [
      'The Mustang began as a British order, and the first one was finished just 102 days after the contract was signed. It was good low down but weak at height, until it was given the Spitfire\'s Merlin engine.',
      'That changed the air war. From late 1943 Mustangs could escort bombers all the way to Berlin and back, and still outfight the defenders when they got there.',
    ],
    facts: ['Göring was quoted as saying: "When I saw Mustangs over Berlin, I knew the jig was up."', 'The Tuskegee Airmen, the first Black American fighter pilots, flew red-tailed Mustangs.', 'The Dominican Republic kept some in service until 1984.'],
  },
  corsair: {
    maker: 'Vought', country: 'United States', role: 'Carrier fighter', mark: 'F4U-4', flew: 'May 1940', built: 'More than 12,500', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp, 2,380 hp', kmh: 718, span: 12.5, wiki: 'Vought_F4U_Corsair',
    story: [
      'The designers chose the most powerful engine they could get, and it needed a huge propeller. To keep the blades off the ground without long, weak wheel legs, they bent the wings.',
      'Early Corsairs were difficult to land on carriers, so US Marines flew them from island airstrips first. Pilots claimed more than 11 victories for every Corsair lost in air combat.',
    ],
    facts: ['It stayed in production until 1953.', 'Its last battles were in 1969, when Honduras and El Salvador both flew Corsairs in the "Football War".', 'Books say the Japanese called it "Whistling Death", but Japanese sources do not support that.'],
  },
  p47: {
    maker: 'Republic', country: 'United States', role: 'Fighter-bomber', mark: 'P-47D', flew: 'May 1941', built: '15,636', crew: '1',
    engine: 'Pratt & Whitney R-2800 Double Wasp, 2,000 hp', kmh: 715, span: 12.42, wiki: 'Republic_P-47_Thunderbolt',
    story: [
      'Fully loaded it weighed up to eight tons, making it one of the heaviest fighters of the war. Much of the deep body held pipes for a turbocharger, which let the engine breathe in thin air high up.',
      'It carried eight heavy machine guns and was famous for bringing its pilot home with terrible damage. Later in the war it became the US Army\'s main fighter-bomber.',
    ],
    facts: ['Pilots called it the "Jug", because it was shaped like a milk jug.', 'The A-10 "Warthog" is officially the Thunderbolt II, named after it.'],
  },
  tbf: {
    maker: 'Grumman', country: 'United States', role: 'Torpedo bomber', mark: 'TBF', flew: 'August 1941', built: '9,839', crew: '3',
    engine: 'Wright Twin Cyclone R-2600, 1,700 hp', kmh: 447, span: 16.51, wiki: 'Grumman_TBF_Avenger',
    story: [
      'Its first battle was Midway, in June 1942. Six went out, and only one came back, badly damaged. It went on to become the most widely used torpedo bomber of the war.',
      'Avengers helped to sink the two largest battleships ever built, Yamato and Musashi, and about 30 submarines.',
    ],
    facts: ['George H. W. Bush, later US president, flew one in the Pacific. Actor Paul Newman was an Avenger gunner.', 'Flight 19, five Avengers lost in December 1945, helped to start the legend of the Bermuda Triangle.'],
  },
  mosquito: {
    maker: 'de Havilland', country: 'United Kingdom', role: 'Fast bomber', mark: 'B Mk XVI', flew: 'November 1940', built: '7,781', crew: '2',
    engine: '2 × Rolls-Royce Merlin V12, 1,710 hp each', kmh: 668, span: 16.51, wiki: 'De_Havilland_Mosquito',
    story: [
      'The idea sounded mad: a wooden bomber with no guns, relying only on speed. But wood was plentiful, and furniture makers already knew how to work it. In 1941 it was one of the fastest aircraft in the world.',
      'It ended up doing nearly everything: bomber, night fighter, spy plane and low-level raider, including the attack on Amiens prison in 1944.',
    ],
    facts: ['In January 1943 Mosquitos knocked Berlin radio off the air just as Hermann Göring was speaking.', 'Göring complained that the British were turning out a beautiful wooden aircraft in every piano factory.'],
  },
  b17: {
    maker: 'Boeing', country: 'United States', role: 'Heavy bomber', mark: 'B-17G', flew: 'July 1935', built: '12,731', crew: '10',
    engine: '4 × Wright Cyclone R-1820, 1,200 hp each', kmh: 475, span: 31.62, wiki: 'Boeing_B-17_Flying_Fortress',
    story: [
      'American crews flew the B-17 over Germany by day, in tight formations so that their guns could protect each other. Losses were heavy until long-range fighters could go with them.',
      'It became famous for getting home with damage that should have brought it down. B-17s dropped more than 640,000 tons of bombs on Germany and occupied Europe.',
    ],
    facts: ['A Seattle newspaper reporter invented the name Flying Fortress when he saw how many guns it had.', 'The prototype crashed in 1935 because a control lock had been left on. The checklist that pilots still use today was the result.'],
  },
  lancaster: {
    maker: 'Avro', country: 'United Kingdom', role: 'Heavy bomber', mark: 'Mk I', flew: 'January 1941', built: '7,377', crew: '7',
    engine: '4 × Rolls-Royce Merlin XX V12, 1,280 hp each', kmh: 454, span: 31.09, wiki: 'Avro_Lancaster',
    story: [
      'The Lancaster grew out of a failure, the two-engined Manchester. With four reliable Merlins it became the RAF\'s main night bomber and flew about 156,000 missions.',
      'In 1943, 617 Squadron used it to break German dams with bombs that bounced across the water. Later it carried the 10-ton Grand Slam, the heaviest bomb of the war.',
    ],
    facts: ['Only 35 Lancasters completed more than 100 missions.', 'Two can still fly, one in Britain and one in Canada.'],
  },
  me262: {
    maker: 'Messerschmitt', country: 'Germany', role: 'Jet fighter', mark: 'A-1a', flew: 'July 1942 on jet power', built: '1,430', crew: '1',
    engine: '2 × Junkers Jumo 004 jets', kmh: 900, span: 12.6, wiki: 'Messerschmitt_Me_262',
    story: [
      'The Schwalbe ("swallow") was the world\'s first jet fighter in service, and faster than any Allied fighter. German pilots claimed 542 victories in it.',
      'It arrived too late, in mid-1944, and its engines were fragile. Allied pilots found the answer: catch it while it was taking off or landing, when it was slow.',
    ],
    facts: ['Good steel was so scarce that an engine needed an overhaul after 25 hours.', 'Many people blame its delay on Hitler, who wanted it as a bomber. Problems with the engines mattered more.'],
  },
  ho229: {
    maker: 'Horten brothers', country: 'Germany', role: 'Experimental jet', mark: 'H.IX V2', flew: 'February 1945 on jet power', built: '3 prototypes', crew: '1',
    engine: '2 × Junkers Jumo 004 jets', kmh: 960, pace: 'Estimated speed', span: 16.8, wiki: 'Horten_Ho_229',
    story: [
      'Göring asked for a bomber that could carry 1,000 kg for 1,000 km at 1,000 km/h. Two brothers, Walter and Reimar Horten, answered with a jet that was all wing, with no body and no tail.',
      'It flew under its own power only a few times. On 18 February 1945 an engine failed and test pilot Erwin Ziller was killed. The war ended before another could fly.',
    ],
    facts: ['It was made largely of wood. The claim that it was meant to be a stealth aircraft came decades later, and tests of the glue found no sign of the special charcoal.', 'The last one is in the Smithsonian\'s museum near Washington.'],
  },

  // ------------------------------------------------------------------ Korea to Vietnam
  f86: {
    maker: 'North American', country: 'United States', role: 'Jet fighter', mark: 'F-86F', flew: 'October 1947', built: '9,860', crew: '1',
    engine: 'General Electric J47 jet', kmh: 1106, span: 11.91, wiki: 'North_American_F-86_Sabre',
    story: [
      'The Sabre was America\'s first swept-wing fighter. In Korea it met the Soviet-built MiG-15 in the first big battles between jets, over an area that pilots called MiG Alley.',
      'The two were closely matched. The MiG climbed better and hit harder, while the Sabre could out-dive it and had a better gunsight.',
    ],
    facts: ['In 1953 Jacqueline Cochran became the first woman to break the sound barrier, in a Canadian-built Sabre.', 'Bolivia flew Sabres until 1994.'],
  },
  mig15: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Jet fighter', mark: 'MiG-15bis', flew: 'December 1947', built: 'More than 17,000', crew: '1',
    engine: 'Klimov VK-1 jet', kmh: 1076, span: 10.08, wiki: 'Mikoyan-Gurevich_MiG-15',
    story: [
      'Soviet designers had a fine airframe but no engine good enough for it. Britain solved the problem by selling them Rolls-Royce Nene jets after the war, which were quickly copied.',
      'When it appeared over Korea in 1950 it shocked the West: it was better than every jet there until the Sabre arrived. It is one of the most-produced jets ever.',
    ],
    facts: ['In 1953 the North Korean pilot No Kum-sok landed his in the South and received a $100,000 reward.', 'Yuri Gagarin, the first person in space, died in a two-seat MiG-15 in 1968.'],
  },
  f4: {
    maker: 'McDonnell', country: 'United States', role: 'Fighter-bomber', mark: 'F-4E', flew: 'May 1958', built: '5,195', crew: '2',
    engine: '2 × General Electric J79 jets', kmh: 2370, mach: 2.23, span: 11.7, wiki: 'McDonnell_Douglas_F-4_Phantom_II',
    story: [
      'The Phantom was built to protect the US fleet with missiles alone. It was big, smoky and enormously powerful, and it set 15 world records, including speed and altitude.',
      'In Vietnam its crews found that missiles often missed and that they badly missed having a gun. The F-4E finally got one in the nose.',
    ],
    facts: ['It is the only aircraft that both US display teams, the Thunderbirds and the Blue Angels, have flown.', 'The air forces of 11 other countries bought it.'],
  },
  mig21: {
    maker: 'Mikoyan-Gurevich', country: 'Soviet Union', role: 'Jet fighter', mark: 'MiG-21bis', flew: 'February 1955', built: '11,496', crew: '1',
    engine: 'Tumansky R-25 jet', kmh: 2175, mach: 2.05, span: 7.15, wiki: 'Mikoyan-Gurevich_MiG-21',
    story: [
      'Simple, small, cheap and twice as fast as sound, the MiG-21 is the most-produced supersonic jet in history. About 60 countries on four continents have flown it.',
      'Over Vietnam it was a serious opponent for the much larger Phantom. It carried little fuel and few weapons, but it was hard to see and quick to strike.',
    ],
    facts: ['In Vietnam it was called the "silver swallow".', 'Some are still in service, seventy years after the first flight.'],
  },
  ac130: {
    maker: 'Lockheed', country: 'United States', role: 'Gunship', mark: 'AC-130', flew: '1967', built: 'Converted from C-130 transports', crew: '7 or more',
    engine: '4 × Allison T56 turboprops', kmh: 669, span: 40.4, wiki: 'Lockheed_AC-130',
    story: [
      'In Vietnam the US Air Force put guns in the side of old transports and flew circles around the target, so that the guns always pointed at it. It worked so well that the bigger Hercules was converted as well.',
      'All of its guns point out of the left side. It can stay over one place and protect troops on the ground for hours, mostly at night.',
    ],
    facts: ['One of its guns is a 105 mm cannon, normally a piece of field artillery.', 'The circling trick is called a pylon turn, and you can fly it in this game.'],
  },
  sr71: {
    maker: 'Lockheed', country: 'United States', role: 'Spy plane', mark: 'SR-71A', flew: 'December 1964', built: '32', crew: '2',
    engine: '2 × Pratt & Whitney J58 jets', kmh: 3540, mach: 3.3, span: 16.94, wiki: 'Lockheed_SR-71_Blackbird',
    story: [
      'The Blackbird photographed the world from 26 km up at more than three times the speed of sound. If a missile was fired at it, the standard answer was to go faster.',
      'It set its speed record in 1976, and no other jet with a crew has beaten it. At that speed the air heats the skin so much that the aircraft had to be made mostly of titanium.',
    ],
    facts: ['On the ground it leaked fuel, because its panels only fitted tightly once they were hot.', 'In 1974 it flew from New York to London in 1 hour 54 minutes.'],
  },
  b52: {
    maker: 'Boeing', country: 'United States', role: 'Heavy bomber', mark: 'B-52H', flew: 'April 1952', built: '744', crew: '5',
    engine: '8 × Pratt & Whitney TF33 jets', kmh: 1046, span: 56.4, wiki: 'Boeing_B-52_Stratofortress',
    story: [
      'In 1948 the Air Force turned down Boeing\'s propeller-driven design. The engineers went back to their hotel in Dayton, Ohio, and redrew the bomber with jets in a few days. They bought supplies at a hobby shop to build the model.',
      'Meant to carry atomic bombs, it has dropped ordinary ones from Vietnam to Afghanistan. It is due to serve into the 2050s, about a hundred years after its first flight.',
    ],
    facts: ['The last one was built in 1962.', 'From wingtip to wingtip it is longer than the Wright brothers\' whole first flight.'],
  },

  // ------------------------------------------------------------------ Modern jets
  f14: {
    maker: 'Grumman', country: 'United States', role: 'Carrier fighter', mark: 'F-14D', flew: 'December 1970', built: '712', crew: '2',
    engine: '2 × General Electric F110 jets', kmh: 2485, mach: 2.34, span: 19.55, wiki: 'Grumman_F-14_Tomcat',
    story: [
      'The Tomcat had to protect aircraft carriers from bombers a long way off, so it carried a huge radar and long-range Phoenix missiles. Its wings swing back for speed and forward for landing, and a computer does it automatically.',
      'The US Navy retired it in 2006. Iran, which bought its Tomcats before the 1979 revolution, was the only other country ever to fly it.',
    ],
    facts: ['The 1986 film Top Gun made it a star.', 'Its first US victories were over two Libyan jets above the Gulf of Sidra in 1981.'],
  },
  a10: {
    maker: 'Fairchild Republic', country: 'United States', role: 'Ground attack', mark: 'A-10C', flew: 'May 1972', built: '716', crew: '1',
    engine: '2 × General Electric TF34 jets', kmh: 706, span: 17.53, wiki: 'Fairchild_Republic_A-10_Thunderbolt_II',
    story: [
      'The Warthog was designed around its gun, a seven-barrelled 30 mm cannon made to destroy tanks. It is slow on purpose: it has to see soldiers on the ground and help them.',
      'It is also built to be hit. The pilot sits in a 540 kg "bathtub" of titanium, and the aircraft can fly home on cables if the hydraulics fail.',
    ],
    facts: ['In 2003 Captain Kim Campbell flew one back from Baghdad like that, with an engine damaged and the hydraulics gone.', 'The engines sit high at the back, away from stones and ground fire.'],
  },
  f15: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Fighter', mark: 'F-15C', flew: 'July 1972', built: '1,198 (A to D models)', crew: '1',
    engine: '2 × Pratt & Whitney F100 jets', kmh: 2655, mach: 2.5, span: 13.06, wiki: 'McDonnell_Douglas_F-15_Eagle',
    story: [
      'The Eagle was made for one job: winning air battles. It has enough thrust to speed up while climbing, and a radar that finds its targets from far away.',
      'Its record is extraordinary: 104 victories in air combat and not one loss, counted up to 2008. The United States, Israel, Japan and Saudi Arabia have all flown it.',
    ],
    facts: ['In 1983 an Israeli F-15 lost almost a whole wing in a collision, and the pilot still landed it.', 'In 1985 an F-15 shot down a satellite.'],
  },
  harrier: {
    maker: 'McDonnell Douglas', country: 'United States and United Kingdom', role: 'Jump jet', mark: 'AV-8B', flew: 'November 1981', built: '337 (AV-8B)', crew: '1',
    engine: 'Rolls-Royce Pegasus jet', kmh: 1083, mach: 0.9, span: 9.25, wiki: 'McDonnell_Douglas_AV-8B_Harrier_II',
    story: [
      'Four nozzles can turn the engine\'s thrust downwards, so a Harrier can stop in mid-air and land on a small ship or a forest clearing. The idea was British. The US Marines wanted a version that could carry more, and this is it.',
      'It flew in the Gulf War, over the Balkans, and in Iraq and Afghanistan. The Marines retired theirs in June 2026.',
    ],
    facts: ['In 1996 a Pepsi advert jokingly offered a Harrier for seven million points. A student tried to claim it, went to court and lost.', 'It usually takes off with a short run, because rising straight up burns so much fuel.'],
  },
  f16: {
    maker: 'General Dynamics', country: 'United States', role: 'Fighter', mark: 'F-16C', flew: 'January 1974', built: 'More than 4,600', crew: '1',
    engine: 'General Electric F110 or Pratt & Whitney F100 jet', kmh: 2175, mach: 2.05, span: 9.96, wiki: 'General_Dynamics_F-16_Fighting_Falcon',
    story: [
      'It was meant to be a small, cheap fighter to go with the costly F-15. It turned out so agile and useful that about 25 countries bought it, and it is still being built.',
      'It is unstable on purpose. That makes it quick to turn, but no human could keep it straight, so computers do. Pilots steer by electric signals from a stick at their side.',
    ],
    facts: ['Its first flight was an accident. In a fast taxi test it began to roll about, and the pilot decided it was safer to take off.', 'The seat leans back 30 degrees to help the pilot stand hard turns.', 'Pilots call it the Viper, not the Fighting Falcon.'],
  },
  su27: {
    maker: 'Sukhoi', country: 'Soviet Union', role: 'Fighter', mark: 'Su-27SK', flew: 'May 1977', built: '680', crew: '1',
    engine: '2 × Saturn AL-31F jets', kmh: 2500, mach: 2.35, span: 14.7, wiki: 'Sukhoi_Su-27',
    story: [
      'When the Soviet Union learned about the F-15, it ordered something to beat it. The first Sukhoi design was not good enough, so it was almost completely redrawn before production.',
      'The result was large, long-ranged and astonishingly agile. A whole family of fighters has grown out of it, and it is still in service.',
    ],
    facts: ['In 1989 Viktor Pugachev showed the Cobra: the nose rears up past the vertical while the aircraft keeps flying forward.', 'A stripped-down one, the P-42, took climbing records from the F-15.'],
  },
  f18: {
    maker: 'McDonnell Douglas', country: 'United States', role: 'Carrier fighter and attack', mark: 'F/A-18C', flew: 'November 1978', built: '1,480 (A to D models)', crew: '1 or 2',
    engine: '2 × General Electric F404 jets', kmh: 1915, mach: 1.8, span: 12.3, wiki: 'McDonnell_Douglas_F/A-18_Hornet',
    story: [
      'The Hornet comes from a loser. Its ancestor, the YF-17, lost the Air Force contest to the F-16, but the Navy liked its two engines and had it reworked for carriers.',
      'The F/A in the name means fighter and attack. It really is both: in 1991 two Hornets on their way to bomb an airfield shot down two MiG-21s, and then went on to bomb it.',
    ],
    facts: ['That dogfight took 40 seconds.', 'The Blue Angels began flying Hornets in 1986.'],
  },
  f117: {
    maker: 'Lockheed', country: 'United States', role: 'Stealth attack', mark: 'F-117A', flew: 'June 1981', built: '64', crew: '1',
    engine: '2 × General Electric F404 jets', kmh: 1100, mach: 0.92, span: 13.21, wiki: 'Lockheed_F-117_Nighthawk',
    story: [
      'The flat panels scatter radar waves away from the sender, so the aircraft hardly shows on a screen. They also make it a terrible flying shape, and only computers keep it steady.',
      'It was secret for years. The US Air Force denied that it existed until November 1988. In 1991 it bombed heavily defended Baghdad.',
    ],
    facts: ['It cannot fight other aircraft, whatever the F in its name suggests.', 'One was shot down over Serbia in 1999. Its canopy is in a museum in Belgrade.', 'It retired from combat in 2008, but some still fly for training.'],
  },
  b2: {
    maker: 'Northrop', country: 'United States', role: 'Stealth bomber', mark: 'Block 30', flew: 'July 1989', built: '21', crew: '2',
    engine: '4 × General Electric F118 jets', kmh: 1010, span: 52.4, wiki: 'Northrop_B-2_Spirit',
    story: [
      'With no body and no tail there is very little for radar to see. Northrop had built giant flying wings in the 1940s, but it took modern computers to make the shape practical.',
      'The Cold War ended just as it arrived, so only 21 were made. With everything counted, each one cost about 2.1 billion dollars.',
    ],
    facts: ['Missions can last more than 44 hours, flying from Missouri to the other side of the world and back.', 'It needs its own air-conditioned hangar to look after its stealth skin.'],
  },
  f22: {
    maker: 'Lockheed Martin', country: 'United States', role: 'Stealth fighter', mark: 'F-22A', flew: 'September 1997', built: '195', crew: '1',
    engine: '2 × Pratt & Whitney F119 jets', kmh: 2414, mach: 2.25, span: 13.56, wiki: 'Lockheed_Martin_F-22_Raptor',
    story: [
      'The Raptor was the first fighter to put everything together: stealth, extreme agility and the power to cruise faster than sound without afterburners. Its missiles are hidden inside.',
      'It was so expensive that production stopped in 2011, after 187 for the squadrons. Congress has never allowed it to be sold abroad.',
    ],
    facts: ['Its first victory in the air was over a balloon: the suspected Chinese spy balloon of February 2023, about 18 km up.', 'Its engine nozzles tilt up and down to help it turn.'],
  },

  // ------------------------------------------------------------------ Civil aircraft
  cub: {
    maker: 'Piper', country: 'United States', role: 'Light aircraft', mark: 'J3C-65', flew: '1938', built: 'About 20,000', crew: '1, plus 1 passenger',
    engine: 'Continental A-65, 65 hp', kmh: 140, span: 10.74, wiki: 'Piper_J-3_Cub',
    story: [
      'Simple, cheap and slow, the Cub taught a generation to fly. Before the war it was the main trainer of the American scheme that gave thousands of civilians their first lessons.',
      'In uniform it became the L-4, which carried messages and directed artillery. Wartime demand was so great that a new Cub was finished every 20 minutes.',
    ],
    facts: ['Its colour has a name of its own: Cub Yellow.', 'In France, Major Charles Carpenter tied six bazookas to his and attacked tanks. He called it Rosie the Rocketer.'],
  },
  c172: {
    maker: 'Cessna', country: 'United States', role: 'Light aircraft', mark: '172R', flew: 'June 1955', built: 'More than 44,000', crew: '1, plus 3 passengers',
    engine: 'Lycoming O-360, 160 hp', kmh: 226, pace: 'Cruising speed', span: 11, wiki: 'Cessna_172',
    story: [
      'No aircraft has been built in greater numbers. The 172 is easy to fly, forgiving of mistakes and cheap to run, so a great many pilots took their first lesson in one.',
      'It began as an older Cessna with a nose wheel added to make landings easier. Seventy years later it is still being made.',
    ],
    facts: ['In 1958 and 1959 two men kept one in the air for nearly 65 days. They took on fuel from a truck driving along beneath them.', 'In 1987 the German teenager Mathias Rust flew one through Soviet air defences and landed beside Red Square.'],
  },
  cherokee: {
    maker: 'Piper', country: 'United States', role: 'Light aircraft', mark: 'PA-28-140', flew: 'January 1960', built: 'More than 32,700', crew: '1, plus 3 passengers',
    engine: 'Lycoming O-320, 150 hp', kmh: 228, span: 9.14, wiki: 'Piper_PA-28_Cherokee',
    story: [
      'Piper wanted a cheap answer to the Cessna 172 and chose the opposite layout, with the wing underneath. Pilots have argued about which is better ever since.',
      'The family is still in production, with engines from 140 to 300 horsepower. It is the fourth most-produced aircraft in history.',
    ],
    facts: ['There is only one door, on the right. Everybody climbs in over the wing.', 'The short, straight wing of the early ones was called the "Hershey bar", after the chocolate.'],
  },
  bonanza: {
    maker: 'Beechcraft', country: 'United States', role: 'Light aircraft', mark: 'G36', flew: 'December 1945', built: 'More than 18,500', crew: '1, plus 5 passengers',
    engine: 'Continental IO-550, 300 hp', kmh: 326, pace: 'Cruising speed', span: 10.2, wiki: 'Beechcraft_Bonanza',
    story: [
      'In 1947, when many small aircraft were still wood and cloth, the Bonanza was sleek, all metal and fast, with wheels that folded away. It has been in production longer than any other aircraft.',
      'Early ones have a tail shaped like a V, with two surfaces doing the work of three. Later models have an ordinary tail, and the V was dropped in 1982.',
    ],
    facts: ['In 1949 Bill Odom flew one from Hawaii to the US mainland, the first light aircraft to do it.', 'It earned the grim nickname "doctor killer", after wealthy amateurs who bought more aircraft than they could handle.'],
  },
  beaver: {
    maker: 'de Havilland Canada', country: 'Canada', role: 'Bush plane', mark: 'DHC-2', flew: 'August 1947', built: '1,657', crew: '1, plus 6 passengers',
    engine: 'Pratt & Whitney Wasp Junior, 450 hp', kmh: 255, span: 14.63, wiki: 'De_Havilland_Canada_DHC-2_Beaver',
    story: [
      'The Beaver was designed around the wishes of the people who fly to places without roads. It gets in and out of very short strips and lakes, on wheels, skis or floats, and it carries almost anything.',
      'Production ended in 1967, but many are still at work, especially around the lakes and islands of Canada and Alaska.',
    ],
    facts: ['Actor Harrison Ford owns one and calls it his favourite.', 'The US Army bought more than half of all those built.', 'One supported Sir Edmund Hillary\'s expedition to the South Pole in 1958.'],
  },
  aa1: {
    maker: 'American Aviation, later Grumman American', country: 'United States', role: 'Light aircraft', mark: 'AA-1A', flew: 'July 1963', built: '1,820', crew: '1, plus 1 passenger',
    engine: 'Lycoming O-235, 108 hp', kmh: 222, span: 7.46, wiki: 'Grumman_American_AA-1',
    story: [
      'Jim Bede designed it in 1962 as a kit that people could build at home, with folding wings so that it could be towed behind a car. It was sold ready-made instead, and the wings no longer fold.',
      'It is light and lively on the controls, and quick for its small engine. Grumman bought the company, which is how a sporty two-seater came to share a name with the Tomcat.',
    ],
    facts: ['It has no rivets in its wings. They are glued together, and the body is an aluminium honeycomb.', 'The first production version was called the Yankee.'],
  },
  caravan: {
    maker: 'Cessna', country: 'United States', role: 'Utility aircraft', mark: '208', flew: 'December 1982', built: 'More than 3,000', crew: '1 or 2, plus 9 passengers',
    engine: 'Pratt & Whitney Canada PT6A turboprop', kmh: 344, pace: 'Cruising speed', span: 15.87, wiki: 'Cessna_208_Caravan',
    story: [
      'The Caravan is a flying pick-up truck: one tough turbine engine, a big square cabin and wheels that do not mind a rough strip. It also flies on floats and skis.',
      'It works in about a hundred countries as a small airliner, freighter, air ambulance and parachute plane. The fleet had flown 24 million hours by 2022.',
    ],
    facts: ['The parcel company FedEx asked for a version without windows, and it carries parcels to small towns.'],
  },
  kingair: {
    maker: 'Beechcraft', country: 'United States', role: 'Business turboprop', mark: 'Super King Air 200', flew: 'October 1972', built: 'More than 4,400', crew: '1 or 2, plus passengers',
    engine: '2 × Pratt & Whitney Canada PT6A turboprops, 850 hp each', kmh: 535, span: 16.61, wiki: 'Beechcraft_Super_King_Air',
    story: [
      'It is smaller and slower than a business jet, but it uses less fuel and can land on short runways. That mix has kept it in production since the early 1970s, longer than any rival.',
      'It carries company directors, but also patients, coastguards and scientists. Australia\'s Royal Flying Doctor Service depends on it to reach the outback.',
    ],
    facts: ['The US armed forces fly it too, as the C-12 Huron.', 'Beechcraft designed the futuristic Starship to replace it. The King Air outlived it.'],
  },
  learjet: {
    maker: 'Gates Learjet', country: 'United States', role: 'Business jet', mark: 'Learjet 36A', flew: 'August 1973', built: '738', crew: '2, plus up to 8 passengers',
    engine: '2 × Garrett TFE731 jets', kmh: 872, span: 12.04, wiki: 'Learjet_35',
    story: [
      'The first Learjet took ideas from a Swiss jet fighter, the P-16, and the family has looked like a fighter for business people ever since. The 35 added quieter engines that used less fuel, so it could go much farther.',
      'More have been sold than any other Learjet. Many now carry patients rather than executives.',
    ],
    facts: ['In 1976 the golfer Arnold Palmer flew its sister, the Learjet 36, around the world in 57 hours and 26 minutes.', 'The US Air Force bought it as the C-21.'],
  },
  wright: {
    maker: 'Wright Cycle Company', country: 'United States', role: 'First powered aeroplane', mark: '1903 Flyer', flew: 'December 1903', built: '1', crew: '1',
    engine: 'Wright 4-cylinder, 12 hp', kmh: 48, span: 12.29, wiki: 'Wright_Flyer',
    story: [
      'Two brothers who ran a bicycle shop did what governments and professors had failed to do. On 17 December 1903, on a windy beach in North Carolina, Orville Wright flew for 12 seconds and covered 37 metres. That is less than the wingspan of a jumbo jet.',
      'They flew four times that day, and the last flight lasted 59 seconds. Then a gust of wind picked the Flyer up and rolled it over. It never flew again.',
    ],
    facts: ['No car engine was light enough, so their mechanic, Charlie Taylor, built one from scratch.', 'They tossed a coin for the first try, three days earlier. Wilbur won it, but that attempt failed.', 'The pilot lay on his stomach and steered by moving his hips, which twisted the wings.'],
  },
  bleriot: {
    maker: 'Louis Blériot', country: 'France', role: 'Pioneer monoplane', mark: 'Type XI', flew: 'January 1909', built: 'More than 100', crew: '1',
    engine: 'Anzani 3-cylinder, 25 hp', kmh: 76, span: 7.79, wiki: 'Blériot_XI',
    story: [
      'On 25 July 1909 Louis Blériot flew from Calais to Dover in 36 and a half minutes, without a compass. It was the first aeroplane flight across the English Channel, and it won him a prize of £1,000.',
      'The landing broke the propeller and the wheels, but it made his fortune. Two months later he had orders for 103 aircraft, and his schools went on to train about half of all the pilots licensed in France before the First World War.',
    ],
    facts: ['A London newspaper announced: "Britain is no longer an island."', 'One built in 1909 still makes short hops in England. It is the oldest aircraft in the world that can fly.'],
  },
  spirit: {
    maker: 'Ryan Airlines', country: 'United States', role: 'Long-distance record breaker', mark: 'NYP', flew: 'April 1927', built: '1', crew: '1',
    engine: 'Wright Whirlwind J-5C, 223 hp', kmh: 214, span: 14.02, wiki: 'Spirit_of_St._Louis',
    story: [
      'In May 1927 Charles Lindbergh, a 25-year-old who flew the post, took off from New York alone. He landed in Paris 33 and a half hours later. Nobody had made the crossing alone before, and he became one of the most famous people in the world.',
      'The aircraft was designed and built for him in about 60 days. It was really a flying fuel tank: the biggest tanks sat in front of the pilot, so there was no front window at all.',
    ],
    facts: ['To look ahead he used a periscope, or leaned out of a side window.', 'He took no radio, to save weight.', 'The aircraft was hard to keep steady. He wrote that this helped him to stay awake.'],
  },
  hurricane: {
    maker: 'Hawker', country: 'United Kingdom', role: 'Fighter', mark: 'Mk II', flew: 'November 1935', built: '14,487', crew: '1',
    engine: 'Rolls-Royce Merlin XX V12, 1,185 hp', kmh: 547, span: 12.19, wiki: 'Hawker_Hurricane',
    story: [
      'The Spitfire got the glory, but the Hurricane did most of the work. In the Battle of Britain in 1940 it caused about 60 per cent of the German losses.',
      'It was a new fighter built in an old way, with a frame of metal tubes covered in wood and fabric. That made it simple to build, and quick to mend at the airfield.',
    ],
    facts: ['Cannon shells could pass right through the fabric without exploding.', 'Some were fired from ships by catapult to protect convoys. With nowhere to land, the pilot had to come down in the sea.'],
  },
  il2: {
    maker: 'Ilyushin', country: 'Soviet Union', role: 'Ground attack', mark: 'Il-2M', flew: 'October 1939', built: '36,183', crew: '2',
    engine: 'Mikulin AM-38F V12, 1,720 hp', kmh: 410, span: 14.6, wiki: 'Ilyushin_Il-2',
    story: [
      'The front of the Il-2 is a tub of steel armour, with the engine, the fuel and the pilot inside. The armour is not bolted on: it is the body of the aircraft. That let it attack at low level through fire that brought others down.',
      'Together with its successor, the Il-10, it is the most-produced military aircraft in history.',
    ],
    facts: ['When a factory fell behind, Stalin wrote that the Red Army needed the Il-2 "like the air it breathes, like the bread it eats".', 'The rear gunner sat outside the armoured tub, and was about four times as likely to be hit as the pilot.', 'Soldiers called it the flying tank.'],
  },
  dc3: {
    maker: 'Douglas', country: 'United States', role: 'Airliner', mark: 'DC-3A', flew: 'December 1935', built: '16,079, military versions included', crew: '2, plus 21 to 32 passengers',
    engine: '2 × Pratt & Whitney Twin Wasp, 1,200 hp each', kmh: 339, pace: 'Cruising speed', span: 29, wiki: 'Douglas_DC-3',
    story: [
      'The DC-3 was one of the first airliners that could make money from passengers alone, without being paid to carry the post. It crossed the United States overnight, with only three stops.',
      'In the Second World War more than 10,000 were built for the US forces, as the C-47 and under other names. Afterwards the surplus ones started airlines all over the world.',
    ],
    facts: ['It began as a sleeper with 14 beds, after a very long phone call from the head of American Airlines.', 'It first flew on 17 December 1935, 32 years to the day after the Wright brothers.', 'About 150 were still flying in 2023.'],
  },
  x1: {
    maker: 'Bell', country: 'United States', role: 'Rocket research aircraft', mark: 'X-1', flew: 'January 1946', built: '7', crew: '1',
    engine: 'Reaction Motors XLR11 rocket', kmh: 1600, span: 8.53, wiki: 'Bell_X-1',
    story: [
      'Nobody knew whether an aircraft could be controlled at the speed of sound. The X-1 was shaped like a rifle bullet, because bullets were known to fly steadily at that speed.',
      'On 14 October 1947 a B-29 bomber dropped it over the California desert. Chuck Yeager lit the rocket and reached Mach 1.06, the first person to fly faster than sound in level flight. With its fuel gone, the X-1 glided down to a dry lake.',
    ],
    facts: ['Yeager had broken two ribs falling from a horse two nights before. He told a friend, not his bosses, and closed the hatch with a piece of broom handle.', 'He named it Glamorous Glennis, after his wife.'],
  },
  mirage3: {
    maker: 'Dassault', country: 'France', role: 'Fighter', mark: 'IIIE', flew: 'November 1956', built: '1,422', crew: '1',
    engine: 'SNECMA Atar 09C jet with afterburner', kmh: 2350, mach: 2.2, span: 8.22, wiki: 'Dassault_Mirage_III',
    story: [
      'In October 1958 a Mirage III became the first Western European aircraft to pass Mach 2 in level flight. Its thin triangular wing needed no tailplane, which kept it small and light.',
      'It made France a leading seller of fighters. Israel, Australia, South Africa, Pakistan, Switzerland and Argentina all flew it, and it became famous in the Six-Day War of 1967.',
    ],
    facts: ['It could carry a rocket motor under its tail as well as its jet, for a faster climb.', 'Australia and Switzerland built their own.'],
  },
  f35: {
    maker: 'Lockheed Martin', country: 'United States', role: 'Stealth strike fighter', mark: 'F-35B', flew: 'December 2006', built: 'More than 1,400 of all versions', crew: '1',
    engine: 'Pratt & Whitney F135 jet with afterburner, driving a lift fan', kmh: 1976, mach: 1.6, span: 10.7, wiki: 'Lockheed_Martin_F-35_Lightning_II',
    story: [
      'There are three versions: the A for ordinary runways, the B that can land straight down, and the C for aircraft carriers. The B went into service first, with the US Marines in 2015.',
      'To hover, it swings its tail pipe down and opens doors behind the cockpit. A shaft from the engine turns a big fan there, so that air pushes down at the front as well as the back.',
    ],
    facts: ['The pilot has no display on the dashboard glass. Speed, height and targets appear inside the helmet, wherever the pilot looks.', 'Six cameras around the aircraft feed the helmet too, by day and by night.', 'Its name honours two older Lightnings: the American P-38 and a British jet.'],
  },
  concorde: {
    maker: 'Sud Aviation and British Aircraft Corporation', country: 'France and United Kingdom', role: 'Supersonic airliner', mark: 'Concorde', flew: 'March 1969', built: '20', crew: '3, plus 92 to 120 passengers',
    engine: '4 × Rolls-Royce/SNECMA Olympus 593 jets with afterburners', kmh: 2179, mach: 2.04, span: 25.6, wiki: 'Concorde',
    story: [
      'Concorde carried passengers at twice the speed of sound for 27 years. From Paris to New York took under three and a half hours, when other airliners needed eight.',
      'It used a lot of fuel, and its sonic boom kept it to routes over the sea, so only Air France and British Airways ever bought it. One crashed in Paris in July 2000, killing 113 people, and the last ones retired in 2003.',
    ],
    facts: ['The air heated it so much that it grew by up to 30 centimetres in flight.', 'The long nose tilts down for landing, so that the pilots can see the runway.', 'The record from New York to London is 2 hours, 52 minutes and 59 seconds, set in 1996.'],
  },
};
