# sim-tradecontact-b — prereg (contact-verified re-judge of TRADEGIVEUP)

Loop B arm, run fleshout-loop-b-20261212T1530Z, axis
winnability-chain. Worktree `sim-tradecontact-b`, base
`71875b7c6` (sim-tradegiveup-b evidence tip). Canon read first
(`docs/CANON.md`); conversation canon governs — **no canon doc
covers trade pricing/give-up** (predecessors stated). Read:
`sim-tradegiveup-b.md` + `-prereg.md`, `sim-traderetain-b.md`
stack. Sibling Loop A live: windowdeliver (competent.js, band
239101-116) + dawnask (win-plan.js, band 240101-116); sibling
fragilefloor band 241 reserved. This arm touches NONE of
competent.js / win-plan.js / villager-agency.js and uses no
239/240/241 seed. Expected src change: **zero** (judge the
existing opt-in as built; conversation.js only if a fix proves
necessary, which would be declared in evidence).

## 1. Why this arm (1430Z blank 1)

sim-tradegiveup-b built TRADEGIVEUP opt-in (3 consecutive
counted declines same person+verb → 30d voiced rest,
success/expiry reset, proof 66/66, merged 71875b7c6) but its
pilot band 238101-108 staged zero hawker / zero declines:
NO-GO killed-at-pilot SUBSTRATE-INSUFFICIENT on the frozen
contact rule (control max declines 0 < 6), legs identical,
gates stay opt-in. Its metric review named the successor:
contact-verified band selection declared in prereg, or a
staged hawker fixture. Traderetain's band 234 staged 129
hawker turns / max 22 declines in one seed — hawker staging
is band-lottery (~1-in-8 seeds carry the spam). This arm
takes route (a): real villages, contact verified on the
CONTROL leg only, selection frozen here BEFORE any treatment
sim runs. No staged fixture: a fixture would prove the
handler (already proven 66/66), not the wild cadence.

Question: **on contact-bearing villages (control max
declines/person+verb ≥6 per seed), with TRADEPRICE=1 +
TRADESTAGE=1 + TRADECOOL=2 in BOTH legs, does TRADEGIVEUP=1
cap decline density at ≤3 per 30d per person+verb with
give-up gap violations = 0 and give-up actually firing,
while retaining accepted/successful deals (pilot ≥control−1;
pooled ≥80% and ≥control−2) above an absolute terms floor,
within-window repeats = 0, filler ≤ control +1pp?**

## 2. Contact-verified selection (frozen BEFORE treatment)

- **Candidate pool: 242101–242228** (128 seeds), screened in
  seed order. Whole-token verified unused before this prereg:
  grep `\b242(1[0-9][0-9]|2[0-2][0-9])\b` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`
  zero hits; goal `sim-findings.md` + `convergence-tracker.md`
  zero hits; live lever-claims name only 239 (windowdeliver),
  240 (dawnask), 241 (fragilefloor) — no 242 claim.
- **Screening = control leg only** (TRADEGIVEUP UNSET,
  substrate below), run in blocks of 8 consecutive pool seeds.
  A seed is **selected** iff its control max explicit declines
  per person+verb **≥6** (the predecessor contact bar, now
  per-seed). No other selection criterion; accepted/terms/
  wall of a candidate never influence selection.
- **Pilot = first 8 selected seeds** in seed order. Screening
  stops at the end of the block that yields the 8th selection;
  any further selections inside that block are held, in order,
  as the confirm queue (screened control-only, before any
  treatment existed — same frozen rule).
- **Confirm (only if pilot extension §5 met) = next 8
  selected seeds**: held queue first, then screening resumes
  from the next unscreened pool seed in blocks of 8 until 8
  confirm selections exist. Judged pooled 16.
- **Pool exhaustion:** if 242228 is screened before 8 pilot
  selections (or before 8 confirm selections), the verdict is
  NO-GO SUBSTRATE-INSUFFICIENT (contact incidence too low to
  judge), census reported, gates stay opt-in. The pool is NOT
  extended mid-arm.
- **Selection bias, declared plainly:** the verdict applies
  to contact-bearing villages only — villages where a seller
  is declined ≥6 times by the same person+verb under
  cooldown. It says nothing about ordinary villages (where
  predecessor showed the mechanism simply never fires, which
  is itself the safety property). Screening on control only,
  with the rule frozen here, means treatment outcomes cannot
  influence which seeds are judged; paired identical seeds
  keep the comparison honest within the selected stratum.
  Screening incidence (selected/screened) is reported as the
  contact rate.
- Screening control files ARE the pilot/confirm control leg
  for selected seeds (same driver, same substrate, run once).
  Non-selected screening files are census only, never judged.

## 3. Design + substrate (frozen)

- Paired identical selected seeds, **risk-aware**, **120d
  death-aware win-truncated** (predecessor horizon carried
  exactly: shaped villages win ~d90-95 median, hawker spam
  ran d60-119; screening contact is defined at this horizon).
- **Substrate both legs:** `TRADEPRICE=1` + `TRADESTAGE=1` +
  `TRADECOOL=2`; sole variable TRADEGIVEUP UNSET (control/
  screening) vs `=1` (treatment). All other predecessor pins
  verbatim via cloned driver guards (conversation/role gates
  UNSET labels null, `SECONDLINK_CENSUS=1`, capture cap
  250,000, `env -i` discipline).
- Equiv leg TRADEGIVEUP=0 vs unset deep-equal on pilot seeds
  (identity of the off state, predecessor §7 carried).

## 4. Instrument (frozen shape)

Clone tradegiveup instruments with `tradecontact` names,
originals untouched:

- Driver `scripts/tradecontact-field-driver-b.js`: arm
  `tradecontact-b`, modes before/after/equiv, same guards and
  trade recorder both legs.
- Analyzer `scripts/analyze-tradecontact-b.js`: predecessor
  census/bars verbatim + `--screen` mode (per-seed control
  max declines, terms, accepted, hawker offered/no, selected
  flag at ≥6) + give-up firing bar (§5) wired into
  pilotExtension/go; `--selftest` broken controls incl.
  screen threshold (5 not selected, 6 selected) and
  firing-bar miss; `--equiv` as predecessor.
- Panel builder clone `scripts/build-tradecontact-b-panels.js`.
- Proof `scripts/test-tradecontact-b.js`: screening selection
  logic on synthetic census rows + mechanism spot-proof via
  inherited suite; inherited re-run: test-tradegiveup-b,
  test-tradecool2-b, test-tradecool-b, test-tradestage-b,
  test-tradeprice-b.

## 5. Primary + frozen bars (§14 — a miss is NO-GO)

Bars carried from tradegiveup prereg §5 unless noted. Filler =
(recap+silence+menu:more)/convoTurn turns.

- **CONTACT + POOL:** by construction every selected seed has
  control max declines ≥6; pooled contact bar (≥6) therefore
  structural — the discriminating contact evidence is the
  screening incidence + per-seed max declines reported.
  Deal pool still judged: pilot control accepted ≥4 AND
  successful ≥4; pooled ≥8 AND ≥8. Below ⇒
  substrate-insufficient NO-GO (contact villages that never
  deal cannot judge retention).
- **FIRING (new, non-vacuity):** treatment give-up triggers
  (analyzer census: 3rd-consecutive-decline events) **≥4
  pilot, ≥8 pooled**. A density pass with no firing is
  vacuous and fails here, not passes.
- **PILOT EXTENSION:** confirm iff ALL — pool above AND
  firing ≥4 AND treatment decline density **≤3/30d** AND
  give-up gap **violations = 0** AND accepted **≥control−1
  AND ≥ceil(0.6×control)** AND successful same AND treatment
  terms **≥15 absolute** AND within-window (gap<2) repeats
  **= 0** AND filler **≤ control +1pp** AND guardrails AND
  validity clean.
- **GO (pooled 16):** pool pooled AND firing ≥8 AND density
  ≤3 AND gap violations = 0 AND accepted **≥80% AND
  ≥control−2** AND successful same AND terms **≥30** AND
  within-window = 0 AND filler ≤ control +1pp AND guardrails
  AND validity. GO pilot-only not claimable.
- **SECONDARY (reported, never judged):** lifetime max
  declines both legs; terms/accepted/successful retention
  ratios; initiation offered/taken by kind; yes/no by kind;
  knowledge/kcal/wares; screening incidence; per-seed
  contact table.
- **GUARDRAILS (carried exactly):** national ≥control−1,
  second-link ≥control−1, wins ≥control−1, lost ≤control+1,
  median survival ≥control−5d, raise accepted ≥control−3,
  **people deaths ≤ max(control×1.10, control+5)**; monster
  deaths census only. Breach ⇒ NO-GO.
- **VALIDITY:** residual 0, census contiguous ≥gameDays−2,
  exact selected seed sets, arm `tradecontact-b`, risk-aware,
  censusEnv `1`, tradecoolEnv `'2'` both legs, give-up env
  label null control / `'1'` treatment, tradestage/tradeprice
  `'1'` both, substrate labels null, capture complete at
  250,000, 0 instrument errors, table fields present.
- **SENSE:** decline/terms cadence quoted both legs; give-up
  voice truthful where it fires, rest reads human not
  metronomic, success resets, unanswered terms still spaced
  by cooldown. Refusal spam ≤2/seed-day. (Recorder captures
  choice/terms contexts, not transcript lines; handler
  dialogue proven in fixture — stated honestly.)
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal verbatim if so, baseline NOT rolled.
- **WALL:** national / table offered+sat (full+lesser) / wins
  / wave-4 / wave-5 / median / lost / people deaths (+monster,
  second-link), both legs. Shaped, contact-selected substrate
  — no organic-convergence claim.
- **NO-GO taxonomy (§14a):** substrate-insufficient if pool
  exhausted or deal pool < floor; CONCEPT-DEAD if density/
  gap/firing bars fail or deal flow collapses past allowance;
  guardrail breach likewise.

## 6. Enablement rule (frozen)

- **No flip this arm regardless of verdict.** Pooled GO earns
  a flip-decision arm for the staging+cooldown+give-up stack;
  TRADEGIVEUP/TRADECOOL/TRADESTAGE stay opt-in until then.
  NO-GO: same, with the class named.

## 7. Proof plan

`scripts/test-tradecontact-b.js` (selection threshold logic,
screen census on synthetic rows, firing-bar wiring) +
analyzer `--selftest` broken controls + inherited suites
green pre-corpus + equiv leg. Node harness: eval FULL src/js
in index.html order minus DOM-only (app.js/sprites.js/
tile-scenes.js/move-anim.js/drama.js), seed Math.random
BEFORE eval, never stub Game.save. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-tradecontact-b` if needed.

## 8. Metric review placeholder

Filled in evidence: did contact-verified selection give the
mechanism a fair trial? What was contact incidence? Did
density+gap+firing discriminate? Retention at justified
level? Convergence: converging | converged | parked |
killed-at-pilot.
