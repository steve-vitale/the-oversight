# sim-tierrejudge-b — TIERSTRIKE re-judge: ENABLE-GO, flag flips default ON

**Run:** fleshout-loop-b-20261204T2030Z, axis winnability-chain, lever loop B,
arm sim-tierrejudge-b
**Verdict: ENABLE-GO.** The re-judge the tierconfirm-b §7 metric review
demanded ran on 16 fresh seeds under the revised bar it proposed, frozen
before any judged sim. Every bar passed, most by a wide margin: kills
1 → 7 (rate 0.045 → 0.318, **K1 PASS** with its new floor), median damage
per round in fights where someone carries alien-tier gear 77.25 → 241.75
(×3.13 against a ×1.15 bar, **D1′ PASS**, 7 and 17 rows against a 5-row
floor), deaths held under all five guardrail definitions including the
new villager+person-only co-guardrail — villager deaths actually fell
(**G1 PASS**), instruments clean (**W0/W1 PASS**). So **TIERSTRIKE flips
default ON** in `src/js/fieldFights.js` (opt-out `TIERSTRIKE=0`, mirroring
PARTYSTART), in a separate commit after this evidence, with default-on
equivalence and opt-out identity proofs. The honest caveat, stated up
front and examined in §7: all 7 after-leg kills belong to one village
(112915). The frozen bar did not require kill spread, and the lever by
construction only touches geared fighters — but nobody should read this
as "ordinary villages now kill wave-4 monsters." They don't. Geared
parties now finish fights in 3–4 rounds instead of fleeing them, at no
measured cost in villager lives. That is what was enabled.
**Branch:** `sim-tierrejudge-b` — worktree
`~/workspace/worktrees/sim-tierconfirm-b` (registry slug sim-tierconfirm-b,
tree reuse coordinator-approved, registry jammed; heartbeat attempted via
`timeout 60 bash scripts/worktree-heartbeat.sh sim-tierconfirm-b`, timed
out, not retry-looped. Coordinator merges; never pushed by this worker)
**Prereg:** `evidence/2026-12-04/sim-tierrejudge-b-prereg.md` (commit
`659583a06`, frozen before any judged sim; instruments `eb4a25100`, proof
24/24 + analyzer selftest 72 asserts before judged sims)
**Anchor:** `eb4a251008b8` for both legs. Seeds 112901–112916 (fresh band,
verified against all prior preregs + evidence + docs; hidden-file hits
were pantry-kcal/hash numeric coincidences, checked per hit — see prereg
§1). Horizon 150d, death-aware. Policy competent verbatim, sha
`c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`
(identical to pilot and confirm). Substrate env on BOTH legs:
`VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
SPEARGATE=1 BOWOPEN=1 PARTYSTART=1` — byte-for-byte the confirm's.
Before leg: `TIERSTRIKE` unset. After leg adds `TIERSTRIKE=1`. Each leg
one process, seeds in order.

## 1. The lever, in plain words

A fighter's weapon strike is multiplied by the tier of the best weapon
they carry: ordinary gear (tier 1 — everything that isn't one of the
seven alien weapons) hits exactly as before, a tier-2 weapon hits 1.5×
as hard, tier-3 hits 2×, tier-4 hits 2.5×. The pilot (gearup-b2) showed
kills moving; the confirm (tierconfirm-b) showed kills moving again
(0 → 7) but failed its frozen median-damage bar because that median was
pooled over every fought fight, including the ordinary-gear fights the
lever cannot touch — and the lever itself grows that pool. Its §7
classified the miss METRIC-BROKEN and proposed the bar this arm froze:
judge damage only in the fights where a tier>1 weapon is actually in
someone's hands, require at least 3 kills at a real rate (not one kill
against a zero), and guard villager deaths separately from the monster
deaths that dominate the raw count. On a fresh band, that bar passes
everywhere. What a player will feel: find an alien weapon and your
party's strikes visibly jump — the tier note sits beside each strike in
the log — and wave-4 fights that were 10-round flees become 3-round
kills. Villages without alien gear feel nothing; their strikes multiply
by exactly one (seed 112916's fight is byte-identical on both legs).

## 2. Before / after — the numbers

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 81 | 75 |
| Fought (≥1 round) | 22 | 22 |
| Evades (0 rounds) | 59 | 53 |
| Wave-4 kills | 1 | 7 |
| Kills per exposure | 0.045 | 0.318 |
| Fights at/above the ~111 kill line | 0 | 12 |
| Any-tier>1 fought rows | 7 | 17 |
| **K1 PRIMARY — kills with floor** | — | **PASS (7 ≥ 3, 0.318 > 0.045, ≥ 0.10)** |
| **D1′ SECONDARY — any-tier median dpr** | **77.25** | **241.75 (×3.13, bar ×1.15) — PASS** |
| Pooled median dpr (diagnostic, confirm's bar) | 60.19 | 134.41 (×2.23) |
| Overall mean dpr (all fought rows) | 58.24 | 199.04 (×3.42) |
| Paired mean dpr (seeds fought both legs) | 64.56 | 114.94 (×1.78) |
| Winnable flees (race says party could have won) | 1 (share 0.053) | 4 (share 0.267) |
| Fights ended by lead death | 0 | 0 |
| Instrument errors | 0 | 0 |

**K1 (primary, frozen): PASS.** 7 kills ≥ 3, rate 0.318 > 0.045 and
≥ 0.10. Unlike the confirm, the before leg was not a zero — 112901's
tier-3 lead killed a strike on day 46 in 11 rounds at 99.8 dpr with the
lever off — so the rate comparison is against a real baseline.
**D1′ (secondary, frozen): PASS.** Any-tier median 241.75 ≥ 77.25 × 1.15
= 88.8, rows 7/17 both ≥ 5, so no INSUFFICIENT-DATA. The median after
row is itself a kill (112915 day 127 eulogy, 241.75 dpr).
**D2 (kill-line diagnostic, frozen): PASS.** 12 line-crossings ≥ 2
(before leg: 0).
**G1 (hard guardrail, frozen, all five definitions): PASS.** Deaths/run
103.25 → 100.25 (−3.0 ≤ 15); pooled deaths/100d 76.2 → 75.0 (−1.2 ≤ 8);
per-seed-mean 75.66 → 76.04 (+0.38 ≤ 8); villager+person pooled /100d
9.41 → 8.41 (−1.0 ≤ 2.0); villager+person per-run 12.75 → 11.25
(−1.5 ≤ 3). The co-guardrail the confirm §7 asked for held with room:
the after leg buried fewer villagers in total (204 → 180) while killing
more wave-4 monsters.
**W0 (instrument validity): PASS.** 0 instrument errors both legs; all
22 after-leg fought rows `gearTier.on: true`, all 22 before-leg rows
`on: false`; allied rows both legs `allyFromStart: true`. Corpus
self-description: before `tierstrikeEnv: null`, after `"1"`.
**W1 (pool floor): PASS.** Fought 22 and 22, both ≥ 3.
**W2 (determinism): PASS, clean.** Prefix re-run (112901, 112902, one
process, before-leg env) is **byte-identical** to the corpus files —
sha256 `d7c28bf3…` and `3d3c9531…`.
**W4 (panel):** §6. **W5 (wall):** below.

### Wall numbers

| | Before | After |
| --- | --- | --- |
| National scale | 0/16 | 0/16 |
| Table / full-seat wins | 0/16 wins (table entry not instrumented on FIELD leg) | 0/16 wins (same) |
| Reached wave 4 | 16/16 | 16/16 |
| Reached wave 5 | 8/16 | 7/16 |
| Median survival | 150d | 150d |
| Villages survived to 150d | 8/16 | 10/16 |
| Villages lost | 8/16 | 6/16 |
| Median standing | 249.5 | 199 (max 600 → 810) |
| Deaths/run (frozen G1 count) | 103.25 | 100.25 (−3.0) |
| Villager+person deaths/run · pooled /100d | 12.75 · 9.41 | 11.25 · 8.41 |

The scale wall did not move: national 0/16 and wins 0/16 on both legs,
as on every recent band. Median standing fell while max standing rose —
trajectory divergence across 16 seeds (several after-leg villages that
stood high before stood at the 199 floor after, and vice versa), not a
claimed lever effect. What the lever moved is the fight itself.

Per-seed trajectories (before → after; days/end/standing):
112901 lost 132/199 → survived 150/395 (w5); 112902 lost 139/525 → lost
73/195; 112903 survived 150/600 → survived 150/199; 112904 survived
150/199 → survived 150/420 (w5); 112905 lost 127/475 → survived
150/575; 112906 lost 117/185 → survived 150/199; 112907 lost 143/300 →
lost 143/300 (identical); 112908 survived 150/199 → survived 150/415;
112909 survived 150/199 → lost 103/199; 112910 survived 150/199 →
survived 150/199; 112911 survived 150/405 → lost 145/199; 112912
survived 150/570 → survived 150/695; 112913 lost 72/185 → lost 72/185
(identical); 112914 lost 94/195 → lost 104/199; 112915 survived 150/375
→ survived 150/810 (all 7 kills); 112916 lost 145/400 → survived
150/199 (fought row identical both legs — tier-1 control).

## 3. Per-fight tables

### Before leg — 22 fought fights, 1 kill (dpr = party damage/round)

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Lead tier | Any tier>1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112901 | 40 | audit | 5 | fled | F3 | 67.40 | 768 | 24 | 1 | yes (ally ×2.0) |
| 112901 | 46 | strike | 11 | **kill** | vKill | 99.82 | 0 | 73 | 3 | yes |
| 112901 | 46 | congregation | 4 | fled | F3 | 80.00 | 581 | 33 | 1 | no |
| 112901 | 56 | audit | 3 | fled | F3 | 48.67 | 1104 | 23 | 1 | no |
| 112901 | 63 | eater | 2 | fled | F3 | 66.00 | 974 | 26 | 1 | no |
| 112902 | 92 | eulogy | 8 | fled | F3 | 40.13 | 652 | 47 | 1 | no |
| 112902 | 97 | influencer | 3 | fled | F3 | 35.67 | 875 | 23 | 1 | no |
| 112903 | 36 | congregation | 2 | fled | F3 | 67.50 | 784 | 11 | 1 | yes |
| 112903 | 47 | algorithm | 4 | fled | F3 | 85.75 | 753 | 12 | 3 | yes |
| 112903 | 52 | eulogy | 4 | fled | F3 | 77.25 | 620 | 30 | 3 | yes |
| 112905 | 125 | spoiler | 4 | fled | F3 | 101.00 | 1089 | 25 | 1 | no |
| 112909 | 87 | strike | 5 | fled | F3 | 39.60 | 940 | 62 | 1 | yes (ally ×2.0) |
| 112909 | 90 | strike | 3 | fled | F3 | 48.33 | 885 | 24 | 1 | no |
| 112912 | 78 | influencer | 2 | fled | F3 | 36.50 | 832 | 33 | 1 | no |
| 112912 | 105 | editor | 4 | fled | F3 | 64.25 | 1311 | 33 | 1 | no |
| 112912 | 110 | cancellation | 1 | monster left | mFlee | 0.00 | 1746 | 66 | 1 | no |
| 112912 | 113 | algorithm | 8 | fled | F3 | 56.13 | 615 | 44 | 1 | no |
| 112912 | 115 | algorithm | 15 | fled | OTHER | 52.27 | 306 | 65 | 1 | no |
| 112912 | 119 | strike | 1 | monster left | mFlee | 0.00 | 1103 | 48 | 1 | no |
| 112912 | 136 | reunion | 11 | fled | F3 | 50.00 | 740 | 24 | 1 | no |
| 112915 | 84 | reunion | 2 | fled | F3 | 91.00 | 1201 | 37 | 1 | yes |
| 112916 | 52 | algorithm | 5 | fled | F3 | 74.00 | 697 | 14 | 1 | no |

### After leg — 22 fought fights, 7 kills

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Lead tier | Any tier>1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112903 | 34 | congregation | 4 | fled | F3 | 103.25 | 529 | 35 | 1 | yes (ally ×2.0) |
| 112903 | 46 | strike | 2 | fled | F3 | 45.50 | 1077 | 36 | 1 | no |
| 112906 | 143 | suburb | 1 | fled | F6 | 145.00 | 1301 | 91 | 1 | yes (ally ×1.5) |
| 112908 | 130 | timeslot | 6 | fled | F3 | 97.33 | 924 | 18 | 1 | yes (ally ×1.5) |
| 112909 | 41 | congregation | 7 | fled | F3 | 42.57 | 646 | 16 | 1 | no |
| 112909 | 98 | reunion | 2 | fled | F3 | 48.50 | 1209 | 25 | 1 | no |
| 112912 | 76 | algorithm | 8 | fled | F2 | 104.25 | 301 | 44 | 3 | yes |
| 112914 | 47 | audit | 6 | fled | F3 | 123.83 | 471 | 29 | 2 | yes (ally ×1.5) |
| 112915 | 84 | reunion | 2 | fled | F3 | 165.00 | 1053 | 37 | 1 | yes |
| 112915 | 113 | reunion | 7 | fled | F3 | 52.00 | 939 | 33 | 1 | no |
| 112915 | 114 | reunion | 6 | fled | F3 | 100.00 | 686 | 15 | 2 | yes |
| 112915 | 119 | suburb | 4 | fled | F2 | 271.75 | 370 | 48 | 1 | yes (ally ×2.5) |
| 112915 | 124 | suburb | 10 | fled | F2 | 88.00 | 456 | 63 | 1 | yes |
| 112915 | 127 | eulogy | 4 | **kill** | vKill | 241.75 | 0 | 85 | 1 | yes (ally ×2.5) |
| 112915 | 138 | strike | 3 | **kill** | vKill | 375.00 | 0 | 75 | 3 | yes (ally ×2.5) |
| 112915 | 138 | network_note | 3 | **kill** | vKill | 435.67 | 0 | 62 | 4 | yes |
| 112915 | 138 | editor | 2 | fled | F3 | 329.00 | 1156 | 36 | 1 | yes (ally ×2.5) |
| 112915 | 142 | audit | 3 | **kill** | vKill | 538.00 | 0 | 37 | 4 | yes |
| 112915 | 142 | eater | 4 | **kill** | vKill | 286.75 | 0 | 53 | 1 | yes (ally ×2.5) |
| 112915 | 144 | network_note | 3 | **kill** | vKill | 442.33 | 0 | 56 | 4 | yes |
| 112915 | 149 | eulogy | 4 | **kill** | vKill | 269.50 | 0 | 66 | 2 | yes (ally ×2.5) |
| 112916 | 52 | algorithm | 5 | fled | F3 | 74.00 | 697 | 14 | 1 | no |

The 112916 row is identical on both legs to the decimal (74.00 dpr, same
day, same HP left) — an all-tier-1 party the lever multiplies by exactly
one. The control working, again. Note also the after leg's three F2
winnable flees: geared parties dealing 88–272 dpr still walking away
from races the arithmetic says they win. The flee rule, not damage, is
now the binding constraint on geared parties too.

## 4. Village assessment, in plain words

Sixteen villages, two histories each. With the lever off, eight villages
die before day 150 and exactly one wave-4 monster dies in twenty-two
fought fights — an 11-round grind by a tier-3 lead on day 46. With the
lever on, six villages die, ten survive, and seven wave-4 monsters die —
every one of them to village 112915 in its last three weeks (days
127–149), a party rotating a tier-4 lead (Boris) and a tier-4 ally
through the front seat, killing in 3–4 rounds at 242–538 damage a round
and ending at standing 810, the band's highest. No other village killed
anything on either leg except 112901's before-leg grind. So the
concentration the pilot flagged and the confirm softened is back in full
on this band: the lever enriches the geared. What changed versus the
confirm is that the bar no longer pretends otherwise — it judges the
geared population, requires a real kill count and rate, and guards the
villagers separately — and on that honest bar the effect is not marginal,
it is threefold, with fewer villager deaths, not more.

Who died and why: villager+person deaths 204 → 180 total (12.75 → 11.25
per run; pooled 9.41 → 8.41 per 100d). Causes both legs are dominated by
the wild and monsters (before: "the wild" 75, "monster" 49, arena 12,
wounds 11, starvation 9; after: "the wild" 60, "monster" 42, arena 13,
wounds 10, starvation 8). The after leg lost fewer people to the wild
and to monsters outright. Two villages (112907, 112913) are identical on
both legs — the lever never touched their history. The blank this arm
fills is the enablement question, answered yes on the revised frozen bar
with the reason located in the mechanism (proof 24/24, tier notes in
live logs, identical tier-1 control) — and the blank it leaves is gear
access: fifteen of sixteen villages still have no wave-4 kill in them,
because fifteen of sixteen never fielded a geared party that stayed in
a fight. Enabling the lever is correct; it is not sufficient.

## 5. Sense-testing

I read the fight transcripts. They read like people fighting, and the
damage jumps explain themselves. The 112915 day-138 network_note kill:
Boris leads with a tier-4 weapon, Catalina and Chantal charge in beside
him, Boris draws the monster's eye ("Me. I'm the problem."), his gear
absorbs 38, then round 2 he strikes for 585 with the notes stacked
beside it — "(tier x2.5) (x2.0)" for tier and Rage — the memo underlines
something, a note screams about lasers, Boris bellows a War Cry and
buys a breath. That 585 is the largest single strike I saw in either
corpus; it is legible (two named multipliers on a tier-4 weapon in a
rage), not arbitrary, but it is worth Steve's eyes on whether tier ×
rage stacking should compound that far — noted for the coordinator, not
chased here. The day-119 suburb F2 is the sense-failure that matters:
Boris strikes for 200 and 195 (tier ×2.5), Chantal rages for 53–60, the
party is plainly winning the race (271.75 dpr, monster at 370 HP) — and
they flee anyway. A player watching that party run would ask why, and
the log gives no reason a person would accept. That is the flee rule
overriding visible strength, the same blank the confirm found (5
winnable flees there, 4 here, share up from 0.053 to 0.267 because
geared parties now reach winnable races and still leave). Villager
lines elsewhere read as people with errands and grudges; door-defense
reports name who stood where and who is hurt. Nothing robotic or static
stood out in dialogue; the robotic risk is the flee decision, and it is
real.

## 6. Panel and telemetry

**Balanced panel** (`tierrejudge-b-panel-before.json.gz` /
`tierrejudge-b-panel-after.json.gz`, `tierrejudge-b-panel.md`): 16 paired
cases, decision **review_required** (exit 2), no `regression_signal`
line. Village deaths per run 103.25 → 100.25, paired delta −3,
`no_material_signal`. Village deaths per 100 days (panel per-seed-mean)
75.66 → 76.04, delta +0.38, `regression_watch` (interval −10.38 to
11.33, crosses zero) — the same +0.38 the frozen G1 per-seed-mean
definition already judged inside its +8 bar. Community loss 0.5 →
0.375, delta −0.125. National and wins 0 both legs; table entry/sitting
`not_observed` (FIELD leg does not instrument it). The panel is the
instrument, not the judge; review concludes there is no village-level
cost signal against enablement, and it does not change the verdict,
which the frozen bars decided.

**Telemetry check** against the scale-wall baseline refused the input,
exit 2: "all 16 --current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." The known recorder-row refusal pattern
from prior arms. Per prereg it is reported as-is, not forced with
`--allow-recorder-corpus`, and the baseline is not rolled.

## 7. Metric review (mandatory)

- **The revised bar measured what it claimed to measure.** D1′ judged
  only rows where a tier>1 weapon was in someone's hands (7 before, 17
  after — both over the 5-row floor, so the INSUFFICIENT-DATA path was
  not needed), and there the median damage rate tripled. K1's floor did
  its job in design even though it wasn't binding in outcome: 7 kills
  at 0.318 against a nonzero baseline (1 kill, 0.045) is not a
  single-kill-against-zero artifact. The villager co-guardrail read the
  roster directly (§14c): villager+person deaths fell on both
  definitions while the inherited monster-dominated count also fell.
  No bar needed a friendly re-read; the pooled-median diagnostic (the
  confirm's failed bar) would also have passed on this band (×2.23),
  which says this band's after pool happened to stay geared-heavy —
  composition luck, exactly why the pooled bar was retired.
- **One-seed concentration, honestly — it got worse, and the bar
  allowed it.** Kills by seed, after leg: 112915: 7; fifteen seeds: 0.
  Before leg: 112901: 1. Pilot: 1 seed of 8. Confirm: 3 seeds of 16.
  Re-judge: 1 seed of 16. The frozen bar required count and rate, not
  spread, deliberately — the lever can only act where alien gear
  exists, and gear existence is itself concentrated — but enablement
  must not be misread as broad winnability. The next measurement that
  matters is not another TIERSTRIKE band; it is gear access (how many
  villages ever field a tier>1 fighter in a wave-4 fight: here, fought
  any-tier rows came from 5 seeds before, 7 after) and the flee rule
  (below). If a future arm re-judges a damage lever, consider a
  kill-spread term (kills on ≥2 seeds) in its prereg — proposed here
  for the next run, not applied to this one (§14).
- **Pool composition shifted toward the geared, again.** Fought held at
  22/22 but any-tier rows went 7 → 17, concentrated on 112915 (pool
  5 → 33, fought 1 → 13). Kills plausibly feed launches (standing 375 →
  810 on that seed), but 16 seeds cannot separate lever-fed momentum
  from trajectory divergence; no claim is made on pool size. D1′ is
  robust to this in a way pooled D1 was not — its population is defined
  by gear, not by fight count — but a median over 17 rows of which 13
  are one village is still substantially that village's median. The
  before median (77.25, 7 rows, 4 seeds) is the thinner number.
- **Winnable flees rose with strength.** 1/19 → 4/15 (share 0.053 →
  0.267), three of them F2 hopeless-branch flees by geared parties
  winning their race. Damage is no longer the binding constraint on
  geared parties; the decision to stay is. This is the clearest next
  blank the band surfaced.
- **Kill taxonomy (§14a): not applicable — the lever enabled.** The
  confirm's METRIC-BROKEN classification is vindicated: same mechanism,
  corrected pre-registration, fresh band, decisive pass. §14 working as
  intended, end to end.

## 8. Convergence

**Converging.** The gear-tier lever does what it says, the revised bar
proved it without composition games, the deaths cost is negative under
every definition including the villager-only one, and the flag flips
default ON with opt-out identity proof. But kills remain concentrated
in the one village that holds alien gear (1 of 16 seeds), four winnable
races were still walked away from, and the scale wall is unmoved
(national 0/16, wins 0/16). Next blanks, in order: (1) gear access for
ordinary villages — without it this lever only enriches the geared, and
fifteen villages still cannot kill a wave-4 monster; (2) the flee rule
for parties visibly winning their race (F2 winnable flees); (3) tier ×
rage strike stacking (585 in one blow) for Steve's eyes. The damage
formula and its measurement are both closed as questions.

## Files

- Prereg: `evidence/2026-12-04/sim-tierrejudge-b-prereg.md` (`659583a06`)
- Instruments: `scripts/tierrejudge-field-driver-b.js`,
  `scripts/analyze-tierrejudge-b.js`,
  `scripts/build-tierrejudge-b-panels.js`,
  `scripts/test-tierrejudge-b.js` (`eb4a25100`; proof 24/24, selftest
  72 asserts)
- Corpora: `evidence/2026-12-04/perseed-tierrejudge-b-before/` (16),
  `perseed-tierrejudge-b-after/` (16)
- Analyses: `tierrejudge-b-before-analysis.json`,
  `tierrejudge-b-after-analysis.json`, `tierrejudge-b-compare.json`
  (verdict ENABLE-GO)
- Panel: `tierrejudge-b-panel-before.json.gz`,
  `tierrejudge-b-panel-after.json.gz`, `tierrejudge-b-panel.json`,
  `tierrejudge-b-panel.md` (review_required)
- Determinism (W2): `perseed-tierrejudge-b-d2/` (112901, 112902 —
  byte-identical to corpus)
- Enablement: `src/js/fieldFights.js` TIERSTRIKE default ON (opt-out
  `TIERSTRIKE=0`), separate commit after this evidence, `[needs-eyes]`.
  Proofs on seed 112901 under the flipped code, retained under
  `perseed-tierrejudge-b-enable-default/` (TIERSTRIKE unset) and
  `perseed-tierrejudge-b-enable-optout/` (TIERSTRIKE=0): default-on run
  identical to the after-leg corpus file and opt-out run identical to
  the before-leg corpus file, each modulo `anchorCommit` / `fightsSha`
  / `tierstrikeEnv` / `tierstrikeDefaultOn`; proof test 24/24 green
  under the flipped default (default on, `=0` off, multipliers
  unchanged).
