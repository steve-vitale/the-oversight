# Journey leg ESTABLISHMENT — r345 pre-registration (2026-12-11, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r340 precedent verbatim). Run id `journey-establishment-20261211T2345Z`
(scheduled Fri 2026-12-11 17:45 CST). Rotation read **1** → write 2 at
closeout. Base master `b01624e18` (bondflip-b default-ON flip).
Coordinator pre-flight: lock created (none before), disk 46–47%;
main-tree status timed out repeatedly under sibling load (120s, 240s,
900s with GIT_OPTIONAL_LOCKS=0 — all inconclusive, NOT clean), then
completed empty in ~6s without that flag (clean); pull up to date at
50c8b4067; reap skipped (registry lock held). First register timed out
at 900s mid-checkout (partial auto-removed, branch at old master tip,
deleted as ancestor); master moved to b01624e18 meanwhile; re-register
exit 0 (~7 min); heartbeat loop running. Canon read: docs/CANON.md
manifest + docs/CONVERSATIONS.md + docs/MEASUREMENT.md §§9–15
headlines; precedent r340 prereg + run note. No canon doc covers the
panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **191101–191108** (1901xx avoided: sibling bondflip in
use): `git grep -c '191101'` over evidence/**/*.md + scripts/*.js —
zero hits (exit 1); `git grep -l '19110[1-8]'` same scope — zero
files; hidden_files top-level *.md grep `19110[1-8]` — zero hits
(exit 1). Pilot 191101 first; panel 191101–191108.

## Driver / analyzer
Driver + analyzer: r340 clones verbatim except run/output names +
default seed 191101 (diff verified: driver 4 hunks, analyzer 4 hunks;
node --check clean; line counts unchanged 1630/1097). NO policy change
(competent verbatim + frozen cancel-press rule). Per-seed JSON/convo
to hidden_files/evidence/2026-12-11 (EVID default). Driver sets no
opt-in env levers.

## Questions (bars carried from r340, updated with r340 results)
- Q1 STRANDED-CLOSE, NINETEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. r340: 0 stranded, NO-OPPORTUNITY;
  favor-cancel analyzer fix still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r340: 1 live moot-close, 0 reappear — GO.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — sequence now 0,0,0,0,9,0,4,0
  (r340: 0 arrivals, expectation FAILED). Supply reads
  intermittent/variance-driven; this band extends the sequence.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the SAME 72-seed pooled baseline (51.3 / 9.3 / 0 →
  deaths [35.9, 66.7], popAlive [6.5, 12.1], starvation 0), pantry
  MEAN ±50% of 38,424 [19,212, 57,636], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. r340: deaths 61.3
  ✓, popAlive 10.1 ✓, pantry mean 62,249 (+62.0%) ✗ BREACH,
  starvation 0 ✓ — baseline NOT rolled. Per r340 metric review §1:
  the bar binds as written this band; if pantry breaches again,
  propose an explicit dated regime re-seed in the metric review —
  do NOT silently re-baseline or roll.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r340: cumulative 117, 8/8, FASTER-ID 8/8, end-holding 87 (8/8),
  LADDER 8/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share (atHaven && !insideHaven)
  as co-metric. Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8, r330 3, r335 0, r340 3 (haven-edge 2/3).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r340: 72 tried, 72
  advanced, drift +10 all attributed, 0 unattributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r340: **2 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r340: 1 / 0 / 2 — FAIL 2 of 3
  (Isaac double-goodbye; Tamika + Benjamin settled claims); neither
  r324 exact shape recurred. Finished-farewell count beyond the
  binding double-goodbye reported descriptively (r340: +4; Steve-call
  open — house style vs one-goodbye). **Meta resume quotes** named
  watch (r340 ×7/16, r335 ×8/16, r330 ×3).
- Q10 NEW-CODE WATCHES (report-only): any lines from surfaces landed
  since r340 base named if present in corpus — RAISEVOICE raise-voice
  pools (villager-agency/bond-initiation, default ON, =0 exact old),
  BONDVOICE2 bond-opener + link-decline voice (bond-initiation,
  default ON after bondflip GO, =0 exact old), talkflip policy
  defaults (driver-side, not src), carried: CAPVOICE, DOORBEAT/
  DOORFINAL, SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE,
  door-block spoken first-person, NV party-menu gate, subject-
  dismissal stitches (r340 ×1 variant), Columbus origin verbatim
  (r340 ×0), NV double/triple gesture (r340 0), question-then-slammed
  closers (r340 0), teach re-ask filler loops (r340 0). Opt-in levers
  not set by driver (W5SEEK, DEEDPARTY, TRADEPEER, TRUSTREMIND,
  LAUNCHREPEAT, SIGNLAUNCH, SIGNSCHOLAR, MEETSUPPLY; TURNPICK not
  present in src/js at base) — any such line named as a wiring
  surprise.
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%); favorless <20% (r340 0.0%); sitting closes 0 CUT (r340
  0/16); WARN-HEED 0 engaged-unnamed (r340 0); COUNTER labels 0
  comma-clause / 0 em-dash (r340 clean, 236 lines); BOWCRAFT total
  reported (r340 19); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r340 27 / 114 / 112) PLUS descriptive watch
  seeds-with-plans ≥7/8 (r340 metric review §6; 181158 store never
  woke, 7/8); TRIO GAP reported (r340: 0 trios — 22nd straight run;
  this band would be 23rd); VILLAGE alive d40 ≥6/8 (r340 8/8) plus
  near-collapse read: report min aliveAt40; ≥6/8 seeds with
  aliveAt40 ≥5 (r340 min 10, 8/8); CODEX plants (r340 319);
  QUIET-VILLAGE watch (r340 cleared, standing 25–199); people check
  PASS/FAIL on full transcripts (all sittings read).

## Confounds since r340 base 60f7b555e
src/js +808/−20, 6 files (60f7b555e..b01624e18, 58 commits):
win-plan.js +525 (SIGNLAUNCH/SIGNSCHOLAR/MEETSUPPLY opt-in — driver
does not set; launch-pool instrumentation), bond-initiation.js +241
(RAISEVOICE + BONDVOICE2 voice pools, both default ON), villager-
agency.js +48 (raise voice), villager-brain.js +8, fieldFights.js ±4,
build.js stamp only. Env-gated opt-in levers not set by driver. All
adjudicated fix-effect, not regression, unless a binding bar fails.
No game change planned unless a transcript shows a senseless blank
fixable in-leg; document otherwise. No balance tuning (combat-play
gate). Fixture note (proof-of-effect): competent-verbatim driver
policy is the encounter-average player for this leg; no staged combat
fixture.
