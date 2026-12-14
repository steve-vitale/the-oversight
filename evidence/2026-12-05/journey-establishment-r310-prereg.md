# Journey leg ESTABLISHMENT — r310 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r306 precedent verbatim). Run id `playtest-a-20261205T0645Z`
(scheduled Sat 2026-12-05 00:45 CST). Rotation read **1** → write 1→2
at closeout. Base master `95c7da498` (batch-ship version bump over
r309 tip `079c728a9`). No lock existed at coordinator check or at
worker start; lock created 2026-12-05T07:09:42Z. Main tree: git
status timed out under load (inconclusive, not called clean/dirty);
the 5 ship-bump files (docs/ONTOLOGY.md, index.html, src/js/build.js,
sw.js, version.json) hash-verified worktree == index == HEAD
(byte-identical). Disk 48%. Pull: already up to date. Reap: SKIP,
registry lock held by another reaper run. Heartbeat loop setsid,
600s ticks, after registration.

## Seed-band freshness (local_seed_band_freshness)
Coordinator candidate **109701–109708 REJECTED — already used**:
r293 deepening panel (evidence/2026-11-28/journey-deepening-r293.md),
also listed in sim-cousinevade2-b prereg and r302 note. Chosen band
**109751–109758**. Searched repo `evidence/*/*.md` (git grep, incl.
all `*prereg*.md` and `journey-*.md`) for `10975[1-8]`: zero hits
(10976x/10977x/10971x–10974x also zero). Searched hidden_files
evidence preregs + journey notes for `10975[1-8]`: zero hits
(grep exit 1). Pilot 109751 first; panel 109751–109758.

## Driver / analyzer
Clone of r306 driver+analyzer verbatim except run number in output
filenames/run field, EVID date 2026-12-05, and default seed 109751
(diff-verified, recorded in run note). NO policy change (competent
verbatim + frozen cancel-press rule). Analyzer comparison strings
keep their older labels; r310 judged against the bars below, with
r306 results added in the run note. Analyzer GUARDRAILS line still
prints the pre-r302 pooled band; Q4 is judged in the note against
the rolled 40-seed baseline (below).

## Questions (bars carried from r306 verbatim, updated with r306 results)
- Q1 STRANDED-CLOSE, TWELFTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close);
  NO-OPPORTUNITY if 0. r306: 0 stranded, 0 dawns (eleventh band).
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r306: 0 evictions, 0 moot-closes.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. r306: 0 arrivals panel-wide
  (r302: 2, both narrated) — arrivals supply watch: any arrivals at
  all this band, and are they narrated?
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r302-rolled 40-seed pooled baseline (47.7 / 9.2 /
  0 → deaths [33.4, 62.0], popAlive [6.4, 12.0], starvation 0),
  pantry MEAN ±50% of 34,139 [17,070, 51,209], median second number.
  r306 MISSED marginally on both deaths (+30.8%) and pantry (+51.8%),
  baseline NOT rolled, band did not pool. Per r306 metric review §1:
  if THIS band also misses high on both, verdict = regime moved,
  propose a deliberate baseline re-seed (do NOT pool silently).
  Roll baseline (pool this band) only if all four within band.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8. Judged jointly (cumulative + end-holding + ladder)
  per r302 metric review §2. r306: cumulative 115, 8/8, end-holding
  102, LADDER 8/8, FASTER-ID 8/8 — recovered.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report last-dawn shape for every scholar death.
  r306: 1 (Marta d40, last dawn (4,4) atHaven, insideHaven=false).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r306: 66/66 advanced,
  drift +13 all attributed.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r306: **13 —
  INVESTIGATE, trend confirmed, batch mechanism** (five moots
  exiling 3+3+2+2+3; counts 11, 8, 3, 6, 10, 13 across r285–r306).
  Does batching recur, and at what rate?
- Q9 NEW-CODE WATCHES (report-only): r308 one-goodbye arbitration
  (double-goodbye rate in transcripts should fall from r307's
  73/113; r308 raise talks were 12/12 pre-fix); r309 stage-0
  want-reply paging (want replies page before case actions);
  COUNTER_ANSWER default ON (41a728df1); defervoice default ON
  speaker rotation (18bfbdc8a); courtbuttons shape-branched buttons
  (a054c0a6e); vetvoice default ON. Levers OFF and driver does not
  set them: pairpool/holderlaunch/standing199, COURT_ANSWER,
  CHAMPRESTRAINT — any such line named.
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r306
  17.3%); favorless <20% (r306 7.1%); sitting closes 0 CUT (r306
  0/16); WARN-HEED 0 engaged-unnamed (r306: **1 — first occurrence,
  Chantal d26 seed 109655**; recurrence = finding confirmed);
  COUNTER labels 0 comma-clause / 0 em-dash (r306 clean, 224 lines);
  BOWCRAFT total reported (r306 23); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r306 30 / 106 / 102); TRIO GAP
  reported (r306: 0 trios — 15th straight run; this band would be
  16th on this leg's count); VILLAGE alive d40 ≥6/8 (r306 8/8);
  CODEX plants (r306 300); QUIET-VILLAGE watch (standing 0 +
  activity named; r306 cleared, standing 75–199 all seeds); people
  check PASS/FAIL on full transcripts (≥3 read in full), including
  double-goodbye count.

## Confounds since r306 base 5c6b8fd9d
src/js +590/−16, 9 files: standing.js +219 (counterflip
COUNTER_ANSWER default ON, courtmail COURT_ANSWER env-gated OFF,
vetvoice, defervoice voices), villager-agency.js +114, win-plan.js
+69, app.js +68 (courtbuttons + r309 paging UI), companion-score.js
+48 (holderlaunch env-gated OFF), villager-brain.js +38,
conversation.js +34 (r308 one-goodbye, r309 stage-0 want paging),
game.js +14, build.js stamp. All adjudicated fix-effect, not
regression, unless a binding bar fails. No game change planned this
run unless a transcript shows a senseless blank fixable in-leg;
document otherwise. No balance tuning (combat-play gate).
