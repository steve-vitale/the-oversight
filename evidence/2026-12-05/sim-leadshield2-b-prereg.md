# sim-leadshield2-b — prereg (wave-gated LEADSHIELD + all-fight fire counting, conjunction-sized pilot)

Run `fleshout-loop-b-20261205T0730Z`, Loop B, axis winnability-chain,
tracker blank #1, succeeding sim-leadshield-b PILOT-NO-GO
(`sim-leadshield-b.md` + `-prereg.md`, same dir) and priced against
sim-pairpool-b G-LEAD (`sim-pairpool-b.md`). Base master `2da02a4d4`,
branch `sim-leadshield2-b`. Canon read first (`docs/CANON.md`), then
`docs/MEASUREMENT.md` §§9–12, 14–15, the two predecessor evidence
files above, seed-band-freshness and proof-of-effect skills. No canon
doc covers ally interposition in field fights (`docs/PARTY.md` is
nearest, per predecessor prereg). This arm does NOT flip any default
(GEARACCESS/HOLDERLAUNCH/LEADSHIELD stay env-gated OFF), does NOT
widen trigger thresholds, and does NOT retry champrestraint's door
gate.

## 1. What failed, exactly (predecessor autopsy, not re-litigated)

LEADSHIELD as built fired 0 times in wave-4+ expedition fights on
pilot seeds 114901–114908 (bar ≥1), lead deaths tied 1→1, kills
9→7, villages lost 4/8→6/8, median survival 150d→130d. Two defects,
both instrument/scope, concept unproven (kill taxonomy METRIC-BROKEN /
substrate-scope):

- **Scope/instrument mismatch.** The lever was not wave-gated: it
  could fire in wave-1–3 and non-expedition field fights, while the
  instrument counted fires only in wave-4+ expedition rows
  (`w4dmgFights`). 4 of 8 seeds diverged between legs with zero
  counted fires — uncounted off-wave fires moved trajectories, net
  harmful on that pilot. An instrument that cannot count its lever's
  fires cannot price it.
- **Pilot pool sizing.** Shape+wounded rows price at ~14 rows /
  64 seeds pooled (0.219/seed), but a fire additionally needs a
  lead-aimed blow while the lead is ≤40 HP before the flee check,
  with an eligible ally (strictly higher tier, more HP than lead).
  On the pilot band that conjunction was 0/3 shape+wounded rows
  (Priya fled before the next monster phase; Rosa's blows landed on
  allies; Sanne's armed ally was weaker than the lead). An 8-seed
  pilot expecting ≥1 fire was sized on the shape rate alone.

Pooled price unchanged: pairpool G-LEAD lead deaths 3→10 (+7 vs bar
≤+4 over 64 seeds); bringing the pooled price inside the bar needs
≥3 lead deaths saved per 64 seeds (≥0.75 per 16) from some protection
lever. The staged mechanism is proof-proven (predecessor proof
89/89: interpose fires, voiced once, blow lands through ally armor;
OFF byte-identical). What is unproven is contact in wave-4 fights
and the lead-death price.

## 2. Fix scope (exactly three changes, nothing else)

(a) **Wave-gate the lever** in `src/js/fieldFights.js`: interpose
only when monster wave ≥4. Env gate unchanged (`LEADSHIELD=1` opt-in,
default OFF, browser `process` undefined = off). Trigger thresholds
UNCHANGED: blow aimed at lead, lead HP ≤40, live ally with strictly
higher weapon-tier multiplier than the lead and more HP than the
lead, blow through ally armor, voiced once per fight, no RNG added.
Widening ≤40 HP or the ally conditions would be a different lever —
explicitly out of scope.

(b) **All-fight counting + conjunction denominators.** Record-only
counters on every field-fight record (`rec.leadShield`), in BOTH
legs (so the before leg prices the conjunction with the shield off),
no RNG, no outcome/log/state reads back:

- `fires` — interpositions this fight (mirrors `rec.leadShieldFires`).
- `shapeWounded` — row staged the shape while wounded: at any check
  point (door-join entry, monster-phase blow resolution, morale entry
  after damage — the last catches "wounded by the blow, fled before
  the next monster phase", the Priya case) the lead was alive at
  ≤40 HP with a live in-fight ally whose tier multiplier strictly
  exceeds the lead's. Ally HP superiority is NOT required for shape
  (the Sanne case counts as shape, fails eligibility).
- `leadAimedWoundedBlows` — monster-phase blows reaching target
  resolution aimed at the lead (after ally-share roll and bodyguard,
  i.e. exactly the blows the shield check sees), total >0, lead alive
  at ≤40 HP. Counted regardless of ally presence, wave, or env.
- `eligibleBlows` — subset of the above with an eligible ally
  present (tier strictly higher AND HP strictly greater): the blows
  that WOULD fire with `LEADSHIELD=1` at wave ≥4. In the after leg,
  expedition wave-4+ `eligibleBlows` must equal fires there (audit).
- `fleeBeforeBlow` — `shapeWounded` and outcome `vFlee` and
  `leadAimedWoundedBlows === 0`: the shape staged, the lead ran
  before a wounded lead-aimed blow ever arrived.
  `fleeBeforeEligibleBlow` is the same with `eligibleBlows === 0`.

Driver clone records an `allFights` ledger: EVERY `fieldFight` call,
any wave, any origin (expedition / world-tick / patrol / other per
the driver's `fightOrigin`), light row (seq, day, vid, mid, wave,
origin, outcome, rounds, gearTier, `leadShieldFires`, `leadShield`
counters, shield voice lines). `w4dmgFights` rich rows also carry
`leadShield`. Analyzer reports fires + denominators split by scope:
all / expedition wave-4+ (the priced pool) / wave<4 (must be 0
fires) / non-expedition wave-4+ (disclosed, not counted toward bars).
OFF byte-identical claim, stated precisely: outcome, log, and RNG
stream identical with `LEADSHIELD=0`/unset; the record gains
record-only counters in both legs, which no engine code reads.

(c) **Conjunction-sized pilot** (§3 sizing math).

## 3. Design + sizing math

- **Pilot: 24 paired seeds, 116001–116024.** Sizing from the pooled
  rate, not the 8-seed default (§14b pool sizing; coordinator floor
  was 16): shape+wounded rows expected 24 × 14/64 = **5.25 rows**.
  The conjunction fraction is bounded below by the pooled death rows:
  5 of 14 shape+wounded rows were lead deaths beside healthy armed
  allies, i.e. ≥36% of shape rows provably received an eligible
  lead-aimed blow while ≤40 HP (the killing blow). At that floor,
  expected eligible rows ≥ 5.25 × 5/14 = **1.88 ≈ 2 fires** (a row can
  fire more than once, so fires ≥ eligible rows); non-death eligible
  blows were uncounted in the pooled corpora, so the true rate is
  above the floor. At 16 seeds the same floor gives 1.25 — below the
  expect-≥2 requirement — hence 24, not 16. Pilot GO bar is fires ≥2
  (expedition wave-4+ scope, §4), matching the sized expectation.
- **Confirm: fresh 16 paired seeds, 116101–116116, only on pilot
  GO** (§9 kill rule: no confirm spend on an invisible effect).
  Confirm bars judged on **pooled pilot+confirm (40 paired seeds)**,
  with confirm-only numbers reported beside them. Pooling is frozen
  here, before any numbers: the pilot is conjunction-sized, not a
  throwaway sniff, and discarding 24 paired seeds to judge on 16
  would re-create the predecessor's under-powering. The fresh confirm
  band still guards against a pilot-band fluke via the pooled bars
  plus the confirm-only direction report (not a separate bar).
- **Freshness check (recorded before running):** searched every
  `evidence/*/sim-*-prereg.md` (1,232 files) for any `\b116\d{3}\b`
  seed naming — zero hits; convergence tracker
  (`hidden_files/convergence-tracker.md`) and `sim-findings.md` —
  zero hits; all `evidence/*/*.md` (6,637 files, screens/extensions
  included) — one hit, `evidence/2026-10-25/sim-preserveact-b.md`,
  which is a kcal count (ON=116353), not a seed band. Bands
  116001–116024 and 116101–116116 are fresh; naming them here
  reserves both, including if the confirm never runs.
- Legs paired, identical seeds, competent policy verbatim
  (single-policy disclosed, as in all pooled pair bands), **150d
  death-aware horizon** (§10 reachability: wave-4/5, national;
  matches pooled bands; dead villages stop).
- Before leg (pair-only): `GEARACCESS=1 HOLDERLAUNCH=1
  LEADSHIELD=0` explicit. After leg (pair+shield):
  `GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=1` explicit.
  `CHAMPRESTRAINT` refused at `=1` by the driver, unset both legs.
- Substrate pins both legs, identical to leadshield prereg §3 /
  pairpool driver: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
  PARTYSTART=1`. Driver-enforced refusals inherited (REALARMOR,
  HYPOFLOOR, PINQUAD, ALLYSLOT3, DMGPIN, FLEEGUARD, FLEEREPAIR3,
  DOORFLEE2, FIELDCAPDMG/RAGEFREE/FREESTRIKE off/unset).
  COUNTER_ANSWER/VETVOICE unpinned at master defaults both legs.
- Instruments clone-extended from leadshield driver/analyzer/
  panel-builder; metric definitions inherited from
  `analyze-standing199-b.js` unchanged (lead deaths = fought
  expedition wave-4+ `vDie` rows; kills likewise), plus the §2(b)
  denominator reads from `allFights` and ally downs as before.
- Encounter-gear staging for proofs (Steve 2026-11-13): geared party
  fixture (wounded tier-1 lead in encounter kit + tier-3 ally +
  third, geared scholar present), never a fresh un-geared solo.

## 4. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot gate, seeds 116001–116024 both legs, judged before any confirm
spend. Δ = shield − pair-only. Fires counted in expedition wave-4+
scope unless stated:

- **P-FIRES:** expedition wave-4+ shield fires ≥ 2.
- **P-GATE:** wave<4 fires = 0 in BOTH legs, all origins (the
  wave-gate holding in corpus, not just in proof); before-leg fires
  = 0 everywhere.
- **P-LEAD:** lead deaths Δ ≤ 0.
- **P-KILLS:** w4+ kills Δ ≥ −4.

Pilot fail → stop, evidence as killed-at-pilot / insufficient-data
with the conjunction denominators as the priced result, no confirm.
Pilot pass → confirm band both legs, judged pooled (40).

Confirm bars (pooled 40 paired seeds; predecessor 16-seed bars scaled
×2.5 where counts, rate bars unscaled):

- **P-LEAD (primary):** lead deaths Δ ≤ −1 pooled (at least one lead
  saved). Price-rate honesty: the pooled G-LEAD repair needs
  ≥3 saved/64 = ≥1.88/40, so Δ=−1 does NOT close the price; GO means
  protection direction + contact are proven and the arm is ready for
  a pooled re-judge of pair+shield under pairpool's frozen rule —
  exactly the predecessor's GO definition. The saved-per-64 rate is
  reported either way.
- **INSUFFICIENT-DATA (pre-registered, not a re-score):** if
  pair-only lead deaths = 0 pooled, or expedition wave-4+ shield
  fires < 3 pooled, verdict is INSUFFICIENT-DATA (the shape never
  staged enough to judge), never GO.
- **G-LEAD:** lead deaths Δ ≤ 0 pooled (guardrail floor).
- **G-KILLS:** w4+ kills Δ ≥ −7 AND kill seeds Δ ≥ −5 AND any-tier
  seeds Δ ≥ −5.
- **G-VILLAGES:** villages lost Δ ≤ +5.
- **G-DEATHS:** villager+person deaths/100d Δ ≤ +2.0 (vp definition,
  pooled from raw counts).
- **G-ALLY:** ally downs Δ ≤ +5 (protection must not simply move the
  death onto the ally at scale).
- **G-GATE:** wave<4 fires = 0 both legs pooled; before-leg fires
  = 0 everywhere pooled.
- **W0:** national/wins shield ≥ pair-only; wave-5 reach Δ ≥ −5;
  median survival Δ ≥ −10d. Table: not observed in this corpus shape
  (no per-seed field, as in pairpool) — reported not-observed, never
  imputed.
- **Validity:** exact seed sets per band, env labels exact
  (`leadshieldEnv` 0/1, pair envs 1/1), arm label exact, 0 instrument
  errors, CHAMPRESTRAINT off everywhere, `allFights` present on every
  file, expedition wave-4+ fires from `allFights` equal the
  `w4dmgFights` sum, after-leg expedition wave-4+ eligibleBlows =
  fires there. Validity failure = INVALID, never a quiet NO-GO.

GO = pilot pass + every pooled bar + not insufficient. GO does NOT
flip any default in this arm. NO-GO / pilot-NO-GO leaves all three
levers env-gated OFF; the wave-gate + counting still land as the
instrument fix (they change no OFF behavior), with the verdict
stated plainly.

Scale wall reported every stage: national / table (not observed) /
wins, wave-4 and wave-5 unlocks, median survival, villages lost,
max standing.

## 5. Proof plan (pre- AND post-corpus)

`scripts/test-leadshield2-b.js`, encounter-gear staged as §3:
wave-4 wounded tier-1 lead + tier>1 healthier ally → interpose fires,
voiced once, blow lands on ally through ally armor, counters agree
(fires = eligibleBlows on that fight, shapeWounded true);
**wave-3 inert leg** — identical staging against a wave-3 monster
with `LEADSHIELD=1` over ≥20 rng seeds: fires = 0 and no shield voice
every seed, while denominators still count (shape/aimed/eligible
>0 somewhere across the seeds, proving the counter sees what the
gate refuses); **OFF byte-identical leg** — `LEADSHIELD=0` and unset
and off-after-on, same rng seed: outcome, rounds, taken/dealt, and
log byte-identical; tier-1 ally / equal-tier lead inert; boundary
lead HP exactly 40 eligible; flee-before-blow fixture if stageable
deterministically (else analyzer fixture covers the derivation);
analyzer verdict fixtures (each pilot/pooled bar pass/fail in
isolation, insufficient clauses, gate bar). Analyzer `--selftest`.
Balanced panel (§15) clone-extended builder on the judged seeds
(pilot 24 if killed at pilot, pooled 40 if confirm runs), compare
`.md` attached — panel is instrument, frozen bars are judge.
Telemetry: `node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current '<per-seed-evidence-glob>' --metrics
national,table,wins,exiled` — recorder-refusal expected as in every
pair band, reported as-is, baseline not rolled. Sense-test: read
shield voice lines and a sample of shape-row fight logs for meaning,
not just counts.

Convergence entering: converging (pair cost localized to one named
shape; predecessor kill was scope/sizing, this arm prices contact
honestly before judging protection).
