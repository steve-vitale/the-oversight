# CAP voice stack flip — PREREG (arm sim-capflip-a)

Run fleshout-20261219T0015Z, axis scale-onramp. Base
24099304a. Frozen BEFORE any sim. Canon: docs/CANON.md
+ docs/TABLE.md + MEASUREMENT §§9-12,14-15 read; no
canon doc covers cap voice spend/damping (TABLE.md has
no cap-voice section; prior arms same finding) —
ground truth src/js/table.js. Flip earned by
sim-capdamp124-a GO (evidence/2026-12-18/
sim-capdamp124-a.md + prereg read fully): CAPRESERVE
does most silence repair (mid lag 1, empty 0, min-gap
viol 8), CAPDAMP buys cadence (min-gap 8->0, lag 1->13
bounded, empty 0, last-gate 7/7). No flip taken in-arm;
this is the flip arm. This arm verifies the flip
DELIVERS the proven treatment under shipped defaults —
it does not re-judge the mechanism.

## Flip semantics (frozen)

_capSpendOn/_capReserveOn/_capDampOn in src/js/table.js
flip from opt-in (=1 required) to shipped default ON:
each gate is ON unless its env var is explicitly '0'
(=1 or any other value = ON). Layering preserved via
opt-outs: DAMP requires RESERVE requires SPEND, so
CAPSPEND=0 silences the whole stack to exact shipped-
old (cap-3, exact-blocker stamp key), CAPRESERVE=0 =
exact CAPSPEND-only, CAPDAMP=0 = exact CAPRESERVE.
Browser (no process) = ON — the player hears it; that
is the point. CAPVOICE=0 still silences all cap voice.
Proof pins: unset=on (all three + behavior), =0 exact
per layer, layering, CAPVOICE=0. No other src change;
no monster stat, price, gate, or standing change.

## Legs (both: competent, 150d death-aware, substrate
## exactly as capdamp124 driver — flipped flags unset,
## other opt-ins =0 incl SOLESHORT, CAPVOICE/
## CAPVOICETRUTH unset shipped ON)

Control = CAPSPEND=0 + CAPRESERVE=0 + CAPDAMP=0
(exact shipped-old). Treatment = all three UNSET (new
shipped defaults; sole delta vs control is the flip).
Driver/analyzer cloned from capdamp124 patterns
(capflip-driver/analyze-20261218.js); lag/empty/spam/
truth metrics verbatim (lag-corrected second-dawn,
dawn-snapshot last-gate, truth classifier).

Leg 1 inherited-contact paired: capdamp124 selected
first-8 seeds 271101,271129,271154,271176,271177,
271183,271184,271187 (screened long-lesser-window
villages, disclosed; wall numbers NOT organic rates).
Bars (all binding §14): treatment empty-lag = 0;
max lag/seed <= 4; min-gap violations = 0; spam caps
max utterances <= 6/seed, consecutive pairs <= 1/seed,
same-sig re-voices <= 1/seed; truth 100% of treatment
utterances; last-gate voiced on every treatment seed
reaching it at dawn; identity exact per seed on
won/national/sat/full/fullEver/deedMet/faced5/wave5/
lost/gameDays/personDeaths/totalDeaths (voice-only);
corpus complete, errors 0, flags exact per leg.

Leg 2 fresh organic pilot 8: seeds 276101-276108.
Freshness, this worker, whole-token: git grep -lwE
over tracked *.md+*.js = 0 files; filenames 0; *.json
2 files, both numeric-value collisions not seed use
(rotKcal 276101 in evidence/2026-10-14/
plentycost-sweep.json; nourishment 276101.09 in a
2026-11-28 panel case) — disclosed, band kept
(capdamp124 precedent). Avoids 265-275k bands; live
claims (fleshout-20261219T0015Z, fleshout-loop-b-
20261218T2330Z) name no seed bands, disjoint.
Bars: identity wall exact per seed (same fields);
spam caps as leg 1 (incl min-gap viol 0); truth 100%
(0 treatment utterances = vacuous pass, disclosed);
treatment empty-lag <= control empty-lag; people
deaths / median gameDays / lost flat vs control
(identity implies). Contact incidence ~9% priced
(17/188 pooled screens): thin or zero contact here is
pre-registered NOT a fail — contact is judged on the
inherited leg; spam/truth/identity are the organic
bars. No extension frozen either leg.

## Verdict rule

Both legs pass = GO: flip kept, committed
[needs-eyes] (voice change Steve should hear).
Any bar fails = NO-GO killed-at-pilot: src flip
reverted, evidence-only landing, no re-score (§14),
extension unspent (none frozen), classify §14a.

## Panel / telemetry / proof / evidence

§15 balance-panel before (all three =0) / after (all
three unset), competent, fresh pilot 8 seeds
276101-108, 150d, driver substrate env, CAPSPEND+
CAPRESERVE+CAPDAMP declared intervention; compare
.md/.json + panel.json.gz pair attached. Panel blind
to voice; bars judge. Telemetry-check vs scale-wall
baseline on inherited treatment corpus, verbatim,
baseline NOT rolled on recorder refusal. Proof
scripts/test-sim-capflip-a.js: flip gate form +
per-layer =0 exactness + analyzer broken controls.
Sense-test: read every treatment cap line both legs,
quote verdict. Evidence sim-capflip-a.md: verdict vs
each frozen bar, wall numbers both legs (organic vs
screened labeled), village assessment, metric review
(mandatory), findings lines for coordinator.
