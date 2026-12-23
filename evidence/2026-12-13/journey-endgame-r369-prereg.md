# journey-endgame r369 — PRE-REGISTER (lane B, leg 4 ENDGAME, playtest leg — no lever)

**Base:** master `01a9a38eb` at registration (worktree
`journey2-endgame`, branch journey2-endgame; checkout took ~25 min
under sibling load, index empty until reset finished — verified
clean before any write). Coordinator owns lock/rotation/merge;
worker owns play+evidence+commits inside the worktree.
Canon: docs/CANON.md manifest + docs/TABLE.md head read;
MEASUREMENT §§9–15 carried via r361 prereg/evidence (read in full).

## Why this question, this leg
Endgame r361 (base `f7c7c515a`, flipped defaults): national 6/8,
global 6/8, **full priced 0/8, full sat 0/8**, lesser won 7/8,
collapse 1/8; people FAIL narrow (table opener "Tell me it meant
something" orphaned 3/3 sittings; NV first-contact reset 8 repeat
sittings/3 NPCs; NV nod-as-assertion 2). r360 scale had full 4/8.
r369 asks on a fresh ordinary band under current shipped defaults:
**does ENDGAME play price/sit the full seat, or repeat r361's
national-yes/full-absent?** And re-checks r361's people defects on
fresh transcripts: still present, worse, or gone? Descriptive
fresh band, not a paired A/B. Lead with ordinary convergence;
shaped ≠ organic, one band is not a trend (Steve 2026-12-08/09).

## Regime changed since r361 base (honest comparison)
92 commits `f7c7c515a..01a9a38eb`; src touched in 7 files
(conversation/table/villager-agency/villager-objectives/win-plan/
build/foreignSpeech) + scripts/policies/competent.js.
Shipped-default changes: **CAPVOICETRUTH default ON** (capvoice-a
flip `27c48ef87`, table blocker-naming clause); r365 stranger-line
gate `2fade7be1` ('I don't know you' templates no longer serve to
known villagers — directly relevant to r361's NV-reset watch);
r368 NV speak_back correction `bb1a30e1b` (unmediated reactions in
their tongue/gesture, not quoted fluent English); r361's own
englishfrag fix. Everything else is opt-in levers left UNSET=off
(CAPRESERVE/CAPSPEND/FRAGILEFLOOR/CHARTERCOURT/SIGNWEIGHT/
SEEKCONTACT/VETASK-dawnask etc.). No win price / deed gate change.

## Seeds / instruments
Candidate 254101–254108 was **already claimed live** by siblings
(sim-courtwarm-b + journey-deepening r369 preregs/processes;
256101–108 also in use) — band moved. FRESH **257101–257108**,
probe 257109 reserved, not run. Freshness: `git grep -nwE
'25710[1-9]'` over scripts/docs/evidence/2026-12-1[23]/*.md zero
hits; no live process or sibling prereg uses 25710x.
Policy/env exactly as r361: competent r244–r251 control,
MUSTER_HOLD=sitting, STAGE_CAPSTONE=off, ANSWERMAIL off, ARM=B,
DAYCAP 140 death-aware, **no env levers pinned** (shipped defaults
unset). Instruments cloned from r361 (driver/analyzer/proof,
tag/seeds/date only) PLUS r361's metric-review fix: blocker label
split — national reached + full never priced =
**NATIONAL-FULL-UNPRICED**; national + full priced = NATIONAL;
never-national seeds keep road/COLLAPSE/SAT-LESSER labels.
Proof before pilot: **201/201** (r361's 197 + case-66 split
asserts + new case 83 full-priced prong). EVIDIR = goal
hidden_files/evidence/2026-12-13. Pilot 257101–257103 first;
gates exit 0, census rows, residual 0, teleOnly 0, booksClose.
Full 8 run even if pilot quiet (taxonomy needs 8) unless pilot
shows a defect/instrument failure, which stops the panel loud.

## Pre-registered questions (frozen bars, r361 carried verbatim)
- **Q1 PRIMARY — ordinary endgame convergence:** national-ever
  /8, full seat priced /8, **full sat /8 reported separately**,
  lesser sat/won /8, lesser priced /8 + days, survival, w4
  fights/kills, w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8
  full priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not carry headline.
  Confirm read vs r361 (national 6/8, full 0/8) / r360 (full 4/8).
- **Q2 mechanism taxonomy:** per-seed blocker class (with the new
  NATIONAL-FULL-UNPRICED split); second/third link day+road;
  raise-ledger split + last raise day; trios, departures,
  partyFights; tribute states; charter/trade bonds; standing-199
  stall; full-priced→sat conversion per seed.
- **Q3 guards (fail the run):** spoken-raise split verdict
  (INCOMPLETE 0 talks / NO-OPPORTUNITY talks-but-none-answerable
  + 0 defects / GO ≥1 properly answered / NO-GO only on defect);
  vetbar 0 disagreements; trap-line HOLD; betrayal-sibling HOLD;
  nod-loop HOLD; lesser priced ≥4/8; lived-days within ±25% of
  control 92 (69–115).
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense, not counts. Named re-checks: table
  opener orphaned? NV first-contact reset (r365 gate may have
  moved it)? NV nod-as-assertion? Plus double-goodbye,
  fabricated settled claims, finished-farewell, NV outcome-
  language, recall-and-leave, favor deferral/pivot. Defects
  counted with denominators.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing at the table.

## Fix scope
One blank: clear dialogue/engine defect → fix in worktree,
data-over-code preferred, staged proof red→green + regressions,
[needs-eyes] if feel/dialogue. Known Steve-call families
(circled-back double-goodbye, finished-farewell/settled-claim)
documented, not unilaterally fixed. No lever, no tuning, no
gate/price change, no policy-default change.

## Metric review (carried)
Telemetry: endgame.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Investigate LOUD lines same run; do NOT roll baseline —
r361 found baseline carries none of these keys, so "newly
appeared" LOUD is expected mismatch unless cross-check fails.
NATIONAL split adopted this run (above). Full-priced vs full-sat
separate reporting kept.

## Adoption amendment — 2026-12-18 (held r369, before any corpus seed)

Run died Dec 13 before corpus; stale-lock recovered by coordinator.
Adoption on master `b5b2c4f25` + prereg commit `2784318e2`
(worktree journey2-endgame2, branch journey2-endgame). No corpus
seed had run under any band below before this amendment.

1. **Band replaced twice, disclosed.** Original 257101–257108
   rejected: 257107 appears as a value in an old panel JSON
   (whole-token freshness standard). Coordinator first assigned
   265101–265108, but Lane A journey-landing r371 (`31ec7f9bd`,
   live branch) froze 265101–265110 minutes earlier — collision
   caught by prior worker, nothing run. **New fresh band
   266101–266108, probe 266109 reserved, not run.** Coordinator
   verified whole-token zero hits on master+journey-landing
   scripts/docs/evidence-md and master evidence-json, and no 266
   claim in `git log --all`; adoption worker re-verified
   `git log --all` subjects for 26610x before this amendment
   (zero hits). Seed lists in driver/analyzer/proof updated
   25710x→26610x; EVIDIR default date → 2026-12-18
   (`~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/evidence/2026-12-18`).
   r369 tag/filenames kept.
2. **Shipped defaults changed since Dec 13.** seekflip flipped
   VETASK/SEEKCONTACT/SIGNWEIGHT/SEEKDECAY default ON
   (`bb0e894a9`). Driver leaves levers unset = CURRENT shipped
   defaults, which is the leg question. **Prereg bars frozen
   verbatim:** Q1 GO iff ≥2/8 national OR ≥1/8 full priced;
   1/8 national + 0 full QUIET; 0/0 NO-GO. Q3 guards incl
   lesser priced ≥4/8, lived-days 69–115. Q4 people re-checks,
   Q5 census. Never re-score.
