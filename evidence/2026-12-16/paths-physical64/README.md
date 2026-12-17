# A physical build at the Table: 64 holdout seeds (w10, 2026-12-16)

Question (coordinator, from canon: "reachable by competent non-god play"):
a physical build (no System magic, never a god) must be a real way to win.
Give the physical policy a successor that also stays physical, then measure
physical winnability on 64 non-goal holdout seeds; if it still loses by a
point at the Table, say where its points go.

Run from a frozen copy of agent/w10 at d1c9a9704 (the bots read the bar
before choosing a door, commit 6de28261b), Node v24.13.0, 41 minutes:

```
node scripts/paths-win.js --cases physical --seeds 27101-27164 --days 250 --par 2 --out <D: scratch>
```

`runs.jsonl.gz` holds the 64 rows and `summary.json` is the tool's own summary.
The raw output stays on D:.

## A physical successor cannot exist under the current rules

Succession is the village's choice: on the bearer's death the trust-top
villager becomes the bearer, with their own abilities (ledger.js
playerDeath). The rules give no heir or named successor, and an ability cannot
be shed. A probe over seeds 27004, 27010 and 27101 recorded every villager's
magic each day. Every villager held at least one System ability by day 10 to 15
(zero magic-free villagers after that), so the village never has a magic-free
person to choose. A physical successor would need a rule change, and that is
Steve's call (see questions). The bot cannot make one.

## Result

| | runs |
|---|---|
| seeds | 64 (27101-27164, none of them goal seeds) |
| the Haven won the Table (any bearer) | 53/64 |
| the first, physical bearer was still the bearer at the end | 7/64 |
| ... of them won | **4/7** (feared, beloved x2, witness) |
| ... of them lost at the Table | 3/7 |
| first bearer replaced (died) | 57/64, median day 34 (quartiles 19 and 47) |
| wins after a succession (the successor holds magic) | 49 |

The physical road is winnable: 4 of the 7 physical bearers who reached
the end won. It is rare because the first bearer usually dies, not because
the Table shuts it out. The death rate is the same on every arm. In the
2026-12-16 16-seed table (evidence/2026-12-16/paths), the first bearer was
replaced in 10-15 of 16 runs on every case, at median day 30-43. Physical was
13/16 at median day 39. Bearer deaths over all bearers in these 64 runs:
a stranger 56, the wild 49, dehydration 20, sickness 6, starvation 6, the
coalition arena 5, the night 4, the arena 2, the expedition 2, lockjaw 1.

## Where the physical bearer's points go (the three losses)

| seed | door | main read | open | have | bar | short by |
|---|---|---|---|---|---|---|
| 27109 | indispensable/light | leverage | 8 | 20 | 21 | 1 |
| 27129 | indispensable/light | leverage | 8 | 20 | 21 | 1 |
| 27134 | beloved/light | audience | 4 | 15 | 19 | 4 |

Climb at the door (have minus price) for a physical bearer:

| door | physical climbs | all bearers, median |
|---|---|---|
| feared | 9 | 11 |
| beloved | 11, 13, 11 | 13 |
| indispensable | 12, 12 | 14 |
| witness | 10 | 14 |

With no magic, the bearer climbs about two points less than the median on
each door. Indispensable loses its two points in leverage (the bar is 21; the
climb from a price of 8 stops at 20). On 27134 the bar reading changed the
door from witness to beloved (barPicks `path:witness>path:beloved`). Beloved
opened at a price of 4, too low to carry. The bar term scored that margin as 0,
not as a loss: 4 + 15 - 19 = 0, with the all-bearer climb. The two indispensable
picks had a margin of 3 by the table the bot reads (8 + 16 - 21) and lost by one.
The bot reads one climb table for everyone. It does not know a magic-free
bearer climbs less. Seven door choices in the 64 runs changed because of the
bar. All 64 Table rows are in `runs.jsonl.gz` (`closes`, `barChanged`, `barPicks`).

Not changed: the climb table is per door, measured on all bearers
(scripts/policies/capable.js DOOR_CLIMB). A separate magic-free table would
fit 7 runs. That is too few to set numbers, so it is left for a larger panel.
