# What else needs a revamp like the garden (2026-12-15)

Steve: "Revamp garden entirely. What else needs a similar revamp? We need evals
on entire game to ensure our goals aren't slipping. Do not game evals. Tests
mean nothing without mutation proof."

The garden needed a revamp because the work never reached a harvest. Over
16 runs × 90 days, the ordinary garden (no gardening magic) gave 2 harvests
for the reference bot and none for the play-loop bot, at every yield from ×1
to ×8. Garden magic was the only thing that made gardens pay, and only the
player cast it. The same test (does the work reach the outcome it is for?)
finds four more systems in that state. The worst is listed first.

## 1. Food: villagers do not eat from the pantry (ledger C14, question Q26)

`burn3.js`, 4 seeds × 2 bots × 60 days (`villager-meals.jsonl`):

| bot | kcal a villager eats a day | from the pantry | days the full-pantry rule is on |
|---|---|---|---|
| reference | 1,853-1,935 | 1.8-6.1% | 75-88% |
| play loop | 1,803-1,872 | 1.4-4.8% | 70-92% |

Each villager feeds themself first from `villagerDayProduction`: a number
from occupation, grit and season, with no item, weight or haul behind it
(`villagerMealDay`: "THEY FEED THEMSELVES FIRST: what they catch never sees
the pantry"). The pantry only loses the player's meal, about 1,000 kcal a
day. It reads 40-50 days of fresh food, so `prodThrottleEngaged` sends forage,
fish and garden duty to wood, water and stone most days. Real hauls, gardens
and fishing fill a pantry nobody eats from. Food bites only at the end: the
land thins (difficulty curve, season), the pantry empties around day 50, and
the run ends in the scattering. Steve's words this goes against: "We can't
get away from having actual items that add weight and go in an inventory, to
be processed back at home. Food should be one of the biggest limiters".

## 2. Other havens: raids every 4-6 days, and no way to settle them in the play loop (C7, Q27)

`raids.js`, 6 seeds × 2 bots × 90 days, ordinary garden (`raids.jsonl`):
9-22 commons raids a run, trampling beds 0-11 times. Raids answer our crews
foraging shared ground. `villageTerritory`/`villageDeal` (split, tribute,
threaten) settle it, but only from the classic village card. The play loop's
Visit walks to a village and offers nothing there. Neither bot ever makes a
deal.

Garden calibration with neighbours settled (`garden-calibrate.js --settled`;
it never writes a yield):

| yield | reference: garden/forage per work-day | play loop |
|---|---|---|
| ×1 | 0.16 (8 harvests) | 0.89 (22 harvests) |
| ×2 | 0.28 | 1.69 |
| ×8 | 1.20 | 7.74 |

With raids possible, no yield up to ×8 passes for either bot (best 0.19 and
0.67, 2-4 harvests). The raids, not the yield, decide the garden.

## 3. System abilities do not make or break a run (C15)

90-day goals eval before the revamp (`../goals-eval/before90`): stripping every
System ability leaves the reference bot's Haven 0.44 residents better off, and
costs the play loop 1.25. Stripping human skills costs 2.25 and 3. Villagers
cast 14% of the action abilities they hold for 5+ days. Under the reference
bot, 31 held abilities are never cast by a villager, among them green_thumb,
green_whisper, iron_stomach and mending_hands.

## 4. Personality does not shape selfishness (C6, Q25)

Same eval: generous villagers do 0.80× (reference) and 0.98× (play loop) the
work for Haven that selfish ones do. The goal is ≥ 1.15×.

## 5. Villagers grow in the classic game but not in the play loop (C6, C13)

Same eval: 90% of villagers gain a level or ability under the reference bot;
55% under the play loop.

## The revamp itself slips two goals

Against the pre-revamp baseline, the 90-day goals eval flags
`skills-make-or-break`, `abilities-make-or-break` and `run-length` (84.6 → 74.1
days, reference bot); see `../goals-eval/README.md`. On 32 holdout seeds the run-length drop holds: −8.5
days, SE 3.8 (`../goals-eval/run-length-holdout`). Half of it is the ripe-bed
rule feeding a pantry that already reads full, which is finding 1 again: in
this economy, more food in the pantry makes Haven produce less.

## Smaller, from telemetry (16 runs × 60 days, paths audit)

Traps and snares nearly never fire. No crafting or trade from the play loop.
The play-loop bot eats 69 times against the reference bot's 1,898.

## Files

- `burn3.js`, `raids.js`: the measuring scripts (shared harness, run from the repo root).
- `villager-meals.jsonl`, `raids.jsonl`: their output.
