# Held places, scouting and stealth (ledger C10), 2026-12-16

Worker w7. Steve, 2026-12-16: "Both. Some places need to basically be
unlocked by defeating monsters, then replaced by the usual probability of
spawn on that place. This allows scouting  or intel mechanics to have a real
use. And just because you find a monster at a place doesn't mean there
aren't ways to stealth around it, but sometimes you alert it to your
presence and it aggro a you."

## What was built

- `src/js/heldPlaces.js`: 3-4 held places per world, seeded from the world
  seed. Each kind sits on ground that fits it, from data in
  `src/data/early-variety.json` (`held`):
  - an old stand (grove, thicket, forest floor, meadow, trail edge): the
    place's own favoured plant;
  - a deep pool (creek, wetland): the region's fish;
  - a sealed cellar (ruin, building): salvage food, binoculars, stone,
    fiber.

  Each is held by a territorial wave 1-2 resident from monsters.json. A pool
  is held by something that lives by water.
- The holder is a world monster only while someone (you or a villager) stands
  on its place. It never wanders, is never drafted into raids, never counts
  against the roaming cap and never follows you off.
- You know a held place only by:
  - seeing it on arrival;
  - scouting the next stop (Scout button, 32 ticks and 40 kcal; binoculars
    halve the time);
  - a villager telling it at the fire;
  - a neighbouring haven's word, as a rumour or at their fire;
  - the fire tower.

  Known held ground gets a dashed red ring on the dawn map and is offered as
  the first explore plan. Cleared ground gets a green ring and is offered as
  a forage plan.
- On the place screen:
  - **Creep in for <prize>** takes 40% of the prize. It is offered only while
    the holder has not seen you. Otherwise the button says "It is watching
    you. Get out of its sight first".
  - **Fight it for <prize>**: you go to it, and strike first if it is unseen.
  - **Head home** (leaving) is priced with the slip chance.

  Each choice says its price. An unknown kind of beast shows only "It may
  hear you". Once you have survived that kind, the price shows as a number.
- Stealth is a real roll. It uses the villager awareness profile from
  fieldFights.js (speed, notice range, size, behaviour against tracking),
  plus:
  - your quiet (Soft Step, Stalk);
  - the holder's off hours;
  - cover when it has lost you;
  - a slip bonus.

  If it hears you, it attacks at close quarters through `startCombat`.
- Fleeing puts the holder back with its wounds. A win (yours, a villager's
  vKill or another haven's fieldFight) opens the place for good: "yours to
  take now". After that the ordinary spawn chance applies there.
- Stands and pools grow back (6 and 5 days). The cellar is first come, first
  served.
- What a take or creep says is what you can tell. Unknown plants show as
  handfuls and fish as kg, never kcal. It is filed as a placeLore account.

## Proof

- `scripts/test-held-places.js` (quick list): 61 checks, seeds 7, 42, 99
  and 1234 green (1234 has 60: its cellar does not regrow). With no `held`
  data, everything passes through (`--off` child process).
- Mutants: 10, area **combat**, all killed (`node scripts/mutation.js
  --only held- --par 2`).
  - Why combat: the alert opens the ordinary fight through startCombat, the
    combat area's own API. Held ground is not prey (animals) or godpath
    (class).
  - Four are mustKill, on Steve's own words: held-shows-unknown,
    held-creep-never-heard, held-win-never-clears and held-never-ordinary.
- `check-wired`: 0 unwired in heldPlaces.js (heldReport is a wired-exempt
  measurement read) and in playloop-held.js. `validate-ontology` is clean.
  Offline assets are regenerated. The census counts playloop-held.js as a
  play-loop file.
- Related green tests still pass: test-standoff, test-journeys,
  test-place-lore, test-place-risk, godpath/test-early-variety,
  test-playloop-own-actions, test-playloop-policy, test-fire-both-ways,
  test-counter-garden and test-place-teaches.
- `node scripts/check.js --quick` (after refreshing the balance proof):
  428 passed, 14 failed.
  - 11 also fail on a clean checkout of base 0839ff1f43:
    - test-phone-frame-proof (ledger C16);
    - test-repay-broken-live-need;
    - 8 old tests whose shell pipes fail on this Windows shell
      (test-ability-evolution, test-contest-prize-evolution-20261011,
      test-evolution-needles, test-feast-ritual-proof, test-foodpower-20261014,
      test-table-ascension-20261013, test-table-trial-fire-20261012,
      test-util-synergy-gift-20261010).
  - test-controller-census read an evidence file that the sparse worktree
    had dropped. With the file restored it passes 5/5.
  - test-measurement-cache-flags and the living-garden and
    one-person-army deed tests hit the 120 s cap under quick's 8-way load
    on a shared machine. Each passes when run alone (63 s, 151 s, 111 s).
    This is not a slowdown from C10: run back to back, living-garden took
    272 s on base and 243 s on this branch.
- The real observer-neutral balance proof was refreshed for this source
  (evidence/2026-12-16/balance-proof). test-measurement-proof-update and
  test-measurement-workflow pass 9/9.

## Sims (matched screening seeds 190391-190406, 60 days, driver.js)

The arms:

- `sweep-60d-on.json.gz`: shipped data, with the bots using held ground.
- `sweep-60d-off.json.gz`: `HELD_OFF=1` drops the data section, so heldPlaces
  is inert.
- `sweep-60d-on-noroad.json.gz`: capable with held ground in the world but its
  road turned off (`CAPABLE_HELD=0`).

The full table is in `compare-on-off.txt` (`node compare.js on.json
off.json`). Per-run means:

| | playloop on | capable on |
|---|---|---|
| held places / cleared | 3.4 / 3.0 | 3.4 / 2.9 |
| cleared by you / villagers / other havens | 1.3 / 0.3 / 1.4 | 1.3 / 0.8 / 0.8 |
| known (by seeing / scouting / told / neighbour) | 3.1 (3 / 0.1 / 0 / 0.1) | 3.1 (2.2 / 0 / 0.2 / 0.8) |
| scouts | 7.2 | 0 |
| creeps (heard) | 1.4 (0.3) | 0.9 (0.4) |
| slips (heard) | 2.1 (0.9) | 0 |
| takes / kcal from takes | 10.6 / 26 518 | 8.7 / 21 617 |
| kcal from creeps | 893 | 510 |

Danger, on against off over the same seeds:

| | playloop on | playloop off | capable on | capable off |
|---|---|---|---|---|
| bearer deaths | 3.1 | 2.6 | 1.9 | 0.6 |
| people deaths | 6.3 | 5.5 | 4.0 | 2.3 |
| bearer health at end | 73.7 | 75.8 | 82.8 | 97.9 |
| fights | 26.5 | 19.9 | 21.0 | 16.5 |
| game days | 66.9 | 67.8 | 62.4 | 61.9 |

- Playloop runs end "village-lost" in both arms: 15/16 on, 13/16 off. That
  ending is not caused by this change.
- Capable bearer deaths "the wild": 11 on against 3 off. Held ground is
  dangerous ground, and capable's road fights it at 85% health a third of
  the time. See the noroad arm below.

The noroad arm (`compare-noroad-off.txt`, `compare-on-noroad.txt`) keeps
held ground in capable's world but turns its road off:

| | capable noroad | capable on | capable off |
|---|---|---|---|
| bearer deaths | 1.1 | 1.9 | 0.6 |
| people deaths | 3.5 | 4.0 | 2.3 |
| bearer health at end | 94.0 | 82.8 | 97.9 |
| pantry kcal at end | 7473 | 7637 | 9469 |
| held places / cleared | 3.4 / 2.4 | 3.4 / 2.9 | 0 / 0 |

So about half of capable's extra danger comes from choosing to go at held
ground, and half from it simply being in the world (holders that villagers
and other havens fight, and wanderers near held ground). The noroad-only
bearer death causes were alien 11 and the wild 6.

### Candidate, not shipped: holders from wave 1 only

`HELD_WAVES=1 node driver.js` (driver.js only; the data still says waves
1-2). Files: `sweep-60d-wave1.json.gz`, `compare-wave1-on.txt`,
`compare-wave1-off.txt`.

| | wave1 | on (shipped) | off |
|---|---|---|---|
| capable bearer deaths | 1.3 | 1.9 | 0.6 |
| capable bearer health at end | 94.4 | 82.8 | 97.9 |
| capable pantry kcal at end | 9084 | 7637 | 9469 |
| playloop bearer deaths | 3.3 | 3.1 | 2.6 |

Wave-1 holders are gentler for capable but still more dangerous than off;
playloop does not change. No number was tuned: how dangerous held ground
should be is a design call for Steve ([needs-eyes]). Held ground is meant
to be a real fight ("It should be a fight. A hard one."), so some extra
danger is the intent; how much is not settled by these 16 seeds.

## Goals

`node scripts/goals-eval.js --par 1 --out evidence/2026-12-16/held-places/goals`
(11 goals, 136 runs, goal seeds 5001-5016, 90 days): `goals-eval.log`,
`goals/goals-report.md`, `goals/runs.jsonl.gz`. Exit 1: one goal slipped
against `scripts/goals-baseline.json`.

Met: food-limits, skills-make-or-break, builds-gained, gardens-worth-it,
info-both-ways, run-length. Not met, and not met in the baseline either:
food-solution-power, abilities-used, villagers-own-paths,
selfishness-by-personality.

**Slipped: abilities-make-or-break**, for capable and playloop.

- playloop: this slip is already there on the base commit 0839ff1f43
  (`goals-base-abilities-report.md`, the same goal run on a clean base
  checkout: playloop residentDaysLoss -0.118, not met). Not caused by C10.
- capable: caused on these seeds by C10. Base: met (lostMore 4, lostNone
  7). With held places: not met (lostMore -3, lostNone 14, lostCut 11).
  The "none" arm, which is the ordinary game, loses its Haven in 14 of 16
  runs against 7 of 16 on base. Every one of the 7 extra losses is
  "village-lost:scattered" (the pantry empty for the famine limit). Four
  of them had 1-6 deaths, three had 9-10. No seed lost on base survives with C10. With the ordinary
  game losing almost every run, removing abilities cannot lose more, so the
  goal fails.

Does it hold away from the goal seeds? The goal seeds were not used for
any change. Two checks on other seeds, capable only, 90 days, on against
off (same branch, `HELD_OFF=1`):

| | Havens lost, on | Havens lost, off | lost only on / only off | bearer deaths on / off | people deaths on / off |
|---|---|---|---|---|---|
| screening 190391-190406 (`compare-90d-cap-on-off.txt`) | 12/16 | 12/16 | 1 / 1 | 2.3 / 1.0 | 5.2 / 3.8 |
| holdout 290001-290064 (`compare-90d-cap-h64.txt`) | 44/64 | 45/64 | 8 / 9 | 1.4 / 1.3 | 5.0 / 4.3 |

So the doubled scattering does not reproduce on 80 other seeds. People
deaths are higher with held ground on every panel (holdout: 34 seeds
worse, 21 better). The 60-day screening jump in bearer deaths (0.6 to 1.9)
shrinks to 1.3 to 1.4 over 64 holdouts.

By the repo's definition of done this is still a slipped goal, and it is
not cleared. Nothing was tuned on it and no threshold was touched. The
capable goal result may be seed-sensitive (the base itself loses 7 of 16
on these seeds), but that is for Steve or the goals owner to judge, not
this change.

## Browser (390x844 and 390x736)

`browser.js` runs headless Chromium through a local Playwright, with trusted
CDP touch (refused when out of view) and a disposable loopback server. It
was run twice and both runs are kept:

- `browser-a/`: receipt.json, plus screenshots at both sizes.
  - 844: the dawn with the held place's red ring, the plan "The old stand,
    held, heard of", and Set out.
  - 844: the walk to the place. The screen shows "Held", Creep in / Fight it
    for the old stand (priced "It may hear you" / "You strike first"), Lie
    low and Head home ("It may hear you").
  - 844: Creep in, unheard: "You come away with part of the old stand: 40
    handfuls, clover-like leaves, tangy taste." The title becomes "Rich
    forage".
  - 736: the sealed cellar. Creep in was heard: the fight grid opens with the
    holder beside you.
- `browser-b/`: the watched case. "It is watching you. Get out of its sight
  first" is refused, and Fight says "It knows you are here".

The prepared scene is labelled in browser.js. Through the Game API it makes
a new village, knows the map, scouts one held place from its neighbouring
ground (the Scout button's own call), saves, and reloads. Everything after
that is taps: Continue, answering the dawn's intuition sheet, the Explore
choice, Set out, Go on, Creep in. Each run is a fresh random world.

The receipts' screenshot paths point at the scratch folder the runs wrote
to. The images were copied here.

- First pilots failed and were fixed, not kept:
  - data not loaded yet;
  - the target was behind a blocked creek;
  - the dawn sheet swallowed the Explore tap;
  - the wrong data attribute.
- One case is honest but plain: a wandering monster on held ground makes the
  holder wait. The title still says Held, from what you know, but no held
  choices show until it is gone.
- The first runs found the route note running off the phone's meta line.
  It was shortened (commit e67d96e766).

## Round 2 (r2/): holders scale with the wave; bots read held ground as risky

This round follows the coordinator's decisions (not Steve's), made from
canon on 2026-12-16.

- **Holders scale with the world's wave.** At the start, wave-1 residents
  hold 2-3 places. Each wave that unlockedWave opens adds a cohort of held
  places with that wave's own monsters, reaching one step farther out.
- **Bots treat held ground as risky.** "Combat is the risky choice unless
  build+party." Each bot creeps in or leaves, unless its party and build
  read as winning.

Also in this round:

- **The fight choice says what you can tell.** It shows who is with you
  and whether you know how the holder fights (fieldFights' learn-vs-fight
  judgment). The read rides on the choice as `odds`.
- **Food first, for both bots.** A take that said no kcal is not gone
  back for. With the pantry short, only a prize known to be food is worth
  the day. The play loop passes dawn plans that end at, or go through,
  known held ground unless it is fit with a party.

Raw panels are on scratch. The gzipped copies and their logs are in `r2/`.
`compare.js` reads `.json.gz`.

### Holdouts: 64 seeds (290001-290064), 60 days, merged code

File: `r2/compare-h64-60d-on-off.txt`.

| | capable on | capable off | playloop on | playloop off |
|---|---|---|---|---|
| bearer deaths | 1.0 | 1.0 | 3.3 | 2.5 |
| people deaths | 3.2 | 2.7 | 8.2 | 7.8 |
| days | 59.4 | 59.9 | 49.5 | 53.3 |
| Havens lost | 0.1 | 0.1 | 0.8 | 0.7 |
| pantry kcal at end | 5406 | 5392 | 5127 | 13279 |
| held places / cleared | 5.6 / 3.3 | | 5.2 / 3.2 | |
| held fights / creeps / takes | 1.7 / 0 / 2.2 | | 1.5 / 0.8 / 4.5 | |

- **Capable:** held ground no longer costs the bearer a life (1.0 against
  1.0; it was 1.9 against 0.6 in round 1). People deaths are 0.5 higher
  (34 seeds worse, 24 better).
- **Play loop:** still a tax. Bearer deaths are 0.8 higher (30 worse, 19
  better), and runs end 3.8 days sooner. It passes 26 held plans a run,
  yet meets about 7 more monsters a run (plMonsterMet 68.6 against 61.8).
  Those meetings are with held ground it did not know about on its
  routes, and it slips 1.6 times a run (0.5 heard). So this tax comes
  from more monsters in the world, not from how the bot reads the ground
  it knows. Whether five or six held places by day 60 is too many is a
  design call ([needs-eyes]).

### Screening diagnostics: 16 seeds, 60 days, play loop

These come before the second merge. 16 seeds is noisy for "days".

| arm | days | bearer deaths | people deaths |
|---|---|---|---|
| off | 52.9 | 2.8 | 5.9 |
| bot leaves held ground alone (PLAYLOOP_HELD=0) | 53.2 | 3.1 | 7.8 |
| no takes | 46.6 | 2.9 | 8.1 |
| no scouts | 48.1 | 2.8 | 6.6 |
| on, final bots (c) | 45.9 | 4.1 | 7.5 |

Capable on 16 screening seeds, final bots: bearer deaths 0.6 against 0.9,
people deaths 2.6 against 2.4. With the road off (noroad-b), people deaths
are 3.3.

### Browser (retained, both runs)

- `r2/browser-fight-1` ran before the second merge; `r2/browser-fight-2`
  ran after it. Both used FIGHT=1 and were kept.
- At 390x736 and 390x844, the held place screen fits one phone screen
  (scrollH equals innerH, nothing off screen). Creep in and "Fight it ...
  You strike first · alone" sit beside the standoff's own moves.
- Tapping Fight opens the fight as w5's stated choices in the place scene,
  at 1 pace. In run 2 this includes a 2x2 holder, the bulldozer, which
  before this fix opened 2 squares away.
- 0 page errors.

### Proof this round (after the third base merge, ba0fa48b4)

- test-held-places: 69/69 on seeds 7, 42 and 99.
  - Seed 1234 passes everything except one scene precondition, "a held
    place and another haven for the haven test". After the w11 re-roll
    that world has no generated other haven, so the scene cannot be set
    up. This is not a held-place failure.
- The re-rolled worlds exposed a 2x2 holder at the board's edge with no
  open spot beside you, so its fight routed at once. closeIn now falls
  back to the nearest open spot. When a slip cannot bring the holder
  beside you, you are caught beside it instead.
- held mutants: 13/13 killed (3 new for cohorts and the fight read).
  held-unknown-food-priced is now killed by a fixed check: a plant you
  cannot read is said as handfuls, never kcal.
- test-fight-choices 13/13, test-playloop-policy 15/15, conversion
  ledger 11/11, evidence-size 2/2.
- check-wired: 0 unwired. validate-ontology: clean. Offline assets
  check: 225 URLs.
- test-playloop-own-actions fails on the base (garden-revamp-goals at
  ba0fa48b4) too, on "all three characters are actual offered cards".
  It is not from this branch.
- Balance and phone proofs were not refreshed: the lead refreshes them
  after all merges. The quick check's measurement-proof-update,
  measurement-workflow and phone-frame-proof failures are those stale
  proofs.

## Round 3 (r3/): the merged tip (base 53ba1db25, w10 in)

Raw panels and runs are on scratch (D:/owtmp/w7/r3, goals-r3,
goals-base3). Gzipped copies are here.

### Deaths again: 64 holdouts (290001-290064), 60 days, held on vs off

File: `r3/compare-h64-60d-on-off.txt`.

| | capable on | capable off | playloop on | playloop off |
|---|---|---|---|---|
| people deaths | 2.9 | 3.5 | 8.1 | 6.5 |
| bearer deaths | 1.0 | 1.1 | 3.0 | 2.3 |
| days | 59.2 | 59.3 | 53.1 | 54.2 |
| villages lost | 0.1 | 0.1 | 0.6 | 0.5 |
| pantry kcal at end | 13370 | 6670 | 9472 | 13980 |
| roster at end | 11.0 | 10.3 | 6.4 | 8.0 |

- **Capable reads held ground well.** It has fewer people deaths and
  twice the pantry. It takes 2.1 prizes per run, fights 2.4 held fights
  and turns back 1.2 times.
- **The play loop still pays a death tax.** It has 1.6 more people
  deaths and 0.7 more bearer deaths per run.
  - The tax is spread out, not in held fights. Villagers killed by
    monsters rise 3.38 vs 2.80. Bearer deaths to strangers rise 0.94 vs
    0.75 and to the wild 1.13 vs 1.02. Starvation and sickness rise
    slightly. Deaths to holders by name are about 0.02 each.
  - It meets more monsters (74.7 vs 62.8) and is caught more often (4.9
    vs 3.3).
  - It fights 2.7 held fights and takes 5.7 prizes (13977 kcal). It
    still ends with less food.
  - The extra monsters on its routes, not the held fights it chooses,
    look like the cost. This is a design call on the number of held
    places, as in round 2, not tuned here.

### goals-eval on the 16 goal seeds (merged tip)

File: `r3/goals-branch-report.md`.

| goal | policy | branch | base 53ba1db25 | slip from |
|---|---|---|---|---|
| abilities-make-or-break | capable | slips | slips | base |
| abilities-make-or-break | playloop | met | slips | none on the branch |
| food-solution-power | playloop | slips, rho 0.156 | met, rho 0.591 | this branch |

- The base column comes from `r3/goals-base-2goals-report.md`: both
  goals on the same seeds.
- **The capable abilities slip is the base's own.** It is w9's famine
  on the goal seeds.
- **The play loop's food-solution-power slip comes from this branch.**
  - Mean intake per resident-day is 120 vs 147. Power per resident is
    3.6 vs 4.0.
  - Per-seed outcomes swing both ways, so the rank correlation on 16
    seeds is fragile.
  - It is the same play-loop food cost as the holdouts above.
- Not tuned on goal seeds. The 64-seed confirmation waits for w11's
  screen-16/confirm-64 tool, or the coordinator.

## Round 4 (r4/): what the play loop could not see or do

The coordinator's questions: can a phone player know held ground before
walking in, and does the play loop use what it knows? Where do its extra
monster meetings come from? Do holders add monsters, against Steve's
"then replaced by the usual probability of spawn on that place"?

`diag.js` is the instrumented driver. Raw panels are on scratch
(D:/owtmp/w7/r4, r4h, fsp-base, fsp-tip).

### Do holders add monsters? No.

- A holder is a world monster only while someone stands on its place, and
  is never counted against the roaming cap. The place's own spawn roll
  never fires on held ground; once the place is cleared, the ordinary spawn
  applies there.
- Measured, wanderers alive at each day's end, 16 holdouts:

  | bot | held on | held off |
  |---|---|---|
  | capable | 10.16 | 10.31 |
  | playloop | 9.73 | 9.34 |

  Villagers meet fewer wanderers with held ground on: 49.6 vs 54.2 for the
  play loop, 28.7 vs 32.8 for capable.
- The play loop's extra meetings are its own walks and fights, not a
  bigger world.

### What the screen shows: held ground, yes; two gaps, now fixed

- The dawn map rings known held ground. The route says "Held on the way".
  The place title says "Held". The held choices come first, each priced:
  creep, fight with its read, take, scout. Wanderers you have met show as
  the route's "Risk".
- **Gap 1: held ways took all the slots.** Every known held place was put
  at the front of its kind's ways, cut to three. With three known, the
  explore day offered only held ground, so a player not ready for a fight
  had no ordinary way left. Now each kind gains one held way (the
  nearest), and the ordinary ways stay behind it.
- **Gap 2: unmarked ways into known holders.** A way the day already
  offered that ended on known held ground went unmarked: the route note
  skips the far end, and only the added held way said it was held. So the
  dawn could send you into a holder you knew of with nothing said. Now
  such a way is marked held.
- Both rules are in heldPlaces.js; mutants held-dawn-all-held-ways and
  held-dawn-unmarked-end are killed.

### What the bot did: the harness's wait, and a loop

Fights started, per run, 16 holdouts, merged tree before the fixes
(`diag-2-fight-origins.txt`):

| | per run |
|---|---|
| holder fights | 7.1 |
| ...chosen through the held fight choice | 2.75 |
| ...from walking out | 1.1 |
| ...from passing on the way | 0.75 |
| ...from no press at all | 2.3 |

- Stack traces and `diag-3-harness-waits.txt` placed those 2.3. The
  harness waits for the part as soon as a fight is over, before the bot
  gets another turn. Every wait on held ground (1.5 per run on 8 seeds)
  became a second fight with the holder.
- On a phone the place screen comes back after a fight, and nothing passes
  time until the player presses something. The bot now takes that turn
  itself: the rest of the day, or the walk home.
  - Only when its own press ended the fight, and once per part of the day.
  - The once-per-part limit came from holdout 290051. A flight takes no
    time, and the bot walked back into the same holder 153,392 times in
    one morning. Retained: `sweep-h64-60d-both-on-loopbug.json.gz` and
    `compare-h64-60d-both-loopbug.txt`.
- Mutant playloop-no-turn-after-fight is killed.
- Unchosen holder fights fell from 2.3 to 0.06 per run
  (`diag-4-after-fight-turn.txt`).
- The bot's held reads are capable's: `heldReadsWinning` for the fight;
  creep when the price is known and at most 0.4. It passes held ways
  unless fit with a party: 21 per run passed.

### Re-measured: 64 holdouts (290001-290064), 60 days, merged tip 8099d97ed

The play loop, after the fixes. File: `compare-h64-60d-playloop-on-off.txt`.

| playloop | held on | held off |
|---|---|---|
| people deaths | 6.7 | 7.1 |
| bearer deaths | 2.6 | 2.3 |
| roster | 7.6 | 7.7 |
| days | 54.4 | 54.8 |
| villages lost | 0.5 | 0.4 |
| pantry kcal at end | 14328 | 24383 |
| monsters met | 75.2 | 63.9 |
| caught leaving | 4.7 | 3.0 |
| held prizes taken / kcal | 4.3 / 10354 | 0 |
| held fights chosen | 3.0 | 0 |

Round 3 for comparison: people deaths 8.1 vs 6.5, roster 6.4 vs 8.0.

- **The people-death tax and the roster gap are gone.**
- **Still open:**
  - bearer deaths +0.3;
  - more meetings and more often caught leaving;
  - a smaller pantry at day 60.
- Capable, same seeds, from the run before the bot fix (its code did not
  change since): people deaths 3.5 vs 2.7, bearer deaths 1.3 vs 1.0,
  pantry 11200 vs 10437, roster 10.5 vs 11.0. The file is
  `compare-h64-60d-both-loopbug.txt`; its play-loop rows carry the loop
  bug, but its capable rows don't.

### food-solution-power, playloop, 64 non-goal seeds (35001-35064), base vs tip

- Base is garden-revamp-goals 471d16a91; tip is 8099d97ed.
- Same seeds, the goal's own measure, a 2000-resample bootstrap on seeds
  (`rho-boot.js`, `fsp-35001-35064-bootstrap.txt`):

  | | rho | 95% interval | P(rho >= 0.3) | intake per resident-day |
  |---|---|---|---|---|
  | base | 0.422 | 0.233 to 0.616 | 0.91 | 217 |
  | tip | 0.406 | 0.212 to 0.593 | 0.87 | 244 |
  | tip minus base | -0.015 | -0.290 to 0.239 | | |

- **No slip:** the round-3 goal-seed drop (0.591 to 0.156 on 16 seeds) is
  not reproduced.
- Not tuned on goal seeds.

### test-held-places on seed 1234

That world generated no other haven, so the haven scene cannot be staged.
It is now reported as skipped, never passed. The default seed 7 must stage
it, or the test fails. No held-place check was loosened.

### Browser on the merged tip (288dedc6c): `r4/browser-fight-merged/`

`FIGHT=1 browser.js`, trusted touch, 0 page errors.

- **390x844:** the held place screen offers "Creep in for the deep pool"
  and "Fight it for the deep pool · It knows you are here · alone" beside
  Head home. Tapping Fight opens the fight. The receipt's `afterFight`
  step is a screen read, not the bot hook.
- **A defect found here, not fixed:**
  - With a "Smoke on the horizon" sighting card on the same arrival, the
    two held choices wrap to two lines. The page is then 850 high in an
    844 viewport, 6px past the screen. Every control is still in view,
    with "More here" last.
  - The news card already cuts the main rows to two. The held labels'
    length is what tips it over.
  - Left for a copy or layout call: the test pins "Creep in for" and
    "Fight it for".
- **390x736:** this run met a wanderer on the way and fought it, so it
  never reached the held place. The receipt is retained as run, and the
  fight screen fits (736 of 736).

## Round 5

### One phone screen with a sighting card: `r5/`, `browser-fit.js`

The round-4 overflow (850 of 844) was two-line held choices under a
"Smoke on the horizon" card on the same arrival.

**The pilot.** `browser-fit.js` builds that scene on purpose. It is a
labelled prepared scene:
- Math.random is seeded.
- The bot picks a held place whose way from Haven passes no other
  village's smoke, with an unseen village exactly 2 tiles from it, so
  arriving sights it through the game's own checkVillageProximity.
- The place is scouted.

Everything after that is trusted touch: Continue, the dawn kind holding
the held way, Set out, the walk, then the held place screen. On that
screen the pilot measures page height, each held choice's height and its
line count. Then it taps Creep in (one run) or Fight (the other), at
390x736 and 390x844.

**Before, retained as failing (`r5/fit-before-failing/`, seed 11).**
- Seen arrival (the dustboar on the sealed cellar):
  - "Creep in for the sealed cellar / It is watching you. Get out of its
    sight first" and "Fight it for the sealed cellar / It knows you are
    here · alone".
  - Each is 2+2 lines, 58px.
  - 390x844: page **850 of 844**. 390x736: 736 of 736, because the art
    is shorter there.
- Unseen arrival (the heron on the deep pool) was one line each.

**The fix: copy, plus one scoped cap.**

| choice | was | now |
|---|---|---|
| creep, unseen | Creep in for {prize} · {alert price} | Creep in for it · {alert price} |
| creep, seen | ... · It is watching you. Get out of its sight first | ... · It sees you · hide first |
| fight, unseen | Fight it for {prize} · You strike first · {side}[ · you know how it fights] | Strike first · {side}[ · you know it] |
| fight, seen | Fight it for {prize} · It knows you are here · {side}[...] | Fight for it · {side}[ · you know it] |
| take | {takeLabel} · Nothing holds it now · a while | {takeLabel} · Clear · a while |

- The price stays on the button:
  - the alert chance, unchanged words;
  - first strike or not, now the fight's label (the standoff's own word
    for it);
  - who is with you;
  - whether you know it.
- The place's title still says Held, and the threat bar says how it sees
  you.
- A fight price with all three facts ("2 with you · you know it", 172px)
  cannot fit the generic 45% cap on a choice's price (143px). Held rows
  carry class `held`, and `.pl-choice.held small` gets 55%.
- Measured in the real CSS at 390 (`r5` measure runs on scratch): every
  variant is one line, 52px. That includes "Likely heard · 10 in 10" and
  "12 with you · you know it".

**After (`r5/fit-after-seed11`, `-seed5`, `-seed23`). 12 runs, 0 page
errors.**
- Every run has the smoke card on and both held choices at 52px, 1+1
  lines, in view.
- The page is 736 of 736 and 844 of 844 in all 12 runs, both seen and
  unseen.
- **Seed 11 (seen):**
  - Creep in is dim ("It sees you · hide first"). Its tap is refused and
    the screen is unchanged.
  - Fight opens the fight.
- **Seed 5:**
  - The 844 creep run arrived unseen ("Creep in for it · It may hear
    you", "Strike first · alone"). The creep was heard, and the fight
    opened.
  - The others arrived seen.
- **Seed 23:** unseen in all four runs. The creep was heard each time and
  the fight opened.

**Tests.**
- test-held-places pins the new wording exactly, in the same commit:
  - 'Creep in for it';
  - 'Strike first' unseen;
  - the side starts the fight's price, and "you know it" appears exactly
    when the odds say so.
- A new staged check uses the same holder, curious and in plain sight
  (canSee stubbed for one read). It must say "It sees you · hide first",
  dim the creep, and offer "Fight for it".
- No content check was loosened.
- 3 new mutants, all killed:
  - held-choice-label-long;
  - held-fight-no-first-strike-label;
  - held-seen-creep-unpriced.

**Not fixed, not this lane.** At 390x736 a two-line threat bar ("Something
heavy rooting in the grass, dust rising for no reason") overlaps the
"Explore · First light" pills. It is visible in the before and after shots
at 736. It is the standoff threat bar's placement in the short art.

### The threat bar over the pills at 390x736 (cross-lane fix): `r5/threat-*`

**Defect.** At 390x736 a place with a news card gives the scene 150px. A
two-line threat name ("Something heavy rooting in the grass, dust rising
for no reason") made the standoff's threat bar 68px tall at bottom 16. It
ran from 66 to 134 and covered both time and food pills (pill bottom 84).
`browser-fit.js` now measures the threat bar's box against each pill.

**Before, retained (`r5/threat-before-failing`, seed 11).** At 736 the bar
overlaps 2 pills in both runs. At 844 there is no overlap (the scene is
245px there).

**Fix (CSS only, `src/css/playloop.css`).** Under max-height 760, a place's
threat bar:
- takes the scene's full width;
- sits 6px from the bottom with 4px padding;
- uses 13/16 type for the name, clamped to two lines, and 12/15 for the
  line under it.

The standoff's pill is not this lane's (C10 only met it here). Nothing in
the threat bar's text or logic changed. At 844 and up nothing changes.

**After (`r5/threat-after`, seed 11, trusted touch, 0 page errors).**
- 736: the bar runs from 89 to 144, below the pills (pill bottom 84), and
  the name fits whole on two lines. There are 0 overlaps in both runs, and
  the page is 736/736.
- 844: unchanged (161 to 229, 0 overlaps, 844/844).

### Task 2: the pantry gap and villages lost with held places on

**Question.** With held places on, the play loop's pantry is lower at the
end of a 60-bot-day run and more villages are lost. Is that time and food
a phone player would not spend (bot or scene waste), or the honest price
of held ground?

**Short answer (provisional).** Mostly the honest price of held ground,
and a horizon effect. Two bot habits were waste and are fixed. With them
fixed, held-on runs still live about 0.10 more game nights per bot day,
which is why they are still alive into the late-game raids and decline
where villages are lost. At equal game nights the loss rates look
similar. The sample is small at the late nights, so this stays
provisional.

#### Main evidence: villages lost by game night (64 holdouts 290001-290064, 60 bot days)

"Lost by night D" counts lost villages out of runs observed to night D or
lost before it (`r5/villages-lost-by-game-night.txt`, `r5/km.js`).

| arm | by 60 | by 70 | by 75 | by 80 | by 85 |
|---|---|---|---|---|---|
| held on (getAway bot) | 0/64 | 1/61 | 2/61 | 3/54 | 6/41 |
| held off (getAway bot) | 0/63 | 2/59 | 2/54 | 4/39 | 4/15 |
| held on (first panel, before getAway) | 1/63 | 2/61 | 4/60 | 5/56 | 6/41 |
| held off (first panel) | 0/63 | 2/62 | 2/56 | 3/40 | 3/17 |

- Losses cluster late, at nights 66-92, from raids and the late decline.
- Held-on runs reach a median of 86 game nights against 80 off (min 63
  vs 37). Over the whole run, on loses 10 and off 5. By night 80 it is 3
  of 54 against 4 of 39.
- Pantry at equal game days (seeds alive in both arms) is not
  significantly different: day 30 -4.3k (t -1.1), day 45 -9.0k (t -1.4),
  day 60 -5.7k (`r5/food-ledger-h64-fixed-on-off.txt`).
- Production per resident-day is the same in both arms. The village
  economy is the villagers' surplus (about 1.0-1.2M kcal a run); the
  bearer brings about 80k.

#### Where the extra game time goes (24 seeds 290001-290024, 60 bot days)

`diag.js` counts the ticks of each traced call, net of nested calls, per
run in day-parts (128 ticks). Files: `r5/time-sum-24-before.txt`,
`r5/time-sum-24-after.txt`, and the gzipped panels `r5/why-*.json.gz`
(before) and `r5/why2-*.json.gz` (after).

| per run, day-parts | before: on | off | on-off | after: on | off | on-off |
|---|---|---|---|---|---|---|
| game nights per bot day | 1.45 | 1.35 | +0.10 | 1.45 | 1.35 | +0.10 |
| home counter (clean, cook, smoke) | 16.60 | 10.13 | +6.47 | 16.40 | 10.11 | +6.29 |
| working places | 19.11 | 15.96 | +3.15 | 17.11 | 15.48 | +1.63 |
| walking | 17.90 | 17.50 | +0.41 | 19.54 | 17.30 | +2.25 |
| garden | 9.32 | 8.25 | +1.07 | 10.11 | 8.05 | +2.07 |
| held: take | 2.40 | 0 | +2.40 | 2.56 | 0 | +2.56 |
| held: scout | 1.85 | 0 | +1.85 | 1.70 | 0 | +1.70 |
| fights | 1.14 | 1.18 | -0.03 | 1.49 | 1.34 | +0.15 |
| harness waits | 139.30 | 142.59 | -3.29 | 139.52 | 145.21 | -5.69 |

Why the bot's turn had ended when a harness wait found it out (per run):

| | before: on | off | after: on | off |
|---|---|---|---|---|
| mid-journey after a fight on the walk | 4.54 | 1.71 | 3.33 | 1.25 |
| mid-journey, guard | 1.50 | 1.38 | 1.75 | 0.75 |
| mid-journey, watched | 0.38 | 0.13 | 0.38 | 0.13 |
| mid-journey after a held fight | 0.21 | 0 | 0 | 0 |
| on held ground (any reason) | 0.96 | 0 | 0.17 | 0 |
| holder fights started outside a press | 0.79 | 0 | 0.25 | 0 |

**Verdict.**
- **Bot waste, fixed** (`scripts/policies/playloop.js`, f0f7a1323):
  - Scouting on a 35% coin flip with no reason. Now the bot scouts only
    when the dawn gave one: the next stop is the day's own unknown end,
    or the dawn showed held ground on the way. Scout time hardly moved
    (1.85 to 1.70 parts), so most scouts already fell on such days.
  - One turn after a fight per part. A second fight on the same walk
    left the bearer beside the foe while the harness waited out the
    part. The bot now takes up to three turns a part after fights (still
    capped, because a flight takes no time; seed 290051 looped 153k times
    with no cap). Harness waits on held ground went from 0.96 to 0.17 a
    run, and holder fights nobody pressed from 0.79 to 0.25.
- **Honest held-ground time, left alone.** The gap in game nights per bot
  day did not move (+0.10 before and after). It goes to:
  - the home counter processing more catch (+6.3 parts);
  - takes (+2.6);
  - walking past and around held ground (+2.3);
  - the garden (+2.1);
  - reasoned scouts (+1.7);
  - working places (+1.6).
  Held-on runs spend about 5.7 parts less in harness waits.
- **Kcal.** More catch comes in (bearer pack in +7.3k a run, takes +4.8k
  on 64 seeds), and more villager-days eat it. Raids take +12.5k a run on
  the longer runs. At equal game days the pantry difference is not
  significant. The end-of-run gap is mostly runs living into the late
  nights where raids and the decline empty pantries.
- **On the same 24 seeds after the fix:** villages lost on 4 vs off 1
  (before: 3 vs 0). Pantry at equal days: day 30 -0.5k, day 45 -9.9k.
  The 24-seed panel is too small to read losses; the 64-holdout
  by-night table above is the main evidence.
- **Provisional:** the horizon reading. Few runs reach nights 85+, so
  "similar at equal game time" rests on small late samples.

**Proof.**
- `scripts/test-playloop-policy.js` 27/27. New staged checks:
  - an unknown step with no reason is walked;
  - the day's own end is scouted;
  - held ground on the dawn route is scouted;
  - up to three turns after fights a part, then the cap.
- Killed mutants (area instruments): `instruments-playloop-scout-coinflip`
  and `instruments-playloop-afterfight-once`.
- Quick on f0f7a1323: 474 passed, 3 failed. All three are the expected
  stale proofs: test-measurement-proof-update, test-measurement-workflow
  and test-phone-frame-proof.
- goals-eval for playloop on f0f7a1323 (`r5/goals-eval-playloop-f0f7a1323.txt`):
  - The screen missed food-solution-power and skills-make-or-break; both
    were met in the baseline.
  - Neither is confirmed on the 64 confirmation seeds:
    - food-solution-power also misses in the confirmation baseline
      (spearman 0.122, met in 6.4% of resamples);
    - skills-make-or-break is met on the confirmation seeds.
  - No goal slipped.
