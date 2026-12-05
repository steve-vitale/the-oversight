# sim-flipproof-b — prereg (instrument repair: flipconfirm/fliprejudge proofs pin current substrate)

Frozen before any repair/corpus. Base worktree HEAD ad7c66bcd.
Canon read: docs/CANON.md; evidence sim-flipconfirm-b.md,
sim-fliprejudge-b.md, sim-corpseflip-b.md, sim-narrowflip-b.md;
docs/MEASUREMENT.md §§14-15. No canon doc covers proof-pin repair;
substrate truth is the landed code + those four evidence files.

## 1. Why

scripts/test-flipconfirm-b.js and scripts/test-fliprejudge-b.js are
stale-red: both pin the post-revert state of their own arms (both
defaults OFF, CORPSEGEAR opt-in ==='1'). Since then sim-corpseflip-b
flipped CORPSEGEAR default ON (opt-out =0, GO pooled, flip stands)
and sim-narrowflip-b settled FLEESTAY default OFF (opt-in
=narrow/=1, NO-GO pooled, reverted). Current gates, verified in
source before this prereg:
- src/js/villager-build.js: `_cgOn = !(process.env.CORPSEGEAR === '0')`
  (unset/1/browser = on; =0 exact off).
- src/js/fieldFights.js: fleeStayOn only FLEESTAY==='1'||==='narrow';
  narrow only ==='narrow' (unset/=0/garbage off).

This arm changes NO src/js and NO scripts/policies. It repairs the
two proofs to pin current truth without weakening behavioral
coverage, adds a substrate-pin proof, and runs one pilot corpus
checking the defaults behave in honest play.

## 2. Frozen bars — proofs

- R1: both repaired suites exit 0. Full assertion counts reported
  before/after; no silent drops. Pre-repair red demonstrated by
  running the HEAD versions (exit 1, first failing assertion named);
  post-repair green counts >= pre-repair counts (added pins allowed,
  deletions only as enumerated rewrites of dead premises).
- R2: every stale assertion enumerated in evidence (old premise ->
  current truth -> rewrite). An assertion whose premise is genuinely
  dead is rewritten to the equivalent current-substrate pin/refusal,
  never deleted to go green. Driver/analyzer assertions are checked
  against current driver/analyzer behavior; the old flip drivers are
  NOT edited (outside assigned area) — if their refusal shape is
  stale, the proof pins what they actually refuse now and evidence
  says so.
- R3: new scripts/test-flipproof-b.js passes, incl:
  (a) source-pins both gates' current shapes (positive + absence of
      the old opt-in/opt-out terms);
  (b) encounter-gear fixtures (geared scholar WITH party, tier>1
      corpse weapon, geared wave-4 party — never fresh un-geared
      solo): unset CORPSEGEAR take fires+equips+voiced, =0 inert;
      unset FLEESTAY inert, =narrow fires voiced once;
  (c) broken-control: the old opt-in pin regex applied to current
      source fails (in-proof string check, src untouched) — the pin
      demonstrably bites;
  (d) both repaired suites run as subprocesses, exit 0 asserted.
- R4: inherited test-corpsegear-b.js / test-corpseflip-b.js /
  test-narrowstay-b.js re-run and reported (not edited).

## 3. Corpus (pilot only, measurement)

Fresh seeds 125401-125408 (grep of evidence preregs/tracker/findings
before naming: no hits as seed ids), 120d death-aware win-truncated,
competent verbatim. Cloned driver/analyzer/panel-builder from
corpseflip-b (its present-regex already pins current gates),
adapted legs:
- default leg (MODE=after): CORPSEGEAR UNSET, FLEESTAY UNSET
  (current shipped substrate);
- control leg (MODE=before): CORPSEGEAR=0, FLEESTAY=0 exact.
Substrate pins identical both legs, inherited from corpseflip
driver (VETREENGAGE/PARTYSIZE4/FLEEREPAIR2/FIGHTALLY2/SENSEEXPED/
SPEARGATE/BOWOPEN/TIERSTRIKE/PARTYSTART/GEARACCESS/HOLDERLAUNCH=1,
LEADSHIELD=0; GRANTVOICE/SITVERB/COURT_ANSWER/GEARVOICE unset).
120d because corpse takes/stay eligibility stage late (wave-4 era,
d40+ in predecessor corpora) and predecessors priced at 120d;
death-aware truncation as driver implements.

Frozen pilot bars (primary = substrate defaults behave):
- C-MECH: default leg corpse takes >0 (target >=8, lines=takes,
  <=1/day), control takes 0; default leg FLEESTAY fires =0 unset,
  control fires =0. Env labels exact all 16 files (default
  null/null, control 0/0), 0 instrument errors.
- C-WALL (reported, not a flip re-price): national/table/wins,
  wave5, median survival, villages lost, max standing, both legs.
  Trajectory divergence default vs control is expected (corpsegear
  is a live lever) and explained, not identity-judged; identity is
  judged only where the gate promises it (FLEESTAY unset inert in
  proof fixtures; control takes/fires zero).
- C-PANEL: balance-panel compare attached (§15, instrument not
  judge); telemetry-check vs scale-wall baseline run,
  recorder-refusal reported as-is, baseline never re-seeded.
- C-SENSE: a few corpse-take lines read verbatim; people, not
  counters.

Verdict GO iff R1-R4 + C-MECH pass; C-WALL/C-PANEL descriptive.
Metric binding §14: no re-scoring; metric review owed in evidence.

## 4. Files / process

Repair: scripts/test-flipconfirm-b.js, scripts/test-fliprejudge-b.js.
New: scripts/test-flipproof-b.js, scripts/flipproof-field-driver-b.js,
scripts/analyze-flipproof-b.js, scripts/build-flipproof-b-panels.js
(clones, adapted). Evidence: this prereg, sim-flipproof-b.md,
perseed-flipproof-b-{before,after}/, flipproof-b-pilot.json,
flipproof-b-panel.{md,json} + panel gz pair. Commits via
scripts/safe-commit.sh from this worktree; no push/bump/merge.
