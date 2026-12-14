# sim-tierconfirm-b — TIERSTRIKE 16-seed confirm: NO-GO on D1, flag stays off

**Run:** fleshout-loop-b-20261204T1830Z, axis winnability-chain, lever loop B, arm 1
**Verdict: NO-GO for enablement.** The confirm the gearup-b2 pilot demanded
ran on 16 fresh seeds. Kills moved the way the pilot promised (0 → 7,
kills-per-exposure 0 → 0.241, **K1 PASS**) and the deaths guardrail held
under all three definitions (**G1 PASS**) — but the frozen damage bar
failed: median party dpr 87.85 → 85.9 (×0.978, bar ×1.15, **D1 FAIL**).
ENABLE-GO required K1 ∧ D1 ∧ G1 ∧ W0 ∧ W1; D1 missed, so **TIERSTRIKE
stays env-gated OFF by default. No `src/js` change in this arm.** The
miss is named, not re-scored (§14) — §7 explains why the median and the
kill count disagree, and what a next run should pre-register instead.
**Branch:** `sim-tierconfirm-b` — worktree `~/workspace/worktrees/sim-tierconfirm-b`
(coordinator merges; never pushed by this worker)
**Prereg:** `evidence/2026-12-04/sim-tierconfirm-b-prereg.md` (commit
`c25452505`, frozen before any judged sim; instruments `718d6d389`,
proof 24/24 + analyzer selftest 60/60 before judged sims)
**Anchor:** `718d6d3891fb` for both legs. Seeds 112801–112816 (fresh
band, verified against all prior preregs + dated screens; hidden-file
hits were pantry-kcal values, checked per hit — see prereg §1).
Horizon 150d, death-aware. Policy competent verbatim, sha
`c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`
(identical to the pilot's). Substrate env on BOTH legs:
`VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
SPEARGATE=1 BOWOPEN=1 PARTYSTART=1` — `PARTYSTART=1` set explicitly
even though PARTYSTART is now default ON (`aec3732de`), so the substrate
is byte-for-byte the pilot's. Before leg: `TIERSTRIKE` unset. After leg
adds `TIERSTRIKE=1`. Each leg one process, seeds in order.

## 1. The lever, in plain words

A fighter's weapon strike is multiplied by the tier of the best weapon
they carry: ordinary gear (tier 1 — everything that isn't one of the
seven alien weapons) hits exactly as before, a tier-2 weapon hits 1.5×
as hard, tier-3 hits 2×, tier-4 hits 2.5×. That is the whole change,
already landed in `src/js/fieldFights.js` behind the `TIERSTRIKE` flag
by the pilot arm. This arm changed no game code; it asked whether the
pilot's result survives a bigger, fresh band well enough to turn the
flag on for every player by default. It does not — not because kills
failed to move (they moved), but because the frozen median-damage bar
did not. What blocks enablement is exactly that one bar, and §7 is
honest about whether the bar or the lever is the problem. Under §14 the
bar judges this run as written either way.

## 2. Before / after — the numbers

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 55 | 95 |
| Fought (≥1 round) | 16 | 29 |
| Evades (0 rounds) | 39 | 66 |
| Wave-4 kills | 0 | 7 |
| Kills per exposure | 0.000 | 0.241 |
| Fights at/above the ~111 kill line | 1 | 12 |
| **K1 PRIMARY — kills per exposure** | — | **PASS (7 ≥ 1, 0.241 > 0)** |
| **D1 SECONDARY — median party dpr** | **87.85** | **85.9 (×0.978, bar ×1.15) — FAIL** |
| Overall mean dpr (all fought rows) | 81.1 | 154.6 (×1.91) |
| Paired mean dpr (seeds fought both legs) | 82.09 | 74.06 (×0.902) |
| Winnable flees (race says party could have won) | 3 (share 0.214) | 5 (share 0.238) |
| Fights ended by lead death | 1 | 0 |
| Instrument errors | 0 | 0 |

**K1 (primary, frozen): PASS.** 7 kills ≥ 1 and 0.241 > 0.
**D1 (secondary, frozen): FAIL.** Median 85.9 < 87.85 × 1.15 = 101.0.
This is the NO-GO.
**D2 (kill-line diagnostic, frozen): PASS.** 12 line-crossings ≥ 2
(before leg: 1).
**G1 (hard guardrail, frozen, all three definitions): PASS.**
Deaths/run 91.31 → 99.25 (+7.94 ≤ 15); pooled deaths/100d 73.5 → 71.5
(−2.0 ≤ 8); per-seed-mean deaths/100d 76.33 → 73.2 (−3.13 ≤ 8). The
pilot's edge case (+6.7 pooled / +8.54 per-seed-mean) did not recur:
villages on the after leg lived longer (below), so both rate
definitions fell even though the per-run count rose. What the deaths
count actually contains is examined in §7 — it is not only villagers.
**W0 (instrument validity): PASS.** 0 instrument errors both legs;
all 29 after-leg fought rows `gearTier.on: true`, all 16 before-leg
rows `on: false`; allied rows both legs `allyFromStart: true`.
Corpus self-description: before `tierstrikeEnv: null`, after `"1"`.
**W1 (pool floor): PASS.** Fought 16 and 29, both ≥ 3.
**W2 (determinism): PASS, clean.** Prefix re-run (112801, 112802, one
process, before-leg env) is **byte-identical** to the corpus files —
both seeds, sha256 `5ceb975a…` and `14ec24e0…`. The single-process leg
design removed the pilot's `seq`-field artifact entirely.
**W4 (panel):** §6. **W5 (wall):** below.

### Wall numbers

| | Before | After |
| --- | --- | --- |
| National scale | 0/16 | 0/16 |
| Table / full-seat wins | 0/16 wins (table entry not instrumented on FIELD leg) | 0/16 wins (same) |
| Reached wave 4 | 15/16 | 16/16 |
| Reached wave 5 | 8/16 | 9/16 |
| Median survival | 135d | 150d |
| Villages survived to 150d | 6/16 | 10/16 |
| Villages lost | 10/16 | 6/16 |
| Median standing | 259.5 | 337.5 (max 510 → 695) |
| Deaths/run (frozen G1 count) | 91.31 | 99.25 (+7.94) |
| Deaths/100d pooled / per-seed-mean | 73.5 / 76.33 | 71.5 / 73.2 |

The scale wall did not move: national 0/16 and wins 0/16 on both legs,
as on every recent band. What moved is underneath it — survival,
standing, wave-5 reach, and wave-4 kills where alien gear exists.

Per-seed trajectories (before → after; days/end/standing):
112801 survived 150/199 → survived 150/695 (w5); 112802 survived
150/460 → survived 150/540; 112803 lost 114/450 → survived 150/400;
112804 lost 87/320 → survived 150/685; 112805 lost 119/170 → lost
142/415; 112806 lost 135/350 → lost 135/350 (identical fought rows —
tier-1 gear throughout, the control); 112807 lost 50/50 (w3) → lost
64/125 (w4); 112808 lost 112/199 → lost 125/199; 112809 lost 85/150 →
survived 150/325; 112810 lost 148/470 → lost 109/199; 112811 survived
150/510 → survived 150/510 (no fought rows either leg); 112812
survived 150/199 → survived 150/199 (no fought rows); 112813 lost
114/199 → survived 150/199; 112814 lost 124/375 → survived 150/199;
112815 survived 150/435 → survived 150/490; 112816 survived 150/199 →
lost 145/199 (but with a wave-4 kill on day 39).

## 3. Per-fight tables

### Before leg — 16 fought fights, 0 kills (dpr = party damage/round)

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Lead tier |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112803 | 86 | audit | 4 | fled | F3 | 104.00 | 803 | 49 | 1 |
| 112803 | 92 | eulogy | 3 | fled | F2 | 107.67 | 663 | 60 | 3 |
| 112803 | 94 | suburb | 4 | fled | F3 | 108.50 | 1045 | 36 | 3 |
| 112804 | 63 | congregation | 3 | fled | F3 | 108.33 | 764 | 28 | 1 |
| 112804 | 74 | spoiler | 2 | fled | F2 | 147.50 | 1059 | 28 | 1 |
| 112804 | 85 | cancellation | 6 | fled | F3 | 93.50 | 1108 | 25 | 1 |
| 112806 | 82 | strike | 15 | fled | OTHER | 42.67 | 464 | 48 | 1 |
| 112806 | 90 | audit | 15 | fled | OTHER | 38.93 | 715 | 39 | 1 |
| 112806 | 112 | algorithm | 1 | monster left | mFlee | 35.00 | 1094 | 80 | 1 |
| 112809 | 46 | algorithm | 5 | fled | F3 | 82.20 | 662 | 38 | 1 |
| 112810 | 41 | influencer | 7 | fled | F3 | 98.14 | 279 | 27 | 2 |
| 112810 | 42 | audit | 2 | fled | F3 | 49.00 | 1066 | 30 | 1 |
| 112810 | 45 | algorithm | 6 | fled | F3 | 53.50 | 747 | 42 | 1 |
| 112810 | 52 | algorithm | 3 | fled | F3 | 55.00 | 880 | 49 | 1 |
| 112810 | 54 | congregation | 3 | lead died | F8 | 64.67 | 747 | 0 | 1 |
| 112814 | 71 | influencer | 7 | fled | F2 | 109.00 | 229 | 32 | 1 |

### After leg — 29 fought fights, 7 kills

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Lead tier |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112802 | 110 | eulogy | 1 | fled | OTHER | 82.00 | 1007 | 28 | 1 |
| 112802 | 112 | eulogy | 1 | fled | OTHER | 267.00 | 803 | 15 | 1 |
| 112802 | 113 | reunion | 5 | **kill** | vKill | 264.40 | 0 | 62 | 4 |
| 112802 | 113 | strike | 4 | **kill** | vKill | 286.25 | 0 | 46 | 1 |
| 112802 | 114 | strike | 4 | **kill** | vKill | 264.00 | 0 | 44 | 4 |
| 112802 | 114 | congregation | 4 | **kill** | vKill | 276.75 | 0 | 28 | 1 |
| 112802 | 117 | network_note | 4 | fled | F2 | 214.25 | 350 | 32 | 1 |
| 112802 | 118 | cancellation | 2 | fled | F3 | 443.00 | 717 | 28 | 1 |
| 112802 | 123 | reunion | 4 | **kill** | vKill | 347.25 | 0 | 37 | 1 |
| 112804 | 43 | algorithm | 4 | fled | F3 | 99.00 | 609 | 29 | 1 |
| 112804 | 48 | audit | 11 | fled | F2 | 109.82 | 81 | 13 | 1 |
| 112804 | 70 | influencer | 10 | fled | F2 | 85.90 | 118 | 25 | 1 |
| 112804 | 76 | reunion | 9 | fled | F3 | 77.00 | 524 | 22 | 1 |
| 112805 | 33 | algorithm | 2 | fled | F3 | 49.00 | 1066 | 30 | 1 |
| 112806 | 82 | strike | 15 | fled | OTHER | 42.67 | 464 | 48 | 1 |
| 112806 | 90 | audit | 15 | fled | OTHER | 38.93 | 715 | 39 | 1 |
| 112806 | 112 | algorithm | 1 | monster left | mFlee | 35.00 | 1094 | 80 | 1 |
| 112808 | 40 | eulogy | 3 | fled | F3 | 230.33 | 293 | 20 | 2 |
| 112808 | 65 | influencer | 3 | fled | F3 | 41.67 | 808 | 23 | 1 |
| 112810 | 46 | reunion | 6 | fled | F3 | 61.00 | 921 | 38 | 1 |
| 112810 | 50 | congregation | 3 | fled | F3 | 81.33 | 829 | 13 | 1 |
| 112810 | 52 | suburb | 6 | fled | F3 | 64.17 | 952 | 33 | 1 |
| 112810 | 62 | influencer | 4 | **kill** | vKill | 219.50 | 0 | 31 | 4 |
| 112810 | 81 | eater | 4 | fled | F3 | 57.75 | 841 | 6 | 1 |
| 112813 | 38 | strike | 4 | fled | F3 | 71.50 | 726 | 23 | 1 |
| 112813 | 41 | reunion | 2 | fled | F3 | 172.00 | 933 | 23 | 3 |
| 112813 | 81 | suburb | 1 | fled | F6 | 49.00 | 1370 | 65 | 1 |
| 112814 | 59 | influencer | 3 | fled | F3 | 67.67 | 711 | 37 | 1 |
| 112816 | 39 | algorithm | 3 | **kill** | vKill | 385.33 | 0 | 33 | 4 |

The 112806 rows are identical on both legs to the decimal (42.67 /
38.93 / 35.00, same days, same HP left) — an all-tier-1 village the
lever multiplies by exactly one. That is the control working. The
after-leg median row is 112804 d70 (85.9 dpr, fled with the monster at
118 HP) — an ordinary-gear party in a long fight. The kills sit far
above it (219–385 dpr); the median never sees them.

## 4. Village assessment, in plain words

Sixteen villages, two histories each. With the lever off, ten villages
die before day 150 and not one kills a wave-4 monster in sixteen
fought fights — the closest calls are 112810's influencer left at
279 HP and 112814's at 229, both fled. With the lever on, six villages
die, ten survive, and seven wave-4 monsters die — five of them to one
village (112802, days 113–123, a party carrying a tier-4 weapon and a
phase blade killing in four to five rounds at 264–347 damage a round),
one to 112810 (day 62, tier-4 lead, 219.5 dpr — the same village whose
before-leg lead died in a congregation fight on day 54), and one to
112816 on day 39 (tier-4 lead striking for 210–221 a round with the
tier note beside it). So the pilot's one-seed caveat softens but does
not dissolve: kills spread from one seed in eight to three seeds in
sixteen, still concentrated where the alien gear already is (5 of 7 on
112802), and thirteen seeds kill nothing on either leg. The lever
makes geared parties finish fights; it does not give ordinary villages
a kill they didn't have. What it visibly does for ordinary villages is
indirect — after-leg villages survive longer and stand higher (median
standing 260 → 338), but that is trajectory divergence on 16 seeds
(pool 55 → 95, fought 16 → 29), not a claimed lever effect on its own.

Who died and why: villager+person deaths 204 → 217 total (12.75 →
13.56 per run; pooled 10.26 → 9.77 per 100d — the rate fell because
villages lived longer). Causes are dominated by the wild and monsters
(before: "the wild" 66, "monster" 63, contest 13, wounds 8,
starvation 7; after: "the wild" 101, "monster" 46, wounds 11, arena
11, contest 10, starvation 9). The after leg buried more people in
the wild while losing fewer to monsters outright — more expeditions
launched (pool nearly doubled), more exposure, more kills, more
wild deaths. That trade is the honest cost shape, and it stayed inside
every frozen guardrail definition. The blank this arm fills is the
enablement question itself: answered no, on the frozen bar, with the
reason located in the metric (§7), not in the mechanism — the proof
test shows the multiplier firing exactly as designed (lead ×2.0, ally
×1.5, volley ×2.0, tier-1 identity, default shape), and the kill
count moved 0 → 7.

## 5. Sense-testing

I read the fight transcripts. They read like people fighting. The
112802 day-113 reunion kill: Daniyar strikes for 165 (tier ×2.5),
Amina with a phase blade for 104 (tier ×2.0), Francois with a machete
for 25 — the tier notes sit legibly beside the strikes, gear absorbs
blows ("Amina's gear absorbs 40"), Francois goes down in round 4,
Daniyar holds on a committed-finish read ("two blows from falling"),
and Amina finishes it at 19 HP. The 112816 algorithm kill has Juliana
drawing the monster's eye ("Me. I'm the problem."), bellowing a War
Cry that buys a breath, blood-trail bonuses stacking beside the tier
multiplier. The ordinary-gear contrast is 112804's long flees —
85–110 dpr over 10–11 rounds, monster left at 81–118 HP, party runs:
winnable races walked away from, the flee rule still the binding
constraint there, exactly as the pilot found (5 winnable flees on the
after leg). Villager lines in the corpus read as people with errands
and opinions ("Thirst doesn't negotiate. Going."), not counters. One
cosmetic oddity, noted not chased: a vKill log closes with "The lead
falls — the pack's coordination shatters" (the monster's lead), which
reads oddly next to a village win. Nothing robotic or static stood
out; the robotic risk in this arm was never dialogue, it was whether
damage numbers would look arbitrary — they don't, the tier note
explains each jump.

## 6. Panel and telemetry

**Balanced panel** (`tierconfirm-b-panel-before.json.gz` /
`tierconfirm-b-panel-after.json.gz`, `tierconfirm-b-panel.md`): 16
paired cases, decision **review_required** (exit 2), no
`regression_signal` line. Village deaths per run 91.31 → 99.25,
paired delta +7.94, `regression_watch` (interval −0.56 to 17, crosses
zero). Village deaths per 100 days (panel per-seed-mean) 76.33 →
73.2, delta −3.13, `no_material_signal`. Community loss 0.625 →
0.375, delta −0.25. National and wins 0 both legs; table entry/sitting
`not_observed` (FIELD leg does not instrument it). The panel is the
instrument, not the judge; review concludes the deaths-per-run rise is
the survival effect (villages alive more days bury more people in
total while dying at a lower rate) plus more monsters in the count
(§7), and it does not change the verdict, which D1 already decided.

**Telemetry check** against the scale-wall baseline refused the input,
exit 2: "all 16 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs." This is the known recorder-row
refusal pattern from prior arms. Per prereg it is reported as-is, not
forced with `--allow-recorder-corpus`, and the baseline is not rolled.

## 7. Metric review (mandatory)

- **D1 failed while everything it was proxying for improved. That is
  a metric problem, recorded for the NEXT run — this run stays NO-GO.**
  Median dpr pooled over fought rows weights seeds by fought count and
  is composition-sensitive in both directions: the pilot's median
  exploded (×2.86) because its after pool was 15/22 one geared seed;
  this confirm's median flatlined (×0.978) because the after pool
  grew with ordinary-gear fights (29 fought, 23 with tier-1 leads;
  only 12/29 rows had any tier>1 fighter) while the before pool was
  small and accidentally strong (16 fought, median row ~88 dpr, six
  rows ≥98). Meanwhile mean dpr rose ×1.91 (81.1 → 154.6),
  line-crossings went 1 → 12, and kills 0 → 7. A median over a pool
  whose composition the lever itself changes (more fights taken, more
  expeditions launched) cannot carry an enablement verdict alone.
  Proposed revision for the next arm, to be pre-registered there, not
  applied here: keep K1 primary; replace pooled-median D1 with either
  (a) median dpr over rows with any tier>1 fighter (the population the
  lever can move), or (b) a per-seed estimator (median of per-seed
  median dpr), or (c) line-crossing share. On this band, (a) would
  read: before rows with any tier>1 fighter 8/16, after 12/29 — the
  numbers are in the corpora for whoever pre-registers it. Until a
  new prereg freezes a revised bar and a fresh band runs it, the flag
  stays off. That is §14 working as intended, not a loophole.
- **One-seed concentration, honestly:** kills by seed after leg —
  112802: 5, 112810: 1, 112816: 1; thirteen seeds kill on neither leg.
  Per-seed median dpr (seeds with fought rows): before {112803: 107.67,
  112804: 108.33, 112806: 38.93, 112809: 82.2, 112810: 55, 112814: 109};
  after {112802: 267, 112804: 92.45, 112805: 49, 112806: 38.93,
  112808: 136, 112810: 64.17, 112813: 71.5, 112814: 67.67, 112816:
  385.33}. Paired seeds fought on both legs (112804, 112806, 112810,
  112814) show medians flat-to-down — trajectory divergence (different
  fights, different days), not lever harm: 112806 is byte-identical,
  and the geared seeds that kill on the after leg (112802, 112816)
  fought zero wave-4 fights on the before leg, so no paired estimator
  can see the effect. The effect lives exactly where pairing breaks.
- **G1's deaths count is mostly monsters.** The frozen count
  (`deaths.length`) includes monster deaths: before 1257 monster /
  195 villager / 9 person; after 1371 / 211 / 6. The guardrail
  therefore partly punishes the lever for killing more monsters
  (expedition monster deaths 474 → 546). It passed anyway, under all
  three definitions. Villager+person deaths alone: 12.75 → 13.56 per
  run, pooled 10.26 → 9.77/100d, per-seed-mean 10.7 → 10.22/100d —
  also inside any +8-style bar. Next arm should pre-register a
  villager-only co-guardrail (MEASUREMENT §14c roster rule) alongside
  or instead of the inherited count. Not re-scored here.
- **K1 passed against a zero.** Before-leg kills were 0/16, so any
  after kill cleared the rate comparison. The substance is the count
  (7, across 3 seeds, 12 line-crossings vs 1) — but a future bar
  should not be satisfiable by a single kill against a zero baseline;
  consider a minimum kill count or rate floor in the next prereg.
- **Pool growth is trajectory divergence, again.** Pool 55 → 95,
  fought 16 → 29, concentrated on 112802 (pool 2 → 21) and 112804
  (13 → 28). The lever plausibly feeds this (kills → standing → more
  launches) but 16 seeds cannot separate that from divergence; no
  claim is made on pool size.
- **Kill taxonomy (§14a): METRIC-BROKEN, not CONCEPT-DEAD.** The
  mechanism fired (proof 24/24; tier notes in live logs; identical
  tier-1 control rows), the outcome metric moved (kills 0 → 7 across
  3 seeds vs pilot's 1), the guardrail held under all three
  definitions — and the secondary median bar, pooled over a
  composition-shifting pool, could not see it. The lever returns to
  the queue with a corrected pre-registration; that is a new run on a
  fresh band, not a re-score of this one. Enablement is blocked until
  then, and this evidence is the record of why.

## 8. Convergence

**Converging.** The gear-tier lever does what it says — geared parties
kill wave-4 monsters in 3–5 rounds where the before leg killed none in
sixteen fights — and the deaths cost stayed inside the guardrail
under every definition this time. But enablement is blocked by the
frozen median bar, kills remain concentrated in the villages that
already hold alien gear (3 of 16 seeds), five after-leg fights were
still winnable races walked away from, and the scale wall is unmoved
(national 0/16, wins 0/16). Next blanks, in order: (1) a re-preregistered
confirm with a composition-proof damage bar (§7 options) + villager-only
deaths co-guardrail + kill-count floor, on a fresh band — the only
route to flipping this flag; (2) survival/flee work for the winnable
flees; (3) gear access for ordinary villages, without which this lever
only enriches the geared. The damage formula itself is closed as a
question; its measurement is what failed.

## Files

- Prereg: `evidence/2026-12-04/sim-tierconfirm-b-prereg.md` (`c25452505`)
- Instruments: `scripts/tierconfirm-field-driver-b.js`,
  `scripts/analyze-tierconfirm-b.js`, `scripts/build-tierconfirm-b-panels.js`,
  `scripts/test-tierconfirm-b.js` (`718d6d389`; proof 24/24, selftest 60/60)
- Corpora: `evidence/2026-12-04/perseed-tierconfirm-b-before/` (16),
  `perseed-tierconfirm-b-after/` (16)
- Analyses: `tierconfirm-b-before-analysis.json`,
  `tierconfirm-b-after-analysis.json`, `tierconfirm-b-compare.json`
  (verdict NO-GO, D1 named)
- Panel: `tierconfirm-b-panel-before.json.gz`,
  `tierconfirm-b-panel-after.json.gz`, `tierconfirm-b-panel.json`,
  `tierconfirm-b-panel.md` (review_required)
- Determinism (W2): `perseed-tierconfirm-b-d2/` (112801, 112802 —
  byte-identical to corpus)
- No `src/js` change; TIERSTRIKE remains default OFF (opt-in
  `TIERSTRIKE=1` only). Enablement proof (default-on equivalence /
  opt-out identity) not run — it is conditional on ENABLE-GO, which
  did not happen.
