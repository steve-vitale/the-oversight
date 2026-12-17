# The vassal road, played by a bot (2026-12-16)

Agent decision Q24: build a vassal-road bot so bowing to a neighbour is
played in simulation. `scripts/policies/reference-vassal.js` (the reference
bot on the vassal road; registered in sweep-compare as reference-vassal).
Run: `node scripts/vassal-road-coverage.js --from 63001 --n 16 --days 150
--par 2` (one child per seed; what the bow brought is read from the engine's
own records: hierarchyState links and notes, primaryDemand calls, the
Binding). Haven raids at the new chanceScale 0.25.

## First run: the road never opened

0 proposals in 16 runs (an earlier copy of this coverage also read the bot's
counters from a ctx the harness never used; fixed). Diagnosis on two seeds:
the court found a first accord (`state.pendingAccord`) waiting every day,
and an unanswered accord blocks every new proposal. The bot now answers it
first, as a player would on the same screen (a gift when the pantry carries
it, else Haven's face at their fire). Mutant vassal-bot-accord-blocks.

## Coverage (16 seeds, 150 days)

| what | how often |
|---|---|
| runs where Haven bowed | 13 of 16 (first bond on day 33.5 on average) |
| proposals / counters | 34 / 8 (4 accepted, 4 walked) |
| weeks of tribute paid / unpaid / short | 212 / 30 / 0 (1,248,500 kcal) |
| days in arrears | 3 |
| the primary's calls fired | 36: tribute 20, counsel 9, aid 7 |
| answered by the bot itself | 2 (the rest by the engine's delegate, hierarchy.js `_answermailDriveDaily`, before the bot's turn; not counted separately) |
| realm defense / trade calls | 0 / 0 (none fired) |
| bonds broken / switched primary | 4 / 6 |
| Binding bar met / Binding staged / answered | 2 / 2 / swear 2 |
| headships declined (a neighbour asking Haven to lead) | 430 |
| run ends | over 9, alive at 150 days 2, famine 3, last bearer 2 |
| mean end day | 113.9 |

Fired: the bond, weekly tribute, the primary's tribute, counsel and aid
calls, counters, switching primary, broken bonds, the Binding (swear).
Never fired: a realm defense call, a realm trade call, serving (not
swearing) at the Binding.

Does it work? The road is now played end to end, up to the Binding in 2 of
16 runs. Not measured here: whether bowing helps or hurts a run against the
plain reference bot on the same seeds (a sweep-compare head-to-head).
