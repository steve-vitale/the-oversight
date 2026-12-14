# Journey leg ESTABLISHMENT — r340 pre-registration (2026-12-11, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r335 precedent verbatim). Run id `playtest-loop-20261211T1943Z`
(scheduled Fri 2026-12-11 13:45 CST). Rotation read **1** → coordinator
writes 1→2 at closeout. Base master `60f7b555e` (journey crisis r339
evidence). Coordinator pre-flight: lock created, main tree clean, disk
49%, pull up to date, reap done (LOUD dirty sibling trees untouched);
first register timed out mid-checkout (partial removed, branch was
master tip), re-register exit 0; heartbeat loop running. Canon read:
docs/CANON.md manifest + docs/CONVERSATIONS.md (people bars) +
docs/MEASUREMENT.md §§9–15; precedent r335 prereg + run note; today's
r338 landing + r339 crisis headlines. No canon doc covers the panel
instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **181151–181158**: `git grep -c '181151'` over
evidence/**/*.md + scripts/*.js — zero hits (exit 1); hidden_files
top-level *.md grep `18115[1-8]` zero hits. Pilot 181151 first; panel
181151–181158.

## Driver / analyzer
Driver + analyzer: r335 clones verbatim except run/output names,
EVID date 2026-12-11, + default seed 181151 (diff verified: driver
5 lines, analyzer 5 lines; node --check clean). NO policy change
(competent verbatim + frozen cancel-press rule). Per-seed JSON/convo
to hidden_files/evidence/2026-12-11 (EVID default).

## Questions (bars carried from r335, updated with r335 results)
- Q1 STRANDED-CLOSE, EIGHTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. r335: 0 stranded, NO-OPPORTUNITY;
  favor-cancel analyzer fix still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r335: 0 evictions.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — sequence now 0,0,0,0,9,0,4 (r335:
  4 arrivals, all narrated-by-name, expectation MET). Supply reads
  intermittent/variance-driven; this band extends the sequence.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r335-rolled 72-seed pooled baseline (51.3 / 9.3 /
  0 → deaths [35.9, 66.7], popAlive [6.5, 12.1], starvation 0),
  pantry MEAN ±50% of 38,424 [19,212, 57,636], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. Pantry mean sat
  near the ceiling two straight bands (r330 +49.4%, r335 +41.0% vs
  then-pooled) — abundance-side breach reads as a regime question,
  not a regression (r335 metric review §2), but the bar binds as
  written.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r335: cumulative 109, 8/8, FASTER-ID 7/8, end-holding 109 (8/8),
  LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share (atHaven && !insideHaven)
  as co-metric. Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8, r330 3, r335 0 (haven-edge n/a — site question untested).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r335: 57 tried, 55
  advanced, drift +14 attributed 16/16, 0 unattributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r335: **6 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r335: 1 / 0 / 2 — FAIL 2 of 3
  (Sung double-goodbye; Tariq + Rachel settled claims); neither r324
  exact shape recurred. Finished-farewell count beyond the binding
  double-goodbye reported descriptively (r335: +4; Steve-call open —
  house style vs one-goodbye). **Meta resume quotes** (opening quotes
  prior narration as spoken history) is now its own named watch per
  r335 metric review §4 (r335 ×8/16, r330 ×3).
- Q10 NEW-CODE WATCHES (report-only): any lines from surfaces landed
  since r335 base named if present in corpus — CAPVOICE floor-wait
  capstone voice (table.js, default ON), DOORBEAT/DOORFINAL sitter
  voice (table.js, default ON; endgame surface, expect absent at
  42d), SHOWENDVOICE show-end landing + broadcast pools (contests.js
  / broadcast.js, default ON), SUMMONSVOICE summons pools
  (contests.js, default ON), CHARTERVOICE charter-road naming
  (hierarchy.js, default ON), crisis r339 press-after-flip fix
  (betrayal.js — any stale-pick honest line / press-after-confession
  named), TRUSTVOICE formation line + young-link drift (carried),
  door-block spoken first-person (carried; any door-block line read
  for sense), NV party-menu gate (any English party naming/role menu
  in a no-shared-language sitting named), subject-dismissal stitches
  (r335 ×2), Columbus origin verbatim template (r335 ×0), NV
  double/triple gesture (r335 0), question-then-slammed-shut closers
  (r335 0), teach re-ask filler loops (r335 0). Opt-in levers not set
  by driver (W5SEEK, DEEDPARTY, TRADEPEER, TRUSTREMIND, LAUNCHREPEAT)
  — any such line named as a wiring surprise.
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r335
  18.3%); favorless <20% (r335 0.0%); sitting closes 0 CUT (r335
  0/16); WARN-HEED 0 engaged-unnamed (r335 0); COUNTER labels 0
  comma-clause / 0 em-dash (r335 clean, 223 lines); BOWCRAFT total
  reported (r335 20); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r335 29 / 131 / 120); TRIO GAP reported (r335: 0 trios
  — 21st straight run; this band would be 22nd); VILLAGE alive d40
  ≥6/8 (r335 8/8) plus near-collapse read: report min aliveAt40;
  ≥6/8 seeds with aliveAt40 ≥5 (r335 min 8, 8/8); CODEX plants
  (r335 303); QUIET-VILLAGE watch (r335 triggered: 111155 standing
  0); people check PASS/FAIL on full transcripts (all sittings read).

## Confounds since r335 base 33f4eec25
src/js +1233/−22, 10 files (33f4eec25..60f7b555e, 72 commits):
table.js +419 (DOORBEAT/DOORFINAL/CAPVOICE voice, default ON —
endgame/floor-wait surfaces), win-plan.js +340 (W5SEEK/DEEDPARTY,
opt-in — driver does not set), contests.js +230 (SUMMONSVOICE +
SHOWENDVOICE pools default ON; CONTEST_NOADVANCE_GUARD default ON),
hierarchy.js +190 (CHARTERVOICE default ON; TRUSTREMIND flipped
opt-in after pilot NO-GO), broadcast.js +56 (SHOWENDVOICE short
pools), betrayal.js ±15 (r339 press-after-flip fix), corpses.js /
progression.js / safetynets.js +1 each (epilogue-bleed refusals),
build.js stamp only. Env-gated OFF/opt-in levers not set by driver.
All adjudicated fix-effect, not regression, unless a binding bar
fails. No game change planned unless a transcript shows a senseless
blank fixable in-leg; document otherwise. No balance tuning
(combat-play gate). Fixture note (proof-of-effect):
competent-verbatim driver policy is the encounter-average player for
this leg; no staged combat fixture.
