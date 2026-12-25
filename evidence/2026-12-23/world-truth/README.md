# World truth: where the world did not do what it said (w15, 2026-12-23)

Fixes for blind study 1 (`../blind-study-1/VERDICTS.md`), one section per item.
Phone proof: `PLAYWRIGHT=<pkg> CHROME=<exe> node scripts/world-truth-browser.js`
(trusted touch, 390x736 and 390x844; what is set up by script is labelled
"prepared" in its trace). Agent decisions are in `docs/OPEN-QUESTIONS.md`.

## P, W and U: the dawn, the snare, the person at the door
`nightWord.js`. `scripts/godpath/test-night-word.js` (31 checks), four mutants
killed. Browser 32 of 32 at both heights. Screens: `dawn-*`, `snare-checked`.
Waking away from Haven, the place tells only what you would know there yourself
(the snare you slept beside, what a trap put in your hands); Haven's news is
kept for your next first light at home. Two mutants. Screen: `wokeout-woke-out`.

## E: ready to trap
`encounters.js` encTrapKnown. `scripts/godpath/test-trap-ready.js` (21 checks),
two mutants. `scripts/test-balance-20261006.js` had its expected wording updated;
that old script is on no list and stops earlier with an unrelated crash.

## I: a clean escape
`standoff.js` standoffApart, called from `tbEnd` and `havenLeftBehind`.
`scripts/godpath/test-clean-escape.js` (8 checks, with the reported bug as the
control), one mutant. After fleeing a coalition arena the same rule holds from
the square you set out from (`test-coalition-scale.js`, one mutant). Screen: `escape-the-place-after`.

## K: water for the cistern
`favor-water.js` waterToPour, pourWater, waterAsk, askForWater; rows in
`havenLife.js`. `scripts/godpath/test-cistern-water.js` (16 checks), three
mutants. Screens: `water-*`.

## N: raw meat is smelled
`party.js` meatScent, meatDraw, meatHunterNear, nightScent; read by
monsterComing by day and by the sleep loop at night. `test-meat-scent.js`
(37 checks), six mutants. Screen: `meat-woken`. The nose reaches the next ground, two
for a true nose on a strong smell; nothing farther comes. The warning before
sleep is given only once you have learned it, and people on expeditions sleep
under the same rule.
16 seeds (84001-84016), 30 iterations (about 55 game days), before and after,
`playloop` and `capable` (`panel-N.json.gz`): fights 108 and 168, nights and
outcomes all identical; one more monster was noticed on the way (13 to 14).
The bots gave it little to do: 101 nights in the open, all by `capable`, 5 of
them with raw meat, none near a hunter. So a second count asked, on 320 nights
of the same runs, on how much of the wild ground raw meat would bring
something: 9% of it with a rabbit's worth, 12% with a whole carcass, none
without. A night out with meat is a risk about one time in eight or ten, not
every night.

## O: food shared is food that left Haven
`ledger.js` fedVillage, called where food really arrives. `test-food-shared.js`
(14 checks), four mutants. Two tests said the opposite on purpose and were
changed with the reason in each: `test-sharefood-wiring-20261011.js` and one
line of `test-counter-gift.js`.
16 seeds, 84001-84016, 30 iterations, against item N (`panel-O.json.gz`):
foodShared at the end fell from 97 to 37 a run (`playloop`) and 53 to 43
(`capable`); what is left is mostly plants taught, which counts as before. All
32 runs survived in both. People at the end 11.4 to 12.8 and 11.2 to 11.1,
fights 108 to 100 and 168 to 188: the runs part company early, so these are
within what a changed run does by itself, not a measured effect.

## A, the open part: the fire hears about nuts
`placeLore.js` worth. `test-fire-told-haul.js` (three new checks), one mutant.
16 seeds, 84001-84016, 30 iterations, against item O (`panel-A.json.gz`):
People at the end 12.8 to 12.5 (`playloop`) and 11.1 to 10.8 (`capable`), all 32
runs survived in both, fights 100 to 101 and 188 to 174, food hoarded 5.7 to
0.1 a run in `playloop` (two seeds). Nothing here is clear of run-to-run noise
at 16 seeds: no sign of harm, and no claim of a gain.

## L: every camp in its own words
`campVoices.js`, called from checkVillageProximity and villageTalk.
`test-camp-voices.js`, three mutants. `test-drifter.js` and
`test-explorer-adv-travel-20261008.js` looked for the old fixed opening and now
look for the facts line that every sighting carries. Screens: `camp-*`.

## M1: no echoes in a cast
`lifeseed.js` fresh; a new `new_england_inland` in `lifeseeds.json`.
`test-cast-no-repeats.js`, two mutants.

## M2: the portrait matches the words
`game.js` personHair, read by `app.js` villagerSpriteHtml and drawn in
`sprites.js`. `test-hair-matches.js`, two mutants. Screen: `hair-portraits`.

## The Table: who would speak for us
`tableTalk.js`, at the day's end for the next dawn and in the first talk with a
neighbour. Where the game spoke of it before: the start screen ("Earn a seat at
the Table"), the records page, and nothing in the world until a seat can be
taken (day 90). `test-table-talk.js`, four mutants. Nobody says "table"
(Steve's no-spoilers rule, now copied into `docs/godpath/STEVE-ANSWERS.md`).
Screens: `talk-*`.

## Follow-ups on N and O
Work for Haven now offsets the hoarded side of the food truth
(`test-ledger-hoard-betray-20261014.js`, one mutant). The Indispensable's line
has no number in it.
The combined look (`panel-tip.json.gz`): seeds 84001-84016, before item N against
the tip. `capable` for 120 iterations, so the Table is reached; `playloop` for 30.

| `capable`, 16 seeds | before | tip |
|---|---|---|
| holds a full seat at the end | 4 | 4 |
| the Indispensable earned | 4 | 4 |
| its strength now (mean) | 26.7 | 24.2 |
| its strength if given a full seat (mean) | 92.9 | 88.8 |
| food shared / hoarded (mean) | 198 / 0 | 197 / 0 |
| runs with hoarded above shared | 0 | 0 |
| went to the Table | 3 (1 won, 2 downgraded) | 1 (downgraded) |
| village lost | 0 | 2 |
| people at the end (mean) | 13.9 | 12.4 |

`playloop`: shared 97 to 34, hoarded 10.9 to 0.4, hoarded above shared 1 run to
0, no seats in either (day 45), people 11.4 to 12.5, all 32 survived.

The two lost villages both starved: three nights with an empty pantry, day 21
(84014) and day 108 (84002). 84014 with only the cast change taken out is alive
on day 32, so that loss came with a different cast, not with meat or food
counting. 84002 is unexplained: replayed with item N taken out it is the same run
to the day (lost on 108), and with item O taken out it is still lost, on 110. 0 against 2 of 16, and 3 against 1
at the Table, is too few to call either way; watch it in the goals run.

A raw-meat visit woke the bearer once in 313 nights out, and villagers on
expeditions twice in 480 nights: a cause that is there, not a nightly attack.

In the play loop you can only fall asleep outdoors at a camp on the road, after
Haven is lost: when the clock runs out elsewhere the day turns without anyone
lying down, and nothing is woken. That camp's night screen now carries the same
warning (screen: `roadmeat-roadmeat`).

## Plots against you follow the rule villagers' plots do
`betrayal.js` plotNewCause, plotCooled, plotConscience, plotTell. 64 matched pairs a
bot, seeds 84501-84564, 120 days, looked at once (`plots-64.json.gz`, a line for each
run). Brackets are 95% intervals over the pairs.

| | playloop | capable | both |
|---|---|---|---|
| lost Havens, % | 10.9 to 12.5 [-6.3, +7.8] | 9.4 to 4.7 [-12.5, +1.6] | 10.2 to 8.6 [-6.3, +3.1] |
| wins, % | 81.2 to 79.7 [-12.5, +7.8] | 28.1 to 34.4 [-4.7, +18.8] | 54.7 to 57.0 [-5.5, +10.2] |
| resident-days | 1,749 to 1,828 [-204, +408] | 1,338 to 1,334 [-63, +58] | 1,543 to 1,581 [-112, +207] |

Every interval holds zero: no sign of harm, no claim of a gain.

| what the plots did | playloop | capable |
|---|---|---|
| plots against the bearer | 116 to 49 | 89 to 59 |
| of those, begun again by the same leader | 76 to 7 | 64 to 22 |
| most by one leader in one run | 9 to 2 | 19 to 4 |
| told by one of their own | 40 | 55 |
| ambushes (against anyone) | 92 to 59 | 71 to 53 |
| people killed by a plot | 1 to 1 | 3 to 3 |

Fewer plots, and the same number of people killed by one. That what is left is the
quarrels with something behind them is likely, not proved.
