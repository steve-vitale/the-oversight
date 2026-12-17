# Is the game winnable from every path? (paths-win.js)

Generated 2026-12-17T00:56Z from commit 1c6dacd4de (plus the working tree it ran on), Node v24.13.0, 182 minutes.

Exact command:

```
node scripts/paths-win.js --cases all --seeds 27001-27016 --days 250 --par 2 --out evidence/2026-12-16/paths
```

| path | build | policy | counted/16 | wins/counted | won as the path (ended on it) | mean win day | run ends (counted runs) | doors won (path/branch/seat) | excluded (of them won) | pure counted (won) | failed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| brawler | magic | reference AMBITION_PATH=brawler | 11 | **10/11** | 3/3 | 87 | won 10, table-downgraded 1 | beloved/light/full 5, indispensable/light/full 2, witness/light/full 1, feared/light/full 2 | 5 (5) | - | 0 |
| shieldbearer | magic | reference AMBITION_PATH=shieldbearer | 10 | **10/10** | 1/1 | 102 | won 10 | relay/light/full 2, feared/light/full 2, indispensable/light/full 2, beloved/light/full 3, witness/light/full 1 | 6 (6) | - | 0 |
| hunter | magic | reference AMBITION_PATH=hunter | 14 | **13/14** | 8/8 | 87 | won 13, table-downgraded 1 | beloved/light/full 3, feared/light/full 3, witness/light/full 4, relay/light/full 1, feared/light/lesser 1, indispensable/light/full 1 | 2 (1) | - | 0 |
| caregiver | magic | reference AMBITION_PATH=caregiver | 12 | **11/12** | 4/4 | 92 | won 11, table-downgraded 1 | feared/light/full 2, beloved/light/lesser 1, beloved/light/full 3, witness/light/full 2, feared/light/lesser 1, indispensable/light/full 2 | 4 (2) | - | 0 |
| drifter | magic | reference AMBITION_PATH=drifter | 11 | **11/11** | 8/8 | 101 | won 11 | beloved/light/full 2, feared/light/full 3, witness/light/full 2, indispensable/light/full 2, relay/light/full 2 | 5 (5) | - | 0 |
| explorer | magic | reference AMBITION_PATH=explorer | 14 | **14/14** | 4/4 | 105 | won 14 | beloved/light/full 4, feared/light/lesser 2, indispensable/light/full 2, witness/light/full 5, relay/light/full 1 | 2 (2) | - | 0 |
| socialite | magic | reference AMBITION_PATH=socialite | 12 | **12/12** | 8/8 | 90 | won 12 | feared/light/full 6, witness/light/full 3, indispensable/light/full 2, beloved/light/full 1 | 3 (3) | - | 1 |
| survivalist | magic | reference AMBITION_PATH=survivalist | 15 | **10/15** | 7/11 | 80 | table-downgraded 2, lone-death 1, won 10, survived 2 | feared/light/full 1, beloved/light/lesser 2, indispensable/light/full 3, witness/light/full 2, beloved/light/full 1, feared/light/lesser 1 | 1 (1) | - | 0 |
| miser | magic | reference AMBITION_PATH=miser | 11 | **9/11** | 5/6 | 82 | won 9, table-downgraded 2 | beloved/light/full 5, indispensable/light/full 1, feared/light/lesser 1, feared/light/full 2 | 5 (4) | - | 0 |
| forager | magic | reference AMBITION_PATH=forager | 15 | **10/15** | 5/8 | 74 | won 10, village-lost 1, table-downgraded 4 | beloved/light/full 2, witness/light/full 3, feared/light/full 2, indispensable/light/full 2, beloved/light/lesser 1 | 1 (1) | - | 0 |
| none | magic, no class | reference AMBITION_PATH=none | 16 | **13/16** | 3/4 | 83 | won 13, table-downgraded 3 | witness/light/full 2, indispensable/light/full 4, beloved/light/full 3, feared/light/full 3, relay/light/full 1 | 0 (0) | 4 (3) | 0 |
| physical | physical | reference AMBITION_PATH=physical | 16 | **12/16** | 2/3 | 82 | table-downgraded 4, won 12 | beloved/light/full 6, witness/light/full 3, feared/light/full 1, indispensable/light/full 2 | 0 (0) | 3 (2) | 0 |
| road:reference | unforced | reference | 16 | **12/16** | 12/16 | 85 | won 12, table-downgraded 4 | witness/light/full 2, feared/light/full 2, indispensable/light/full 4, beloved/light/full 2, relay/grey/full 1, relay/light/full 1 | 0 (0) | - | 0 |
| road:league | unforced | reference-league ROAD_HOLD=1 | 15 | **10/15** | 10/15 | 107 | won 10, table-downgraded 5 | beloved/light/full 2, feared/light/lesser 3, witness/light/lesser 4, beloved/light/lesser 1 | 1 (0) | - | 0 |
| road:chaos | unforced | reference-chaos | 16 | **15/16** | 15/16 | 94 | won 15, table-downgraded 1 | storm/light/full 13, storm/light/lesser 2 | 0 (0) | - | 0 |
| road:dark | unforced | reference-dark ROAD_HOLD=1 | 16 | **12/16** | 12/16 | 123 | won 12, table-downgraded 4 | witness/dark/full 1, indispensable/light/full 3, witness/light/full 1, beloved/dark/full 3, witness/dark/lesser 1, feared/light/full 1, witness/light/lesser 1, beloved/light/full 1 | 0 (0) | - | 0 |

A win is `Game.won` (a Table door walked to its end). Counted runs are those that took their path (see the header of `scripts/paths-win.js`); run ends list counted runs only: `won`, the engine's run-end reason, or `survived` (still playing at the day cap: censored, not a loss).

Columns: *counted* = runs that took the path (god path: the game named the bearer's class on it on some day; road: it led Haven's roads on some day; none / physical: the first bearer never held a class / any magic and never ascended, through their whole tenure). *won as the path* = wins whose run ended still on the path, over counted runs that ended on it (the bearer at the end named on that god path; the road still leading; none / physical: the bearer at the end without class / magic and god). *excluded (of them won)* = runs that never took the path, and how many of those still won. *pure* (none / physical) = counted runs where no bearer ever held a class / any magic.

## Excluded runs (the path was never taken)

- **brawler**: 27001: never named on brawler (named forager:gardener); 27009: never named on brawler (named forager:feaster); 27011: never named on brawler (no class); 27014: never named on brawler (named survivalist:furnace, caregiver:healer); 27015: never named on brawler (named explorer:seer)
- **shieldbearer**: 27002: never named on shieldbearer (named drifter:phantom, survivalist:furnace); 27003: never named on shieldbearer (no class); 27004: never named on shieldbearer (named hunter:stalker, hunter:beastmaster); 27006: never named on shieldbearer (named socialite:demagogue); 27007: never named on shieldbearer (named hunter:beastmaster, explorer:cartographer, forager:gardener); 27011: never named on shieldbearer (named survivalist:furnace, forager:gardener)
- **hunter**: 27003: never named on hunter (named shieldbearer:bulwark); 27014: never named on hunter (named caregiver:healer, survivalist:furnace)
- **caregiver**: 27002: never named on caregiver (no class); 27004: never named on caregiver (named hunter:stalker, hunter:beastmaster, survivalist:furnace, drifter:phantom); 27013: never named on caregiver (named brawler:berserker); 27016: never named on caregiver (named brawler:juggernaut, miser:dealer, brawler:berserker)
- **drifter**: 27002: never named on drifter (named survivalist:furnace); 27005: never named on drifter (named hunter:beastmaster, survivalist:furnace); 27006: never named on drifter (named caregiver:keeper, socialite:demagogue, forager:gardener); 27009: never named on drifter (named forager:feaster, forager:gardener); 27014: never named on drifter (named forager:gardener)
- **explorer**: 27002: never named on explorer (named forager:gardener, survivalist:furnace, brawler:juggernaut); 27008: never named on explorer (named brawler:berserker, hunter:stalker, forager:gardener)
- **socialite**: 27004: never named on socialite (named hunter:stalker, hunter:beastmaster, forager:gardener); 27010: never named on socialite (named hunter:beastmaster, forager:gardener); 27014: never named on socialite (named forager:gardener)
- **survivalist**: 27010: never named on survivalist (named caregiver:healer, forager:gardener)
- **miser**: 27007: never named on miser (named hunter:beastmaster); 27008: never named on miser (named hunter:stalker, hunter:beastmaster, forager:gardener); 27009: never named on miser (named forager:feaster, hunter:stalker); 27010: never named on miser (named hunter:beastmaster, forager:gardener, hunter:stalker); 27011: never named on miser (named hunter:stalker, forager:gardener, hunter:beastmaster)
- **forager**: 27003: never named on forager (named drifter:phantom, drifter:trickster)
- **road:league**: 27016: coop never led ({"coop":108}, league link days 0)

## Classes and gods on the god-path arms

- brawler: subclasses named {"berserker":8,"juggernaut":8}, gods ascended {"one_person_army":9,"the_between":1,"living_garden":3,"apex_predator":3,"unkillable":2}
- shieldbearer: subclasses named {"bulwark":10}, gods ascended {"shepherd_of_the_dead":1,"apex_predator":3,"one_person_army":1,"living_garden":3,"market_god":1,"unkillable":1,"voice_of_the_relay":1,"all_seeing":1,"undying_ward":1}
- hunter: subclasses named {"stalker":13,"beastmaster":9}, gods ascended {"apex_predator":13,"shepherd_of_the_dead":1,"unkillable":1,"voice_of_the_relay":1,"all_seeing":2,"living_garden":2,"one_person_army":2}
- caregiver: subclasses named {"healer":10,"keeper":4}, gods ascended {"shepherd_of_the_dead":11,"living_garden":4,"apex_predator":3,"voice_of_the_relay":1,"one_person_army":1,"unkillable":1,"all_seeing":1}
- drifter: subclasses named {"trickster":6,"phantom":8}, gods ascended {"the_between":7,"apex_predator":3,"one_person_army":1,"unkillable":2,"all_seeing":1,"living_garden":1,"voice_of_the_relay":1}
- explorer: subclasses named {"cartographer":12,"seer":5}, gods ascended {"shepherd_of_the_dead":4,"apex_predator":7,"unkillable":3,"all_seeing":13,"living_garden":3}
- socialite: subclasses named {"showrunner":10,"demagogue":7}, gods ascended {"voice_of_the_relay":7,"unkillable":2,"apex_predator":6,"one_person_army":2,"living_garden":1}
- survivalist: subclasses named {"undying":1,"furnace":14}, gods ascended {"unkillable":12,"apex_predator":4,"living_garden":2,"the_between":1,"undying_ward":1}
- miser: subclasses named {"hoarder":9,"dealer":5}, gods ascended {"apex_predator":4,"unkillable":2,"voice_of_the_relay":1,"one_person_army":1}
- forager: subclasses named {"gardener":15,"feaster":3}, gods ascended {"apex_predator":5,"unkillable":4,"living_garden":6,"voice_of_the_relay":2,"shepherd_of_the_dead":3,"all_seeing":1,"one_person_army":1}

## Doors lost at the Table (counted runs: the door, its main read, have/bar)

- brawler: beloved/light (audience) 18/19
- shieldbearer: none
- hunter: indispensable/light (leverage) 18/21
- caregiver: indispensable/light (leverage) 17/21
- drifter: none
- explorer: none
- socialite: none
- survivalist: indispensable/light (leverage) 20/21; beloved/light (audience) 14/19
- miser: defiant/light (dignity) 17/20; feared/light (terror) 15/17
- forager: witness/light (swing) 15/18, 17/18; indispensable/light (leverage) 19/21; beloved/light (audience) 10/19
- none: beloved/light (audience) 18/19; indispensable/light (leverage) 20/21; defiant/light (dignity) 15/20
- physical: beloved/light (audience) 18/19, 16/19, 18/19; witness/light (swing) 17/18
- road:reference: witness/light (swing) 15/18, 15/18, 17/18; relay/light (merge) 12/19
- road:league: witness/light (swing) 17/18, 12/18, 13/18, 17/18, 17/18
- road:chaos: storm/light (awe) 15/17
- road:dark: defiant/light (dignity) 19/20; beloved/dark (audience) 20/21; indispensable/light (leverage) 19/21

## Duo synergies found (runs where the bearer / a villager found each)

- brawler: ember_harvest 2/12, last_breath_stalk 0/1, sand_and_knuckles 2/1, mourners_chorus 0/4, thorn_purse 1/13, hammer_and_anvil 3/0, sanctuary 1/2, slipstream 0/1, called_shot 0/2, paid_to_leave 0/1
- shieldbearer: last_breath_stalk 2/1, ember_harvest 1/15, mourners_chorus 1/6, called_shot 0/6, thorn_purse 0/12, paid_to_leave 2/3, sanctuary 4/3, slipstream 1/1
- hunter: ember_harvest 2/19, thorn_purse 0/12, mourners_chorus 1/10, sanctuary 2/5, last_breath_stalk 3/1, slipstream 0/2, paid_to_leave 0/2, called_shot 3/3, hammer_and_anvil 0/2
- caregiver: last_breath_stalk 2/2, called_shot 1/5, ember_harvest 2/17, mourners_chorus 0/4, sanctuary 3/4, slipstream 0/1, thorn_purse 0/10, paid_to_leave 1/2
- drifter: thorn_purse 0/12, ember_harvest 1/12, called_shot 1/3, mourners_chorus 0/6, last_breath_stalk 1/1, sand_and_knuckles 2/0, paid_to_leave 0/1, hammer_and_anvil 0/4, slipstream 2/1, sanctuary 0/1
- explorer: thorn_purse 1/10, ember_harvest 1/14, sanctuary 1/2, called_shot 3/8, slipstream 0/2, mourners_chorus 1/6, paid_to_leave 0/2, sand_and_knuckles 0/1, hammer_and_anvil 1/0
- socialite: ember_harvest 1/22, last_breath_stalk 1/2, mourners_chorus 4/5, thorn_purse 0/11, called_shot 0/3, slipstream 0/1, paid_to_leave 1/1, sanctuary 1/3
- survivalist: ember_harvest 5/20, last_breath_stalk 5/3, thorn_purse 1/7, sanctuary 3/7, slipstream 0/2, called_shot 0/2, mourners_chorus 1/6, sand_and_knuckles 0/1, hammer_and_anvil 0/1
- miser: ember_harvest 2/15, last_breath_stalk 0/2, sanctuary 2/4, called_shot 0/5, thorn_purse 4/9, paid_to_leave 0/2, mourners_chorus 1/5, hammer_and_anvil 0/1, slipstream 0/1
- forager: ember_harvest 2/15, mourners_chorus 1/7, sanctuary 0/5, thorn_purse 1/5, last_breath_stalk 1/1, called_shot 1/4, paid_to_leave 0/1, hammer_and_anvil 0/1
- none: ember_harvest 1/13, thorn_purse 0/7, mourners_chorus 2/7, sanctuary 2/2, called_shot 0/8, last_breath_stalk 0/1
- physical: ember_harvest 0/14, last_breath_stalk 0/2, mourners_chorus 0/5, thorn_purse 1/11, slipstream 0/3, sanctuary 0/3, called_shot 0/2, paid_to_leave 0/1, sand_and_knuckles 0/2
- road:reference: ember_harvest 2/14, mourners_chorus 1/5, thorn_purse 0/13, paid_to_leave 2/2, slipstream 0/2, sanctuary 1/1, sand_and_knuckles 0/1, hammer_and_anvil 0/2
- road:league: ember_harvest 1/16, sanctuary 2/4, thorn_purse 0/12, called_shot 0/7, paid_to_leave 2/0, last_breath_stalk 0/2, mourners_chorus 0/5, hammer_and_anvil 1/1, sand_and_knuckles 0/1
- road:chaos: ember_harvest 0/15, mourners_chorus 0/8, sanctuary 0/5, thorn_purse 0/7, paid_to_leave 1/3, called_shot 0/3, last_breath_stalk 1/1, slipstream 0/1, sand_and_knuckles 0/1
- road:dark: ember_harvest 1/21, sanctuary 0/6, thorn_purse 0/9, mourners_chorus 0/3, called_shot 0/3, slipstream 0/1, sand_and_knuckles 0/1

## Reading (w10, 2026-12-16)

**Every path, road and build has a measured win rate, and every one can be
won.** Reference bots (classic screens), 16 matched seeds 27001-27016, 250-day
cap; the play-loop bot is not in this table (it does not reach the Table yet:
ledger C13).

| arm | 2026-12-15 (7509b53b39) | 2026-12-16 (this run) |
|---|---|---|
| ten god paths | 7/11 to 15/15 | 9/11 to 14/14; every path won by a bearer still on it |
| none (no class, no god) | 3/4 counted | bearer still none at the end 3/4 (any bearer 13/16) |
| physical (no magic) | 0/0 counted | bearer still physical at the end 2/3 (any bearer 12/16) |
| road:reference | 14/16 | 12/16 |
| road:league | 12/15 | 10/15 |
| road:chaos | 11/16 | 15/16 |
| road:dark | 7/16, mean win day 132 | 12/16, mean win day 123 |

- **socialite 27003** failed in the main run (ENOSPC: the C: drive filled for a
  few minutes). Re-run alone with the same command (`--cases socialite --seeds
  27003`): counted, table-downgraded. So socialite is 12/13 counted, not 12/12.
- **none / physical, read per bearer.** The old reading counted a run only when
  the bearer at the end had no class / magic and no god had ascended, so a run
  whose physical bearer died and whose successor (a villager with magic, often
  a god) finished was excluded, and the physical arm read 0/0. Now a run
  counts when the first bearer kept to the build for their whole tenure
  (paths-win.js `tenure`). Read with care: the bearer changes in most runs of
  every arm (10 to 15 of 16, median first change day 30-43), so in 10 of the
  12 physical wins (and 10 of the 13 none wins) the one who sat at the Table
  was a successor who held magic, often a god. The honest answer for the build
  itself is the strict column: a bearer still physical at the end won 2 of 3
  (27010 day 58, 27011 day 97; 27001 lost a beloved door 18/19); still without
  class or god, 3 of 4. So a physical build can win at the Table, on few runs:
  most physical bearers do not live to it, like most bearers on every arm.
  Mutant `paths-table-gates-on-godhood` survived its old `--require-win none`
  check under the new reading (a god successor won seed 27014); it now reads
  the strict column (`--require-win-as none`, seeds 27003 and 27010) and is
  killed again. `table-shuts-physical` (the Table seats only a magic holder)
  is killed by scripts/test-table-seat-rules.js; paths-win cannot kill it after
  the merge below (no bearer still physical at the end won there).
- **Duo synergies are gained in play.** All ten were found by someone across
  the arms, and all ten by a bearer at least once (hammer_and_anvil 5,
  sand_and_knuckles 4, slipstream 3 ... see the section above); villagers find
  them far more often (ember_harvest and thorn_purse in most runs: villagers
  hold legs for twelve days, the player must use both legs in one day-part).
- **Dark road (gap 4).** 12/16 on the same seeds (7/16 on 12-15). The four
  losses: three doors closed one or two short (defiant dignity 19/20, beloved
  dark audience 20/21, indispensable leverage 19/21), and 27002 failed its
  witness/dark door before the close (no close record: a beat failed, not the
  bar). The same one-or-two-short closes, mostly sitting on day 125, are the
  losses of every arm (indispensable, leverage 17-20 of 21, is lost on seven arms), so the
  dark road no longer stands out; it wins later (mean day 123) because
  reference-dark's greed (D6) waits while the run is strong. No dark-specific
  defect was found; nothing was tuned. The rise from 7 to 12 cannot be pinned
  on one change: the base moved between the two runs (other workers' merges
  as well as this branch).
- **Where runs are lost now.** Near-miss bars at the close: 24 of the 31 closes in the 32 counted
  downgrades were within 3 of the bar; whether the bars are where Steve
  wants them is a design call (TABLE.md), not measured here.

## After merging garden-revamp-goals (439467feb): none, physical, dark again

`merged/` (same command for `--cases none,physical,road:dark`, out on D:).
The base had moved (fights as choices, field choices and more), so these three
arms were re-measured on the merged tree:

| arm | before the merge | merged |
|---|---|---|
| none: any bearer / bearer still none at the end | 13/16, 3/4 | 12/16, 2/4 |
| physical: any bearer / bearer still physical at the end | 12/16, 2/3 | 13/16, **0/2** |
| road:dark | 12/16, mean win day 123 | 11/16, mean win day 122 (1 village lost) |

The physical bearer who lives to the Table lost both merged runs by one point
(beloved audience 18/19, indispensable leverage 20/21). Physical-build wins by
the physical bearer are now 2 of 5 across both runs: possible, rare, and on
too few runs to call a rate. Dark losses after the merge: four doors short
at the close (beloved 14/19, indispensable 19/21 twice, beloved dark 19/21) and one village lost
on day 87.

Raw per-seed output (runs.jsonl, 575 KB) is kept off the repo under the
evidence rule; `runs.jsonl.gz` and summary.json are the record.
