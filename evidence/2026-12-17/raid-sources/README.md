# Raids from known sources; applications with reasons; the scatter carry (2026-12-17)

Correction, 2026-12-24 (w5): "villager deaths within 2 days of a raid" here count slain monsters. People only, counted again from the saved runs (D:/owtmp/w8/rev/out): 88, 144, 118 and 58 before; 3, 3, 0 and 0 after (published 252, 428, 301 and 206; 4, 5, 0 and 0).

Round 6 of the sense review (coordinator, w8). Steve approved the raid design
(STEVE-ANSWERS, commits 1df93b887 / 6b851af34) and added on 2026-12-17:
"ver few things in this should be 'dice3 driven". Outcomes come from causes.

## What changed

| item | commit | what |
|---|---|---|
| 1 applications | c45beeb4f | A neighbour adult applies when their own reasons have built up: famine or trouble at home, a partner at Haven, people from their village at Haven, Haven's name as their village knows it, times how restless they are (a leaky stock per person, filled each day, fading; no roll). Nomads and seekers come off the finite road. A thinned village takes a settler from the road, never someone from nowhere. |
| 2 `_migFace` | c45beeb4f | The applicant is the roster person (`faceId`). Accepted, exactly they leave their village, with their name, age and temperament; dead or gone, they do not come. |
| 3 scatter carry | 809f2cd8a | Each runner grabs what a person can carry (`scatter.carryKcal` 8,000; a wounded runner half), never more than was left in Haven's stores. Was a flat 1,200 kcal a head whatever the pantry held. |
| 4 adoption peril | 809f2cd8a | `scatterPeril`: what the party knows of a fire (a great beast near it on ground the bearer has seen, famine or short food, a feud) goes in its outlook; fires with known peril sort last, the scatter-seek bot reads the same order. Nothing unknown is shown. |
| 5 raids | 5fa1f8025 | `raidSources.js`: villages and monster dens carry a resolve to raid (leaky stock), pushed by hunger, grudge, greed or a den's hunger and aggression, times who leads and who would carry spears (temperaments), against how weak Haven looks (able people at home, wall, watch). Rumour, then scouts at Haven's edge (the evening "Coming for Haven" card), then the raid, at least 2 days apart. A headliner nobody killed claims ground and grows a brood (one more mouth each `broodGrowDays` 10, 3 up to 8). No raid roll anywhere: havenRaidTick and awayRaidTick roll nothing and spawn nothing; the grudge raid's 4% daily roll and the famine 30% roll are gone; villageGrowthTick wanderers from nothing are gone. Hold weighs Haven's able people at home; a fight is fought blow by blow. Raiders standing at dawn go back to their den. Raiders still never know where a successor is. |
| den ground | a05ac2b82 | A den's brood binds only on the ground around its head, never on its head's own tile, and raiders standing at dawn go back to their own tiles (`raidHome`). |
| held place | df0789d58 | heldAlert reads the place's live holder: a lapsed headliner that claimed ground on a held place hid the holder and the held actions threw (seen on world seed 610010). |
| tests | 25d966544 | `scripts/godpath/test-raid-sources.js` (now 44 checks) and `K.raidDen`; 20 tests updated to set up the cause instead of a roll; test-raidtrigger-20261014 quarantined (it instruments the deleted static raid rule). |

## Measurement

Driver: the reviewers' haven/village census driver (`D:/owtmp/review/haven/drive.js`,
playloop, 90 days, arm nostanddown), the same seeds before and after.
Before = root 6b851af34; after = agent/w8 src at a05ac2b82 (the den fix below). No goal seeds.
"Raids launched after rumour and scouts" counts the sources' launches: every raid
that arrived in an after run had been preceded by a rumour and a scouting;
there is no other way to raid now. Checks are what the play-loop bot chose on
the "Coming for Haven" card. Raw runs stay on D: (`D:/owtmp/w8/rev/out`).

## Results

Raid deaths are counted as deaths on the raid's night, and as villager deaths
within 2 days of any raid. "Havens lost" is every run where Haven ended,
whatever the cause.


### haven 9201-9211

| | before | after |
|---|---|---|
| runs | 11 | 11 |
| applications a run | 58.64 | 6.18 |
| joined a run | 32.73 | 4.09 |
| peak people at Haven | 33.91 | 17.36 |
| neighbours emptied | 6/38 | 2/43 |
| raids a run (all kinds) | 4.73 | 0.09 |
|   on Haven | 47 | 1 |
|   on a village (defence asked) | 5 | 0 |
| runs with no raid | 0 | 10 |
| raids launched after rumour and scouts | 0 | 1 |
| deaths on a raid night (per raid) | 3.31 | 4 |
| villager deaths within 2 days of a raid | 252 | 4 |
| Havens lost | 7 | 2 |
| mean end day | 91.55 | 114.64 |
| scattered / adopted | 4 / 4 | 0 / 0 |
| rumours / scoutings | 0 / 0 | 21 / 6 |
| away hunts by a den | 0 | 74 |
| checks (hunt / watch / let / food / ally) | 0 / 0 / 0 / 0 / 0 | 16 / 1 / 4 / 0 / 0 |

### villagers 7101-7116

| | before | after |
|---|---|---|
| runs | 16 | 16 |
| applications a run | 55.19 | 2.88 |
| joined a run | 29.38 | 2.06 |
| peak people at Haven | 33.13 | 14.5 |
| neighbours emptied | 4/51 | 2/57 |
| raids a run (all kinds) | 4.63 | 0.44 |
|   on Haven | 67 | 7 |
|   on a village (defence asked) | 7 | 0 |
| runs with no raid | 0 | 12 |
| raids launched after rumour and scouts | 0 | 8 |
| deaths on a raid night (per raid) | 4.08 | 0.29 |
| villager deaths within 2 days of a raid | 428 | 5 |
| Havens lost | 9 | 2 |
| mean end day | 92.88 | 123.06 |
| scattered / adopted | 5 / 5 | 0 / 0 |
| rumours / scoutings | 0 / 0 | 51 / 22 |
| away hunts by a den | 0 | 82 |
| checks (hunt / watch / let / food / ally) | 0 / 0 / 0 / 0 / 0 | 46 / 6 / 5 / 0 / 0 |

### world 610001-610016

| | before | after |
|---|---|---|
| runs | 16 | 16 |
| applications a run | 50.5 | 4.25 |
| joined a run | 25.69 | 3.38 |
| peak people at Haven | 30.19 | 14.69 |
| neighbours emptied | 1/53 | 2/64 |
| raids a run (all kinds) | 3.88 | 0.06 |
|   on Haven | 58 | 1 |
|   on a village (defence asked) | 4 | 0 |
| runs with no raid | 0 | 15 |
| raids launched after rumour and scouts | 0 | 1 |
| deaths on a raid night (per raid) | 3.42 | 0 |
| villager deaths within 2 days of a raid | 301 | 0 |
| Havens lost | 4 | 0 |
| mean end day | 85.69 | 86.31 |
| scattered / adopted | 6 / 6 | 0 / 0 |
| rumours / scoutings | 0 / 0 | 21 / 8 |
| away hunts by a den | 0 | 56 |
| checks (hunt / watch / let / food / ally) | 0 / 0 / 0 / 0 / 0 | 21 / 3 / 2 / 0 / 0 |

### world varied 610101-610110

| | before | after |
|---|---|---|
| runs | 10 | 10 |
| applications a run | 52.2 | 2.5 |
| joined a run | 29.1 | 1.6 |
| peak people at Haven | 34.1 | 15.2 |
| neighbours emptied | 1/36 | 1/41 |
| raids a run (all kinds) | 4.3 | 0.1 |
|   on Haven | 38 | 1 |
|   on a village (defence asked) | 5 | 0 |
| runs with no raid | 0 | 9 |
| raids launched after rumour and scouts | 0 | 2 |
| deaths on a raid night (per raid) | 3.91 | 0 |
| villager deaths within 2 days of a raid | 206 | 0 |
| Havens lost | 2 | 1 |
| mean end day | 83 | 83.6 |
| scattered / adopted | 2 / 1 | 0 / 0 |
| rumours / scoutings | 0 / 0 | 7 / 5 |
| away hunts by a den | 0 | 7 |
| checks (hunt / watch / let / food / ally) | 0 / 0 / 0 / 0 / 0 | 9 / 2 / 0 / 0 / 0 |

Raids over all four panels: 231 before, 10 after. Application causes after
(haven, villagers, world, varied): famine 39/29/45/22, partner at Haven
29/14/23/3, Haven's name 0/2/0/0, ties 0/1/0/0.

After the change, sources launched 12 raids, all from monster dens, and every one
was warned first by a rumour and then scouts. 10 reached Haven. No village raided
a hale Haven; that is an open question for Steve (docs/OPEN-QUESTIONS.md).

## Brood growth (calibration)

Seeds 63001-63008, playloop, 90 days. These are not goal seeds and not reviewer
seeds.

| setting | den raids a run |
|---|---|
| no growth (brood stays 3) | 0.25 |
| one more each 5 days | 1 (3 runs) |
| one more each 10 days (shipped) | 1.13 |
| one more each 20 days | 1 (2 runs) |

With no growth a den rarely gathers enough to come, so a headliner left alive
was no threat. 10 days was the setting that raided in most runs while staying
at about one raid a run.

## Where the warning shows (phone)

- Rumours (🗣 / 🐾), scouts (👁) and commons torches (🔥) arrive as Haven news
  lines (`sayHavenNews`), in the message line under the board.
- From the scouts stage, the evening "Coming for Haven" card in `havenAsks`
  names the source and offers: Send food, Offer an alliance, Keep a double
  watch, Hunt the den, or Let it come.
- None of this was proven in a browser this round. A phone-frame receipt is
  still owed.

## Known failures that predate this work

- test-gorgedrive-20261014 and test-predation-instrument-20261014, on seed 7.
- test-real-fights-20261008 ("the table is dead: resolveWildMonsterEncounter
  calls fieldFight"). It fails on the base too.
- controller-census belongs to w10.

## Files

- `summary.json.gz`: per-panel aggregates (before = base, after = tip2) and the
  calibration.
- Raw per-seed runs stay on D: (`D:/owtmp/w8/rev/out`, `D:/owtmp/w8/rev/cal`).

## Goals eval (final tree, c9323d506)

Run: `node scripts/goals-eval.js --par 2`. It screened 11 goals on the 16 goal
seeds (136 runs) and confirmed on the 64 confirmation seeds (192 runs). It
exited 0 with no confirmed slip. Raw output is in `D:/owtmp/w8/goals-r7`.

Three goals, all for playloop, missed on the screen but were met in the
baseline:

- **food-solution-power:** spearman -0.24 on the screen, 0.28 on the
  confirmation seeds. That still misses, and so does the confirmation baseline,
  so it is not a slip.
- **skills-make-or-break:** met on the confirmation seeds (96.4% of
  resamples).
- **abilities-make-or-break:** met on the confirmation seeds (99.4% of
  resamples).

Three more goals miss on the screen, but the baseline misses them too:
abilities-used and selfishness-by-personality (both bots), and
food-solution-power (capable). Everything else is met.

An earlier screen on the stale round 6 tree (before the den fix) was stopped
and is superseded by this run.
