# Why foraged food fell when Haven raids became rare (2026-12-16)

Coordinator (2026-12-16): "capable's FORAGED food per day fell from 957 to
720 with rare raids. Raids shouldn't change foraging. Find why (who forages,
duty assignment, people alive, carrying?) on non-goal seeds and fix it if
it's a defect."

## What the 957 → 720 was

The goals eval's capable plain arm (`../goals-eval/{before,after}/runs.jsonl.gz`,
read only, nothing tuned on them): the pantry's "Foraged food" per run-day,
945 → 709. Split into its parts:

| capable, plain arm, 24 runs | before (raids as they were) | after (rare) |
|---|---|---|
| forage trips per run-day | 1.08 | 0.82 |
| kcal per trip-day (what a trip brings) | 825 | 818 |
| resident villagers per run-day | 9.97 | 9.93 |

What a trip brings did not change, and the same number of people were
there. Fewer trips went out.

## The same on screening seeds

`scripts/forage-raid-probe.js` reads every villager forage trip as it comes
home (the hook the goals probe counts), with the ground, the planned and
real length and who went, and once a day the stores, who is out foraging
and who is alive. `scripts/forage-raid-measure.js` runs it on matched seeds
61001-61016, capable, 90 days (summary in `summary.json.gz`, raw on D:).
Code at 2b926a298.

| | raids as they were (scale 1) | rare (0.25) |
|---|---|---|
| raids | 103 | 42 |
| forage trips per run-day | 1.14 | 0.94 |
| kcal per trip-day | 799 | 808 |
| foraged kcal per run-day | 728 | 598 |
| alive at day 90 | 4 | 1 |
| mean end day | 76.2 | 77.7 |

Stores and foragers out, by fortnight (mean over runs):

| day | scale 1: stores / out foraging | 0.25: stores / out foraging |
|---|---|---|
| 30-44 | 99k / 0.48 | 92k / 0.45 |
| 45-59 | 35k / 1.44 | 51k / 1.10 |
| 60-74 | 8k / 2.20 | 24k / 1.58 |
| 75-89 | 6k / 2.39 | 3k / 2.14 |

Hurt or cut-short trips: 4 and 3 in 1,472 (scale 1), 2 and 1 in 1,162: not
the cause. Monsters on the map by fortnight: alike in both.

## Why

Villagers go foraging when the food is nearly gone, not before. In the
objective lottery (villager-objectives.js) FORAGE is a choice only when the
believed stores are under 4,000 kcal (an absolute number: about a fifth of
a day for eleven people), when that villager is hungry (hunger over 50), or
on the field track's own need; the duty ad (villager-brain.js
dutyBelievedNeeds) has the same 4,000 kcal gate and a 3-day test; widening
that test to 7 days (experiment `h7`, SIM_MUTANT) gave identical runs, so it
is not what starts foraging. Raids sacked the stores (rout pantryTake,
gorging lingerers), so the bins ran low and people got hungry about two
weeks sooner, and foraging started sooner. With raids rare the stores last
longer, nobody forages until they are nearly empty, and then two or three
foragers at about 800 kcal a trip-day cannot catch up with 20,000 kcal a
day. Raids do not change foraging itself; they change when a reactive
village starts foraging.

## Is it a defect, and was it fixed?

What a trip brings, who goes and how far are unchanged, so nothing in the
raid change broke foraging. The reactive gate is a foresight gap that the
raids used to hide. I tried one fix as an experiment (SIM_MUTANT
`forage-percap.mutant.json`: the 4,000 kcal gates read per two mouths, so
eleven people start at about a day of food):

| | scale 1 | scale 1 + per-capita gate | 0.25 | 0.25 + per-capita gate |
|---|---|---|---|---|
| alive at day 90 | 4 | 5 | 1 | 4 |
| trips per run-day | 1.14 | 0.99 | 0.94 | 1.08 |
| foraged kcal per run-day | 728 | 622 | 598 | 680 |

The stores and foragers by fortnight barely move: by the time stores are
under a day, people are already hungry and going. The effect is inside the
noise of 16 runs, so it is not shipped. Hunger, not the stores gate, starts
most foraging. The fix this needs is foresight (forage while there are
still days of food), and that is the same famine knife-edge w7 and w9 found
on the capable goal seeds. It belongs with w9's food work, measured once
after that lands.

## Adopted parties starving (bookkeeping check)

Three adoptions at scale 1, one at 0.25 with the per-capita gate:

| seed | their stores at adoption (with the party's) | new stores | mouths | days of food | lived after | hungry streak from |
|---|---|---|---|---|---|---|
| 61002 | 80,220 | 80,000 | 14 | 2.9 | 4 | day 60 |
| 61003 | 114,290 | 114,000 | 14 | 4.1 | 32 | day 60 |
| 61004 | 84,313 | 84,000 | 10 | 4.2 | 14 | day 55 |

The bookkeeping holds. The receiving haven's stores, the party's carried
food and anything laid down at the ask are all counted once, as 400 kcal
measures (betrayal.js adoptJoinedVillage drops under 400 kcal of remainder).
The test "what the party still carried went into the new stores" proves
this.

The hunger is real, and it comes from where the far record meets the full
sim. A neighbour off-screen keeps at most 4 days of food (game.js
catchUpSim caps stores at 8,000 kcal a mouth) and lives on its land plus
"ranging, traps, and work the sim doesn't map" covering about 60% of its
need. Once adopted, it is fed only by what its people do on the map. They
are new persons with no tracks or place knowledge, and they forage under
the same late gate. So an adopted haven starts with 3-4 days of food and
loses the 60% it never had to work for. That is a design question (see the
report), not a bookkeeping bug.
