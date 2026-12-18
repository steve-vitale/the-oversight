# Journey leg ESTABLISHMENT — r372 pre-registration (2026-12-18, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r367 precedent verbatim). Run id `playtest-20261218T1945Z-establishment-r372`
(scheduled Fri 2026-12-18 13:45 CST). Rotation read **1** → write 2 at
closeout. Base master `5fb9d2f24`. Pre-flight: no lock before (created
19:45Z), disk 52%, main-tree status empty (completed run), pull already
up to date, reap skipped (registry lock held by sibling; noted, not
forced). Registration was slow under load: first attempt killed by a
runtime restart before any tree existed, second timed out mid-checkout
(partial tree removed, branch at master, no registry entry), third
queued ~15 min behind a sibling registration then completed. Canon
read: docs/CANON.md manifest; precedent r367 prereg + run note. No
canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred. Ordinary
convergence is judged on the endgame/scale legs, not here.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **272101–272108**. `git grep -E '27210[1-8]'` over
evidence/**/*.md + scripts/*.js — no lines; hidden-files *.md grep
for 272101 — no lines. Pilot 272101 first; panel 272101–272108.

## Driver / analyzer
Driver + analyzer: r367 clones verbatim except run/output names +
default seed 272101 + evidence date (diff-verified identical after
name/seed/date normalization; node --check clean). NO policy change
(competent verbatim + frozen cancel-press rule); driver sets no
opt-in env levers. Substrate changed since r367 (confounds below) —
notably seekflip defaults now ON in the shipped game, so this is the
first establishment band under them; the driver deliberately does
not unset them, because a real player now gets them.

## Questions (bars carried from r367, updated with r367 results)
- Q1 STRANDED-CLOSE, TWENTY-FIFTH BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. TRUNCATED reporting
  (adopted r367): a stranded run first seen within 2 dawns of horizon
  end is TRUNCATED, counted neither GO nor NO-GO. Bearer-death lag,
  dawns-to-first-sitting, and **event-blocked dawn count** (r367
  metric-review proposal 2) reported alongside dawns-to-close.
  r367: 1 stranded, closed in exactly 2 dawns, both event-blocked —
  GO at the bar.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r367: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept, with
  in-window (≤d40) vs tail arrival distinguished (r367 metric-review
  proposal 3). Sequence now 0,0,0,0,9,0,4,0,3,7,4,0,0,1 (r367: 1,
  in the tail at d45).
- Q4 GUARDRAILS (binding instrument): vs the **88-seed pooled
  baseline** (deaths 51.5 / popAlive 9.5 / pantryKcal 38,836 /
  starvation 0; NOT rolled at r367 because deaths failed): deaths
  ±30% [36.0, 66.9], popAlive ±30% [6.6, 12.3], pantry MEAN ±50%
  [19,418, 58,254], median second number, starvation 0. Roll/pool
  only if all four within band. **Hot-seed share** (top-2 seeds'
  share of panel deaths) reported alongside the deaths mean (r367
  metric-review proposal 1). Any starvation death with pantry
  >10,000 kcal at death is a named finding. r367: deaths 67.3 FAIL
  (over by 0.4/seed; creep 45.6 → 56.8 → 67.3), popAlive 10.4 ✓,
  pantry mean 49,992 ✓, starvation 0 ✓.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r367: cumulative 128, 8/8 >0, FASTER-ID 8/8, end-holding 106
  (8/8), LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r367: 100 tried, 99
  advanced, drift +13 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r367: 2, both HEARD
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0, 2).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  warm/smiling closer on owed grief** (counted on sense, quoted in
  full — r367 metric-review proposal 4), **0 fabricated settled
  claim** across all sittings read in full. r367: 0 / 1 / 0 — PASS
  2 of 3, third-straight full pass ended. Finished-farewell count
  beyond the binding double-goodbye reported descriptively (r367:
  +2, down from +6). **Meta resume quotes** named watch (r353 ×5/16,
  r358 ×5/16, r362 ×8/16, r367 ×10/16 — still rising; needs its own
  surface decision, not more watching).
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r367
  base 5d2540e12 named if present — seekflip defaults ON
  (VETASK/SEEKCONTACT/SIGNWEIGHT/SEEKDECAY, bb0e894a9): seek/contact
  lines are now expected shipped behavior, counted descriptively,
  not a wiring surprise; NV speak_back correction (bb1a30e1b): any
  fluent-English quoted correction from an unmediated NV villager is
  a named finding; table-opener-owns-reply fix (660dab2f8): staged
  beats orphaning a table opener in-window would be a named finding.
  Opt-in levers the driver does not set (CAPDAMP, COURTWARM,
  CAPRESERVE, FRAGILEFLOOR, CAPSPEND, CHARTERCOURT, plus carried
  TRADEGIVEUP/VETPAIR/etc.) — any such line named as a wiring
  surprise. Carried: crisis 'that raid' thread labels, crisis-voice
  openers, settled-favor resume rejection, ACCEPTVOICE, RAISEVOICE,
  BONDVOICE2, CAPVOICE, DOORBEAT/DOORFINAL, SHOWENDVOICE,
  SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE, INITSTAMP,
  subject-dismissal stitches (r367 ×2), Columbus origin verbatim
  (r367 ×3 sittings), table line verbatim (r367 ×2, different
  seeds), NV double/triple gesture (r367 0), question-then-closer
  unanswered (r367 ×2), teach re-ask loops (r367 0), "Good talk…"
  closer family (r367 ×4), self-name template (r367 ×2), role menu
  in a sitting (r367 ×1, transfer voiced).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6%, r353 16.3%, r358 12.2%, r362 12.2%,
  r367 10.5% — bar unchanged; F5 thin/fat shape descriptive);
  favorless <20% (r367 4.8%); sitting closes 0 CUT (r367 0/16);
  WARN-HEED 0 engaged-unnamed (r367 FAIL: 2 engaged-unnamed,
  252101 d16 — first in recent bands); COUNTER labels 0
  comma-clause / 0 em-dash (r367 clean, 244 lines); BOWCRAFT total
  reported (r367 27); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r367 34 / 142 / 140) PLUS descriptive watch
  seeds-with-plans ≥7/8 (r367 8/8) and seeds-with-departures
  reported (r367 8/8, no quiet village); TRIO GAP reported (r367:
  0 trios — 28th straight run; this band would be 29th; seekflip
  defaults are the first substrate change that could plausibly move
  party formation, so trio/quad counts are read against that);
  VILLAGE alive d40 ≥6/8 plus near-collapse read: report min
  aliveAt40 and villages genuinely standing at d40 alongside the
  field, never the field alone (r367: min 7, 8/8 both); CODEX
  plants (r367 352); QUIET-VILLAGE watch (r367: none; standing
  100–199, two at the 199 pin); people check PASS/FAIL on full
  transcripts (all sittings read).

## Confounds since r367 base 5d2540e12
src/js + scripts/policies: seekflip FLIP to shipped default
(bb0e894a9 — VETASK/SEEKCONTACT/SIGNWEIGHT/SEEKDECAY default ON
unless =0, win-plan.js + villager-agency.js); NV speak_back
correction fix (bb1a30e1b); table opener owns the reply (660dab2f8);
opt-in CAPDAMP / COURTWARM / CAPRESERVE levers (driver sets none);
version bump. All adjudicated fix-effect, not regression, unless a
binding bar fails. Seekflip is the big one for this leg: party
departures, trio formation, deaths, and arrivals may all move for
substrate reasons — a move is reported as substrate-attributed, not
as organic convergence or regression, unless a binding bar fails.
No game change planned unless a transcript shows a senseless blank
fixable in-leg; document otherwise. No balance tuning (combat-play
gate). Fixture note (proof-of-effect): competent-verbatim driver
policy is the encounter-average player for this leg; no staged
combat fixture.
