# journey-scale r364 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `journey-scale-20261212T2145Z` (scheduled Sat
2026-12-12 15:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `b236c374e` at registration. Pre-flight
(coordinator-verified): lock claimed
`journey-scale-20261212T2145Z`; main tree clean; disk 51%;
pull up to date; reap done (8/16 active, dirty siblings LOUD);
worktree `journey-scale` registered, heartbeat loop running.
Canon: docs/CANON.md manifest read. Worktree only; main tree
untouched.

## Why this question, this leg

Scale r360 (ordinary, flipped stack defaults): national 7/8,
full priced 4/8, full sat 4/8, wins 8/8, people PASS, guards
GO/HOLD — first ordinary scale band to meet the full prong.
r355 before it (pre-flip): national 6/8, full priced 0/8,
full sat 0/8. r364 is a REPLICATION on a fresh band under
identical frozen bars: **does full-priced / full-sat replicate
in ordinary unshaped play, or was r360 a lucky band?**
Descriptive vs r360/r355, fresh band, same regime as far as
defaults allow. Regime deltas since r360's base `3bd956edc`
(named, not hidden): **CAPVOICETRUTH flipped default ON**
(`27c48ef87`, table.js blocker-naming clause, =0 exact old);
englishfrag fix (Non/Nao→No, r361) and DRY other-class
conversation fix (r356 `c01e56355`) in conversation src;
SEEKCONTACT / VETASK / FRAGILEFLOOR / TRADEGIVEUP landed
OPT-IN (deleted unset=off in driver). No gate/price/policy
change. Shaped/stack-arm results never conflated with this
ordinary panel; if organic full falls back to 0, say so in
the headline. Note r361 endgame (different leg/policy,
240101–240108) already read full priced/sat 0/8 — r364 asks
whether the scale leg's own panel repeats r360.

## Seeds / instruments

FRESH **248101–248108**, probe 248109 reserved, not run.
Freshness: coordinator word-boundary grep `\b2481[0-9][0-9]\b`
over evidence/*/*prereg*.md, evidence/*/journey-*.md,
evidence/*/sim-*.md, scripts/journey-*.js/sim-*.js/
analyze-*.js = zero hits; re-verified by worker pre-clone
(same grep, 0 hits). Policy r244–r251 control verbatim +
MUSTER_HOLD=sitting, STAGE_CAPSTONE=off, ANSWERMAIL off,
Sortie INERT, ARM=B, DAYCAP 140 death-aware, **no env levers
set**. CRITICAL env discipline: flipped stack flags
(W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/
DEEDPARTY/ASKVOICE) and CAPVOICETRUTH left UNSET (shipped
default ON) — driver deletes any shell value, never pins =0.
Only still-opt-in levers deleted unset=off (r360 list verbatim
+ SEEKCONTACT/VETASK/FRAGILEFLOOR/TRADEGIVEUP landed since).
Env state recorded per seed in trust JSON (`envState`).
Driver/analyzer/proof cloned from r360 (tag/seeds/date, header
regime note, new-opt-in deletes + envState keys only;
node --check clean). EVIDIR =
hidden_files/evidence/2026-12-12. Pilot 248101–248103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs
8; §9 deviation as r304–r360). Proof before panel: expect
~197/197 (r360 count; explain any delta).

## Pre-registered questions (frozen bars, r360 carried verbatim)

- **Q1 PRIMARY — ordinary convergence:** national-ever /8,
  full seat priced /8, **full sat /8 reported separately from
  full priced**, lesser sat/won /8, lesser priced /8 + days,
  survival, w4 fights/kills, w5 faced/kills. **GO iff ≥2/8
  national OR ≥1/8 full priced. 1/8 national, 0 full = QUIET.
  0/8 national AND 0/8 full = NO-GO** — lesser wins alone do
  not move the headline. Report national reached-ever + final
  scale + oscillation.
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; spoken-raise counts; trios,
  departures, partyFights; tribute states; charter/trade
  bonds; standing-199 pin persistence; full-priced→sat
  conversion per seed.
- **Q3 guards (fail the run):** spoken-raise defect prong
  (split verdict: defect prong binding — 0 not-offered-spoken
  / 0 defect talks; answered prong reported as opportunity
  count — NO-OPPORTUNITY when talks exist but none
  answerable, INCOMPLETE when no talks, GO at ≥1 properly
  answered, NO-GO only on a defect), vetbar 0 disagreements,
  trap-line HOLD, betrayal-sibling HOLD, nod-loop HOLD,
  lesser priced ≥4/8, lived-days within ±25% of 92.
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense. Watches: double-goodbye, fabricated
  settled claims, finished-farewell, orphaned second beats,
  NV nod-as-assertion + first-contact reset, NV outcome-
  language, favor-cadence repeats / favor deferral, pocketed
  loops, recall-and-leave.
- **Q5 census:** plain words — who lived/died, w4/w5,
  veterans, tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families documented, not unilaterally fixed.
No lever, no tuning, no gate/price/policy change.

## Metric review (carried)

Telemetry: scale.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Regime changed again since the baseline (stack flip,
CAPVOICETRUTH) — investigate LOUD lines, do NOT roll baseline.
