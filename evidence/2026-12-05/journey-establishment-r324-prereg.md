# Journey leg ESTABLISHMENT — r324 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r320 precedent verbatim). Run id `journey-establishment-20261205T2014Z-r324`
(scheduled Sat 2026-12-05 13:45 CST). Rotation read **1** → write 1→2
at closeout. Base master `137e1fe28` (sim-broadcastgrant-b evidence).
Pre-flight: no lock existed; lock created 2026-12-05T20:14:34Z; main
tree clean (completed status, empty); disk 47%; pull already up to
date; reap exit 0 (9/16 active, 8 dirty-tree LOUD lines are siblings',
never auto-removed). Worktree `journey-establishment` registered exit 0
(~11 min checkout under load); heartbeat at registration. Canon read:
docs/CANON.md manifest; no canon doc covers the panel instruments.

## Seed-band freshness (local_seed_band_freshness)
Candidate **110451–110458 REJECTED — already used** (r321 deepening).
Chosen band **110551–110558**: `git grep -l '110551'` and `'110651'`
over evidence/**/*.md + scripts/*.js — 110551 zero hits; hidden_files
top-level *.md grep `11055[1-8]` zero hits. Pilot 110551 first;
panel 110551–110558.

## Driver / analyzer
Driver + analyzer: r320 clones verbatim except run/output names +
default seed 110551 (diff 4 lines each, verified; node --check clean).
NO policy change (competent verbatim + frozen cancel-press rule).
Per-seed JSON/convo to hidden_files/evidence/2026-12-05 (EVID default).

## Questions (bars carried from r320, updated with r320 results +
## r320 metric-review proposals adopted)
- Q1 STRANDED-CLOSE, FIFTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. Report dawns-to-first-sitting-with-
  partner alongside dawns-to-close. r320: 0 stranded, NO-OPPORTUNITY;
  favor-cancel analyzer fix still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r320: 0 evictions.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — r320 was the fourth straight zero
  band (r306, r310, r315, r320; SUPPLY FINDING named for build arm).
  A fifth zero deepens the finding; ≥1 shows recovery.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r320-rolled 48-seed pooled baseline (49.8 / 9.3 /
  0 → deaths [34.9, 64.7], popAlive [6.5, 12.1], starvation 0),
  pantry MEAN ±50% of 36,345 [18,173, 54,518], median second number.
  r320: all four within, baseline rolled 40→48 seeds. Roll/pool only
  if all four within band. Any starvation death with pantry >10,000
  kcal at death is a named finding.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r320: cumulative 131, 8/8, FASTER-ID 8/8, end-holding 78 (8/8),
  LADDER 6/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report last-dawn shape + haven-edge share
  (atHaven && !insideHaven). r320: 5 INVESTIGATE, haven-edge 3/5.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r320: 83 tried, 77
  advanced, 6 attributed; drift +8 attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r320: **3 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3).
- Q9 PEOPLE BARS (adopted r320 metric-review §5, binding): **0
  unambiguous double-goodbye** and **0 smiling closer on owed grief**
  across all sittings read in full. r320: 1 and 2 — would have failed.
  Plus **0 fabricated settled-confession** (r320 Giuseppe shape:
  resumed secret thread claimed settled when nothing was confided;
  unfixed at base — a recurrence is a named finding, not a surprise).
- Q10 NEW-CODE WATCHES (report-only): broadcast/arena grant recipient
  voice widened (broadcastgrant-b, default ON — grant lines truthful,
  no mute-recipient mismatch); CORPSEGEAR default ON (corpseflip-b —
  corpse-gear takes voiced); NV beast topics gesture-narrate (r323);
  same-town origin parrot fix (r322); NV double/triple gesture
  goodbyes (r320: 0); FLEESTAY default OFF (narrowflip reverted —
  driver sets nothing, any FLEESTAY/STAYVOICE/SITVERB/courtvoice line
  named); day-count double-answer stitch (r320: 0, first clean band);
  question-then-slammed-shut closers (r320: ×4); Columbus origin
  template sameness (r320: ×2 villagers word-for-word).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r320
  12.8%); favorless <20% (r320 1.4%); sitting closes 0 CUT (r320
  0/16); WARN-HEED 0 engaged-unnamed (r320 0); COUNTER labels 0
  comma-clause / 0 em-dash (r320 clean, 226 lines); BOWCRAFT total
  reported (r320 19); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r320 25 / 133 / 131); TRIO GAP reported (r320: 0 trios
  — 18th straight run; this band would be 19th); VILLAGE alive d40
  ≥6/8 (r320 8/8); CODEX plants (r320 340); QUIET-VILLAGE watch
  (r320 cleared, standing 45–185); people check PASS/FAIL on full
  transcripts (all sittings read).

## Confounds since r320 base fbff8bcfa
src/js +208/−22, 4 files (14c04230b..137e1fe28): fieldFights.js
+115 (CORPSEGEAR default ON, FLEESTAY/STAYVOICE voice), villager-
build.js +57 (broadcast/arena grant voice, same-town parrot),
game.js +31 (capfirst/retend2/doortie env-gated OFF), conversation.js
+27 (NV beast gesture narration r323). Env-gated OFF levers (CAPFIRST,
RETEND2, DOORTIE, FLEESTAY) are not set by the driver. All adjudicated
fix-effect, not regression, unless a binding bar fails. No game change
planned unless a transcript shows a senseless blank fixable in-leg;
document otherwise. No balance tuning (combat-play gate). Fixture note
(proof-of-effect): competent-verbatim driver policy is the
encounter-average player for this leg; no staged combat fixture.
