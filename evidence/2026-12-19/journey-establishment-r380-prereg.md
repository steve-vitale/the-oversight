# Journey leg ESTABLISHMENT — r380 pre-registration (2026-12-19, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r376 precedent verbatim). Run id `playtest-20261219T0447Z-establishment-r380`
(scheduled Fri 2026-12-18 22:45 CST). Rotation read **1** → write 2 at
closeout. Base master `66b77a526`. Pre-flight: no Lane A lock before
(created 04:47Z), disk 50%, main-tree status empty (completed run),
pull already up to date, reap SKIP (registry lock held by sibling
reaper, consecutive skips 1 — no cleanup, not forced). Registration:
first attempt timed out at 300s mid-checkout (partial tree removed, no
registry entry, branch deleted); second attempt queued behind two
sibling checkouts (sim-cabinet-b, sim-bundle-a) holding the registry
lock, completed ~05:07Z. Heartbeat loop running. Canon read:
docs/CANON.md manifest; precedent r376 prereg + run note. No canon doc
covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred. Ordinary
convergence is judged on the endgame/scale legs, not here.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **283101–283108**. `git grep -w -E '28310[1-8]'` over
evidence/**/*.md + scripts/*.js — no hits (281101 claimed by
sim-fullprice-a, 282101 by sim-thirdfire-b — both checked and
rejected; positive control 277101 found in r376 prereg + run note).
Hidden-files *.md grep for the band was started and killed after
~97s under sibling load with no hits printed — recorded as
incomplete, not as clean. Pilot 283101–283103 first; panel
283101–283108.

## Driver / analyzer
Driver + analyzer: r376 clones verbatim except run/output names,
date, and default seed 283101 (diff-verified pure after
name/date/seed normalization; node --check clean). NO policy change
(competent verbatim + frozen cancel-press rule); driver sets no
opt-in env levers, and opt-in env vars are explicitly unset for panel
commands. Fixture note (proof-of-effect): competent-verbatim driver
policy is the encounter-average player for this leg; no staged
combat fixture.

## Questions (bars carried from r376, updated with r376 results)
- Q1 STRANDED-CLOSE, TWENTY-SEVENTH BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. TRUNCATED reporting as
  r376. r376: 0 stranded — NO-OPPORTUNITY.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r376: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept, with
  in-window (≤d40) vs tail arrival distinguished. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0,0,1,0,0 (r376: 0 — expectation failed 4
  of the last 5 bands). **Supply-side look owed this run:** if
  arrivals are 0 again, read the arrival-spawn code path and report
  what gates supply in-window (code read + counts), instead of
  another band of watching. No src change unless a proven defect
  with a red→green proof.
- Q4 GUARDRAILS (binding instrument): vs the **96-seed pooled
  baseline** rolled at r376 (deaths 51.7 / popAlive 9.5 / pantryKcal
  39,348 / starvation 0): deaths ±30% [36.2, 67.2], popAlive ±30%
  [6.7, 12.4], pantry MEAN ±50% [19,674, 59,022], median second
  number, starvation 0. Roll/pool only if all four within band.
  Hot-seed share (top-2 seeds' share of panel deaths) reported.
  Any starvation death with pantry >10,000 kcal at death is a
  named finding. r376: deaths 54.1 ✓, popAlive 10.0 ✓, pantry mean
  44,991 ✓, starvation 0 ✓ — baseline rolled 88→96.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r376: cumulative 109, 8/8 >0, FASTER-ID 7/8, end-holding 73
  (8/8), LADDER 6/8 — GO, ladder at the bar (knowledge
  concentrating: 277108 cumulative 2).
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2,
  r372 3, r376 4 (3/4 haven-edge — the recurring shape).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r376: 85 tried, 81
  advanced, drift +9 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r376: 0 exiles, 0 fled
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0,
  2, 0, 0).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  warm/smiling closer on owed grief** (counted on sense, quoted in
  full), **0 fabricated settled claim** across all sittings read in
  full. r376: 0 / 0 / 0 — PASS 3 of 3. Finished-farewell count
  beyond the binding double-goodbye reported descriptively (r376:
  +3, down from +5). **Meta resume quotes** named watch (r353 ×5/16,
  r358 ×5/16, r362 ×8/16, r367 ×10/16, r372 ×5/16, r376 ×8/16 —
  the r372 drop did not hold; surface unmoved until a fix lands).
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r376
  base 460bfd4d0, default-on: **capflip** (0d9d535ae:
  CAPSPEND+CAPRESERVE+CAPDAMP flipped to shipped default ON — first
  establishment band under capflip defaults; r377 deepening / r378
  scale already ran under them) and **crisis stale-resume fix**
  (b5da5ee8a: fresh raid stamp outranks stale resume thread).
  Opt-in only, driver sets none, env explicitly unset: SHAPECOMMIT,
  MEDDEPART/MEDSUPPLY, RESTRAINTRELEASE, ASKATWARM/LEADRESTRAINT,
  plus carried ASKSWEEP/ASKGATE, OPINIONWARM, HEALHANDS/
  FRAGILEFLOOR, LAUNCHCENSUS, COURTWARM, CHARTERCOURT, TRADEGIVEUP,
  VETPAIR etc. — any such line named as a wiring surprise. Carried:
  seekflip defaults ON; blind-ask/ack-pool; trustAtStudy regard
  voice; naming-voter ghost filter (any gone proposer backing a
  namebeast/lately-naming line is a named finding); NV speak_back
  correction; table-opener-owns-reply; settled-favor resume
  rejection; ACCEPTVOICE, RAISEVOICE, BONDVOICE2, CAPVOICE,
  DOORBEAT/DOORFINAL, SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE,
  TRUSTVOICE, INITSTAMP; subject-dismissal stitches (r376 ×2);
  Columbus origin verbatim (r376 ×2 sittings); table line verbatim
  (r376 ×1); NV double/triple gesture (r376 0); question-then-closer
  unanswered (r376 ×1); teach re-ask loops (r376 0); "Good talk…"
  closer family (r376 ×3); self-name template (r376 ×0); role menu
  in a sitting (r376 ×0); gossip template (r376 ×3 lines / 3
  sittings); unsaid warn_you repeats by one villager (r376:
  Victor ×4, Dmitri ×4, Nora ×3, Yuki ×3 — panel-wide habit).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r376
  11.6%, F5 thin 4.0% / fat 16.0% descriptive); favorless <20%
  (r376 0.0%); sitting closes 0 CUT (r376 0/16); WARN-HEED 0
  engaged-unnamed (r376 GO); COUNTER labels 0 comma-clause /
  0 em-dash (r376 clean, 210 lines); BOWCRAFT total reported
  (r376 24, one village equips none); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r376 24 / 103 / 102) PLUS
  seeds-with-plans watch ≥7/8 (r376 8/8), seeds-with-departures
  (r376 7/8), departures-per-seed distribution (r376:
  0,9,9,12,13,14,14,32); TRIO GAP reported (r376: 0 trios — 30th
  straight run; this band would be 31st); VILLAGE alive d40 ≥6/8
  plus min aliveAt40 and villages genuinely standing at d40
  (r376: min 8, 8/8 both); CODEX plants (r376 290);
  QUIET-VILLAGE watch (r376: triggered narrower — 277103 plan
  seeded, zero departures/fights, leanest pantry; standing 0–199,
  two at the 199 pin, 277108 standing 0 despite 12 departures /
  56 fights, three villages wave 3); people check PASS/FAIL on
  full transcripts (all sittings read).

## Confounds since r376 base 460bfd4d0
src/js + scripts/policies, default-on: capflip (0d9d535ae); crisis
stale-resume fix (b5da5ee8a). Opt-in only (driver sets none, env
explicitly unset): SHAPECOMMIT, MEDDEPART/MEDSUPPLY,
RESTRAINTRELEASE, ASKATWARM/LEADRESTRAINT. All adjudicated
fix-effect, not regression, unless a binding bar fails. No game
change planned unless a transcript shows a senseless blank fixable
in-leg, or the Q3 supply-side look proves a defect; document
otherwise. No balance tuning (combat-play gate).
