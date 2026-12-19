# journey-scale r382 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `oversight-playtest-loop-20261219T0645Z` (scheduled Sat
2026-12-19 00:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `e47940f3b` at registration. Pre-flight: no prior
lock, main tree clean, disk 55%, pull up to date, reap done
(11/16 active, held dirty trees named, none touched), worktree
`journey-scale` registered + heartbeated. Canon: docs/CANON.md
manifest read. Worktree only; main tree untouched.

## Why this question, this leg

Scale ordinary sequence: r360 national 7/8, full priced 4/8, full
sat 4/8, wins 8/8. r364: 5/8, 1/0, 7/8. r370: 6/8, 0/0, 7/8.
r374 (seekflip): 8/8, 0/0, 7/8. r378 (first capflip): 5/8, 0/0,
8/8 lesser wins — full-priced 1/32, full-sat 0/32 across
r364+r370+r374+r378. r382 is the **fifth consecutive scale band**:
**does ordinary full-priced / full-sat move at all, or stay thin
(fifth band)?** Descriptive vs prior bands; fresh band, not a
paired A/B. Regime deltas since r378's base `a5f528e56`
(`git log a5f528e56..HEAD -- src/ scripts/policies/`): only
OPT-IN levers, all deleted unset=off in driver + envState keys,
each verified in tree: **SHAPECOMMIT** (scripts/policies/
competent.js), **CABINETPOOL** (src/js/game.js), **MEDSUPPLY +
MEDDEPART** (src/js/villager-objectives.js, MEDDEPART requires
MEDSUPPLY). One default-on change: crisis-voice fix `b5da5ee8a`
(fresh raid stamp outranks stale resume thread — dialogue only).
Capflip/seekflip/flipped-stack flags + CAPVOICETRUTH left UNSET =
shipped default ON, never pinned =0. No gate/price/policy change.
Shaped/stack-arm results never conflated with this ordinary panel;
if organic full stays thin, say so in the headline.

## Seeds / instruments

FRESH **286101–286108**, probe 286109 reserved, not run.
Freshness: word-boundary grep `\b28610[0-9]\b` over
evidence/**/*.md + scripts/*.js = zero hits pre-assignment
(279 scale r378, 280 landing r379, 282–285 claimed by sibling
arms / r381 deepening). Policy r244–r251 control verbatim +
MUSTER_HOLD=sitting, STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie
INERT, ARM=B, DAYCAP 140 death-aware, **no env levers set** (run
under `env -i` with only SEEDS/ARM/MUSTER_HOLD/EVIDIR/PATH/HOME).
Driver/analyzer/proof cloned from r378 (tag/seeds, new-opt-in
deletes + envState keys only; node --check clean). EVIDIR =
hidden_files/evidence/2026-12-19 under goal workspace. Pilot
286101–286103 first; pilot gates: exit 0, census rows, residual
0, teleOnly 0, booksClose. Full 8 run even if pilot quiet
(taxonomy needs 8; §9 deviation as r304–r378). Proof before
panel: expect ~197/197 (r378 count; explain any delta).

## Pre-registered questions (frozen bars, r378 carried verbatim)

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
  something' — r369 fix default; r378 still orphaned 2/2),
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
JSONs. Baseline is stale cross-regime (r370/r374/r378 all read
LOUD fightsByWave.4 against 178) — investigate LOUD lines, do
NOT roll baseline.
