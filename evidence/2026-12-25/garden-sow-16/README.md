# Garden sow 16: terms (w8, 2026-12-25)

Committed before the first run. The lead approved these terms on
2026-12-25, with the additions marked (lead). Read once, at the end.

## Question

Does letting residents sow (green trade, garden magic or learned rows),
with real seed and the keeper takeover, harm Haven, and do the beds pay
the way Steve said they should?

## Arms

- **Base:** lead/next a48c962dad.
- **Candidate:** agent/w8-garden-sow. Its src equals ad2d42bed1 (commit
  1a2f4bd8a4 for sowing and seed, ad2d42bed1 for the keeper takeover).
  5dc32199f3 on top changes only tests and mutants.
- **One frozen root,** patched between arms, then verify.py: zero
  undeclared differences. The declared files are the observer and
  scripts/policies/competent.js.

## Bots and observer

- **Bots:** playloop and capable-answers. Both arms use these files:

  | File | Blob | Source |
  |---|---|---|
  | competent.js | 2c1dced9ac | lead/next 0d272b881e, with w16's modField fix d8cf487cba (lead) |
  | playloop.js | 133f14d749 | identical in base and candidate |
  | capable.js | 8c70d57904 | identical in base and candidate |
  | capable-answers.js | e745305774 | identical in base and candidate |

  The lead/next competent.js also carries the ask-card staffing. That
  code is gated on Game.askFoodRead, which a48c962dad does not have, so
  in both arms it plays the old crew. Only the modField fix acts.
- **Observer:** gsprobe2.js, blob 48e403202a. It is hprobe10 (blob
  3fe30d09c7) plus a read-only bed ledger.
- **Neutrality, before any arm:** gsprobe2 against hprobe10 on seed
  79801, both bots, on the candidate root, with the bot files above.
  Every shared field must be identical, or nothing runs.

## Runs

- Seeds 87801-87816 (checked unspent; not goal seeds).
- 120 days, SIM_LANDING=varied.
- 64 runs, 2 at a time.

## Report order

1. **Exposure first,** per bot and arm:
   - beds sown by residents, split by the reason they may sow (green
     trade, garden magic, learned rows) and by seed source (gathered,
     own store, pantry);
   - runs with at least one resident-sown bed;
   - keeper asks and their answers (kept, handed over).

   Thin means fewer than 8 runs per bot with a resident-sown bed in the
   candidate. If it is thin, the report says so and stops: no verdict
   and no forced set.
2. **Harm, the standing rule and the only one that decides:** either
   bot showing a paired 95% interval wholly on the bad side for
   shared-window resident-days or lost Havens. Lost Havens are also
   reported both ways, and days 1-30 separately.
3. **The beds, split by whether the sower has garden magic** (lead).
   For each group:
   - beds sown;
   - kcal out (plotYieldKcal at each harvest), net of seed kcal;
   - person-days in;
   - net kcal per person-day, set against a day's foraging. Two
     yardsticks are used: the game's own (workFood.kcalPerPart x 3), and
     the same person's measured forage kcal per day in that run, where
     they foraged at all. Harvests that had magic help (gardenHarvestOrigin
     assisted) are counted per bed, whoever sowed it.

   Person-days in counts:
   - sow labour and seed-gathering labour;
   - harvest labour;
   - the rest of each keeper garden day, split over the sown beds;
   - the player's garden ticks (384 to a day).

   Steve's words are the test for these lines: "Growing things without
   garden magic should be basically pointless" and "Gardens need to be
   worth it if they're going to take that long". So two cases are
   findings to report: a plain sower's bed paying as well as foraging,
   and a magic sower's bed that does not pay.
4. **Winter, separately** (lead). Any bed sown or harvested in winter
   (season id 'winter') is a fault, not a result, when it has neither
   garden magic nor a greenhouse. For a sown bed that means the sower
   has no magic and the bed is not under glass. For a harvest it means
   the harvest was not assisted and the bed is not under glass. Each
   fault is listed by run, day and bed.
5. **Garden food:**
   - kcal into the pantry and into the player's own pack;
   - garden kcal as a share of Haven's need (heads x 2000 x days).
6. **Cost:** residents' days given up for the garden, as person-days
   and as the forage kcal those days stood for.
7. **Reported, not verdicts:**
   - deaths;
   - pantry nights (median and lowest);
   - the player's own sows;
   - seed kcal taken from the pantry.

Items 3 to 7 are reported lines, not new pass marks (lead).

## Label

Normal play, not a prepared scene: it shows how often residents sow in
practice.

## Result (read once, 2026-12-26): thin, so no verdict

All 64 runs finished (seeds 87801-87816, both bots, both arms). The
neutrality check passed before any arm: gsprobe2 against hprobe10 on
seed 79801 was identical on every shared field for both bots. Both roots
were verified by verify.py. Raw runs are on D:/owtmp/w8/gs16/out;
`summary.json.gz` holds each run's end, its garden block and its bed
ledger.

Exposure (residents' beds; the player's own beds are counted apart):

| Arm | Bot | Runs with a resident-sown bed | Resident beds | With garden magic | Seed: gathered / pantry | Keeper asks (handed over) | Player beds |
|---|---|---|---|---|---|---|---|
| base | playloop | 2 | 5 | 3 | old pantry path: 5 | 0 | 107 |
| base | capable-answers | 2 | 5 | 1 | old pantry path: 5 | 0 | 25 |
| cand | playloop | 8 | 25 | 21 | 17 / 8 | 11 (7) | 66 |
| cand | capable-answers | **4** | 12 | 12 | 9 / 3 | 2 (2) | 26 |

By the terms, fewer than 8 candidate runs with a resident-sown bed for a
bot is thin. capable-answers has 4, so this set is **thin: no verdict and
no forced set**. Items 2 to 7 are not read.

What the ledger shows without making a verdict:

- The probe records whether the sower had garden magic, but not the
  other two reasons a resident may sow (green trade, learned rows). The
  terms asked for that split and the ledger cannot give it.
- Winter faults: every fault in both arms is a **player** sow in winter
  with neither garden magic nor glass (base 2 and 10, cand 13 and 9). No
  resident sowed or harvested a bed in winter without magic or glass.
  These player sows are what the cold rule (agent/w8-seed-winter,
  seed/winter 16) refuses. This branch predates that rule.
