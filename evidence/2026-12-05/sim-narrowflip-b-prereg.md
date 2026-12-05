# sim-narrowflip-b — prereg (FLEESTAY=narrow single-lever default flip pricing)

Run `fleshout-loop-b-20261205T1830Z`, Loop B, axis winnability-chain,
arm sim-narrowflip-b (1630Z next blank #2). Base master `f01d36ffc`
(sim-stayvoice-b merged; CORPSEGEAR default ON, STAYVOICE
default-on-inside-narrow). Worktree
`~/workspace/worktrees/sim-fleestay-b`, branch `sim-narrowflip-b`
created from current HEAD `f01d36ffc` inside this tree. Canon read
first (`docs/CANON.md`), then `docs/MONSTER-WAVES.md` (wave law;
no flee/morale stay-decision canon — nearest PARTY/CONVERSATIONS per
stayvoice prereg), `docs/MEASUREMENT.md` §§9–12, 14–15,
`sim-corpseflip-b.md` + prereg, `sim-narrowstay-b.md`,
`sim-stayvoice-b.md`. This arm invents no canon.

## 1. Why single-lever, and what is NOT being done

CORPSEGEAR flipped default ON alone: GO pooled (sim-corpseflip-b,
primary vKill 2→9, lead −6, vp −0.68). The combined
CORPSEGEAR+FLEESTAY=narrow flip was refused twice (flipconfirm
metric-broken; fliprejudge absolute guardrails lead +5, vp +1.03 —
price attributed to stay churn). Narrow stay alone was GO-priced as
an opt-in (sim-narrowstay-b: conversion 31.6%→80.0%, lead −1,
villages +1, wins −1 pooled 40) but never priced singly as a
DEFAULT on the current substrate (CORPSEGEAR default ON, STAYVOICE
default-on-inside-narrow). This arm prices exactly that. It is NOT
a re-score of any old NO-GO, NOT a third combined-flip judge, and
broad `FLEESTAY=1` stays refused scope, unpriced here.

## 2. Build (frozen shape)

- `FLEESTAY` defaults to narrow when unset (browser + node):
  unset = narrow; `FLEESTAY=0` = off (exact old default behavior);
  `FLEESTAY=narrow` = narrow; `FLEESTAY=1` = broad (unchanged).
  Single env read site `src/js/fieldFights.js` (~line 701–732);
  `src/js/villager-agency.js:1047` is a comment (expedition origin
  tag), no second read — verified by grep, all reads agree by
  construction. Any other value (e.g. garbage) = off, as today for
  non-`1`/`narrow` values except unset, which flips to narrow.
- `STAYVOICE` behavior unchanged (default ON inside narrow —
  now including default-narrow; `STAYVOICE=0` exact old line;
  broad keeps old line).
- [needs-eyes] on the flip build commit (player-visible default).

Instruments clone-adapted from stayvoice/corpseflip/narrowstay,
old ones unbroken: `scripts/narrowflip-field-driver-b.js`,
`scripts/analyze-narrowflip-b.js` (+`--selftest`),
`scripts/build-narrowflip-b-panels.js`, proof
`scripts/test-narrowflip-b.js`. Driver refusals enforce env
exactness (§3): before `FLEESTAY=0` exact; after FLEESTAY UNSET
(unset is the treatment, env label null);
CORPSEGEAR/STAYVOICE/GRANTVOICE unset both legs;
LEADSHIELD=0 explicit; substrate pins both legs; off/unset list as
corpseflip/stayvoice.

Inherited proofs `test-narrowstay-b.js`, `test-fleestay-b.js`,
`test-corpseflip-b.js`, `test-stayvoice-b.js` run pre- and
post-corpus. Where the flip changes an env assumption (unset now
narrow), pin env explicitly in the test rather than weakening
assertions; every such edit disclosed in evidence.
Encounter-gear staging for proofs (Steve 2026-11-13): geared-party
tier>1 fixtures from the inherited proofs, never fresh un-geared
solo.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 124301–124308. Confirm: fresh 8 paired
  124309–124316, only on pilot GO. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside, never
  judged instead.
- **Freshness:** band 124301–124316 verified 2026-12-05 by this
  worker before naming: grep `1243[0-9][0-9]` over all
  `evidence/*/sim-*-prereg.md`, goal
  `hidden_files/convergence-tracker.md` + `sim-findings.md`
  (forbidden/contaminated lists live there) → 0 hits (grep exit 1);
  no `perseed-*1243*` dirs under `evidence/`. Naming
  124301–124316 here reserves the band, including if confirm never
  runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10), **win-truncated
  stated**: games end ~d90 by win on this substrate; 120d keeps a
  tail past the win point, exposure ends at win/loss both legs.
- Substrate pins identical both legs, exactly corpseflip/stayvoice
  prereg §3: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
  PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus
  SITVERB/COURT_ANSWER/GEARVOICE unset (default ON both legs),
  COUNTER_ANSWER unset (recorded), and off/unset
  REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/ALLYSLOT3/DMGPIN/
  FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/FREESTRIKE/
  CHAMPRESTRAINT as corpseflip.
- **CORPSEGEAR UNSET both legs** (default ON landed, shipped game
  includes it — the substrate this default would ship into),
  **STAYVOICE UNSET both legs** (default-on-inside-narrow),
  **GRANTVOICE UNSET both legs** (default ON). Env labels null
  recorded per corpus file and checked in validity.
- **Sole variable:** before `FLEESTAY=0`, after FLEESTAY unset.

Pool sizing (§14b): stayvoice corpus on this substrate staged 18
voiced narrow fires / 20 eligible rows pooled 16 (pilot 5 fires/8);
narrowstay opt-in fired 56 pooled 40. Pilot bar fires ≥3 and
pooled ≥6 sit inside the staged pool, not above it.

## 4. Primary definition + pricing

**Primary metric: expedition wave-4+ vKill Δ** — fought expedition
rows at wave ≥4 with outcome `vKill` (fliprejudge/corpseflip
corrected primary, unchanged instrument), Δ = default-narrow −
opted-out. Eligible conversion share and w4+ monster-death kills
reported beside it, never judged. Mechanism co-primary: narrow
fires actually fire under the default, scope-clean (a flip that
doesn't fire in the wild is decoration; a fire outside expedition
wave-4+ scope is a scope leak).

**Pricing: ABSOLUTE** (fliprejudge §4 carried). Lead/lost/vp
guardrails are absolute deltas over the band; per-fire /
per-conversion prices descriptive only, cannot rescue a breach.
Lead deaths = deaths player=true (corpseflip definition;
expedition vDie reported beside). vp deaths = kind
villager|person per 100 game-days pooled (NOT all-deaths).
Villages lost = villageLost. Panel communityLost from the
balanced panel (§15), instrument only except its frozen pooled
bar below.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 124301–124308, judged before confirm spend:

- **INSUFFICIENT-DATA (pilot):** before-leg eligible rows <3/8
  seeds' corpus ⇒ narrow pool never staged; verdict
  INSUFFICIENT-DATA, no confirm.
- **P-MECH:** after expedition wave-4+ narrow fires ≥3 AND
  scope-clean (wave<4 fires = 0 and non-expedition wave-4+ fires
  = 0, both legs; before-leg fires = 0 everywhere) AND counters
  nest (narrowChecks ≥ fires, eligibleChecks ≥ fires).
- **P-KILLS (primary):** expedition wave-4+ vKill Δ ≥ 0.
  Conversion share + w4+ monster-death kills reported beside.
- **P-GUARD (absolute):** lead Δ ≤ +1; villages lost Δ ≤ +1;
  vp deaths/100d Δ ≤ +1.0.
- **P-SENSE:** verbatim stay-voice lines read as people and tell
  the truth about party wounds (wound-aware line vs recorded body
  state; clean-winning register only on clean parties); robotic
  repetition named. Failure = NO-GO even if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **MECH:** after expW4 narrow fires ≥6, scope-clean as P-MECH.
- **KILLS (primary):** expedition wave-4+ vKill Δ ≥ +2 pooled.
  Conversion share + w4+ monster-death kills reported beside.
- **GUARD (absolute):** lead Δ ≤ +1 pooled; villages lost
  Δ ≤ +1 pooled; vp deaths/100d Δ ≤ +1.0 pooled; panel
  communityLost Δ ≤ +0.125 pooled.
- **W0:** wins Δ ≥ −1 pooled; national / wave-4 / wave-5 /
  median survival / max standing reported both legs.
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact (before
  `fleestayEnv='0'`, after null, `corpsegearEnv` null both legs,
  `stayvoiceEnv` null both, `grantvoiceEnv` null both,
  GEARACCESS/HOLDERLAUNCH pair 1/1, leadshield `0`,
  SITVERB/COURT_ANSWER/GEARVOICE unset), arm `narrowflip-b`
  exact, 0 instrument errors, `allFights` every file, before-leg
  fires = 0, expW4 fires cross-ledger equal
  (allFights = w4dmgFights), eligible outcomes sum to
  eligibleRows. Validity failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ flip stands, FLEESTAY
default-narrow lands. NO-GO / INSUFFICIENT / killed-at-pilot ⇒
revert the default flip in a follow-up commit on this branch
(default back OFF, opt-in `FLEESTAY=narrow`/`1` exactly as
before), evidence/instruments-only landing. Either way evidence
lands. Kill taxonomy (§14a) classified in evidence on any kill.
Scale wall every stage: national/table/wins, wave-4/5, median
survival, lost, max standing, both legs.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-narrowflip-b.js`: flip semantics (unset narrow fires
in staged narrow shape + wound-aware voice; `=0` exact old
behavior byte-identity; `=narrow` unchanged; `=1` broad unchanged
incl. old voice line; STAYVOICE=0 inside default-narrow exact old
line; garbage value off), driver refusals (after leg with
FLEESTAY set; before leg without `FLEESTAY=0`; either leg with
CORPSEGEAR/STAYVOICE/GRANTVOICE set). Analyzer `--selftest` (each
bar pass/fail; conversion/w4+-monster-death Δ moving against the
verdict does not change it; scope leak fails mech). Inherited
proofs above. Balanced panel (§15) on judged seeds, compare `.md`
attached in `evidence/2026-12-05/`. Telemetry vs scale-wall
baseline (`national,table,wins,exiled`) — recorder-refusal
expected, reported as-is, baseline never re-seeded. Sense-test:
stay lines verbatim from corpus, wound state joined; who thrived,
who died, why. Metric review section mandatory in evidence
(placeholder: filled at judging, bars never re-scored).

Convergence entering: converging — narrow GO-priced as opt-in,
combined flip killed-at-pilot twice, corpse single flip GO; this
arm prices the narrow single default once, then the flip stands
or opt-in is settled.
