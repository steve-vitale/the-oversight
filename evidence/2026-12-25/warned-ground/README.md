# People leave warned ground and don't walk back onto it

The lead's order, w14, 2026-12-25. Only the movement part of `villagerDecide`
(`src/js/engine/combat.js`) changes, and what the danger squares carry
(`tbDangerCells`, `src/js/game.js`).

## What was wrong

Helpers who understood a blow and stood where it would land did leave, and then
closed again onto the same squares in the same turn. And they never looked
further than one square for a way out.

## What they do now

- They leave by the shortest way they can walk before the blow lands, and don't
  close back onto it. They throw from clear ground, strike from a clear square
  that reaches, or wait at the edge.
- Who stays: somebody rallied, somebody told to stand fast, somebody on the way to
  a badly hurt friend (under 40%), and somebody whose blow surely ends the foe,
  counted from the least the blow can do.
- With no way out in time, they do as before.
- They act only on blows our people have learned, for every foe (below).

Who uses it: our villagers and allies on the grid. Rival people (`tbHostileTurn`)
and monsters and what helps them (`tbMonsterTurn`) don't use `villagerDecide`, so
nothing changes for them.

## The same staged fights, before and after

Everyone kept at full health, 24 rounds, every blow learned, seed 7. Turns begun
on warned ground, by where they ended.

| Foe | Before: left / went back in / no way out within one step | After: left / stayed |
|---|---|---|
| The Herald | 9 / 68 / 4 | 46 / 2 |
| Callback | 0 / 75 / 0 | 31 / 0 |
| Belltoad | 3 / 5 / 14 | 7 / 1 |
| Sanjun | 0 / 0 / 18 | 20 / 7 |
| Murkcap | 0 / 2 / 11 | 11 / 1 |

Fewer turns begin on warned ground afterwards, because fewer people stand there.

Everyone who still ended a turn there after the change was looked at (11 turns).
Sanjun's seven had no way out: one turn left, 25 to 49 squares marked, and the
nearest clear square one step further than they could walk. The Herald's two were one
person, walled in by the others and then one step short. Belltoad's and Murkcap's one
each had a blow that surely ended the foe. None was missed by the rule.

## Terms, fixed before any of the runs below

**Party fights at real health.** `party.js` here: one fight a process, the bearer
played by the fight-choice bot, five of Haven's people beside it (a mustered dozen
for the Herald), every blow of the foe's known, ended by the game. Seeds
716001-716032, both arms, fifteen foes. Eleven mark ground at least sometimes:
herald, murkcap, belltoad, sanjun, living_wire, landlord, paparazzo, statickite,
focus_group, chorus_line, callback. Four mark none: lockpick_raccoon, nightcourt,
spool, gavel; these should barely move. Reported for each foe, and pooled for the
two groups: helpers down, helper health lost, bearer deaths, rounds and share won,
with 95% intervals from resampling seeds. If a foe called marking never marks
ground in these fights, that is said and it moves to the other group in a second
reading beside the first.

**A campaign 16.** `playloop`, seeds 716101-716116, 120 days, two arms, 32 runs.
Before is ae55464812; after is that with this branch's two source files. Both have
the bot fixes fa550b0591 and fa9085a1cd. Harm guards: resident-days over each
pair's shared window not wholly below zero at 95%, and lost Havens not clearly up
(one-sided exact test on the pairs that differ, p under 0.05). Sixteen pairs can
only show a large harm. Also reported: helper and bearer deaths, wins, and bearer
deaths by foe (added on the lead's word before the first run, because the bearer came
out slightly worse in the party fights).

This makes party fights safer. By how much is reported plainly for Steve, and no
difficulty is added back to cancel it.

These runs assume the blows are known. In play, people don't leave a blow nobody
has learned, so the effect in whole runs should be smaller.

## Party fights: what went wrong on the first try

The first after arm recorded nothing. Its folder had been copied only in part, so
every fight stopped on a missing file before it began. The copy was finished and both
folders were checked against their commits file by file (`src`, `scripts` and
`index.html`, line endings aside). Before: 14,216 files, none missing, four
different, all of them the bot files named in the terms. After: the same four, plus
the mutant and test lists and one new test that these fights don't load. One seed was
then run and recorded its rows before the arm was restarted. The before rows already
made were kept: same folder, same seeds, same recorder.

## Party fights: result (480 pairs, every blow known)

Totals over 32 seeds a foe. "Fell" is helpers at no health when the fight ended.

| Foe | Helpers fell | Helper health lost | Helpers who ran | Bearer health lost | Rounds | Won |
|---|---|---|---|---|---|---|
| The Herald (12 helpers) | 54 -> 0 | 15,241 -> 4,801 | 308 -> 139 | 184 -> 398 | 986 -> 576 | 32 -> 31 |
| Paparazzo | 0 -> 0 | 2,009 -> 889 | 17 -> 15 | 77 -> 58 | 94 -> 103 | 31 -> 31 |
| Belltoad | 0 -> 0 | 865 -> 648 | 24 -> 23 | 52 -> 32 | 263 -> 276 | 32 -> 32 |
| Focus Group | 0 -> 0 | 441 -> 241 | 23 -> 20 | 725 -> 806, one death | 139 -> 138 | 0 -> 0 (28 and 27 routed) |
| Sanjun | 0 -> 0 | 476 -> 591 | 22 -> 22 | 208 -> 264 | 105 -> 137 | 32 -> 31 |
| Static Kite | 0 -> 0 | 8 -> 54 | 22 -> 22 | 0 -> 19 | 93 -> 96 | 32 -> 32 |
| Murkcap, Living Wire | 0 -> 0 | 33 -> 33 | 42 -> 42 | 0 -> 0 | 135 -> 135 | 64 -> 64 |

**How much safer.** Over the eleven foes named as marking ground: helpers who fell
54 -> 0 of 1,984, helper health lost 24,109 -> 12,293 (-34 a fight, [-38, -29]),
fights won 310 -> 308. Nearly all of it is the Herald: from about one helper in
seven falling to none, in a fight four tenths shorter, because people who are not
struck stay and fight.

**Not safer everywhere.** The bearer lost more, 1,348 -> 1,679 over those foes (+0.9 a
fight, [0.3, 2.0]), and died once where it had not: probably
because the foe turns to whoever is still in reach; that wasn't traced. Sanjun's fights are a third longer and a little worse for
everybody: people keep stepping off its wide pounce and strike less.

**The foes that should not move.** Lockpick Raccoon, Spool and Gavel are the same row
for row. Nightcourt moved a little (helper health lost 74 -> 0, rounds 53 -> 56)
because it did mark ground twice. Landlord, Chorus Line and Callback, named as marking,
never marked any ground a helper stood on here and are also unchanged. Split by what
really happened, the foes that never did are identical in every count.

**What this does not show.** Every blow was known, which on a first meeting it is not.

Rows: `party-fights.jsonl.gz`; the whole reading: `party-read.txt` (`read-party.js`).

## Six foes were read before anybody had met them

The rule that people don't leave a blow they have never seen (2026-10-05) asked only
of foes with a threat queue in their data (`encounter.fifo`). Six have none: the
Herald, the Finale's crew and opening, and the Network's tower, limb and heart. Our
people read every blow of theirs from the first. With the fix above on top, that would
have taken most of the danger out of a first meeting.

Now it holds for every beast when our own people are the ones reading. A beast minding
another beast's blow is as before, and so are strangers, whose raised weapon is seen.

**What counts as learning, today (not changed).** The codex takes a blow when it lands
and the bearer is alive, whoever it hit, or nobody. An ally who lives through it while
the bearer is untouched therefore teaches everybody. If the bearer is dead nothing is
learned, even by those still standing. Living through one of a foe's blows makes all
of its blows known.

### Terms, fixed before these runs

Same `party.js`, seeds 716001-716032, real health, a mustered dozen.

1. **The Herald, three states of knowledge**, on this branch: nobody ever learns
   (`none`); nothing known, learned as the game teaches (`play`); all known (`all`).
2. **The Herald and the Finale's first two parts, nothing known at the start**
   (`play`), on three builds: ae55464812; the ally fix without this rule
   (1463e5b814); this branch. These two are the first and second fights of the
   Finale's march, not its last; the last (`finale`) has a threat queue and always
   followed the rule.
3. Reported for each: helpers fallen, ran, health lost, bearer health lost and deaths,
   rounds, won, and the foe's health left when the fight ended.

The Network has one staged proof, in the test, for all three of its pieces.

The campaign 16 keeps its terms, seeds and guards; its after arm is this commit's
`src` in place of 1463e5b814's. No run of it had started.

### Results (352 fights, all finished)

Totals over 32 fights an arm, 384 helpers. Before = ae55464812; fix only = 1463e5b814;
fix + rule = b159cc059a. Whole reading with intervals: `learned-read.txt`; rows:
`learned-fights.jsonl.gz`.

| The Herald | before | fix only | fix + rule (learned as it goes) | never learned | all known |
|---|---|---|---|---|---|
| helpers fallen | 70 | 0 | 0 | 53 | 0 |
| ran | 307 | 144 | 168 | 318 | 139 |
| helper health lost | 16,375 | 4,941 | 5,710 | 15,796 | 4,801 |
| bearer health lost | 188 | 331 | 301 | 46 | 398 |
| rounds | 967 | 586 | 632 | 1,125 | 576 |
| won | 32 | 31 | 31 | 32 | 31 |

The surprise costs 28 more helper health a fight than knowing it all [8, 56], and
nobody's life. The bearer never died.

| The Finale's first two fights | crew: before | fix only | fix + rule | opening: before | fix only | fix + rule |
|---|---|---|---|---|---|---|
| helpers fallen | 21 | 63 | 30 | 56 | 24 | 28 |
| ran | 178 | 48 | 143 | 61 | 26 | 35 |
| helper health lost | 10,262 | 7,531 | 9,684 | 8,113 | 3,173 | 4,097 |
| bearer deaths | 14 | 13 | 14 | 12 | 13 | 14 |
| rounds | 141 | 224 | 166 | 507 | 408 | 445 |
| won | 0 | 0 | 0 | 14 | 10 | 11 |

**What this can't show.** The crew fight was lost every time on every build: the staged
party is a fresh bearer with no late gear and twelve helpers. It can't speak to wins.
The opening went from 14 won to 11 (-0.09 a fight, [-0.28, +0.09]): nothing, or a real
drop too small for 32 fights to separate. Bearer deaths there, 12 to 14, likewise.

### The Finale with real late parties: terms, fixed before any of these runs

**Where the parties come from.** None of 192 finished ordinary runs (160 `capable`, 32
`playloop`, 120 days) ever fought any part of the Finale; their 72 wins all came at the
Table. The road bot does meet it (`scripts/endgame-reach.js`, ROAD=1, 180 days: `capable`
plus a layer that calls coalitions and marches on titans): 57 of 64 earlier runs met the
crew, day 111, with 40 to 43 people beside the bearer in the middle case. So these
parties stand for a player who sets out after titans, not for ordinary play. The twelve
used above were far too few.

1. The road bot plays seeds 716201-716212 on ae55464812 with `capture.js`, which only
   reads: the whole saved game is kept the moment before the crew fight opens, and again
   before the opening does. If fewer than four seeds give a state for a fight, more seeds
   run in order until four do, and the number is stated.
2. For each fight, the four states nearest the middle: the sum of the distances from
   the median, each divided by its interquartile range, in helpers beside the bearer,
   bearer health and number of abilities. Ties go to the lower seed. Chosen before
   any staged fight is run, and listed here with the rest.
3. `full-party.js` loads the saved game and opens the fight, on seeds 716301-716316 for
   each of the four parties: 64 fights an arm for the crew and 64 for the opening.
   Two arms: before (ae55464812) and fix + rule (b159cc059a). 256 fights.
   The bearer is played by the fight-choice bot, as above. What the save knows of the
   foes' blows it keeps; the rest is learned as the game teaches.
4. Reported: won, bearer deaths, helpers fallen and ran, helper and bearer health
   lost, rounds, foe health left; in total and for each party.
5. **Sixteen seeds on each of four parties is four parties, not 64 independent
   fights.** The interval resamples parties and then seeds within them. With four
   parties it will be wide, and it says little about parties unlike these.
6. If the crew is still never beaten, that is reported as its own finding.

**The parties chosen** (2026-12-25, before any staged fight ran). All twelve road-bot runs
finished; 11 met the crew and 10 the opening. Middle case: crew 37 people beside a bearer
at 100 health with 6 abilities; opening 29.5, 100 and 6. Nearest four, with their people
and health:
crew 716201 (37, 99), 716205 (40, 97), 716209 (32, 100), 716210 (43, 100);
opening 716209 (29, 100), 716205 (32, 100), 716203 (26, 100), 716210 (39, 100).

### The Finale with real late parties: result

256 fights, 64 an arm for each fight. **Sixteen seeds on each of four parties is four
parties, not 64 independent fights**; the intervals resample parties, then seeds.

| crew, 32 to 43 people | before | fix + rule | a fight |
|---|---|---|---|
| Won | 20 | 26 | +0.09 [-0.08, 0.27] |
| One of the crew got away | 40 | 37 | |
| Fled / lost | 3 / 1 | 1 / 0 | |
| Helpers fallen | 361 | 347 | -0.2 [-1.7, 0.9] |
| Helpers who ran | 1,551 | 1,432 | -1.9 [-4.3, 0.6] |
| Helper health lost | 111,688 | 107,204 | -70 [-221, 58] |
| Bearer health lost | 867 | 586 | -4 [-13, 2] |

| opening, 26 to 39 people | before | fix + rule | a fight |
|---|---|---|---|
| Won | 59 | 63 | +0.06 [0.00, 0.22] |
| Helpers fallen | 99 | 20 | -1.2 [-3.7, 0.0] |
| Helpers who ran | 116 | 58 | -0.9 [-2.7, 0.0] |
| Rounds | 1,386 | 747 | -10 [-32, 0.1] |

- **The crew can be beaten** by the parties who really come. The 0 of 96 above was the
  dozen people, far too few.
- Nothing is clearly better or worse in the crew fight. In the opening everything leans
  the right way, but nearly all of it is one party, 716209 (92 fallen before, 17 after);
  the other three win every time either way.
- **77 of the 128 crew fights end with one of the three getting away** (in the
  one read turn by turn, the Network Note, badly hurt). The node then holds and must be faced again,
  with its wounds kept. The words say "The coalition falls back in good order", though
  it was the enemy that ran. Not changed here.
- Bearer health lost can be below zero: some gifts heal in the fight.
- These parties stand for a player who sets out after titans. No ordinary run has met
  the Finale.

This tip's quick: 668 passed, 4 failed, the four stale proofs known before it.

## The campaign 16: result

Seeds 716101-716116, before ae55464812, after b159cc059a, read once. Both guards hold.

| | before | after | a run |
|---|---|---|---|
| **Resident-days, shared window** | 15,345 | 15,191 | **-10 [-25, 1]** |
| **Lost Havens** | 1 | 1 | the same seed |
| Resident-days, whole run | 17,058 | 15,231 | -114 [-218, -36]; a won run stops counting |
| Table wins | 12 | 14 | |
| Helpers fallen in party fights | 15 | 22 | +0.44 [0.13, 0.81] |
| Deaths, everyone | 67 | 81 | +0.88 [0.13, 1.88] |
| Helper health lost | 4,408 | 5,163 | +47 [-11, 109] |
| Bearer deaths | 3 | 3 | the same fights: Audit, Gavel, Reunion |

**Every helper who fell, in both arms, fell in a fight with people**: 37 fights before,
42 after, 15 and 22 fallen, 2,148 and 2,760 health. No beast killed a helper in 32
runs, and nobody met the Herald or the Finale, so the large gains above are not in
these runs. By foe: `campaign-16-by-foe.txt`. In 11 of the 12 pairs that split, the
first fight that differs is with a beast and every earlier fight with people is the
same in both. So the seven may be drift. The 480 staged fights had no people in them,
and a stranger's raised weapon does mark ground that helpers now stay off, so it was
tested next.

## Fights with people: terms, fixed before any of them is played

1. ae55464812 plays `playloop` on fresh seeds 716401-716416, 120 days, with
   `capture-people.js`, which only reads: the whole saved game is kept the moment
   before a fight with a person opens with two or more of ours beside the bearer.
2. `people-fight.js` loads each saved game and opens that same fight on ae55464812 and
   on b159cc059a, eight seeds each (716501-716508), the fight-choice bot as bearer.
3. The branch waits if helpers fallen, or helper health lost, a fight is clearly up:
   95% interval wholly above zero. The interval resamples the saved fights and then the
   seeds within them; eight plays of one fight are not eight fights.
4. Reported beside it: bearer health and deaths, rounds, won, turns begun with ground
   marked and turns ended on it.

### Added before any of these fights was played (the lead's, 2026-12-25)

5. "Not clear" is not enough if it leans the same way, because helpers fallen already
   rose clearly once ([0.13, 0.81] a run). After the first read-out the branch merges
   only if helpers fallen a fight come out level or lower, or the interval's upper end
   is at or under **+0.05 a fight** (one helper in twenty fights), which is named here
   as small. Otherwise sixteen more run seeds are kept and played the same way
   (716417-716432), and everything is read once more, together. That second reading is
   the last; if it still passes neither test, the branch waits.
6. The cause is recorded, not only the count. For each helper turn: whether it began on
   marked ground, whether they left it, whether they struck, or did neither; how many
   of ours could reach an enemy when it ended. For each fight, its length. For each
   helper who fell: who was beside them (friends, the bearer, foes), how near the
   nearest friend was, and how many of ours were in reach of an enemy.

### Result: 32 saved fights from 15 runs, 512 plays

Eleven plays in each arm opened no fight at all (the same eleven, four of the saved
meetings), so 245 are compared with 245.

| | before | after | a fight, 95% |
|---|---|---|---|
| helpers fallen | 21 | 12 | -0.04 [-0.09, 0.00] |
| helper health lost | 2,147 | 739 | -5.7 [-12.8, -0.2] |
| bearer health lost | 210 | 166 | -0.2 [-1.5, 0.7] |
| bearer deaths, fights lost | 0 | 0 | |
| won | 244 | 243 | |
| rounds | 776 | 746 | -0.12 [-0.29, -0.01] |
| helper turns begun on marked ground | 170 | 148 | |
| of those, still on it at the end | 93 | 40 | -0.22 [-0.39, -0.06] |
| helper turns with a strike | 1,065 | 1,086 | |
| helper turns with neither a strike nor another act | 931 | 808 | |

Helpers fallen come out lower, and the interval ends at 0.00: it meets the terms at the
first reading, so seeds 716417-716432 are not used. Only seven of the 32 fights ever
lost anybody. Five came out level and two better (3 to 0 and 5 to 0), so the size
of the gain rests on two fights; that it does no harm rests on all of them.

**The cause.** Leaving the ground did not cost strikes, and fights did not get longer.
Everyone who fell, in both arms, had a friend beside them, and it was mostly the bearer
(16 of 21, and 11 of 12); few had a foe beside them. Nobody fell for being left alone.
So nothing here explains the ordinary runs' rise in helpers fallen (+0.13 to +0.81 a
run). These are fights with strangers met on the way; fights between Havens were not
played.

### The -114 whole-run resident-days, split

In all, -1,827 days over sixteen pairs. 1,673 of them (92%) are days only one of the two
runs was still playing, and every one of those runs had stopped because it won at the
Table: eight runs won sooner with the branch, one two days later. The other
154 are days both were playing with fewer people: 716104 (-91), 716103 (-64),
716101 (-26) and 716112 (-6), 716109 (-5), against +38 in four others. So it is mostly
winning sooner; the part that is people lost is the shared-window number.
**Why they win sooner was not looked for**, and two more wins in sixteen could be chance.

**Ordinary runs never met the Herald or the Finale.** The large gains above are for
players who go after titans. For everyone else this change is about even, with the
question about people still open.
