# journey-scale r378 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `oversight-playtest-loop-20261219T024417Z` (scheduled Fri
2026-12-18 20:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `a5f528e56` at registration. Pre-flight
(coordinator): lock claimed, main tree clean, disk 47%, pull up
to date, worktree `journey-scale` registered; heartbeat
confirmed + 10-min loop running. Canon: docs/CANON.md manifest
read. Worktree only; main tree untouched.

## Why this question, this leg

Scale r360 (ordinary, flipped stack defaults): national 7/8,
full priced 4/8, full sat 4/8, wins 8/8. r364: national-ever
5/8, full priced 1/8, full sat 0/8, wins 7/8. r370:
national-ever 6/8, full priced 0/8, full sat 0/8, wins 7/8.
r374 (first scale under seekflip): national-ever 8/8, full
priced 0/8, full sat 0/8, wins 7/8 — thin stayed thin (1/24
priced, 0/24 sat across r364+r370+r374). r378 is the **first
scale panel under capflip defaults**, identical frozen bars:
**does ordinary full-priced / full-sat move under capflip, or
stay thin (fourth band)?** Descriptive vs r360/r364/r370/r374;
fresh band, not a paired A/B. Regime deltas since r374's base
`5aea2e608` (named, not hidden, from
`git log 5aea2e608..HEAD -- src/`): **CAPFLIP** (`0d9d535ae`)
flipped CAPSPEND+CAPRESERVE+CAPDAMP to shipped default ON
unless =0 — left UNSET in driver (= ON), never pinned =0
(r374 deleted CAPDAMP/CAPSPEND/CAPRESERVE unset=off; that
discipline flips here — deleting any shell value now yields
ON). Seekflip flags, flipped stack flags + CAPVOICETRUTH also
UNSET = ON. Default-on fixes, no env: blind-ask/ack-pool
(`904213d4d`), naming-ghost (`e1e3dd015`), opinionrejudge
voice (`c51fd5be6`, hierarchy.js — no env gate found in src/,
so default). New OPT-IN since r374 — deleted unset=off in
driver + envState keys, each verified in tree: **ASKGATE**
(`a18171191`, src/js/win-plan.js; ASKSWEEP still opt-in,
askflip NO-GO), **HEALHANDS** (`ab2376982`,
src/js/villager-objectives.js; FRAGILEFLOOR already listed),
**OPINIONWARM** (`85b39be29`, src/js/hierarchy.js),
**ASKATWARM + LEADRESTRAINT** (`08ec364a1`,
scripts/policies/competent.js), **RESTRAINTRELEASE**
(`0dff19d1a`, scripts/policies/competent.js); plus r374's
still-opt-in list verbatim minus CAPDAMP (ASKSWEEP,
LAUNCHCENSUS, FRAGILEFLOOR, TRADEGIVEUP, etc.). No other new
opt-in found in `git log 5aea2e608..HEAD -- src/`. No
gate/price/policy change. Shaped/stack-arm results never
conflated with this ordinary panel; if organic full stays
thin, say so in the headline.

## Seeds / instruments

FRESH **279101–279108**, probe 279109 reserved, not run.
Freshness: word-boundary grep `\b2791[0-9][0-9]\b` over
evidence/**/*.md + scripts/*.js = zero hits pre-assignment
(278101 used by deepening r377/restraintrelease).
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** (run under
`env -i` with only SEEDS/ARM/MUSTER_HOLD/EVIDIR/PATH/HOME).
CRITICAL env discipline: capflip flags (CAPSPEND/CAPRESERVE/
CAPDAMP), seekflip flags (VETASK/SEEKCONTACT/SIGNWEIGHT/
SEEKDECAY), flipped stack flags and CAPVOICETRUTH left UNSET
(shipped default ON) — driver deletes any shell value, never
pins =0. Only still-opt-in levers deleted unset=off (r374
list verbatim minus CAPDAMP, plus ASKGATE/HEALHANDS/
OPINIONWARM/ASKATWARM/LEADRESTRAINT/RESTRAINTRELEASE).
Env state recorded per seed in trust JSON (`envState`).
Driver/analyzer/proof cloned from r374 (tag/seeds/date,
header regime note, new-opt-in deletes + envState keys only;
node --check clean). EVIDIR = hidden_files/evidence/2026-12-19
under goal workspace. Pilot 279101–279103 first; pilot gates:
exit 0, census rows, residual 0, teleOnly 0, booksClose.
Full 8 run even if pilot quiet (taxonomy needs 8; §9
deviation as r304–r374). Proof before panel: expect ~197/197
(r374 count; explain any delta).

## Pre-registered questions (frozen bars, r374 carried verbatim)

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
  something' — r369 fix default; r374 still orphaned 2/2),
  NV nod-as-assertion + first-contact reset, NV
  outcome-language, favor-cadence repeats / favor deferral,
  pocketed loops, recall-and-leave.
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
