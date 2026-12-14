# journey-scale r355 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `journey-scale-20261212T1045Z` (scheduled Sat
2026-12-12 04:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `ea1eb8566` at registration (tradestage-b NO-GO
opt-in, windowrestraint-a NO-GO opt-in, companionsupply-a GO
no-flip, deepening r354 — all since scale r351's base; no shipped
default flip among them, so this is a fresh-band repeatability
panel on r351's defaults).
Pre-flight: no pre-existing Lane A lock; lock created
2026-12-12T10:45Z; main tree clean; disk 53%; pull already up to
date; reap SKIPPED LOUD (live sibling trees sim-askvoice-a locked,
sim-stackenable-a, journey2-4 locked and others — none touched;
register's own reap step ran inside worktree-register.sh). First
register attempt timed out at 280s mid-checkout (partial dir
reaped, branch kept at master); second registered clean after
~16 min under sibling load (load avg 16.7). Canon: docs/CANON.md
manifest read; repo AGENTS.md read. Worktree `journey-scale`
only; main tree untouched. Run number r355: next after deepening
r354 (lane B crisis also runs as r355 in parallel; filenames do
not collide).

## Why this question, this leg

Scale r351 (ordinary, sit-allowed, acceptration/initstamp/
roletrim defaults): national 5/8, full priced 0/8, full sat 0/8,
lesser wins 7/8, people PASS — Q1 GO on the national prong. Its
named binding blanks: full priced regressed 1/8→0/8 (deed gate
wave bars: w5 faced 1/8, kills 0), tribute never-ready 4/8 incl.
two global villages, standing-199 stall 4/8 (mostly not-ready),
trios 0/158. Deepening r354 since: national reached 6/8 at
DAYCAP 100, w5 faced 1/8, wins 0. No default flip has landed
since r351; sibling arms are testing the opt-in stack
(stackenable/askvoice/raisedisp/tradecool, bands 223/225/226/227
— not touched here). This panel asks whether r351's ordinary
surface repeats on fresh seeds, and whether full-priced ever
returns. Named plainly (r344/r347/r351): talkflip changed the
SIM BOT, not game src — GO means the competent-player
measurement reaches endgame content; it is not by itself proof
a human's villagers changed. Fresh band, descriptive vs r351,
not a paired A/B.

## Metric adoptions from r351 metric review (frozen here)

1. **Spoken-raise split verdict:** defect prong binding (0
   not-offered-spoken / 0 defect talks); answered prong reported
   as opportunity count — NO-OPPORTUNITY when talks exist but
   none answerable, INCOMPLETE when no talks, GO at ≥1 properly
   answered, NO-GO only on a defect. Analyzer + proof case (5b)
   updated accordingly.
2. **Lived-days control rebased** to the sit-allowed regime:
   per-seed mean 92 (r347 92.4, r351 91.6), ±25% bar unchanged.
   Pre-talkflip control 123 retired. Proof case (27) updated.

## Seeds / instruments

FRESH **228101–228108**, probe 228109 reserved, not run.
Freshness before assignment: word-boundary grep `\b22810[1-9]\b`
(and 229/230/231 bands same pass) over evidence/*/*prereg*.md,
evidence/*/journey-*.md, evidence/*/sim-*.md and
scripts/journey-*.js/sim-*.js/analyze-*.js — zero hits.
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** — driver deletes
every lever env incl. the post-r351 opt-ins (WINDOWRESTRAINT,
TRADESTAGE, TRADEPRICE, TRADECOOL, DEEDPARTY, HOLDERBYPASS,
W5SEEK, MEETSUPPLY, SIGNSCHOLAR, ASKVOICE) so shipped defaults
stand. Driver/analyzer/proof cloned from r351 (tag/seeds, the
env-delete lines, and the two metric adoptions above only;
node --check clean). EVIDIR = hidden_files/evidence/2026-12-12.
Pilot 228101–228103 first; pilot gates: exit 0, census rows,
residual 0, teleOnly 0, booksClose. Full 8 run even if pilot
quiet (taxonomy needs 8; §9 deviation as r304–r354). Proof
before panel: expect 197/197 (r351 195 + case 5b ×2; explain
any delta).

## Pre-registered questions (frozen bars, r351 carried)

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
  (split verdict above), vetbar 0 disagreements, trap-line
  HOLD, betrayal-sibling HOLD, nod-loop HOLD, lesser priced
  ≥4/8, lived-days within ±25% of 92.
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense. Watches: double-goodbye, fabricated
  settled claims, finished-farewell, orphaned second beats,
  NV nod-as-assertion + first-contact reset, NV outcome-
  language, favor-cadence repeats (r351 Abigail shape),
  pocketed loops, recall-and-leave.
- **Q5 census:** plain words — who lived/died, w4/w5,
  veterans, tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families documented, not unilaterally fixed.
No lever, no tuning, no gate/price change, no policy-default
change.

## Metric review (carried)

Telemetry: scale.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Regime changed since r343 baseline — investigate LOUD
lines, do not roll baseline on regime change.
