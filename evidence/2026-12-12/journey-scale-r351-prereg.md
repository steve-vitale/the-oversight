# journey-scale r351 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `oversight-playtest-loop-20261212T0645Z` (scheduled Sat
2026-12-12 00:45 CST). **Rotation read 3 → leg 3 SCALE** (days
80–140); coordinator writes 3→0 at closeout.
**Base:** master `27b28c236` at registration (deepening r350,
roletrim-b GO default-ON, establishment r349, acceptration bundle
TURNPICK+ENDFILLER+ACCEPTFLOOR+ACCEPTRATION default-ON, INITSTAMP
default-ON, crisis-voice, social-life resume-mismatch fix — all
since scale r347's base `9a85c5723`).
Pre-flight: no pre-existing Lane A lock; lock created
2026-12-12T06:53Z; main tree clean; disk 54%; pull already up to
date; reap SKIPPED LOUD (live sibling trees journey2-4 locked,
journey2-crisis/succession, sim-fragilesweep-a locked and others —
none touched; register's own reap step ran inside
worktree-register.sh). First register attempt timed out at 280s
mid-checkout (partial dir removed, branch kept at master); second
attempt registered clean. Canon: docs/CANON.md manifest,
docs/SCALE.md, docs/TABLE.md read; repo AGENTS.md head read.
Worktree `journey-scale` only; main tree untouched.
Run number r351: next after deepening r350.

## Why this question, this leg

Scale r347 (ordinary, sit-allowed, talkflip+bondflip+acceptvoice
defaults): national 4/8, full priced 1/8, full sat 0/8, lesser
wins 8/8, people PASS — Q1 GO. Its named binding blank: **full
priced, lesser sat** (194107 full d70 → lesser sit d90), then
wave-5 kills 0 despite faced 5/8, standing-199 stall 4/8,
tribute ready-unpayable 2/8, trios 0. Deepening r350 (fresh
210101–210108, DAYCAP 100): national reached 4/8 again, wins 0,
wave-5 faced 0/8, people FAIL (closing family). Since r347 three
default flips landed that touch this leg's surfaces: acceptration
(accept rationing in raise talks), INITSTAMP (initial wave-5-seek
stamp), ROLETRIM (role sub-menu picks protected from menu trim —
healer offered 544/544 in its pooled band).
This scale panel is the first ordinary sit-allowed scale band on
those defaults: does r347's national/full-priced surface repeat
on fresh seeds, and does full-priced ever become full-sat?
Named plainly (r344/r347): talkflip changed the SIM BOT, not
game src — GO means the competent-player measurement reaches
endgame content; it is not by itself proof a human's villagers
changed. Fresh band, descriptive vs r347, not a paired A/B
against any single flip.

## Seeds / instruments

FRESH **211101–211108**, probe 211109 reserved, not run.
Freshness before assignment: word-boundary grep
`\b21110[1-9]\b` (and 21210x/21310x checked same pass) over
evidence/*/*prereg*.md, evidence/*/journey-*.md,
evidence/*/sim-*.md and scripts/journey-*.js/sim-*.js/
analyze-*.js — zero hits for all three bands.
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** — SITVERB,
COMPETENT_TALK, RAISER_SEAT, BONDVOICE2, ACCEPTVOICE,
ENDFILLER, SIGNLAUNCH, COMPWIDE, TRADEPEER, SUBCAPOFF,
ROLETRIM, INITSTAMP, TURNPICK, ACCEPTFLOOR, ACCEPTRATION,
ROLEFIT, ROLEVACANCY, FIRSTCONTACT all deleted/unset in driver
so shipped/policy defaults stand (ENDFILLER/ROLETRIM/INITSTAMP/
acceptration bundle are default-ON now; deleting the env keeps
the shipped default, it does not disable them).
Driver/analyzer/proof cloned from r347 (tag/seeds + the env-
delete lines above only; node --check clean, diff-verified).
EVIDIR = hidden_files/evidence/2026-12-12. Pilot 211101–211103
first; pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs 8;
§9 deviation as r304–r350). Proof before panel: expect 195/195
(r347 count; explain any delta).

## Pre-registered questions (frozen bars, r347 carried)

- **Q1 PRIMARY — ordinary convergence:** national-ever /8,
  full seat priced /8, **full sat /8 reported separately from
  full priced (r347 metric-review adoption)**, lesser sat/won
  /8, lesser priced /8 + days, survival, w4 fights/kills,
  w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8 full
  priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not move the
  headline. (Same bar as r343/r344/r347; judge does not move.)
  Report national reached-ever + final scale + oscillation.
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; spoken-raise answered
  count; trios, departures, partyFights; tribute states;
  charter/trade bonds; standing-199 pin persistence
  (endpoint + snapshots where analyzer gives them);
  full-priced→sat conversion per seed (priced day, sat kind,
  sat day) — the r347 binding blank, tracked explicitly.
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
  appear, acceptration/roletrim default sanity (accepts not
  robotic-cadence, role/healer picks offered where the
  sitting raises them, no consec-verbatim).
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
defaults, now acceptration/initstamp/roletrim) — investigate
LOUD lines, do not roll baseline on regime change.
Full-priced vs full-sat separate reporting adopted from r347.
