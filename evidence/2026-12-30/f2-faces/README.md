# F2: who answers Haven's call, and a neighbour's faces are its people (2026-12-29/30, field lane)

Steve: "Rivals need to play the game like any other village." Branch agent/goal-field.
Commits:
- d032bc454c: F2 without the leader's nerve line.
- aefe5dc95e: a neighbour's faces are living roster people. This is a cross-lane edit in villageAgency.js.
- 217c9571d8: the person-trust pin's tolerance window, in a test comment only.

Everything raw stayed outside the repo (D:/owtmp/goal/field-out/f2, f3, f4). `summary.json.gz` holds:
- both holdout panels, with per-seed rows (won, end, day, alive, deaths, hunger, aid, war, raids);
- the 73312 trace;
- the 35 refusal records and the roster dumps;
- the faces trace;
- the person-trust burn runs;
- the attribution reports;
- the goals-eval report.

## 1. Line 26 to line 42: the nerve line refused the calls

- Line 26, run on 2026-12-29 (9866ae3414 vs fd727ddaca): playloop wins went 0.95 to 0.83. 373 of 490 aid asks were refused by a leader's goBold nerve line.
- The trace of seed 73312 on fd727ddaca showed four calls, on days 60, 69, 76 and 83. All came by runner, at wave 4, as plain pleas (neither softened nor garbled). All went to one ally with an anxious leader and about 4 days of food, and every one was refused on nerve. The run was lost on day 88 (table-downgraded). Playloop's calls are late-wave runner calls, so the nerve line alone refused them.
- The lead's call was option (a): drop the nerve line. Who answers is now the people who would stand (villageRaidParty), less the leader, and the food on hand, with no new threshold (d032bc454c).

Line 42 compared 5a8b3cb553 with d032bc454c on capable and playloop: 150 days, seeds 73401-73464, varied landing, the same observers on both roots.

| | base | candidate |
|---|---|---|
| capable | | identical on every measure |
| playloop wins | 0.94 | 0.95 (one flip, 73426 to won) |
| playloop end day | | −6.4 |
| playloop alive at end | | −0.95 (t −2.94) |
| playloop deaths | | +0.09 (flat) |
| aid accepted / refused / no link | 470 / 22 / 11 | 383 / 52 / 11 |

- **The candidate's 52 refusals:** 35 because nobody was free to send, 7 because their food would not last the trip, and 10 from the trust and mid-crisis checks that run first.
- **The end-day drop:** −299 days come from wins arriving sooner on the 60 both-won seeds; −115 from 73426 (base reached day 239 with no end, the candidate won on day 124); +3 from the 3 seeds lost on both. No loss came sooner, and the lower alive count follows the shorter runs.

## 2. The 35 "nobody free to send" refusals were a defect

A read-only observer ran on the 7 seeds with such refusals (line 43). It is neutral: the output is byte-identical to line 42 except for foodLedger.wrapped (291 against 292), the food-ledger observer's own count of the functions it wrapped.

The 35 split as follows:

| Case | Count |
|---|---|
| Timid roster | 35 |
| Champion is the leader | 0 |
| Small plea, others willing but not sent | 0 |
| Other | 0 |

Every call was plain. In every case the list of who would stand was empty: not even the leader or the champion, though villageRaidParty always includes both.

- **Line 44, faces against roster at the first refusal:** the champion was on the roster in 0 of 7 seeds, and the leader in 3 of 7. For example, Brzezina's faces were Kira and Lucia, and neither is among its 9 people.
- **Line 45, the cause:** all 31 face sets were drawn while the village had no roster at all, by `_vaSimInner` on day 0 (25) and `_vaMakeSplinterVillage` (6). The invented-name fallback made up every name, and nothing checked them again. Separately, 9 leaders who won a succession later left or were removed and stayed leader.
- **Temperaments:** settling wanderers had none (`temperament: null`, membership.js villageGrowthTick). People who left Haven had none (undefined, migrantLands). BOLD counted them all 0.5.

The fix (aefe5dc95e, lead-approved):
- `ensureFaces` gives a village with no roster its people first (genVillageRoster), then draws faces from the living roster in roster order. The fallback is gone.
- A face who died or left is replaced at the next read by the first living person who holds no other face. The leader waits while the village's own succession is under way. The village's news records the change; nothing is narrated.
- The leader who dies in a succession is a roster person, who dies (one fewer). Claimants are the village's own people.
- A splinter's people are the ones who walked.
- Temperaments use one rule, villagePersonTemperament (migration.json villagePeople). People who leave Haven keep their own.

Proof: `scripts/test-faces-are-people.js` passes 12/0 on seeds 777030, 7 and 42. Its control is the old faces rule (a timid fire sends nobody). Seven mutants are killed: faces-* and temper-*.

Three green tests moved because the world's draws moved; no assertion was loosened:
- **send-home-away, section 3:** the medic was out on a visit of their own. The scene now puts them at Haven.
- **hoarder-interest-parity:** the villagers' meal left 500 kcal, under the payoff's 1,000 opening floor. The meal is now held neutral, as season and upkeep already were.
- **person-trust:** a two-sided ±25% snapshot, re-pinned to HUNT 17 and SEEK 19 from 24 and 27. Line 47 ran 12 burned-draw runs per tree:

| Tree | HUNT mean | HUNT range | SEEK mean | SEEK range |
|---|---|---|---|---|
| d032bc454c | 17.6 | 12-24 | 21.9 | 18-27 |
| aefe5dc95e | 17.2 | 12-22 | 19.3 | 18-22 |

## 3. Line 48: d032bc454c vs aefe5dc95e

Capable and playloop, 150 days, seeds 73401-73464, varied landing. raid-obs was added on both roots.

| | base | fix | t |
|---|---|---|---|
| playloop wins | 0.95 | 0.95 (3 flips each way) | |
| playloop end day | | +11.4 | 2.06 |
| playloop alive | | +1.09 | 1.26 |
| playloop deaths | | +0.13 | 0.5 |
| playloop hungry | | +52 | 1.5 |
| playloop synergyMax | | +14 | 2.3 |
| capable wins | 0.58 | 0.61 | 0.35 |
| capable deaths | | −0.42 | −2.58 |
| capable alive | | +0.61 | |
| capable plenty | | +5.3 | |

- **Playloop flips:** won to lost on 73416, 73420 (no end by day 280) and 73440; lost to won on 73413, 73427 and 73439.
- **The end-day rise:** mostly wins arriving later (+680 days on the 58 both-won seeds; 27 earlier, 28 later), plus 73420's +192.
- **Unchanged:** famine, Havens lost and the garden.

Playloop aid:

| | base | fix |
|---|---|---|
| accepted | 383 | 497 |
| refused: nobody free | 35 | 1 |
| refused: food | 7 | 13 |
| refused: trust or crisis | 10 | 15 |
| no link | 11 | 23 |
| accepted per answered ask | 0.88 | 0.94 |

5a8b3cb553 had 0.955 per answered ask.

Raids on Haven, from the probe's raidStats (every source):

| | base | fix |
|---|---|---|
| capable raids | 154 | 135 |
| capable raiders | 765 | 660 |
| capable breaches | 31 | 19 |
| capable Haven people killed | 6 | 2 |
| playloop raids | 18 | 25 |
| playloop breaches | 3 | 1 |
| playloop Haven people killed | 0 | 0 |

No death has cause "raid".

Village raids at the treeline (raid-obs):
- Capable staged 10 raids on the base and 7 on the fix, with a mean party of 10.5 and 10.3.
- The champion was on the roster and in the party in 4 of 10 raids on the base and 7 of 7 on the fix; the leader was on the roster in 3 of 10 and 5 of 7.
- The treeline card's look at the band (raidFight leader detection, a foe who is their leader): 5 of 18 looks on the base, 12 of 14 on the fix.
- How village raids resolve:
  - The capable bot never answers one, so it resolves itself at the next villageAgencyDaily: they take 800 kcal and go, with no fight.
  - Playloop answers through the Haven card (havenAnswer, then answerRaidDefense), and its one answer was a give.
  - Only an answer of 'fight' reaches _raidLineFight and _raidSettle. No village raid was fought on line 48.
  - raid-obs v2 now counts the unanswered resolutions. It was checked neutral on capable 73412: the output outside raidObs is identical; 3 staged, 3 unanswered, 2,400 kcal.

## 4. Goals

goals-eval on 217c9571d8 (line 49, par 6, varied landing):
- **skills-make-or-break (playloop):** misses on the screen and on the 64 confirmation seeds (residentDaysLoss 0.061, lostMore 0; met in 9.7% of resamples). It is flagged as slipped against the baseline. The confirmation numbers on all three roots (lines 50 and 51, `--goal skills-make-or-break --policies playloop --seeds 50101-50164 --no-confirm`):

| Root | residentDaysLoss | windowed cut | whole run | lostMore | Verdict |
|---|---|---|---|---|---|
| 5a8b3cb553 | 0.087 | 0.077 | 0.049 | 0 | not met |
| d032bc454c | 0.058 | 0.046 | 0.100 | 0 | not met |
| aefe5dc95e | 0.061 | 0.053 | 0.019 | 0 | not met |

  It misses on both bases, so this is a pre-existing marginal miss and not from this change (see also evidence/2026-12-28/long-villager-parity/skills-arm). It stays flagged; nothing was re-baselined.
- **food-limits (playloop):** missed on the screen and was met on the confirmation seeds, so it is not confirmed.
- **Every other verdict** is as the goals list shows today.

## Open gaps and known issues

- **F1a, F1b and F3 have node proof only.** There were no strikes, plunders, conquests or yoke weeks on any root of lines 26, 42 or 48. They are proven only by test-strike-real-fight, test-yoke-spare and the older conquest tests. This is open, not passed.
- **No village raid was fought in these holdouts.** Whether a raid party gaining its real leader and champion changes a fought raid is unmeasured.
- **inviteToParty accepts a villager who is away on a trip of their own.** It showed up in send-home-away section 3. Logged here, not fixed on this branch.
- **test-trustdeltas G1 fails on the base too** (other:checkPromises x1). It is not from this branch.
- **The comparison scripts' heldDays and raidsN columns are wrong.** heldDays reads a non-number; raidsN read the wrong key. Use the raids tables above.
