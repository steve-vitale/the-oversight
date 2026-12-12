# sim-collapsetail-b — prereg (collapse-tail diagnosis, existing corpora only)

Loop B arm 2, run fleshout-loop-b-20261212T1430Z, axis
winnability-chain. Worktree `sim-collapsetail-b`. Canon read
first (`docs/CANON.md`), `docs/MEASUREMENT.md` §§9–12,14–15,
predecessor `sim-organicpool2-b{,-prereg}.md`. **Instruments/
evidence only: NO `src/js` change at all** (Loop A live in
win-plan/villager-agency, sibling arm 1 in conversation.js).
No new seed band, no pooled re-confirm: the organic staffing
question is converged-negative (pooled composite 29 vs 33,
lost 2 vs 0, both losses pilot-half treatment 235103 d76 /
235104 d83, confirm half 17 vs 17). This arm classifies WHY
those two villages died. Committed BEFORE any analysis of the
per-seed corpora beyond schema inspection (field names only).

## 1. Questions (frozen)

Q1. What killed 235103-treatment and 235104-treatment —
proximate cause mix, timing, population/pantry trajectory,
monster pressure, healer presence, role picks vs food labor,
raise/succession state — vs their paired controls (both won)
and vs the pooled 16×2 distribution?
Q2. Is there a staffing-linked precursor: a treatment-side
signal, present before the death cascade, absent/weaker in
the paired control, and rare among pooled survivors?
Q3. Verdict: (a) a named collapse mechanism with a
discriminating observable a successor arm can pre-register,
or (b) tail is perturbation noise / no mechanism — park
staffing, or (c) inconclusive with the exact missing field
named.

## 2. Data (frozen)

Existing committed corpora only:
`perseed-organicpool2-b-{before,after}/` (32 field files,
seeds 235101–235116, control `ROLEFIT=0 ROLEVACANCY=0` vs
treatment unset, risk-aware, 120d death-aware win-truncated,
ORGANIC defaults-only), `organicpool2-b-{pilot,pooled}-
analysis.json`, panel md. Fields relied on (schema-verified):
`deaths[]` (day/kind/who/cause/player), `samples.pop/pantry/
standing/scale` daily, `daily[].roster`, `secondlinkDaily[]`
(living, links, scaleRank, table), `secondlinkEvents[]`
(convoTurn choiceId incl. `party_rolepick:*`, fit, offeredIds),
`sysSays[]`, `allFights/expFights/spawns/killCalls`,
`teleCounts/teleRows`, `winPlanStats`, end state
(won/villageLost/days/scaleRank/maxWave/unlockedWave/
standing/endPantryKcal). If a needed field is absent, STOP
and document exactly what is missing; a small instrumented
re-run of ONLY 235103/104 paired legs to capture it is
allowed only if declared here as deliberate reuse for
diagnosis, never for judging. (Declared now as the only
permitted re-run shape; spending it requires naming the
missing field in evidence first.)

## 3. Classification taxonomy (frozen up front)

Each lost village gets a primary class + any secondary class
with evidence; survivors are classified `survivor` (the
classifier must also run on all 32 legs to prove it
discriminates). Operational signals, all computed per leg:

1. **starvation-cascade** — starvation+thirst ≥30% of people
   deaths AND pantry kcal/capita in final 21d materially
   below paired control / pooled survivor median, with pop
   decline spread over ≥14d (not a single-day cliff).
2. **monster-wipe** — combat-family causes (monster/the
   wild/arena/combat/Gavel/stranger) ≥50% of people deaths
   AND ≥40% of people deaths inside any 14d window, or a
   ≥3-person single fight-day loss.
3. **healer-absence / sickness-cascade** — sickness-family
   ≥30% of people deaths AND (healer rolepick share in final
   30d below pooled treatment median, or every medical-fit
   person dead/absent before the sickness deaths, or healer
   picks cease ≥14d before village loss).
4. **role-displacement-food-labor** — treatment-only class:
   forage teleCounts per village-day AND pantry/capita slope
   over d20–loss both materially below paired control
   (≥25% relative) BEFORE the death cascade begins, with
   role mix diverted from carrier vs pooled treatment
   survivors. Timing precedence is required; a pantry gap
   that only opens after people start dying is consequence,
   not displacement.
5. **perturbation-noise** — no precursor meeting §4; paired
   control shows comparable stress (people deaths, pantry
   lows, or fight losses within pooled survivor range);
   divergence is late or single-event; the two losses do not
   share a common precursor.
6. **mixed/other/unclassifiable** — signals split across
   classes with no primary, or fields missing. Naming this
   is a valid result, not a failure to decide.

Cause-family mapping frozen: starvation/thirst → subsistence;
sickness/disease/fever/wound-fever (as recorded) → sickness;
monster/the wild/arena/combat/Gavel/stranger → combat;
everything else → other (listed verbatim, never silently
re-bucketed). People deaths = kinds villager/person per
predecessor definition; monster deaths are activity, never
harm. Same-fight deaths joined by day, not cause string
(CANON 2026-11-27 note).

## 4. What would support / refute staffing-caused collapse

Staffing-caused requires ALL of: (a) a precursor signal in
the treatment leg that is absent or materially weaker in
the paired control; (b) that signal is rare among pooled
survivors (outside the survivor interquartile range, or
present in ≤25% of survivor legs); (c) it precedes the death
cascade by ≥7d; (d) a mechanism link to role assignment
itself (role mix / healer presence / food-labor diversion),
not merely "the legs diverged" — paired seeds diverge in RNG
after the first different choice, so any late difference is
expected under noise. Refutation: precursors equally present
in control/survivors, cascade precedes the signal, the two
losses share no precursor, or confirm-half/pooled
distributions overlap (people deaths, exposure, pantry lows).
Correlation without (a)–(d) is reported as correlation.

## 5. GO / NO-GO (frozen, §14 binding)

- **GO-mechanism**: both losses (or one loss + a pooled
  pattern) classify into a staffing-linked class (3 or 4, or
  1/2 with a §4 precursor) AND a discriminating observable is
  named that a successor mechanism arm can pre-register on a
  fresh band (observable, direction, rough threshold from
  pooled distribution, fresh band verified unused, not spent).
- **GO-park**: both losses classify perturbation-noise or
  non-staffing classes (1/2 without §4 precursor), no common
  staffing precursor — tail is noise/no mechanism, park
  staffing; successor is none.
- **NO-GO/inconclusive**: fields missing for a frozen signal,
  or classes indistinguishable on existing corpora. Evidence
  names the exact missing field; no fresh confirm is
  substituted.
Wall numbers reported regardless (pooled 16: national, wins,
full, wave5-faced, lost, median, people deaths + exposure
days), reconciled to `organicpool2-b-pooled-analysis.json`
with residual 0. Telemetry check attempted per loop body;
recorder refusal recorded verbatim if it refuses.

## 6. Proof plan

`scripts/collapsetail-analyze-b.js` reads the corpora, emits
per-leg classification + pooled distributions + reconciliation;
`--selftest` with synthetic fixtures proving the classifier
discriminates (survivor, each taxonomy class 1–5, mixed).
`scripts/test-collapsetail-b.js` wraps selftest + corpus
reconciliation (counts vs pooled analysis, residual 0) +
no-src/js-touch guard. Sense-testing: read sysSays/death
timelines for 235103/104 both legs verbatim in evidence —
who died when/why, in plain words.

## 7. Metric review placeholder

Filled in evidence: did the frozen taxonomy discriminate, or
did every village fit every class? Was n=2 losses ever going
to separate tail-risk from noise, and what observable would?
Convergence: converged (negative, staffing) unless GO-mechanism
names a genuinely new lever.
