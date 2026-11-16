# The whole game: god layer + whole-game bot, 64-seed scorecard (2026-11-16)

Steve 2026-11-16: "the path unlocks a final, partly game breaking ability as
you ascend to godhood. Phoenix is one of those abilities. Address thes godhood
gaps and any others you have found. We need our sims playing the whole game."

Candidate: `ba23ae1af` (commit.txt). Changes measured together:
3cf986c5d (god-final Phoenix, ascension floor wave 4 or day 80, aspirant off),
c4af53a57 (whole-game reference bot `ambition.js` + `reference-dark`),
earned mercy (capstone shelter only once the Table waits), 2e80a8d8b (craftable
fishing line), ba23ae1af (courtship: repeat fire visits +2 to 15).

Command (raw panel `scorecard-wg64.json.gz`, log `scorecard-wg64.log`):
`SIM_LANDING=varied SEEDS=190423-190486 POLICIES=reference,reference-dark,capable DAYS=150 JOBS=20 node scripts/scorecard.js`

Comparison: `evidence/2026-11-16/table-early/scorecard-final-varied.log`, same
seeds, before these changes (old reference bot; `capable` the same policy).

| | reference (old) | **reference (new)** | reference-dark | capable before | capable now |
|---|---|---|---|---|---|
| won | 44/64 (69%) | **55/64 (86%)** | 42/64 (66%) | 28/64 (44%) | 19/64 (30%) |
| villages lost | 3 | 0 | 1 | 23 | 29 |
| full seats | 1 | **28** | 15 | 0 | 8 |
| doors ≥ 5% of wins | 3 | 5 | 5 | 2 | 6 |
| dark wins | 1 | 0 | **12** | 0 | 0 |
| mean ended run (days) | 69 | **89** | 109 | 69 | 82 |
| wave 5 reached | 30 | **58** | 55 | 24 | 25 |
| wave 6 reached | — | 12 | 9 | — | 5 |
| runs that ascended | — | 15 | 22 | — | 16 |
| gods seen | 3 | 5 | 6 | 3 | 5 |
| synergies / run | 7.4 | 9.0 | 9.9 | 4.3 | 5.9 |

Scorecard verdicts, new reference: runs won ABOVE (86% vs 35–60%); run length
MET (89, 80–120); doors MET (5); dark wins BELOW (0; the dark variant MET, 12);
full-seat share MET (51%); gods BELOW (5 vs 8); synergies MET; abilities held
BELOW by a hair (5.94 vs 6, slots are 6).

## What the bot now does (counters summed over 64 reference runs)

- God intent and draft: a path held in every run; 46 rerolls toward the path.
- Capstones delivered in 49 runs; bundles bought in 60.
- Contests entered: 70 (46 runs). Late-war sorties: 382 (62 runs).
- Courtship: 18 fire visits, 8 warmed a village; peer charter proposals 3.
- Fishing: 252 casts, 131 caught (28 runs); fishing lines crafted 7, failed 10.
- Phoenix fired in play: Unkillable/ascended runs record "the phoenix link"
  deaths (seed 190434: 6, 190450: 3).

## Findings (open)

1. **Godhood reach is the gap.** Every run reaches a recognised class, but only
   15/64 ascend. The deed is the blocker: `workTheDeed` actively works only
   relay_office, field_truth_shared and outmatched_escape. The commonest final
   class is forager/gardener (`harvest_fed`: every living neighbor eats 400+
   kcal of your own harvest, 7 days running), never completed by the bot;
   survivalist `death_refused` and hunter `apex_hunt` are next. In progress:
   bot deed work on a separate branch; if a deed is unreachable by normal play
   that is a design call for Steve, not a silent threshold change.
2. **Wins are above the band** for the new bot (86%). It is a strong player by
   design; whether the band applies to it or to a median player is Steve's call.
3. **capable fell 44% → 30%**, mostly villages lost (23 → 29) and longer runs
   (15 survived to the cap). Expected from earned mercy: capable delivered
   capstones early and the frozen war carried it. capable is no longer the
   scorecard bot.
4. First bearer alive at day 60: 14% (retired as a target 2026-11-15).
5. Wave 5 not reached in 6/64 runs. Probe (seed 190423): raw standing 295,
   but standing.js holds the total at 199 ('defer5') because
   `waveUnlockReady(5)` is short 'veterans': 2 LIVING villagers (the player
   counts) with a wave-4 kill, and the village has 0, after 10 wave-4
   engagements. Not a bug. The bot's late war stops once the wave-4 bar is
   *faced* and never goes back for a kill; villagers who do kill die. Bot fix
   in progress (keep hunting wave-4 kills while veterans are short).
</content>
</invoke>
