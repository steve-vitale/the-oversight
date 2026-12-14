# journey-scale r332 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-a-20261206T014331Z` (scheduled Sat 2026-12-05
19:45 CST). Worker dispatched ~19:50 CST.
**Rotation read 3 → leg 3 SCALE** (days 80–140). Rotation/merge/
release/lock are coordinator closeout (not this worker).
**Base:** local master `ccfe60f79`, worktree `journey-scale` clean,
heartbeat loop running (coordinator-owned).
**Gating freeze stands** — no threshold/bar/price/gate change.
Perception law stands. Combat-play gate: no toughness/gear/ability
tuning. TEST WITH ENCOUNTER GEAR: policy fights with party/gear of
the leg.

## Coordinator decision — SITVERB=0 pin KEPT (third pinned band)

r327's named read was formation absence in healthy villages; the
mechanism census needs the full d140 horizon again. **Decision
(coordinator, frozen here): keep `SITVERB=0` pinned.** Sitting/wins
read **0 by construction** and must never be scored against r317's
8/8 wins. **Pilot gate: any sitting/won under the pin = STOP,
report INCOMPLETE** — do not improvise.

## Standing context

- **r327 scale (band 106921–106928, SITVERB=0 pinned):** QUIET by
  frozen bar — national **0/8**, table offered 8/8 (lesser priced
  d32–63), full seat priced 0/8, wave-4 83 fights / 35 kills,
  wave-5 faced 1/8 (0 kills), stall 6/8 (220d, all not-ready),
  survival **8/8** to d140/141, lived-days mean 140.6 (+14.3% vs
  control 123, HOLD). Taxonomy **FORMATION-FEW 5, FORMATION-LATE 3,
  COLLAPSE 0** (r322: collapse 4, late 3, few 1; r313: late 4,
  few 3, collapse 1). Third LEAD links that formed did so
  **d120/d124/d124**, age 21/16/17 at d141, trust 19/34/15 vs
  seasoning bar age ≥30 + trust ≥40. Second links early (d21–50,
  8/8); sub-cap raises seen 158, skipped 132, answered/linked 10.
  Orphaned second beats thinner (2/10 accepted); NV nod-as-assertion
  7/7 + first-contact reset 7/7 persist; double-goodbye 0/40; NV
  outcome-language 0 wild.
- **r322 scale (band 106621–106628, pinned):** national 0/8,
  survival 4/8, collapse 4 — now read as band variance, not wall.
- **r317 scale (band 106521–106528, SITVERB default ON):** 8/8 sat
  lesser seat and won d90–97; national 0/8 by truncation, not
  comparable.
- **Substrate delta since r327 panel base `d9bc79218`** (verified
  `git log d9bc79218..HEAD -- src/js scripts/policies`): crisis
  r330 door-block spoken first-person (`a98a321be`); retryspam
  capableContest blocked-choice fallthrough default-ON
  (`f586644ea`); launchrepeat opt-in only, default exact old
  (`38a77d94b`); doorperson opt-in OFF (`f4b36603d`); social-life
  r328 dead-partner favor moot (`701abbac7`). Fresh band, not
  paired; no lever verdict.

## Seeds

FRESH band **108921–108928**, probe 108931 reserved, not run.
Freshness check (rg over evidence/docs/scripts `*.md`/`*.js`,
per-seed, worker-verified): **0 hits each** for 108921–108928 +
108931. Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off,
Sortie INERT) **+ SITVERB=0 pin**, DAYCAP 140, death-aware stop,
seeds ascending in one process, ARM=B. Pilot 108921–108923 first;
pilot gates as r327 (driver clean, census rows, residual 0,
teleOnly 0, trustset/natgate/vetbar rows, musterHold reads
`sitting`) **plus NO sitting/won under the pin** else STOP =
INCOMPLETE. Full 8-seed panel runs even if pilot is quiet
(taxonomy needs 8; disclosed §9 deviation, as
r304/r308/r313/r317/r322/r327).

## Instruments

Driver/analyzer/proof cloned from r327 (r327→r332, seeds +2000,
probe +2000; header/prereg references updated; node --check
clean). **Proof before panel: expect 195/195** (same count as
r327; explain any delta). No instrument change for the mechanism
census: the linkraise event ledger already records day + outcome
(sub-cap / not-ready / already-linked / no-raiser / no-village /
linked / counter / not-offered / talk-failed) per raise in the
per-seed trust JSON (`census.linkraise.events`, capped 400).

## Pre-registered questions (frozen bars carried verbatim from r327)

- **Q1 PLAYTEST (binding):** national /8, table offered (lesser
  priced) /8, full seat priced /8, wave-4 fights/kills, wave-5
  faced + wave-5 kills (field + scholar), standing-199 stall
  (phantomDays5, per-day split), survival to 140d. Sitting/wins
  read 0 by construction (SITVERB pin) and are **not** scored.
  **INTERESTING iff ≥3/8 national, OR ≥1/8 full seat priced, OR
  new blocker class outside {COLLAPSE, FORMATION-FEW,
  FORMATION-LATE, NATIONAL, TRUST-LOW, SNAP, RUNG, RUNG-HORIZON,
  SAT-LESSER}, OR UNKNOWN, OR fixable defect in the table-approach
  path. Else QUIET.** Named question: **FORMATION-FEW mechanism** —
  r327: 5/8 healthy surviving villages never formed a third LEAD
  link; sub-cap raises seen 158, skipped 132, answered/linked 10.
  Census WHY raises are skipped/not answered: subCap vs notReady
  (vs already-linked/no-raiser/no-village) split per seed, timing
  of skips from the event ledger (day distribution, esp. skips
  after second link formed and before d110 when a third link could
  still season), detSub/subs at skip where recorded, second-link
  day, third-link day/age/trust when formed. Descriptive census,
  NO lever, NO tuning.
- **Q2 taxonomy + descriptive:** per-seed blocker class
  (formation-late/few/collapse split); wave-5 faced/killed + party
  sizes; win-plan departure sizes (trios?); departname bar 0;
  link-count (second/third link day + road); departure totals vs
  r327 (164) / r322 (129) / r313 (215).
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly
  answered, 0 not-offered-spoken), vetbar 0 disagreements,
  trap-line HOLD, betrayal-sibling HOLD, nod-loop HOLD, lived-days
  mean within ±25% of control 123, lesser priced ≥4/8.
- **Q4 people check:** read ALL transcripts (raise talks + sittings
  if any); judge sense. Watches, per r327 metric review:
  **retired** — contradictory-deferral-after-acceptance and NV
  English-closer watches (0 two consecutive bands; still note if
  seen). **Kept** — double-goodbye watch, NV outcome-language
  watch (wild read is the only evidence; r322 documented the
  staged nvinvite proof rot), orphaned second beats, NV
  nod-as-assertion + first-contact reset, fabricated history,
  filler.
- **Q5 census:** plain words — who lived/died, w4/w5, banked
  veterans, tribute states, guns, what was missing.

## Fix scope

**One blank:** if a clear dialogue/engine defect shows, fix it in
src/js with a staged proof test (red→green), regression suites,
commit [needs-eyes] if dialogue/feel. If no defect, document the
top blank — do not invent a fix. No lever, no tuning; the
formation-few mechanism is a read this run.

## Metric review (carried)

Interesting-bar ≥3/8 national vs priors 2,2,1,1,1,2,0(truncated),
0(r322 full horizon),0(r327 full horizon, 8/8 survival).
Full-seat-priced ≥1/8 in bar. Lived-days control 123 holds under
the pin (r322: 108.6; r327: 140.6). phantomDays5 judged per-day
split only. Orphaned second beats counted per raise talk.
Departname bar 0. Position-dependence: ascending seeds, one
process, same policy. Telemetry: same check as r327 (`scale.json`
baseline, metrics `fightsTotal,fightsByWave.4,maxGameDay` over the
per-seed trust JSONs); r327 did not roll the baseline (regime
change) — investigate LOUD lines, do not roll if regime-change or
unexplained.
