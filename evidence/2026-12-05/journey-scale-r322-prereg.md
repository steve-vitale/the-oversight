# journey-scale r322 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-loop-20261205T1745Z` (scheduled Sat 2026-12-05
11:45 CST). Worker dispatched 12:23 CST.
**Rotation read 3 → leg 3 SCALE** (days 80–140). Rotation 3→0 at
closeout by coordinator (not this worker).
**Base:** local master `c9547a839`, worktree `journey-scale` clean,
heartbeat loop running (coordinator-owned).
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no toughness/gear/ability
tuning. TEST WITH ENCOUNTER GEAR: policy fights with party/gear of
the leg.

## Coordinator decision — SITVERB=0 pinned this panel (instrument choice)

r317's metric review left the scale leg unmeasurable: SITVERB default
ON meant the competent policy sat the lesser seat at the first ready
dawn, **8/8 villages sat and won d90–97**, and the d90–140 window in
which third links form and season never happened. National 0/8 that
band was sitting truncation, not a formation-late read.

**Decision (coordinator, documented here): pin `SITVERB=0` for this
leg's panel** so games run the full d140 horizon and the named
formation-late timing question is measurable again. This is an
**instrument choice, not a lever arm**: sitting/wins will read **0 by
construction** and must not be scored as a regression against r317's
8/8 wins. Mechanism verified in code before freezing:
`sitVerbOn()` in `scripts/policies/competent.js` returns
`process.env.SITVERB !== '0'`, and `takeSeatVerb` returns before any
Game read when off (exact pre-flip off behavior). The driver clone
pins `process.env.SITVERB = '0'` the same way other env pins are done
(SEATDRIVE/MODALPLAY line). **Pilot gate: if any pilot village sits
or wins under the pin, STOP and report INCOMPLETE** — do not improvise
another mechanism.

## Standing context

- **r317 scale (band 106521–106528, SITVERB default ON):** QUIET by
  frozen bar — national **0/8** (second consecutive zero, but a
  different animal: sitting truncation at d90, not formation-late at
  d140), table offered 8/8, full seat priced 0/8, wave-4 37 fights /
  20 kills, wave-5 faced 2/8 scholar, 0 wave-5 kills, stall 2/8
  (41d, all not-ready), **8/8 sat the lesser seat and won d90–97**.
  Formation at sitting: LEAD seasoned 2,2,2,0,1,1,1,2 of 3; second
  link 8/8 (d22–44). Lived-days mean 91.4 (−25.7% vs control 123,
  guardrail breach fully explained by truncation). Analyzer printed
  COLLAPSE 8/8 / survival 0/8 — instrument mislabel of won sittings,
  fixed in this run's analyzer clone (below). NV invite-outcome
  fluent-English defect fixed [needs-eyes]; closer-fit watches all 0.
- **r313 scale (band 106451–106458, pre-SITVERB):** national 0/8,
  taxonomy FORMATION-LATE 4, FORMATION-FEW 3, COLLAPSE 1; every seed
  ended LEAD 2/3 seasoned. The named question carried since r313:
  **formation-late timing** — do third links form too late to season
  by d140? This run is the first band that can answer it since r313.
- **Substrate delta since r317 base `8103d65e3`** (verified with
  `git log 8103d65e3..HEAD` + code reads): **CORPSEGEAR default ON**
  (corpseflip `47f0de99a`; `src/js/villager-build.js` reads
  `CORPSEGEAR === '0'` as opt-out), **GRANTVOICE default ON**
  (`6a5113a60`; opt-out `GRANTVOICE === '0'`), NV double-gesture
  goodbye fix (r321 `c9547a839`), crisis engageBeat fix (r318
  `bca570cbd`), landing confession-secret paging (r319 `83f4c0921`),
  **DOORTIE default OFF** (`doorTieOn()` reads `DOORTIE === '1'`).
  Fresh band, not paired; no lever verdict.

## Seeds

Candidate 106601–106608 **REJECTED** (git grep hits, coordinator
check). FRESH band **106621–106628**, probe 106631 reserved, not run.
Freshness: `git grep` over `evidence/**/*.md` + `docs/**/*.md` +
`scripts/*.js` = **0 hits for each** of 106621, 106622, 106623,
106624, 106625, 106626, 106627, 106628 and probe 106631 (searched
2026-12-05Z, this run, per-seed). Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off, Sortie
INERT) **+ SITVERB=0 pin** (above), DAYCAP 140, death-aware stop,
seeds ascending in one process, ARM=B. Pilot 106621–106623 first;
pilot gates as r317 (driver clean, census rows, residual 0, teleOnly
0, trustset/natgate/vetbar rows, musterHold reads `sitting`) **plus
verify NO sitting/won occurred under SITVERB=0** else STOP =
INCOMPLETE. Full 8-seed panel runs even if pilot is quiet (taxonomy
needs 8; disclosed §9 deviation, as r304/r308/r313/r317).

## Instruments

Driver/analyzer/proof cloned from r317 (r317→r322, seeds +100,
probe +100; node --check clean) with two changes:

1. **Driver:** `process.env.SITVERB = '0'` pin + header rewrite
   (coordinator decision, substrate delta, pilot no-sitting gate).
2. **Analyzer taxonomy fix (r317 documented mislabel):** a seed with
   `won=true` reads **SAT-LESSER** in both the Q1 natgate diagnosis
   and the Q2 blocker taxonomy, never COLLAPSE; PANEL survival counts
   won sittings (`!over || won`); COST READ collapses exclude won;
   SAT-LESSER joins the observed-blocker set (observed 8/8 in r317,
   so it is not a "new blocker class"). Proof case (82) stages a
   won sitting (over=true, won=true, d93) and asserts SAT-LESSER in
   both places, survival 5/8 (r317 read would print 4/8), panel
   stays QUIET. **Proof before panel: 195/195** (190 inherited + 5
   new). Lived-days guardrail kept: with the horizon restored,
   control 123 applies again.

## Pre-registered questions (frozen bars carried from r317)

- **Q1 PLAYTEST (binding):** national /8, table offered (lesser
  priced) /8, full seat priced /8, wave-4 fights/kills, wave-5 faced
  + wave-5 kills (field + scholar), standing-199 stall (phantomDays5,
  per-day split), survival to 140d. Sitting/wins read 0 by
  construction (SITVERB pin) and are **not** scored. **INTERESTING
  iff ≥3/8 national, OR ≥1/8 full seat priced, OR new blocker class
  outside {COLLAPSE, FORMATION-FEW, FORMATION-LATE, NATIONAL,
  TRUST-LOW, SNAP, RUNG, RUNG-HORIZON, SAT-LESSER}, OR UNKNOWN, OR
  fixable defect in the table-approach path. Else QUIET.** Named
  question: **formation-late timing** — taxonomy split
  formation-late / few / collapse, LEAD seasoned x/3 per seed,
  second/third link days.
- **Q2 taxonomy + descriptive:** per-seed blocker class
  (formation-late/few/collapse split); wave-5 faced/killed + party
  sizes; win-plan departure sizes (trios?); departname bar 0;
  link-count (second/third link day + road); departure totals vs
  r313 (215) / r317 (125, truncated).
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly
  answered, 0 not-offered-spoken), vetbar 0 disagreements, trap-line
  HOLD, betrayal-sibling HOLD, nod-loop HOLD, lived-days mean within
  ±25% of control 123, lesser priced ≥4/8.
- **Q4 people check:** read ALL transcripts (raise talks + sittings
  if any); judge sense. Watches: NV outcome-language post-r317-fix
  (fluent quoted English from no-shared-words villagers should now be
  ~0), closer-fit (contradictory deferral after acceptance, NV
  English closers — both 0 in r317), double-goodbye (expect 0; r321
  fixed the NV double-gesture variant), orphaned second beats (was
  4–5/12), NV nod-as-assertion + first-contact reset, fabricated
  history, filler.
- **Q5 census:** plain words — who lived/died, w4/w5, banked
  veterans, tribute states, guns, what was missing.

## Fix scope

**One blank:** if a clear dialogue/engine defect shows, fix it in
src/js with a staged proof test (red→green), regression suites,
commit [needs-eyes] if dialogue/feel. If no defect, document the top
blank — do not invent a fix. No lever, no tuning; formation-late
timing is a read this run.

## Metric review (carried)

Interesting-bar ≥3/8 national vs priors 2,2,1,1,1,2,0,0(truncated):
the r317 zero is not comparable (sitting truncation); this band's
national read is the first honest one since r313. Full-seat-priced
≥1/8 in bar (priors priced 0,0,0,0,0,1,0,0). Lived-days control 123
applies again under the pin (r317's 91.4 was the truncated regime).
phantomDays5 judged per-day split only. Orphaned second beats counted
per raise talk. Departname bar 0. Position-dependence: ascending
seeds, one process, same policy. Telemetry: same check as r317
(`scale.json` baseline, metrics `fightsTotal,fightsByWave.4,maxGameDay`
over the per-seed trust JSONs); the pin is a regime change vs the
r317 corpus but a return toward the baseline's full-horizon regime —
investigate LOUD lines before any roll; do not roll if unexplained
or regime-change.
