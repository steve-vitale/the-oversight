# Journey leg ESTABLISHMENT — r358 pre-registration (2026-12-12, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r353 precedent verbatim). Run id `playtest-20261212T1345Z`
(scheduled Sat 2026-12-12 07:45 CST). Rotation read **1** → write 2 at
closeout. Base master `23ba3c23e` (worktree registered after ~11 min
registry queue; master had advanced past `b7111f377` during the wait —
stackflip evidence landed). Pre-flight: no lock before (created),
disk 54%, main-tree status empty, pull already up to date, reap
skipped (registry lock held, consecutive skips 1). Heartbeat first
attempt skipped (registry lock >120s); heartbeat loop running.
Canon read: docs/CANON.md manifest; precedent r353 prereg + run note.
No canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **235101–235108**. `git grep -lE '23[4-9]10[1-8]|24010[1-8]'`
over evidence/**/*.md + scripts/*.js returned only
journey-landing-r357-prereg.md, whose match is the range text
"229101–236101" in its freshness method, not a 23510x seed;
`git grep -nE '23510[1-8]'` over the same paths — no lines. No live
registry purpose carried 23510x (recent purposes name band233,
succession r356, social r353). Pilot 235101 first; panel 235101–235108.

## Driver / analyzer
Driver + analyzer: r353 clones verbatim except run/output names +
default seed 235101 (diff 3 + 4 hunks, node --check clean). NO policy
change in the driver (competent verbatim + frozen cancel-press rule);
driver sets no opt-in env levers. Note the substrate changed under it
since r353 (confounds below): stackflip defaults ON, resume
winddown-quote fix, crisis thread labels.

## Questions (bars carried from r353, updated with r353 results)
- Q1 STRANDED-CLOSE, TWENTY-SECOND BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. r353: 1 stranded,
  bearer-end close same dawn — GO; all three close paths wild-proven.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r353: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count
  (end-census newcomers ∪ rosterArrivals not in start roster).
  Arrivals-supply expectation **≥1 arrival panel-wide** kept —
  sequence now 0,0,0,0,9,0,4,0,3,7,4 (r353: 4 arrivals, 0 silent,
  expectation MET).
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the SAME 72-seed pooled baseline (51.3 / 9.3 / 0 →
  deaths [35.9, 66.7], popAlive [6.5, 12.1], starvation 0), pantry
  MEAN ±50% of 38,424 [19,212, 57,636], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. r353: deaths
  60.8 ✓, popAlive 10.0 ✓, pantry mean **67,257 (+75.1%) ✗**,
  starvation 0 ✓ — baseline NOT rolled. Same baseline, same bars;
  do NOT silently re-baseline. **Pre-registered decision (r353 metric
  review §1): if this band ALSO breaches pantry mean high, the dated
  regime re-seed proposal is revived explicitly in the run note
  (new pooled baseline with the staffing-default + stackflip
  substrate named) for the NEXT band — still no silent re-baseline
  this band, and this band does not pool either way on a breach.**
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r353: cumulative 133, 8/8 seeds >0, FASTER-ID 8/8, end-holding 83
  (8/8), LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share with disease-vs-combat
  split; **stranger-kill shape is the named watch** (r353 metric
  review §7). Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8, r330 3, r335 0, r340 3, r345 5, r349 3, r353 **5
  (haven-edge 2/5; stranger ×2, dehydration, sickness, contest)**.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r353: 102 tried, 99
  advanced (3 non-advances), drift +9 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r353: **3 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r353: 0 / 0 / 0 — **PASS 3 of 3,
  first full pass in this sequence**. Finished-farewell count beyond
  the binding double-goodbye reported descriptively (r353: +3,
  cant-close shape ×2; Steve-call open). **Meta resume quotes** named
  watch (r353 ×5/16) — resume winddown-quote fix landed since r353
  (social-life r353, 0f1046570): a drop is the expected fix effect,
  no drop is a named finding.
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r353
  base named if present — **stackflip defaults ON**
  (W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/
  DEEDPARTY/ASKVOICE now default, opt-out =0): lines from these are
  EXPECTED this band, not a wiring surprise; INITSTAMP may now fire
  under default W5SEEK. Crisis thread labels 'that raid' (r355).
  Opt-in levers the driver does not set (TRADECOOL/TRADESTAGE/
  TRADEPRICE, FRAGILESWEEP, RANGERSTAMP, VETSEEK, VETTRICK,
  HOLDERSUCC, COMPWIDE, TRUSTREMIND, LAUNCHREPEAT, SIGNLAUNCH,
  MEETSUPPLY is now default — see above, TRICKOPEN, WINDOWRESTRAINT)
  — any such line named as a wiring surprise. Carried:
  crisis-voice openers, settled-favor resume rejection, ACCEPTVOICE,
  RAISEVOICE, BONDVOICE2, CAPVOICE, DOORBEAT/DOORFINAL,
  SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE,
  subject-dismissal stitches (r353 ×5 variants), Columbus origin
  verbatim (r353 ×3), NV double/triple gesture (r353 0),
  question-then-slammed closers (r353 0), teach re-ask loops
  (r353 0), "Good talk…" closer family (r353 ×5), role menu in a
  sitting (r353 present, staffing defaults visible).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6%, r353 16.3% — level-shift hypothesis
  rejected, bar unchanged); favorless <20% (r353 9.8%); sitting
  closes 0 CUT (r353 0/16); WARN-HEED 0 engaged-unnamed (r353 0);
  COUNTER labels 0 comma-clause / 0 em-dash (r353 clean, 225
  lines); BOWCRAFT total reported (r353 26); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r353 30 / 124 / 107) PLUS
  descriptive watch seeds-with-plans ≥7/8 (r353 8/8); TRIO GAP
  reported (r353: 0 trios — 25th straight run; this band would be
  26th); VILLAGE alive d40 ≥6/8 plus near-collapse read: report min
  aliveAt40 and villages genuinely standing at d40 alongside the
  field, never the field alone (r353: min 9, 8/8 both); CODEX
  plants (r353 337); QUIET-VILLAGE watch (r353 cleared, standing
  95–199, three at the 199 pin); people check PASS/FAIL on full
  transcripts (all sittings read).

## Confounds since r353 base e412e6299
src/js + scripts/policies: stackflip default flips (above),
social-life resume winddown-quote rejection, crisis 'that raid'
thread labels + letlie suppression, opt-in trade/window levers
(driver sets none), build.js version. All adjudicated fix-effect,
not regression, unless a binding bar fails. No game change planned
unless a transcript shows a senseless blank fixable in-leg; document
otherwise. No balance tuning (combat-play gate). Fixture note
(proof-of-effect): competent-verbatim driver policy is the
encounter-average player for this leg; no staged combat fixture.
