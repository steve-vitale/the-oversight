# sim-corpseflip-b — prereg (single-lever CORPSEGEAR default-ON flip pricing)

Run `fleshout-loop-b-20261205T1630Z`, Loop B, axis winnability-chain,
arm 1 sim-corpseflip-b. Base master `c7ee288a1` (sim-grantvoice-b
merged). Worktree `~/workspace/worktrees/sim-fleestay-b`, branch
`sim-corpseflip-b` created from current HEAD `c7ee288a1` inside this
tree. Canon read first (`docs/CANON.md`), then
`sim-fliprejudge-b-prereg.md` + `sim-fliprejudge-b.md`,
`sim-corpsegear-b.md`, `sim-grantvoice-b.md`,
`docs/MEASUREMENT.md` §§9–15. No canon doc covers corpse-gear taking
(stated in predecessors); this arm invents no canon.

## 1. Why single-lever, and what is NOT being done

The combined flip (CORPSEGEAR default ON + FLEESTAY default narrow)
was refused twice: sim-flipconfirm-b PILOT-NO-GO on a metric-broken
primary (w4+ monster-death kills Δ −3 while expedition vKill rose),
then sim-fliprejudge-b PILOT-NO-GO on absolute guardrails (corrected
primary expedition w4+ vKill 4→6 Δ+2 passed; lead deaths Δ+5 vs bar
+1, vp/100d Δ+1.03 vs bar +1.0; takes 19, narrow fires 10
scope-clean). Both reverts restored defaults OFF, opt-ins unchanged.
CORPSEGEAR alone is GO-priced as an opt-in (corpsegear pooled 16:
42 takes, holder-days +511, corpse-days −969, w4+ kills +4, lead −3,
lost +1). Tracker next blank (1): price CORPSEGEAR alone as the
default on a fresh prereg — or accept opt-in settled. This arm is
that pricing. It is NOT a third re-judge of the combination, NOT a
re-score of bands 123101–123116 / 123301–123316 (those NO-GOs stand;
their unrun confirms stay reserved), and FLEESTAY is not flipped,
not priced, and held OFF in both legs.

## 2. Build (frozen shape)

- `CORPSEGEAR`: on unless `CORPSEGEAR=0` (`src/js/villager-build.js`
  step 3c otherwise unchanged; unset/`1`/browser = on; `=0` opt-out
  restores pre-flip off byte-identity).
- `FLEESTAY`: unchanged, default OFF (opt-ins `narrow`/`1` untouched;
  pinned `=0` in both legs for this pricing, §3).
- [needs-eyes] on the flip build commit (player-visible default).

Instruments clone-adapted from fliprejudge, old ones unbroken:
`scripts/corpseflip-field-driver-b.js`,
`scripts/analyze-corpseflip-b.js` (+`--selftest`),
`scripts/build-corpseflip-b-panels.js`, proof
`scripts/test-corpseflip-b.js`. Driver refusals enforce env exactness
(§3): before `CORPSEGEAR=0` exact; after CORPSEGEAR UNSET (unset is
the treatment, env label null); `FLEESTAY=0` exact both legs;
GRANTVOICE/SITVERB/COURT_ANSWER/GEARVOICE unset both legs;
LEADSHIELD=0 explicit; substrate pins both legs; off/unset list as
fliprejudge.

Inherited proofs `test-corpsegear-b.js`, `test-grantvoice-b.js`,
`test-gearvoice-b.js` run pre- and post-corpus. Where the flip
changes an env assumption (unset now ON), pin env explicitly in the
test rather than weakening assertions; every such edit disclosed in
evidence. Encounter-gear staging for proofs (Steve 2026-11-13):
geared-party / haven-corpse tier>1 fixtures from the inherited
proofs, never fresh un-geared solo.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 124101–124108. Confirm: fresh 8 paired
  124109–124116, only on pilot GO. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside, never
  judged instead.
- **Freshness:** band 124101–124116 verified 2026-12-05 by this
  worker before naming: grep `\b1241(0[1-9]|1[0-6])\b` over all
  `evidence/*/sim-*-prereg.md`, goal
  `hidden_files/convergence-tracker.md` + `sim-findings.md` → 0 hits;
  no `perseed-*1241*` dirs under `evidence/`. Naming 124101–124116
  here reserves the band, including if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10), **win-truncated
  stated**: with SITVERB+COURT_ANSWER default ON games end ~d90 by
  win; 120d keeps a tail past the win point, exposure ends at
  win/loss in both legs alike.
- Substrate pins identical both legs, exactly fliprejudge prereg §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus
  SITVERB/COURT_ANSWER/GEARVOICE unset (default ON both legs),
  COUNTER_ANSWER unset (recorded), and off/unset
  REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/ALLYSLOT3/DMGPIN/
  FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/FREESTRIKE/
  CHAMPRESTRAINT as fliprejudge.
- **`FLEESTAY=0` in BOTH legs** (isolate the single lever; stay
  fires must be 0 both legs — any fire is a validity failure).
- **`GRANTVOICE` UNSET in both legs, disclosed:** grantvoice landed
  default ON at base `c7ee288a1`; the shipped game includes it, so
  it is NOT pinned `=0` (that pin was fliprejudge's sibling-isolation
  while grantvoice was in flight). Same both legs, env label null
  recorded per corpus file and checked in validity.
- **Sole variable:** before `CORPSEGEAR=0`, after CORPSEGEAR unset.

## 4. Primary definition + pricing

**Primary metric: expedition wave-4+ vKill Δ** — fought expedition
rows at wave ≥4 with outcome `vKill` (fliprejudge corrected primary,
unchanged instrument), Δ = default-on − opted-out. **Eligible
conversion share and w4+ monster-death kills reported beside it,
never judged** (fliprejudge §4 rationale carried: eligible
denominator thin at pilot n; monster-death kills ~95% outside lever
scope). Mechanism co-primary: corpse takes actually fire under the
default (a flip that doesn't fire in the wild is decoration).
Holder-days / haven corpse-days reported both legs (corpsegear C2
descriptive here, NOT a second primary and not a rescue metric).

**Pricing: ABSOLUTE** (fliprejudge §4, carried at least as tight for
the single lever). Lead/lost/vp guardrails are absolute deltas over
the band; per-take / per-conversion prices are descriptive only and
cannot rescue a breach. Lead deaths = deaths player=true
(corpsegear definition; expedition vDie reported beside). vp deaths
= kind villager|person per 100 game-days pooled (NOT all-deaths).
Villages lost = villageLost. Panel communityLost from the balanced
panel (§15), instrument only except its frozen pooled bar below.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 124101–124108, judged before confirm spend:

- **INSUFFICIENT-DATA (pilot):** before-leg corpse pool staged
  (maxCorpseTier ≥1) on <4/8 seeds ⇒ pool never staged; verdict
  INSUFFICIENT-DATA, no confirm.
- **P-MECH:** after corpse takes ≥8 AND take lines = takes AND
  before takes = 0 (tele and lines) AND ≤1 take per seed-day.
- **P-KILLS (primary):** expedition wave-4+ vKill Δ ≥ 0.
  Conversion share + w4+ monster-death kills reported beside.
- **P-GUARD (absolute):** lead Δ ≤ +1; villages lost Δ ≤ +1;
  vp deaths/100d Δ ≤ +1.0.
- **P-SENSE:** verbatim corpse-take grief lines read as people
  (dead named, no tier numbers; 6-shape rotation from grantvoice —
  consecutive-day same-taker repeats named); robotic repetition
  named. Failure = NO-GO even if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **MECH:** takes ≥16, lines = takes, before 0, ≤1/seed-day.
- **KILLS (primary):** expedition wave-4+ vKill Δ ≥ +2 pooled.
  Conversion share + w4+ monster-death kills reported beside.
- **GUARD (absolute):** lead Δ ≤ +1 pooled; villages lost
  Δ ≤ +1 pooled; vp deaths/100d Δ ≤ +1.0 pooled; panel
  communityLost Δ ≤ +0.125 pooled.
- **W0:** wins Δ ≥ −1 pooled; national / wave-5 / median survival
  reported both legs (national after < before named loudly in
  evidence; table reported as observed/not).
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact (before
  `corpsegearEnv='0'`, after null, `fleestayEnv='0'` both legs,
  `grantvoiceEnv` null both legs, GEARACCESS/HOLDERLAUNCH pair 1/1,
  leadshield `0`, SITVERB/COURT_ANSWER/GEARVOICE unset), arm
  `corpseflip-b` exact, 0 instrument errors, `allFights` every
  file, stay fires = 0 both legs (FLEESTAY=0), eligible outcomes
  sum to eligibleRows. Validity failure = INVALID, never a quiet
  NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ flip stands, CORPSEGEAR
default ON lands. NO-GO / INSUFFICIENT / killed-at-pilot ⇒ revert
the flip in a follow-up commit on this branch (default back OFF,
opt-in `CORPSEGEAR=1` unchanged), evidence-only landing. Either way
evidence lands. Kill taxonomy (§14a) classified in evidence on any
kill. Scale wall every stage: national/table/wins, wave-4/5, median
survival, lost, max standing, both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-corpseflip-b.js`: default-on behavior (unset corpse
take fires + equips + voiced, geared-party/haven-corpse tier>1
fixture), `CORPSEGEAR=0` byte-identity vs pre-flip off (outcome+log
identical), explicit `CORPSEGEAR=1` unchanged, FLEESTAY default
still off (unset stay inert), driver refusals (after leg with
CORPSEGEAR set; either leg without `FLEESTAY=0`; either leg with
GRANTVOICE set). Analyzer `--selftest` (each bar pass/fail on the
primary, insufficient; conversion/w4+-monster-death Δ moving
against the verdict does not change it). Inherited proofs above.
Balanced panel (§15) on judged seeds, compare `.md` attached in
`evidence/2026-12-05/`. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected,
reported as-is, baseline never re-seeded. Sense-test: take lines
verbatim from corpus; who thrived, who died, why. Metric review
section mandatory in evidence.

Convergence entering: converging — lever GO-priced singly as opt-in,
combined flip killed-at-pilot twice; this arm prices the single
default once, then the flip stands or opt-in is settled.
