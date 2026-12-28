# Haven's food ledger, and what hunger does to people (C14, field lane, 2026-12-28)

This is read-only work, on the lead's order after the bisect. No game code
changed.

**Runs.** Non-goal seeds 71001-71016: the play-loop bot, the none arm, 90
days, varied landing. HEAD is 851c3bc5d0, run as a `git archive` snapshot
outside the repo.

**Instruments.** Two observers were added to the snapshot's goals-probe
(three hook lines):

- `food-ledger-obs.js`: every kcal into and out of Haven's pantry.
  - Each Game function whose source touches the pantry is wrapped, and its
    own move is counted, with its children's moves left out.
  - Food stocked through stockPantry is named by its source and by the
    function that called it.
  - Villagers' own stores are counted by their own verbs.
  - Hunger's effects are counted per sampled resident-day.
  - The residual (what no wrapped function accounts for) is under 1% of the
    flow in every run.
- `meal-why.js`: for each resident's day of eating, whether it reached their
  need, and if not, why.

Each run was done once under SIM-LOCK, one at a time. Raw output is in
D:/owtmp/goal/field-out/ledger. The summary is `ledger-summary.json.gz`, and
`final.js` is the reader.

**Which runs count.** Five runs had a Hoarder's Interest holder (71004,
71007, 71008, 71009, 71011) and are left out of the ledger. The other 11 are
the runs with no holder. 71012 is the one Haven that was lost early: three
sampled days, the bins bare, its people starving.

## 1. Food in and out, the 11 runs with no Hoarder holder

**In:**

| Source | kcal (all 11) | Share | Per-run median |
|---|---|---|---|
| **Garden** (beds the bearer harvests, `harvestGarden`, 8.1M; keepers' assigned harvests, 11.2M) | 19,356k | **48.1%** | 2,213k |
| **Villagers' own food trips** (`npcNodeTravel`: residents' own trips out, brought home) | 13,830k | **34.4%** | 1,166k |
| Assigned duty (forage, fish, hunt asked of them) | 2,855k | 7.1% | 156k |
| Counter: carcasses made food | 1,363k | 3.4% | 100k |
| The bearer's pack put down at Haven | 1,014k | 2.5% | 40k |
| Links, trade, contests | 883k | 2.2% | 58k |
| The bearer's expedition hauls | 520k | 1.3% | 26k |
| Aid, gifts, quests | 26k | 0.1% | 2k |

**Out:**

| Sink | kcal (all 11) | Share | Per-run median |
|---|---|---|---|
| Residents' meals (`villagerMealDay`) | 20,557k | 57.5% | 1,849k |
| Packed for trips away (`packKcal`) | 4,650k | 13.0% | 242k |
| Spoilage (`sweepSpoiled`) | 3,415k | 9.6% | 22k (a few runs rot most of it) |
| The bearer's meal | 2,419k | 6.8% | 214k |
| Raids and theft | 1,332k | 3.7% | 5k (one run lost 1.16M) |
| Titan camp | 811k | 2.3% | 43k |
| Given or paid out (begs, aid, deals, bonds) | 681k | 1.9% | 70k |
| Feeding (Feed it) | 559k | 1.6% | 60k |
| Departures (`ownStoreOnLeave`, from own stores) | under 1% | | |

**Time to the cap.**

- The first sampled game day at 95% or more of the cap had a median of day
  25 (15 to 31 in the won runs).
- The cap itself grows from 150k to about 759k with storage.
- In a typical run, inflow of about 4.0M kcal is about 1.8 times the
  residents' need. That need is roughly 11 people x about 100 days x about
  2,000 kcal, or 2.2M.
- Per run:

  | Seed | Cap day | Sampled days at cap | End pantry / end cap |
  |---|---|---|---|
  | 71002 | 28 | 27 of 64 | 743k / 759k |
  | 71016 | 15 | 39 of 55 | 750k / 759k |
  | 71015 | 25 | 2 of 63 | 682k / 759k |

**Which source overflows the bins.** Two sources, both through people:

- **the garden**: half of all food, most of it beds the bearer harvests;
- **residents' own food trips**: a third.

Assigned duty, hunts and trade are small beside them. Spoilage and raids are
the only real sinks besides eating, and they are uneven between runs.

## 2. What hunger does to people

### What the code does

**A resident's hunger** is a meter (`npcNeeds.hunger`, 0-100).

- It rises by 25-39 a day in `villagerMealDay`, and by more during work
  ticks.
- It eases by up to 70 times what they ate over their need. So a resident
  who works and eats fully can still sit above 70.
- Above 70:
  - their mood reads "hungry" and their dominant need is hunger;
  - they may ask the bearer for food (a 0.3 chance);
  - their petition lean drops by 6;
  - a theft or food charge against them is judged more leniently;
  - in a party, betrayal intent rises (above 80: +25).
- At 80 or more: their food-powered verbs and abilities are refused (godverbs
  `canPay`).
- If they ate less than their due, their paid gifts "lie still"
  (`settleGifts`).
- If they ate under 60% of their due: `hurtFromStarvation` takes 8 HP, and
  "went to sleep hungry" may be said.
- **What hunger never touches:**
  - work output: no assignment's yield reads hunger (`resolveOneAssignment`,
    `villagerDayProduction`);
  - trust;
  - a resident's mind to leave.

**A hungry Haven** means the shared bins have run out, or nearly. Haven
counts it when the bins finish a night empty (`hungryDays`), or when
`foodSupports` shows a shortfall with fewer pantry days than the migration
rule's line. This is where the strong effects live:

- the famine clock that scatters Haven;
- the trust bar for walking out rises, so low-trust residents leave more
  readily (`_havenStrain().hungry` in `migrationDaily`);
- keepers bring out their kept food by who they are (`hungerShareTick`,
  hungry_haven_share);
- newcomers stay away;
- relief votes, betrayal and corruption weights;
- the strangers' "desperate" read.

### How often each fires (11 runs with no holder, 9,314 sampled resident-days)

| Effect | Count |
|---|---|
| Hunger over 70 (mood "hungry", dominant need) | 2,372 resident-days (25%); mood "hungry" 2,196 |
| Hunger 80 or more (their abilities refused) | 1,325 resident-days (14%) |
| Gifts lie still (ate below due by any amount) | 6,321 meals |
| `hurtFromStarvation` | 53 (42 in 71012, the Haven that was lost) |
| Haven's bins finished a night empty | 1 night (71012) |
| Keepers bring out kept food (`hungerShareTick` level 1 / 2 / 3) | 73 / 8 / 1 times (28.8k kcal) |
| Residents who left Haven | 28, of whom 3 were hungry when last seen |
| Residents who died | 8, of whom 1 was hungry when last seen |

**Why residents are "hungry" with full bins** (`meal-why.js`; 71002, 71005,
71013 and 71016, all with food in the bins on every short day):

- 63-80% of days, a resident ate their full need;
- 4-23% of days they were away and ate from their pack;
- 9-24% of days they ate short by a mean of 174-235 kcal. Mostly the pantry
  draw came back short of what was asked, since whole pieces are taken
  rounded down (`pantryDraw` round 'floor1').
- Fasting gorgers were under 1%.

So the meter's high readings come from work ticks and small rounding
shortfalls, not from food Haven lacks.

## The finding

- The original game has strong consequences of hunger for people: leaving,
  keepers sharing, scattering, desperation. All of them wait on a Haven whose
  bins run short.
- With the garden and residents' own trips bringing in about 1.8 times what
  Haven eats, and the bins at the cap from about day 25, those consequences
  never fire. That is one empty night in 11 runs, in the one Haven that was
  lost.
- What does fire is the personal meter. It reads high on 25% of
  resident-days even when people are fed, and at 80 it refuses their
  abilities. But it has no hand in work, trust or leaving.
- So the people the Table depends on never feel a short Haven, because there
  isn't one.
