# sim-partystart-confirm-b — PARTYSTART confirm: expedition companions fight from round 1

**Run:** fleshout-loop-b-20261128T1345Z, axis winnability-chain, lever loop B
**Verdict: ENABLE-GO** — the confirm passes every frozen bar, including the
deaths hard guardrail. The lever may be enabled (flag on by default) — see
the G1 caveat in §7 first: the guardrail passes by 0.7 on the pooled rate,
and the balanced panel's per-seed-mean definition shows a clearer
regression signal. Enablement is earned on the frozen bar; the deaths cost
is right at the edge and must be watched on the next band, not assumed away.
**Branch:** `sim-partystart-confirm-b` — worktree
`~/workspace/worktrees/sim-partystart-confirm-b` (coordinator merges; never
pushed by this worker)
**Prereg:** `evidence/2026-11-28/sim-partystart-confirm-b-prereg.md`
(commit `30fae7957`, frozen before any judged sim)
**Anchor:** `00c545f4b6c3` for both legs. Seeds 112701–112716 (fresh band,
verified against all 1205 prior preregs). Horizon 150d, death-aware.
Policies: competent verbatim, sha
`1884c8852d38170e0e99078a279e867496e27605fdcadbd3c2a42c07a54d4bb0`.
Substrate env: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1`; after leg adds `PARTYSTART=1`.
Measurement only — no game-code change in this arm (lever already on
master, commit `f18990a8b`).

## 1. The lever, in plain words

When a villager launched an expedition to hunt a wave-4 monster, their
companions started the fight *elsewhere* — the leader fought alone for
the first rounds, and companions only ran in when the leader shouted for
help. With PARTYSTART on, the companions who launched together fight
together from round 1 — they are already at the door when the fight
starts. That is the whole change: one flag at the single expedition call
site (`src/js/villager-agency.js:931`), reusing the existing proven
"already at the door" path. The pilot (8 seeds) found damage ×3.00 on a
paired mean the pilot's own metric review showed was composition-sensitive
(honest size +22–46%), 3 line-crossings, 0 kills, and a deaths cost of
+13/run. This confirm re-judges on a fresh 16-seed band with the honest
metrics: median damage, kills per exposure, and a frozen deaths guardrail.

## 2. Before / after — the numbers

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 51 | 52 |
| Fought (≥1 round) | 29 | 20 |
| Evades (0 rounds, spotted and avoided) | 22 | 32 |
| Wave-4 kills | 0 | **1** |
| Kills per exposure (kills / fought) | 0.000 | **0.050** |
| Fights at/above the ~111 kill line | 0 | 3 |
| **D1 — MEDIAN party dpr** | **34.75** | **76.66 (×2.21)** |
| Paired mean party dpr (diagnostic only) | 27.20 | 72.20 (×2.65) |
| Overall mean dpr (all fought rows) | 33.13 | 81.41 (×2.46) |
| Winnable flees (race says the party could have won) | 0 | 2 (share 0.118) |
| Fights ended by lead death | 6 | 1 |
| Instrument errors | 0 | 0 |

**D1 (primary, frozen): PASS.** Median after ≥ median before × 1.15;
measured ×2.21.
**K1 (primary outcome, frozen): PASS.** After-leg kills ≥ 1 (measured 1)
AND kills-per-exposure after (0.050) > before (0.000).
**G1 (HARD guardrail, frozen): PASS.** Deaths/run 87.13 → 94.88
(+7.75 ≤ +15); pooled deaths/100d 63.5 → 70.8 (+7.3 ≤ +8).
**D2 (kill-line diagnostic, frozen): PASS.** After-leg line-crossings 3 ≥ 2.
**W0 (instrument validity): PASS.** All 20 after-leg fought rows with
allies show `allyFromStart: true`; all before-leg rows show false.
**W1 (pool floor): PASS.** Before fought 29 ≥ 3, after fought 20 ≥ 3.

### Wall numbers

| | Before | After |
| --- | --- | --- |
| National scale | 0/16 | 0/16 |
| Full-seat wins | 0/16 | 0/16 |
| Reached wave 4 | 16/16 | 16/16 |
| Reached wave 5 | 7/16 | 6/16 |
| Median survival | 150d | 150d |
| Villages lost | 7/16 | 7/16 |
| Villages survived to 150d | 9/16 | 10/16 |
| Village deaths per run (mean) | 87.13 | 94.88 (+7.75) |
| Village deaths per 100 days (pooled) | 63.5 | 70.8 (+7.3) |

Per-seed trajectories (before → after): 112701 survived 150d/425 (wave 5)
→ survived 150d/199 (wave 4); 112702 survived 150d/199 → lost 137d/350
(wave 5); 112703 lost 123d/199 → lost 80d/150; 112704 survived 150d/400
(wave 5) → lost 118d/150; 112705 survived 150d/199 → survived 150d/340
(wave 5); 112706 lost 109d/350 (wave 5) → survived 150d/550 (wave 5);
112707 survived 150d/199 → lost 133d/395 (wave 5); 112708 lost 126d/199
→ survived 150d/199; 112709 survived 150d/475 (wave 5) → survived
150d/350 (wave 5); 112710 lost 142d/199 → lost 94d/199; 112711 lost
140d/480 (wave 5) → survived 150d/705 (wave 5); 112712 survived 150d/370
(wave 5) → lost 140d/199; 112713 survived 150d/355 (wave 5) → survived
150d/199 (wave 4); 112714 lost 125d/199 → survived 150d/199; 112715 lost
82d/100 → lost 93d/199; 112716 survived 150d/199 → survived 150d/199.
No wins on either leg. Eight villages on each leg sit held at standing
199 — the readiness gate holding the wave-4 door, not the standing bar.

**Reachability verdict:** waves 1–5 are reachable on both legs; wave-4
kills are now REACHED — one, on the after leg (seed 112710, day 69, the
Congregation, 12 rounds). Wave-5 facing happens (6–7/16 reach wave 5) but
no wave-5 kill, no national, no table, no win on either leg. The kill
line is crossed, the win line is not.

## 3. Per-fight tables

### Before leg — 29 fought fights (dpr = party damage per round)

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112704 | 48 | audit | 1 | monster left | mFlee | 0 | 1271/1271 | 78 | artifact* |
| 112705 | 36 | eulogy | 4 | fled | F3 | 44.00 | 883/1059 | 43 | no |
| 112705 | 64 | algorithm | 4 | fled | F3 | 62.00 | 819/1067 | 7 | no |
| 112705 | 68 | suburb | 4 | fled | F3 | 62.00 | 1214/1462 | 45 | no |
| 112705 | 73 | reunion | 4 | lead died | F8 | 61.50 | 1042/1288 | 0 | no |
| 112706 | 44 | suburb | 4 | fled | F3 | 35.00 | 1295/1435 | 7 | no |
| 112706 | 47 | influencer | 5 | fled | F3 | 50.80 | 674/928 | 9 | no |
| 112706 | 50 | eater | 2 | fled | F4 | 28.50 | 1090/1147 | 13 | no |
| 112706 | 54 | congregation | 4 | lead died | F8 | 34.25 | 911/1048 | 0 | no |
| 112706 | 65 | reunion | 1 | fled | F4 | 13.00 | 1302/1315 | 1 | no |
| 112706 | 65 | eulogy | 2 | fled | F4 | 22.00 | 1015/1059 | 5 | no |
| 112706 | 75 | suburb | 8 | fled | F3 | 56.88 | 858/1313 | 36 | no |
| 112706 | 82 | cancellation | 3 | lead died | F8 | 49.33 | 1512/1660 | 0 | no |
| 112706 | 83 | suburb | 1 | fled | F6 | 0 | 1368/1368 | 67 | no |
| 112706 | 83 | spoiler | 4 | lead died | F8 | 62.75 | 1128/1379 | 0 | no |
| 112707 | 68 | strike | 4 | lead died | F8 | 34.75 | 911/1050 | 0 | no |
| 112709 | 49 | audit | 4 | lead died | F8 | 30.75 | 1158/1281 | 0 | no |
| 112710 | 51 | congregation | 3 | fled | F4 | 39.33 | 832/950 | 20 | no |
| 112710 | 137 | eulogy | 3 | monster left | mFlee | 13.67 | 1006/1047 | 45 | no |
| 112711 | 69 | algorithm | 3 | fled | F4 | 38.67 | 966/1082 | 6 | no |
| 112711 | 80 | audit | 7 | fled | F4 | 6.71 | 1066/1113 | 18 | no |
| 112712 | 81 | suburb | 4 | fled | F3 | 51.75 | 1291/1498 | 42 | no |
| 112712 | 82 | eulogy | 3 | monster left | mFlee | 0 | 929/929 | 59 | no |
| 112712 | 102 | rerun | 1 | monster left | mFlee | 0 | 1251/1251 | 66 | artifact* |
| 112712 | 105 | eulogy | 3 | monster left | mFlee | 0 | 902/902 | 17 | no |
| 112712 | 116 | network_note | 1 | fled | F4 | 33.00 | 1056/1089 | 31 | no |
| 112712 | 117 | eater | 1 | fled | F4 | 24.00 | 1009/1033 | 4 | no |
| 112713 | 121 | suburb | 5 | fled | F3 | 61.20 | 1180/1486 | 45 | no |
| 112713 | 124 | cancellation | 2 | fled | F4 | 45.00 | 1909/1999 | 15 | no |

\* The two mFlee rows flagged winnable by the race are artifacts: the
monster walked away with the party dealing no damage (0 dpr), so the
race's "rounds to kill" divides by nothing meaningful. The analyzer's
winnable count excludes them (0 before).

### After leg — 20 fought fights

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112703 | 47 | reunion | 3 | fled | F3 | 76.33 | 1152/1381 | 29 | no |
| 112703 | 80 | influencer | 6 | fled | F3 | 28.17 | 794/963 | 23 | no |
| 112704 | 52 | audit | 2 | fled | F3 | 45.50 | 1065/1156 | 14 | no |
| 112706 | 69 | reunion | 3 | fled | F3 | **157.33** | 778/1250 | 36 | no |
| 112706 | 72 | reunion | 3 | fled | F3 | 104.00 | 1046/1358 | 8 | no |
| 112706 | 87 | eulogy | 4 | fled | F3 | **116.00** | 443/907 | 36 | no |
| 112706 | 98 | suburb | 6 | fled | F2 | **147.83** | 508/1395 | 44 | **yes** |
| 112706 | 140 | reunion | 14 | fled | F3 | 63.93 | 373/1268 | 13 | no |
| 112706 | 142 | cancellation | 3 | fled | F3 | 90.00 | 1523/1793 | 50 | no |
| 112707 | 50 | eulogy | 11 | lead died | F8 | 67.27 | 256/996 | 0 | no |
| 112710 | 48 | suburb | 1 | monster left | mFlee | 0 | 1381/1381 | 69 | artifact* |
| 112710 | 69 | congregation | 12 | **KILL** | vKill | 85.00 | **0**/1017 | 51 | — |
| 112711 | 54 | suburb | 9 | fled | F3 | 71.11 | 746/1386 | 14 | no |
| 112712 | 48 | reunion | 4 | fled | F3 | 66.25 | 997/1262 | 39 | no |
| 112712 | 78 | audit | 4 | fled | F3 | 74.00 | 795/1091 | 45 | no |
| 112713 | 72 | algorithm | 8 | fled | F2 | 102.38 | 306/1125 | 33 | **yes** |
| 112713 | 86 | eulogy | 4 | fled | F3 | 89.00 | 729/1085 | 50 | no |
| 112714 | 46 | suburb | 3 | fled | F3 | 77.00 | 1072/1303 | 39 | no |
| 112715 | 61 | influencer | 4 | fled | F3 | 96.50 | 530/916 | 38 | no |
| 112716 | 88 | reunion | 2 | fled | OTHER† | 70.50 | 1146/1287 | 29 | no |

† The 112716 reunion row carries fleeBranch `other` — the branch
tagger did not recognize the flee line. The race still computes (not
winnable, not unclassified); it is a tagger gap, not an instrument
error (unclassified flees 0).

**The kill (112710, day 69, the Congregation, 12 rounds, 85 dpr):**
Ruby Callaghan (kitchen knife, weapon bonus 4 — about 11–15 a round)
led Florence (phase blade, bonus 60 — about 60–65 a round, 891 of the
1020 damage) and Brian Otieno (stone knife, about 11–14 a round). All
three armed and armored, no trick known. The party ground the monster
down over 12 rounds — field medicine on round 6 (+20 HP), the
Congregation's Absolution/Excommunication chipping at them, gear
absorbing 36–54 a hit — and Florence's last strike took it from 57 to
0 with the party standing at 51/19/53 HP. The kill came at 85 dpr,
BELOW the ~111 line: the line is a sufficient condition (kill in ~9
rounds), not a necessary one. A party that survives 12 rounds can kill
below the line — which is why the next lever is survival, not more
damage. Note the kill is a geared-ally kill: one phase blade did 87%
of the damage; Ruby's own strikes were ordinary.

**The two winnable flees** are both after-leg fights the party walked
away from while the race said they would win: the day-98 suburb fight
(6 rounds, 147.83 dpr, monster at 508/1395, lead at 44 HP — a geared
party with rage, haymakers, shield walls and a rally, fleeing on the
lead-HP floor) and the day-72 algorithm fight (8 rounds, 102.38 dpr,
monster at 306/1125, lead at 33 HP). The flee rule, not damage, still
ends winnable fights.

## 4. Village assessment, in plain words

The lever holds up on twice the seeds. Parties that launch together now
fight together from the first round, and the middle fight more than
doubled its damage — from ~35 a round to ~77 — with three fights over
the kill line where none were before. And this time something died: a
wave-4 monster, the Congregation, killed on day 69 by a party that held
together for twelve rounds. That is the first wave-4 kill this lever
line has produced anywhere, and it is why the confirm passes.

But one kill in twenty fights is still a thin harvest, and the shape of
it matters: the kill came from one villager's phase blade doing nearly
nine-tenths of the damage while the leader chipped in with a kitchen
knife. Ordinary parties still lose every fight on the leader's health
giving out — six leaders died on the before leg, one on the after, and
the rest ran. Two after-leg fights were winnable races the party still
walked away from. The lever moved the damage half of the problem and
left the survival half untouched, exactly as the pilot said it would.

The cost is real and right at the edge. Villages on the after leg
buried 124 more people (1518 vs 1394) — +7.75 a run, +7.3 per 100 days
against a frozen bar of +15 and +8. The run-rate passes with room; the
day-rate passes by 0.7. The balanced panel, which averages per-seed
rates instead of pooling, reads the same deaths as a clearer regression
(+9.6 a hundred days, interval clear of zero). The frozen bar is the
pooled definition — the one the pilot evidence used — so the verdict
stands, but the margin is thin enough that the next band could flip it.
The lever is worth enabling; its deaths cost is worth watching.

The villages themselves look the same on both legs: no national, no
table, no wins, wave 5 reached by six or seven in sixteen, and eight
villages on each leg parked at standing 199 — held by the readiness
gate (armor, weapons, veterans), not by standing. The chain is still
blocked further down: veterans and readiness, then wave-5 facing.

## 5. Sense-testing

I read the fight transcripts. They read like people fighting, not
numbers.

- **The kill (112710 d69)** reads as a twelve-round grind, not a
  burst: Florence's phase blade landing 60–65 a round while Ruby
  chips in with a kitchen knife, field medicine mid-fight, the
  Congregation answering with Absolution and Excommunication, gear
  absorbing blow after blow, the monster holding its ground twice when
  wounded past its line ("It is not leaving. (Committed)"), and
  Florence finishing it at 0 HP with the party at 51/19/53. One line
  is wrong: the closing line after the kill reads "The lead falls —
  the pack's coordination shatters. The rest scatter or die." — but
  the lead did not fall; the monster died and the party stands. The
  kill beat ends with a death line for the wrong side. (Narration
  defect, documented here, not chased — it needs a writer's fix, not a
  lever.)
- **The winnable suburb fight (112706 d98)** reads heroically and
  ends wrong: Leo rages, lands a 136 haymaker, holds shield walls with
  Mikhail, rallies ("does not run. For them."), steps into a blow
  meant for Mara — 887 damage in six rounds, the monster at 508 —
  and then "Leo sees how this ends — and runs while running still
  works" at 44 HP. Coherent as people, wrong as a result: the race
  says they win in ~3 more rounds. That is the flee rule, not the
  transcript.
- **The lead-death fight (112707 d50, the Eulogy)** is coherent once
  you know the Eulogy's doom: Jovan's party fights eleven good rounds
  (rage, war cry buying a doubled round 3, field medicine on round 9,
  740 damage, monster at 256) — then the doom arrives and the numbers
  stop making sense as combat: "Majed's gear absorbs 4860. Denouement
  hits Majed for 5208 (0 left)" and "Jovan's gear absorbs 8787.
  Denouement hits Jovan for 958 (0 left)". The doom is a narrated
  death arriving, but it is narrated through the absorb path, so it
  reads as broken math — gear absorbing thousands, then dying anyway.
  The fiction does not survive the numbers. (Sense note, not a lever:
  the doom's numbers should not pass through the absorb narration.)
- The "already at the door" lines read naturally in every after-leg
  fight — companions charging in with the leader, not teleporting in.

Trick knowledge: 6/29 before-leg fought fights and 3/20 after-leg
fought fights had a trick known beforehand; none of the evades did.
The kill had no trick known. Knowledge is not the binding constraint
here — damage and survival are.

## 6. Panel and telemetry

**Balanced panel** (`partystart-confirm-b-panel-before.json.gz` /
`partystart-confirm-b-panel-after.json.gz`,
`partystart-confirm-b-panel.md`): 16 paired cases, decision
**review_required** (exit 2). The flagged lines are both deaths:
village deaths per run 87.13 → 94.88, paired delta +7.75, status
`regression_watch` (95% exploratory interval −3.9 to +19.9); village
deaths per 100 days 63.77 → 73.40, paired delta +9.63, status
`regression_signal` (interval 0.27 to 19.80). Community loss
unchanged (0.4375 → 0.4375). National scale and wins 0 on both legs.
Two cautions: the panel's per-100-days figure is the MEAN of per-seed
rates (63.77 → 73.40), while the frozen G1 bar uses the POOLED rate
(63.5 → 70.8, delta +7.3) — the same definition the pilot evidence
used, verified against both corpora at freeze. On the frozen
definition G1 passes; on the panel's definition the same deaths would
breach the +8 bar (+9.63). The panel is the instrument, not the judge,
but the disagreement is real and is the reason §7 says the cost must
be watched on the next band. The panel's intervals are exploratory and
unadjusted for multiple metrics.

**Telemetry check** against the scale-wall baseline fired the same three
LOUD lines as on the pilot band, on both legs (national/table/wins
"disappeared", baseline 12/16/16 → current 0/16). This is the known
regime artifact: the baseline is the winseat full-win suite and its own
`_regime` note says "DO NOT compare pre-seat / courtship / readiness
substrates against this baseline — wins are structurally ~0 there".
Both legs are pre-seat substrates. No action; baseline not rolled.

## 7. Metric review

- **D1 judged on the median, as frozen — and the median earns it.**
  Before median 34.75, after 76.66, ×2.21. The paired mean (×2.65)
  and overall mean (×2.46) agree in direction; the median is the
  honest one and it clears the ×1.15 bar by nearly double. The
  pilot's worry — that the paired mean overstates — does not recur
  here as a verdict risk: all four estimators clear the bar.
- **The fought pool SHRANK on the after leg (29 → 20) while evades
  grew (22 → 32).** The pilot's pool quadrupled (6 → 26); this band
  goes the other way. That is trajectory divergence on 16 seeds, not
  a claimed lever effect: the lever changes which fights happen, and
  on this band the after-leg villages dodged more and fought less —
  but fought harder when they did. The median is robust to this
  composition shift in a way the paired mean is not, which is exactly
  why the confirm froze the median. A same-fight comparison remains
  unavailable.
- **K1 passes on one kill, and the kill is below the line (85 dpr).**
  The kill line (~111) was derived as ~1000 HP / ~9 rounds of lead
  survival. The kill took 12 rounds at 85 dpr — the party survived
  long enough for the lower rate to finish the job. The line is a
  sufficient condition, not a necessary one, and K1 as frozen (kills
  per exposure) captures what the line misses. The next arm should
  keep kills as the primary outcome and attack survival (the flee
  rule, the lead-HP floor, gear absorption) — damage has done its job.
- **G1 passes, but the margin is 0.7 on the pooled rate and the panel
  disagrees.** Frozen bar: pooled deaths/100d after ≤ before + 8;
  measured +7.3. The panel's per-seed-mean definition gives +9.63
  with an interval clear of zero. Both definitions describe the same
  124 extra deaths; they differ in weighting (pooled weights long
  villages more; per-seed-mean weights each village equally). The
  frozen definition governs this verdict — it was set against the
  pilot's pooled numbers — but the next band should carry BOTH
  definitions as guardrails, and a second +7 would breach either.
- **W2 procedure note.** The prefix re-run (seeds 112701, 112702 in
  one process) reproduced 112701 byte-identically but 112702 differed
  ONLY in the process-global `seq` counter (all 404 differing lines
  are `"seq":` fields). Cause: the corpus's before leg is split across
  two processes (smoke: 112701 alone; full leg: 112702–112716), so
  corpus 112702 ran FIRST in its process (seq from 1) while the
  prefix re-run ran it SECOND (seq from 89). A position-matched
  re-run — 112702 alone, first in its process — is byte-identical
  (sha `dbd87ab127b50266d9328484e1894f95531363b41afb4e6857c3f2052fbfa5ee`).
  W2 PASSES on that evidence. The retained re-run files are in
  `perseed-partystart-confirm-b-d2/` (prefix run) and
  `perseed-partystart-confirm-b-d2b/` (position-matched 112702).
  Future determinism checks must match process position, not just
  seed order — the pilot's single-process corpus did not expose this.
- **Kill-row recorder gap.** The kill row's `mHpStart` is null in the
  `v4encounters` row (recovered as `mHpStartRec` 1017 and in
  `roundsDetail`); the race uses `mHpLeft`/`mDealt` and is unaffected,
  but any future analysis reading `mHpStart` off kill rows will find
  null. Recorder note, not verdict-affecting.
- **check.js --quick HUNG** (>7 min, killed by timeout, exit 124) — the
  same hang the pilot worker hit on this worktree. The log's progress
  line showed 4 `F` marks among ~200 dots before the kill, but the run
  never finished, so no verdict can be drawn from them; this arm changes
  no game code (measurement only — instruments + evidence), so a
  green-list break here cannot come from this arm's files. Targeted
  checks substituted per the brief: proof test
  `test-partystart-confirm-b.js` 21/21, analyzer selftest 52/52,
  `node --check` clean on all four ported scripts. check.js green is
  NOT claimed.
- **Is D1 the right metric for the next arm? No — damage has done its
  job.** Median dpr more than doubled and a kill landed; the next arm
  should keep wave-4 kills per exposure as the primary outcome and
  make survival the primary damage-side question (lead-HP floor, the
  flee rule, gear absorption) — not more damage.

## 8. Convergence

**Converging.** The damage lever is confirmed: median damage more than
doubles, three fights cross the kill line, two are winnable races, and
the first wave-4 kill lands. But one kill in twenty fights, a deaths
cost at the edge of its guardrail, and a flee rule that still ends
winnable fights mean the winnability chain is still blocked further
down — now by survival and the readiness gate, not by shout latency or
damage. Next lever: survival / the flee rule (or the readiness bars
holding eight villages at 199), measured with kills per exposure as
primary and both deaths definitions as guardrails. Enablement: GO.

## Files

- Prereg: `evidence/2026-11-28/sim-partystart-confirm-b-prereg.md`
  (commit `30fae7957`)
- Instruments: `scripts/partystart-confirm-field-driver-b.js`,
  `scripts/analyze-partystart-confirm-b.js`,
  `scripts/build-partystart-confirm-b-panels.js`,
  `scripts/test-partystart-confirm-b.js` (commit `00c545f4b`)
- Corpora: `evidence/2026-11-28/perseed-partystart-confirm-b-before/`
  (16 files), `evidence/2026-11-28/perseed-partystart-confirm-b-after/`
  (16 files)
- Analyses: `evidence/2026-11-28/partystart-confirm-b-before-analysis.json`,
  `partystart-confirm-b-after-analysis.json`,
  `partystart-confirm-b-compare.json`
- Panel: `evidence/2026-11-28/partystart-confirm-b-panel-before.json.gz`,
  `partystart-confirm-b-panel-after.json.gz`,
  `partystart-confirm-b-panel.json`,
  `partystart-confirm-b-panel.md`
- Determinism re-runs (W2): `evidence/2026-11-28/perseed-partystart-confirm-b-d2/`
  (seeds 112701, 112702 — 112701 byte-identical; 112702 seq-shifted
  only) and `evidence/2026-11-28/perseed-partystart-confirm-b-d2b/`
  (seed 112702 position-matched, byte-identical)
- Lever: `src/js/villager-agency.js` (PARTYSTART flag + call site;
  landed on master, commit `f18990a8b` — no change in this arm)
