# Journey leg ESTABLISHMENT — r349 pre-registration (2026-12-12, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r345 precedent verbatim). Run id `playtest-a-20261212T0456Z`
(scheduled Fri 2026-12-11 22:45 CST). Rotation read **1** → write 2 at
closeout. Base master `641268753` (landing r348 evidence). Pre-flight:
no lock before (created), disk 54%, main-tree status empty (clean),
pull already up to date, reap skipped (registry lock held, 1 skip).
Register queued ~13 min behind Lane B succession on the registry flock
(holders live), exit 0; heartbeat loop running. Canon read:
docs/CANON.md manifest + repo AGENTS.md + docs/MEASUREMENT.md §§9–15
headlines; precedent r345 prereg + run note. No canon doc covers the
panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **208101–208108**. First candidate 203101–203108 was
rejected BEFORE play: a sibling balance panel (sim-firstcontact-a) was
running those exact seeds live (seen in ps), and 205101–205108 were
also live in another process; 20710x has historical use
(transplant15d/16). For 208101–208108: `git grep -lE
'(208|209|211|212)10[1-8]'` over evidence/**/*.md + scripts/*.js —
zero files (exit 1); no live process carried 20810x seeds. Pilot
208101 first; panel 208101–208108.

## Driver / analyzer
Driver + analyzer: r345 clones verbatim except run/output names +
default seed 208101 + evidence date (diff verified: driver 4 hunks,
analyzer 5 hunks; node --check clean; line counts unchanged
1630/1097). NO policy change (competent verbatim + frozen
cancel-press rule). Per-seed JSON/convo to
hidden_files/evidence/2026-12-12 (EVID default). Driver sets no
opt-in env levers.

## Questions (bars carried from r345, updated with r345 results)
- Q1 STRANDED-CLOSE, TWENTIETH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. r345: 1 stranded, moot-closed same
  dawn — GO, first live opportunity in the sequence; favor-cancel
  press still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r345: 2 moot-closes, 0 reappear — GO.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — sequence now 0,0,0,0,9,0,4,0,3
  (r345: 3 arrivals, all narrated-by-name, expectation MET).
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the SAME 72-seed pooled baseline (51.3 / 9.3 / 0 →
  deaths [35.9, 66.7], popAlive [6.5, 12.1], starvation 0), pantry
  MEAN ±50% of 38,424 [19,212, 57,636], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. r345: deaths 51.5
  ✓, popAlive 9.5 ✓, pantry mean 40,929 (+6.5%) ✓ back inside,
  starvation **3 ✗** (one collapsed village, pantry 0) — baseline
  NOT rolled. Per r345 metric review §1: same baseline, same bars;
  if pantry breaches again, the dated regime re-seed proposal
  revives in the metric review — do NOT silently re-baseline.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r345: cumulative 119, 8/8, FASTER-ID 8/8, end-holding 87 (8/8),
  LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share (atHaven && !insideHaven)
  as co-metric, with disease-vs-combat split (r345 metric review
  §4). Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0, r340 3, r345 **5 (haven-edge 3/5, two disease —
  INVESTIGATE)**.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r345: 109 tried, 104
  advanced, drift +10 all attributed, 0 unattributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r345: **2 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r345: 1 / 0 / 1 — FAIL 2 of 3
  (Willow double-goodbye; Kofi settled claim, fourth straight band
  for settled claims); neither r324 exact shape recurred.
  Finished-farewell count beyond the binding double-goodbye
  reported descriptively (r345: +4; Steve-call open). **Meta resume
  quotes** named watch (r345 ×7/14, r340 ×7/16, r335 ×8/16) — note
  the settled-favor resume fix landed since r345 (279ff35c4), so
  resume quotes of settled favors specifically should drop; other
  resume quotes remain a watch.
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r345
  base named if present — ACCEPTVOICE accept-reply pools
  (bond-initiation, default ON), INITSTAMP initial stamp (win-plan,
  default ON under W5SEEK — driver does not set W5SEEK, so any
  init-stamp line is a wiring surprise), crisis-voice openers
  (conversation.js, r348 build), settled-favor resume rejection
  (279ff35c4); carried: RAISEVOICE, BONDVOICE2, CAPVOICE, DOORBEAT/
  DOORFINAL, SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE,
  NV party-menu gate, subject-dismissal stitches (r345 ×1 exact +
  2 variants), Columbus origin verbatim (r345 ×1), NV double/triple
  gesture (r345 0), question-then-slammed closers (r345 0), teach
  re-ask filler loops (r345 0), "Good talk…" closer family (r345
  ×6). Opt-in levers not set by driver (W5SEEK, VETSEEK, VETTRICK,
  HOLDERSUCC, COMPWIDE, DEEDPARTY, TRADEPEER, TRUSTREMIND,
  LAUNCHREPEAT, SIGNLAUNCH, SIGNSCHOLAR, MEETSUPPLY) — any such
  line named as a wiring surprise. TURNPICK/ENDFILLER/ACCEPTFLOOR/
  ACCEPTRATION are balance-panel driver policies, not src; this
  driver does not use them.
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r345
  **9.0% FAIL/WATCH, first miss in sequence** — bar unchanged, this
  band decides trend vs variance); favorless <20% (r345 2.2%);
  sitting closes 0 CUT (r345 0/14); WARN-HEED 0 engaged-unnamed
  (r345 0); COUNTER labels 0 comma-clause / 0 em-dash (r345 clean,
  203 lines); BOWCRAFT total reported (r345 12); WINPLAN
  planSeeds>0 + departures>0, beats ≤ departures (r345 24 / 97 /
  86) PLUS descriptive watch seeds-with-plans ≥7/8 (r345 8/8);
  TRIO GAP reported (r345: 0 trios — 23rd straight run; this band
  would be 24th); VILLAGE alive d40 ≥6/8 plus near-collapse read:
  report min aliveAt40; ≥6/8 seeds with aliveAt40 ≥5 (r345 min 7,
  8/8 by the field — BUT aliveAt40 carries a dead village's
  end-state forward, r345 metric review §8: report villages
  genuinely standing at d40 alongside the field, never read the
  field alone); CODEX plants (r345 288); QUIET-VILLAGE watch (r345
  cleared, standing 25–155); people check PASS/FAIL on full
  transcripts (all sittings read).

## Confounds since r345 base b01624e18
src/js +790/−22, 6 files (b01624e18..641268753, 57 commits):
win-plan.js +543 (INITSTAMP default-ON under W5SEEK, VETSEEK/
VETTRICK/HOLDERSUCC/COMPWIDE opt-in — driver sets none),
bond-initiation.js +100 (ACCEPTVOICE default ON), conversation.js
+86 (crisis-voice openers + settled-favor resume rejection),
havenGrowth.js +39, villager-agency.js +30, villager-brain.js ±14.
All adjudicated fix-effect, not regression, unless a binding bar
fails. No game change planned unless a transcript shows a
senseless blank fixable in-leg; document otherwise. No balance
tuning (combat-play gate). Fixture note (proof-of-effect):
competent-verbatim driver policy is the encounter-average player
for this leg; no staged combat fixture.
