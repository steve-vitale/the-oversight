# Two blind spots in the bots: the first-knack sheet and the neighbours (w9, 2026-12-23)

Base: lead/live-merge 63d2385897. Bot and test work only; no game rule
changed. Seeds: development seeds 76001-76032 (census) and 76101-76132
(paired goals). Nothing was tuned on the goal seeds 5001-5016 or the
confirmation seeds 50101-50164; the before arm's goals-eval also ran its
standard long panel (capable, 5001-5008, 200 days), which is measurement only
and is not reported here.

## 1. The play-loop bot answers the first-knack sheet

`scripts/policies/playloop.js` presses the sheet when `knackDue()` holds, in
upkeep and daily. The edit is small and local to the sheet. It picks from
`liveKnackChoices()` with `scripts/policies/knack-sheet.js`, which reads only
what the sheet shows (each choice's name and description, never its id). The
reader weighs:

| need | words it looks for | weight |
|---|---|---|
| food from the beds | beds, plants, grow, cultivate | 3 |
| a gut that holds | stomach, gut, eat, "lay you flat" | 2 |
| finding water or prey | water, smell, nose, find | 2 |
| healing | wounds, heal, close | 1 |
| animals | animals, beasts | 1 |
| night | dark, night, movement | 1 |

A stated payoff (a number on the line) adds one. Ties go to the first choice
on the sheet: no coin, no roll.

- **Test:** `scripts/test-playloop-knack.js` (quick).
  - The failing control is `PL_NOKNACK=1`: the sheet stays unanswered.
  - With the bot, a real seed's sheet is answered, is no longer due, and a
    second press does nothing.
- **Mutants:** `playloop-knack-sheet-unanswered` and
  `knack-sheet-reader-blind-to-food`. Both killed.

## 2. A diplomacy bot: how often each neighbour verb is used

`scripts/policies/diplomacy.js` is the play loop plus a diplomat. It reads
only what the player sees: the Haven gathering rows, the evening asks and a
neighbour's card at its fire.

- **Courting.** At a neighbour's fire it studies once, and shares 700 kcal
  when the pantry holds 8 or more days.
- **Leagues.** It proposes a covenant to a village that thinks well of Haven
  while it holds fewer than two, then trade. One proposal an evening, and the
  same village at most once a fortnight.
- **War parties.** It musters against a cold neighbour, or against one that is
  not warm when the pantry is under 2 days. It does this only when Haven is
  larger than them, and at most once a month.
- **Envoys.**
  - Tribute: it pays when a week of tribute still leaves 6 days of food.
  - War parties: it asks terms first, then plunders when hungry, strikes when
    strong, and otherwise withdraws.
  - Links: it sends help when the roster is 6 or more.
- **Raises.** It declines a villager's raise once it already heads a
  neighbour.

Test: `scripts/test-policy-diplomacy.js` (quick, 30 checks). It has stub
screens for every rule, controls through the play loop's own gatherings, and
a real seed. Five mutants were added; all killed.

### The census: 32 seeds 76001-76032, 120 days, varied landing

Each cell is calls / calls that landed, over all 32 runs.

| verb | playloop | capable | diplomacy |
|---|---|---|---|
| proposeCovenant (league) | 7/7 (6 runs) | 0 | 13/13 (10 runs) |
| proposeTrade (route) | 0 | 0 | 3/3 (2 runs) |
| raidVillage (muster) | 0 | 0 | 9/9 (6 runs) |
| answerRaid (war party asks) | 0 | 0 | 9/9 |
| roadsPlunder | 0 | 0 | 3/3 |
| studyVillageCodex | 0 | 0 | 70/70 |
| villageShareFood | 0 | 0 | 74/74 |
| proposeLink (underling) | 119/117 | 122/121 | 105/101 |
| answerAccord | 83 | 112 | 89 |
| tendLink | 1001 | 1865 | 1072 |
| answerRivalDemand (tribute) | 0 | 0 | 0 |
| answerDefenseCall | 0 | 0 | 0 |
| answerTradeCall | 0 | 0 | 0 |
| sowFeud | 0 | 0 | 0 |

Links held at the end of the runs:

- playloop: 132 underlings, 7 covenants.
- capable: 121 underlings.
- diplomacy: 118 underlings, 11 covenants, 3 trade routes, 4 villages
  conquered.

The play loop takes every villager's raise, so it binds most neighbours as
underlings and leaves few for leagues. The diplomacy bot declined 16 raises
and accepted 4.

### The verbs still at zero

- **Rival tribute (answerRivalDemand): a gate.** No envoy ever asked. The
  demand needs a domination-road rival at stage 2 or more that ranks above
  Haven's peak and knows Haven. The rival roads seen in the census were
  cooperation 148, chaos 10 and domination 6, and none qualified.
- **Defense and trade calls: gates.** A defense call needs the link's
  `warOath`, and a trade call needs `chartered`. Both come from the national
  rung's answers ('pact', 'sign'), which no 120-day run reached.
- **sowFeud: the bot.** It was not asked to sow feuds, and it does not.

Raw output stayed on D:/owtmp/w9/dipl. The summary is
`diplomacy-census.jsonl.gz`: one row a run, holding the verb counts, links,
the bot's own tallies and the rival roads.

## 3. The phone-fixes browser proof on the full list

`scripts/test-phone-fixes-browser.js` is on the full list (tag `slow`).

- It finds playwright (PLAYWRIGHT, then `require`, then the npx cache) and a
  browser (CHROME, then the newest cached chromium headless shell). It then
  runs `scripts/phone-fixes-browser.js` into a temp folder.
- When no browser starts, it prints an explicit SKIP naming the two mutants
  left unchecked, and exits 0.
- `phone-line-open-uncapped` and `arrival-playloop-render-unmarked` now name
  this wrapper. Both are killed through it, with 58/58 browser checks in about
  70 s.
- The SKIP path was checked with no browser reachable.

## 4. Goals before and after the knack answer (32 seeds 76101-76132)

Trimmed at the coordinator's call. The before arm (`PL_NOKNACK=1`, the sheet
left unanswered) had finished 366 of its 392 runs when it was stopped. The
after arm reran the same seeds. Both arms used the same tree (fa35a4c4e1),
which has the old goals arithmetic.

- **Seeds.** The first 32 seeds of 76101-76164 with every playloop arm
  finished: 76101-76132.
- **Goals.** All 14 goals the play loop is judged on. run-length (the
  capable long panel) and dark-side-tempts (capable only) are left out.
- **Landing and length.** Varied landing, 90 days.

Paired goals, playloop (before -> after):

| goal | before | after |
|---|---|---|
| food-limits | met: gain -0.021, lostSaved 3 | met: gain 0.068, lostSaved 4 |
| food-solution-power | missed: Spearman -0.093 | missed: 0.083 |
| skills-make-or-break | met: loss 0.006, lostMore 4 | **missed**: loss -0.016, lostMore -2 |
| abilities-make-or-break | missed: loss 0.005, lostMore 2 | missed: loss -0.072, lostMore 1 |
| abilities-used | missed: player 0.909, villagers 0.833 | missed: player 0.733, villagers 0.889 |
| builds-gained | met: 10 of 10 paths | met: 10 of 10 |
| villagers-own-paths | met: grew 0.980 | met: grew 0.951 |
| selfishness-by-personality | met: ratio 1.509 | met: ratio 1.487 |
| gardens-worth-it | met: ratio 4.73 | met: ratio 5.66 |
| info-both-ways | met: heard / told per 10 days 28.2 / 29.1 | met: 26.3 / 26.6 |
| waves, pressure, rivals, food-decisions | unknown (bands unset) | unknown |

The none arm (the plain game), 32 runs a side:

| | before | after |
|---|---|---|
| Havens lost | 3 | 4 |
| runs won | 14 | 14 |
| mean alive at the end | 16.5 | 15.4 |
| mean resident-days | 1,104 | 1,025 |
| mean deaths | 3.9 | 4.1 |
| mean last game day | 123.4 | 114.3 |

Paired by seed, the after arm had more resident-days on 11 seeds and fewer
on 21.

Knacks held by the player in the none arm:

| knack | before | after |
|---|---|---|
| green_whisper | 9 | 20 |
| iron_stomach | 3 | 11 |
| bloodhound | 4 | 9 |
| night_eyes | 10 | 12 |
| beast_calm | 6 | 7 |
| the_touch | 3 | 3 |

The before arm holds knacks too: the sheet is not the only way to one.

How to read this:
- **The old arithmetic is in these figures.** This tree predates the
  goal-scoring fix, and the play loop wins 14 runs of 32. So the
  resident-day figures carry the early-win fault (evidence/2026-12-23/goal-scoring).
- **The arithmetic cannot be redone on these runs.** The probe here records
  no residentsByDay, so they cannot be windowed.
- **Shorter runs are partly the same fault.** The after arm's runs end about
  nine game days sooner with the same number of wins. That alone lowers its
  whole-run resident-days.
- **The skills slip is a lost-runs swing.** Its lostMore moves from 4 to -2,
  which on 32 seeds is a swing of a few Havens, within noise. It is not
  confirmed on a holdout.

Files: `knack-ab-runs.jsonl.gz` has one row per run (both sides: the end,
alive, resident-days, hungry, deaths, the knacks held), and
`knack-ab-goals.json.gz` has both sides' goal metrics. The raw runs are on
D:/owtmp/w9/ab32.
