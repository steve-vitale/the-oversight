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

## Status, checked 2026-12-24 (w11)

Every claim below was checked against git or the code at lead/next e8b94fc349, which contains 9714f30663. A finding counts as done only if its commit is in lead/next. A branch that exists does not make it done. Agent branches are those under refs/heads/agent/.

The states are:
- done (commit)
- built, waiting (branch, and what it waits on)
- being worked on (who)
- waiting on Steve
- nobody has it

### The ten gaps

| # | Gap | State |
|---|---|---|
| 1 | Simulating a person | Done: the screen-only playtest tool f0b00955ed and blind study 1 f0799dc536. Blind study 2 (the lead's) has no evidence yet. |
| 2 | Villagers | Being worked on by w12. Open branches: agent/w12-fillers2 (the 64's pass rule written, 12-24), agent/w12-mind-audit, agent/w12-ground-memory, agent/w12-hauls. agent/w12-honest-hunt failed its holdout and merges nothing. |
| 3 | Abilities and builds | Partly done: gifts outside fights e266271a6a, a villager's gift grows adfb0332a4, ability XP 8b187a5d60. Being worked on by w6 in agent/w6-gifts-eat, -felt-levels, -passive-deepen, -villager-choice, -same-price, -near-death, -calm and -pack-leftovers. Nothing shows the two ability goals are met yet. |
| 4 | Pressure over time | Goal bands done (70aecb10bf). Built, waiting: agent/w5-pressure (dens no longer close the wild, no truce while the seat waits, two crises). It waits on its holdout, which moved to 89421-89484. |
| 5 | Player's part in survival | Being worked on by w5: agent/w5-asked-forage (the ask card counts a day by the work), with its 64 registered. |
| 6 | Other villages | The diplomacy bot is done (3d8c2dfde6). Unvisited villages feeding themselves is built, waiting: agent/w10-unvisited-food, evidence that few get in. Being worked on by w10: agent/w10-far-days and agent/w10-joining. w10's note (12-24): "Unvisited villages feeding themselves (agent/w10-unvisited-food, 7342a89bfd) does not merge on its own. It comes in with agent/w10-far-days and is judged on the far-days 64 (74701-74764, sto vs far, both on 2db618d08d) under the terms already committed. The join card's 20-nights reserve refusal and the capable bot's missing push are w10's, to be written up after the joining arms. Nothing is built for them yet, and the bot is not changed during the running comparison." |
| 7 | Contests | Done: d5d5280939, 643e007993, 89b30c10da. |
| 8 | Final boss | Done: the road and the heart in the place screen 67c2067caa (via 080997f2fc); the march can be won be49c1bf26. agent/w14-network-next is an older copy of 67c2067caa. |
| 9 | Loot | Done: 912d4e4107 and 7fae69b076. Ledger C17 is "done". |
| 10 | Exposition | Blind study 1's findings are done (see below). Nothing new is measured until blind study 2. |

### Phone findings and the second pass

| What | State |
|---|---|
| "Your turn" label over the creature at 736 | Done: c2d5988288. |
| Pack and one-to-one talk in classic screens (C) | Done: 5eb53e04bb. |
| A: false "gave nothing"; the listeners | Done: 8644b32a66; listeners 92353e61f6. |
| D1, Y: evening fire, talk every evening, the cost on the button | Done: 30fdfc45ea, 06fb2b3ceb. B2/T (answers in full) went in with 06fb2b3ceb. |
| B1 | Done: 724e62d479. |
| B3 | Done: 76f7342eb7. |
| D2, D3 | Done: a4050b5881. |
| F, J, M5, Q, R, S, V | Done: 19f2add5ea. |
| G1, G2 | Done: a610cfe18f. |
| H | Done: 212f17f08f. |
| M3, M4, M6, X, the told comma | Done: 9dc1bf75d8. |
| E, I, K, P/W, U | Done: 98e6179853 (w15 items 1-5). |
| N (raw meat at night) | Done: 7252f34a5a. |
| O | Done: 55f95ee13e. |
| L | Done: b451045449. |
| M1 | Done: c80daaf7cd. |
| M2 | Done: a7b0546904. |
| Hearing of the Table in the world | Done: aa453e9a1a. Nothing names the Table before it is set: e8b94fc349. |
| First power felt (p3) | Done: d3fa54b9a4. agent/w6-abilities (d92aff63cc) is an older open copy. |
| Villagers' idle magic | Done: e266271a6a. |
| Six unused fight abilities | Nobody has it. No commit or evidence names them since 12-22. |
| Empty wild after day 70; truce at the Table; run length | Built, waiting: agent/w5-pressure, on the 89421-89484 holdout. |
| Missing goal bands | Done: 70aecb10bf. |
| Hunger only food mends; greed by sight | Built, failed its holdout. agent/w8-hunger: capable-answers lost about 21 resident-days a run on 79301-79364, so it does not merge. Its cause, the bearer's endless half ration, is being worked on in agent/w8-bearer-meal-492 (6003a0b28c, 70e1278568). |
| Famine tribute (w8) | Nobody has it. No w8 commit names it. |
| Ability goal's scoring | Done: e24880d44b. |
| Ammunition, six unwired foods, C17 | Done: 912d4e4107; C17 done. |
| How villagers decide | Being worked on by w12 (see gap 2). |
| Veterans hunting by signs | Done: abc1040b40. |
| Empty catches | Done: 2d00df7b30. |
| Analyzers reading gzipped files | Done: the test is on lead/next. It passes once the evidence it reads is checked out. |
| Fun laws rerun | Nobody has it. No commit since 12-20. |
| Blind study 2 | The lead's. Not started (no evidence). |

### OPEN-QUESTIONS still waiting on Steve

Steve's 2026-12-23 "Continue all as recommended" may already cover these. The file still marks them as his:
- Armored solo fights: bark armor and a spear beat a Highbeam Deer 96% of the time. Keep it, and make the tests say what is true?
- Famine and the careful player: the capable bot loses 3 of 64 Havens to famine (38 in the reference game). Should food hit careful play harder?
- "Back by midday": the clock stays at dawn after a trip until the fire. Should the trip move the clock, or should the wording change?
- Taste: rivals almost never beat Haven up the rungs.
- Taste: courting never fires in play (0 in 64 runs).

### ROADMAP known issues (section 3)

Still open, nobody has it:
- Name cultures without a fem list: 28 of 35 in nameCultures.json, with no fem key.
- validate-data.js still calls spec.endsWith unguarded. I did not run it; the machine is overloaded.
- Lifeseed grammar.
- A monster-naming vote can count double.
- Origins content.
- The 13 illegible sprite words.
- Villagers' "where are we" knowledge.
- The "where" topic crowding.
- The job-skills 64-seed balance check.
- goodGear measurement coverage.
- Noncombat prize cadence.
- The world map's close-button box.
- Voice closers and story offers in the 319-conversation sample.
- The Journal's wrong-label entry (Cattail named Dandelion).

Done:
- Legacy 30-HP combat entries are gone from encounters/party/justice (43498d1b93, 10-19).
- The offline installer and mobile actions are recorded there as repaired.

Being worked on: the load-flaky and off-list tests are w16's (agent/w16-quarantine, agent/w16-day-moot).

Waiting on Steve or a human:
- A human listen for sounds.
- Physical-device receipts for the three playable favours.

### Owners given out by the lead (2026-12-24, after the status above)

| Nobody-has item | Owner |
|---|---|
| Six unused fight abilities | w14 |
| Famine tribute | w8 |
| Origins content; villagers' "where are we" knowledge and the "where" topic | w10 |
| Job background-skills balance check; noncombat prize cadence and goodGear coverage | w12 |
| Fun laws rerun | lead, on the frozen tree |
| Name lists, Lifeseed grammar, the Journal's wrong-label entry, validate-data.js | w11 (branch a) |
| The monster-naming vote counting double | w11 (branch b) |
| World map close button, the 13 sprites with unreadable words | w11 (branch c) |
| Offers that say Yes and never tell the story | w11 (branch d) |

The lead's decisions on the "waiting on Steve" rows. These are agent decisions, logged as the lead's and not as Steve's words:
- Armored solo fights: keep. Steve asked for strong builds to be reported, not cut, so this one goes on the broken-builds list. The two tests change to say what is true (w11).
- Famine and the careful player: no special penalty. The food fixes in flight change the number, so it is re-measured on the frozen tree and taken to Steve then.
- "Back by midday": the wording changes to say what is true; the clock stays as it is (w11, with branch c).
- Rivals up the rungs: stays Steve's (taste).
- Courting, 0 in 64: first find out why it never fires, with counts at each step. No number changes yet (w11, after branch d).
- Needs a person (sounds, physical-phone receipts): stays Steve's.

### Open: Beast Calm finds no herd in the Amazon (w13, 2026-12-26)

Herd Dream (Beast Calm's turn) fired only in east_asia in the herd 16 (evidence/2026-12-26/beast-calm-herd/). In the Amazon the herd is met, but Beast Calm's holders there are a vet, a fisherman and a teacher, and their work keeps them off the hunt. That is a question of people and work, not of data.
Tried and not merged: a lean that tilts Beast Calm holders toward hunting (agent/w13-beast-calm-lean, evidence/2026-12-26/beast-calm-lean/). It caused no measurable hunt-share change, +1.0 points [-4.4, +6.2]. The Amazon cohort was unchanged. Pronghorn and warthog now carry herd marks (agent/w13-herd-data), which is the data side. Their effect on play is unmeasured until the final measures.
The gap stays open, with no owner and nothing being built. Agent decision (lead), not Steve's words.
