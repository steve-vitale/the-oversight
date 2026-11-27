# Loss model (lane E): what loss means, 2026-11-15

Steve, verbatim: "Village loss is true loss. Player death is a sad slap on the
wrist. You can join a new village as a player and then that village is the new
story. If the player dies when not a part of a village, they also permadeath.
Sounds like a good achievement to give." Also: "Just sad winners of a messed up
game."

Code: commit 9cbb76e5f (base claude/phase0-truth-20261114 at 56792af23).
Proof: `scripts/godpath/test-loss-model.js` (57 checks; seeds default, 7, 42;
failing control C removes the villageless check and the exile's old village
hands the Codex on again). `check.js --quick`: 378 passed, 3 failed (the three
proof-freshness checks that go stale on src changes).

## Audit of behaviour before the change

| Situation | Before | After |
|---|---|---|
| Home bearer dies, villagers alive | mantle passes (most-trusted) | unchanged |
| Last bearer dies, no villagers | village lost, run over, wiped | unchanged; `state.runEnd` why `last-bearer` |
| Famine scattering / extinction | village lost, run over, wiped | unchanged; why `scattered` / `extinct` |
| Exiled / drifting / founding bearer dies | mantle passed to a villager of the village that exiled them (docket reset) | permadeath: run over, not won, not village-lost, wiped, `lone-death` |
| Bearer on probation abroad dies | join released; mantle from the old (exiling) village | permadeath (`why: probation`) |
| Voted in abroad (`joinedVillage`, no probation) | foreign village is a population count; `state.village` stays the old village; heirs are the exilers | foreign village becomes `state.village` (adoptJoinedVillage): people hydrated as real persons, stores, home tile; old village archived with `closedOut` |
| Nomad road death | nomad-drive wrap: mantle inside the party; empty party ends road `wiped` | unchanged (party is its own people) |
| Founded haven, founder alone dies | village lost | unchanged |
| Table rock bottom (every door lost) | `tableSettle` result `rockbottom`, legend recorded as `died` by the wipe hook | `sad-winners` ending: legend, achievement, end-screen copy; still not a win |
| Bearer alive, every NPC dead | bearer is on the roster, so extinction does not fire; run continues alone | unchanged (a village of one until that bearer dies) |

Joining a foreign village is possible only as an exile (village card offers
petition when `s.exiled`), at their fire, with room; 14 days probation; vote at
trust >= 15.

## Measurement (16 seeds 190423-190438, 150 days, reference/capable/competent)

Same harness and policies for both roots (frozen copies of 56792af23 and
9cbb76e5f); end reasons read with `Game.runEndReason()` (baseline lacks it, so
baseline reasons are derived from harness flags and `tableResult`).

| Policy | Before | After |
|---|---|---|
| reference | won 15, running at cap 1 | table-won 8, lone-death 7, running at cap 1 |
| capable | won 16 | table-won 15, lone-death 1 |
| competent | won 8, village-lost 5, downgraded 3 | table-won 8, village-lost 4, downgraded 2, lone-death 2 |

Every lone death was an exiled bearer (`why: exiled`), none rejoined
(adoptions 0: no bot petitions or founds). Probe (seeds 190434, 190432,
190425, reference): every exile was the freeloader vote (`freeloadVote` from
`villageEats`, no crimes), on days 32, 67 and 57. Before this change the
exile's death handed the Codex back to the village that voted them out, so
the run went on and usually won.

Reading: the rule now makes exile a real near-loss for bots that never
petition. The win-rate drop is real but comes from two things to look at
separately: (1) good-faith bots get voted out as freeloaders (reference 8/16
exiled at the end), and (2) no bot answers exile. Neither was changed here.

Raw: scratchpad laneE-before.json / laneE-after.json (not in the repo).
