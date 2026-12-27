# Draft 4: the whole game, playable

*2026-12-14. Written after Steve's review of the Seasons prototype.*

> "You butchered too much of the game we developed. Some people just want to
> play the social game, or to lead the haven and connect with other havens,
> or dominate etc. bring the depth we worked on back to the game. We had
> conversations. Audio. So much."
>
> "Alien players can meddle and fight. You keep dropping essential concepts."
>
> (Steve, chat, 2026-12-14)

## 0. What went wrong, and the rule that stops it

The Seasons prototype (branch `seasons/season-one`, never merged) rebuilt the
game as a small separate engine. To make it fast it dropped most of what
makes The Oversight what it is:
- the survival core (real plants, water, cooking, loot);
- people who talk;
- every way to play that isn't fighting;
- Haven leadership and the climb from village to national;
- nomads and the search for family;
- played contests;
- audio.

It also restated canon from memory and got it wrong, most recently "alien
players don't fight". The 2026-11-07 ruling only keeps them out of contests
as opponents; in the wild they fight you (`docs/ALIEN-PLAYERS.md`).

**Decision proposed:** shelve Seasons as a separate game. The full game on
`integration/muse-claude-20261127` is the game. This plan makes that game
playable; it does not replace it. A few ideas from the prototype are worth
porting into it (§5).

**The rule (binding on this plan and on every agent working from it):**
1. §1 is the canon inventory. Every concept the game has is on it, with its
   source.
2. A design or change may simplify how a concept is presented. It may not
   remove the concept.
3. Removing or cutting anything on the inventory needs Steve's words,
   recorded in `docs/godpath/STEVE-ANSWERS.md`.
4. Before a design doc is written, it lists which inventory rows it touches.
   Restating canon from memory is not allowed; quote the source.

## 1. Canon inventory

"State today" is what the evidence shows. Sources: `STATE-OF-UNION-2026-12-14.md`,
a code survey done today, and the modules named. **audit** means no one has
checked yet.

### Survival (the thesis: "a gritty long haul of survival logistics", `VISION.md`)
| Concept | Source | State today |
|---|---|---|
| Calories as the master clock; hunger meter is the largest UI element | VISION pillar 1, `engine/calories.js` | Built. The meter is not the largest element on the phone frame (audit) |
| Water as its own axis: find, carry, purify | DESIGN, `favor-water.js`, recipes `water_filter` | Built |
| Real plants (187) with edibility, lookalikes, ID difficulty, knowledge levels L1–4 | `plants.json`, `food.js`, `identifyPlant` | Built. The chain forage → carry → sort → prepare → cook → eat is long; `idDifficulty` is barely used |
| Cautious tasting of unknown food, always available and honest | DIRECTIVES, `testCautiously` | Built |
| Hunting, prey habitat and hunt methods | `docs/PREY-RUNTIME.md`, `animals.json` | Built. A chipmunk escaped with no follow button (state of the union) |
| Snares and traps that catch specific animals | `recipes.json` (snare, deadfall, box_trap, fish_weir) | Built |
| Cooking by food class; preservation (drying, smoking, pemmican) as the real tech tree | `cooking.json`, `cookFood`, `preserveFood`, `makePemmican` | Built |
| Spoilage | `spoilageDays`, food state | Built |
| Gardens and farming; rows grow with Haven size; strong only with garden abilities | STEVE-ANSWERS 2026-10-20, `GARDENS.md`, `gardenCultivation.js` | Built |
| Season and place set the pressure (food and water abundance per region and season) | STEVE-ANSWERS 2026-11-15, `regions.json`, `biomes.json` | Built |
| Landing variants (43 locations) shape the home map | `locations.json`, `landingPool` | Built. `hazard` text is never read |
| Every action costs time, calories or both; the biome decides results | DIRECTIVES | Built. About 85–90% of taps are upkeep, not decisions (state of the union) |

### Loot and items
| Concept | Source | State today |
|---|---|---|
| The Five Items ("The sky is changing. You can carry five things.") | `ITEMS.md` | Built; the opening is strong |
| 217 items: tools, clothing, sentimental, weapons; pack weight and carry capacity | `items.json`, `packWeight`, `carryCapacity` | Built |
| Relic bonding: +1 per day of real use; 1-of-3 enhancements at 10/25/50; secret evolutions | `ITEMS.md`, `relicEnhancements.json`, `accrueRelicBond` | Built. `bondThresholds[].uses` is never read |
| Keepsakes compete with gear for slots and grow into skill-like actions | STEVE-ANSWERS 2026-10-14, `keepsakes.js` | Built |
| Gear grants actions more than it changes numbers | design-methodology 2026-10-14 | Partly. There is no general "item grants an action" table |
| Loot kinds: bonded relics, System awards, fan packages (never dinner), scavenged | DESIGN | Built |
| Scavenging, ruins, landmarks (lair, wreck, cache, spring, hermit, watchtower) | `landmarks.js`, `early-variety.json`, `searchRoom` | Built |
| Combat must not be the only road to good gear | STEVE-ANSWERS 2026-10-15 | audit |

### People and the social game
| Concept | Source | State today |
|---|---|---|
| Generated people with real biographies; no children | `characterGen.json`, 100 background survivors, STEVE-ANSWERS 2026-11-20 | Built |
| Real conversations: topics, moods, wants, favors, jokes, silences | `CONVERSATIONS.md`, `conversation.js`, `convoTopics.js`, `convo-wants.js` | Built and deep. Hard to find on the phone (audit) |
| Favors with follow-through (share food, forage, heal, mend a snare, keep watch, haul water, stay close) | `convo-wants.js` `FAVOR_KINDS`, `favor-*.js` | Built |
| Trust toward you; bonds between people; grievances; betrayal | `PARTY.md`, `betrayal.js`, `person-trust.js`, `memdepth.js` | Built |
| Grief | `deathGriefBeat`, `griefLine`, `convoGriefLive` | Built |
| The season becomes part of conversation as you talk to people | STEVE-ANSWERS 2026-10-14 | audit |
| Party: you + 2; companions eat, opine, refuse, bond, die | DESIGN, `PARTY.md` | Built |
| Standing ladder: stranger → guest → member → trusted → leader; lead beloved or feared | DESIGN | Built (audit: is it visible?) |
| One villager brain; villagers and players are treated alike (XP, builds, gear) | STEVE-ANSWERS 2026-10-14, 2026-11-06 | Built |
| Succession: you wake up in a villager's body; your death is "a sad slap on the wrist"; losing the village is the true loss | STEVE-ANSWERS 2026-11-15 | Built |
| Villager roster after the System wakes, refreshed at Haven | STEVE-ANSWERS 2026-11-15 | audit |
| People are finite: newcomers come from other villages, as nomads, or looking for family; merges when a village collapses | STEVE-ANSWERS 2026-11-17, 2026-11-18 | Built |
| Wayfarers (hungry stranger, refugee pair, wounded hunter, pack trader, smooth talker, news runner) | `wayfarers.js`, `early-variety.json` | Built. The `evStranger` event is narration only, with no choice |
| Moving between villages isn't cooperative: leavers, people taken by force, both directions | STEVE-ANSWERS 2026-11-17 | Built |
| Internal threats: hoarder, demagogue, despair, exile; the village can close the gate | DESIGN | audit |

### Haven and the climb
| Concept | Source | State today |
|---|---|---|
| The village is a character, not a base | VISION pillar 6 | Built |
| Haven tiers, the hall, a physical pantry | DIRECTIVES, `havenGrowth.js` | Built |
| Departure and return rituals; a deputy; standing orders; news, not omniscience | DESIGN | audit |
| Raids at home: lethal; an unprepared village can be wiped out; sheltering pays in food | STEVE-ANSWERS 2026-11-15, `havenRaidTick`, `answerLingerer` | Built |
| Raids on people working away; upkeep that grows with size; a lean season | STEVE-ANSWERS 2026-11-15, `awayRaidTick` | Built |
| Neighbouring villages with their own people and agendas; war is possible, not certain | STEVE-ANSWERS 2026-11-18, `villageAgency.js` | Built |
| Armies supply themselves; it never turns into Risk | STEVE-ANSWERS 2026-11-20 | Built |
| Scale: village → regional → national → global, each a felt moment | DESIGN, `SCALE.md`, `hierarchy.js` | Built. Steve: "completely unrelated" as felt (2026-11-19) |
| Three roads up each rung: cooperation, domination, chaos | `SCALE.md`, `roads.js` | Built |
| Haven communications: the relay switchboard, with probe, reroute, deepen and commune; nine communication abilities; System conversations | `relay-ext.js`, `relay-dialogue.js`, `table-relay.js` | Built |
| Exile and founding a new Haven is a struggle, not a button | DIRECTIVES 2026-10-06 | Built |
| Nomads: The Long Way Home, finding kin region by region; a bonus ending | STEVE-ANSWERS 2026-10-14, `nomad*.js`, `KIN.md` | Built |
| The Taking: half of adults were taken at the Scattering; the family arc is late global content | `KIN.md` | Partly |

### The show
| Concept | Source | State today |
|---|---|---|
| The System: a cheerful game-show host delivering cosmic horror | VISION, `SYSTEM-VOICE.md` | Built. It is silent until day 7 (state of the union) |
| Audience, Favor, viewership; fans and fan packages; sponsors | DESIGN, `FANS.md`, `broadcast.js` | Built |
| 12 alien players with real personalities. In the wild they **fight you**; in contests they **meddle**; between fights they raid and scheme off-screen | STEVE-ANSWERS 2026-11-07, `ALIEN-PLAYERS.md` | Built |
| Contests (44, 8 categories) and TV shows that interrupt your life, about 2 a week from day 14–21 | `CONTESTS.md`, `contests.json`, `contestEngine.js` | Built. Steve wants them truly playable; how much the player plays vs watches is an audit item |
| System events (22), including played challenges with real choices | `events.json`, `evChallenge` | Built |
| System aid quests for struggling villages (days 7–21) | `safetynets.js` | Built |

### Progression
| Concept | Source | State today |
|---|---|---|
| Job → playstyle → class → god → Table | `COHERENCE-SPINE.md` | Built. It reads as nonsense to a player (state of the union §4) |
| 5 tracks (combat, field, social, craft, strange); about 8 natural level-ups; 6 slots | COHERENCE-SPINE, STEVE-ANSWERS 2026-10-14 | Built; hidden |
| Abilities are magic; human competence is skills | STEVE-ANSWERS 2026-10-14 | Built |
| 10 god paths, 2 subclasses each; ascension reads the build (path count plus synergy); a final game-breaking power on ascension; 2–3 gods in one village is fine | STEVE-ANSWERS 2026-11-16, 2026-11-17, `godpaths.json` | Partly. On integration 3 gods never ascend (Between, Market God, Undying Ward) |
| Synergies and broken builds; "never the stomach" | DECISIONS, DIRECTIVES | Built |
| Food powers abilities ("does this let you skip dinner?") | food-powered-abilities 2026-10-14 | Built |
| The Codex (Journal first) persists across deaths; knowledge is the progression | VISION pillar 4, `KNOWLEDGE.md` | Built |
| Luck reaches long-shot outcomes; which path owns luck | STEVE-ANSWERS 2026-11-19 | Open |

### Combat
| Concept | Source | State today |
|---|---|---|
| Turn-based, telegraphed, usually avoidable, high risk and high reward | DESIGN | Built. The best part of the live game |
| 72 monsters with tells and counters; waves; titans | `monsters.json`, `MONSTER-WAVES.md`, `titans.json` | Built |
| "It should be a fight. A hard one." Contests are played, not RNG | `fieldFights.js`, `contestEngine.js` | Built |
| Disengaging; monsters and villagers that flee | `DISENGAGE`, `monsterMayFlee` | Built. There is no stealth or sneaking |
| Worn damage avoidance (Phase Shawl) | AGENTS.md | Built |

### The end
| Concept | Source | State today |
|---|---|---|
| The Table prices the run and never gates on godhood; competent non-god play can reach it | `TABLE.md` | Built |
| Paths to the seat: feared, indispensable, beloved, witness, assimilated, defiant, relay, storm; light and dark | `table-beats.json`, `table-*.js` | Built. `storm` is missing from `TABLE.md`; only beloved and defiant have bespoke finales |
| Lowest win: survived, subjugated after a lesser seat. No cop-out ending. Sitting early is allowed but harder | STEVE-ANSWERS 2026-11-16 | Partly. The cash-out is gone on integration. The Table stays hidden until it is announced (the "no spoilers" rule in `overtime.js`) |
| Diplomacy, conquest, titan kills, kind or cruel conversation and detective work all count toward the ending | STEVE-ANSWERS (Q on ending) | Built (ledger mapping) |
| Bare-survival endings: "sad winners of a messed up game" | STEVE-ANSWERS 2026-11-15 | Built |
| Run length: 80–120 days on average | STEVE-ANSWERS 2026-11-15 | Stands |

### Presentation
| Concept | Source | State today |
|---|---|---|
| One phone screen; core play never scrolls | DIRECTIVES, `PHONE-FRAME.md` | Built with proofs. Still cluttered (about 12 control rows) |
| Terminal look with a System overlay that slides over, never replaces | DESIGN | Built |
| Audio: creature voices, regional audio, combat sound synthesis, the Audio Lab | `AUDIO-LAB.md`, `audio-registry.js`, `regional-audio.js`, `feel-audio.js` | Built |
| Sprites, tile scenes, movement animation | `sprites.js`, `tile-scenes.js`, `move-anim.js` | Built |
| Every feature is accessible and taught in time to use it | STEVE-ANSWERS 2026-11-19 | Not met |

### Lost by accident on 2026-10-07 (added 2026-12-25)
This list was written after commit `ab148efc5b` overwrote a night of work from an
old copy, so it missed these. They were never cut by decision, and rule 3 covers
them. The recommendation is the agents', until Steve answers. Details:
`docs/conversion/ledger.json` (`lost`) and `evidence/2026-12-25/oct-7-overwrite/README.md`.

| Concept | What it gave the player | State today | Our recommendation |
|---|---|---|---|
| Finding your own power pairs | Two held gifts used in the same order or on the same target five times made the System name a new pair. Hints described a feeling, never the recipe. Gifts deepened with use. No dice. | Gone. Only the 67 written synergies remain, found by three uses together (game.js checkSynergyDiscovery). | Bring back. First. Needs a power check and a guard against spamming. |
| Village leaders as people | A leader's temper, goals and mood shaped what they asked; they aged and died; feuds built up; two refusals brought an ultimatum. | Partly. A leader has a name and temper after a succession and temper matters in raids; what they demand, and when, is drawn at random (hierarchy.js primaryDemand). | Bring back. Bring back the causes, not the dice: temper decides the ask and how a refusal is taken. |
| Tribute resented at home | Your own people resented paying tribute, until the pantry crew refused to load it; each extra link you led cost more to hold. | Gone. Arrears, forgiven debts and field pay exist; nobody at Haven minds the tribute. | Bring back. A cause the player can see coming and answer. |
| What people are doing today | Each person at Haven had an activity for the part of day, from temper, trade, needs and grief, shown on their card; pairs kept a night watch. | Partly. Eight lines from needs (game.js personActivityLine). Real work happens (havenWork.js) but the line does not say it. | Bring back in part. The line says the real work or grief of that day, nothing invented. One line, no chore. |
| Things people want and talk about | Wants: teach you from their past, ask your view on a live village matter, make amends, show pride. Topics: work, hopes, and the hardest thing they lived through, told once. | Gone. Seventeen wants, mostly favours, and ten other topics; teaching exists in skill-teaching.js. | Bring back. People come to you with something that is theirs. |
| A villager's own past in talk | Voice, taboos, wounds and events they lived through, drawn on in talk. | Partly. Voice was rebuilt (journal.js). conversation.js reads deaths of kin and betrayals, but only shared feasts are ever recorded (game.js recordLifeseedEvent caller). | Bring back. Finish it: record the events talk already reads, by the people who were there. |
| Comfort and gifts | Eleven ways to comfort, five sizes of gift, and hungry onlookers who remember being passed over. | Partly. Five ways (silent, reassure, practical, share, space) and three sizes (bite, meal, full). | Bring back in part. Only the real choices: listen, a ritual for grief, warm food, your finest, the hungry who watched. Not all eleven. |
| Monsters that remember you | A monster you met and left changed how it met you next; packs shared out roles; patterns were hinted in stages. | Partly. Wound states and learning a pattern were rebuilt and work (encWoundCheck, tbLearnPattern). Memory and pack roles are gone. | Bring back. Memory first, as a cause; pack roles later. |
| Your first doubt about someone | The first time you noted that a person's story did not add up, one line said what a doubt is and how to follow it. Watching people, and neighbours' gossip, could also catch a lie about what they want. | Partly. People still slip about their goals (truth.js slipGoal). The line is gone, and so are watching and gossip for goal lies. | Bring back. Small: one line, and two ways to learn something true about a person. |
| A way home from exile | Go back to the village that exiled you, hear what they ask, and earn a place again. | Gone. You can petition other villages, and "amends remain possible" (DECISIONS), but nothing leads back to the one that sent you away. | Ask Steve. Whether an exile can ever go home is Steve's to say. |
| Exile and founding | What you keep and lose, the road, applicants with a past, splitting off a village. | Covered. Exile, founding, petitions and applicants with causes exist (betrayal.js, membership.js). | Nothing to do. Rebuilt under other names. |
| Reading a place by skill | What a feature told you depended on what you knew. Also lingering, following tracks and marks on the map, which were never called. | Gone. Every feature tells everything, whatever you know. | Bring back in part. Low priority: it breaks "If you don't know, it doesn't show.", but only on the old field. |
| Marriage, spies, scouting and water rights | Four ways to deal with another village. | Gone. None had a button. | Leave out. It would add menus. Ideas only. |
| Day clock, weather and watch planning | Named time costs, dawn, weather, a planned night watch. | Covered. Time costs, day parts, seasons and night watch exist in game.js and corruption.js. | Nothing to do. Built another way. |
| Forage modes and patches | Three ways to sweep; patches that empty and regrow. | Covered. Patches empty and regrow in game.js; the modes are gone. | Nothing to do. The modes would add chores. |
| Tool wear, mending and lending | Gear wore out and snapped, had a history, and could be borrowed or lent. | Gone. None. | Leave out. Chores. DECISIONS.md: "no durability micromanagement". Lending between people is the one idea with something in it. |
| Eleven abilities | stonewall, coup_de_grace, broker, confessor, long_hauler, ruin_reader, cold_reader, trapper, toolwright, scar_tissue, fever_ward. | Gone. Ten of the 21 lost came back in another form. Nothing today touches gossip chance or lie detection. | Leave out. Most are human skills: "let's not confuse human skills and alien abilities". |
| Children in village rosters | Children, and rare births, in other villages. | Covered. The named rosters came back with adults only. | Leave out. Adults only in this world. |
| Fight engine extras | Desperate and flinching monsters, villagers shielding, re-aiming, ambush ground. | Covered. Later monster behaviours and fight choices replaced most of it. Ambush ground was removed on 8 October because of this commit. | Nothing to do. Ambush ground is optional. |
| Body movement and tile looks | Lunges, recoil and wind-ups; terrain signatures. | Gone. Fights have other marks (drama.js). | Leave out. Cosmetic; later as polish. |
| The bat net and three synergies | flight_net; seedkeeper, story_sold, granary_heart. | Gone. None. | Leave out. The net only if a hunt needs it; the synergies fold into power-pairs. |
| Every bonus explained in words | A list saying where each number came from ("Forage yield x1.5, Keen Nose"), vague when you did not know the source; also limits on stacking the same kind of bonus. | Gone. Growth is felt, not named; nothing lists bonuses. | Leave out. Never called, and against "If you don't know, it doesn't show.": it shows the player exact numbers. Stacking limits are set where each bonus is resolved. |
| A village chronicle | Forty big events a village remembered: foundings, exiles, contests, falls. | Covered. The journal, the ledger of leaders and The Fallen hold these. | Leave out. Never read by any screen; the journal does this job. |
| Lists of how abilities and effects are wired | Nothing a player met: one list of where each ability is used, one of screen effects as data. | Gone. scripts/check-wired.js and the sim-value catalog answer the first; drama.js holds the effects. | Leave out. Tooling. A hand-kept list goes stale; the checks read the code. |

## 2. The ways to play

Steve's list: the social game, leading the Haven and connecting with other
Havens, dominating, farming, foraging, hunting, looting, conquest, nomads,
looking for family, national scale, Haven communications, routes to godhood,
real playable contests.

"Gods are rough representatives of what starts out as jobs and classes, or
playstyles." So each way of playing needs a whole route:
- a first-hour hook;
- day-to-day decisions;
- a god it grows toward;
- a road up the rungs;
- contests where it shines;
- a seat at the Table.

All built from systems that already exist.

**The mapping below is my proposal for Steve to correct, not canon.**

| Way to play | What your days are made of | Systems | God path(s) | Road up the rungs | Contests it shines in | Table path |
|---|---|---|---|---|---|---|
| **The social game** (the talker) | Conversations, favors kept, settling grievances, reading liars, comforting the grieving | conversations, wants and favors, trust and bonds, wayfarers | Socialite, Caregiver | Cooperation | moot, detective | beloved |
| **Lead the Haven** (the leader) | Standing up to leader, posting people, departure rituals and deputies, the pantry, deciding who comes in | standing ladder, Haven tiers, membership, internal threats | Socialite, Shieldbearer | Cooperation: Regional Dawn, then First Court, Council, Charter | moot | indispensable |
| **Haven communications** (the relay) | The switchboard: probe, reroute, deepen, commune with the System; carrying news between Havens | relay office, relay dialogue, news, not omniscience | Socialite (Voice of the Relay) | Cooperation or chaos | detective, weird | relay |
| **Dominate / conquest** | Raids on neighbours, yokes, taking people, holding what you took | villageAgency raids, hierarchy, roads (domination) | Brawler, Hunter | Domination: yoke, then the Iron Court | blood | feared |
| **Chaos** | Breaking neighbours without ruling them; the Storm Front, the Broken Crown | roads (chaos), alien schemes | Drifter, Brawler | Chaos | chance, weird | storm, defiant |
| **The farmer** | Garden rows, choosing what to grow, preserving the surplus, feeding others | gardens, cooking, preservation, Haven tiers | Forager (Living Garden) | Cooperation (feeding a coalition) | endurance, forage | indispensable |
| **The forager** | Trips out, identifying plants, testing, teaching, the Codex | plants, knowledge levels, sorting, teaching | Forager, Explorer | any | forage, puzzle | witness, indispensable |
| **The hunter** | Tracking, snares, traps, monster meat, choosing the terms | prey runtime, recipes, cooking (monster class) | Hunter (Apex Predator) | any | blood, forage | feared, indispensable |
| **The looter and trader** | Ruins and landmarks, the pack, trading with Havens and traders, prices | landmarks, scavenging, pack trader, items | Miser (Market God) | Cooperation or domination | chance, puzzle | assimilated |
| **The nomad** | Leaving Haven, the road, finding or founding villages | nomad road, exile and founding, joining | Drifter (The Between) | its own road | weird | defiant |
| **Looking for family** | The Long Way Home, region by region, kin found or lost | nomad road, `KIN.md` | Drifter, Explorer | global stage, late | — | bonus ending |
| **The protector and healer** | Taking the wound, keeping people alive, the sick tent, grief | Shieldbearer and Caregiver kits, diseases, grief | Shieldbearer, Caregiver, Survivalist | Cooperation | endurance | beloved |
| **The fighter with a party** | Choosing fights for the best loot, monster kills, titans, alien players in the wild | combat, party, waves, titans | Brawler, Hunter, Shieldbearer | Domination or cooperation | blood | feared |

**What each way needs to be real, not just present:**
1. **Reachable in the first hour.** Your job's lean, your first conversation
   and your first opportunity point at it.
2. **A seat that doesn't depend on fighting.** Today the lesser seat needs
   distinct monster *species* faced per wave (4/4/3). That forces combat on the
   farmer, the talker, the relay and the trader. Proposal: each Table path
   prices the run by its own deeds, using the existing per-path `bar` and
   `reads` in `table-beats.json`. Waves faced become one input for the paths
   that fight.
3. **A god that ascends.** Every path needs enough synergies to make
   ascension reachable. Today the Between, the Market God and the Undying Ward
   never ascend, and only 3 of 57 synergies involve Market God abilities.
4. **Contests where it plays its own game** (§3.3).
5. **Proof:** a bot that plays only that way reaches a seat inside the band,
   and a human walkthrough per `PLAYER-EXPERIENCE.md` shows a person can
   follow it.

## 2.5 Journeys: the day as a route you choose (proposal, not law)

Steve, 2026-12-14: "Do we need to switch to a type of pathing system like
slay the spire? Influenced by playstyle etc? … they can choose a type of
journey or part of days activity and those activities … contribute towards
development along those paths … We can't lose the element of events being
forced on you regardless of path based on time or other triggers. Raids on
haven etc. diplomatic activities. But need to let people use the path they
love to get to their seat at the table and a shot at godhood." He asked for
it to be considered, not taken as law.

**My recommendation: yes, with one change from Slay the Spire.** The route is
drawn on the real world, not on an abstract map, so the world, the walking
and the tile grid all stay.

Steve sharpened this on 2026-12-14: the journey map is the existing world
grid. Each tile is an area, there's fog until explored, the world is static,
and repeat visits work. Only tile-by-tile walking goes. What that takes in
the code is in `JOURNEYS-CHANGE.md`.

### Why it fits canon
The coherence spine already defines the middle rung of the ladder this way:
**"Playstyle: what you actually do."** There are 5 tracks (combat, field,
social, craft, strange), deeds give track XP, and each track's level-ups lead
toward god paths. Today that layer is invisible: you do a hundred small
things and XP lands somewhere. Journeys make it a choice you can see. You
pick the kind of day you want, and the day's deeds feed the track, god path
and Table path that kind of day belongs to.

### Three layers to a day
1. **The journey you choose (dawn).** The kinds of journey:
   - a forage run;
   - a hunt;
   - salvage;
   - working the gardens;
   - a day in Haven: leading, talking, settling things;
   - a visit to a neighbour;
   - a relay shift;
   - the road (nomads, the family search);
   - a patrol or a raid.

   Each kind draws a short branching route of 2–4 places. The places lean
   toward that kind of journey, but they're real places from the region,
   season, landmarks, locations, neighbours and the people you know.
   - A forage run might fork: the creek bottom (cattails, and something in
     the reeds), the old orchard (known safe, picked over) or the ridge
     (unknown).
   - The places you pass can be anything: a forage run can meet a stranger,
     a lair or an alien player.
   - Each place is one scene with a real decision. It costs time and
     calories by distance and work. There are no action points (DIRECTIVES).
2. **What the world and the show force on you (any time, any path).** You
   can't route around these, and they don't care which path you love:
   - **Raids:** on Haven (`havenRaidTick`) and on people working away
     (`awayRaidTick`).
   - **Contests:** you're summoned, about 2 a week from day 14–21.
   - **Diplomacy:** neighbours' envoys, demands, merges, join requests;
     war when the neighbours are the kind who make it.
   - **Alien players in the wild:** after the System and wave 2, when their
     readiness passes, they can step onto any route and fight or meddle.
   - **Waves, titans, the lean season, disease, System events** on their
     schedules.
   - **People:** grief, grievances, betrayal, someone leaving.

   They appear on the route as places you can't skip, or interrupt a
   journey mid-route.
3. **The night.** The fire, supper and what's left in the stores, the person
   who comes to you (§3.2), the night watch, Haven news.

### Forced events, answered through your path
This is what lets people "use the path they love" without losing forced
events. **Everyone gets the event; each path gets its own answers.** A raid
on Haven can be:
- met with steel (fighter and party);
- talked down or bought off (talker, leader, trader);
- avoided by hiding the stores and sheltering (forager, farmer). That pays
  in food the way `answerLingerer('endure')` already does;
- seen coming and warned of (relay, scouts);
- answered with traps set in advance (hunter).

An answer only appears if the build, skills, gear or people to back it exist,
so the event still bites a village that's unprepared. Your ruling stands: an
unprepared village can be wiped out. Contests follow the same rule: you can
be summoned into any category, and your path gives you better answers in
some of them (§3.3).

### Stages: the route gets bigger as you climb
What can appear on a route depends on the stage, the way Slay the Spire acts
change their encounters:

| Stage | What journeys can reach |
|---|---|
| The Scattering (before the System) | Home ground: plants, prey, water, ruins, the first strangers |
| Integration (System from day 7) | Contests, parties, aid quests, sponsors. Alien players once their readiness gate passes |
| The neighbours (regional) | Other Havens, envoys, trade, the first raids and yokes, the Regional Dawn |
| National | Courts, the Council, the Iron Court, armies that supply themselves, the Broken Crown |
| Global | The family search, the Watchers, the Table |

The steps up stay what canon says they are: moments earned, never on the
calendar.

### Development along paths
- **XP:** each place's deeds give XP to its track. A forage place feeds
  field; a hard conversation, social; a fight, combat; a build or a cook,
  craft; the relay, strange.
- **Abilities and gods:** a track's level-up offers 1 of 3 abilities from
  that track's kit, which lean toward its god paths. Ascension still reads
  the build (path count plus synergy).
- **The Table:** the same deeds feed the Table path bars through the reads
  already in `table-beats.json`.
- **Nothing locks.** You can mix journeys; your path is whatever you keep
  choosing, and the Table stays relative until you enter it.
- **Villagers too:** they choose journeys with the same brain, and a leader
  can send people on them (parity rules).

### What it does for development focus
**The place (node) becomes the unit of content and of work.** Each place
type has one contract:
- where and when it can appear (stage, region, season, triggers);
- the scene and its choices;
- what it pays in food, water, items, track XP, Table deeds and
  relationships.

A way to play is a set of place types across the stages. So:
- **The backlog is per path.** "The talker has nothing at the national
  stage" is a visible gap, not a feeling.
- **Measurement is per place and per path.** A bot that only takes one
  journey kind is a clean playstyle policy.
- **New content is a new place type with data, not engine work** (data over
  code).

### How it keeps the rest of canon
- **"I kinda hate changing views":** the route is drawn on the same play
  screen, over the region map. It is not a separate map screen.
- **"You always walk around as a person":** choosing a place walks you
  there. Fights and searches still play on the tile grid. Free walking stays
  for anyone who wants it.
- **"Discovery, not given":** a place you know shows what's there. A place
  you don't shows "?". Scouts, the relay, rumours and the Codex reveal more.
  Knowledge is literally how you see your route.
- **Hunger and water:** every place shows what it costs and what it might
  yield. The night still settles the stores.
- **Living villages on the expedition clock:** unchanged.

### A sketch of the dawn screen
A clickable phone mock-up of one day (dawn, a forage route, a forced raid
answered through your path, the night at the fire) is at
https://claude.ai/artifact/YQs4rP6vHv66asSoiG6MQC (private to Steve).

```
 FOOD 3 days  WATER 2 days  HP 41/50     Day 23 · Fall
 ------------------------------------------------------
  The System: "A NEW DAY! Ratings are flat. Do something."
  [ region map with Haven, the creek, the orchard, Ashford's fire ]
       Haven ──┬── Creek bottom (cattails; reeds moving)
               ├── Old orchard (picked over, safe)
               └── ? Ridge (unknown)
  ⚠ Scouts: Ashford's riders were seen east. Raid sign: possible.
 ------------------------------------------------------
  Today's journey:
  [ Forage run ]  [ Hunt ]  [ Visit Ashford ]  [ Stay in Haven ]
```

### Risks
- **The route can turn the world into a menu.** Keep every place a real
  location on the map, with its own look and sound.
- **Too many journey kinds becomes clutter again.** Show 3–4 at dawn, picked
  from what's possible today and what you lean toward.
- **It changes how a day flows.** Build it at the village stage first with
  a few journey kinds, play it on a phone, then extend.

## 3. What has to change in the full game

These are ordered. Each fixes a measured problem from the state of the union
or today's prototype review. None removes an inventory row.

### 3.1 Decisions, not chores (VISION pillar 3)
The upkeep has to go, not the systems underneath it.
- **Eat, drink, sort and carry happen in one confirmed step.** "Eat to full"
  already exists in DESIGN; extend the same idea to sorting at camp and
  hauling to the pantry.
- **"Go to" travel on the map.** You still walk as a person; the map stays.
  Tapping a known place walks you there and stops only for something that
  needs a choice.
- **The day asks a question at each day-part:** where are you going, and
  what for? Journeys (§2.5) are the proposed way to ask it.
- **Target:** most taps are decisions. Measure it the way the Seasons tests
  did (taps per day, share of forced taps), against today's 150–250 taps a day
  with 85–90% upkeep.

### 3.2 People come to you
The conversation system is the deepest thing in the game and the hardest to
find.
- **Every evening at the fire, one person comes to you.** They're picked by
  `convoSelectWant`, with their want, fear, grief or grievance. A full
  conversation, with replies that matter.
- **Strangers arrive as conversations.** Wayfarers are judged by talking:
  the smooth talker's tell, the news runner's news. Replace the
  narration-only `evStranger`.
- **Alien players speak** before, during and after they fight or meddle,
  each in their own persona.
- **The villager roster** (ruled 2026-11-15) is reachable from Haven.

### 3.3 Contests you actually play
All 44 stay. Each of the 8 categories gets a played format built from a
system that already exists, so a contest exercises a way of playing:
- **blood:** a real fight under show rules;
- **forage:** plant ID against the clock, with lookalikes;
- **endurance:** resource choices over days (`starve`);
- **moot:** a conversation and argument in front of the crowd;
- **detective:** questioning people and catching the liar;
- **puzzle:** a deduction;
- **chance:** luck, and the stat that may own it (open question);
- **weird:** bespoke.

Alien players meddle in contests (one interference each, per their persona)
and never fight in them. In the wild they fight. TV shows stay as gossip that
moves Favor and viewership.

### 3.4 You can see where you're going
- **The Table is shown from the start as a goal,** with each path's bar
  visible as you earn it. Steve's rule that the Table stays relative until you
  enter still holds; showing the bar doesn't lock it. This replaces the "no
  spoilers" rule that hides the Table until it is announced. The cash-out
  exit is already gone on integration.
- **One number that goes up.** A character level from track XP, shown with
  the 6 slots. "Class" and "god" appear as named milestones on your path, in
  the System's voice.
- **One word per concept.** Today "Standing" means four things and "deed"
  five. A glossary of player-facing words, then one rename pass.
- **The System speaks in the first minutes,** not on day 7. The fiction
  allows it: the System is watching from the Scattering.

### 3.5 One phone screen, uncluttered
The full game keeps its phone frame and its proofs. These rules come from
today's prototype review and apply to the full game's field screen:
- **The top bar shows hunger and water first,** largest (VISION pillar 1),
  then health. Everything else is one tap away.
- **One current question on screen,** with 2–5 answers. Each answer says what
  it costs and what it does, in words.
- **A term is explained the first time it appears.** No unlabeled numbers.
- **Management lists open on request.** They never sit on the play screen.
- **Combat answers state their cost.** Show "Strike: you deal 12, you take
  the hit." A known tell lights up its answer; nothing is labelled "Wrong".

### 3.6 Sessions that fit a phone
The run stays 80–120 days (ruled). It splits into the year's real seasons,
which the game already tracks: each in-game season is a sitting.
- **At each season's end:** a recap episode ("previously on…"), where every
  way's Table bar stands, and a clean save.
- **Starting a new run:** origin, character and the five items in about two
  minutes (the opening is already good).

This is how "quick to hop into" and the 80–120 day run fit together.

### 3.7 Audio and presentation stay
Creature voices, regional audio and combat sound stay. Check they play on the
phone and are wired to the new evening, contest and alien moments.

## 4. Proof
- **One bot policy per way to play** (talker, leader, relay, farmer, forager,
  hunter, trader, nomad, conqueror, fighter with a party), using the
  existing harness and measurement plan. Each must reach a Table seat at the
  rate the band calls for. Pacifist ways must win without choosing a fight.
- **A human walkthrough per way** using `PLAYER-EXPERIENCE.md`, on a phone,
  with screenshots, from the opening to a seat or a recorded failure.
- **The inventory check.** Every change lists the inventory rows it touches.
  A row that stops being reachable is a failing check, not a footnote.

## 5. What to take from the Seasons prototype
Steve's review: confusing, missing concepts, little social play, confusing
combat. Only these ideas carry over, as ports into the full game:
- Telling the player each combat answer's cost (§3.5).
- Foresight: seeing what tomorrow and the next few days hold. Raid signs
  and the season's weather already exist; show them.
- Save-every-decision and cold-Continue discipline, which the full game
  already has proofs for.
- Bot policies that each play one way (§4).

The prototype's own engine, content tables and screens are shelved on
`seasons/season-one`. Nothing from it is merged into integration.

## 6. Decisions for Steve
1. **Shelve Seasons as a separate game** and put the work into the full
   game, as above?
2. **Price the Table by path.** Should the lesser seat stop requiring
   monster species faced for the non-fighting ways, so each path earns its
   seat by its own deeds?
3. **Sessions by in-game season.** Is splitting the 80–120 day run at the
   real season changes the right way to make it quick to pick up?
4. **The table in §2:** what's wrong or missing in the ways to play and
   their gods?
5. **Journeys (§2.5).** Adopt the route-on-the-real-map structure, with
   forced events answered through each path? If yes, build it first at the
   village stage with 3–4 journey kinds and play it on a phone before
   extending it.
6. **Order of work.** Proposed: 3.1 chores and journeys at the village stage,
   then 3.2 people, then 3.4 the Table and progression made visible, then
   3.3 contests, then 3.5 the screen and 3.6 sessions, with proofs per way
   throughout.
