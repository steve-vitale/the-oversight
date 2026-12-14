# journey-scale r317 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-loop-20261205T0645Z` (scheduled Sat 2026-12-05
06:45 CST). Worker dispatched 08:01 CST.
**Rotation read 3 → leg 3 SCALE** (days 80–140). Rotation 3→0 at
closeout by coordinator (not this worker).
**Base:** local master `8103d65e3`, worktree `journey-scale` clean,
heartbeat loop running (coordinator-owned).
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no toughness/gear/ability
tuning. TEST WITH ENCOUNTER GEAR: policy fights with party/gear of
the leg.

## Standing context

- **r313 scale (band 106451–106458):** QUIET by frozen bar — national
  **0/8** (first zero; priors 2,2,1,1,1,2), table offered 8/8, full
  seat priced 0/8, wave-4 144 fights / 33 kills, wave-5 faced 3/8
  scholar, **2 wave-5 field kills** (finale_crew), stall 2/8 (70d
  not-ready), survival 7/8. Taxonomy: FORMATION-LATE 4, FORMATION-FEW
  3, COLLAPSE 1; every seed ended LEAD 2/3 seasoned. Closer-arbitration
  defect fixed [needs-eyes] (NV fluent-English closers 5/5 and
  contradictory deferral after acceptance 6/13 pre-fix). Double-goodbye
  0/63. Orphaned second beats 13/39.
- **r313 metric review (binding watch this run):** "if next scale band
  also reads 0, formation-late timing becomes the named question, not
  noise." This run is that next band. National 0 again → formation-late
  timing is named as the question (taxonomy split formation-late / few
  / collapse as r313); balance/timing is a read, not a tune, this run.
- **Substrate delta since r313 base `05764e0fd` (src/js + policy):**
  r313 closer arbitration; r316 same-want coherence double-goodbye fix;
  **SITVERB default ON** (sim-sitflip-a `d68b96af5`, competent take-seat
  verb — driver does not pin it, so sitting/pricing reads include it;
  disclosed, not a lever arm); gearvoice default ON; corpsegear default
  OFF; seasoning diagnostic-only. Fresh band, not paired; no lever
  verdict.

## Seeds

Candidate 106501–106508 **REJECTED**: already used (winnability round
106501–106516, pinquaddoor bands — git grep hits in evidence/scripts).
FRESH band **106521–106528**, probe 106531 reserved, not run.
Freshness: `git grep` over `evidence/**/*.md` + `docs/**/*.md` +
`scripts/*.js` = 0 hits for 106521–106528 (searched 2026-12-05Z, this
run). Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off, Sortie
INERT), DAYCAP 140, death-aware stop, seeds ascending in one process,
ARM=B. Pilot 106521–106523 first; pilot gates as r313 (driver clean,
census rows, residual 0, teleOnly 0, trustset/natgate/vetbar rows,
musterHold reads `sitting`) else STOP = INCOMPLETE. Full 8-seed panel
runs even if pilot is quiet (taxonomy needs 8; disclosed §9 deviation,
as r304/r308/r313).

## Pre-registered questions (frozen bars carried from r313)

- **Q1 PLAYTEST (binding):** national /8, table offered (lesser priced)
  /8, full seat priced /8, wave-4 fights/kills, wave-5 faced + wave-5
  kills (field + scholar), standing-199 stall (phantomDays5, per-day
  split), survival to 140d. **INTERESTING iff ≥3/8 national, OR ≥1/8
  full seat priced, OR new blocker class outside {COLLAPSE,
  FORMATION-FEW, FORMATION-LATE, NATIONAL, TRUST-LOW, SNAP, RUNG,
  RUNG-HORIZON}, OR UNKNOWN, OR fixable defect in the table-approach
  path. Else QUIET.** Named watch: national 0 again → formation-late
  timing is the named question.
- **Q2 taxonomy + descriptive:** per-seed blocker class
  (formation-late/few/collapse split); wave-5 faced/killed + party
  sizes; win-plan departure sizes (trios?); departname bar 0;
  link-count (second/third link day + road); departure totals vs r313
  (215).
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly answered,
  0 not-offered-spoken), vetbar 0 disagreements, trap-line HOLD,
  betrayal-sibling HOLD, nod-loop HOLD, lived-days mean within ±25%
  of control 123, lesser priced ≥4/8.
- **Q4 people check:** read full transcripts (raise talks + sittings);
  judge sense. Watches: closer-fit post-r313-fix (contradictory
  deferral after acceptance was 6/13, NV fluent-English closers 5/5 —
  both should now be ~0), orphaned second beats (was 13/39),
  double-goodbye (expect 0), NV nod-as-assertion + first-contact
  reset, secret-into-farewell, away-commit dateless, goal-thread
  aphorism loops, fabricated history, filler.
- **Q5 census:** plain words — who lived/died, w4/w5, banked veterans,
  tribute states, guns, what was missing.
- **Q6 dialogue watch (carried flat spots).**

## Fix scope

Driver/analyzer/proof cloned from r313 (r313→r317, seeds +70; leftover
r313 refs are clone-lineage comments only; node --check clean).
**One blank:** if a clear dialogue/engine defect shows, fix it in
src/js with a staged proof test (red→green), regression suites, commit
[needs-eyes] if dialogue/feel. If no defect, document the top blank —
do not invent a fix. No lever, no tuning; formation-late timing is a
read this run.

## Metric review (carried)

Interesting-bar ≥3/8 national vs priors 2,2,1,1,1,2,0: one flip is
noise; two consecutive zeros names formation-late timing. Full-seat-
priced ≥1/8 in bar (priors priced 0,0,0,0,0,1,0). Lived-days control
123. phantomDays5 judged per-day split only. Orphaned second beats
counted per raise talk. Departname bar 0. Position-dependence:
ascending seeds, one process, same policy. Telemetry: r313 had 1 LOUD
(maxGameDay sum artifact), baseline NOT rolled; same check here
(`scale.json` baseline, key metrics as r313), investigate before any
roll; do not roll if unexplained.
