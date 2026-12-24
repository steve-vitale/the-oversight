# Gap plan, 2026-12-23

Steve asked which parts of the game are not fleshed out enough (time pressure, contests, bosses,
builds, loot, survival, exposition, other villages, villagers, 2D fights, simulating a person), then
said, verbatim: "Address all gaps. Make and proceed with recommendations based on specs given."

Steve's words above are the authority. Everything below is the lead's plan, not Steve's words.
Numbers come from different rounds; each owner re-measures on the current code first.

| # | Gap | What we know | Owner | Done when |
|---|---|---|---|---|
| 1 | Simulating a person | Bots read state; nobody measures confusion or boredom | w11 | Fresh players play from the screen alone; report joins belief to state |
| 2 | Villagers | Plans change between choice and action; mostly one day ahead | w12 | Audit, then one choice that nothing rewrites, proven step by step |
| 3 | Abilities and builds | Removing every ability barely changes how runs end | w6 | The two ability goals are met without a nerf elsewhere |
| 4 | Pressure over time | Daily damage rises late in 19% of careful runs; runs average 122 days | w5 | Pressure rises by causes; runs average 80-120 days |
| 5 | Player's part in survival | Player brought about 3% of Haven's food (Dec 18) | w5 | The player's day visibly matters, through decisions, not hauling |
| 6 | Other villages | Unvisited villages never gather food; diplomacy never played by a bot | w10, w8, w9 | Same food causes for all; a bot uses every verb |
| 7 | Contests | Decisions converted; arena and phases on classic screens | w14 | Every contest is played in the place screen |
| 8 | Final boss | Never reached in 2,560 runs | w14 | Reached by a real path; fight proven from a prepared scene |
| 9 | Loot | Ammo has almost no source; 9 entries unwired | w14 | Each has a cause in the world, or a recorded reason |
| 10 | Exposition | Unmeasured | after 1 | Fixes follow what fresh players misread |

Order: ship the merged work first. None of these may hold it up, and each lands on its own.

## Found in the ship set's phone play-through (2026-12-23)

- At 390x736 the "Your turn" label covers the creature's head in a fight; at 390x844 it does not. Owner: w14.
- The pack and one-to-one talk still open the classic green screens from the play loop. Steve: "I kinda hate changing views … One mobile screen." Owner: w10, after the evening fire.

## Second pass: everything identified, with an owner (2026-12-23 evening)

Steve, verbatim: "Continue all as recommended" and "Address all gaps identified".
Player findings are lettered as in evidence/2026-12-23/blind-study-1/VERDICTS.md.
Finished work gathers on `lead/next`; `lead/live-merge` stays frozen until it ships.

| What | Owner | State |
|---|---|---|
| A false "gave nothing"; empty counter card | w11 | on lead/next |
| Evening fire form; talk every evening; day's cost on the button (D1, Y) | w10 | on lead/next, proof pending |
| Contests in the place screen; label over the creature's head | w14 | on lead/next, proof pending |
| B1 B2 B3 D2 D3 F G H J M3 M4 M5 M6 Q R S V X: what the screen says | w11 | assigned |
| E I K N O P U W, and A's listeners: what the world does | w15 | assigned |
| L M1 M2, hearing of the Table in the world | w15 | assigned |
| C, pack and one-to-one talk in the play loop's look | w10 | mock-up made |
| First power never felt (p3); villagers' idle magic; six unused fight abilities | w6 | building |
| Empty wild after day 70; truce at the Table; run length; missing goal bands (proposals) | w5 | measuring |
| Hunger only food mends; greed by sight; famine tribute | w8 | measuring |
| Unvisited villages feed themselves | w10 | measuring |
| Ability goal's scoring; other goals with the same fault | w9 | building |
| Final boss reach; ammunition, six unwired foods, C17 signals | w14 | next |
| How villagers decide: one choice nothing rewrites | w12 | audit running |
| Veterans hunting by signs | w13 | measuring |
| Fun laws rerun; empty catches; analyzers reading gzipped files | w13 | after the above |
| Blind study 2, four new players on the fixed opening | lead | after the fixes |
