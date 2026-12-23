# CAPRESERVE material cap-exempt voice — PREREG (arm sim-capreserve-a)

Run fleshout-20261212T2315Z Loop A, axis scale-onramp.
Base aef9b71d9. Frozen BEFORE any new corpus sims.
Canon read: docs/CANON.md, docs/TABLE.md, docs/SYSTEM-VOICE.md,
docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-capspend-a{,-prereg}.md,
sim-capvoice-a.md. No canon doc covers capstone voice
wording/cap spend; ground truth is src/js/table.js
(tableCapVoiceBeat/_capVoiceBlockers/fullSeatShortfall) +
TABLE.md seat pricing. Src scope table.js only;
villager-agency/villager-objectives/conversation/win-plan/
competent untouched (sibling loops own them tonight).

## Predecessor result (capspend pilot, band 249101-108)

CAPSPEND material-signature stamp fixed numeric-only
re-voice spend (treatment numeric-spend 0 vs control 4) but
cap-material silence remained 16 vs 61 (bar 0): NO-GO
killed-at-pilot, CONCEPT-DEAD as complete fix. Villages
traverse 4+ material states from ~d54 (short -> deliverable,
blockers closing one by one; corpus reanalysis: max 4
material transitions/seed, gaps as short as 1 day —
249106 voices d62 and d63 on consecutive dawns, both real
gate closings), so flat cap-3 exhausts before the
deliverable/last-gate window. Every cap-material event in
both legs was the last-gate state (deliverable or short
with zero other blockers) arriving after cap spent.
Named successor: material cap-exempt with spam bars, or a
reserved last-gate line.

## Design choice: (b) material cap-exempt, bounded

Chosen over (a) reserved-last-gate-only because (a) leaves
non-last-gate material transitions cap-silent (a 4th state
with blockers remaining — e.g. crises closes, standing
still closed — stays unvoiced), so primary = 0 would rest
on band luck, not mechanism. (b) makes cap-material
silence zero by construction up to the spam ceiling, and
the spam bars below are the binding constraint instead.

New env gate CAPRESERVE, typeof-guarded process.env form,
opt-in =1, layered on CAPSPEND=1 (BOTH required).
CAPRESERVE unset/=0/other, or CAPSPEND not =1, = exact
current CAPSPEND behavior (material stamp, cap 3).
Browser (no process) = current. With both =1: the flat
cap-3 no longer silences a MATERIAL state change — cap
becomes a spam ceiling of 8 utterances/village. Everything
else unchanged: material-signature stamp (numeric-only
progress neither re-voices nor spends), same line text,
same truth clause (CAPVOICETRUTH shipped ON: never
"deliverable now" as last gate while crises/other gates
bar full; gate open/close still voices), same speaker
hash, no RNG, no gate/price/delivery/mechanics change.
Only the cap comparison constant moves (3 -> 8) under the
double gate. GO earns a coordinator flip decision for
CAPSPEND+CAPRESERVE together (reserve requires spend);
this arm leaves both opt-in. NO-GO leaves opt-in.

## Spam bars (mandatory, binding guardrails)

1. Max utterances: <= 8 per village (hard ceiling in code),
   and <= 6 per seed observed (guardrail census; >6 means
   state churn beyond anything capspend saw — max 4 — and
   fails the arm even if primary is 0).
2. Min gap: at most one utterance per dawn (beat is
   dawn-only by construction); consecutive-dawn voices
   allowed (real gates close on consecutive dawns,
   249106 d62/63) but <= 2 consecutive-dawn pairs per seed.
3. No repeat of same material state: stamp key suppresses
   same-signature re-voice while state holds; a signature
   that leaves and returns may re-voice at most once per
   seed (flap census; >1 same-sig re-voice/seed fails).
4. Numeric-only progress never voices (CAPSPEND stamp):
   numeric-spend utterances = 0, co-primary.

## Substrate / seeds / horizon (frozen)

Paired identical seeds, competent only, shipped defaults
both legs exactly as capspend driver (flipped flags UNSET
= ON: W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/
HOLDERBYPASS/DEEDPARTY/ASKVOICE, INITSTAMP unset,
CAPVOICE/CAPVOICETRUTH unset = shipped ON; other opt-ins
pinned =0 incl SOLESHORT). Control CAPSPEND=1 (CAPRESERVE
unset); treatment CAPSPEND=1 + CAPRESERVE=1. SOLE delta
CAPRESERVE. Driver cloned from capspend-driver-20261212.js
(utterance capture + daily census retained; flags record
capspend '1' both legs, capreserve null vs '1').
Fresh band 252101-252116 whole-token verified by this
worker before corpus: git grep -lw each seed over
evidence/**/*.md + docs/*.md + scripts/*.js zero hits;
goal hidden_files/*.md zero. (Sibling Loop B 253xxx/254xxx,
signflip 251xxx tonight — no overlap.)
Pilot 252101-252108 paired; extension 252109-252116
paired (pooled 16/leg) ONLY if pilot gate passes.
Horizon 150d death-aware win-truncated (reachability
surface, cap silence needs the long floor-wait tail;
never fixed 200d).

## Bars (binding, §14 — miss = NO-GO, never re-scored)

Definitions as capspend (material signature = capstone
state key + blocker categories, digits normalized, ladder
suffix stripped; numeric-spend utterance = signature equal
to previous utterance's; cap-material-silence day =
eligible day seat lesser + capvoice state, no utterance,
stamp count>=3, material signature != last voiced
signature — same definition both legs, so treatment
suppression for ANY reason in the would-have-been-capped
zone counts against primary).
Co-primaries (split per capspend metric review):
cap-material-silence days and numeric-spend utterances.
Last-gate voiced: seed reaching an eligible
deliverable + zero-other-blockers day has an utterance
with that signature. Spam bars as above.
GATE (both phases): corpus complete, errors 0, flags exact
(CAPRESERVE sole difference, CAPSPEND=1 both), stack fires
(initStamps+sweeps+launches > 0 each leg).
PILOT GATE (extension): treatment cap-material = 0 AND
numeric-spend = 0, treatment truth 100%, utterances >= 3,
control defect contact >= 1 (cap-material days), last-gate
voiced on every treatment seed reaching it, spam bars
hold, identity exact, no catastrophic wall drop
(sat/wins/national each >= control-1). Fail =
killed-at-pilot, no confirm; classify §14a (control
contact 0 = substrate-missing, never a GO).
PRIMARY (pooled): treatment cap-material = 0 AND
numeric-spend = 0, control cap-material >= 2, treatment
truth 100% with utterances >= 6, >= 2 uttered while
another full-seat gate was closed, last-gate voiced on
every treatment seed reaching deliverable+zero-blocker
state.
IDENTITY (pooled, binding): per-seed legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/lost/
gameDays/personDeaths/totalDeaths — voice-only,
trajectories identical expected (verify voice does not
feed policy; capspend identity was exact).
GUARDRAILS (pooled): spam bars above; national/wins/sat/
full/wave5 treatment >= control - 1; people deaths
<= ceil(1.10x control); median gameDays >= control - 5;
lost <= control + 1; sense census: no treatment utterance
> 5 blockers or > 700 chars.
GO = GATE + PRIMARY + IDENTITY + GUARDRAILS.
NO-GO = opt-in stays, classify §14a.

## Panel / telemetry / proof

§15 panel scripts/balance-panel.js before (CAPSPEND=1,
CAPRESERVE unset) / after (both =1), competent, pooled
seeds if extended else pilot, 150d, substrate env,
CAPRESERVE declared intervention; compare .md attached.
Panel blind to voice spend — bars judge.
Telemetry-check vs scale-wall baseline attempted verbatim;
recorder-corpus refusal is known pattern — record
verbatim, baseline NOT rolled.
Proof scripts/test-sim-capreserve-a.js pre-corpus:
CAPRESERVE without CAPSPEND = exact CAPSPEND cap-3
exhaustion reproduced; unset/=0/other exact; both=1
last-gate voices after cap-3 spent (249105 shape), 4th/5th
material voices, ceiling 8 holds, numeric silent, truth
clause names blockers / last-gate only when zero blockers,
CAPVOICE=0 silence, analyzer broken controls. Observable
lines, not no-throw. Capspend + capvoicetruth proofs as
regression.
Evidence evidence/2026-12-12/sim-capreserve-a.md: verdict
vs bars, co-primaries both legs, last-gate census, spam
census, truth, wall numbers both legs (national/table
full+lesser/wins/wave5/median/people), voice sense-read
with quoted lines, village assessment, blanks, metric
review, findings for coordinator.
