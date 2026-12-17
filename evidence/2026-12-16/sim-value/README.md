# What the sims can tell us (2026-12-16)

Steve asked whether there is value in the sims that we are not getting. This folder holds the runs behind five standing evals. Each is a suite in `scripts/evaluation-suites.json`, and `node scripts/evaluate.js list` shows them: `content-coverage`, `pick-vs-outcome`, `seed-vs-choice`, `run-enders` and `naive-first-run`. They are documented in `docs/EVALUATION.md` under "What the sims can tell us".

All five come from one tool, `scripts/sim-value.js`. It plays whole runs, one process per run, through `scripts/sim-value-probe.js`. The reads live in `scripts/lib/sim-value-lib.js`. The first-run player is `scripts/policies/naive.js`.

**This README replaces the first version.** That version had two measuring errors, both now fixed and covered by mutants:

- **"Combat stops paying from wave 3: lost or fled 72-77%" was wrong.** It counted *routed* fights as losses. In a routed fight the monsters were driven off: no meat and no trophy, but nobody lost. Only `lost` is a loss now. The corrected numbers are below.
- **Some content was not dead, the probe was blind to it:**
  - god-final abilities, held through a god (`phoenix_clause`);
  - food and items carried under display names or instance ids (pemmican, `audience_token_ab12cd_3`);
  - rows that carry only `plantId` or `material` (fiber).

  Pack rows are now read by canonical id (`canonicalItem`): `itemId`, then `plantId`, then `material`, then a catalogued name. Food is a group of its own.

## What was run

Both panels ran on the merged base `e972d70af` (garden-revamp-goals), 150 days per run. The seed picks the start (origin), the same way the campaign tools do.

- **panel**: seeds 27001-27016 (16) × 10 policies = 160 runs. The policies are:
  - the reference family: reference, reference-chaos, reference-dark, reference-league;
  - the livelihood bots: capable, maker, merchant, caregiver;
  - the play-loop bot (playloop) and the first-run player (naive).
- **holdout400**: seeds 29001-29400 (400) × capable, maker, merchant, caregiver, playloop and naive = 2,400 runs. These are independent of the panel seeds and of the goal seeds 5001-5016.

None of the 2,560 runs failed. Raw per-run JSON stays on D: (`D:/owtmp/w5/simvalue/{panel2,big400}/raw`).

This folder holds, per panel:

- `*-summary.json.gz`: every read;
- `*-report.txt`: the plain report;
- `*-config.json`: seeds, policies and days.

To reproduce a report from a raw directory, run `node scripts/sim-value.js --analyze <dir>`.

## Dead content: gaps to close, not cuts

The content lists come from the data files and the modules' `@ontology` headers. Across all 2,560 runs, 43 entries are reached by no policy. Each is classified in `docs/conversion/ledger.json` under `reachGaps`, with:

- why it is never reached;
- a `node scripts/check-wired.js` result;
- a work item.

`scripts/test-conversion-ledger.js` enforces that every row has these.

| Kind | Rows | What it means | The rows |
| --- | --- | --- | --- |
| bot | 21 | Reachable by the rules, but no bot plays it. | 7 synergies (tidecaller, trailblazers_promise, stones_remember, read_the_patch, war_chest, blood_iron, static_edge); 8 codas (keeper, berserker, survivalist/undying, dealer, god:undying_ward, track:combat, track:craft, track:strange); pemmican; ability_evolved; the favor-company outing (3 signals); place_known |
| gate | 8 | A condition the runs cannot or hardly meet. | network_heart, network_fallen, network_lost, god_aspirant_wake (off by data), npc_pit, pit_teach, track_level_empty, villager_gear_trade |
| unwired | 9 | Nothing in the shipped game makes it happen. These are on work item **C17, "Wire the content nothing makes happen"**. | the six class foods (dried_apples, hardtack, canned_beans, peanut_butter, trail_mix_bag, venison_jerky), which no source creates; armor_gift (`giftArmor` has no caller); rearm_take and weapon_teach, which run only behind the sim env flags REARM_CELLS and BOWKNOW |
| sim-blind | 5 | Reached only where sims cannot look. | the `question` beat; perceive, presentation and voice-system (app.js or fetch); timeSettlement (installs before the probe) |

Notes on the classification:

- **Many entries the first panel called dead are reached on this base.** These include:
  - the Network (an omen once, mustered once);
  - phoenix_clause;
  - the gods the_between and market_god, with their codas;
  - undying_fury, trade_of_blows, refuses_death, delver, fear_itself, one_person_army, fevers_end, living_armor;
  - toxin_library;
  - favor_water_collect and shortfall_voice.
- **The synergy routes were scripted first.** `war_chest` and `blood_iron`, for example, unlock in three scripted days. A bot gap means the bot holds the legs but never uses them together. The ledger rows count the days a bearer held every leg at once.
- **perfect_chrysalis looked unreachable for a bearer.** Its rule is "sustained 3 days", but Molt works once a week. Villagers did reach it in 2 runs, so it is off the list. The bearer's route is still open to question.
- **Gates whose blocking condition is not yet traced** are marked as such in their `why`:
  - npc_pit and pit_teach: villagers came back from the trap line in only 1 of 2,560 runs;
  - track_level_empty;
  - villager_gear_trade.

**`check-wired` results for the files the rows name:**

| File | Functions | Unwired |
| --- | --- | --- |
| network-campaign.js | 18 | 0 |
| overtime.js | 13 | 0 |
| perceive.js | 2 | 0 |
| presentation.js | 6 | 0 |
| timeSettlement.js | 1 | 0 |
| voice-system.js | 5 | 0 |
| godpath.js | 141 | 0 |
| godverbs.js | 119 | 0 |
| endingKey.js | 26 | 0 |
| villager-objectives.js | 41 | 0 |
| villager-build.js | 37 | 0 |
| whereAreWe.js | 16 | 0 |
| favor-company.js | 20 | 0 |
| favor-water.js | 9 | 0 |
| convo-beats.js | 3 | 0 |
| engine/triggers.js | 41 | 0 |
| betrayal.js | 160 | 1 (recentTrauma) |
| corpses.js | 37 | 1 (knowsDeath) |
| tracks.js | 36 | 1 (villagerGainXP) |
| win-plan.js | 141 | 3 |
| conversation.js | 160 | 7 |
| game.js | 1162 | 32, including giftArmor |

**Food** (110 of 389 catalogued foods held on the holdout) is not listed row by row in the ledger. Of the 278 foods no run held:

- 143 are regional plants;
- 70 are animal meats and 12 animal fats nobody butchered;
- 46 are monster meats;
- 7 are the class-food items above.

**Bot gaps.** The report lists every item some policies reach and others do not. Two shapes repeat:

- naive and playloop never reach the second half of the game and never hold a conversation;
- only the reference family reaches the Table doors.

## Broken-strong and traps, against chance

The pick-vs-outcome read compares two things, always within one policy and at a permutation p < 0.01:

- runs that picked an offered ability against runs that passed it;
- runs that gained a synergy, path, subclass, god or build at the median first day against runs that had not.

The chance count is printed beside the flags.

**Panel (16 seeds): 0 flags out of 202 tested items.** About 6.1 would be flagged by chance alone.

**Holdout (400 seeds): 15 flags out of 328 tested items.** About 9.8 would be flagged by chance alone.

| Flag | Item | Won | Haven kept | Days | n with / without |
| --- | --- | --- | --- | --- | --- |
| broken-strong | pyrokinesis (picked) | 0 | +6 pts | +8.3 | 356 / 426 |
| broken-strong | harvest_table (picked) | +1 | +4 | +5.9 | 333 / 291 |
| broken-strong | beast_calm (picked) | +3 | -2 | +0.9 | 282 / 388 |
| broken-strong | live_broadcast (held) | +1 | +5 | +6.8 | 134 / 2260 |
| broken-strong | subclass showrunner | +2 | +4 | +6.5 | 133 / 1867 |
| trap | adrenaline_control (picked; also held) | -2 | -8 (-6) | -7.4 (-5.8) | 279 / 338 |
| trap | battlefield_grace (picked) | 0 | -5 | -7.9 | 264 / 414 |
| trap | bribe (picked) | 0 | -8 | -4.2 | 125 / 548 |
| trap | back_from_the_brink (held) | -1 | -2 | -7.0 | 87 / 2208 |
| trap | lifeline (held) | -1 | -5 | -7.5 | 125 / 2207 |
| trap | intimidating_presence (held) | -2 | -5 | -2.5 | 332 / 2056 |
| trap | peacemaker (held) | -1 | -2 | -2.2 | 1006 / 1351 |
| trap | synergy word_of_mouth | -2 | -2 | -1.6 | 687 / 1431 |
| trap | build caregiver/healer | -2 | -5 | -7.7 | 83 / 2315 |

**How to read this.** 15 flags against 9.8 expected by chance means about 5 are likely real, and the read cannot say which ones. Every effect is small: a few points of Haven kept and up to 8 days.

Two of the flags contradict earlier runs:

- `intimidating_presence` was broken-strong on the old 64-seed holdout and is a trap here;
- `lucky_rock`, a trap on the old panel, is not flagged here.

**Verdict: nothing is clearly broken-strong or a trap at this sample size.** The next step for any of these is a forced-pick arm (the way `paths-win.js` forces a path), not tuning. Also, these policies rarely win (34 wins in 2,400 runs), so "won" can barely move.

## Late-game fights by build and party (numbers only, no tuning)

**The corrected wave table.** It covers the bearer's own fights on the holdout. "Drove off" means the monsters were routed: not a loss, but no meat and no trophy.

| Wave | Fights | Won | Drove off | Fled | Lost [95%] | Bearer killed | Loot tier per fight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 10,916 | 61% | 26% | 8% | 6% [5-6] | 5% | 0.40 |
| 2 | 8,715 | 63% | 24% | 8% | 4% [4-4] | 4% | 0.43 |
| 3 | 13,958 | 29% | 43% | 15% | 12% [11-12] | 11% | 0.20 |
| 4 | 15,528 | 18% | 57% | 14% | 8% [8-9] | 8% | 0.11 |
| 5 | 1,741 | 22% | 55% | 12% | 9% [7-10] | 8% | 0.13 |

The panel shows the same shape: lost is 4% / 3% / 6% / 5% / 4% at waves 1-5, while won falls from 70-74% to 14-30%.

**From wave 3 on, fights are lost 8-12% of the time, not 72-77%.** What changes is the reward: monsters are driven off instead of killed, so the share of fights won and the loot per fight both halve.

**Wave 3+ by what the bearer brought** (holdout, 31,245 fights):

| Cut | Fights | Won | Drove off | Fled | Lost [95%] | Bearer killed | Loot tier per fight |
| --- | --- | --- | --- | --- | --- | --- | --- |
| named build, alone | 16,895 | 22% | 51% | 17% | 7% [7-8] | 7% | 0.14 |
| named build, with allies | 8,207 | 28% | 58% | 7% | 7% [7-8] | 7% | 0.17 |
| no build, alone | 4,915 | 16% | 40% | 23% | 20% [19-21] | 19% | 0.12 |
| no build, with allies | 1,228 | 30% | 41% | 6% | 23% [20-25] | 20% | 0.23 |
| 0-2 abilities | 2,385 | 14% | 39% | 19% | 27% [25-29] | 26% | 0.11 |
| 3-5 abilities | 6,539 | 22% | 41% | 20% | 17% [16-18] | 16% | 0.14 |
| 6+ abilities | 22,321 | 24% | 55% | 13% | 6% [6-6] | 5% | 0.16 |
| run won (34 runs) | 552 | 44% | 41% | 13% | 1% [1-3] | 1% | 0.25 |
| Haven kept, not won | 3,519 | 24% | 59% | 11% | 4% [4-5] | 4% | 0.15 |
| Haven lost | 27,174 | 22% | 50% | 15% | 11% [10-11] | 10% | 0.15 |
| naive | 4,422 | 10% | 42% | 18% | 29% [28-31] | 27% | 0.09 |

On the panel, the reference family wins 45 of 64 runs. Its wave 3+ fights are lost only 2-3% of the time, but it wins just 16-19% of them, drives off about half, flees about 20%, and gets 0.07-0.13 loot tier per fight.

**What the cuts say:**

- **Do winning builds also lose? Mostly no.** With a named build, a wave 3+ fight is lost 7% of the time; without one, 20%. With 6+ abilities it is lost 6%; with 0-2, 27%. The runs that won lost 1% of their late fights.
- **Losing is concentrated in bots without a build:** naive, and bearers early in their own life or after a succession.
- **A party helps only a built bearer.**
  - With a build, allies raise the won share (22% to 28%) and cut fleeing (17% to 7%). The loss rate stays at 7%.
  - Without a build, allies do not lower the loss rate (20% alone, 23% with allies), and HP lost rises.
- **The fall in reward is the same for everyone.** Even the winners and the reference family win under half their late fights and see loot fall from about 0.4 to 0.1-0.25 per fight, because monsters flee.
- **So late combat is risky only without a build, and has little reward for everyone.** That matches "risky unless build and party" on the risk side. On the reward side, the question for design is what a wave 3+ fight should pay when the pack is driven off.

**Limits of this read:**

- Reward counts kills and loot drops only. Wave progress, standing and trophies are not counted.
- "Fled" includes the bots' own choice to run.
- Build and party are not assigned at random. A bearer without a build is often a new successor, so these cuts describe the runs and do not prove a cause.

Villagers' own field fights win 7-11% at waves 4-5, and a villager goes down in 8-13% of them.

## How much the seed matters

**Panel.** The policy explains most outcomes: 78% of days survived and 55% of wins. That is mostly the reference family (150-day median, 45 of 64 won) against everyone else (median 72-78 days).

**Holdout (six non-reference policies):**

| Outcome | Seed | Policy | Seed × policy and noise |
| --- | --- | --- | --- |
| Days survived | 28% | 19% | 53% |
| Haven kept | 25% | 3% | 73% |
| Won | 18% | 1% | 81% |

Within the livelihood family, the seed explains 49% of days survived, while the choice of livelihood explains 0%.

**Median life on the holdout:**

| Policy | Median days | Won | Haven kept |
| --- | --- | --- | --- |
| capable | 83 | 15 | 47 |
| caregiver | 82 | 10 | 49 |
| maker | 82 | 3 | 43 |
| merchant | 82 | 6 | 41 |
| playloop | 81 | 0 | 16 |
| naive | 58 | 0 | 2 |

**The landing site.** On the panel, 15 landings over 16 seeds explain 94% of the seed means' variance in days survived. On the holdout, 28 landings over 400 seeds explain only 10%. With 16 seeds, the landing looked like the seed's main lever; at 400 seeds it is a small part.

## What ends runs (holdout)

**Ends across the 2,400 runs:**

- 2,014 Havens scattered;
- 188 runs with no bearer left;
- 97 Table endings that lost the door;
- 57 still alive at day 150;
- 34 wins;
- 10 lone deaths.

**By phase:**

- **Early (days 1-30).** Almost no run ends here, but there are 1,574 bearer deaths. The causes are the wild, dehydration, strangers and sickness.
- **Mid (days 31-90).** 1,797 of the 2,202 lost Havens are lost here. In the 14 days before a Haven scatters, the deaths are monsters (1,073), the wild (1,004), starvation (433) and thirst or dehydration (452).
- **Late (days 91+).** 405 more Havens are lost, with starvation, monsters and thirst leading.

## The first-run player

`naive` plays only the play loop's surface, plus the offer and contest cards, with random plausible choices.

- **Results over 400 runs:** median life 58 days (p10 47, p90 68); 2 Havens kept, no wins.
- **First bearer death:** in the early game in 379 runs.
- **Its bearers die mostly in the wild:** 1,780 deaths. Next come dehydration (564), contests (125), strangers (121) and the night (119).
- **Late fights:** it loses 29% of its wave 3+ fights.

## What these evals cannot establish

- **That a zero-reach item is dead.** Read its `reachGaps` row and the code.
- **That a pick causes the outcome.** A flag is a lead for a forced-pick arm, and the chance count must be read beside it.
- **What a person would do.** `naive` is a floor, not a newcomer.
- **The full reward of combat.** Only loot and kills are measured.
- **The phone's time settlement, the `question` beat, and app.js-only systems.** No sim reaches them.

**Known limits of the probe:**

- loot is named by the game's telemetry id, which is sometimes a display name;
- three-leg synergies (tidecaller, green_highway, read_the_patch) have no scripted route proof on this base.

## Proof

- **`scripts/test-sim-value.js`** (quick, 42 checks) covers:
  - the catalog;
  - every read on fixtures;
  - the fight results (routed is not a loss);
  - the fight-context cuts;
  - canonical item ids (food, meat, instance ids, materials, names);
  - god-final abilities held through a god;
  - legs held together and god deeds;
  - a real run that ends the same with and without the observer;
  - the first-run player.
- **21 instrument mutants** (`instruments-simvalue-*`, `instruments-naive-*`) in `scripts/mutants.json`, all killed: `node scripts/mutation.js --only instruments-simvalue,instruments-naive`.
- **`scripts/test-conversion-ledger.js`** enforces that every `reachGaps` row has a kind, a why, a check-wired result and a work item, and that unwired rows are on C17.
