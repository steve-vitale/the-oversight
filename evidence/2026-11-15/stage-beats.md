# Stage beats: every progression is more than a banner (lane F, 2026-11-15)

Steve, verbatim: "The game should last 80-120 days on average ... Make sure
each progression is more than just a banner, it's new objectives, gameplay,
and monsters." / "progressively more difficult to survive. Winning should
be tough."

## What changed

Commit 5c98ed79c (engine) and the reference-bot commit after it.

| Stage | Objective (headliner) | Gameplay (choice at Haven) | Monsters / threat |
|---|---|---|---|
| System wake (d8) | wave-1 headliner, 1,500 kcal crate | watch-fire (roam −1) / give them a show (roam +1, prize ×2) | calibration flyers cohort |
| Arc II (d9) | top-wave headliner | open the gate (embrace, roam +1) / keep the gate (defiance, roam −1) | unfaced wave-1 cohort |
| Wave 2 (d9) | wave-2 headliner, 2,500 | hold the treeline (1,500 kcal, roam −1) / send hunters (2nd headliner) | all 13 wave-2 predators |
| Ladder Village (d5) | wave-1 headliner | send it downriver (foodShared) / keep it close | small-fauna cohort |
| Ladder Regional (d11) | top-wave headliner | send grain (2,000 kcal) / send scouts (2nd headliner) | disease vectors, kite |
| Arc III (d13) | top-wave headliner | drill (2nd headliner) / trade on the name (roam −1) | wave-2 apex cohort |
| Ladder National (d17) | top-wave headliner | protectors (2,500 kcal) / a power (roam +1, prize ×2) | wave-3 cohort |
| Wave 3 (d25) | wave-3 headliner, 4,000 | burn the thicket (2,000 kcal, roam −1) / mark and hunt (prize ×2) | all 9 wave-3 |
| Rank regional (d36) | top-wave headliner | patrol the roads / let them come (2nd headliner) | wave-3 cohort |
| Wave 4 (d34) | wave-4 headliner, 6,000 (veterans) | war council (2nd headliner) / close the gates | all 9 wave-4 |
| Arc IV = seat earned (d38) | top-wave headliner + **season's ledger said aloud** | shield the region / make them fear Haven / court the cameras (ledger dims the doors read) | wave-4 cohort |
| Rank national (d67) | top-wave headliner, 7,000 | champion / steward | wave-4 cohort |
| Rank global, Watchers (d68) | top-wave headliner, 8,000 | spectacle / the truth (exposed) | wave-4 cohort |
| Wave 5 (d84) | wave-5 headliner, 10,000 | go off-script / fight for the finale | wave-5 Producers (underused: rerun, timeslot, spoiler, network_note) |
| Wave 6 THE LONG NIGHT (new rung) | network mast headliner, 15,000 | dig in / break the siege | network masts and limbs roam wild |
| Table set (d90) | last-call headliner + **each door's reads with the run's numbers** | (the seat itself) | — |

Headliner left past its deadline: it walks toward Haven a tile a dawn and
can join the next raid. Cohort: half of roaming top-ups for 14 days are
cohort kinds, unfaced first, live pool only.

Wave 6: `unlockedWave()` returns 6 when the wave-5 rung is met and the
wave-5 ledger reaches `barsPerWave[5]` (2). `network_tower`/`network_limb`
carry `wildFromWave: 6`; the finale-campaign pool filter lets them roam
from wave 6; the heart never wanders. Not touched: `winDayFloorOk`, raid or
needs tuning, Table price/bar numbers.

Reference bot: R43 answers stage choices (strong village takes the second
headliner / doubled prize; else fewer roamers; else the first it can pay);
R44 hunts a listed headliner within four nodes when fit for the field and
its wave is ≤ 3 or already killed by the village (capable's approach-and-
fight extracted as `walkAndFight`, deedHunt behaviour unchanged).

## Measurement

`scripts/stage-reach.js` (scorecard collect + first-day-per-stage), seeds
190423-190438, DAYS=150, reference + capable, 16 processes. Base = frozen
56792af23; after = the two commits. Raw: `stage-reach-base.json.gz`,
`stage-reach-after.json.gz`.

| | reference base | reference after | capable base | capable after |
|---|---|---|---|---|
| won | 15/16 | 14/16 | 16/16 | 13/16 |
| villages lost | 0 | 1 | 0 | 0 |
| sat and lost the door | 0 | 1 | 0 | 3 |
| bearer deaths / run | 1.94 | 3.38 | 0.5 | 1.0 |
| wave 5 reached (median day) | 14 (71) | 11 (84) | 4 (63) | 5 (54) |
| wave 6 reached (median day) | 0 | 6 (108) | 0 | 2 (75) |
| wave 6 faced | 0 | 3 | 0 | 0 |
| titan slain | 8 (71) | 5 (73) | 0 | 0 |
| run length median / mean | 89 / 101.4 | 86 / 89.5 | 90 / 93.7 | 91 / 92.6 |
| runs in 80-120 days | 12/16 | 13/16 | 15/16 | 16/16 |

Stage reach days barely move (the beats ride the stages; they do not gate
them). Reference, 16 runs: 324 headliners cast, 185 slain, 16 lapsed into
Haven-seekers; 677 sorties, 141 headliner fights; 210 stage choices
answered (every stage reached had its choice answered). Early headliners
(waves 1-2) are killed in 13-16 of 16 runs, mostly by villagers; wave-3/4
and late headliners are killed in 2-7 of 10-16 (they lapse or slip away).
Capable answers no choices (it does not read the panel), so its
"gameplay used" column is 0 by construction.

Reading: the game got harder in the direction Steve asked (wins 94→88% and
100→81%, bearer deaths up, first village loss on reference) and the back
half now has new monsters (wave 6 in 8/32 runs, network pieces faced in 3).
Wave 5 is **not** more reliable: reference reach fell 14→11 and later
(71→84); the added pressure slows the standing climb. Small panel (16):
treat ±3 runs as noise until a 64-seed holdout. Nothing filled day 41-90 by
the calendar: runs still end at the day-90 floor because bots sit at once.

## Not done / open

- Browser proof of the Haven panel buttons (BROWSER-PLAYTESTING.md) not run;
  node only. The block is behind try/catch and `node --check` clean.
- Balance-proof and phone-frame receipts are stale (src changed), as expected.
- Steve calls: (1) wave 6 rung on wave-5 kills vs the scaffold's "village
  that keeps refusing the table"; (2) the day-90 floor (lane A) is what ends
  runs at 90-91 — reaching the Table by progression needs that floor moved
  or the bot to keep playing the road; (3) headliner prize sizes.
