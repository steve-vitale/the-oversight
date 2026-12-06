# Journey leg ESTABLISHMENT — r335 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r330 precedent verbatim). Run id `playtest-20261206T0345Z` (scheduled
Sat 2026-12-05 21:45 CST). Rotation read **1** → write 1→2 at closeout.
Base master `33f4eec25` (sim-riskfall-b evidence). Pre-flight: no
playtest-loop.lock existed; lock created 2026-12-06T03:43:41Z; main
tree clean (completed status empty); disk 51%; pull already up to
date; reap skipped (registry lock held by another reaper, consecutive
skips 1 — no cleanup, not a failure). First register exec was killed
by a service/VM restart (uptime 0 min at 03:48Z; no tree, no branch,
no registry entry survived — verified before retry); write probe OK;
register re-run exit 0 (~8.5 min); heartbeat loop running. Canon read: docs/CANON.md manifest +
docs/CONVERSATIONS.md (people bars) + docs/MEASUREMENT.md §§9–15; no
canon doc covers the panel instruments.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **111151–111158**: `git grep -c '111151'` over
evidence/**/*.md + scripts/*.js — zero hits (exit 1); hidden_files
top-level *.md grep `11115[1-8]` zero hits. Pilot 111151 first; panel
111151–111158.

## Driver / analyzer
Driver + analyzer: r330 clones verbatim except run/output names +
default seed 111151 (diff verified; node --check clean). NO policy
change (competent verbatim + frozen cancel-press rule). Per-seed
JSON/convo to hidden_files/evidence/2026-12-05 (EVID default).

## Questions (bars carried from r330, updated with r330 results)
- Q1 STRANDED-CLOSE, SEVENTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. r330: 0 stranded, NO-OPPORTUNITY;
  favor-cancel analyzer fix still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r330: 0 evictions.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — sequence now 0,0,0,0,9,0 (r330: 0
  arrivals, expectation FAILED, supply re-opened for build arm). This
  band reads whether zero repeats (supply intermittent) or arrivals
  return.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r330-rolled 64-seed pooled baseline (50.9 / 9.2 /
  0 → deaths [35.6, 66.2], popAlive [6.4, 12.0], starvation 0),
  pantry MEAN ±50% of 36,749 [18,375, 55,124], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. r330 pantry mean
  51,719 sat near the old ceiling — abundance-side breach reads as a
  regime question, not a regression (r330 metric review §2), but the
  bar binds as written.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r330: cumulative 121, 8/8, FASTER-ID 7/8, end-holding 82 (8/8),
  LADDER 6/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share (atHaven && !insideHaven)
  as co-metric. Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8, r330 3 (haven-edge 3/3).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r330: 71/71 advanced,
  drift +8 attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r330: **3 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r330: 1 / 0 / 2 — FAIL 2 of 3;
  neither r324 exact shape recurred (fixes hold on their shapes);
  breaches were the finished-farewell family (Hans; r329 Steve-call
  open) and settled-claim family (Kyle/Greta). Bars bind as written;
  family attribution reported alongside. Finished-farewell count
  beyond the binding double-goodbye reported descriptively.
- Q10 NEW-CODE WATCHES (report-only): TRUSTVOICE default ON
  (formation line names binding term; young-link drift watch —
  establishment window can see formation lines; any untruthful
  formation claim named); crisis r330 door-block spoken first-person
  (convo-wants; any door-block line read for sense); NV party-menu
  gate (party-formal r333 — any English party naming/role menu in a
  no-shared-language sitting named); DOORVOICE/DOORREACT default ON
  (table door — endgame surface, expect absent at 42d; any line
  named); LAUNCHREPEAT opt-in only (any launch-repeat line named);
  SITVERB / courtvoice / FLEESTAY / STAYVOICE lines named if present
  (r330: zero each); NV double/triple gesture (r330: 0);
  question-then-slammed-shut closers (r330: 0); teach re-ask filler
  loops (r330: 0); subject-dismissal stitches (r330: ×2); Columbus
  origin verbatim template (r330: ×2); meta resume quotes in
  openings (r330: ×3).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r330
  13.6%); favorless <20% (r330 1.3%); sitting closes 0 CUT (r330
  0/16); WARN-HEED 0 engaged-unnamed (r330 0); COUNTER labels 0
  comma-clause / 0 em-dash (r330 clean, 235 lines); BOWCRAFT total
  reported (r330 15); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r330 22 / 101 / 99); TRIO GAP reported (r330: 0 trios —
  20th straight run; this band would be 21st); VILLAGE alive d40
  ≥6/8 (r330 8/8) plus near-collapse read: report min aliveAt40;
  ≥6/8 seeds with aliveAt40 ≥5 (r330 min 8, 8/8); CODEX plants
  (r330 281); QUIET-VILLAGE watch (r330 cleared, standing 50–140);
  people check PASS/FAIL on full transcripts (all sittings read).

## Confounds since r330 base 1d4cf55d9
src/js +269/−5, 4 files (1d4cf55d9..33f4eec25, 42 commits):
table.js +167 (DOORVOICE + DOORREACT sitter/present-villager door
voice, default ON, =0 exact old — endgame surface), hierarchy.js +67
(TRUSTVOICE formation line + young drift watch, default ON),
party-formal.js +18 (r333 NV party-menu gate), convo-wants.js +22
(crisis r330 door-block first-person). Env-gated OFF levers not set
by driver. All adjudicated fix-effect, not regression, unless a
binding bar fails. No game change planned unless a transcript shows
a senseless blank fixable in-leg; document otherwise. No balance
tuning (combat-play gate). Fixture note (proof-of-effect):
competent-verbatim driver policy is the encounter-average player for
this leg; no staged combat fixture.
