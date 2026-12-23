# Journey landing r375 — prereg (Lane A, leg 0)

Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28, death-aware +10d tail max). Base master `ef3e75a38`
(batch ship). Worktree `journey-landing` (branch
journey-landing, verified pwd). Run r375 assigned by
coordinator; r374 scale is latest journey run in git log.

Canon read: docs/CANON.md, docs/CONVERSATIONS.md (head),
docs/MEASUREMENT.md §§9–12, 14–15, r371 prereg + run note
(last landing, seeds 265101–265110), r371 driver +
analyzers. No canon doc covers exile/departure voicing
specifically; CANON.md standing rule "No silent actions.
Every action narrates honestly, including failures" is
the governing canon. No new canon invented. Convergence
honesty: shaped vs organic kept separate; this landing
band claims no convergence (Steve Dec 8/9 verdict stands
until organic numbers move). Ordinary unshaped villages
only.

What changed since r371 touching landing surfaces:
- Social r373 fix landed (blind-ask + ack-pool).
- askgate/capdamp opt-in, unset = off; seekflip defaults
  already in r371. All lever flags UNSET (shipped
  defaults).

## Seed band
**276101–276110**, fresh, frozen before pilot.
Re-verified by worker: `git grep -l -w -E
'27610[0-9]|276110'` over tracked evidence/**/*.md,
scripts/*.js, docs/*.md: no matches (exit 1); positive
control 265101 found (r371 prereg/note). No 27610x in
lever-claims.

## Why this run / what r371 left open (seeds 265101–265110)
- Q1 NOT GO on zero-DMG refused 2 + Q5. Alive 10/10,
  System d8–9 10/10, deaths 8, nobody starved, resolved
  scholar deaths 1 ≤ 2 PASS, M-PR1 0, M-PR2 0 scoped,
  R66 NOT-HUNGRY.
- Q2 commit-offer r371 denominator PASS 0.0% (0/7).
- Q3 confessions supply 2/124, menu/outcome bars PASS.
- Q4 NV literal bars PASS 0/5, speak_back leak 0,
  interpreter 2/2 present.
- Q5 double-goodbye FAIL 3/13 + buried 3/13, ninth
  band. Finished-farewell Steve-call; measure only, do
  NOT fix.
- Q6: **silent departures 2** (Hazel + Omar 265110,
  d9 ambush-of-Thabo accused, case "resolved", pop
  12 d12 → 10 d14, no death/transcript mention; Hazel
  still a naming voter d14); grief mourned 4/8; away
  remedy 0/4; case picks 0/7; over-claim 55/124;
  telemetry quiet, baseline not rolled. People FAIL.
  Sharpest blank: the silent departures. Coordinator
  code read: resolveCase('exile') in src/js/betrayal.js
  DOES say "<name> is exiled..." before
  removeVillager(vid,'exiled'); freeloadVote and
  splinter/fled paths also say lines. r371 driver had
  NO exile/departure scan and census had no removal
  log — "silent" may be instrument blindness, a
  non-exile removal path, or a say() that never reached
  the stream. r371 metric review proposed the
  roster-accounting check adopted below.

## Diagnostic replay (instrument validation, NOT panel evidence)
Before the panel, after prereg+instruments commit:
replay seed 265110 with the new driver into a separate
diag OUTDIR to determine exactly how/when Hazel+Omar
left and whether a naming line hit the narration
stream. If a truly silent removal path exists, fix it
narrowly in src (voice at the proven-silent path or
choke point WITHOUT double-voicing paths that already
say a line; [needs-eyes]; proof test red→green; check
naming-voter ghost). If voice existed and the
instrument was blind: NO src change, document proof.
Diagnostic result is instrument validation only — it
does not count toward panel bars.

## Questions (frozen before corpus; bars NOT loosened)
Carried from r371 verbatim (Q2 r371 denominator), plus
new binding Q6-roster bars (r371 metric-review
proposal, adopted before corpus):
1. Q1 GO re-check on a fresh band: alive, System contact
   ≤d10, contests fire/close, M-PR1 terminated-open 0,
   M-PR2 nulls 0, stay-green watches incl. **resolved
   scholar deaths ≤2 PANEL-TOTAL binding** (per-seed max
   descriptive only).
2. Q2 COMMIT-OFFER **r371 denominator ≤15% binding**
   (r348 revised minus favor end=moot). Report r348
   revised + endMootExcluded + statedNever alongside.
3. Q3 CONFESSIONS: **menu-derailed 0, outcome-derailed 0
   binding if supply >0**; supply 0 = NO-OPPORTUNITY.
4. Q4 NV bars: **fluent staged-beat English 0, English
   party menu in commNone 0, English betrayal menu in
   commNone/nonverbal 0**; interpreter descriptive watch;
   speak_back fluent-English quotes descriptive (r368).
5. Q5 CLOSERS: **unambiguous double-goodbye 0**,
   **smiling/warm closer on live/owed grief 0**,
   **winddown-commit buried answers 0**.
6. Q6 carried watches, descriptive: ambush-line
   insertion, closing over-claim, away-guard remedy
   exercised, grief mourning scenes/deaths + census
   grief-line repetition, party invite supply/accepts,
   stale "Day one", fabricated settled claims, R66
   hungry, hunt practice, grant/prize voice.
   **Q6-roster BINDING (new): (a) unexplained roster
   departures = 0** (initial roster minus final roster
   fully explained by the removal log — every departed
   id has a logged removeVillager call); **(b) silent
   departures = 0** (every non-death removal — how not
   in killed/ambushed — has a narration-stream line
   naming the departed on the removal day).

Interesting finding = any binding bar flips vs r371,
confession supply >0, silent/unexplained departure
recurs, zero-DMG recurs, or a new senseless-dialogue
family.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the
  ledger (open entry + participant death joined). Bar 0.
- M-PR2: contest-death autopsies, context LEDGER, non-null
  contestOutcome, scoped participant deaths OR ended
  contests. Bar 0 nulls.
- Stay-green watches (carried): System contact <= d10; 0
  starvation deaths; villages alive at d28 unless killed
  by contest/monster; resolved scholar deaths <= 2
  PANEL-TOTAL; mantle latency <= 2; 0 pocket fights;
  zero-DMG refused-turns 0; commit-offer residual ≤15%
  R371 denominator; HEED-V 0; plenty-voice present;
  confession menu-derail 0; confession outcome-derail 0;
  unambiguous double-goodbye 0; NV fluent staged-beat
  speech 0; NV English party menu 0; NV English
  betrayal-case menu 0; smiling closer on live grief 0;
  betrayal-case seizure 0; winddown-commit buried
  answers 0; **unexplained roster departures 0; silent
  departures 0** (new, Q6-roster).

## Seeds / policies
- Pilot: seeds 276101–276103 (3 seeds), DAYS=28, competent
  verbatim, ordinary unshaped villages. Full panel
  (276104–276110; panel 276101–276110) only if pilot plays
  (exit 0, System contact, villages alive, FATAL 0).
  FAVOR_ACCEPT default ON, WALK_ACCEPT off, SECRET_PROBE
  default ON. All lever flags UNSET (shipped defaults).
  No env levers beyond DAYS/SEEDS/OUTDIR. env -i style
  discipline as r371. Seeds run sequentially.
- No src/js change planned except the contingent narrow
  silent-departure fix above (mechanism located by the
  diagnostic first, proof test `scripts/test-*.js`
  red→green, [needs-eyes] — dialogue/feel). Win
  prices/deed gates untouched. Finished-farewell,
  confession supply, interpreter presence-bridging are
  Steve-calls.

## People check
Read full transcripts for at least two seeds in full
(sense-testing law), plus all confession / NV / closer /
grief / away / party / roster-departure sittings: NPC
wants something, options engage or deflect it, endings
resolve/plant/owe. No fabricated shared history, no
filler loops, no static menus. Best/worst scene cited.
Census in plain words.

## Verdicts
Reachable / fun / winnable for landing, plain words. No
convergence claim from this leg.

## Metric review (filled after the run)
- Full verdicts: evidence/2026-12-18/journey-landing-r375.md.
- M-PR1 0, M-PR2 0 scoped.
- Diagnostic: Hazel/Omar exiled d12, BOTH voiced in
  stream — r371 silent = instrument blindness, no
  voicing fix. Naming-voter ghost fixed [needs-eyes].
- Q1 NOT GO on starvation watch (1, Hassan full-pantry)
  + Q5. Scholar deaths 2 ≤ 2 PASS; zero-DMG refused 0
  PASS (flip vs r371).
- Q2 binding 0.0% (0/8) PASS.
- Q3 supply 3/128, menu/outcome bars PASS tested.
- Q4 literal bars PASS 0/9, speak_back leak 0;
  interpreter 2/2 present, 1 narrator full-sentence.
- Q5 double-goodbye 6/20 + buried 6/20 FAIL, tenth
  band; smiling-on-grief 0 clear.
- Q6-roster (a) unexplained 0 PASS, (b) silent 0 PASS
  (no non-death departure on panel; diagnostic carries
  voiced-exile proof). People FAIL. Telemetry quiet,
  baseline not rolled.

## Tooling
Driver: scripts/journey-landing-r375-20261218.js (r371
verbatim except header, default seeds 276101–276110,
OUTDIR landing-r375-after, and the departure instrument
delta: removeVillager wrap logging {day,vid,name,how}
into census rosterAccounting + narration departure-line
scan with day attribution; pure logging, no RNG/state
change; diff-verified). Analyzer:
scripts/analyze-landing-r375-roster.js + proof
scripts/test-landing-r375-roster.js (broken controls:
synthetic unexplained departure must flag, synthetic
silent removal must flag, voiced removal must pass).
Analyzers: evidence/2026-12-18/
journey-landing-r375-analyzers.sh (15 standing + roster
= 16). Corpus: hidden_files/evidence/2026-12-18/
landing-r375-after/. Telemetry: `node
scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/
hidden_files/telemetry-baselines/landing-split.json
--current '<per-seed glob>' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (investigate any LOUD before rolling; do
not roll if LOUD unexplained; precedent: not rolled when
quiet). Gate: if src/js changed, relevant suites + proof;
if no src change, proof/instrument tests with gate scope
named exactly. Jest: --cacheDirectory=/tmp/jest-cache-playtest,
never concurrent jest.
