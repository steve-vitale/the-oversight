# The reference bot and the coverage observer (2026-11-14)

Steve: "Build a bot"; "Measure all so we can improve…"; "Auditing for any dead
spots in feature usage?"; "Make sure that combat isn't the only viable way to
obtain good gear".

Lane: scripts only, no src/ changes. Branch `worktree-agent-aa33a5dbcb7fe4812`,
cut from `claude/phase0-truth-20261114` at 2ae5f48b9.

## What was built

- `scripts/coverage-surface.js`: for policies over seeds, how many runs used
  each of 75 player-facing systems and how often, and the NEVER list. A use is
  a call the policy itself made from one of its hooks (harness origin
  `policy`, outermost call); what the game does for itself does not count. A
  call is not proof of an effect, so a "called but never returned truthy" line
  is printed beside it. `SCORECARD=1` prints the scorecard for the same runs.
  Read-only; `test-coverage-surface.js` proves a real seeded run ends in the
  identical state with and without it.
- `scripts/policies/reference.js` (registered as `reference`): capable plus 42
  stated rules, one per system capable never touches. The rules are in the
  file header, one line each.
- `scripts/policies/competent-baseline.js`: the registry's `competent` now does
  the favors it is asked and wears what it finds. `competent-legacy` is the
  untouched competent.js object.
- `scripts/scorecard.js` + sweep row `firstBearer {id, deathDay, changeDay}`:
  "first bearer alive at day 60" is measured. The card also prints promises
  kept/broken per run and the mean level of worn keepsakes.
- capable.js: two neutral hooks, both unset in every capable run
  (`ctx._capFightPrelude`, `ctx.capNoRelayClaim`). capable's scorecard on the
  panel below is byte-for-byte the one in scorecard-seven-lanes.md.

## Panel: seeds 190391–190406, 150 days (screening, not a holdout)

`SEEDS=190391-190406 POLICIES=capable,reference,competent,competent-legacy DAYS=150 JOBS=14 SCORECARD=1 node scripts/coverage-surface.js`

| | capable | reference | competent (new) | competent-legacy |
|---|---|---|---|---|
| systems used / 75 | 28 | 68 | 24 | 23 |
| won | 15/16 | 14/16 | 7/16 | 4/16 |
| villages lost | 0 | 0 | 4 | 5 |
| sat and lost the door | 1 | 1 | 5 | 7 |
| bearer deaths per run | 0.56 | 1.94 | 4.56 | 4.00 |
| first bearer alive at day 60 | 63% | 38% | 38% | 56% |
| doors (wins) | beloved 8, feared 2, witness 2, relay 2, assimilated 1 | beloved 7, witness 4, indispensable 2, feared 1 | beloved 4, feared 2, witness 1 | beloved 3, feared 1 |
| full-seat wins | 2 (13%) | 7 (50%) | 0 | 0 |
| gods ascended | 3 | 6 | 1 | 1 |
| dark wins | 0 | 0 | 1 | 3 |
| promises kept / broken per run | 2.25 / 4.13 | 11.19 / 8.44 | 1.19 / 0 | 0 / 0 |
| abilities held (mean) | 5.94 | 6.00 | 4.63 | 4.44 |
| active synergies (mean) | 5.63 | 7.00 | 2.63 | 2.31 |
| wave 5 reached | 9 | 15 | 4 | 2 |
| bearer death causes | wild 5, stranger 2, sickness 1, arena 1 | wild 14, dehydration 5, starvation 3, stranger 3, night 3, contest 1, betrayal 1, expedition 1 | wild 60, arena 5, stranger 4, starvation 2, … | wild 58, arena 5, starvation 1 |

Policy errors (ctx error lists): none in any of the 64 runs.

## Holdout: reference on seeds 190407–190438 (32 new seeds)

won 29/32, villages lost 0, sat and lost the door 2, bearer deaths per run
2.00, first bearer alive at day 60 **59%**, wave 5 reached 25. Doors: beloved
14, witness 7, feared 7, indispensable 1; seats full 10, lesser 19 (34% full);
gods apex_predator, shepherd_of_the_dead, unkillable, voice_of_the_relay;
promises kept 13.06 / broken 8.63 per run. Systems used 69/75. No policy errors.

## NEVER lists

- capable, before (47): raid_defense, beg, succession, petition, lingerer,
  relief, aid_quest, system_favor, justice, moot, membership, link_calls, pods,
  hunt, fish, cook, preserve, filter_water, experiment, observe,
  ask_specialist, knowledge_trade, books, village_codex, consumables,
  folk_remedy, fire, shelter, packages, ability_noncombat, fight_study,
  fight_talk, fight_rally, fight_war_cry, eat_in_fight, favors, amends,
  intimidate, mediate, deal_appeal, party, graves, nomad_road, trade, titans,
  war, seat_taker.
- competent-legacy (52): the above plus scale_choices, medicine, fight_flee,
  links, relay. The new competent (51): the same less favors.
- reference, panel (7): justice, moot, filter_water, intimidate, nomad_road,
  war, seat_taker. Holdout (6): moot, filter_water, intimidate, nomad_road,
  war, seat_taker (justice was answered once in 32 runs).
  - moot: `Game.mootVote` does not exist in node: it lives in drama.js, which
    the harness excludes (DOM-only). Unreachable from any sim.
  - intimidate, war (raiding another village), nomad_road: deliberately not
    played (good-faith player; "the nomad road only if staying is clearly
    worse", and in no run was it).
  - filter_water: the rule is there, but a water filter needs the recipe at
    level 2 and cloth + charcoal; no run reached it.
  - seat_taker: the rule sends a villager only when the bearer is under half
    health on the day the seat is ready; that never happened.
  - justice: confrontations are rare for a player who does not steal.

## What the extra systems did

Panel totals for reference (16 runs): 2,022 beat answers (no beat left to
time out: raids met 16 times, all by a build answer or holding the line; begs
37; lingerers 115 endured or sortied; System favors 188, 186 paid); 39 favors
done on the spot and 29 promised forage outings walked and delivered; 103 hunt
strikes, 29 kills; 52 cook-alls, 9 smokings; 474 sick or wounded villagers
tended; 2,166 idle villagers staffed (hunt, scout, mend, stone, wood, tend);
49 pieces of found gear worn; 632 quiet ability presses (field dressing,
trophy marks, the long table, tracking, reading sign); in fights 23 Study, 26 Talk, 45 Rally, 13 War Cry, 26 mid-fight meals, 77 steps
off marked ground, 256 closings on an out-of-reach foe, 141 exits from an
overmatched fight at Haven; 162 burials; 31 formal party joins; 20 war
councils, 66 calls, 39 Haven commitments to titan musters; 16 river-trader
feeds and salt trades.

Gear without combat: reference wore 49 found pieces (boots, gloves, coats,
hats) and the new competent wears them too; the old baseline never did. This
shows the gear exists in non-combat channels (finds, packages, the trader);
whether it is *good* gear is not measured here.

## Reading

- Coverage moved from 28 to 68–69 of 75 systems. The remaining NEVERs are
  named above with a reason each.
- reference wins about as often as capable (14/16, 29/32), reaches wave 5 far
  more often, takes the full seat far more (50% of wins on the panel, 34% on
  the holdout, against capable's 13%) and sees twice the gods. It keeps five
  times the promises (the Table reads that as light).
- **But it loses more bearers**: 1.94 a run on the panel and 2.00 on the
  holdout, against capable's 0.56; first bearer alive at day 60 is 38% on the
  panel and 59% on the holdout against capable's 63%. Three causes were found
  and fixed during the lane (rules R31 and R41, below); the rest is not
  explained. Dehydration and starvation deaths (8 on the panel) are new
  against capable (0). Removing any one rule layer on 16 seeds did not bring
  deaths down to capable's level (one-layer-off bisect, scratch, not kept): it
  is the extra activity in general (more time away from Haven, more ticks
  spent, more fights), not one rule. Treat reference's bearer-death and
  first-bearer numbers as a bot property until this is closed.
- The new competent is a fairer baseline but is not stronger at staying alive:
  7/16 wins (legacy 4/16), villages lost 4 (5), bearer deaths 4.56 (4.00),
  first bearer at day 60 38% (56%). It keeps promises now (1.19 a run) and
  wears what it finds. Its deaths are almost all "the wild" (60): it still
  cannot flee through the edge, by design of a plain bot.
- Win rate is above the 35–60% band for every capable-derived bot. reference
  being as strong as capable is expected (it is capable plus more); the band is
  a game target, not a bot target.

## Fixed along the way (bot rules, with the finding that forced each)

1. A hostile stranger keeps out of melee reach and swings a telegraphed heavy
   strike; capable struck the air ("Machete can't reach that far", 14–22
   rounds, stranger at full health) until it died. R31: step off marked ground;
   close on a foe out of reach. Note `Game.tbDangerCells` only reads
   `kind === 'monster'`, so a hostile's marked ground is not "danger" to anyone
   who uses it (villager AI included). Worth a look by the combat lane.
2. The Reunion (wave 4) camped at Haven: capable's flee has no havenward exit
   on the Haven node, so it holds ground, and each successor bearer spawned
   into the same fight. Seed 190400 lost 19 bearers on days 43–44. R31: when
   overmatched at Haven, leave through the nearest edge. Whether a successor
   should spawn into a live fight is a game question.
3. A richer pantry made capable's "claim the relay yourself above 30,000 kcal"
   fire; bearers holding the relay died of thirst beside Haven with 0 kcal
   (seed 190405, days 52 and 65). R41: appoint, never claim. The relay holder's
   upkeep in node sims deserves its own check.

## Game functions that could not be used, and why

- `Game.mootVote`: undefined in node (drama.js is excluded by the harness).
- `Game.tradeWith`: not on Game (nomad-wild.js defines it on another object);
  the river trader and visitors are reachable and used instead.
- `Game.teachVillager`: not present in this build (teachPlant and
  teachAbilitySkill are).
- `Game.completeTrial`, `Game.offerSystemQuest`: the game calls these itself
  (daily roll, deed checks); they are not player buttons, so they are not on
  the surface.
- `Game.activateAbility` returns null whether or not the ability fired;
  `useItem`, `cookAll`, `preserveFood`, `folkRemedy`, `makeFire` return null
  on success. Their "never truthy" lines are observer limitations, not
  failures; the policy's own counters (refCookAll, refFiresLit, …) carry
  what happened.
- competent's `stoneRun` walked a bearer to the far corner (0,8) on seed
  190401 and the walk home never succeeded; the bearer died of thirst on day
  20 (capable dies on the same seed on day 17). Not a reference rule; logged
  for the base policy.

## Undone

- reference's bearer deaths (2.0 a run against capable's 0.56). Next step: a
  per-death census by rule active in the previous day part, on 32 seeds.
- `filter_water` and `seat_taker` rules never fire; whether a human would
  use them more often than the rules say is a judgment for Steve.
- No physical-phone or browser claim is made: these are node sims.

Raw outputs (outside the repo): the coverage + scorecard JSON for both panels
was written to the session scratchpad (`final16.json`, `hold32.json`).
