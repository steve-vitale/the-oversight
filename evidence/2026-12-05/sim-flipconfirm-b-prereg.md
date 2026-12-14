# sim-flipconfirm-b — prereg (combined flip confirm: CORPSEGEAR + FLEESTAY=narrow defaults ON)

Run `fleshout-loop-b-20261205T1330Z`, Loop B, axis winnability-chain,
arm sim-flipconfirm-b. Base master `61760ad42`. Branch
`sim-flipconfirm-b` in worktree `~/workspace/worktrees/sim-fleestay-b`.
Canon read first (`docs/CANON.md`), then `sim-corpsegear-b.md` +
`sim-narrowstay-b.md` + both preregs, `docs/MEASUREMENT.md` §§9–15.
No canon doc covers corpse-gear taking or the flee stay-decision
(stated in both prior preregs); this arm invents no canon — it flips
two already-built, already-priced levers to default ON and measures
the combination on a fresh band before the flip is allowed to stand.

## 1. Blank / why combined

CORPSEGEAR (corpse-gear taking) GO pooled 16: 42 takes, holder-days
+511, w4+ kills +4, lead −3, lost +1, wins −1, default OFF, flip
candidate. FLEESTAY=narrow (leader-margin ≥2.0 stay) GO pooled 40:
conversion 31.6%→80.0%, eligible kills +10, fires 56 scope-clean,
lead −1, lost +1, wins −1, default OFF, flip candidate; broad
`FLEESTAY=1` refused as default (fleestay/fleestay2 NO-GOs stand).
Neither arm measured the two together: corpse gear puts tier>1
weapons in more hands (the stay gate requires a tier>1 weapon in the
party), and staying converts more wave-4/5 fights (more veteran
corpses, more stranded gear). Interaction could compound either way
— more kills, or more armed hands taking more fights and dying.
Flip decision owed for both; this arm prices the combined flip once.

## 2. Build (frozen shape)

Flip BOTH defaults ON, opt-outs preserved, no other behavior change:

- `CORPSEGEAR`: on unless `CORPSEGEAR=0` (GEARVOICE idiom:
  `process.env.CORPSEGEAR === '0'` opts out; browser/unset = on).
  `CORPSEGEAR=1` still on. Step 3c in `villagerGearDay()`
  (`src/js/villager-build.js`) otherwise unchanged.
- `FLEESTAY`: narrow by default. `FLEESTAY=0` = off (opt-out),
  `FLEESTAY=1` = broad (still available, refused as default),
  unset / `narrow` / any other value = narrow (leader-margin ≥2.0
  gate in `src/js/fieldFights.js` morale site, otherwise unchanged;
  counters record-only, broad eligible denominator unchanged, voice
  line retained verbatim).
- [needs-eyes] on the flip commit (player-visible default behavior).

Instruments clone-adapted, old ones unbroken:
`scripts/flipconfirm-field-driver-b.js` (clone of narrowstay driver
+ corpse-take recorders from corpsegear driver: tele `villager_gear`
via=corpse takes + take-line say capture; gearDaily holder/corpse
snapshot already in the narrowstay driver), `scripts/analyze-flipconfirm-b.js`
(+`--selftest`; narrowstay scopes/conversion + corpsegear
takes/holder-days/corpse-days/w4+ monster-death kills),
`scripts/build-flipconfirm-b-panels.js`, proof
`scripts/test-flipconfirm-b.js`. Driver refusals: substrate pins
both legs (§3); before leg `CORPSEGEAR=0 FLEESTAY=0` exact
(both opted out); after leg BOTH UNSET (the default-on leg — unset
is the treatment, env labels must read null); SITVERB/COURT_ANSWER/
GEARVOICE unset both legs (default ON); COUNTER_ANSWER unset
(recorded); LEADSHIELD=0 explicit; REALARMOR/FLEEGUARD/HYPOFLOOR/
PINQUAD/ALLYSLOT3/DMGPIN/FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/
RAGEFREE/FREESTRIKE/CHAMPRESTRAINT off/unset as narrowstay.

Inherited proofs `test-corpsegear-b.js`, `test-narrowstay-b.js`,
`test-fleestay-b.js`, `test-gearvoice-b.js` run pre- and post-corpus.
Where the flip legitimately changes an env assumption (unset now
means ON), pin env explicitly in the test rather than weakening
assertions; every such test edit disclosed in evidence.

## 3. Design + sizing

- **Pilot: 8 paired seeds 123101–123108. Confirm: fresh 8 paired
  123109–123116, only on pilot GO. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside, never
  judged instead.
- **Freshness:** 123101–123116 grepped 2026-12-05 by this worker:
  0 hits for `\b1231(0[1-9]|1[0-6])\b` and 0 hits for any
  `\b1231[0-9][0-9]\b` over all `evidence/*/sim-*-prereg.md`,
  goal `hidden_files/convergence-tracker.md` + `sim-findings.md`,
  and no `perseed-*1231*` / `*1231*` dirs under `evidence/`.
  Naming 123101–123116 here reserves the band, including if
  confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10), **win-truncated
  stated**: corpsegear metric review — with SITVERB+COURT_ANSWER
  default ON games end ~d90 by win; 120d keeps a tail past the win
  point, exposure ends at win/loss in both legs alike.
- Substrate pins identical both legs, exactly narrowstay prereg §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`. Sole variable: the
  two flips (before `CORPSEGEAR=0 FLEESTAY=0`, after both unset).
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures from the inherited proofs (tier>1 in party,
  hatchet+hide lead; haven corpse with tier>1 weapon), never fresh
  un-geared solo.

## 4. Primary definition + pricing

**Primary metric: pooled w4+ kills Δ** (monster deaths whose
monsters.json wave ≥4, corpsegear definition; expedition wave-4+
vKill total reported beside). Δ = default-on − both-opted-out.
Mechanism co-primary: corpse takes + narrow fires actually fire
under defaults (a flip that doesn't fire in the wild is decoration).
**Pricing: ABSOLUTE** deltas over the band (both predecessor arms);
per-take/per-fire prices descriptive only, cannot rescue a breach.
Lead deaths = deaths player=true (corpsegear definition; expedition
vDie reported beside). vp deaths = kind villager|person per 100
game-days pooled (NOT all-deaths). Villages lost = villageLost.
Panel communityLost from the balanced panel (§15), instrument only.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 123101–123108, judged before confirm spend:

- **INSUFFICIENT-DATA (pilot):** before-leg corpse pool staged
  (maxCorpseTier ≥1) on <4/8 seeds OR before-leg eligibleRows = 0
  ⇒ pool never staged; verdict INSUFFICIENT-DATA, no confirm.
- **P-MECH:** after corpse takes ≥8 AND take lines = takes AND
  before takes = 0 (tele and lines) AND ≤1 take per seed-day;
  after expedition wave-4+ narrow fires ≥3 on ≥2 seeds,
  narrowChecks ≥ fires, fires ≤ eligibleChecks.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); before-leg fires = 0 everywhere.
- **P-KILLS:** w4+ kills Δ ≥ 0.
- **P-GUARD:** lead Δ ≤ +1; villages lost Δ ≤ +1;
  vp deaths/100d Δ ≤ +1.0.
- **P-SENSE:** verbatim corpse-take grief lines + stay lines read
  as people (dead named, no tier numbers; stay line names lead +
  monster phrase); robotic repetition named. Failure = NO-GO even
  if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **MECH:** takes ≥16, lines = takes, before 0, ≤1/seed-day;
  narrow fires ≥5 expedition wave-4+, scope-clean (P-GATE pooled).
- **KILLS (primary):** w4+ kills Δ ≥ +2 pooled.
- **GUARD:** lead Δ ≤ +1 pooled; villages lost Δ ≤ +1 pooled;
  vp deaths/100d Δ ≤ +1.0 pooled; panel communityLost
  Δ ≤ +0.125 pooled.
- **W0:** wins Δ ≥ −1 pooled; national / wave-5 / median survival
  reported both legs (national after < before named loudly in
  evidence; table reported as observed/not).
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact (before
  `corpsegearEnv='0' fleestayEnv='0'`, after both null, pair 1/1,
  leadshield `0`, SITVERB/COURT_ANSWER unset), arm
  `flipconfirm-b` exact, 0 instrument errors, `allFights` every
  file, expW4 fires `allFights` = `w4dmgFights` sum, narrowChecks
  ≥ fires after leg, eligible outcomes sum to eligibleRows.
  Validity failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ flip commits stand,
defaults ON. NO-GO / INSUFFICIENT / killed-at-pilot ⇒ revert the
flip in a follow-up commit on this branch (defaults back OFF,
opt-in env restored), evidence-only landing. Either way evidence
lands. Kill taxonomy (§14a) classified in evidence on any kill.
Scale wall every stage: national/table/wins, wave-4/5, median
survival, lost, max standing, both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-flipconfirm-b.js`: default-on behavior both levers
(unset corpse take fires + equips + voiced; unset narrow stay
fires voiced once, margin in [1.25,2) inert under default),
opt-outs restore off byte-identity (`CORPSEGEAR=0` / `FLEESTAY=0`
outcome+log identical to pre-flip off), broad `FLEESTAY=1`
unchanged (band fight fires broad, inert narrow/default), explicit
`CORPSEGEAR=1` / `FLEESTAY=narrow` unchanged. Analyzer
`--selftest` (each bar pass/fail, insufficient, gate). Inherited
proofs above. Balanced panel (§15) on judged seeds, compare `.md`
attached. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected,
reported as-is, baseline never re-seeded. Sense-test: take lines +
stay lines verbatim from corpus; who thrived, who died, why.

Convergence entering: converging — both levers priced singly,
this arm prices the combined default once, then flips or reverts.
