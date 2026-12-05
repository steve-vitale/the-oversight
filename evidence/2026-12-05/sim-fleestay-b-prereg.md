# sim-fleestay-b — prereg (flee stay-decision for geared parties, blank #3)

Run `fleshout-loop-b-20261205T0730Z`, Loop B, axis winnability-chain,
arm 2 (sim-fleestay-b), succeeding arm 1 sim-leadshield2-b
(PILOT-NO-GO, merged master `b19df4982`). Base = that commit; branch
`sim-fleestay-b` in worktree `~/workspace/worktrees/sim-realarmor2-b`
(clean on `sim-leadshield2-b` == master at start, verified).
Canon read first (`docs/CANON.md`), then `docs/MEASUREMENT.md`
§§9–12, 14–15, evidence `2026-12-04/sim-tierrejudge-b.md`,
`sim-realarmor-b.md`, `sim-realarmor2-b.md`, `sim-winflee2-b.md`,
`2026-12-05/sim-leadshield2-b.md` (+ prereg), seed-band-freshness and
proof-of-effect skills. No canon doc covers the field-fight flee
decision (`docs/PARTY.md`/`docs/MONSTER-WAVES.md` nearest); the design
below extends the landed FLEEGUARD/REALARMOR shapes, invents no canon.
This arm flips NO default.

## 1. Problem, priced

Geared parties reach winnable races and still flee. Tierrejudge:
winnable flees 1/19 → 4/15 after TIERSTRIKE (share 0.053 → 0.267) —
damage stopped binding, the stay decision binds. The hopeless race
judges incoming damage as if armor were protection 4 (P4) and pools
party survival, so a party visibly winning (271.75 dpr, monster at
370 HP) runs. REALARMOR (race reads real armor, every party, every
wave) converts the flees (8 → 0 at confirm scale) but pays in people:
lead deaths 1 → 7, vp deaths +2.82/100d, villages lost 7/16 → 12/16
(realarmor2 NO-GO; pilot same shape). Leadshield2 is the opposite
trade: protection converts lead deaths (6 → 1) into flights paid in
kills (27 → 14). This arm tests the narrow middle: convert flights
to kills ONLY where the real-numbers race is clearly winnable, only
for the geared expedition shape that feeds veterans/wave-5, and price
deaths honestly with lead/vp/village guardrails (never an all-deaths
guardrail — that count is dominated by monster deaths).

## 2. Lever (exactly this, nothing else)

New env gate `FLEESTAY=1`, OFF default (browser `process` undefined =
off; unset/`=0` byte-identical outcome+log+RNG). A separate flag, not
an extension of REALARMOR: REALARMOR changes the race read for every
party and is already judged NO-GO at that scope; FLEESTAY is a
stay-decision override with its own scope and safety margin, and
conflating them would make either verdict unreadable. REALARMOR and
FLEEGUARD stay refused/unset in both legs (driver-enforced, inherited
refusal list).

Scope — ALL must hold at a morale check (round ≥ 2, P4 race says
hopeless, intent not learn, not sealed/noFlee):
- monster wave ≥ 4;
- expedition origin: `opts.expedition === true`, passed only by
  `expeditionMonster` in `src/js/villager-agency.js` (the one call
  site; every other caller is inert by construction — this is the
  leadshield2 scope-leak lesson applied up front: non-expedition
  fires churned villages outside the priced pool);
- party ≥ 2 live (lead alive + ≥1 live ally in the fight);
- geared shape: ≥1 live party member with weapon tier multiplier
  > 1 (lead `gearTierMult` or a live ally's tier multiplier).
  Ordinary parties keep current flee behavior exactly.

Clearly-winnable test on REAL numbers (pre-registered safety margin;
party damage already includes tier multipliers via `rec.mDealt`):
- `rtkReal = monsterLeadHp / max(1, rec.mDealt / round)` ≤ 6 rounds;
- party survival: `rtkReal * 1.5 <= rtdRealParty`, where
  `rtdRealParty = livePartyHp / realTakenRate` (live HP of lead +
  live allies over actual damage taken per round through real armor;
  rate 0 ⇒ ∞);
- leader survival with margin: `vHp > leaderRealRate * rtkReal * 1.25`
  (the realarmor2 lesson: pooled party race can read winning while
  the person at the front dies — the leader must plausibly survive
  the whole remaining fight with 25% to spare).

On fire: hopeless suppressed that round, `fleeAt = 0.05` (FLEEGUARD
idiom), voiced ONCE per fight by a person — lead name + why, monster
named only via the knowledge-gated phrase already in the log
(`mPhrase`). No new RNG. Re-evaluated every morale round; a later
round that fails the test flees as today.

Counters, record-only in BOTH legs (no engine reads them back), on
every field-fight record (`rec.fleeStay`): `checks` (morale checks
round ≥2, wave ≥4, expedition), `shapeChecks` (party ≥2 + tier>1),
`hopelessShapeChecks`, `eligibleChecks` (hopeless + clearly-winnable
test passes — would fire with FLEESTAY=1), `fires`, `eligibleRows`
(fight had ≥1 eligible check), first-eligible race inputs
(round, rtkReal, rtdRealParty, leader margin ratio, party size, max
tier mult, monster HP, party dpr). Denominator priced like
leadshield2: the before leg counts eligibility with the lever off.
Driver clone records `fleeStay` + voice lines in `allFights` (every
fight, any wave/origin — scope audit) and `w4dmgFights` rows.

## 3. Design + sizing

- **Pilot: 24 paired seeds, 117001–117024.** Sizing from the
  winnable-flee pool rate (§14b): realarmor2 before leg 8 winnable
  flees / 16 seeds (0.50/seed, no pair substrate); tierrejudge after
  leg 4/16 (0.25/seed); realarmor pilot 2/8. On the pair substrate
  (GEARACCESS+HOLDERLAUNCH, any-tier seeds 17/24 in leadshield2)
  expect 0.25–0.50/seed ⇒ 6–12 winnable flees in 24 before-leg seeds,
  of which the geared+margin subset is the eligible pool. 16 seeds
  risks the realarmor pilot's one-village pool (floor <5 hit at 8);
  24 prices the denominator and matches leadshield2's pilot shape.
- **Confirm: fresh 16 paired seeds, 117101–117116, only on pilot
  GO** (§9 kill rule). Confirm judged on **pooled pilot+confirm
  (40 paired seeds)**, confirm-only reported beside (leadshield2
  pooling precedent, frozen here before any numbers).
- **Freshness check (recorded before running):** searched every
  `evidence/*/sim-*-prereg.md` for any `\b117\d{3}\b` seed naming —
  zero hits; all `evidence/**/*.md` for the exact pilot/confirm
  ranges 117001–117024 / 117101–117116 — zero hits. Leadshield2's
  116001–116024 + reserved 116101–116116 are NOT used. Naming
  117001–117024 and 117101–117116 here reserves both, including if
  the confirm never runs.
- Legs paired, identical seeds, competent policy verbatim
  (single-policy disclosed, as in all pooled pair bands), **150d
  death-aware horizon** (§10 reachability; matches pair bands; dead
  villages stop).
- Before leg: `GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0 FLEESTAY=0`
  explicit. After leg: same pair, `LEADSHIELD=0 FLEESTAY=1` explicit.
- Substrate pins BOTH legs, identical to leadshield2 prereg §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1`.
  Driver refusals inherited (REALARMOR, FLEEGUARD, HYPOFLOOR,
  PINQUAD, ALLYSLOT3, DMGPIN, FLEEREPAIR3, DOORFLEE2,
  FIELDCAPDMG/RAGEFREE/FREESTRIKE, CHAMPRESTRAINT off/unset).
- `COURT_ANSWER=1` and `COUNTER_ANSWER=1` pinned explicit BOTH legs:
  COURT_ANSWER flipped default ON (host shape, `359a94ddf`) on a
  sibling line mid-run; that commit is NOT in this base
  (`git merge-base --is-ancestor` false at prereg time), so pinning
  `=1` measures the current intended game and makes the corpus
  self-describing whichever way the merge lands. If the code is
  absent the pin is inert and recorded as such — stated, not hidden.
- Instruments clone-extended from leadshield2 driver/analyzer/
  panel-builder; winnable-flee = FIXED definition verbatim from
  realarmor (vFlee ∧ race rtk≤rtd ∧ trigger ≠ T-TRICK ∧ vTaken>0,
  expedition wave-4+ fought rows), old count alongside. Lead deaths
  / kills = fought expedition wave-4+ `vDie`/`vKill` rows
  (standing199 definitions, unchanged).
- Encounter-gear staging for proofs (Steve 2026-11-13): geared party
  fixture (tier>1 weapon in party, encounter armor, party ≥2),
  never a fresh un-geared solo.

## 4. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot gate, seeds 117001–117024 both legs, judged before confirm
spend. Δ = FLEESTAY − pair-only. Fires in expedition wave-4+ scope
unless stated:

- **INSUFFICIENT-DATA (pre-registered):** before-leg winnableFixed
  < 4 OR before-leg eligibleRows = 0 ⇒ pool never staged; verdict
  INSUFFICIENT-DATA, no confirm, denominators are the priced result.
- **P-FIRES:** expedition wave-4+ stay fires ≥ 3 (rows with ≥1 fire
  reported beside).
- **P-GATE:** fires = 0 outside scope in BOTH legs (wave<4, and
  non-expedition wave-4+), and before-leg fires = 0 everywhere.
- **P-PRIMARY:** kills Δ ≥ 0 AND winnableFixed Δ ≤ −2 (flights
  converted, kills not paid away — the leadshield2 trade refused).
- **P-LEAD:** lead deaths Δ ≤ +1.
- **P-DEATHS:** vp deaths/100d Δ ≤ +2.0.
- **P-VILLAGES:** villages lost Δ ≤ +3.

Pilot fail → stop, evidence as killed-at-pilot / insufficient-data,
no confirm. Pilot pass → confirm band both legs, judged pooled (40):

- **PRIMARY (pooled):** kills Δ ≥ +2 AND winnableFixed Δ ≤ −4 AND
  expedition wave-4+ fires ≥ 5.
- **INSUFFICIENT (pooled):** before winnableFixed < 6 pooled ⇒
  INSUFFICIENT-DATA, never GO.
- **G-LEAD:** lead deaths Δ ≤ +1 pooled.
- **G-DEATHS:** vp deaths/100d Δ ≤ +2.0 pooled.
- **G-VILLAGES:** villages lost Δ ≤ +4 pooled.
- **G-ALLY:** ally downs Δ ≤ +5 pooled.
- **G-GATE:** scope fires = 0 both legs pooled; before fires = 0.
- **W0:** national/wins after ≥ before; wave-5 reach Δ ≥ −5; median
  survival Δ ≥ −10d. Table not observed in this corpus shape —
  reported not-observed, never imputed.
- **Validity:** exact seed sets, env labels exact (`fleestayEnv`
  0/1, pair envs 1/1, leadshieldEnv 0, court/counter env 1/1), arm
  label exact, 0 instrument errors, `allFights` on every file,
  expedition wave-4+ fires from `allFights` = `w4dmgFights` sum,
  after-leg eligibleChecks ≥ fires in scope. Validity failure =
  INVALID, never a quiet NO-GO.

GO does NOT flip any default in this arm. NO-GO leaves FLEESTAY
env-gated OFF; counters + expedition tag land as instruments (no OFF
behavior change), verdict stated plainly. Kill taxonomy (§14a)
classified in evidence either way.

Scale wall every stage: national / table (not observed) / wins,
wave-4 and wave-5 unlocks, median survival, villages lost, max
standing.

## 5. Proof plan (pre- AND post-corpus)

`scripts/test-fleestay-b.js`, encounter-gear staged: geared party
(tier>1 in party, party ≥2) vs wave-4 monster, expedition opts —
stay fires, voiced once, hopeless flee suppressed, counters agree
(eligibleChecks ≥ fires, race inputs recorded); **inert legs** —
un-geared party (all tier-1) fires/voice 0 with denominators
counting; wave-3 monster inert over ≥10 rng seeds; non-expedition
(no opts.expedition) inert; solo geared inert; clearly-losing race
(margin fails) still flees; **OFF byte-identical** — FLEESTAY=0 /
unset / off-after-on, same rng seed: outcome, rounds, taken/dealt,
log byte-identical. Analyzer `--selftest` with verdict fixtures
(each pilot/pooled bar pass/fail in isolation, insufficient clauses,
gate bar, winnableFixed definition). Balanced panel (§15)
clone-extended builder on judged seeds (pilot 24 if killed at pilot,
pooled 40 if confirm runs), compare `.md` attached — panel is
instrument, frozen bars are judge. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected as in
every pair band, reported as-is, baseline not rolled. Sense-test:
read stay voice lines + a sample of eligible-row fight logs for
meaning, not just counts.

Convergence entering: converging (blank #3 named by tierrejudge,
broad version judged NO-GO by realarmor2, opposite trade priced by
leadshield2; this arm prices the narrow geared+margin version).
