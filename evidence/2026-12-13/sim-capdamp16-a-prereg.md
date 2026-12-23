# CAPDAMP16 16-seed contact retest — PREREG (arm sim-capdamp16-a)

Run fleshout-20261213T0215Z Loop A, axis scale-onramp.
Base 7d22341e2 (rebased onto master before prereg; master
moved only journey r370 evidence/instruments, no src).
Frozen BEFORE any judged corpus sims. Canon read:
docs/CANON.md, docs/TABLE.md, docs/SYSTEM-VOICE.md,
docs/MEASUREMENT.md §§9-12,14-15, evidence/2026-12-13/
sim-capdamp-a{,-prereg}.md, evidence/2026-12-12/
sim-capreserve-a.md, sim-capspend-a.md. No canon doc
covers capstone voice wording/cap spend/damping; ground
truth src/js/table.js + TABLE.md. Territory table.js only
(no src change expected — CAPDAMP exists opt-in);
competent.js/villager-objectives.js (Loop B) and
win-plan.js/villager-agency.js (sibling seekflip) untouched.

## Why this arm (capdamp metric review successor)

CAPDAMP (ceiling 6, 6th slot reserved for last-gate,
4-day min-gap damping of non-empty-blocker voices,
empty-blocker gap-exempt, layered CAPSPEND+CAPRESERVE+
CAPDAMP all =1) was NO-GO killed-at-pilot on ONE term:
contact seed-count. Control lag-corrected silence was
42 days (bar >=12) but on 1 seed (bar >=2). Every
treatment term passed (lag 3 bounded, empty-lag 0,
damped dawns 3, spam max 4 consec 0 vs mid consec 1,
truth 10/10, last-gate 1/1 vs control 0/1, identity
exact, wall flat). Defect breadth across three bands:
capspend 4/8 seeds, capreserve 2/8, capdamp 1/8 — a
long-tail-per-seed phenomenon (one village's long lesser
window carries tens of lag days). An 8-seed pilot with a
seed-count contact term measures band luck, not defect
presence. Successor named there: 16-seed pilot outright
(pooled terms as pilot gate) on a fresh band, contact
sized to the phenomenon, mid leg + damped-dawn contact
kept. This arm is exactly that; design unchanged.

## Contact bar — defended call (binding)

Contact = lag-total + empty-lag presence/depth, NO
seed-count term. Defense: the decision-relevant harm is
depth of silence in the village that suffers it (42 days
without hearing delivery was the last gate), and breadth
is known band-luck (1/8, 2/8, 4/8). But total alone could
pass on non-empty-blocker lag the reserve slot does not
target, so empty-blocker (last-gate/short-empty) lag must
itself show depth: control lag total >= 24 (capdamp
pooled x2 of pilot 12) AND control empty-blocker lag
>= 8 days (a week-plus of last-gate silence somewhere;
historical empty/total shapes: capdamp 42/42, capspend
silence all last-gate). Damping contact kept verbatim
pooled: treatment damped dawns >= 4 OR mid max
utterances/seed >= 7 (undamped spam present to damp).
Contact failure = substrate-insufficient: NO-GO,
classify SUBSTRATE-MISSING, never concept-dead, band
not re-run.

## Substrate / seeds / horizon (frozen)

THREE legs, identical seeds, competent only, shipped
defaults exactly as capdamp driver (flipped flags UNSET
= ON: W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/
HOLDERBYPASS/DEEDPARTY/ASKVOICE, INITSTAMP unset,
CAPVOICE/CAPVOICETRUTH unset = shipped ON; other opt-ins
pinned =0 incl SOLESHORT):
- control: CAPSPEND=1 only (silence-defect contact)
- mid: CAPSPEND=1 + CAPRESERVE=1 (undamped; spam the
  treatment must beat on identical seeds)
- treatment: all three =1 (sole delta vs mid CAPDAMP)
Fresh band 258101-258116, 16 seeds outright, all legs
(48 runs), pooled terms as the single gate — no pilot/
extension split (§9 staged intent honored by sizing
contact to the phenomenon up front; seeds ~free, §13
throughput). Band verified whole-token by this worker
before corpus: rg -w over evidence/scripts/docs *.md+*.js
zero hits; evidence/*/*.json (date-level, incl prereg/
screen/extension/forbidden-list json) zero hits; seed
filenames under evidence/scripts/docs zero; goal
hidden_files claim for this run names the band (expected,
its own claim). DISCLOSED LIMIT: deep perseed/panel-case
json corpora (31GB evidence tree) not content-scanned —
whole-token hits there are numeric-value collisions
(verified example: pantry kcal 258114 in a Nov panel
case, not a seed); seed usage would surface in md/js/
date-json/filenames above. Horizon 150d death-aware
win-truncated (cap silence needs the long floor-wait
tail; never fixed 200d). Voice-only arm: identity
exactness expected and binding. Lag-corrected metric
verbatim from capdamp prereg (silence from second dawn,
transition day grace, empty-blocker subset, damped-dawn
definition).

## Bars (binding, §14 — miss = NO-GO, never re-scored)

GATE: corpus complete 48/48, errors 0, flags exact per
leg, stack fires (initStamps+sweeps+launches > 0 each).
CONTACT: control lag >= 24 AND control empty-lag >= 8
AND (treatment damped dawns >= 4 OR mid max utt/seed
>= 7).
PRIMARY (pooled terms as gate): treatment empty-lag = 0,
treatment lag per-seed max <= 4, treatment lag total
<= control lag / 2, numeric-spend = 0, truth 100%,
utterances >= 6, >= 2 uttered while another full-seat
gate closed (blockerContact), last-gate voiced on every
treatment seed reaching deliverable+zero-blocker.
SPAM (treatment): max utterances <= 6/seed, consecutive
pairs <= 1/seed, same-sig re-voices <= 1/seed, min-gap
violations = 0. Mid spam reported, not judged.
IDENTITY: per-seed all legs identical on won/national/
sat/full/fullEver/deedMet/faced5/wave5/lost/gameDays/
personDeaths/totalDeaths.
GUARDRAILS (vs control): national/wins/sat/full/wave5
treatment >= control - 1; people deaths <= ceil(1.10x
control); median gameDays >= control - 5; lost <=
control + 1; sense census max blockers <= 5, max line
<= 700 chars.
GO = GATE + CONTACT + PRIMARY + SPAM + IDENTITY +
GUARDRAILS. NO-GO = zero src change, classify §14a,
name successor, do not re-run this band.
GO EARNS (one rule, frozen): a flip arm next, NOT an
in-arm default flip. Defense: CAPDAMP alone default-on
is inert (layered on two other opt-ins); the real flip
is the CAPSPEND+CAPRESERVE+CAPDAMP stack vs shipped
defaults, which deserves its own prereg (exact opt-outs,
proof default == flags-on, [needs-eyes]) rather than
riding this contact retest. This arm leaves all opt-in
either way.
Sense-read judges damping: every treatment line read for
truth, timeliness at expiry, near-duplicates, robotic
cadence; a stale/false deferred line is a sense failure
against the arm even if counts pass. Sample villager/
table transcript lines beyond capvoice too.

## Panel / telemetry / proof

§15 panel scripts/balance-panel.js before (CAPSPEND+
CAPRESERVE=1, CAPDAMP unset) / after (all three =1),
competent, 16 seeds, 150d, substrate env, CAPDAMP
declared intervention; compare .md attached. Panel blind
to voice spend — bars judge.
Telemetry-check vs scale-wall baseline attempted verbatim
on treatment corpus; record refusal/LOUD verbatim,
baseline NOT rolled.
Proof scripts/test-sim-capdamp16-a.js (cloned capdamp
proof, analyzer repointed): gate form, off = exact
CAPRESERVE, deferral persists/reverts, empty immediate,
reserve slot + ceiling 6, numeric silent, truth,
CAPVOICE=0, analyzer broken controls incl new contact
terms (lag-total+empty presence passes one-seed depth;
empty < 8 fails despite total). Capreserve/capspend/
capvoicetruth proofs as regression if time permits.
Instruments cloned to capdamp16 names (driver/analyzer);
no src change expected.
Evidence evidence/2026-12-13/sim-capdamp16-a.md: verdict
vs each frozen bar, wall numbers (national/table/wins,
wave4-5, median survival), voice numbers all legs,
sense-read, village assessment, metric review, findings
lines for coordinator.
