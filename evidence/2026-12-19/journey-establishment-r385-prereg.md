# Journey leg ESTABLISHMENT — r385 pre-registration (2026-12-19, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r380 precedent verbatim). Run id `playtest-20261219T0854Z-establishment-r385`
(scheduled Sat 2026-12-19 02:45 CST). Base master `5e541b5e8`.
Worktree `journey-establishment` pre-registered by coordinator;
heartbeat maintained. Canon read: docs/CANON.md manifest; precedent
r380 prereg + run note read in full. No canon doc covers the panel
instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred. Ordinary
convergence is judged on the endgame/scale legs, not here.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **291101–291108**. `git grep -w -E '29110[1-8]'` over
evidence/**/*.md + scripts/*.js — no hits. Positive controls found:
283101 (r380 prereg), 277101 (r376 prereg), 290101 (r383 landing
prereg, claimed — rejected by inspection). Pilot 291101–291103
first; panel 291101–291108.

## Driver / analyzer
Driver + analyzer: r380 clones verbatim except run/output names and
default seed 291101 (diff-verified pure after name/seed
normalization; node --check clean). NO policy change (competent
verbatim + frozen cancel-press rule); driver sets no opt-in env
levers, and opt-in env vars are explicitly unset for panel commands
(FEASTTIMING, FEASTVERB, THIRDSUPPLY, MEDADMIN, CABINETPOOL,
SHAPECOMMIT, MEDDEPART, MEDSUPPLY, RESTRAINTRELEASE, ASKATWARM,
LEADRESTRAINT, and carried opt-ins). Fixture note (proof-of-effect):
competent-verbatim driver policy is the encounter-average player for
this leg; no staged combat fixture. The driver is NOT taught intake
verbs this run — that decision is owed above this band (r380 Q3).

## Confounds since r380 base 66b77a526 (verified from git log)
Default-on src/js: **secret-plain voiceLine fix** fc8123fc9 (r383:
betrayed opener no longer stacks suspicion on a confession answer);
**bundlesheet** dd85fb2ed (feast bundle sheet rendered in planner +
post-feast sheet line — display/voicing); **tribute-roster**
84c72b98a (tribute delivery pays living roster veterans only);
**succession mourning** 94507cc53 (relationship mourning variants
weighted 3x in opener pool — people-check surface). Opt-in only,
driver sets none, env explicitly unset: FEASTTIMING (402d553e5),
FEASTVERB (ceab37b48), THIRDSUPPLY (756369d6d), MEDADMIN
(969f702b4), CABINETPOOL (707d95428), SHAPECOMMIT delayed/delayed35
(da602b51e, f23911a08), plus carried opt-ins (MEDDEPART/MEDSUPPLY,
RESTRAINTRELEASE, ASKATWARM/LEADRESTRAINT, ASKSWEEP/ASKGATE,
OPINIONWARM, HEALHANDS/FRAGILEFLOOR, LAUNCHCENSUS, COURTWARM,
CHARTERCOURT, TRADEGIVEUP, VETPAIR etc.). Any opt-in line in output
is a named wiring surprise. All adjudicated fix-effect, not
regression, unless a binding bar fails. No game change planned
unless a transcript shows a senseless blank fixable in-leg with a
red→green proof; document otherwise. No balance tuning
(combat-play gate).

## Questions (bars carried from r380, updated with r380 results)
- Q1 STRANDED-CLOSE, TWENTY-EIGHTH BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. TRUNCATED reporting as
  r380. r380: 0 stranded — NO-OPPORTUNITY.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r380: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): **0 SILENT** under the union count.
  Per r380 metric-review proposal, the ≥1-arrival expectation is
  REPLACED (it measured the harness: acceptance is player-only
  invite + auto-recruit roster<8; r380 supply proven — 24 curious
  visitors, 0 invited, rosters 9–12) with a **curious-visitor
  supply count** (descriptive, panel-wide + per seed) plus the
  binding 0-silent bar. Arrivals still counted and reported;
  sequence …1,0,0,0 (r380: 0, third straight zero). Intake-verb
  decision owed above this band; driver unchanged.
- Q4 GUARDRAILS (binding instrument): vs the **104-seed pooled
  baseline** rolled at r380 (deaths 52.1 / popAlive 9.6 / pantryKcal
  39,973 / starvation 0): deaths ±30% [36.5, 67.7], popAlive ±30%
  [6.7, 12.4], pantry MEAN ±50% [19,987, 59,960], median second
  number, starvation 0. Roll/pool to 112 only if all four within
  band. Hot-seed share (top-2 seeds' share of panel deaths)
  reported. Any starvation death with pantry >10,000 kcal at death
  is a named finding. r380: deaths 56.9 ✓, popAlive 10.3 ✓, pantry
  mean 47,468 ✓, starvation 0 ✓ — baseline rolled 96→104.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r380: cumulative 121, 8/8 >0, FASTER-ID 8/8, end-holding 113
  (8/8), LADDER 8/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2,
  r372 3, r376 4, r380 1 (off-haven stranger; best band).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r380: 104 tried, 101
  advanced, drift +16 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r380: 2 exiles, 0 fled
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0,
  2, 0, 0, 2).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  warm/smiling closer on owed grief** (counted on sense, quoted in
  full), **0 fabricated settled claim** across all sittings read in
  full. r380: 0 / 0 / 0 — PASS 3 of 3. Finished-farewell count
  beyond the binding double-goodbye reported descriptively (r380:
  +2, down from +3). **Meta resume quotes** named watch (r353 ×5/16,
  r358 ×5/16, r362 ×8/16, r367 ×10/16, r372 ×5/16, r376 ×8/16,
  r380 ×5/16). **Question-then-closer unanswered** watch (r376 ×1,
  r380 ×3). Mourning-variant weighting (94507cc53) is a Q10 watch
  on grief sittings.
- Q10 NEW-CODE WATCHES (report-only): default-on surfaces above
  (secret-plain fc8123fc9, bundlesheet dd85fb2ed, tribute-roster
  84c72b98a, succession mourning 94507cc53) + carried: capflip
  defaults ON; seekflip defaults ON; crisis stale-resume fix;
  blind-ask/ack-pool; trustAtStudy regard voice; naming-voter ghost
  filter (any gone proposer backing a namebeast/lately-naming line
  is a named finding); NV speak_back correction; table-opener-owns-
  reply; settled-favor resume rejection; ACCEPTVOICE, RAISEVOICE,
  BONDVOICE2, CAPVOICE, DOORBEAT/DOORFINAL, SHOWENDVOICE,
  SUMMONSVOICE, CHARTERVOICE, TRUSTVOICE, INITSTAMP; subject-
  dismissal stitches (r380 ×4); Columbus origin verbatim (r380 ×1
  sitting); table line verbatim (r380 ×0); NV double/triple gesture
  (r380 0); teach re-ask loops (r380 0); "Good talk…" closer family
  (r380 ×5); self-name template (r380 ×0); role menu in a sitting
  (r380 ×1); gossip template (r380 ×2 lines + identical gossip
  served twice in one village); unsaid warn_you repeats by one
  villager (r380: Sigrun/Rafael/Raul ×3, Rosa/Autumn/Liam ×2).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r380
  11.2%, F5 thin 4.8% / fat 21.2% descriptive); favorless <20%
  (r380 1.5%); sitting closes 0 CUT (r380 0/16); WARN-HEED 0
  engaged-unnamed (r380 GO); COUNTER labels 0 comma-clause /
  0 em-dash (r380 clean, 230 lines); BOWCRAFT total reported
  (r380 25, every village equips ≥1); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r380 30 / 127 / 103) PLUS
  seeds-with-plans watch ≥7/8 (r380 8/8), seeds-with-departures
  (r380 8/8), departures-per-seed distribution (r380:
  7,8,11,11,15,22,26,27); TRIO GAP reported (r380: 0 trios — 31st
  straight run; this band would be 32nd); VILLAGE alive d40 ≥6/8
  plus min aliveAt40 and villages genuinely standing at d40
  (r380: min 9, 8/8 both); CODEX plants (r380 301);
  QUIET-VILLAGE watch (r380: cleared — min 7 departures; standing
  0–199, three at the 199 pin, 283106 standing 0 despite 11
  departures / 17 fights — standing-0 active village watch, second
  straight band); people check PASS/FAIL on full transcripts (all
  sittings read).
