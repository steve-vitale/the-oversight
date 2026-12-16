# Loot panel (ledger C9), 2026-12-16

Steve 2026-12-15: "Yes some loot items should refill, others are first come
first serve is my instinct but might need to be simulated."

Written before the run.

Classes (src/js/lootClaims.js): rooms of a ruin or building (searchRoom),
found caches and wrecks (landmarks cache/wreck), a den's hoard (landmark lair
once its guardian is gone).

Arms (scripts/loot-panel.js): off (nobody takes, nothing refills: the game
before C9, a reference), first (every class first come), refill_rooms,
refill_caches, refill_hoard (that class refills after its refillDays, the rest
first come). Take rates and refill days are the marked fallbacks.

Seeds 31101-31116 (16 matched, non-goal), policies playloop and capable, 90
days, `node scripts/loot-panel.js run --days 90 --par 2`.

Decision rule: a class refills when, against `first` on the same seeds, on
BOTH policies, its refill arm
1. costs no survival or community: runs lost (the bearer dead or Haven fallen)
   no more than 1 seed worse of 16; days played no shorter by more than 5 on
   average; residents alive at the end no lower by more than 0.5 on average;
2. costs no resources: pantry days at the end no lower by more than 1;
3. is played: the bearer takes a refilled spot of that class again in at
   least 4 of 16 seeds;
4. is not a chore: one spot of that class taken 3+ times by the bearer in no
   more than 4 of 16 seeds ("Decisions, not chores").
Otherwise the class stays first come, first served.

Amended before the final run (2026-12-16): a first, aborted run (32 results,
discarded: the play-loop bot changed under it) showed the play-loop bot's
runs mostly end with Haven fallen (villageLost) well before day 90, with the
bearer alive, so "bearer deaths" became "runs lost" and days played was
added. The thresholds are unchanged.

## Result (judge: `node scripts/loot-panel.js judge evidence/2026-12-16/loot-panel`)

160 runs (5 arms x 2 policies x 16 seeds), results.jsonl. Means per arm:

| policy | arm | runs lost | days played | residents | taken by others (rooms/caches/hoard) | bearer re-took a refilled spot (seeds) | chore seeds |
|---|---|---|---|---|---|---|---|
| playloop | off | 16 | 71.4 | 15.5 | 0/0/0 | - | - |
| playloop | first | 14 | 73.1 | 17.6 | 1.0/1.1/0.06 | - | - |
| playloop | refill_rooms | 15 | 79.6 | 16.0 | 0/1.0/0.13 | rooms 0 | 0 |
| playloop | refill_caches | 14 | 82.1 | 14.5 | 1.0/0/0.06 | caches 13 | caches 9 |
| playloop | refill_hoard | 14 | 77.8 | 17.6 | 1.0/1.1/0 | hoard 6 | hoard 3 |
| capable | off | 13 | 77.4 | 9.3 | 0/0/0 | - | - |
| capable | first | 10 | 83.7 | 8.4 | 1.0/1.4/0 | - | - |
| capable | refill_rooms | 10 | 82.4 | 8.8 | 0/1.4/0 | rooms 0 | 0 |
| capable | refill_caches | 13 | 78.1 | 9.6 | 1.0/0/0 | caches 0 | 0 |
| capable | refill_hoard | 10 | 83.7 | 8.4 | 1.0/1.4/0 | hoard 0 | 0 |

Verdict: **every class stays first come, first served.**
- rooms: nobody re-searched a refilled room on either policy (0/16, needs 4).
- caches: the play-loop bot did re-take refilled caches (13/16 seeds) but one
  cache became a chore (taken 3+ times) in 9/16 seeds; on capable, refill
  cost 3 more lost runs and 5.6 days played.
- hoard: re-taken in 6/16 play-loop seeds but 0/16 on capable.

Caveats, recorded honestly: end pantry days are 0 at the median in every
arm (most runs end with Haven fallen) and the means are dominated by single
seeds that reach the 999 cap, so the pantry criterion carries no signal and
the verdict rests on the play, chore and lost-run criteria. Other havens
reach a spot first about once per run per class at the fallback rates; the
rates and refill days stay marked fallbacks in src/data/early-variety.json.
