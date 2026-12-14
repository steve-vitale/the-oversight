# Journey leg ESTABLISHMENT — r362 pre-registration (2026-12-12, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r358 precedent verbatim). Run id `playtest-20261212T1945Z-establishment-r362`
(scheduled Sat 2026-12-12 13:45 CST). Rotation read **1** → write 2 at
closeout. Base master `064b16d34` (claim base `cc240037e`; worktree registration
queued ~65 min behind sibling registry contention — two register
attempts timed out mid-checkout (240s, 1200s), partial trees reaped,
third attempt detached succeeded; branch reset to then-current master
`064b16d34` before prereg commit, which includes endgame r361
englishfrag fix). Pre-flight: no lock before (created), disk 54%, main-tree status
empty (completed run), pull already up to date, reap skipped (registry
lock held). Canon read: docs/CANON.md manifest; precedent r358 prereg +
run note. No canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **243101–243108**. `git grep -nE '24310[1-8]'` over
evidence/**/*.md + scripts/*.js — no lines. Hidden-files grep matched
only float substrings inside JSON evidence, no seed naming. No live
registry purpose carried 24310x. Pilot 243101 first; panel 243101–243108.

## Driver / analyzer
Driver + analyzer: r358 clones verbatim except run/output names +
default seed 243101. NO policy change (competent verbatim + frozen
cancel-press rule); driver sets no opt-in env levers. Substrate changed
since r358 (confounds below).

## Questions (bars carried from r358, updated with r358 results)
- Q1 STRANDED-CLOSE, TWENTY-THIRD BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. r358: 0 stranded —
  NO-OPPORTUNITY.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r358: NO-OPPORTUNITY (0 moot-closes, 0 reappeared, 0 exiles).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept —
  sequence now 0,0,0,0,9,0,4,0,3,7,4,0 (r358: 0 arrivals, expectation
  FAILED; alternation itself is the finding handed to the build arm).
- Q4 GUARDRAILS (binding instrument): vs the **80-seed pooled baseline**
  rolled at r358 (deaths 51.0 / popAlive 9.4 / pantryKcal 39,579 /
  starvation 0): deaths ±30% [35.7, 66.3], popAlive ±30% [6.6, 12.2],
  pantry MEAN ±50% [19,790, 59,369], median second number, starvation 0.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. Pantry distribution
  shape (r358 bimodal: four 73k–102k, three under 11k) reported
  descriptively — a passing mean over a split distribution is weaker
  evidence than the bar implies.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r358: cumulative 120, 8/8 seeds >0, FASTER-ID 8/8, end-holding 101
  (8/8), LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split; stranger-kill
  shape reported (r358: 0 stranger, both deaths "the wild" on 235108).
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 **2**.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r358: 130 tried, 128
  advanced (2 non-advances), drift +16 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r358: **0 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r358: 0 / 0 / 0 — **PASS 3 of 3,
  second straight**. Finished-farewell count beyond the binding
  double-goodbye reported descriptively (r358: +2; Steve-call open).
  **Meta resume quotes** named watch (r353 ×5/16, r358 ×5/16 — no drop
  after the winddown-quote fix; opening quotes are a different surface
  than the snippet fix). Succession DRY other-class convo fix
  (c01e56355) landed since r358: nowant/comfort pools widened — a drop
  in nowant-shaped repeats is the expected fix effect, no drop is a
  named finding.
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r358 base
  23ba3c23e named if present — opt-in levers the driver does not set
  (VETASK, FRAGILEFLOOR, TRADEGIVEUP, VETPAIR, TRADECOOL/TRADESTAGE/
  TRADEPRICE, FRAGILESWEEP, RANGERSTAMP, WINDOWRESTRAINT, SIGNLAUNCH,
  COMPWIDE, TRUSTREMIND, LAUNCHREPEAT, TRICKOPEN, HOLDERSUCC,
  VETSEEK, VETTRICK) — any such line named as a wiring surprise.
  Default-on changes since r358: succession DRY convo fix, deepening
  water bearer-end branch (17015ae6b). Carried: crisis 'that raid'
  thread labels, crisis-voice openers, settled-favor resume rejection,
  ACCEPTVOICE, RAISEVOICE, BONDVOICE2, CAPVOICE, DOORBEAT/DOORFINAL,
  SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE, INITSTAMP,
  subject-dismissal stitches (r358 ×3 variants), Columbus origin
  verbatim (r358 ×3), Consuelo missing-question stitch (r358 ×1),
  NV double/triple gesture (r358 0), question-then-slammed closers
  (r358 0), teach re-ask loops (r358 0), "Good talk…" closer family
  (r358 ×3), role menu in a sitting (r358 ×2, transfers voiced).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6%, r353 16.3%, r358 12.2% — bar unchanged;
  F5 thin/fat shape descriptive); favorless <20% (r358 2.9%); sitting
  closes 0 CUT (r358 0/16); WARN-HEED 0 engaged-unnamed (r358 0);
  COUNTER labels 0 comma-clause / 0 em-dash (r358 clean, 189 lines);
  BOWCRAFT total reported (r358 28); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r358 23 / 72 / 66) PLUS
  descriptive watch seeds-with-plans ≥7/8 (r358 8/8) and
  seeds-with-departures reported (r358 7/8, quiet village 235107);
  TRIO GAP reported (r358: 0 trios — 26th straight run; this band
  would be 27th); VILLAGE alive d40 ≥6/8 plus near-collapse read:
  report min aliveAt40 and villages genuinely standing at d40
  alongside the field, never the field alone (r358: min 10, 8/8 both);
  CODEX plants (r358 286); QUIET-VILLAGE watch (r358: one quiet,
  235107 standing 50 wave 3 zero departures; others 140–199, two at
  the 199 pin); people check PASS/FAIL on full transcripts (all
  sittings read).

## Confounds since r358 base 23ba3c23e
src/js + scripts/policies: succession DRY other-class convo fix
(c01e56355), deepening water bearer-end branch (17015ae6b), endgame englishfrag
Non/Nao->No fix (064b16d34), opt-in
VETASK/FRAGILEFLOOR/TRADEGIVEUP/VETPAIR levers (driver sets none),
build.js version. All adjudicated fix-effect, not regression, unless a
binding bar fails. No game change planned unless a transcript shows a
senseless blank fixable in-leg; document otherwise. No balance tuning
(combat-play gate). Fixture note (proof-of-effect): competent-verbatim
driver policy is the encounter-average player for this leg; no staged
combat fixture.
