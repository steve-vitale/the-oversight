# journey-scale r374 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `journey-scale-20261218T2145Z` (scheduled Fri
2026-12-18 15:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `5aea2e608` at registration. Pre-flight:
lock claimed `journey-scale-20261218T2145Z` (no prior lock);
main tree clean; disk 54%; pull up to date; reap done
(11/16, dirty siblings LOUD, none ours); worktree
`journey-scale` registered after one timed-out registration
wrapper orphaned its checkout (partial tree removed, branch
kept at base, re-registered clean — no work lost);
heartbeat loop running. Canon: docs/CANON.md manifest read.
Worktree only; main tree untouched.

## Why this question, this leg

Scale r360 (ordinary, flipped stack defaults): national 7/8,
full priced 4/8, full sat 4/8, wins 8/8. r364 (replication):
national-ever 5/8, full priced 1/8, full sat 0/8, wins 7/8.
r370 (replication): national-ever 6/8, full priced 0/8, full
sat 0/8, wins 7/8 — thin stayed thin (1/16 priced, 0/16 sat
across r364+r370). r374 is the **first scale panel under
seekflip defaults**, identical frozen bars: **does ordinary
full-priced / full-sat move under seekflip, or stay thin?**
Descriptive vs r360/r364/r370/r355; fresh band, not a paired
A/B. Deepening r373 (first deepening under seekflip) read
national 5/8 down, wave-5 faced 3/8 kills 1, trios 4 first —
scale asks whether the last step moves. Regime deltas since
r370's base `29f01bcd3` (named, not hidden, from
`git log 29f01bcd3..HEAD -- src/`): **SEEKFLIP**
(`bb0e894a9`) flipped VETASK/SEEKCONTACT/SIGNWEIGHT/
SEEKDECAY to shipped default ON unless =0 — deleted unset
(= ON) in driver, never pinned =0; **table-opener reply
fix** (`660dab2f8`, r369 blank) default-on, no env;
**CAPDAMP** (`77601af95`), **ASKSWEEP** (`afc6ec9b4`),
**LAUNCHCENSUS** (`41ea8c9cf`) landed OPT-IN — deleted
unset=off in driver + envState keys. Flipped stack flags +
CAPVOICETRUTH left UNSET (shipped default ON). No
gate/price/policy change. Shaped/stack-arm results never
conflated with this ordinary panel; if organic full stays
thin, say so in the headline.

## Seeds / instruments

FRESH **274101–274108**, probe 274109 reserved, not run.
Freshness: word-boundary grep `\b2741[0-9][0-9]\b` over
evidence/**/*.md + scripts/*.js = zero hits pre-assignment.
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** (run under
`env -i` with only SEEDS/ARM/MUSTER_HOLD/EVIDIR/PATH/HOME).
CRITICAL env discipline: flipped stack flags, CAPVOICETRUTH
and seekflip flags (VETASK/SEEKCONTACT/SIGNWEIGHT/
SEEKDECAY) left UNSET (shipped default ON) — driver deletes
any shell value, never pins =0. Only still-opt-in levers
deleted unset=off (r370 list verbatim + CAPDAMP/ASKSWEEP/
LAUNCHCENSUS landed since). Env state recorded per seed in
trust JSON (`envState`). Driver/analyzer/proof cloned from
r370 (tag/seeds/date, header regime note, new-opt-in +
seekflip deletes + envState keys only; node --check clean).
EVIDIR = hidden_files/evidence/2026-12-18 under goal
workspace. Pilot 274101–274103 first; pilot gates: exit 0,
census rows, residual 0, teleOnly 0, booksClose. Full 8 run
even if pilot quiet (taxonomy needs 8; §9 deviation as
r304–r370). Proof before panel: expect ~197/197 (r370
count; explain any delta).

## Pre-registered questions (frozen bars, r370 carried verbatim)

- **Q1 PRIMARY — ordinary convergence:** national-ever /8,
  full seat priced /8, **full sat /8 reported separately
  from full priced**, lesser sat/won /8, lesser priced /8 +
  days, survival, w4 fights/kills, w5 faced/kills. **GO iff
  ≥2/8 national OR ≥1/8 full priced. 1/8 national, 0 full =
  QUIET. 0/8 national AND 0/8 full = NO-GO** — lesser wins
  alone do not move the headline. Report national
  reached-ever + final scale + oscillation.
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; spoken-raise counts;
  trios, departures, partyFights; tribute states; charter/
  trade bonds; standing-199 pin persistence; full-priced→sat
  conversion per seed.
- **Q3 guards (fail the run):** spoken-raise defect prong
  (split verdict: defect prong binding — 0
  not-offered-spoken / 0 defect talks; answered prong
  reported as opportunity count — NO-OPPORTUNITY when talks
  exist but none answerable, INCOMPLETE when no talks, GO at
  ≥1 properly answered, NO-GO only on a defect), vetbar 0
  disagreements, trap-line HOLD, betrayal-sibling HOLD,
  nod-loop HOLD, lesser priced ≥4/8, lived-days within ±25%
  of 92.
- **Q4 people check:** read ALL transcripts (raise talks +
  day sittings); judge sense. Watches: double-goodbye,
  fabricated settled claims, finished-farewell, orphaned
  second beats (incl. table-opener 'Tell me it meant
  something' — r369 fix now default), NV nod-as-assertion +
  first-contact reset, NV outcome-language, favor-cadence
  repeats / favor deferral, pocketed loops, recall-and-leave.
- **Q5 census:** plain words — who lived/died, w4/w5,
  veterans, tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families documented, not unilaterally
fixed. No lever, no tuning, no gate/price/policy change.

## Metric review (carried)

Telemetry: scale.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Regime changed again since the baseline — investigate
LOUD lines, do NOT roll baseline.
