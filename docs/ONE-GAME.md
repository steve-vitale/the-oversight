# One game, not two (proposal, 2026-12-15, awaiting Steve)

Steve, verbatim (chat, 2026-12-15), after the place encounter shipped
(6d757cddc7):

> "But did you ever answer how we aren't just gluing two types of games
> together with regards to historic fights? I need some actual gameplay. The
> game needs to be coherent and I worry it's been made into an utter mess
> without better planning."

The honest answer was no. Meeting a monster moved into the place screen, but
the fight still switched to the old overhead grid, with its own buttons, its
own words and its own bottom bar. Three forms for the same moment were built
in two days (the standoff card 58d8ab256f, the stalk board 577eb754c9, the
place encounter 6d757cddc7), each answering one message, not a plan.

Page for Steve, with a playable prototype of the highbeam deer fought in the
place screen: https://claude.ai/artifact/WyAaz6iEHaZf1i1xda6VC8 (source and
screenshots: `evidence/2026-12-15/one-game/`).

**Nothing in this document is approved.** Do not build the conversion
until Steve answers the calls at the end.

## The proposal: one form for every screen

1. Every screen is a scene, one line of what is happening, and three to six
   named choices. That includes the map, the place, a monster, the fight, the
   village, talk and the night.
2. A choice says what it does before it is pressed. Risky choices are
   marked. Nothing is rolled in secret.
3. The squares stay real but unseen. A choice is an intent ("Sideways, out
   of its light · 2 steps"), and the engine walks it on the real squares,
   with the monster answering every step. Positional fights stay
   positional.
4. The tell is the scene, the line and the sound. Every audio cue already
   has a `say()` line.
5. What you haven't survived, you can't read. Before you have survived a
   monster's attack, the choices state movement facts only; after, they
   name the danger. This matches the codex gate (`encTelegraphKnown`) and
   learned risk.
6. No change of view. Meeting, fighting, butchering and walking on happen on
   one screen. Only lists you deliberately open (pack, people, codex) cover
   it.

The engine (tbfight, telegraphs, signature hooks, party AI, numbers) is
unchanged. Only the presentation changes, so balance does not move.

## What the monster census says (all 72, read from code 2026-12-15)

- Nothing is real-time. No signature file uses `setTimeout`. Every audio
  cue is paired with a text line.
- 58 monsters have bespoke mechanics; 14 use only the generic interpreter.
- About 35 depend on exact geometry: lanes, charge lines, facing, radii,
  cover, claimed ground. All 154 windup attacks use declare → telegraph
  cells → resolve, so the engine already knows the danger squares before
  they land.
- Those 35 reduce to five computed movement choices:

  | Choice | Computed from |
  |---|---|
  | Get clear | the next attack's telegraph cells |
  | Into cover | line of sight |
  | Close in / keep off | distance and reach |
  | Get behind it | facing |
  | Stay together | where allies stand |

- The named counters (Funeral, Name it, Look away, Object, Skip ad, …) are
  produced as HTML strings by `sig*CombatButtons`. Each already carries a
  label, a function id, an enabled flag and a hint. Converting them to
  choice data is mechanical work.
- Hard cases: several enemies (choosing a target by tapping it in the
  scene), titans and the finale's zones, showing the party, and the loss of
  exact-square precision.
- Bug found by the census: the eater's growth is dead. `tbFindRichestFood`
  is not defined, so growth works out as `floor(300/1000)*15 = 0`.

## Seams where the play loop hands you back to the classic UI

- Fights: the grid, the classic button row, "Actions (11 more)…", and the
  Place/Messages/Menu bar.
- The village: "Everyone at Haven" and "People".
- Talking.
- Contests and the arena.
- The scholar's tent and the long road home.
- "Classic view" and "Back to the day", which leave the new game for the old
  one at any time.

## Order of work, if approved

1. **Steve agrees the form.**
2. **`fightChoices()` in the engine.** It returns the five movement intents
   plus strike, shoot, swap, food-priced abilities and signature actions, all
   as data built from the real tbfight.
   - Test: across all 72 monsters on many seeds, every promise holds. A "get
     clear" square is outside the attack's cells when the attack lands, and
     a "cover" square blocks line of sight.
   - A failing control proves the test catches a broken promise.
3. **The deer end to end in the real game.** Played in a browser at 390×844
   and 390×736, then played by Steve.
4. **The remaining monsters, in waves.** The beasts first, then waves 3–5,
   then titans and the finale. The grid stays as a hidden developer view
   until parity, then leaves play.
5. **The other seams.** The village, talk, contests, the tent and the road.
   Then "Classic view" is removed.

## Steve's calls

1. Is the form right: fights in the place scene, and the grid retired from
   play while the engine keeps its squares?
2. Should an unknown monster's choices give only movement facts until you
   have survived it?
3. Turn shape: keep the engine's 3 steps plus one action (one movement
   choice and one action per turn), or make each choice a whole turn?
4. Order: fights first, or the village first?

## What a fight is for (added 2026-12-15, after Steve's questions)

Steve asked: "Is the point between fighting and not fighting clear? How
does escaping work? Is combat high risk high reward at each level/phase of
gameplay? Do we have a full game or just a bit of a prototype?"

### What the game does today

Checked in the code. [M] marks a number measured in scripted runs.

**The decision to fight is made blind.**
- What you see: the monster's awareness, its distance, and what survivors
  know of the place's risk.
- What you never see: its strength, what killing it would give, or what
  going around it costs.
- Some fights are forced: a wanderer walking into you, a tent breach,
  ambushers, a territorial monster's second warning. In the play loop a
  forced fight offers only "Face it". The classic view's "Let the watch
  drive it off" is not carried over.
- Hunting an animal is a dice roll (`huntAnimal`), not played.
- A bite while hunting says "12 damage" but deals none: it writes `s.hp`,
  which is not the player's health.

**Not fighting costs almost nothing.**
- Leaving before a fight is fixed and labelled: you are caught only if it
  is within reach, so you can always tell beforehand.
- Inside a fight, standing on an edge lets you run. There is no roll and
  no parting hit. Most chasers give up after 2 tiles, and Haven always
  ends a chase.
- Scripted runs, 8 seeds × 10 days with no fighting [M]: 13 meetings,
  10 clean exits, 1 caught (it escaped by the edge), 0 deaths.

**Fights pay off early and almost never after.**

| Wave | Average food from a kill (`monsters.json`) | Average HP |
|---|---|---|
| 1 | 3,098 kcal (24 of 25 edible) | 63 |
| 2 | 187 kcal (1 of 15 edible) | 91 |
| 3 | 0 | 318 |
| 4 | 450 (1 of 10 edible) | 1,090 |
| 5 | 0 | 1,405 |
| 6 | 0 | 4,100 |

- Loot is a 10–15% roll.
- Every monster lists parts (hide, quills, tusks, …). No code reads them.
- A kill raises the wave ledger, which makes the world harder.
- The Table deeds count any fight that starts, even one you run from on
  turn one (`progression.js`, the startCombat wrap). Villagers' fights
  count too.

**The play loop is a front end over the classic game.** These are all
still classic screens:
- the fight;
- Haven management and talk;
- the godpath and titans;
- the Table seat.

The game underneath (waves, contests, the Table, godhood) is large and
reachable, but through the old screens.

### Proposal: every fight is a trade you can see, priced in the game's own terms

1. **The best places are held.**
   - Monsters keep home ranges on the richest ground: the grove that gives
     rich forage, the deep pool, the ruin with the cache.
   - Fighting buys the place. Not fighting means the poorer ground.
   - That gives each spot a real difference (the place-lore question), and
     makes risk and reward geography you learn.
2. **What a kill gives is learned and shown like risk.**
   - Once you or someone who came home has butchered one, the meeting says
     what it carries: "meat for 4 days", "its hide", "its eyes".
   - "If you don't know, it doesn't show."
3. **Every monster pays something worth its danger.**
   - Its parts become items that grant an action somewhere, per Steve's
     gear rule ("grant another type of action in certain scenarios").
   - Some parts feed abilities ("powered by food").
   - Later waves pay in parts and places, not meat.
4. **Running is played and has a price, and the price is what you carry.**
   - Run with the haul: slower, so it may catch you.
   - Drop the pack: get clear, but lose the day's take.
   - Turning your back within reach gives it a free blow: at its hardest with its attack already raised, at its lightest with nothing raised, never a die. Once you have felt its blow the card says when that would finish you.
   - Cover breaks off a monster that hunts by sight. Water or scent breaks
     off others, each by its own nature.
5. **A forced fight still has a way out, with a cost.** For example: the
   watch drives it off and someone gets hurt, or you give it the stores.
6. **Escalation is felt in what the world offers, not only in harder
   monsters.** A wave that arrives brings new held places and new parts
   with it.

The deer prototype shows the fight itself. Its beam was reworked the same
day:
- a two-beat charge: the eyes swell, light is pulled in, the world dims,
  and a thread of light finds you;
- a layered beam that blinds the screen when it is on you;
- scorch where it swept, and bark burning where a tree stops it;
- a white-out and shake on a hit;
- a rising whine, a hum while it burns, and a crack when it lands.

### Steve's calls (fights)

5. Should the best places be held by monsters, so that fighting is how you
   get the rich ground?
6. Should escape be priced by what you carry ("drop the pack or risk being
   caught")?
7. What should later monsters pay: parts that grant actions, parts that
   power abilities, places, the audience, or a mix?
8. Does a fight you ran from count as "faced" for the Table?
9. Should a forced fight always offer a costly way out?

## Prototype limits

The prototype (`evidence/2026-12-15/one-game/index.html`) is not the game.

**Taken from the game:**
- The deer's rules come from `monsters.json` gallowdeer and
  `tbBeamSweepTick`: a 2-turn windup, 6 fire ticks, 0.18 rad of sweep per
  tick, dwell damage ×(2.5 + dwell) at 20–30 base, an ignition beat, the
  beam blocked by trees, antlers at range 1, and a strike while it burns
  breaking its aim.
- The art is the game's own `monsterSprite('gallowdeer')`.

**Stand-ins:** the player's HP (100), the weapons (spear 10–16, bow 10–16 with
3 arrows, fists 3–6), the grove's tree layout and the deer's repositioning.

**Scripted runs (seeded, desktop browser):**

| Run | Result |
|---|---|
| Standing still | Dead in the first burning tick (84 damage) |
| Melee only | Won at 29% HP |
| Dodge, strike its eyes, back off from the antlers | Won at 73% HP |

Not covered: trusted touch on a phone.
