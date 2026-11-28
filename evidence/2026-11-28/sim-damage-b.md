# sim-damage-b — PARTYSTART: expedition companions fight from round 1

**Run:** fleshout-loop-b-20261128T1130Z, axis winnability-chain, lever loop B
**Verdict: GO** — land the lever (env-gated, flag off by default). D1 and D2 both pass on the frozen bars. Kills stay 0 on both legs; the lever moves damage toward the kill line but does not yet produce wave-4 kills, and it carries a real deaths cost (see §7). Enablement needs a 12–16-seed confirm on a fresh band first.
**Branch:** `sim-damage-b` — worktree `~/workspace/worktrees/sim-damage-b` (coordinator merges; never pushed by this worker)
**Prereg:** `evidence/2026-11-28/sim-damage-b-prereg.md` (commit `8edc9e99b`, frozen before any judged sim)
**Anchor:** `9436f0940a00` for both legs. Seeds 112601–112608 (fresh band, verified against all 1202 prior preregs). Horizon 150d, death-aware. Policies: competent verbatim, sha `1884c8852d38170e0e99078a279e867496e27605fdcadbd3c2a42c07a54d4bb0`. Substrate env: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1`; after leg adds `PARTYSTART=1`. No fleerepair/emptybow turn-economy fixes in substrate (held branches only); seatfail fix held unmerged on sim-rejudge-b, untouched.

## 1. The lever, in plain words

On the before leg, when a villager launched an expedition to hunt a wave-4 monster, their companions started the fight *elsewhere* — the leader fought alone for the first rounds, and companions only ran in when the leader shouted for help, which happened around round 3 or 4, after the leader was already losing. On the after leg, the companions who launched together fight together from round 1 — they are already at the door when the fight starts. That is the whole change: one flag at the single expedition call site (`src/js/villager-agency.js:916`, `allyFromStart: (_pinDoor || _partyStart)`), reusing the existing proven "already at the door" path that aid fights already use. Off-mode is byte-identical by construction (`_pinDoor || false` ≡ `_pinDoor`); W3 verified it live.

**Why this lever:** the winflee arm found launched parties dealing 20–90 damage/round against a ~111 kill line, with allies answering shouts on rounds 3–4. The decomposition (prereg §1) showed a strike lands for roughly 6 + weapon bonus per fighter per round, the opening volley fires once, and the shout ladder is the only thing keeping allies out of the first rounds. Removing the shout wait was the smallest change that adds whole fighters to the early rounds — the rounds that decide whether the leader flees. A counterfactual on the winflee corpus predicted +19.6% mean dpr from this alone.

## 2. Before / after — the numbers

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 25 | 55 |
| Fought (≥1 round) | 6 | 26 |
| Evades (0 rounds, spotted and avoided) | 19 | 29 |
| Wave-4 kills | 0 | 0 |
| Fights at/above the ~111 kill line | 0 | 3 |
| **D1 — paired mean party dpr** | **40.78** | **122.41 (×3.00)** |
| Overall mean dpr (all fought rows) | 33.24 | 76.59 (×2.30) |
| Median dpr | 44.1 | 64.2 (×1.46) |
| Median dpr, monster-flee rows excluded | 52.5 | 64.2 (×1.22) |
| Winnable flees (race says the party could have won) | 0 | 2 (share 0.08) |
| Fights ended by lead death | 0 | 1 |
| Instrument errors | 0 | 0 |

**D1 (primary, frozen): PASS.** After ≥ before × 1.15; measured ×3.00.
**D2 (kill-line diagnostic, frozen): PASS.** After-leg kills ≥ 1 OR line-crossings ≥ 2; measured 0 kills, 3 line-crossings.
**W0 (instrument validity): PASS.** All 26 after-leg fought rows show `allyFromStart: true`; all before-leg rows show false.
**W1 (pool floor): PASS.** After-leg fought 26 ≥ 3.

### Wall numbers

| | Before | After |
| --- | --- | --- |
| National scale | 0/8 | 0/8 |
| Full-seat wins | 0/8 | 0/8 |
| Reached wave 4 | 8/8 | 8/8 |
| Reached wave 5 | 4/8 | 3/8 |
| Median survival | 150d | 150d |
| Village deaths per run (mean) | 91.25 | 104.25 (+13) |
| Village deaths per 100 days (pooled) | 74.0 | 79.7 (+5.7) |
| Villages lost | 5/8 | 4/8 |

Per-seed trajectories (before → after): 112601 lost 150d/standing 199 → lost 144d/199; 112602 lost 63d/199 → lost 125d/195; 112603 lost 133d/199 → lost 133d/199; 112604 lost 136d/720 (wave 5) → survived 150d/485 (wave 5); 112605 survived 150d/325 (wave 5) → survived 150d/350 (wave 5); 112606 survived 150d/325 (wave 5) → survived 150d/199 (wave 4); 112607 lost 54d/115 (scale village) → lost 44d/140 (scale village); 112608 survived 150d/460 (wave 5) → survived 150d/530 (wave 5). No wins on either leg. Wave-4 kills 0 on both legs — **reachability unchanged**: waves 1–5 are reachable, wave-4 kills are not, with or without this lever.

## 3. Per-fight tables

### Before leg — 6 fought fights (dpr = party damage per round)

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112602 | 54 | audit | 14 | fled | F3 | 38.21 | 600/1135 | 16 | no |
| 112604 | 75 | reunion | 7 | fled | F3 | 55.00 | 974/1359 | 37 | no |
| 112606 | 64 | eater | 4 | fled | F3 | 56.25 | 920/1145 | 53 | no |
| 112606 | 129 | eulogy | 3 | monster left | mFlee | 0 | 909/909 | 18 | artifact* |
| 112606 | 131 | editor | 4 | fled | F3 | 50.00 | 1323/1523 | 3 | no |
| 112606 | 131 | strike | 1 | monster left | mFlee | 0 | 1023/1023 | 53 | artifact* |

\* The two mFlee rows are fights where the party dealt no damage at all and the monster walked away on its own (the eulogy fight: the lead fought alone for 3 rounds on a trick line, never struck, the companion arrived on a shout at R3). The race flags them winnable as an artifact; the analyzer's winnable count excludes them (0 before).

### After leg — 26 fought fights

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112601 | 65 | reunion | 3 | fled | F3 | 45.67 | 1228/1365 | 30 | no |
| 112601 | 88 | reunion | 4 | fled | F3 | 47.50 | 1142/1332 | 22 | no |
| 112604 | 46 | reunion | 8 | fled | F3 | 64.00 | 828/1340 | 26 | no |
| 112604 | 57 | influencer | 6 | fled | F3 | 48.67 | 640/932 | 9 | no |
| 112604 | 61 | suburb | 5 | fled | F3 | 64.40 | 1154/1476 | 40 | no |
| 112604 | 65 | reunion | 2 | fled | F3 | 51.50 | 1212/1315 | 33 | no |
| 112604 | 80 | strike | 5 | fled | F3 | 66.80 | 821/1155 | 12 | no |
| 112604 | 116 | reunion | 4 | fled | F3 | **197.00** | 417/1205 | 19 | no |
| 112605 | 40 | eulogy | 4 | fled | F3 | 67.50 | 735/1005 | 47 | no |
| 112605 | 49 | algorithm | 9 | fled | F3 | 66.00 | 595/1189 | 33 | no |
| 112605 | 73 | algorithm | 8 | fled | F2 | 88.75 | 371/1081 | 40 | **yes** |
| 112605 | 76 | eater | 2 | fled | F3 | 100.50 | 819/1020 | 13 | no |
| 112605 | 78 | timeslot | 5 | fled | F3 | 95.00 | 1073/1548 | 37 | no |
| 112605 | 80 | algorithm | 2 | fled | F3 | 64.00 | 940/1068 | 25 | no |
| 112605 | 90 | eater | 6 | fled | F3 | 80.17 | 469/950 | 22 | no |
| 112605 | 90 | suburb | 1 | fled | F6 | 48.00 | 1255/1303 | 62 | no |
| 112605 | 93 | editor | 2 | fled | F3 | 78.00 | 1680/1836 | 41 | no |
| 112605 | 98 | audit | 2 | fled | F3 | 54.00 | 1001/1109 | 37 | no |
| 112605 | 99 | network_note | 3 | fled | F3 | 106.00 | 806/1124 | 45 | no |
| 112605 | 101 | algorithm | 7 | fled | F3 | 60.14 | 701/1122 | 16 | no |
| 112605 | 126 | algorithm | 15 | fled | other | 38.20 | 457/1030 | 53 | **yes** |
| 112605 | 138 | suburb | 1 | fled | F6 | 42.00 | 1374/1416 | 79 | no |
| 112605 | 139 | suburb | 1 | fled | F6 | 33.00 | 1337/1370 | 82 | no |
| 112605 | 140 | reunion | 2 | lead died | F8 | 59.00 | 1228/1346 | 0 | no |
| 112606 | 101 | eater | 2 | fled | F3 | **157.50** | 815/1130 | 10 | no |
| 112606 | 130 | reunion | 3 | fled | F3 | **168.00** | 697/1201 | 15 | no |

The three line-crossing fights (197, 157.5, 168 dpr) are all geared parties: the 197-dpr fight has a lead with Rage (strikes ×2, a 169 haymaker) and companions carrying a phase blade (weapon bonus 60) and a searcaster (bonus 120) — Ruth alone struck for 82–86 a round. The lever's contribution there is the allies striking from round 1 (132 of the 788 damage came on round 1, when the lead spent his turn raging instead of striking). The 157.5 and 168 fights are the same shape on seed 112606: two-round and three-round bursts against the eater and the reunion.

The two winnable flees are both seed 112605 algorithm fights: day 73 (8 rounds, 88.75 dpr, monster left at 371/1081 with the lead at 40 HP — the race says the party kills it in ~4 more rounds, and the lead would have survived ~5.5) and day 126 (15 rounds, 38.2 dpr, a stalemate walk-away: "Neither gives after 15 rounds — Mara walks away" — the monster was barely hurting the lead, so the slow grind would have won). One after-leg fight ended in a lead death (day 140 reunion, lead died on round 2). Three F6 rows are one-round trick fights where the lead chose the trick line and left. One `other`-branch row is the day-126 stalemate — the branch tagger does not know the 15-round-cap walk-away line; the race still computes, and the row counts as winnable.

## 4. Village assessment, in plain words

The lever does what it says on the tin: parties that launch together now fight together from the first round, and they hit noticeably harder — the middle fight went from ~44 damage a round to ~64, and the best-geared parties cleared the kill line three times where none did before. The village finally *fights* wave-4 monsters instead of mostly dodging them: 26 real fights instead of 6, and two of those fights were winnable races the party still walked away from.

But nothing died. Every fight still ends with the party running (or, once, the lead dying), because the leader's health gives out before the monster's does — the flee rule, not the damage, is what ends the fight, and on the one fight where the party dealt 788 damage in four rounds the leader still ran at 19 HP with the monster at 417. So this lever moves the damage half of the problem and leaves the survival half untouched. The next lever has to be on the damage formula or the gear itself, because even the best party on this leg dealt its 788 with rage multipliers and top-tier weapons, not with ordinary strikes — ordinary strikes are still ~30–60 a round per fighter, and three ordinary fighters do not clear the line.

And the lever is not free. Villages on the after leg buried 104 more people (834 vs 730) — mostly expedition and combat deaths, up 73 and 34 — because more fighting means more fighters dying. In rate terms that is +5.7 deaths per 100 village-days (74.0 → 79.7), and one village in eight lost fewer people overall, so the signal is modest and noisy on 8 seeds — but the mechanism is real and it points the wrong way: the lever trades lives for damage. That trade is the reason the flag must stay off in the live game until a 12–16-seed confirm measures it properly.

## 5. Sense-testing

I read the fight transcripts. They read like people fighting, not numbers: the day-116 reunion fight has shield-wall holds, a rage, a 169 haymaker, a villager reciting a poem mid-fight to confuse the monster, and the lead running at 19 HP; the day-73 algorithm fight has a bow volley (one of two arrows hitting), field medicine mid-fight (+20 HP), gear absorbing blows, and attacks named "Recommended For You" and "Demonetized". The "already at the door" lines read naturally — companions charging in with the leader, not teleporting in. The day-126 stalemate walk-away is coherent ("Neither gives after 15 rounds"). The before-leg eulogy fight shows the old shape clearly: the lead alone for three rounds on a trick line, shouting for help at the end.

Trick knowledge: 0 of 32 fought fights had any trick knowledge before the fight, on either leg. These fights are decided on raw damage, not on what the village knows — consistent with the trick-teaching finding that knowledge is no longer the binding constraint.

## 6. Panel and telemetry

**Balanced panel** (`damage-b-panel-before.json.gz` / `damage-b-panel-after.json.gz`, `damage-b-panel.md`): 8 paired cases, decision **review_required** (exit 2). The one flagged line is village deaths per run, 91.25 → 104.25, paired delta +13, status `regression_signal` (95% exploratory interval 4.6 to 21.9). Deaths per 100 days is only `regression_watch` (+3.8, interval crosses zero). Community loss improved (0.625 → 0.5). National scale and wins 0 on both legs. The panel's intervals are exploratory and unadjusted for multiple metrics; the panel is the instrument, not the judge. Review (this section) concludes: the deaths rise is real in direction and modest in rate, tracks the intended increase in fighting (fought 6 → 26; expedition deaths +73, combat deaths +34, while non-combat villager deaths fell), and is confounded by trajectory divergence and longer survival on the after leg (+7.5 mean days). It does not overturn the frozen D1 GO, but it is the lever's cost and it must be measured again on the confirm leg before any enablement.

**Telemetry check** against the scale-wall baseline fired the same three LOUD lines as on the winflee band (national/table/wins "disappeared", baseline 12/16/16 → current 0/8). This is the known regime artifact: the baseline is the winseat full-win suite and its own `_regime` note says "DO NOT compare pre-seat / courtship / readiness substrates against this baseline — wins are structurally ~0 there". Both legs are pre-seat substrates. No action.

## 7. Metric review

- **D1 passed at ×3.00, but that number overstates the lever's direct effect.** The prereg counterfactual predicted +19.6% from allies striking from round 1. The live paired mean is ×3.00 because the paired comparison rests on only two seeds (112604 and 112606 — the only seeds with fought fights on both legs), and those two seeds' fought sets are different fights: 112606's before mean (26.56) is dragged down by two 0-dpr monster-flee rows, and its after mean (162.75) is lifted by two geared-party bursts (157.5, 168). The fought sets are not the same fights — trajectories diverged after the first PARTYSTART-affected fight, so the legs are paired by seed but not by fight. The more robust reads are the overall mean (×2.30), the median (×1.46), and the median excluding monster-flee rows (×1.22). All four estimators clear the frozen ×1.15 bar, so the verdict stands — but the honest size of the improvement is closer to +22–46%, not +200%. The ×3.00 figure must not be quoted without this caveat.
- **The pool grew with the lever (25 → 55) and the fought share with it (6 → 26).** That is trajectory divergence on 8 seeds, not a claimed lever effect: the village launched more expeditions on the after leg because earlier fights went differently, and the random streams diverge after the first affected fight. The pool growth inflates the fought count but does not by itself inflate dpr.
- **D2 passed on line-crossings (3 ≥ 2), not kills (0).** The three crossings are real damage on geared parties, but no monster died. D2 as frozen is a diagnostic, and it did its job: it shows the lever can push parties over the line without producing kills. The next arm should make kills the primary metric, not the line.
- **W3 procedure correction.** The prereg (§4 W3) said the off-mode identity check would be a proof-test procedure. It was executed instead as a driver-level stash-compare: seed 112601's before-leg run on the lever commit vs the same seed on the pre-lever `villager-agency.js` (from prereg commit `8edc9e99b`) — 1,420,068-byte files byte-identical modulo the self-describing `agencySha`/`partystartPresent` fields. W3 PASSES on that evidence. The proof test asserts the flag wiring only; the byte-identity procedure is recorded here, not in the test.
- **W2 procedure note.** The first determinism re-run (single seed 112602 in a fresh process) differed from the corpus file *only* in the process-global `seq` counter (the recorder's `rowSeq` is never reset between seeds, so a single-seed run restarts at 1). Re-running the leg prefix (seeds 112601, 112602 in order) produced byte-identical files for both seeds (sha `63639ca521b8716106109b8a89c2d14252afadc4cdc373faf66737481904b773` for 112602). W2 PASSES. The retained re-run files are in `perseed-damage-b-d2/`. Future determinism checks must re-run the leg prefix, not a lone seed.
- **check.js --quick hung** (>7 min, zero output, killed via SIGTERM) on this worktree. Targeted checks substituted: `test-damage-b.js` 21/21, `test-winflee-b.js` 24/24, analyzer selftest 46 checks, `node --check` on all changed files. Recorded as an infrastructure note; it does not touch the judged sims.
- **Is D1 the right metric for the next arm? No, not as frozen.** Paired mean dpr over fought rows is too sensitive to composition: the fought sets diverge, monster-flee 0-dpr rows drag the before mean, and geared-party bursts lift the after mean. The next arm should use (a) median dpr over fought rows as the primary damage metric, and (b) wave-4 kills per exposure as the primary outcome metric, with line-crossings as a diagnostic. A same-fight comparison is not available — the lever changes which fights happen — so the metric must be robust to composition, not pretend the fights are matched.

## 8. Convergence

**Converging.** The damage lever lands: parties hit harder from round 1, the fought pool quadruples, three fights cross the kill line, two are winnable races. But kills stay 0 and the flee rule still ends every fight on lead HP, so the winnability chain is still blocked at the same place — now by survival and the damage formula, not by shout latency. Next lever: the strike formula / gear tier (the prereg's rejected lever (a), un-halving the wb fold-in, or a gear-tier lever), measured with median dpr + kills as primary. Confirm leg (12–16 seeds, fresh band) before any enablement; the deaths cost (+13/run, +5.7/100d) is the confirm leg's guardrail.

## Files

- Prereg: `evidence/2026-11-28/sim-damage-b-prereg.md`
- Corpora: `evidence/2026-11-28/perseed-damage-b-before/` (8 files), `evidence/2026-11-28/perseed-damage-b-after/` (8 files)
- Analyses: `evidence/2026-11-28/damage-b-before-analysis.json`, `damage-b-after-analysis.json`, `damage-b-compare.json`
- Panel: `evidence/2026-11-28/damage-b-panel-before.json.gz`, `damage-b-panel-after.json.gz`, `damage-b-panel.json`, `damage-b-panel.md`
- Determinism re-run (W2): `evidence/2026-11-28/perseed-damage-b-d2/` (seeds 112601, 112602; byte-identical to corpus)
- Lever: `src/js/villager-agency.js` (PARTYSTART flag + call site)
- Instruments: `scripts/damage-field-driver-b.js`, `scripts/analyze-damage-b.js`, `scripts/build-damage-b-panels.js`, `scripts/test-damage-b.js`
