# journey-scale r343 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `oversight-playtest-loop-20261211T2145Z` (scheduled Fri
2026-12-11 15:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `eaa0ef3fd` (raisevoice-b evidence over deepening
r342, meetsupply-a opt-in NO-GO, linktalk-b, establishment r340,
capdeliver-a opt-in, crisis r339, landing r338).
Pre-flight: no pre-existing Lane A lock; lock created
2026-12-11T21:44:01Z; main tree clean; disk 51%; pull already up to
date; reap skipped (registry lock held by another reaper, LOUD,
none touched); first register timed out at 600s under registry
contention (no tree, no branch, no work lost), second register
succeeded; heartbeat at registration + 8-min loop. Canon:
docs/CANON.md manifest, docs/SCALE.md, docs/TABLE.md read.
Worktree `journey-scale` only; main tree untouched.
Run number r343: next after deepening r342 (no r343 in evidence).

## Coordinator decision — SITVERB pin LIFTED

r332 (third pinned band) metric review: under SITVERB=0 + the r113
policy, national is unreachable by construction (sub-cap guard
holds third-link raises to d120, seasoning needs +30d, horizon
d140) — "the interesting-bar ≥3/8 national cannot fire until the
policy or horizon changes. Propose for next scale prereg: either a
paired guard-window arm or an explicit coordinator decision to keep
measuring the hold." **Decision (frozen here): stop measuring the
hold.** This run lifts the pin and plays shipped defaults, so the
panel answers Steve's Dec 8 convergence question for this leg: on
ordinary unshaped villages, how many reach national, price the
full seat, sit, and win? Sitting/wins ARE scored. Formation counts
must never be compared against pinned r322/r327/r332 without
naming sit-truncation. The paired guard-window arm remains a
build-arm proposal (r245 subcapoff already priced it: national
2/8 vs 0/8, PARTIAL, not adopted).

## Standing context

- **r332 scale (108921–108928, pinned):** QUIET — national 0/8,
  lesser priced 8/8 d34–58, full 0/8, w4 107/25, w5 faced 3/8
  kills 0, survival 5/8, taxonomy COLLAPSE 3 / FORMATION-FEW 3 /
  FORMATION-LATE 2; mechanism = policy d120 hold + raise expiry.
- **r337 scale (175101–175108, door substrate, shaped):**
  CHARTERVOICE default-ON GO, TRADEPEER opt-in PRIMARY NO-GO
  (max 2 bonds, 0 charter-ready); wins 8/8 lesser, national 4/8
  lead — shaped, never ordinary convergence evidence.
- **r317 scale (106521–106528, SITVERB default ON):** 8/8 sat
  lesser and won d90–97, national 0/8 by truncation. This band is
  the first ordinary sit-allowed scale panel since r317.
- **Deepening r342 (today, ordinary):** national 0/8, wins 0/8,
  survival 8/8, global 3/8, w5 faced 2/8 kills 0 solo, trios 0.
- **Substrate delta since r332:** RAISEVOICE default-ON
  (raise memory/escalation voice), CHARTERVOICE default-ON,
  capvoice/showendvoice default-ON; linktalk (COMPETENT_TALK+
  RAISER_SEAT, national 15/16 shaped treatment), meetsupply,
  capdeliver, deedparty, TRADEPEER all opt-in — NOT set here.
  Fresh band, not paired; no lever verdict.

## Seeds / instruments

FRESH **185101–185108**, probe 185109 reserved, not run.
Freshness before assignment: `git grep 18510[1-9]` over
evidence/scripts zero hits; hidden_files `*.md` grep zero hits.
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** (SITVERB deleted in
driver so shipped default ON cannot be overridden by shell env).
Driver/analyzer/proof cloned from r332 (tag/seeds/date + pin lift
only; node --check clean). EVIDIR =
hidden_files/evidence/2026-12-11. Pilot 185101–185103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Sitting/won allowed. Full 8 run even if pilot quiet
(taxonomy needs 8; §9 deviation as r304–r332). Proof before
panel: expect 195/195 (r332 count; explain any delta).

## Pre-registered questions (frozen bars)

- **Q1 PRIMARY — ordinary convergence:** national-ever /8 (any
  nat day before sit/end), full seat priced /8, sat /8, won /8
  (lesser vs full named), lesser priced /8 + days, survival,
  w4 fights/kills, w5 faced/kills. **GO (converging) iff ≥2/8
  national OR ≥1/8 full priced. 1/8 national, 0 full = QUIET.
  0/8 national AND 0/8 full = NO-GO on convergence this leg** —
  lesser wins alone do not move the headline (named as lesser).
- **Q2 taxonomy + descriptive:** per-seed blocker class
  (SAT-LESSER / FORMATION-FEW / FORMATION-LATE / TRUST-LOW /
  SNAP / COLLAPSE / NATIONAL / other named); second/third link
  day+road; raise-ledger outcome split (subCap/notReady/linked/
  other) + last raise day per seed; trios, departures,
  partyFights; tribute states; charter/trade bonds seen.
- **Q3 guards (fail the run):** spoken-raise GO (≥1 properly
  answered, 0 not-offered-spoken), vetbar 0 disagreements,
  trap-line HOLD, betrayal-sibling HOLD, nod-loop HOLD, lesser
  priced ≥4/8. Lived-days reported descriptively (sit truncation
  makes the r233 control 123 non-binding this band — named, not
  silently dropped).
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense. Watches: double-goodbye (circled-back
  shape counted exactly), fabricated settled claims, orphaned
  second beats, NV nod-as-assertion + first-contact reset, NV
  outcome-language, raisevoice memory lines truthful (prior
  raise actually happened) where they appear.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families (circled-back double-goodbye,
finished-farewell) documented, not unilaterally fixed. No lever,
no tuning, no gate/price change.

## Metric review (carried)

Pin-lift is the r332 metric-review adoption. Telemetry: same
check as r332 (`scale.json` baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs); regime changed (pin lifted) — investigate LOUD lines,
do not roll baseline on regime change.
