# journey-endgame r352 — PRE-REGISTER (lane B, leg 4 ENDGAME, playtest leg — no lever)

**Run id:** `playtest-loop-2-20261212T0800Z` (scheduled Sat
2026-12-12 02:00 CST). **Rotation read 4 → leg 4 ENDGAME**;
coordinator writes 4→5 at closeout, only after successful merge.
**Base:** master `2c82fa60e` at registration. Pre-flight (parent):
no pre-existing Lane B lock; lock created 2026-12-12T08:02:27Z;
main tree clean; disk 53%; pull already up to date; **reap
SKIPPED LOUD** (registry lock held, 2 consecutive skips, live
siblings journey-landing/sim-stackflip-b/sim-fragilesweep-a/
sim-rangerstamp-a — none touched, not forced). Register succeeded
first attempt (~7.6 min), heartbeat immediate. Canon:
docs/CANON.md manifest + docs/TABLE.md read by parent; TABLE.md
head + MEASUREMENT.md §§9–15 skimmed by worker. Worktree
`journey2-endgame` only; main tree untouched except final merge.
Run number r352.

## Why this question, this leg

Ordinary (unshaped, sit-allowed, competent-policy) bands since
talkflip: endgame r344 (189101–108) national 5/8, full priced+sat
+won 1/8; scale r347 national 4/8, full priced 1/8 not sat; scale
r351 (211101–108, master 27b28c236) national 5/8, full priced
0/8, full sat 0/8, wins 7/8 all lesser, w5 faced 1/8 kills 0,
tribute never-ready 4/8, trios 0. Which is ordinary — r344's full
sat, r347's priced-not-sat, or r351's not-priced? This fresh
endgame band at current shipped defaults asks whether ordinary
endgame convergence repeats/holds: national again? full priced?
full sat? Descriptive fresh band, not a paired A/B.

Named plainly (r344/r347/r351): talkflip changed the SIM BOT, not
game src — GO means the competent-player measurement reaches
endgame content; it is not by itself proof a human player's
villagers changed. Shaped bands are never blurred with this.

## Seeds / instruments

FRESH **215101–215108**, probe 215109 reserved, not run.
Freshness: parent verified word-boundary zero hits for 21510[1-9]
in evidence/2026-12-11, evidence/2026-12-12, scripts/*.md|js and
in-flight sibling worktree evidence; worker re-verified scoped
`rg -w '21510[1-9]'` over evidence/2026-12-11, evidence/2026-12-12,
scripts — zero hits. (214101–108 is in sim-guardform-b prereg;
not used.)
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers set** — driver deletes
SITVERB/COMPETENT_TALK/RAISER_SEAT/BONDVOICE2/ACCEPTVOICE/
ENDFILLER/SIGNLAUNCH/COMPWIDE/TRADEPEER/SUBCAPOFF/ROLETRIM/
INITSTAMP/TURNPICK/ACCEPTFLOOR/ACCEPTRATION/ROLEFIT/ROLEVACANCY/
FIRSTCONTACT so shipped defaults stand (defaults ON stay ON;
opt-ins ROLEFIT/ROLEVACANCY/FIRSTCONTACT/TRADEPEER/SUBCAPOFF
NOT set).
Driver/analyzer/proof cloned from r351 scale instruments
(tag/seeds only: scale→endgame, r351→r352, 211101–108→215101–108;
node --check clean on all three). EVIDIR =
hidden_files/evidence/2026-12-12. Pilot 215101–215103 first;
pilot gates: exit 0, census rows, residual 0, teleOnly 0,
booksClose. Full 8 run even if pilot quiet (taxonomy needs 8;
§9 deviation as prior runs). Proof before panel: expect 195/195
(r351 count; explain any delta).

## Metric-review adoptions from r351 — FROZEN BEFORE PILOT

Two r351 metric-review proposals are adopted as this run's Q3
judge, decided here before any seed runs. The cloned analyzer
still encodes the old lines and will print them verbatim; for
these two lines only, the prereg judge below governs the Q3
verdict, and both reads are reported. Analyzer code is unchanged
because re-basing its lived-days constant flips its base proof
fixture (mean 115.0) to BREACH and cascades through ~195 checks —
that fixture rework is proposed for the next instrument clone,
not smuggled into this one.

(a) **Spoken-raise split:** defect prong binding (0
not-offered-spoken / 0 defect talks = defect HOLD; any defect
talk = NO-GO). Answered prong reported as opportunity count
(properly-answered + counter). If talks exist, defect 0, and
answered 0 with all remaining talks correct holds
(not-offered-unspoken) or failed/error, split verdict =
**NO-OPPORTUNITY** (not a defect fail). Analyzer's old
GO/NO-GO/INCOMPLETE line + exit code reported verbatim alongside.
(b) **Lived-days re-base:** control = sit-allowed regime mean of
r344 86.9, r347 92.4, r351 91.6 = **90.3**/seed, bar ±25%
(67.7–112.9). Analyzer's stale-control (123) HOLD/BREACH line
reported verbatim alongside; Q3 verdict judged vs 90.3.

## Pre-registered questions (frozen bars, r344/r351 carried)

- **Q1 PRIMARY — ordinary endgame convergence:** national-ever
  /8, full seat priced /8, **full sat /8 reported separately**,
  lesser sat/won /8, lesser priced /8 + days, survival, w4
  fights/kills, w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8
  full priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not carry headline.
  Report national reached-ever + final scale + oscillation.
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; trios, departures,
  partyFights; tribute states (delivered/never-ready/ready-
  unpayable); charter/trade bonds; standing-199 stall (seeds +
  ready vs not-ready days); full-priced→sat conversion per seed.
- **Q3 guards (fail the run):** spoken-raise per frozen split
  (a) above; vetbar 0 disagreements; trap-line HOLD;
  betrayal-sibling HOLD; nod-loop HOLD; lesser priced ≥4/8;
  lived-days per frozen re-base (b) above.
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense, not counts. Watches: double-goodbye
  (circled-back shape counted exactly), fabricated settled
  claims, finished-farewell, orphaned beats, NV
  nod-as-assertion + first-contact reset, NV outcome-language,
  raisevoice memory lines truthful where they appear.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel.
Known Steve-call families (circled-back double-goodbye,
finished-farewell/settled-claim) documented, not unilaterally
fixed. No lever, no tuning, no gate/price change, no
policy-default change.

## Metric review (carried)

Telemetry: endgame.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs. Investigate LOUD lines (explained vs real bug); do not
roll baseline on regime/instrument mismatch. Full-priced vs
full-sat separate reporting; spoken-raise split + lived-days
re-base adopted above (r351 proposals).
