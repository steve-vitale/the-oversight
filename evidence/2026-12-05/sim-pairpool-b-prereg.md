# sim-pairpool-b — prereg (pooled re-judge of HOLDERLAUNCH+GEARACCESS pair)

Run `fleshout-loop-b-20261205T0430Z`, Loop B arm 1, axis
winnability-chain. Base master `93daf0d88`, branch `sim-pairpool-b`.
Canon read first (`docs/CANON.md`), then `docs/MEASUREMENT.md`
§§9–12, 14–15, then `sim-champrestraint-b.md`,
`sim-standing199-b.md`, `sim-holderlaunch-b.md` (all
`evidence/2026-12-05/`). No canon doc covers launch-party selection
specifically; `docs/PARTY.md` is the nearest (party dynamics) — the
pair mechanism itself is as landed env-gated OFF in
`src/js/companion-score.js`, `villager-agency.js`,
`villager-brain.js`, `win-plan.js` (HOLDERLAUNCH) and
`villager-build.js` (GEARACCESS). Nothing invented here: this arm
only re-judges whether the pair's defaults flip ON.

## 1. Why pooled

The pair is the strongest wave-4 kill lever yet but held: villages-
lost delta across three fresh bands was +4 (113801–113816,
holderlaunch), −2 (114201–114216, standing199), +2 (114401–114416,
champrestraint unrestrained leg). Champrestraint metric review +
tracker blank #1 call for a pooled multi-band re-judge under one
frozen rule instead of another single band. Substrate has since
changed: PARTYSTART + TIERSTRIKE + COUNTER_ANSWER + VETVOICE now
default ON.

## 2. Frozen enable rule (coordinator-set verbatim; no retune)

Pooled set = 64 paired seeds: existing corpora 113801–113816,
114201–114216, 114401–114416 (unrestrained pair leg vs before leg)
+ fresh band 114601–114616. Fresh legs: competent policy verbatim,
150d death-aware, before = pair OFF (explicit
`HOLDERLAUNCH=0 GEARACCESS=0`), after = `HOLDERLAUNCH=1
GEARACCESS=1`; all other defaults as on current master both legs
(driver-required substrate pins disclosed in §4). Instruments are
copy-extended from standing199/champrestraint; pooled metrics use
the same definitions as the 3 existing corpora (§5).

ENABLE-GO iff ALL hold:

- **P1** pooled any-tier-kill-seeds delta >= +8 (of 64) AND
  fresh-band delta >= 0.
- **P2** pooled w4+ kills delta >= +20.
- **G-VILLAGES** pooled villages-lost delta <= +6 (of 64) AND
  fresh-band delta <= +2.
- **G-DEATHS** pooled villager deaths/100d delta <= +2.0.
- **G-LEAD** pooled lead-deaths delta <= +4.
- **W0** fresh-band national/table/wins after >= before (no
  regression; 0/0 expected).

Metric binding (§14): judged ONLY against these bars. A miss is
NO-GO, never re-scored. If ENABLE-GO: flip both defaults ON (gate
becomes `!=='0'` opt-out; `HOLDERLAUNCH=0`/`GEARACCESS=0` still
disable; comments updated), proof shows default-on fires + opt-out
silent + off-mode equivalence spot-check. If NO-GO: levers stay
OFF, zero `src/js` change, evidence names the pooled price (kills
gained per extra village lost) as the Steve-call tradeoff.

## 3. Fresh-band freshness (seed-band-freshness skill)

Band 114601–114616. Search scope: every `evidence/*/sim-*-prereg.md`
in this tree (1227 files) grepped for `11460[1-9]|11461[0-6]` —
**zero hits** (grep exit 1). Convergence tracker
(`hidden_files/convergence-tracker.md`, the forbidden/contaminated-
band record) grepped for the same pattern — zero band hits (only
unrelated uses of the word "forbidden"). Coordinator's prior grep
also zero hits. Band is fresh; naming it here reserves it.

## 4. Fresh-leg substrate + disclosed pins

Driver: copy-extend of `scripts/standing199-field-driver-b.js` →
`scripts/pairpool-field-driver-b.js`; recorders unchanged. Two
disclosed driver-convention changes, no telemetry redefinition:
(a) MODE=before requires explicit `HOLDERLAUNCH=0 GEARACCESS=0`
(the standing199 driver required unset; gate is `==='1'`, so =0
and unset are functionally identical — existing before legs were
unset, fresh before leg records env `'0'`, disclosed);
(b) driver refuses `CHAMPRESTRAINT=1` (restraint is not part of
the pair; unset both legs).

Driver-required substrate pins, BOTH legs, identical to the three
existing corpora: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
PARTYSTART=1` (SPEARGATE added by pre-corpus correction — the
driver requires it, as did the existing corpora's driver).
TIERSTRIKE/PARTYSTART pins equal their current master defaults
(default ON, `==='0'` opt-out); the rest are the same opt-in
substrate the existing corpora ran. COUNTER_ANSWER and VETVOICE
are pinned NOWHERE — left at current master defaults both legs.
Nothing else pinned.

Substrate differences across pooled bands, disclosed: the three
existing bands predate the COUNTER_ANSWER/VETVOICE default-ON
flips (and PARTYSTART/TIERSTRIKE were pinned =1 there, as here).
Pooled is therefore the price estimate across substrates; the
fresh band is the current-substrate check — that is why P1 and
G-VILLAGES carry fresh-band clauses.

## 5. Metric definitions (identical to existing corpora)

From `scripts/analyze-standing199-b.js` `analyzeDir` (reused, not
redefined), per leg per band, pooled by summation over the four
bands (rates re-pooled from raw counts, never averaged):

- any-tier-kill-seeds: seeds with ≥1 fought expedition wave-4+
  row where any fighter's gearTier multiplier > 1
  (`anyTierSeedCount`). Note the frozen bar name says
  "any-tier-kill-seeds"; the instrument definition is any-tier
  fought-row seeds, as in all three prior preregs (P-SPREAD).
  Judged as defined here, disclosed, not renamed mid-run.
- w4+ kills: fought expedition wave-4+ rows with outcome `vKill`
  (`kills`).
- villages lost: `endReason` in {village-lost, village-dead,
  pop-zero} (`villagesLost`).
- villager deaths/100d: deaths with kind villager|person, pooled
  `sum(vpDeaths) * 100 / sum(days)` (`vpDeathsPer100d` definition).
- lead deaths: fought expedition wave-4+ rows with outcome
  `vDie` (`leadDeaths`).
- wave5 reach: seeds with `maxWave >= 5`; national: `scaleRank`
  national|global; wins: `won`; median survival: analyzer
  upper-median of per-seed `days` (`daysArr[floor(n/2)]`), pooled
  over all 64 per-seed day counts.
- **table: NOT OBSERVED** — no existing corpus per-seed file
  carries a table field (analyzer `wall.table` is null by
  construction in all three bands). Per instructions, table is
  dropped from the pooled/W0 judge rather than imputed; W0 is
  judged on national + wins, table reported as not-observed both
  legs. This is recorded here BEFORE any fresh corpus run.

Existing-band published subtotals (context only; bars above were
coordinator-set, not derived by this worker): any-tier seeds
17→27 (+10), w4+ kills 15→55 (+40), villages lost 21→25 (+4),
vp deaths 654/6530d→596/6223d (10.02→9.58/100d), lead deaths
3→7 (+4), national/wins 0/48 both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-pairpool-b.js`: (a) frozen-bar verdict fixtures —
each bar's pass clause and each fail clause in isolation (P1
pooled, P1 fresh, P2, G-VILLAGES pooled, G-VILLAGES fresh,
G-DEATHS, G-LEAD, W0 national, W0 wins) plus all-pass ENABLE-GO;
(b) gate-default fixtures, encounter-gear staged (geared scholar
with party, tier-3 homebody holder — holderlaunch fixture shape,
never fresh un-geared solo): pair fires under `=1`, silent under
`=0`, and default (env unset) behavior matches the CURRENT gate
form read from source — pre-flip default-off silent, post-flip
(if ENABLE-GO) default-on fires with `=0` opt-out silent and
off-mode equivalence spot-check vs pre-flip off. Proof must pass
before the fresh corpus runs and again after.

Analyzer: `scripts/analyze-pairpool-b.js` (pooled judge over the
four bands; `--selftest`). Panel: copy-extend
`build-standing199-b-panels.js` → `build-pairpool-b-panels.js`,
fresh band only, compare via `scripts/balance-panel.js` (§15),
compare `.md` attached to evidence. Telemetry:
`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current '<fresh per-seed glob>' --metrics
national,table,wins,exiled` — recorder-refusal is the known
outcome; report exactly what it says, never re-seed baseline.

## 7. Horizon / staging (§§9–10)

150d death-aware (reachability question: wave-4/5, national;
matches all three existing bands). No pilot gate: this is a
confirm-scale pooled re-judge of an already-proven mechanism
(fires 260/408/211 holder launches on prior bands); the fresh
band is the fourth confirm band, judged pooled, not a sniff test.
Convergence state entering: converging (pair effect consistent,
cost localized to village spend + lead mortality).
