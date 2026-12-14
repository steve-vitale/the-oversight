# Journey leg ESTABLISHMENT — r367 pre-registration (2026-12-12, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r362 precedent verbatim). Run id `playtest-20261212T2345Z-establishment-r367`
(scheduled Sat 2026-12-12 17:45 CST). Rotation read **1** → write 2 at
closeout. Base master `5d2540e12`. Pre-flight: no lock before (created
23:47Z), disk 56%, main-tree status empty (completed run), pull already
up to date, reap run (10/16 active, sibling dirty trees named, untouched),
registration ~3.5 min. Canon read: docs/CANON.md manifest; precedent
r362 prereg + run note. No canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **252101–252108**. `git grep -lE '25210[1-8]'` over
evidence/**/*.md + scripts/*.js — no files (252–257 all clean);
hidden-files evidence *.md grep for 25210x — no lines. Pilot 252101
first; panel 252101–252108.

## Driver / analyzer
Driver + analyzer: r362 clones verbatim except run/output names +
default seed 252101 (diff-verified identical after name/seed
normalization; node --check clean). NO policy change (competent
verbatim + frozen cancel-press rule); driver sets no opt-in env levers.
Substrate changed since r362 (confounds below).

## Questions (bars carried from r362, updated with r362 results)
- Q1 STRANDED-CLOSE, TWENTY-FOURTH BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. r362: 2 stranded, 1/2
  closed, NO-GO horizon-truncated. **Adopting r362 metric-review
  proposal 1**: a stranded run first seen within 2 dawns of horizon
  end is reported TRUNCATED (counted neither GO nor NO-GO; if it is
  the only unclosed run the band verdict is TRUNCATED, not NO-GO),
  and bearer-death-to-first-stranded-dawn lag + dawns-to-first-sitting
  reported alongside dawns-to-close. Bar otherwise unchanged.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r362: NO-OPPORTUNITY (0 moot-closes, 0 reappeared, 0 exiles).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept —
  sequence now 0,0,0,0,9,0,4,0,3,7,4,0,0 (r362: 0 arrivals second
  straight, expectation FAILED; supply-side look owed to build arm).
- Q4 GUARDRAILS (binding instrument): vs the **88-seed pooled baseline**
  rolled at r362 (deaths 51.5 / popAlive 9.5 / pantryKcal 38,836 /
  starvation 0): deaths ±30% [36.0, 66.9], popAlive ±30% [6.6, 12.3],
  pantry MEAN ±50% [19,418, 58,254], median second number, starvation 0.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding. Pantry distribution
  shape reported descriptively.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r362: cumulative 117, 8/8 seeds >0, FASTER-ID 8/8, end-holding 86
  (7/8), LADDER 6/8 exactly — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split; stranger-kill
  shape reported (r362: 4 — stranger/sickness/lockjaw/wild).
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 **4**.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r362: 85 tried, 80 advanced
  (5 non-advances, 0 unattributed), drift +10 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r362: **0 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  smiling closer on owed grief**, **0 fabricated settled claim**
  across all sittings read in full. r362: 0 / 0 / 0 — **PASS 3 of 3,
  third straight**. Finished-farewell count beyond the binding
  double-goodbye reported descriptively (r362: +6, dominant closer
  shape; Steve-call open). **Meta resume quotes** named watch
  (r353 ×5/16, r358 ×5/16, r362 ×8/16 — rising). Stranger-line gate
  (2fade7be1, default-on since r362): first-days 'I don't know you'
  templates no longer serve to known villagers — any such line to a
  known villager past week 1 is a named finding; a drop in
  stranger-line servings is the expected fix effect.
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r362 base
  064b16d34 named if present — opt-in levers the driver does not set
  (SEEKCONTACT, FRAGILEFLOOR=2/3, SIGNWEIGHT, CAPSPEND, CHARTERCOURT,
  plus carried VETASK/TRADEGIVEUP/VETPAIR/etc.) — any such line named
  as a wiring surprise. Default-on changes since r362: CAPVOICETRUTH
  flip (27c48ef87), stranger-line gate (2fade7be1). Carried: crisis
  'that raid' thread labels, crisis-voice openers, settled-favor resume
  rejection, ACCEPTVOICE, RAISEVOICE, BONDVOICE2, CAPVOICE, DOORBEAT/
  DOORFINAL, SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE,
  INITSTAMP, subject-dismissal stitches (r362 ×1), Columbus origin
  verbatim (r362 ×2), table line verbatim (r362 ×2 in one seed),
  NV double/triple gesture (r362 0), question-then-slammed closers
  (r362 0), teach re-ask loops (r362 0), "Good talk…" closer family
  (r362 ×1), role menu in a sitting (r362 none).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6%, r353 16.3%, r358 12.2%, r362 12.2% —
  bar unchanged; F5 thin/fat shape descriptive); favorless <20%
  (r362 1.5%); sitting closes 0 CUT (r362 0/16); WARN-HEED 0
  engaged-unnamed (r362 0); COUNTER labels 0 comma-clause / 0
  em-dash (r362 clean, 222 lines); BOWCRAFT total reported (r362 27);
  WINPLAN planSeeds>0 + departures>0, beats ≤ departures (r362 21 /
  100 / 97) PLUS descriptive watch seeds-with-plans ≥7/8 (r362 8/8)
  and seeds-with-departures reported (r362 8/8, no quiet village);
  TRIO GAP reported (r362: 0 trios — 27th straight run; this band
  would be 28th); VILLAGE alive d40 ≥6/8 plus near-collapse read:
  report min aliveAt40 and villages genuinely standing at d40
  alongside the field, never the field alone (r362: min 8, 8/8 both);
  CODEX plants (r362 281); QUIET-VILLAGE watch (r362: none; standing
  75–199, one at the 199 pin); people check PASS/FAIL on full
  transcripts (all sittings read).

## Confounds since r362 base 064b16d34
src/js + scripts/policies: CAPVOICETRUTH default-ON flip (27c48ef87),
stranger-line gate (2fade7be1), opt-in SEEKCONTACT / FRAGILEFLOOR /
SIGNWEIGHT / CAPSPEND / CHARTERCOURT levers (driver sets none),
build.js version. All adjudicated fix-effect, not regression, unless a
binding bar fails. No game change planned unless a transcript shows a
senseless blank fixable in-leg; document otherwise. No balance tuning
(combat-play gate). Fixture note (proof-of-effect): competent-verbatim
driver policy is the encounter-average player for this leg; no staged
combat fixture.
