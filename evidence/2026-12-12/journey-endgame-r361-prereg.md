# journey-endgame r361 — PRE-REGISTER (lane B, leg 4 ENDGAME, playtest leg — no lever)

**Run id:** `playtest-loop-2-20261212T1759Z` (scheduled Sat
2026-12-12 12:00 CST). **Rotation read 4 → leg 4 ENDGAME**;
coordinator writes 4→5 at closeout, only after successful merge.
**Base:** master `f7c7c515a` at registration. Pre-flight
(coordinator): lock taken, main tree clean at f7c7c515a, disk 58%,
reap SKIPPED LOUD (registry lock held by sibling), worktree
`journey2-endgame` registered (branch journey2-endgame @
f7c7c515a, ~16 min under load ~10 after VM restart ~17:37Z),
heartbeat 18:19Z. Canon: docs/CANON.md manifest + r352/r360 run
notes read by worker; docs/TABLE.md head + MEASUREMENT.md §§9–15
skimmed. Worktree `journey2-endgame` only; main tree untouched
except coordinator merge. Run number r361.

## Why this question, this leg

Endgame r352 (this morning, base `2c82fa60e`, PRE-flip defaults):
national 8/8, global 8/8, **full priced 0/8, full sat 0/8**, wins
8/8 all lesser. Scale r360 (afternoon, base `3bd956edc`, flipped
stack defaults ON): national 7/8, **full priced 4/8, full sat
4/8**, wins 8/8 — first full seats in ordinary unshaped play.
sim-fulldeed-a: deed-met 9, full 3, capstone undelivered classes.
r361 asks on a fresh ordinary band under current shipped
defaults: **does ENDGAME play now price and sit the full seat
(confirming r360's flip in the endgame leg), or repeat r352's
national-unanimous/full-absent?** Descriptive fresh band, not a
paired A/B. Steve 2026-12-08/09: work does not sound like
converging — lead with ordinary convergence; shaped ≠ organic,
and one band is not a trend.

## Regime changed between r352 base and HEAD (honest comparison)

115 commits `2c82fa60e..f7c7c515a`; src/js touched in 7 files.
The default flips: **sim-stackflip-a `e1fd2d758`** — W5SEEK /
MEETSUPPLY / SIGNSCHOLAR / FIRSTCONTACT / HOLDERBYPASS /
DEEDPARTY / ASKVOICE default ON (opt-out =0); **sim-stackflip-b
`16268bef2`** — ROLEFIT+ROLEVACANCY policy default-ON in
scripts/policies/competent.js (policy-only, not shipped src).
Other src changes: r359 water bearer-end fix (`17015ae6b`), r356
DRY other-class convo fix (`c01e56355`, the only src change since
r360's base `3bd956edc` besides opt-in TRADEGIVEUP), r355 crisis
thread labels (`51889b19b`). New opt-in levers added since r352
(TRADESTAGE/TRADEPRICE/TRADECOOL/TRADEGIVEUP/WINDOWRESTRAINT/
FRAGILESWEEP/RANGERSTAMP/VETPAIR etc.) stay OFF (unset). So
r352→r361 is pre-flip→post-flip; r360→r361 is same flipped
regime + r356 convo fix, different leg/band.

## Seeds / instruments

FRESH **240101–240108**, probe 240109 reserved, not run.
Freshness: coordinator git-grep word-boundary zero hits in
scripts/evidence/docs; worker re-verified scoped `git grep -nwE
'24010[1-9]'` over scripts, docs, evidence/2026-12-12/*.md —
zero hits.
Policy r244–r251 control verbatim + MUSTER_HOLD=sitting,
STAGE_CAPSTONE=off, ANSWERMAIL off, Sortie INERT, ARM=B,
DAYCAP 140 death-aware, **no env levers pinned** — flipped flags
left UNSET = shipped default ON (never pinned =0); still-opt-ins
deleted unset=off; env state recorded per seed in trust JSON
(`envState`), as r360.
**Instruments cloned from r360 scale** (driver/analyzer/proof,
tag/seeds only: journey-scale-r360→journey-endgame-r361,
23910x→24010x; header comments corrected; node --check clean) —
NOT from r352, because r360 already encodes both r352
metric-review fixes in the analyzer itself: (1) spoken-raise
split verdict (INCOMPLETE when 0 talks, NO-OPPORTUNITY when
talks exist but none answerable and 0 defects, GO at ≥1 properly
answered, NO-GO only on a defect); (2) lived-days control
re-based with its base fixture together. **Lived-days control
frozen at 92** (368/4, r360's constant): r352's re-based judge
was 90.3 (r344 86.9/r347 92.4/r351 91.6), r360 ran mean 91.4 vs
92 (−0.7%, third sit-allowed band inside ±2%); 92 vs 90.3 is
inside noise and keeping r360's constant keeps the proof fixture
(mean 115.0 = +25.0% boundary HOLD) valid without rework. Bar
±25% (69–115). Proof before pilot: **197/197** (r360 count,
verified pre-commit). EVIDIR = goal hidden_files/evidence/
2026-12-12. Pilot 240101–240103 first; pilot gates: exit 0,
census rows, residual 0, teleOnly 0, booksClose. Full 8 run even
if pilot quiet (taxonomy needs 8; §9 deviation as prior runs) —
unless pilot shows a defect/instrument failure, which stops the
panel loud.

## Pre-registered questions (frozen bars, r352/r360 carried verbatim)

- **Q1 PRIMARY — ordinary endgame convergence:** national-ever
  /8, full seat priced /8, **full sat /8 reported separately**,
  lesser sat/won /8, lesser priced /8 + days, survival, w4
  fights/kills, w5 faced/kills. **GO iff ≥2/8 national OR ≥1/8
  full priced. 1/8 national, 0 full = QUIET. 0/8 national AND
  0/8 full = NO-GO** — lesser wins alone do not carry headline.
  Report national reached-ever + final scale + oscillation, and
  the confirm read vs r352 (full 0/8) / r360 (full 4/8) plainly.
- **Q2 mechanism taxonomy:** per-seed blocker class; second/
  third link day+road; raise-ledger split (subCap/notReady/
  linked/other) + last raise day; trios, departures,
  partyFights; tribute states (delivered/never-ready/ready-
  unpayable); charter/trade bonds; standing-199 stall (seeds +
  ready vs not-ready days); full-priced→sat conversion per seed.
- **Q3 guards (fail the run):** spoken-raise split verdict as
  encoded (defect prong binding; 0 talks = INCOMPLETE/
  NO-OPPORTUNITY, never NO-GO on opportunity); vetbar 0
  disagreements; trap-line HOLD; betrayal-sibling HOLD;
  nod-loop HOLD; lesser priced ≥4/8; lived-days within ±25% of
  control 92.
- **Q4 people check:** read ALL transcripts (raise talks + day
  sittings); judge sense, not counts (SENSE-TESTING LAW).
  Watches: double-goodbye (circled-back shape counted exactly),
  fabricated settled claims, finished-farewell, orphaned beats,
  NV nod-as-assertion + first-contact reset, NV outcome-
  language, recall-and-leave, favor deferral/pivot.
- **Q5 census:** plain words — who lived/died, w4/w5, veterans,
  tribute, guns, what was missing at the table.

## Fix scope

One blank: clear dialogue/engine defect → fix in src/js with
staged proof red→green + regressions, [needs-eyes] if feel/UI/
combat. Known Steve-call families (circled-back double-goodbye,
finished-farewell/settled-claim) documented, not unilaterally
fixed. No lever, no tuning, no gate/price change, no
policy-default change.

## Metric review (carried)

Telemetry: endgame.json baseline, metrics
`fightsTotal,fightsByWave.4,maxGameDay` over per-seed trust
JSONs (r352 invocation pattern). Investigate LOUD lines
(explained vs real bug) same run; do NOT roll baseline — r352
found the baseline carries none of these keys (old regime), so
`newly appeared` LOUD lines are expected baseline mismatch
unless numbers fail cross-check. Full-priced vs full-sat
separate reporting kept. Spoken-raise split + lived-days
re-base now encoded in the analyzer (r352 proposals closed).
