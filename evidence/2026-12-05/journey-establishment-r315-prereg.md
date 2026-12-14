# Journey leg ESTABLISHMENT — r315 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r310 precedent verbatim). Run id `journey-establishment-20261205T1130Z-r315`
(scheduled Sat 2026-12-05 04:45 CST). Rotation read **1** → write 1→2
at closeout. Base master `d68b96af5` (sim-sitflip-a SITVERB default ON,
over journey-landing r314). Pre-flight: no lock existed; lock created
2026-12-05T11:29:15Z; main tree clean (git status empty, completed run);
disk 48%; pull already up to date; reap SKIP (registry lock held).
Worktree `journey-establishment` registered (register-exit 0, ~7 min
under load; VM up 5 min at check), heartbeat at registration + setsid
600s loop. Canon read: docs/CANON.md manifest; no canon doc covers the
panel instruments themselves.

## Seed-band freshness (local_seed_band_freshness)
Candidates **109851–109858 REJECTED — already used** (r303 deepening
panel; also r304 scale prereg) and **109951–109958 REJECTED — already
used** (r312 deepening). Chosen band **110051–110058**: `git grep -l
'11005[1-8]' -- 'evidence/**/*.md'` zero hits; hidden_files top-level
`*.md` grep zero hits; `scripts/*.js` grep zero hits. Pilot 110051
first; panel 110051–110058.

## Driver / analyzer
Clone of r310 driver+analyzer verbatim except run number in output
filenames/run field and default seed 110051 (diff: driver 4 lines,
analyzer 4 lines, verified). NO policy change (competent verbatim +
frozen cancel-press rule). Analyzer comparison strings keep their older
labels; r315 judged against the bars below, with r310 results in the run
note. Per-seed JSON/convo to hidden_files/evidence/2026-12-05 (EVID
default, unchanged).

## Questions (bars carried from r310, updated with r310 results +
## r310 metric-review proposals adopted)
- Q1 STRANDED-CLOSE, THIRTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close);
  NO-OPPORTUNITY if 0. r310: 0 stranded, 0 dawns (twelfth band).
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r310: 0 evictions, 0 moot-closes.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. PLUS r310 metric-review §4
  adopted: arrivals-supply expectation **≥1 arrival panel-wide** as a
  watch with teeth — 0 arrivals is a third straight zero band
  (r306 0, r310 0; r302 had 2, both narrated) and reads SUPPLY
  FINDING, not NO-OPPORTUNITY resting state.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r302-rolled 40-seed pooled baseline (47.7 / 9.2 /
  0 → deaths [33.4, 62.0], popAlive [6.4, 12.0], starvation 0),
  pantry MEAN ±50% of 34,139 [17,070, 51,209], median second number.
  r310: deaths 53.5 (+12.2%, inside), popAlive 10.1 ✓, pantry mean
  67,941 (**+99.0%**, second straight high miss after r306 +51.8%),
  starvation **1** (Ezra, scholar, at haven, pantry 33,299) —
  baseline NOT rolled, band did not pool. Bars unchanged this run
  (no silent re-seed); roll/pool only if all four within band. A
  third straight pantry high miss escalates the deliberate re-seed
  proposal to Steve with three-band evidence. Any starvation death
  with pantry >10,000 kcal at death is a named finding
  (starvation-amid-plenty, r310 blank #1).
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; judged jointly (cumulative + end-holding + ladder).
  PLUS r310 metric-review §2 adopted: end-holding ≥6/8 seeds >0 as a
  named watch. r310: cumulative 102, 8/8, FASTER-ID 8/8, LADDER 4/8,
  end-holding 56 (6/8 >0) — joint read weakening.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report last-dawn shape for every scholar death.
  r310: 4 — at the line (incl. 1 starvation).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r310: 77 tried, 76
  advanced, drift +8 all attributed.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r310: **2 — WATCH**
  (one two-person moot; counts 11, 8, 3, 6, 10, 13, 2). Does batching
  stay shrunk?
- Q9 NEW-CODE WATCHES (report-only): SITVERB default ON (d68b96af5,
  sitflip — establishment standing is far from the seat, any sit-verb
  line named); courtvoice default ON + engine verb whitelist
  (7d8091534); r313 closer arbitration (double-goodbye should stay
  ~0; r310 0/16); r311 talkReason variety (no identical re-ask);
  grief-closer gate (bcbdf6837, no smiling closer while grief live);
  r308 one-goodbye + r309 stage-0 want paging (carried); FLEESTAY /
  LEADSHIELD env-gated OFF and driver does not set them — any such
  line named.
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r310
  21.6%); favorless <20% (r310 0.8%); sitting closes 0 CUT (r310
  0/16); WARN-HEED 0 engaged-unnamed (r310 0; r306 had 1); COUNTER
  labels 0 comma-clause / 0 em-dash (r310 clean, 212 lines); BOWCRAFT
  total reported (r310 22); WINPLAN planSeeds>0 + departures>0, beats
  ≤ departures (r310 27 / 116 / 98); TRIO GAP reported (r310: 0
  trios — 16th straight run; this band would be 17th on this leg's
  count); VILLAGE alive d40 ≥6/8 (r310 8/8); CODEX plants (r310 318);
  QUIET-VILLAGE watch (standing 0 + activity named; r310 cleared,
  standing 25–199 all seeds); people check PASS/FAIL on full
  transcripts (≥3 read in full), including double-goodbye count and
  day-count double-answer stitch watch (r306 Abigail, r310 Angelo).

## Confounds since r310 base 95c7da498
src/js +445/−12, 6 files: fieldFights.js +201 (FLEESTAY + LEADSHIELD,
both env-gated OFF), hierarchy.js +135 (courtvoice default ON + verb
whitelist), game.js +55 (incl. SITVERB default ON), conversation.js
+31 (r313 closer arbitration, r311 talkReason variety), convo-mood.js
+30 (grief-closer gate), villager-agency.js +5. All adjudicated
fix-effect, not regression, unless a binding bar fails. No game change
planned this run unless a transcript shows a senseless blank fixable
in-leg; document otherwise. No balance tuning (combat-play gate).
Fixture note (proof-of-effect): competent-verbatim driver policy is the
encounter-average player for this leg; no staged combat fixture.
