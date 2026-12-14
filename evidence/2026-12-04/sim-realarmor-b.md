# sim-realarmor-b — REALARMOR pilot: INSUFFICIENT-DATA, deaths guardrail breached

**Run:** fleshout-loop-b-20261204T2030Z, axis winnability-chain, arm
sim-realarmor-b. **Verdict: INSUFFICIENT-DATA** (frozen floor:
before-leg fixed-definition winnable flees 2 < 5 → stop, no
extension, no re-score). The primary arithmetic moved the promised
way (winnable flees 2 → 0, kills 1 → 1) but the floor binds, and
the deaths guardrail **failed** (+3.21/100d against a +2.0 bar), so
this would have been NO-GO even with a full pool. **REALARMOR stays
env-gated OFF by default; no default-enable.** The lever code lands
env-gated (proof 11/11) so a confirm-sized arm can judge it; this
pilot does not license turning it on.
**Prereg:** `evidence/2026-12-04/sim-realarmor-b-prereg.md` (commit
`fc5cfcc03`, frozen before judged sims). **Lever+instruments:**
`d496ec839`. **Band:** 112921–112928, 8 seeds × 150d death-aware,
competent verbatim (sha `c9142f66…`). **Substrate both legs:**
`VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
SPEARGATE=1 BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1`; before REALARMOR
unset, after `REALARMOR=1`. Each leg one process, seeds in order.
Heartbeat at start timed out (registry jam, noted, no retry-loop);
tree reuse coordinator-approved.

## 1. The lever, in plain words

When a party decides whether a fight is hopeless, it currently
imagines its armor is protection 4 — a flannel shirt, letting about
83% of every blow through — no matter what it actually wears. The
two winnable flees on the before leg show what that costs: Desmond's
party (lead armor 55, gear absorbing 69–72 a blow, taking 12) ran
from a Strike at **6 HP** and, three weeks later, from an Algorithm
at **53 HP** with the lead at 47 HP. The imagined damage was about
five times the real damage (P4 taken 256/359 vs real 53/73).

REALARMOR=1 makes that one judgment use the armor each fighter
actually wears (lead and each ally, same values the live absorption
uses). Nothing else changes: same race, same 0.85/1.1 margins, same
shout ladder, same floors. Off by default; in the browser the flag
can never be on; unset is byte-identical to `REALARMOR=0` (proof).
The staged proof shows the flip cleanly: a geared party (hide 30 /
leather 23, phase blade + hardlight knife) flees a Herald hopeless
at round 7 with the lever off and **kills it at round 8** with it
on, same seed; a geared solo lead likewise (flee 8r → kill 11r);
protection-exactly-4 is an exact identity.

## 2. Before / after — frozen bars

Population: fought expedition wave-4+ rows. Winnable = fixed
definition (race + not trick-leave + vTaken>0); old count alongside.

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 59 | 33 |
| Fought / evades | 17 / 42 | 12 / 21 |
| Kills / monster flees / party flees / lead deaths | 1 / 0 / 13 / 3 | 1 / 3 / 6 / 2 |
| **Winnable flees (fixed)** | **2** | **0** |
| Winnable flees (old definition) | 3 | 1 |
| Villager+person deaths | 97 / 1043d = 9.30/100d | 127 / 1015d = 12.51/100d |
| Wall: national / table / wins | 0/8 / null / 0/8 | 0/8 / null / 0/8 |
| Wave 4 / wave 5 reached | 8/8 / 4/8 | 8/8 / 3/8 |
| Median survival | 150d | 132d |
| Villages lost | 3/8 | 7/8 |

| Bar | Result |
| --- | --- |
| INSUFFICIENT floor (before winnableFixed ≥5) | **HIT — 2 < 5 → INSUFFICIENT-DATA** |
| PRIMARY (winnable after ≤ before−2 ∧ kills after ≥ before) | arithmetic PASS (0 ≤ 0, kills 1 ≥ 1) — not judged, floor binds |
| G-DEATHS (vp deaths/100d delta ≤ +2.0) | **FAIL — +3.21** (9.30 → 12.51) |
| G-LEAD (vDie after ≤ before+1) | PASS (2 ≤ 4) |
| W0 validity | PASS — 0 instrument errors; realArmor on/off rows match leg on all 29 fought rows; TIERSTRIKE on all fought; allyFromStart all fought; 0 unclassified |

Trigger mix: before flees 12× T-HOPELESS-P4 + 1× T-TRICK (the
suburb artifact, correctly excluded by the fixed definition — old
count 3 vs fixed 2); after flees 6× T-HOPELESS-P4, 0 winnableFixed,
1 old-only (a vTaken=0 hopeless flee, rtd ∞ — also correctly
excluded). Both before winnable flees are the §1 Desmond fights
(112928 d120 strike, rtk 0.03 vs rtd 5.32; d143 algorithm, rtk 0.66
vs rtd 7.73), both T-HOPELESS-P4, both lead armor 55. No other seed
produced a winnable flee on either leg — the pool is one geared
village deep, exactly the winflee2/tierconfirm concentration shape.

The after leg was run to complete the frozen design (panel +
guardrails) after the floor was already hit on the before leg; it
is not an extension and does not re-score the verdict.

## 3. Village assessment

Eight villages, two histories. Before: five survive to day 150,
three are lost (112921 d79, 112922 d94, 112925 d120); standing
199–735, all regional; the one kill and both winnable flees belong
to 112928, the geared village. After: only 112927 survives; seven
villages are lost between d109 and d140, standing collapses to 199
on five seeds, wave-5 reach falls 4/8 → 3/8. Villager+person deaths
rise 97 → 127 on slightly fewer village-days; causes shift toward
"monster" (30 → 40), "the wild" (38 → 41), arena (3 → 7), wounds
(4 → 7), starvation (0 → 4). Lead deaths in the judged population
actually fall (3 → 2) and monster flees appear (0 → 3) — parties
that stay do sometimes finish or rout the beast (112923 d100
spoiler kill, 9 rounds, lead at 67 HP). But the village-level
picture is worse everywhere else.

Honest reading: on 8 seeds this cannot separate "staying longer
gets people killed and expeditions wrecked" from trajectory
divergence (pool 59 → 33, fought 17 → 12 — different fights on
different days; 112928's geared party never even forms on the
after leg, fought 8 → 1). What can be said: the mechanism fires
exactly as designed (proof + audit fields), the two egregious
before-leg flees are the P4 misread in its purest form, and the
cost side is real enough to breach the frozen guardrail. A lever
that makes every party braver — every lead on both legs wore
armor 5–55, all above 4, so the read only ever moves toward
"stay" — needs a bigger band and probably a companion caution
(the bravery floor and leader-survival shape FLEEGUARD already
encodes) before it can be judged, let alone enabled. Blank
documented; lever left env-gated, not filled into the default game.

## 4. Sense-testing

Transcripts read like people fighting. Before d120: "Desmond's gear
absorbs 72. Walkout hits Desmond for 12 (88 left)" while Chantal
strikes for 140 (tier ×2.5) — a party visibly winning, which then
runs at monster 6 HP: the flee line is the only nonsensical beat,
and it is the bug this arm names. After d100 spoiler kill: Blooded
line, Quinn's tier-×2.0 strikes, "IN THREE ROUNDS, KWABENA WILL
BLEED" poster, gear absorbing 48–53 — coherent, consequential.
After d77 eulogy lead death (10 rounds, monster left 317): Mateo
draws the eye ("Me. I'm the problem."), shield wall with Theo,
tier-×1.5 strikes — a party that stayed and died fighting; whether
staying was wise is the balance question, but the behavior reads
human, not robotic. Retained logs are head-20 lines, so flee
moments themselves are read from branch tags + race fields (the
winflee2 recorder blank, still open).

## 5. Panel and telemetry

**Balanced panel** (`realarmor-b-panel-before/after.json.gz`,
`realarmor-b-panel.md`): 8 paired cases, decision
**review_required** (exit 2). Community loss 0.375 → 0.875,
`regression_signal` (interval 0.125–0.875); village deaths/run
96.25 → 96.75 and /100d 75.53 → 76.73, both `regression_watch`
(intervals cross zero); national/wins 0 both legs; table
not_observed. The panel agrees with the guardrail: the cost side
is the story of this band. Panel is instrument, not judge — the
verdict was already INSUFFICIENT-DATA with G-DEATHS failed.

**Telemetry** vs scale-wall baseline refused the input, exit 2:
"all 8 --current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Known recorder-row refusal;
reported as-is, not forced, baseline not rolled.

## 6. Metric review (mandatory)

- **The ≥5 floor did its job again, and the band was again one
  village deep.** Winnable-flee rate is gear-conditional: 2 fixed
  winnable flees, both on 112928, both armor-55. An 8-seed pilot
  cannot census this; the next attempt needs 12–16 seeds
  (confirm-sized) or a gear-screened band, pre-registered there.
  This run does not extend.
- **Fixed definition worked as intended:** old-vs-fixed differs by
  exactly the artifact rows (before: suburb trick-leave vTaken=0;
  after: vTaken=0 hopeless flee rtd ∞), 3→2 and 1→0. Keep it.
- **G-DEATHS at +2.0 may be tight for a bravery lever on 8 seeds**
  (one village's collapse moves the pooled rate by ~1/100d), but
  it was frozen, it failed by a wide margin (+3.21), and the panel
  independently flags community loss — this is not a bar artifact
  to argue away. Next prereg should keep a villager+person deaths
  guardrail and add community-loss/survival as a named co-guardrail
  so the cost shape is judged directly, not via panel review.
- **Kill taxonomy (§14a): METRIC-BROKEN / pool-too-small, not
  CONCEPT-DEAD.** Mechanism staged and proven (proof flips,
  audit fields, egregious before cases); the pilot pool could not
  carry the verdict, and the guardrail breach is a genuine cost
  signal to carry into the confirm design (consider pairing with
  a leader-survival caution), not proof the concept is wrong.
- **Proof staging note:** no real item has protection exactly 4,
  so the identity cell injects a synthetic prot-4 def into
  Game.data.items for that cell only. Engine reads it through the
  normal armorOf path; recorded here so nobody mistakes it for a
  real item.

## 7. Convergence

**Converging, question unjudged on this band.** Next blank: a
12–16-seed confirm (or gear-screened band) of REALARMOR with the
fixed definition, villager+person deaths + community-loss
co-guardrails, and a pre-registered decision on whether the lever
ships alone or paired with a leader-survival caution. Until then
the flag stays off; the P4 misread itself is confirmed real
(6 HP / 53 HP flees, armor 55) and the fix mechanism is proven —
what is unproven is that braver parties make villages live longer.
On this band, they did not.

## Files

- Prereg `evidence/2026-12-04/sim-realarmor-b-prereg.md` (`fc5cfcc03`)
- Lever + instruments `d496ec839`: `src/js/fieldFights.js`
  (REALARMOR env-gated, default OFF), `scripts/realarmor-field-driver-b.js`,
  `scripts/analyze-realarmor-b.js`, `scripts/build-realarmor-b-panels.js`,
  `scripts/test-realarmor-b.js` (proof 11/11, analyzer selftest
  16/16, ontology validator green, before judged sims)
- Corpora `evidence/2026-12-04/perseed-realarmor-b-before/` (8),
  `perseed-realarmor-b-after/` (8)
- Analyses `realarmor-b-before-analysis.json`,
  `realarmor-b-after-analysis.json`, `realarmor-b-compare.json`
  (verdict INSUFFICIENT-DATA, G-DEATHS named)
- Panel `realarmor-b-panel-before.json.gz`,
  `realarmor-b-panel-after.json.gz`, `realarmor-b-panel.json`,
  `realarmor-b-panel.md` (review_required)
- No default behavior change; no [needs-eyes]. Coordinator merges;
  no push/bump by this worker.
