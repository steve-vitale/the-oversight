# Is the game winnable from every path? (paths-win.js)

Generated 2026-12-16T04:10Z from commit 7509b53b39 (plus the working tree it ran on), Node v24.13.0, 24 minutes.

Exact command:

```
node scripts/paths-win.js --seeds 27001-27016 --days 250 --par 10 --out evidence/2026-12-15/paths-win
```

| path | build | policy | counted/16 | wins/counted | won as the path (ended on it) | mean win day | run ends (counted runs) | doors won (path/branch/seat) | excluded (of them won) | pure counted (won) | failed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| brawler | magic | reference AMBITION_PATH=brawler | 14 | **9/14** | 5/8 | 91 | won 9, table-downgraded 5 | witness/light/full 4, indispensable/light/full 2, beloved/light/full 1, feared/light/full 2 | 2 (2) | - | 0 |
| shieldbearer | magic | reference AMBITION_PATH=shieldbearer | 9 | **8/9** | 2/2 | 90 | won 8, table-downgraded 1 | indispensable/light/full 2, beloved/light/full 3, witness/light/lesser 1, witness/light/full 2 | 7 (6) | - | 0 |
| hunter | magic | reference AMBITION_PATH=hunter | 15 | **13/15** | 5/5 | 108 | won 13, table-downgraded 2 | beloved/light/full 5, witness/light/full 2, indispensable/light/full 4, feared/light/full 2 | 1 (1) | - | 0 |
| caregiver | magic | reference AMBITION_PATH=caregiver | 11 | **8/11** | 3/5 | 95 | won 8, table-downgraded 2, village-lost 1 | indispensable/light/full 3, witness/light/full 1, feared/light/lesser 1, beloved/light/full 2, feared/light/full 1 | 5 (5) | - | 0 |
| drifter | magic | reference AMBITION_PATH=drifter | 11 | **7/11** | 2/4 | 106 | won 7, table-downgraded 4 | indispensable/light/full 1, beloved/light/full 2, witness/light/full 2, feared/light/full 2 | 5 (5) | - | 0 |
| explorer | magic | reference AMBITION_PATH=explorer | 15 | **12/15** | 8/9 | 86 | won 12, table-downgraded 3 | witness/light/full 3, feared/light/full 1, feared/light/lesser 1, beloved/light/full 4, indispensable/light/full 2, relay/light/full 1 | 1 (1) | - | 0 |
| socialite | magic | reference AMBITION_PATH=socialite | 13 | **12/13** | 5/5 | 80 | won 12, table-downgraded 1 | witness/light/full 4, feared/light/full 3, indispensable/light/full 2, relay/light/full 1, beloved/light/full 2 | 3 (2) | - | 0 |
| survivalist | magic | reference AMBITION_PATH=survivalist | 16 | **11/16** | 5/8 | 103 | won 11, table-downgraded 4, lone-death 1 | feared/light/full 2, feared/light/lesser 1, indispensable/light/full 3, witness/light/full 3, beloved/light/full 2 | 0 (0) | - | 0 |
| miser | magic | reference AMBITION_PATH=miser | 14 | **12/14** | 8/9 | 91 | won 12, table-downgraded 2 | feared/light/full 5, beloved/light/full 4, witness/light/full 1, feared/light/lesser 1, indispensable/light/full 1 | 2 (2) | - | 0 |
| forager | magic | reference AMBITION_PATH=forager | 15 | **15/15** | 11/11 | 91 | won 15 | beloved/light/full 2, indispensable/light/full 3, feared/light/lesser 1, feared/light/full 6, witness/light/full 3 | 1 (1) | - | 0 |
| none | magic, no class | reference AMBITION_PATH=none | 4 | **3/4** | 3/4 | 84 | won 3, table-downgraded 1 | witness/light/full 2, indispensable/light/full 1 | 12 (10) | 2 (1) | 0 |
| physical | physical | reference AMBITION_PATH=physical | 0 | **0/0** | 0/0 | - | - | - | 16 (11) | 0 (0) | 0 |
| road:reference | unforced | reference | 16 | **14/16** | 14/16 | 101 | won 14, table-downgraded 2 | feared/light/full 7, beloved/light/full 3, witness/light/full 2, indispensable/light/full 1, feared/light/lesser 1 | 0 (0) | - | 0 |
| road:league | unforced | reference-league ROAD_HOLD=1 | 15 | **12/15** | 12/15 | 105 | won 12, lone-death 1, table-downgraded 2 | witness/light/lesser 3, feared/light/lesser 1, relay/light/lesser 1, beloved/light/lesser 4, witness/light/full 2, indispensable/light/full 1 | 1 (1) | - | 0 |
| road:chaos | unforced | reference-chaos | 16 | **11/16** | 11/16 | 102 | table-downgraded 5, won 11 | storm/light/full 6, witness/light/lesser 1, storm/light/lesser 4 | 0 (0) | - | 0 |
| road:dark | unforced | reference-dark ROAD_HOLD=1 | 16 | **7/16** | 7/16 | 132 | won 7, table-downgraded 8, lone-death 1 | witness/light/lesser 1, beloved/light/full 2, indispensable/light/full 1, witness/light/full 2, witness/dark/full 1 | 0 (0) | - | 0 |

A win is `Game.won` (a Table door walked to its end). Counted runs are those that took their path (see the header of `scripts/paths-win.js`); run ends list counted runs only: `won`, the engine's run-end reason, or `survived` (still playing at the day cap: censored, not a loss).

Columns: *counted* = runs that took the path (god path: the game named the bearer's class on it on some day; road: it led Haven's roads on some day; none / physical: no god ever ascended and the bearer at the end held no class / no magic). *won as the path* = wins whose run ended still on the path, over counted runs that ended on it (the bearer at the end named on that god path; the road still leading). *excluded (of them won)* = runs that never took the path, and how many of those still won. *pure* (none / physical) = counted runs where no bearer ever held a class / any magic.

## Excluded runs (the path was never taken)

- **brawler**: 27001: never named on brawler (no class); 27007: never named on brawler (named shieldbearer:bulwark, caregiver:healer, survivalist:furnace)
- **shieldbearer**: 27004: never named on shieldbearer (named hunter:stalker, survivalist:furnace, hunter:beastmaster); 27006: never named on shieldbearer (named socialite:demagogue, socialite:showrunner); 27008: never named on shieldbearer (named brawler:juggernaut); 27009: never named on shieldbearer (named caregiver:healer); 27011: never named on shieldbearer (named forager:gardener, hunter:beastmaster); 27013: never named on shieldbearer (named hunter:beastmaster, forager:gardener, survivalist:furnace, miser:dealer); 27015: never named on shieldbearer (named explorer:seer, survivalist:furnace)
- **hunter**: 27016: never named on hunter (named forager:feaster)
- **caregiver**: 27001: never named on caregiver (named shieldbearer:bulwark); 27003: never named on caregiver (named forager:gardener); 27004: never named on caregiver (named hunter:stalker, survivalist:furnace); 27005: never named on caregiver (no class); 27013: never named on caregiver (named hunter:beastmaster, hunter:stalker)
- **drifter**: 27005: never named on drifter (named hunter:beastmaster); 27010: never named on drifter (named forager:gardener, hunter:beastmaster, hunter:stalker); 27013: never named on drifter (no class); 27015: never named on drifter (named survivalist:furnace); 27016: never named on drifter (named brawler:berserker, shieldbearer:bulwark)
- **explorer**: 27008: never named on explorer (named brawler:berserker, hunter:stalker, forager:gardener)
- **socialite**: 27001: never named on socialite (named shieldbearer:bulwark, forager:feaster, survivalist:furnace); 27002: never named on socialite (named survivalist:furnace); 27009: never named on socialite (no class)
- **miser**: 27007: never named on miser (named caregiver:healer, survivalist:furnace); 27015: never named on miser (named hunter:beastmaster)
- **forager**: 27008: never named on forager (named brawler:juggernaut, hunter:stalker)
- **none**: 27001: god ascended shepherd_of_the_dead; 27002: ended as survivalist:furnace; 27003: god ascended living_garden; 27004: ended as survivalist:furnace; 27005: ended as hunter:beastmaster; 27006: god ascended living_garden; 27007: ended as survivalist:undying; 27008: god ascended apex_predator; 27009: god ascended voice_of_the_relay, one_person_army; 27011: god ascended living_garden; 27012: ended as hunter:beastmaster; 27016: ended as forager:gardener
- **physical**: 27001: ended holding 5 magic; 27002: ended holding 6 magic; 27003: god ascended living_garden; 27004: ended holding 4 magic; 27005: god ascended unkillable, shepherd_of_the_dead, voice_of_the_relay; 27006: god ascended voice_of_the_relay, shepherd_of_the_dead; 27007: god ascended voice_of_the_relay; 27008: ended holding 6 magic; 27009: god ascended shepherd_of_the_dead; 27010: ended holding 6 magic; 27011: god ascended living_garden, apex_predator; 27012: god ascended apex_predator; 27013: ended holding 2 magic; 27014: ended holding 5 magic; 27015: ended holding 6 magic; 27016: god ascended living_garden
- **road:league**: 27016: coop never led ({"coop":120}, league link days 0)

## Classes and gods on the god-path arms

- brawler: subclasses named {"juggernaut":9,"berserker":10}, gods ascended {"living_garden":4,"one_person_army":3,"shepherd_of_the_dead":3,"voice_of_the_relay":1}
- shieldbearer: subclasses named {"warden":7,"bulwark":5}, gods ascended {"living_garden":1,"voice_of_the_relay":1,"shepherd_of_the_dead":1}
- hunter: subclasses named {"stalker":14,"beastmaster":7}, gods ascended {"apex_predator":8,"shepherd_of_the_dead":4,"voice_of_the_relay":1,"living_garden":5,"one_person_army":1,"undying_ward":1}
- caregiver: subclasses named {"keeper":7,"healer":8}, gods ascended {"shepherd_of_the_dead":6,"voice_of_the_relay":1,"one_person_army":2,"living_garden":1,"apex_predator":2}
- drifter: subclasses named {"trickster":8,"phantom":10}, gods ascended {"living_garden":3,"shepherd_of_the_dead":2,"undying_ward":1}
- explorer: subclasses named {"cartographer":14,"seer":6}, gods ascended {"shepherd_of_the_dead":4,"living_garden":4,"all_seeing":10,"apex_predator":1,"voice_of_the_relay":2}
- socialite: subclasses named {"showrunner":9,"demagogue":7}, gods ascended {"voice_of_the_relay":3,"shepherd_of_the_dead":1,"living_garden":1}
- survivalist: subclasses named {"furnace":13,"undying":8}, gods ascended {"unkillable":1,"shepherd_of_the_dead":4,"living_garden":6,"voice_of_the_relay":1}
- miser: subclasses named {"hoarder":9,"dealer":6}, gods ascended {"living_garden":2,"shepherd_of_the_dead":4,"voice_of_the_relay":1,"apex_predator":1}
- forager: subclasses named {"gardener":14,"feaster":3}, gods ascended {"shepherd_of_the_dead":2,"living_garden":6,"apex_predator":1}

## Mutation proof (2026-12-15)

`node scripts/mutation.js --only paths-table-gates-on-godhood,paths-table-shuts-hunters,paths-brawler-never-named --par 3 --timeout 3600`: baselines pass, all three killed.

- `paths-table-gates-on-godhood` (the Table offers no seat without an ascended god): killed by `--cases none --seeds 27010,27014 --days 130 --require-win none`.
- `paths-table-shuts-hunters` (no seat for a bearer named on the Hunter path): killed by `--cases hunter --seeds 27002,27003 --days 130 --require-win-as hunter`. An earlier check on seeds 27002,27007 with the any-day `--require-win` survived: on 27007 a successor of another class sat and won a run counted as hunter, which is why the strict *won as the path* column exists.
- `paths-brawler-never-named` (classify ignores Brawler abilities): killed by `--cases brawler --seeds 27002,27003 --days 130 --require-taken brawler`.

## Reading

- Every god path won when it was taken, and won while still named on it at the end (won as the path: 2/2 to 11/11). Shieldbearer is taken least (9/16): its draft offers it the fewest path cards (about 0.28 per sheet against 0.5 to 0.7 for the others; 8 magic abilities, mostly in the combat kit). That is draft balance, not a broken wire.
- Subclasses are reported, not forced one by one; every subclass was named on its path arm at least three times.
- `none` and `physical` cannot be held through a run with this bot: when the bearer dies the successor brings their own abilities, class and god, and no verb forgets an ability. `none` still won pure (2 pure runs, 1 won); `physical` was never pure (0/16), while 11 of its 16 runs won with magic arriving through successors. The Table also prices System-ability facts (synergies discovered, ability levels practised), so a physical build is priced lower there: a design question, not changed.
- `road:league` and `road:dark` led no road at all without `ROAD_HOLD=1` (base reference accepts every neighbour's realm link by about day 30, leaving no one to covenant with or raid). With it League won 12/15 and Dark 7/16 (one win through the dark branch).
