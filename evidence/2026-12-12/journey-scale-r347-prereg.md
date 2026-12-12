# journey-scale r347 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `oversight-playtest-loop-20261212T0145Z` (scheduled Fri
2026-12-11 19:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `9a85c5723` at registration (endfiller-b NO-GO
opt-in, acceptvoice-b GO default-ON, deepening r346, establishment
r345, unlocksit/compwide, bondflip-b GO default-ON, talkflip-b GO
default-ON, endgame r344, scale r343).
Pre-flight: no pre-existing Lane A lock; lock created
2026-12-12T01:52Z; main tree clean; disk 49%; pull already up to
date; reap SKIPPED LOUD (live sibling trees sim-combofill-b locked,
sim-vetseek-a/holdersucc-a/homebody-a/departsafe-a/dawnchoke-a —
none touched). Canon: docs/CANON.md manifest, docs/SCALE.md,
docs/TABLE.md read; repo AGENTS.md head read.
Worktree `journey-scale` only; main tree untouched.
Run number r347: next after deepening r346.

## Why this question, this leg

Scale r343 (ordinary, sit-allowed, BEFORE talkflip): national
0/8, full 0/8, lesser wins 8/8, sub-cap skips 143/156 — NO-GO.
Endgame r344 (Lane B, first journey panel on talkflip default,
189101–189108): national 5/8, full priced+sat 1/8, wins 7/8,
sub-cap skips 10 — Q1 GO. Deepening r346 (192101–192108,
DAYCAP 100): national reached 4/8 with answers emitted, wins
0/8, wave-5 faced 1/8 party-9 kills 0, people FAIL
(double-goodbye 5/121, fabricated settled ≥2). Since r344,
bondflip-b and acceptvoice-b flipped voice pools default-ON
(outcome-equivalence GO, pooled 16 each).
This scale panel is the second ordinary sit-allowed scale band
on the talkflip default and the first on bondflip+acceptvoice
defaults: does r344's national/full surface repeat on fresh
seeds at scale horizon, or was it one band's luck? Named
plainly (r344): talkflip changed the SIM BOT (competent scholar
sits and answers raises), not game src — GO means the
competent-player measurement reaches endgame content; it is
not by itself proof a human's villagers changed.

## Seeds / instruments

FRESH **194101–194108**, probe 194109 reserved, not run.
Freshness before assignment: word-boundary grep
`\b19410[1-9]\b` over evidence/*/*prereg*.md,
evidence/*/journey-*.md, evidence/*/sim-*.md and
scripts/journey-*.js/sim-*.js/analyze-*.js — zero hits
(substring hits in old corpora JSON are unrelated numbers,
not seeds; 192101–192116 is collision-contaminated per
Loop B 2330Z review and is not reused).
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** — SITVERB,
COMPETENT_TALK, RAISER_SEAT, BONDVOICE2, ACCEPTVOICE,
ENDFILLER, SIGNLAUNCH, COMPWIDE all deleted/unset in driver
so shipped/policy defaults stand.
Driver/analyzer/proof cloned from r344 (tag/seeds/date only;
node --check clean, diff-verified). EVIDIR =
hidden_files/evidence/2026-12-12. Pilot 194101–194103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs
8; §9 deviation as r304–r346). Proof before panel: expect
195/195 (r343/r344 count; explain any delta).

## Pre-registered questions (frozen bars)

- **Q1 PRIMARY — ordinary convergence:** national-ever /8,
  full seat priced /8, sat /8 (lesser vs full named), won
  /8, lesser priced /8 + days, survival, w4 fights/kills,
  w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8 full
  priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not move the
  headline. (Same bar as r343/r344; judge does not move.)
  Report national reached-ever + final scale + oscillation
  (r346 metric-review adoption).
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; spoken-raise answered
  count; trios, departures, partyFights; tribute states;
  charter/trade bonds; standing-199 pin persistence
  (endpoint + snapshots where analyzer gives them).
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly
  answered, 0 not-offered-spoken), vetbar 0 disagreements,
  trap-line HOLD, betrayal-sibling HOLD, nod-loop HOLD,
  lesser priced ≥4/8.
- **Q4 people check:** read ALL transcripts (raise talks +
  day sittings); judge sense. Watches: double-goodbye
  (circled-back shape counted exactly), fabricated settled
  claims, finished-farewell, orphaned second beats, NV
  nod-as-assertion + first-contact reset, NV outcome-
  language, raisevoice memory lines truthful where they
  appear, acceptvoice/bondflip default voice sanity
  (varied, truthful, no consec-verbatim).
- **Q5 census:** plain words — who lived/died, w4/w5,
  veterans, tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families (circled-back double-goodbye,
finished-farewell/settled-claim) documented, not unilaterally
fixed. No lever, no tuning, no gate/price change, no
policy-default change.

## Metric review (carried)

Telemetry: scale.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Regime changed since r343 baseline (talk/bond/accept
defaults) — investigate LOUD lines, do not roll baseline on
regime change. Stranded-bar hole (r346) is deepening's, not
this leg's; national reached/final/oscillation adopted here.
