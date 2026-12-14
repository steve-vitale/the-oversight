# Journey leg ESTABLISHMENT — r330 pre-registration (2026-12-05, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r324 precedent verbatim). Run id `playtest-loop-20261205T2345Z`
(scheduled Sat 2026-12-05 17:45 CST). Rotation read **1** → write 1→2
at closeout. Base master `1d4cf55d9` (journey-landing r329). Pre-flight:
no playtest-loop.lock existed; lock created 2026-12-06T00:27:42Z; main
tree initially 116 status lines — verified pure safe-commit index
clobber (all 111 files byte-identical to HEAD, MM diffs cancel), index
repaired via ls-tree -r | update-index --add --index-info, completed
status empty; disk 47%; pull already up to date; reap exit 0 (9/16
active, sibling dirty-tree LOUD lines only). Worktree
`journey-establishment` registered exit 0 (~9 min checkout); heartbeat
loop running (first heartbeat skipped on registry lock, loop retries).
Canon read: docs/CANON.md manifest; no canon doc covers the panel
instruments.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **110851–110858**: `git grep -l '110851'` over
evidence/**/*.md + scripts/*.js — zero hits; hidden_files top-level
*.md grep `11085[1-8]` zero hits. Pilot 110851 first; panel
110851–110858.

## Driver / analyzer
Driver + analyzer: r324 clones verbatim except run/output names +
default seed 110851 (diff 4 lines each, verified; node --check clean).
NO policy change (competent verbatim + frozen cancel-press rule).
Per-seed JSON/convo to hidden_files/evidence/2026-12-05 (EVID default).

## Questions (bars carried from r324, updated with r324 results +
## r324 metric-review proposals adopted)
- Q1 STRANDED-CLOSE, SIXTEENTH BAND (binding): GO iff every stranded
  run closes within 2 dawns (honest end OR moot-close OR favor-cancel
  close); NO-OPPORTUNITY if 0. r324: 0 stranded, NO-OPPORTUNITY;
  favor-cancel analyzer fix still unexercised in the wild.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r324: 0 evictions.
- Q3 SILENT-ARRIVAL (binding): 0 SILENT. Arrivals-supply expectation
  **≥1 arrival panel-wide** kept — r324 recovered to 9 arrivals (5
  named, 4 descriptive, 0 silent) after four zero bands; this band
  reads whether recovery holds or was variance/confound.
- Q4 GUARDRAILS (binding instrument): deaths/popAlive/starvation
  means ±30% of the r324-rolled 56-seed pooled baseline (50.0 / 9.0 /
  0 → deaths [35.0, 65.0], popAlive [6.3, 11.7], starvation 0),
  pantry MEAN ±50% of 34,610 [17,305, 51,915], median second number.
  Roll/pool only if all four within band. Any starvation death with
  pantry >10,000 kcal at death is a named finding.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r324: cumulative 144, 8/8, FASTER-ID 8/8, end-holding 63 (8/8),
  LADDER 6/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share (atHaven && !insideHaven)
  as co-metric (r324 metric review §5). Counts: r302 7, r306 1,
  r310 4, r315 7, r320 5, r324 8 (haven-edge 8/8, worst band yet).
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r324: 85/85 advanced,
  drift +9 attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r324: **5 — WATCH**
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5).
- Q9 PEOPLE BARS (binding, r324 fixes now in tree — retest): **0
  unambiguous double-goodbye**, **0 smiling closer on owed grief**,
  **0 fabricated settled-confession** across all sittings read in
  full. r324: 1 / 1 (+1 borderline) / 0 — both breached shapes fixed
  in-leg (convo-mood griefLive resume marks; convo-wants pure-farewell
  suppression while windingDown; proof 6/6). This band is the wild
  retest; a recurrence of either exact shape is a named finding.
  Finished-farewell (r329 landing bar) reported descriptively —
  design-conflict Steve-call, not binding here.
- Q10 NEW-CODE WATCHES (report-only): PRIZEORDER default ON
  (prizeorder-b — announce-first + sender-grounded opener, truthful);
  STAYSEVERITY/STAYREPEAT default ON inside narrow-stay voice;
  LAUNCHREPEAT opt-in only (pooled NO-GO, default exact old — any
  launch-repeat line named); zombie-favor moot (r328 social — dead
  partner favor moots, no outing attempts to the dead); SITVERB /
  courtvoice / FLEESTAY lines named if present (r324: zero each);
  NV double/triple gesture (r324: 0); question-then-slammed-shut
  closers (r324: ×3); teach re-ask filler loops (r324: ×3);
  subject-dismissal stitches (r324: ×4).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r324
  18.3%); favorless <20% (r324 2.1%); sitting closes 0 CUT (r324
  0/14); WARN-HEED 0 engaged-unnamed (r324 0); COUNTER labels 0
  comma-clause / 0 em-dash (r324 clean, 206 lines); BOWCRAFT total
  reported (r324 28); WINPLAN planSeeds>0 + departures>0, beats ≤
  departures (r324 31 / 85 / 60); TRIO GAP reported (r324: 0 trios —
  19th straight run; this band would be 20th); VILLAGE alive d40
  ≥6/8 (r324 8/8) **plus adopted near-collapse read (r324 metric
  review §4): report min aliveAt40; ≥6/8 seeds with aliveAt40 ≥5**;
  CODEX plants (r324 282); QUIET-VILLAGE watch (r324 triggered:
  110551 standing 0); people check PASS/FAIL on full transcripts
  (all sittings read).

## Confounds since r324 base 137e1fe28
src/js +484/−51, 10 files (137e1fe28..1d4cf55d9, 60 commits): the r324
closer fixes themselves (convo-mood +69 incl. r322 grief gate,
convo-wants +27), fieldFights +197 (stayseverity/stayrepeat/
launchrepeat voice, launchrepeat default OFF after flip), win-plan
+145 (launch voice capture/repeat), contests +57 (prizeorder),
villager-build +12, betrayal +10 (zombie-favor moot), game +12,
alienPlayers +4, build stamp. Env-gated OFF levers not set by driver.
All adjudicated fix-effect, not regression, unless a binding bar
fails. No game change planned unless a transcript shows a senseless
blank fixable in-leg; document otherwise. No balance tuning
(combat-play gate). Fixture note (proof-of-effect): competent-verbatim
driver policy is the encounter-average player for this leg; no staged
combat fixture.
