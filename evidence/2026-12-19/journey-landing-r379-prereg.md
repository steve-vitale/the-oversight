# Journey landing r379 — prereg (Lane A, leg 0)

Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon
d28, death-aware +10d tail max). Base master `f3b9cfbda`.
Worktree `journey-landing` (branch journey-landing,
verified clean at claim). Run r379 assigned by coordinator.

Canon read: docs/CANON.md, docs/MEASUREMENT.md §§9–12,
14–15, r375 prereg + run note in full (last landing, seeds
276101–276110). No canon doc covers scholar death-cause
labeling specifically; CANON.md standing rule "No silent
actions. Every action narrates honestly, including
failures" is the governing canon. No new canon invented.
Convergence honesty: shaped vs organic kept separate; this
landing band claims no convergence (Steve Dec 8/9 verdict
stands until organic numbers move). Ordinary unshaped
villages only.

What changed since r375 touching landing surfaces:
- capflip defaults ON (0d9d535ae).
- crisis stale-resume fix.
- medsupply opt-in, unset = off.
- All lever flags UNSET (shipped defaults).

## Seed band
**280101–280110**, fresh, frozen by coordinator before
pilot. Re-verified by worker: `git grep -l -w -E
'28010[0-9]|280110'` over tracked evidence/**/*.md,
scripts/*.js, docs/*.md: no matches (exit 1); positive
control 276101 found (r375 prereg/note and others).

## Why this run / what r375 left open (seeds 276101–276110)
- Q1 NOT GO on starvation watch (1) + Q5. Alive 10/10,
  System d8–9 10/10, deaths 12, resolved scholar deaths
  2 ≤ 2 PASS, zero-DMG refused 0 PASS, M-PR1 0, M-PR2 0
  scoped, R66 HUNGRY.
- Q2 commit-offer r371 denominator PASS 0.0% (0/8).
- Q3 confessions supply 3/128, menu/outcome bars PASS.
- Q4 NV literal bars PASS 0/9, speak_back leak 0,
  interpreter 2/2 present + 1 narrator full-sentence.
- Q5 double-goodbye FAIL 6/20 + buried 6/20, tenth band.
  Finished-farewell Steve-call; measure only, do NOT fix.
- Q6-roster unexplained 0 PASS, silent 0 PASS (no
  non-death departure on panel; diagnostic carried the
  voiced-exile proof). Grief mourned 2/12; away remedy
  0/5; case picks 1/4; over-claim 51/128; telemetry
  quiet, baseline not rolled. People FAIL.
- Sharpest blank: **Hassan (276106) starved d25 as
  scholar** — r375 autopsy read 28,975 edible kcal in
  pantry, scholar kcal 2,220. Worker pre-read of the r375
  census: the d25 series snap shows scholar kcal 2,400,
  hp 1, pop 11; the autopsy values (2,220 / 28,975) match
  the **d27 snap exactly** (successor Lokesh), because
  checkStarvationDeaths first ran on the d27 snapshot —
  the autopsy numbers are a later-snapshot artifact, not
  Hassan's body at death. The death itself is real:
  cause 'starvation' d25, hp collapsed 100 (d24 snap) → 1
  (d25 snap) with kcal full. Mechanism unlocated: cause
  label lying, eating path broken, away, disease, pellet,
  wounds, or a post-resolveDay death defaulting to
  'starvation' in endDay (res.killedBy || 'starvation'
  after villageMeal/sickness/pellet ticks).

## Diagnostic replay (instrument validation, NOT panel evidence)
Before the panel, after prereg+instruments commit:
replay seed 276106 with the new driver into a separate
diag OUTDIR (`landing-r379-diag-276106/`), tracing the
scholar eating path / hunger / cause-of-death labeling
d21–d25 (Gabriela wild death d21 → Hassan → starvation
d25) via the R379 deathTrace instrument. Determine:
cause label lying, eating path broken (scholar not
eating from pantry), away-from-village, disease, pellet,
wounds, etc. If a real narrow defect is located, fix
narrowly in src [needs-eyes] with proof test
`scripts/test-*.js` red→green staged with an
encounter-appropriate fixture; if label/instrument
artifact, document proof, no src change (a lying cause
label in src IS a real defect — honest narration canon).
Diagnostic result is instrument validation only — it does
not count toward panel bars. Finished-farewell /
confession-supply / interpreter-bridging are Steve-calls,
measure only.

## Questions (frozen before corpus; bars NOT loosened)
Carried from r375 verbatim (Q2 r371 denominator, binding
Q6-roster bars):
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
   **Q6-roster BINDING: (a) unexplained roster
   departures = 0** (initial roster minus final roster
   fully explained by the removal log — every departed
   id has a logged removeVillager call); **(b) silent
   departures = 0** (every non-death removal — how not
   in killed/ambushed — has a narration-stream line
   naming the departed on the removal day).

Interesting finding = any binding bar flips vs r375,
confession supply >0, silent/unexplained departure
recurs, zero-DMG recurs, starvation recurs, or a new
senseless-dialogue family.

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
  departures 0** (Q6-roster).

## Seeds / policies
- Pilot: seeds 280101–280103 (3 seeds), DAYS=28, competent
  verbatim, ordinary unshaped villages. Full panel
  (280104–280110; panel 280101–280110) only if pilot plays
  (exit 0, System contact, villages alive, FATAL 0).
  FAVOR_ACCEPT default ON, WALK_ACCEPT off, SECRET_PROBE
  default ON. All lever flags UNSET (shipped defaults).
  No env levers beyond DAYS/SEEDS/OUTDIR. env -i style
  discipline as r375. Seeds run sequentially.
- No src/js change planned except the contingent narrow
  Hassan-mechanism fix above (mechanism located by the
  diagnostic first, proof test `scripts/test-*.js`
  red→green, [needs-eyes]). Win prices/deed gates
  untouched. Finished-farewell, confession supply,
  interpreter presence-bridging are Steve-calls.

## People check
Read full transcripts for at least two seeds in full
(sense-testing law), plus all confession / NV / closer /
grief / away / party / case / roster-departure sittings:
NPC wants something, options engage or deflect it,
endings resolve/plant/owe. No fabricated shared history,
no filler loops, no static menus. Best/worst scene cited.
Census in plain words.

## Verdicts
Reachable / fun / winnable for landing, plain words. No
convergence claim from this leg.

## Metric review (filled after the run)
- Full verdicts: evidence/2026-12-19/journey-landing-r379.md.
- M-PR1 0, M-PR2 0 scoped.
- Diagnostic: Hassan death does not reproduce under
  current defaults; r375 autopsy numbers proven d27
  successor-snapshot artifact; eating path works in
  replay; no src change. deathTrace + snapDay/deathBody
  stamp landed as instrument.
- Q1 NOT GO on Q3 outcome-derail (1/3) + Q5. All Q1
  stay-green watches PASS: scholar deaths 0, starvation
  0, zero-DMG refused 0, R66 NOT-HUNGRY.
- Q2 binding 0.0% (0/9) PASS.
- Q3 supply 3/127, menu PASS, outcome FAIL 1/3 (flip).
- Q4 literal bars PASS 0/10, speak_back leak 0;
  interpreter 1/1 present.
- Q5 double-goodbye 6/21 + buried 9/21 FAIL, eleventh
  band; smiling-on-grief 0 clear.
- Q6-roster (a) unexplained 0 PASS, (b) silent 0 PASS
  with exile path walked (2 voiced exiles 280106).
  People FAIL. Telemetry quiet, baseline not rolled.

## Tooling
Driver: scripts/journey-landing-r379-20261219.js (r375
verbatim except header, default seeds 280101–280110,
OUTDIR landing-r379-after, and the R379 scholar-death
trace instrument delta: pure-logging wraps of
calories.resolveDay / villageMeal / villageSicknessTick /
pelletRadiationTick / hurtVillager / registerDeath /
playerDeath into census deathTrace + daySnapshot
scholarVitals raw-state read; no RNG/state change;
diff-verified). Analyzers: evidence/2026-12-19/
journey-landing-r379-analyzers.sh (15 standing + roster
= 16, roster analyzer unchanged from r375). Corpus:
hidden_files/evidence/2026-12-19/landing-r379-after/.
Diagnostic corpus: hidden_files/evidence/2026-12-19/
landing-r379-diag-276106/. Telemetry: `node
scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/
hidden_files/telemetry-baselines/landing-split.json
--current '<per-seed glob>' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (investigate any LOUD before rolling; do
not roll if LOUD unexplained; precedent: not rolled when
quiet). Gate: if src/js changed, relevant suites + proof;
if no src change, proof/instrument tests with gate scope
named exactly. Known pre-existing failure:
scripts/test-convo-engine-trust.js 6 pass 1 fail (verbatim
closer) — confirm same on base if it appears. No
package.json/jest; node proofs.
