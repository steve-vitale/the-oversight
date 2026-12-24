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
(25 checks), four mutants. Screen: `meat-woken`.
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
(12 checks), four mutants. Two tests said the opposite on purpose and were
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
