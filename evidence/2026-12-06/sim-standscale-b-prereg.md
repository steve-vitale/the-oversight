# sim-standscale-b — prereg (standing-without-scale classification diag)

Run `fleshout-b-20261206T0430Z`, Loop B arm-1, axis
winnability-chain (0330Z next blank 2). Branch/worktree
`sim-standscale-b`, base HEAD `c2f581c7d` (sim-arenafall-b
evidence tip). **Scripts-only, zero `src/js` changes**; touch
NO `table.js`, `hierarchy.js`, `competent.js`, `contests.js`
(Loop A 0415Z live on w5contact/doorfinal). Canon read first
(`docs/CANON.md`), then `docs/MEASUREMENT.md` §§9–12,14–15,
`docs/SCALE.md` (scale ladder canon), and substrate evidence
`sim-seqfix-b.md` + `sim-arenafall-b.md` + Loop A
`sim-fullseat-a.md` (classification shape only — its
competent/DOORCHOICE+DOORPERSON question is NOT duplicated;
this is the risk-aware B surface where national was 0/16 on
both seqfix and arenafall bands and seqfix seed 167116 had
standing 600 + wave 5 + scale `village`, unwon).
**No canon doc covers standing-vs-scale conversion** — SCALE.md
covers the polity ladder (regional→national via seasoned
links/polity, one rung per season), standing.js/ladder.js
headers cover their own numbers, but nothing states how
village standing (war/diplomacy/plenty) or ladder stage is
supposed to convert into `scaleRank` national. This arm
invents no canon; it classifies where conversion stops.

## 1. The three numbers (verified in code at prereg time)

"Standing" is three separate quantities; conflating them is
the blank:

1. **Village standing** (`Game.villageStanding()` pure read,
   standing.js: war+diplomacy+plenty; gated total replicated
   by driver `pinSnapshot` — `villageStandingTotal()` itself
   is NOT pure, it fires hold/release beats + peak ratchet,
   so it is never called daily). Bars t4=100 / t5=200 gate
   wave-4/5 unlock. Seqfix max 600, arenafall max 555.
2. **Ladder standing** (`Game.villageLadder()` pure read,
   ladder.js: five tracks fight/forage/craft/talk/explore,
   per-track cap 60% of rung; stage 3 = National Standing,
   national counted bar 40, cap 24/track + bundle bonus).
   Fullseat-a: peak stage 3 on 13/13 lesser sitters,
   national-counted 49–87 vs 40 — ladder never blocked there.
3. **Scale rank** (`Game.scaleRank()` pure read, hierarchy.js:
   village/regional/national/global from
   networkLive/nationalLive/globalLive flags). National
   requires a qualifying polity (`Game._havenPolity()`:
   lead ≥3 seasoned subordinates / belong / covenant ≥3
   seasoned peer / trade ≥3 seasoned peer / conquest),
   regional for ≥30 days, not refused/exiled, then the
   pendingNational beat answered (`_checkNational`).
   Full seat deed gate (`deedGateReady`, progression.js)
   enforces scale national+ in `ok` (Steve 2026-10-27);
   lesser seat requires regional+ + ladder peak ≥1
   (`tableSeat`, table.js).

Question: on the risk-aware surface, for every seed that ends
unwon and/or non-national, at which link does conversion stop
— standing, ladder, scale/polity, deed, capstone, or seat?

## 2. Instrument (frozen shape)

- **Driver:** clone `scripts/arenafall-field-driver-b.js` →
  `scripts/standscale-field-driver-b.js` (fixed live lineage,
  per-seed `rowSeq` reset inherited; never a historical
  driver). Changes vs clone source, exhaustive: arm
  `standscale-b`, mode labels, file prefix, sole variable
  `STANDSCALE_CENSUS` (before `=0` census OFF, after `=1`
  census ON; `CONTEST_NOADVANCE_GUARD`/`ROWSEQ_RESET` and all
  blocked-fallthrough envs UNSET both legs — landed defaults),
  output `censusEnv` + `standscaleDaily` (daily census rows,
  after leg only; before leg carries `standscaleDaily: null`),
  and the census snapshot function below. Everything else —
  capture, choose wrapper, recorders, substrate guards —
  byte-preserved from the clone.
- **Census snapshot** (daily, in the existing end-of-day
  snapshot block; observation-neutral pure reads, no RNG, no
  state writes): `standscaleSnapshot(Game)` reads ONLY
  `Game.villageStanding()`, `Game.standingPlentyCappedTotal()`,
  `Game._standingPeakWave()`, `Game.waveUnlockReady(4|5)`,
  `Game.standingCfg()` (via inherited `pinSnapshot` fields),
  `Game.villageLadder()`, `Game.scaleRank()`,
  `Game._havenPolity()`, `Game._linkSeasoned(l, conquered,
  true)`, `Game.ladderCapstoneReady(kind)` ×3,
  `Game.ladderCapstoneDelivered()`, `Game.integrationStage()`,
  and direct state reads (`state.networkLive/nationalLive/
  globalLive/networkLiveDay/pendingNational/scaleRefused`,
  `state.scholar.prog.{tableWaiting,tableAnnounced,tableDone,
  sentimentTaught,crises,deeds}`, `state.village.roster`,
  links via `Game.hierarchyState()` read-only use).
  Deliberately NOT called daily: `villageStandingTotal()`,
  `unlockedWave()` (calls it), `deedGateReady()` /
  `tableSeat()` / `tablePreview()` (progState/deedState
  init-writes) — deed/seat pricing is replicated from the
  pure reads above using the exact bars in progression.js/
  table.js, and the proof test cross-checks the replica
  against the real readers on a staged fixture.
  Per-day fields: day; standing raw/war/diplomacy/plenty/
  capped/gated/peakWave/pinKind; ladder stage/peakStage/
  counted/nationalCounted (cap-24 recompute, fullseat shape)/
  total/tracks/cappedTracks/bundleBonus; scaleRank,
  network/national/global live + networkLiveDay,
  pendingNational {shape,day} or null, scaleRefused; polity
  {shape,size} or null; links {active, seasoned, subsSeasoned,
  covenantSeasoned, tradeSeasoned, belongActive, maxTrust,
  kinds}; deed {ok,waves,contests,crises,scale,stageOk,
  foodDeeds,w[1..5],contestsN,crisesN}; capstone delivered +
  ready per kind {ready,reason,veterans,payable}; seat
  {priced: full|lesser|none, tableWaiting, tableAnnounced,
  tableDone}; living/roster; won/over/villageLost flags.
- **Analyzer** `scripts/analyze-standscale-b.js`
  (+`--selftest`): per-seed summary (peaks/first-days/ever
  flags from census), frozen taxonomy (§4), identity
  before/after, guardrails, wall, validity.
- **Panel builder** `scripts/build-standscale-b-panels.js`
  cloned from arenafall pattern (before=census-off,
  after=census-on, paired seeds).
- **Proof** `scripts/test-standscale-b.js`: synthetic
  classifier cases (every taxonomy class + broken controls:
  missing census → residual, standing-met-but-ladder-short
  not misread as scale-short, won-non-national secondary
  chain), staged encounter-gear fixture (geared scholar +
  party, Steve 2026-11-13; real load, Math.random seeded
  before eval by harness, never stub `Game.save`):
  snapshot purity (state JSON + RNG stream unchanged across
  snapshot), replica-vs-real deed/seat agreement, reader
  existence. Analyzer `--selftest` synthetic corpora.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 171101–171108.** Frozen staging:
  pilot judged on instrument bars only (identity, residual,
  validity, census coverage). Any pilot identity/residual/
  validity failure ⇒ STOP, fix instrument, no confirm spend
  on a broken classifier (§9 kill rule). Pilot instrument
  bars pass ⇒ confirm fresh 8 paired 171109–171116; judged
  pooled 16 for the primary. Naming reserves 171101–171116
  even if confirm never runs.
- **Freshness:** band 171101–171116 verified by this worker:
  `rg -w '17110[1-9]|17111[0-6]'` over `evidence -g
  '*prereg*.md'` → **0 hits** (exit 1); over `scripts -g
  '*.js' --max-depth 1` → **0 hits** (exit 1). Live claim
  bands 169101 (Loop A w5contact), 170101 (Loop A doorfinal),
  172101 (sibling arm) are not this band.
- Legs paired identical seeds, **risk-aware** policy, **120d
  death-aware win-truncated** (seqfix/arenafall precedent;
  horizon contains the d90–102 lesser-seat window and the
  167116-style horizon-unwon shape; §10 reachability band
  trimmed to the substrate's proven 120d).
- Substrate pins identical both legs, exactly seqfix/
  arenafall §3: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1
  LEADSHIELD=0`, `FLEESTAY=narrow`, default-ON unset list as
  arenafall driver guards. **Sole variable:
  `STANDSCALE_CENSUS=0` before vs `=1` after.**
- Pool sizing (§14b): target set = seeds unwon OR
  non-national. Prior risk bands: national 0/16 both,
  wins 15/16 + 13/16 — target pool ≈16/16 by non-national
  alone; unwon pool 1–3/16. Bars are completeness-form with
  an explicit insufficient path (§5), not effect-size.

## 4. Primary definition + frozen taxonomy

**Primary metric: classification completeness + binding-
blocker distribution** — every pooled seed classified into
exactly one primary class, residual 0, with the chain-stage
distribution over the target set (unwon OR non-national)
naming the binding link. Co-primary: **identity**
(census-on vs census-off byte-identical incl seq after
removing only `mode`/`leg`/`censusEnv`/`standscaleDaily` —
the census must not move the game it measures).
Guardrails: wins/national/wave-5/median/lost zero-delta
expected (identity implies it; reported anyway). Sense-read:
transcripts (villagers like people; standing/scale lines).
Wall reported pooled (national/table-where-observed/wins,
wave-4/5, median, lost, max standing).

Primary class (mutually exclusive, in order):
1. `won` — Game.won (secondary chain class still recorded;
   won-non-national flagged).
2. `lost` — villageLost or endReason in
   {village-lost, village-dead, pop-zero} (secondary chain
   recorded).
3. Chain classes for unwon non-lost, first failing link:
   - `standing-short` — peak gated standing < 200 (t5 bar;
     sub-flag <100).
   - `standing-met-ladder-short` — gated ≥200 but peak
     ladder stage <3 (nationalCounted peak <40).
   - `standing-ladder-met-scale-short` — gated ≥200, stage
     3, but scaleRank never national/global.
   - `scale-met-deed-short` — national ever, deed ok never.
   - `deed-met-capstone-undelivered` — deed ok ever,
     capstone never delivered.
   - `capstone-delivered-seat-unwon` — delivered, still
     unwon at horizon/end.
   - `residual-other` — anything else, incl. missing/empty
     census. **Residual must be 0.**
Secondary chain class uses the same chain on peaks/ever
flags for won/lost seeds. Sub-flags (multi-label, not
classes): national-never, regional-never, pendingNational-
ever, polity-ever, seat-priced-lesser/full-ever,
tableWaiting-ever, wave5-unlocked (peakWave 5), wave5-faced
(w5≥1 / ≥2), standing199-pin-days>0, ladder-capped-tracks
at peak.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Judged pooled 16 (pilot instrument gate per §3):

- **INSUFFICIENT:** target set (unwon OR non-national) <4
  seeds ⇒ INSUFFICIENT-DATA, never GO (classification of
  almost-nothing proves nothing).
- **COMPLETENESS (primary):** 16/16 seeds classified,
  residual-other == 0, every target seed in a named chain
  class (or won/lost with secondary chain named).
- **IDENTITY:** 16/16 byte-identical incl seq after removing
  only `mode`/`leg`/`censusEnv`/`standscaleDaily`. Any other
  diff = NO-GO + investigation (census is not neutral).
- **COVERAGE:** census rows ≥1 per simulated day-band per
  after seed (rows ≥ days−2, allowing dawn/end truncation)
  and 0 census errors; missing census on any seed =
  residual, counted above, never silently dropped.
- **GUARDRAILS:** wins/national/wave-5 after ≥ before −1;
  median ≥ before −5d; lost ≤ before +1 (zero-delta
  expected under identity).
- **SENSE:** transcripts read like people; standing/scale/
  seat lines coherent, no refusal spam (max refusal
  ≤2/seed-day either leg).
- **Validity:** exact seed sets, arm `standscale-b`, policy
  `risk-aware`, `censusEnv` `'0'` before / `'1'` after,
  capture completeness (sysSays == sysSayCalls), substrate
  labels exact, 0 instrument errors, `allFights` every file.
  Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`standscale-b-panel.md`), zero-delta expected on observed
  metrics; status is evidence, never judge. Telemetry vs
  scale-wall baseline attempted — recorder-refusal reported
  verbatim if so, baseline not re-seeded.
- **GO** = not insufficient + completeness + identity +
  coverage + guardrails + sense + validity. GO means the
  classification is trustworthy and the binding link is
  named with counts — it is a diagnostic verdict, not a
  balance claim; the named next lever goes to findings.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-standscale-b.js` per §2 (synthetic taxonomy +
broken controls + staged encounter-gear purity/replica
fixture). Analyzer `--selftest`. Inherited proof re-run:
arenafall (driver lineage) count reported. No concurrent
jest; `--cacheDirectory=/tmp/jest-cache-sim-standscale-b`
if needed.

## 7. Metric review placeholder

Filled in evidence: did completeness + chain distribution
measure the conversion blank Steve cares about (why standing
doesn't become scale/win), or only prove the classifier?
Which sub-flags carried the information? Residuals named
with counts. Convergence: converging | converged | parked |
killed-at-pilot, reported in evidence.
