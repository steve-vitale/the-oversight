# Journey leg ESTABLISHMENT — r353 pre-registration (2026-12-12, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r349 precedent verbatim). Run id `playtest-a-20261212T0843Z`
(scheduled Sat 2026-12-12 02:45 CST). Rotation read **1** → write 2 at
closeout. Base master `e412e6299`. Pre-flight: no lock before
(created), disk 51%, main-tree status empty, pull already up to date,
reap skipped (registry lock held). First register attempt timed out
at 600s in the registry flock/checkout queue leaving an unregistered
partial tree + branch at base (no registry entry, no work lost);
retry with 1500s timeout registered exit 0 (~14 min queue behind
Lane B / flesh-out siblings); heartbeat loop running. Canon read:
docs/CANON.md manifest + repo AGENTS.md; precedent r349 prereg + run
note. No canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **219101–219108**. Rejected BEFORE play: 217101–217108
(live sibling sim-tradeprice-b registered purpose "band 217") and
218101–218108 (live sibling sim-organicstack-b "band 218", plus
21810x named in evidence/2026-10-27 docs). For 219101–219108:
`git grep -lE '21910[1-8]'` over evidence/**/*.md + scripts/*.js —
no files; prereg-only grep `grep -rnE '21910[1-8]' evidence
--include='*prereg*.md'` — no lines; no live process or registry
purpose carried 21910x. Pilot 219101 first; panel 219101–219108.

## Driver / analyzer
Driver: r349 clone verbatim except run/output names + default seed
219101 (diff 3 hunks, node --check clean). Analyzer: r349 clone +
run names + ONE instrument fix frozen here (r349 metric review §3):
arrivals = union of end-census newcomers and rosterArrivals entries
not in the start roster (Klavdia 208105 was narrated but missed by
the census-only join); SILENT judging unchanged (same "Haven grows
by one" marker, same day/day-1 window). NO policy change in the
driver (competent verbatim + frozen cancel-press rule); note the
competent policy itself changed under it since r349 — ROLETRIM,
ROLEFIT and ROLEVACANCY are now default-ON (roletrim/stackflip
enablement flips). Per-seed JSON/convo to
hidden_files/evidence/2026-12-12 (EVID default). Driver sets no
opt-in env levers.

## Questions (bars carried from r349, updated with r349 results)
- Q1 STRANDED-CLOSE, TWENTY-FIRST BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. r349: 1 stranded,
  favor-cancel press closed same dawn — GO; all three close paths
  now wild-proven.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r349: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count above.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept —
  sequence now 0,0,0,0,9,0,4,0,3,7 (r349: 7 arrivals, 0 silent,
  expectation MET).
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the SAME 72-seed pooled baseline (51.3 / 9.3 / 0 →
  deaths [35.9, 66.7], popAlive [6.5, 12.1], starvation 0), pantry
  MEAN ±50% of 38,424 [19,212, 57,636], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. r349: deaths
  57.8 ✓, popAlive 10.3 ✓, pantry mean 40,285 (+4.8%) ✓,
  starvation **1 ✗** (Nora 208105 d27, pantry ~11,858 —
  starvation-with-food) — baseline NOT rolled. Same baseline, same
  bars; do NOT silently re-baseline. Note the competent-policy
  staffing defaults flipped since r349 (confound below): a Q4
  breach is adjudicated against that change, not hidden by it.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r349: cumulative 106, **7/8 seeds >0 (208108 spotter 0,
  bumpCalls 0 — FAIL on the letter)**, FASTER-ID 7/8, end-holding
  89 (7/8), LADDER 6/8.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share with disease-vs-combat
  split. Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0, r340 3, r345 5, r349 **3 (haven-edge 2/3)**.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r349: 89 tried, 89
  advanced, drift +13 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r349: **2 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r349: 1 / 0 / 0 — FAIL 1 of 3
  (Stan double-goodbye; settled bar's first pass). Finished-farewell
  count beyond the binding double-goodbye reported descriptively
  (r349: +3; Steve-call open). **Meta resume quotes** named watch
  (r349 ×6/16). Mourning-pool exhaustion fix landed since r349
  (958737909) — repeated mourning shapes are a named watch.
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r349
  base named if present — mourning pool 5→9 + oldest-first fallback
  (convoTopics), ROLETRIM/ROLEFIT/ROLEVACANCY staffing defaults
  (competent policy, not src), opt-in levers not set by driver
  (FIRSTCONTACT, FRAGILESWEEP, RANGERSTAMP, HOLDERBYPASS, W5SEEK,
  VETSEEK, VETTRICK, HOLDERSUCC, COMPWIDE, DEEDPARTY, TRADEPEER,
  TRUSTREMIND, LAUNCHREPEAT, SIGNLAUNCH, SIGNSCHOLAR, MEETSUPPLY,
  TRICKOPEN) — any such line named as a wiring surprise. Carried:
  crisis-voice openers, settled-favor resume rejection, ACCEPTVOICE,
  INITSTAMP (only under W5SEEK — driver does not set it),
  RAISEVOICE, BONDVOICE2, CAPVOICE, DOORBEAT/DOORFINAL,
  SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE,
  subject-dismissal stitches (r349 ×3 variants), Columbus origin
  verbatim (r349 ×2), NV double/triple gesture (r349 0),
  question-then-slammed closers (r349 0), teach re-ask loops
  (r349 0), "Good talk…" closer family (r349 ×2).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6% — **third band decides: a third miss
  under 10% is reported as a level shift for the build arm, per
  r349 metric review §5**); favorless <20% (r349 8.6%); sitting
  closes 0 CUT (r349 0/16); WARN-HEED 0 engaged-unnamed (r349 0);
  COUNTER labels 0 comma-clause / 0 em-dash (r349 clean, 220
  lines); BOWCRAFT total reported (r349 32); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r349 26 / 102 / 90) PLUS
  descriptive watch seeds-with-plans ≥7/8 (r349 7/8); TRIO GAP
  reported (r349: 0 trios — 24th straight run; this band would be
  25th); VILLAGE alive d40 ≥6/8 plus near-collapse read: report min
  aliveAt40 and villages genuinely standing at d40 alongside the
  field, never the field alone (r349: min 8, 8/8 both); CODEX
  plants (r349 287); QUIET-VILLAGE watch (r349 cleared, standing
  90–199); people check PASS/FAIL on full transcripts (all sittings
  read).

## Confounds since r349 base 641268753
src/js + scripts/policies: competent.js staffing defaults
(ROLETRIM/ROLEFIT/ROLEVACANCY default-ON), convoTopics.js mourning
pool fix, win-plan.js / fieldFights.js / party-formal.js opt-in
levers (driver sets none), build.js version. All adjudicated
fix-effect, not regression, unless a binding bar fails. No game
change planned unless a transcript shows a senseless blank fixable
in-leg; document otherwise. No balance tuning (combat-play gate).
Fixture note (proof-of-effect): competent-verbatim driver policy is
the encounter-average player for this leg; no staged combat fixture.
