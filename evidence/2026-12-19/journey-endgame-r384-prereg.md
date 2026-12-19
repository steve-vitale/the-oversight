# journey-endgame r384 — PRE-REGISTER (lane B, leg 4 ENDGAME, playtest leg — no lever)

**Base:** master `269a33bde` (worktree `journey2-endgame2`, branch
journey2-endgame2, verified clean at registration). Coordinator owns
lock/rotation/merge/release; worker owns play+evidence+commits
inside the worktree. Canon: docs/CANON.md manifest + docs/TABLE.md
head read; MEASUREMENT §§9–15 carried via r369 prereg/evidence
(read in full). Proof-of-effect + seed-band-freshness skills read.

## Why this question, this leg
Endgame r369 (band 266101–266108): national-ever **7/8**, full
priced **1/8**, full sat **1/8**, lesser won 6/8, collapse 1/8;
**NATIONAL-FULL-UNPRICED 6/8** — national formation is reliable on
that band, and the remaining endgame wall is national villages
never pricing the full seat. r384 asks on a fresh ordinary band
under current shipped defaults: **does that repeat — national
reliably, full rarely priced?** Descriptive fresh band, not a
paired A/B. Lead with ordinary convergence; shaped ≠ organic, one
band is not a trend (Steve 2026-12-08/09).

People re-checks (r369 named): (a) **table-opener orphan** — r369
fixed it (`715cdd9e5`, openerOwnsReply) AFTER its corpus, so this
is the first fresh-band check that the fix holds in the wild;
(b) **warn-loop** (r369 Claire shape: heed offered 4× after "Good.
That's all I wanted", want escalates, never resolves) — named
next dialogue blank candidate, fix only if it recurs here;
(c) NV re-checks only if NV sittings actually occur (r369 had 0
denominator — never claim clearance without sittings).

## Regime since r369 corpus
Base `269a33bde` includes r369's table-owns fix (`715cdd9e5`) and
the succession mourning fix (r379). No lever/tuning/gate/price/
policy-default change this run; driver leaves levers unset =
current shipped defaults.

## Seeds / instruments
FRESH **291101–291108**, probe 291109 reserved, not run.
Freshness re-verified by worker before this prereg:
`git grep -nwE '29110[1-9]'` over scripts, docs, and
`evidence/**/*.md` (covers all dated preregs incl. sibling
evidence/2026-12-19/*.md) — zero hits (exit 1); `git log --all
--grep=29110` zero hits. (28910x claimed live by a sibling — not
used.)
Policy/env exactly as r369: competent control, ARM=B,
MUSTER_HOLD=sitting, STAGE_CAPSTONE off, DAYCAP 140 death-aware,
**no env levers pinned** (shipped defaults unset). Instruments
cloned from r369 (driver/analyzer/analyzer-proof → r384 filenames
dated 20261219; tag/seeds/date/EVIDIR only). EVIDIR = goal
hidden_files/evidence/2026-12-19. Analyzer proof must pass fully
BEFORE pilot. Pilot 291101–291103 first; gates: driver exit 0,
census rows all seeds, residual/instrument errors 0, teleOnly 0,
booksClose true. Instrument failure in pilot stops the panel
loud. Else full 291104–291108.

## Pre-registered questions (frozen bars, r369 carried verbatim)
- **Q1 PRIMARY — ordinary endgame convergence:** national-ever
  /8, full seat priced /8, **full sat /8 reported separately**,
  lesser sat/won /8, lesser priced /8 + days, survival, w4
  fights/kills, w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8
  full priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not carry headline.
  Confirm read vs r369 (national 7/8, full priced/sat 1/8,
  NATIONAL-FULL-UNPRICED 6/8) / r361 (national 6/8, full 0/8).
- **Q2 mechanism taxonomy:** per-seed blocker class (with the
  NATIONAL-FULL-UNPRICED split: national reached + full never
  priced = NATIONAL-FULL-UNPRICED; national + full priced =
  NATIONAL; never-national seeds keep road/COLLAPSE/SAT-LESSER
  labels); second/third link day+road; raise-ledger split + last
  raise day; trios, departures, partyFights; tribute states;
  charter/trade bonds; standing-199 stall; full-priced→sat
  conversion per seed.
- **Q3 guards (fail the run):** spoken-raise split verdict
  (INCOMPLETE 0 talks / NO-OPPORTUNITY talks-but-none-answerable
  + 0 defects / GO ≥1 properly answered / NO-GO only on defect);
  vetbar 0 disagreements; trap-line HOLD; betrayal-sibling HOLD;
  nod-loop HOLD; lesser priced ≥4/8; lived-days within ±25% of
  control 92 (69–115).
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense, not counts. Named re-checks:
  table-opener orphan (first wild check of the r369 fix);
  warn-loop recurrence; NV re-checks only with NV sittings
  (denominator stated, no clearance at 0). Plus double-goodbye,
  fabricated settled claims, finished-farewell, NV outcome-
  language, recall-and-leave, favor deferral/pivot. Defects
  counted with denominators.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing at the table.

## Fix scope
One blank: clear dialogue/engine defect → fix in worktree,
data-over-code preferred, staged proof red→green reproducing the
wild shape + regressions, [needs-eyes] if feel/dialogue.
Warn-loop is the prime candidate IF it recurs in this corpus —
do not fix on r369 evidence alone. Known Steve-call families
(settled-claim, finished-farewell, double-goodbye) documented,
not unilaterally fixed. No lever, no tuning, no gate/price
change, no policy-default change. No clear defect → document
blanks, no src change; that is a fine outcome.

## Metric review (carried)
Telemetry: endgame.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Investigate LOUD lines same run; do NOT roll baseline —
r369/r361 found baseline carries none of these keys, so "newly
appeared" LOUD is expected mismatch unless cross-check fails.
NATIONAL-FULL-UNPRICED split kept. Full-priced vs full-sat
separate reporting kept. Frozen bars never re-scored mid-run;
metric revisions proposed here for the next run only.
