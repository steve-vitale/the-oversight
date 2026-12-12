# journey-scale r360 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `journey-scale-20261212T1545Z` (scheduled Sat
2026-12-12 09:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `3bd956edc` at registration. Pre-flight
(coordinator-verified): no prior Lane A lock; main tree clean;
disk 55%; pull up to date; reap SKIPPED LOUD (live sibling
trees). VM restart killed the first register attempt (partial
tree removed, re-registered clean, heartbeat
2026-12-12T15:52:51Z). Canon: docs/CANON.md manifest read.
Worktree `journey-scale` only; main tree untouched.

## Why this question, this leg

Scale r355 (ordinary, pre-flip defaults): national 6/8, full
priced 0/8, full sat 0/8, lesser wins 8/8, people PASS, all
guards GO/HOLD. SINCE r355 the stack defaults FLIPPED ON
(sim-stackflip-a `e1fd2d758`: W5SEEK / MEETSUPPLY /
SIGNSCHOLAR / FIRSTCONTACT / HOLDERBYPASS / DEEDPARTY /
ASKVOICE default ON, opt-out =0; pooled full 0→3 in the
stackflip/fulldeed arms) plus deepening r359's water fix.
r360 is the FIRST ordinary scale panel under the flipped
defaults: **does full-priced / full-sat return in ordinary
unshaped play?** Descriptive vs r355, not a paired A/B (fresh
band, regime changed). Named plainly (r344/r347/r351/r355):
talkflip changed the SIM BOT, not game src — GO means the
competent-player measurement reaches endgame content; the
stack flip, by contrast, is a shipped-default change in the
game itself. Shaped/stack-arm results are never conflated
with this ordinary panel; if organic full is still 0, say so
in the headline.

## Seeds / instruments

FRESH **239101–239108**, probe 239109 reserved, not run.
Freshness: coordinator word-boundary grep `\b2391[0-9][0-9]\b`
over evidence/*/*prereg*.md, evidence/*/journey-*.md,
evidence/*/sim-*.md, scripts/journey-*.js/sim-*.js/
analyze-*.js = zero hits; re-verified by worker pre-clone
(same grep, no hits). Policy r244–r251 control verbatim +
MUSTER_HOLD=sitting, STAGE_CAPSTONE=off, ANSWERMAIL off,
Sortie INERT, ARM=B, DAYCAP 140 death-aware, **no env levers
set**. CRITICAL env discipline: the flipped stack flags are
left UNSET (shipped default ON) — the driver deletes any
shell value but never pins them =0. Only still-opt-in levers
are deleted to unset=off (WINDOWRESTRAINT, TRADESTAGE,
TRADEPRICE, TRADECOOL, VETPAIR, SIGNLAUNCH, COMPWIDE,
TRADEPEER, WAITFULL, CAPFIRST, HOLDERSUCC, RANGERSTAMP,
FRAGILESWEEP, RETEND, RETEND2, FLEESTAY, SOLESHORT, ROLEFIT,
ROLEVACANCY, SUBCAPOFF — opt-in set cross-checked against
the fulldeed driver on this base; VETPAIR absent/opt-in).
Env state recorded per seed in the trust JSON (`envState`).
Driver/analyzer/proof cloned from r355 (tag/seeds/date, the
env-delete comments + still-opt-in additions, envState
recorder only; node --check clean). EVIDIR =
hidden_files/evidence/2026-12-12. Pilot 239101–239103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs
8; §9 deviation as r304–r355). Proof before panel: expect
~197/197 (r355 count; explain any delta).

## Pre-registered questions (frozen bars, r355 carried verbatim)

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
JSONs. Regime changed again (stack flip) since the baseline
— investigate LOUD lines, do NOT roll baseline.
