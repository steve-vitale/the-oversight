# Journey leg ESTABLISHMENT — r376 pre-registration (2026-12-18, Lane A)

## Leg / run
Establishment, days 14–40 window, 42-day horizon, death-aware tail +10d
(r372 precedent verbatim). Run id `playtest-20261219T0045Z-establishment`
(scheduled Fri 2026-12-18 18:45 CST). Rotation read **1** → write 2 at
closeout. Base master `460bfd4d0`. Pre-flight: no lock before (created
00:43Z), disk 55%, main-tree status empty (completed run), pull already
up to date, reap timed out at 120s under sibling load (noted, not
forced). Registration: first attempt timed out mid-checkout (partial
tree removed, branch at master, no registry entry); second completed
after ~44 min — the checkout writes ~30GB of evidence under heavy
sibling load (load avg peaked ~26). Heartbeat loop running. Canon
read: docs/CANON.md manifest + repo AGENTS.md; precedent r372 prereg +
run note. No canon doc covers the panel instruments.

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred. Ordinary
convergence is judged on the endgame/scale legs, not here.

## Seed-band freshness (local_seed_band_freshness)
Chosen band **277101–277108**. `git grep -E '\b27710[1-8]\b'` over
evidence/**/*.md + scripts/*.js — each seed checked individually, all
free; hidden-files *.md grep for 277101 — no lines. (276101–276110 is
the r375 landing band, also in sibling screen use — not touched.)
Pilot 277101 first; panel 277101–277108.

## Driver / analyzer
Driver + analyzer: r372 clones verbatim except run/output names +
default seed 277101 (diff-verified identical after name/seed
normalization; node --check clean). NO policy change (competent
verbatim + frozen cancel-press rule); driver sets no opt-in env
levers, and opt-in env vars are explicitly unset for panel commands.
Fixture note (proof-of-effect): competent-verbatim driver policy is
the encounter-average player for this leg; no staged combat fixture.

## Questions (bars carried from r372, updated with r372 results)
- Q1 STRANDED-CLOSE, TWENTY-SIXTH BAND (binding): GO iff every
  stranded run closes within 2 dawns (honest end OR moot-close OR
  favor-cancel close); NO-OPPORTUNITY if 0. TRUNCATED reporting: a
  stranded run first seen within 2 dawns of horizon end is TRUNCATED,
  counted neither GO nor NO-GO. Bearer-death lag, dawns-to-first-
  sitting, and event-blocked dawn count reported alongside.
  r372: 0 stranded — NO-OPPORTUNITY.
- Q2 MOOT-CLOSE (binding when eviction fires): no reappearance after
  moot day. r372: NO-OPPORTUNITY (0 moot-closes, 0 reappeared).
- Q3 SILENT-ARRIVAL (binding): 0 SILENT under the union count.
  Arrivals-supply expectation **≥1 arrival panel-wide** kept, with
  in-window (≤d40) vs tail arrival distinguished. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0,0,1,0 (r372: 0 — expectation has failed
  3 of the last 4 bands; a supply-side look is owed, not another
  band of watching, but the bar is unchanged this band).
- Q4 GUARDRAILS (binding instrument): vs the **88-seed pooled
  baseline** (deaths 51.5 / popAlive 9.5 / pantryKcal 38,836 /
  starvation 0; NOT rolled at r367 deaths-fail nor r372 pantry-fail):
  deaths ±30% [36.0, 66.9], popAlive ±30% [6.6, 12.3], pantry MEAN
  ±50% [19,418, 58,254], median second number, starvation 0.
  Roll/pool only if all four within band. Hot-seed share (top-2
  seeds' share of panel deaths) reported alongside. Any starvation
  death with pantry >10,000 kcal at death is a named finding.
  r372: deaths 49.9 ✓ (hot-seed share 39.1%), popAlive 10.3 ✓,
  pantry mean 62,796 ✗ (+61.7%), starvation 0 ✓. Per r372 metric
  review §1: if this band also fails a guardrail on the same side
  (pantry high), the proposal to re-seed the baseline deliberately
  with the substrate change named is triggered for the coordinator —
  the bar itself does not move mid-run.
- Q5 SPOTTER: cumulative ≥20 AND every seed >0; LADDER ≥6/8;
  FASTER-ID ≥4/8; end-holding ≥6/8 seeds >0 watch; judged jointly.
  r372: cumulative 122, 8/8 >0, FASTER-ID 8/8, end-holding 85
  (7/8), LADDER 7/8 — GO.
- Q6 SCHOLAR DEATHS: ≤4 WATCH, ≥5 INVESTIGATE; unnamed-cause ≥3
  named finding. Report haven-edge share + cause split.
  Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8, r330 3,
  r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4, r367 2,
  r372 3.
- Q7 SLEEP-RETRY / DAY-DESYNC descriptive; ≥5 non-advances with an
  unattributed event becomes the question. r372: 100 tried, 96
  advanced, drift +9 all attributed — GO.
- Q8 EXILE RATE: ≥11 INVESTIGATE, ≤10 WATCH. r372: 0 exiles, 1 fled
  (counts 11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0,
  2, 0).
- Q9 PEOPLE BARS (binding): **0 unambiguous double-goodbye**, **0
  warm/smiling closer on owed grief** (counted on sense, quoted in
  full), **0 fabricated settled claim** across all sittings read in
  full. r372: 0 / 0 / 0 — PASS 3 of 3. Finished-farewell count
  beyond the binding double-goodbye reported descriptively (r372:
  +5, up from +2 — the surface to watch). **Meta resume quotes**
  named watch (r353 ×5/16, r358 ×5/16, r362 ×8/16, r367 ×10/16,
  r372 ×5/16 — first drop; does it hold?).
- Q10 NEW-CODE WATCHES (report-only): surfaces landed since r372 —
  blind-ask + ack-pool fix (904213d4d, default-on): dry ack-pool
  sittings in-window named; trustAtStudy capture + regard voice by
  stage/how (c51fd5be6, default-on): regard lines contradicting the
  villager's actual standing named; naming-voter ghost filter
  (e1e3dd015, default-on): any gone (dead/exiled/fled) proposer
  backing a namebeast or lately-naming line is a named finding.
  Opt-in levers the driver does not set (ASKSWEEP/ASKGATE,
  OPINIONWARM, HEALHANDS/FRAGILEFLOOR, LAUNCHCENSUS, CAPDAMP,
  COURTWARM, CAPRESERVE, CAPSPEND, CHARTERCOURT, plus carried
  TRADEGIVEUP/VETPAIR/etc.) — any such line named as a wiring
  surprise. Carried: seekflip defaults ON (seek/contact lines are
  expected shipped behavior, counted descriptively); NV speak_back
  correction (any fluent-English quoted correction from an
  unmediated NV villager named); table-opener-owns-reply; crisis
  'that raid' thread labels, crisis-voice openers, settled-favor
  resume rejection, ACCEPTVOICE, RAISEVOICE, BONDVOICE2, CAPVOICE,
  DOORBEAT/DOORFINAL, SHOWENDVOICE, SUMMONSVOICE, CHARTERVOICE,
  TRUSTVOICE, INITSTAMP, subject-dismissal stitches (r372 ×3),
  Columbus origin verbatim (r372 ×2 sittings), table line verbatim
  (r372 ×1), NV double/triple gesture (r372 0), question-then-closer
  unanswered (r372 ×1), teach re-ask loops (r372 0), "Good talk…"
  closer family (r372 ×3), self-name template (r372 ×1), role menu
  in a sitting (r372 ×2, no transfer), gossip template (r372 ×4
  lines / 2 sittings) + gossip contradiction (r372 ×1), unsaid
  warn_you repeats by one villager (r372: Emma ×6).
- Carried bars: Q1b WANT-RAISE ≥10% + no zero-raise seed (r340
  18.0%, r345 9.0%, r349 9.6%, r353 16.3%, r358 12.2%, r362 12.2%,
  r367 10.5%, r372 10.7% — bar unchanged; F5 thin/fat shape
  descriptive); favorless <20% (r372 3.2%); sitting closes 0 CUT
  (r372 0/16); WARN-HEED 0 engaged-unnamed (r372 GO, cleared);
  COUNTER labels 0 comma-clause / 0 em-dash (r372 clean, 203 lines);
  BOWCRAFT total reported (r372 22); WINPLAN planSeeds>0 +
  departures>0, beats ≤ departures (r372 17 / 63 / 63) PLUS
  descriptive watch seeds-with-plans ≥7/8 (r372 8/8) and
  seeds-with-departures reported (r372 6/8) PLUS **departures-per-
  seed distribution** (r372 metric-review §3, adopted descriptively:
  r372 was 0,0,3,4,6,10,19,21); TRIO GAP reported (r372: 0 trios —
  29th straight run; this band would be 30th); VILLAGE alive d40
  ≥6/8 plus near-collapse read: report min aliveAt40 and villages
  genuinely standing at d40 alongside the field, never the field
  alone (r372: min 9, 8/8 both); CODEX plants (r372 250);
  QUIET-VILLAGE watch (r372: triggered — 272106/272108 zero
  departures under seekflip defaults; standing 25–199, one at the
  199 pin, four villages still wave 3); people check PASS/FAIL on
  full transcripts (all sittings read).

## Confounds since r372 base 5fb9d2f24
src/js + scripts/policies, default-on: blind-ask + ack-pool fix
(904213d4d); trustAtStudy + regard voice (c51fd5be6); naming-voter
ghost filter (e1e3dd015); version bump. Opt-in only (driver sets
none, env explicitly unset): ASKSWEEP/ASKGATE, OPINIONWARM,
HEALHANDS/FRAGILEFLOOR, LAUNCHCENSUS, CAPDAMP family. All
adjudicated fix-effect, not regression, unless a binding bar fails.
No game change planned unless a transcript shows a senseless blank
fixable in-leg; document otherwise. No balance tuning (combat-play
gate).
