# Journey leg ESTABLISHMENT — r320 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r315 precedent verbatim). Run id `journey-establishment-20261205T1611Z-r320`
(scheduled Sat 2026-12-05 09:45 CST). Rotation read **1** → write 1→2
at closeout. Base master `fbff8bcfa` (journey-landing r319 run note).
Pre-flight: no lock existed; lock created 2026-12-05T16:11:36Z; main
tree clean (completed status, empty); disk 49%; pull already up to
date; reap SKIP (registry lock held, 3rd consecutive skip ALERT —
holder was sibling registrations, investigated: sim-retend2-a queued
ahead). Worktree `journey-establishment` registered exit 0 after
~34 min registry-lock contention + 18G checkout under load; heartbeat
at registration. Canon read: docs/CANON.md manifest; no canon doc
covers the panel instruments themselves.

## Seed-band freshness (local_seed_band_freshness)
Candidate **110151–110158 REJECTED — already used** (r316 deepening
prereg/note/driver). Chosen band **110251–110258**: `git grep -l
'11025[1-8]' -- 'evidence/**/*.md' 'scripts/*.js'` zero hits;
hidden_files top-level `*.md` grep zero hits. (110351–358 also named
in old scale prereg/scripts — not chosen.) Pilot 110251 first; panel
110251–110258.

## Driver / analyzer
Driver: r315 clone verbatim except run/output names + default seed
110251 (diff 4 lines, verified). NO policy change (competent verbatim
+ frozen cancel-press rule). Analyzer: r315 clone (4 rename lines)
PLUS the r315 metric-review §1 instrument fix, owed before this band:
a favor-cancel press in a sitting with the stranded partner counts as
a stranded close when strandedLog stops after the cancel day (r315
misreported Nina's d39 cancel as STRANDED-OPEN), and every stranded
line now reports dawns-to-first-sitting-with-partner so a NO-GO
attributes itself (sit rotation vs engine). Per-seed JSON/convo to
hidden_files/evidence/2026-12-05 (EVID default, unchanged).

## Questions (bars carried from r315, updated with r315 results +
## r315 metric-review proposals adopted)
- Q1 STRANDED-CLOSE, FOURTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close per the analyzer fix); NO-OPPORTUNITY if 0. r315: 1 stranded,
  closed d39, 3 dawns late — NO-GO (sit rotation: no Nina sitting
  d36–d38; press fired at first sitting). Report
  dawns-to-first-sitting alongside dawns-to-close (adopted).
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r315: 0 evictions, 0 moot-closes.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept (r315 metric review §3) — r315 was
  the third straight zero band (r306 0, r310 0, r315 0; SUPPLY
  FINDING named for build arm). A fourth zero deepens the finding;
  ≥1 shows recovery.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r302-rolled 40-seed pooled baseline (47.7 / 9.2 /
  0 → deaths [33.4, 62.0], popAlive [6.4, 12.0], starvation 0),
  pantry MEAN ±50% of 34,139 [17,070, 51,209], median second number.
  r315: deaths 62.8 (+31.6%, marginal miss), popAlive 9.9 ✓, pantry
  mean 54,614 (**+60.0%**, third straight high miss), starvation 0 ✓
  — baseline NOT rolled, band did not pool; deliberate re-seed
  escalated to Steve. Bars unchanged this run (no silent re-seed);
  roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r315: cumulative 130, 8/8, FASTER-ID 7/8, end-holding 69 (7/8 ✓),
  LADDER 5/8 — top-end thinning only.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report last-dawn shape for every scholar death,
  PLUS adopted sub-metric (r315 metric review §5): haven-edge share
  (atHaven && !insideHaven) of scholar deaths. r315: 7 INVESTIGATE,
  5/7 haven-edge, mostly the wild.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r315: 72 tried, 70
  advanced, 2 attributed; drift +1/seed attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r315: **2 — WATCH**
  (one two-person moot; counts 11, 8, 3, 6, 10, 13, 2, 2).
- Q9 NEW-CODE WATCHES (report-only): confession secret-reply paging
  (r319, 83f4c0921 — confession sittings page secret replies before
  case actions); r316 same-want double-goodbye fix (r319: 0
  unambiguous); NV gesture narration (r317 — watch double/triple
  gesture goodbyes, r319: 9); SITVERB/courtvoice lines named if any;
  FLEESTAY/LEADSHIELD env-gated OFF, driver does not set them — any
  such line named. Day-count double-answer stitch watch (r306
  Abigail, r310 Angelo, r315 Gertrude — third band).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r315
  17.1%); favorless <20% (r315 2.0%); sitting closes 0 CUT (r315
  0/16); WARN-HEED 0 engaged-unnamed (r315 0); COUNTER labels 0
  comma-clause / 0 em-dash (r315 clean, 237 lines); BOWCRAFT total
  reported (r315 22); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r315 29 / 129 / 126); TRIO GAP reported (r315: 0 trios
  — 17th straight run; this band would be 18th); VILLAGE alive d40
  ≥6/8 (r315 8/8); CODEX plants (r315 350); QUIET-VILLAGE watch
  (r315 cleared, standing 25–175 all seeds); people check PASS/FAIL
  on full transcripts (≥3 read in full), including double-goodbye
  count.

## Confounds since r315 base d68b96af5
src/js +458/−60, 6 files (70f5b1938..fbff8bcfa): villager-build.js
+285, convo-dialogue.js +120/−, conversation.js +33, betrayal.js
+32, fieldFights.js +28, favor-forage.js +20. Includes r316
double-goodbye fix, r317 NV gesture narration, r319 confession
paging, flipconfirm NO-GO revert (defaults OFF opt-ins unchanged).
All adjudicated fix-effect, not regression, unless a binding bar
fails. No game change planned this run unless a transcript shows a
senseless blank fixable in-leg; document otherwise. No balance
tuning (combat-play gate). Fixture note (proof-of-effect):
competent-verbatim driver policy is the encounter-average player for
this leg; no staged combat fixture.
