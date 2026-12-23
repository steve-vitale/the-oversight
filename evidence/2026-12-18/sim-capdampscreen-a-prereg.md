# CAPDAMP screen-then-pair — PREREG (arm sim-capdampscreen-a)

Run fleshout-20261218T1915Z, axis scale-onramp. Base
b5b2c4f25. Frozen BEFORE any screen sim. Canon:
docs/CANON.md + docs/TABLE.md (+ SYSTEM-VOICE grep: no
capstone-voice coverage); no canon doc covers capstone
voice wording/cap spend/damping — ground truth table.js.
Prior: evidence/2026-12-13/sim-capdamp{,16}-a{,-prereg}.md.
CAPDAMP (ceiling 6, 6th slot reserved last-gate, 4-day
min-gap non-empty voices, empty exempt; layered
CAPSPEND+CAPRESERVE+CAPDAMP=1) mechanism clean where
engaged; contact band-luck (control lag 57/46/42/2 across
four bands; 16-seed retest NO-GO substrate-missing).
Named successor (a): screen control-only wide pool for
long lesser windows, prereg paired on screened seeds.
This arm is exactly that. No src change expected; no
in-arm flip either way — GO earns a flip arm next run.

## Screen (frozen)

Pool 268101-268164 (64 seeds). Freshness, this worker,
whole-token: git grep -w over tracked *.md+*.js zero
hits; filenames zero; live claim names only ~268101+
range for this arm (sibling ~267101-116, playtest
265101-110/266101-108 untouched). One deep-json hit:
268144 as a numeric value in a Nov panel case (seed 9,
deathcleanup-panel-before) — value collision, not seed
use, disclosed; pool kept. Control-only: CAPSPEND=1,
CAPRESERVE/CAPDAMP unset, shipped-default substrate
exactly as capdamp16 driver (flipped flags unset=ON,
CAPVOICE/CAPVOICETRUTH unset=ON, other opt-ins =0 incl
SOLESHORT), competent, 150d death-aware win-truncated.
Lag = lag-corrected cap-material silence verbatim from
capdamp (second-dawn counting, transition grace,
empty-blocker subset).

SELECTION RULE (frozen, seed order, no ranking):
selected iff control lagDays >= 3 AND emptyLagDays >= 1.
Defense: 8 selected then guarantee pooled contact
silence terms (lag >= 24, empty >= 8) by construction —
contact stops being band luck; per-seed bar is a real
multi-day last-gate silence, not a 1-day blip. Lesser/
cap-state window days reported per seed, not a term.
If selected < 8: that IS the verdict (substrate
incidence selected/64 + pool size needed at observed
rate); no silent pool extension, no paired corpus.
If selected >= 8: paired pilot = first 8 selected.
Extension to 16 (next 8 selected) ONLY if selected
>= 16 AND pilot verdict GO under bars below; final
verdict then pooled 16 (scale=2 bars). Pilot NO-GO =
final NO-GO, extension unspent. Selected 8-15 + pilot
GO = GO at 8.

## Paired corpus (frozen; seeds named in paired prereg)

Three legs identical screened seeds, competent, 150d,
substrate as screen: control CAPSPEND=1 / mid
+CAPRESERVE=1 (CAPDAMP off) / treatment +CAPDAMP=1
(sole delta vs mid). Screen control files are NOT
reused as the paired control leg (fresh rerun; identity
with screen reported). Selection disclosed everywhere
incl panel — screened seeds are long-lesser-window
villages by construction; wall numbers are NOT organic
rates. Successor metric fixes: last-gate reached =
deliverable+zero-blockers in the pre-voice DAWN snapshot
(driver dawnCapStates), not census (census reported);
treatment lag total <= max(4, control lag/2) absolute
floor so bounded deferral cannot fail vs near-zero
control.

## Bars (binding §14; scale 1 = 8 seeds, 2 = 16)

GATE: corpus complete, errors 0, flags exact per leg,
stack fires (initStamps+sweeps+launches > 0 each leg).
CONTACT: control lag >= 24 AND empty-lag >= 8 AND
(treatment damped dawns >= 2*scale OR mid max
utterances/seed >= 7).
PRIMARY: treatment empty-lag = 0; max lag/seed <= 4;
lag total <= max(4, control/2); numeric-spend = 0;
truth 100%; utterances >= 3*scale; blocker-contact
>= 2; last-gate voiced on every treatment seed
reaching it at dawn.
SPAM (treatment): max <= 6/seed; consecutive <= 1/seed;
same-sig re-voices <= 1/seed; min-gap violations = 0.
IDENTITY: per-seed all legs identical won/national/
sat/full/fullEver/deedMet/faced5/wave5/lost/gameDays/
personDeaths/totalDeaths (voice-only).
GUARDRAILS vs control: national/wins/sat/full/wave5
>= control-1; people <= ceil(1.10x); median >= -5;
lost <= +1; max blockers <= 5; max line <= 700.
GO = all. NO-GO classify §14a, name successor, screened
seeds not re-run for a friendlier verdict. Sense-read
every treatment line: truth, timeliness, near-dupes,
metronome cadence; stale/false deferred = sense fail.

## Panel / proof / evidence

§15 balance-panel before (CAPSPEND+CAPRESERVE=1) /
after (+CAPDAMP=1), competent, pilot 8 screened seeds,
150d, substrate env, CAPDAMP declared intervention;
compare .md attached, screened selection disclosed.
Panel blind to voice; bars judge. Telemetry-check vs
scale-wall baseline on treatment corpus, refusal/LOUD
verbatim, baseline not rolled. Proof
scripts/test-sim-capdampscreen-a.js: capdamp16 proof
cloned + selection/dawn/floor broken controls (short-
window fixture selects nothing; census-only last-gate
not reached-at-dawn). Instruments cloned capdampscreen
driver/analyzer/screen; driver adds dawnCapStates only.
Evidence evidence/2026-12-18/sim-capdampscreen-a.md:
screen incidence, verdict vs bars, wall numbers
(screened, labeled), voice all legs, sense-read,
village assessment, metric review, findings lines.
