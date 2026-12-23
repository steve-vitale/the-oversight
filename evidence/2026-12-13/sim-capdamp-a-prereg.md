# CAPDAMP damped material-exempt voice — PREREG (arm sim-capdamp-a)

Run fleshout-20261213T0015Z Loop A, axis scale-onramp.
Base dfb0c37fb. Frozen BEFORE any new corpus sims.
Canon read: docs/CANON.md, docs/TABLE.md (seat pricing),
docs/SYSTEM-VOICE.md, docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-capreserve-a{,-prereg}.md,
sim-capspend-a.md. No canon doc covers capstone voice
wording/cap spend/damping; ground truth is src/js/table.js
(tableCapVoiceBeat/_capVoiceBlockers/fullSeatShortfall) +
TABLE.md. Src scope table.js only; competent.js /
villager-objectives.js (Loop B live) and win-plan.js /
villager-agency.js (sibling arm) untouched.

## Predecessor result (capreserve pilot, band 252101-108)

CAPRESERVE material cap-exempt (ceiling 8 on CAPSPEND):
NO-GO killed-at-pilot, two terms. (1) METRIC-BROKEN:
cap-material silence 4 vs control 46, all 4 census-lag
days (transition after dawn voices next dawn; inherited
definition charges the transition day whenever stamp>=3,
so bar 0 unachievable for ANY design voicing a 4th+
material state). (2) Real spam: max 8 utterances/seed
> guardrail 6 (252107: 8 voices d46-69 narrating
deliverable<->short veteran-death flip-flop, consecutive
near-duplicates d57/d58, repeated frame d62/d65).
Truth 14/14, last-gate voiced 3/3 vs control 2/3,
identity exact, wall flat. Ceiling 8 vs guardrail 6 was
an internal inconsistency. Named successor: lag-corrected
metric + flap damping OR reserved design, one ceiling.

## Design choice: (b) material-exempt + flap damping

Chosen over (a) reserved last-gate/gate-close only:
(a) leaves non-reserved material states cap-silent by
design, so silence would rest on which states a band
happens to traverse; (b) keeps every material state
speakable, bounds narration cadence instead. Damping is
a MIN-GAP, not kind-flip-only: 252107's churn was flips
AND gate-closes interleaved (d57 flip, d58 gate-close
near-duplicate), so damping flips alone still narrates
the churn through the gate-close door.

New env gate CAPDAMP, typeof-guarded process.env form,
opt-in =1, layered on CAPSPEND=1 + CAPRESERVE=1 (ALL
THREE required). CAPDAMP unset/=0/other, or either lower
gate not =1, = exact CAPRESERVE behavior (material
stamp, ceiling 8, no gap). Browser (no process) =
current. With all three =1, in tableCapVoiceBeat only:
1. ONE ceiling number: 6 utterances/village hard in
   code = spam guardrail <=6/seed observed. Sense
   defense (not predecessor max): the lesser-offer
   window runs ~d46-90; 6 lines is roughly one ledger
   remark a week, 8-in-24-days (252107) is narration
   every 3 days. A villager keeping a ledger speaks
   weekly, not per flip.
2. Reserve: voices OTHER than deliverable+zero-blockers
   (the last-gate line) allowed only while count < 5 —
   the 6th slot is reserved for the last-gate line, so
   churn can never spend the seat the one decision line
   needs. Deliverable+zero-blockers allowed count < 6.
3. Min-gap damping: a material voice while other
   full-seat blockers remain (blockers non-empty or
   unreadable) is DEFERRED until >= 4 days after the
   previous voice (stamp.day). Stamp untouched while
   deferred: if the state persists it voices at gap
   expiry; if it reverts to the last-voiced signature
   it never voices (transient churn filtered, not
   narrated late). Empty-blocker voices (deliverable
   last-gate, short-empty "close that gap") are
   gap-exempt: final-gate news is immediate, next dawn.
Everything else unchanged: material stamp (numeric
progress never voices/spends), line text, truth clause
(CAPVOICETRUTH shipped ON assumed; =0 makes blockers
unreadable = damped + reserve-capped at 5, documented),
speaker hash, no RNG, no gate/price/delivery change.
GO earns a coordinator flip decision for
CAPSPEND+CAPRESERVE+CAPDAMP together; this arm leaves
all opt-in. NO-GO leaves opt-in.

## Lag-corrected cap-material metric (frozen definition)

Material signature as before (state key + blocker
categories, digits normalized, ladder suffix stripped).
Lag-corrected silence day = eligible census day d
(seat lesser + capvoice state) with NO utterance on d,
signature != last voiced signature, AND same signature
present at previous eligible census d-1. The transition
census day itself is grace (physics: dawn-only beat),
silence counts only from the second dawn. Same
definition all legs; no stamp-count condition (damping
silence at any count must count; cap-zone stamp>=3
subset reported for predecessor comparability).
Empty-blocker lag subset: lag days with zero other
blockers (last-gate/short-empty states). Control
contact re-derived under this definition: CAPSPEND
control must show lag total >= 12 over pilot 8 with
>= 2 seeds > 0, else substrate-insufficient (below).
(Historical expectation: 252107 control ~29 lag days
alone; capspend band similar shape.)

## Substrate / seeds / horizon (frozen)

THREE legs, identical seeds, competent only, shipped
defaults exactly as capreserve driver (flipped flags
UNSET = ON: W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/
HOLDERBYPASS/DEEDPARTY/ASKVOICE, INITSTAMP unset,
CAPVOICE/CAPVOICETRUTH unset = shipped ON; other opt-ins
pinned =0 incl SOLESHORT):
- control: CAPSPEND=1 only (silence-defect contact leg;
  CAPRESERVE/CAPDAMP unset)
- mid: CAPSPEND=1 + CAPRESERVE=1 (undamped material-
  exempt; isolates damping on identical seeds — spam
  the treatment must beat, not a historical band)
- treatment: all three =1 (sole delta vs mid CAPDAMP)
Justification for 3 legs over paired: control=CAPSPEND
alone cannot show undamped spam on these seeds;
control=CAPRESERVE alone has ~0 lag silence (no defect
contact). Each question gets its own honest baseline;
identity must hold across all three.
Driver cloned from capreserve-driver-20261212.js (flags
record capspend/capreserve/capdamp per leg).
Fresh band 256101-256116 whole-token verified by this
worker before corpus: git grep -lw each seed over
evidence/docs/scripts/src zero hits; goal hidden_files
zero; sibling claims checked (Loop B 253xxx/254xxx,
sibling seekdecay 255xxx — no overlap).
Pilot 256101-256108 all legs (24 runs); extension
256109-256116 all legs (pooled 16/leg) ONLY if pilot
gate passes. Horizon 150d death-aware win-truncated
(reachability surface, cap silence needs the long
floor-wait tail; never fixed 200d). Voice-only arm:
identity exactness on outcomes expected and binding.

## Bars (binding, §14 — miss = NO-GO, never re-scored)

GATE (both phases): corpus complete, errors 0, flags
exact per leg, stack fires (initStamps+sweeps+launches
> 0 each leg).
CONTACT (pilot; pooled scaled x2): control lag total
>= 12 and >= 2 seeds > 0 (silence defect present);
damping contact: treatment damped dawns >= 2 (eligible
day, sig != last voiced, blockers non-empty, no
utterance, 1-3 days after last voice, count < 5) OR mid
max utterances/seed >= 7 (undamped spam present to
damp). Contact failure = substrate-insufficient:
NO-GO, extension unspent, classify SUBSTRATE-MISSING
(never a GO, never concept-dead).
PILOT GATE (extension): GATE + CONTACT + treatment
empty-blocker lag = 0, treatment lag per-seed max <= 4
(one damping window + grace; deferral is bounded, not
silence), treatment lag total <= control lag total / 2,
numeric-spend = 0, truth 100%, utterances >= 3,
last-gate voiced on every treatment seed reaching
deliverable+zero-blocker, spam bars (below), identity
exact all legs, no catastrophic wall drop vs control
(sat/wins/national each >= control-1).
PRIMARY (pooled): same terms; contact x2 (control lag
>= 24, >= 4 seeds > 0; damped dawns >= 4 or mid max
>= 7); utterances >= 6, >= 2 uttered while another
full-seat gate was closed.
SPAM (binding guardrails, treatment): max utterances
<= 6/seed (the ceiling number), consecutive-dawn pairs
<= 1/seed (only empty-blocker exemption can make one),
same-signature re-voices <= 1/seed, min-gap violations
= 0 (non-empty-blocker voice < 4d after previous voice).
Mid-leg spam reported, not judged (it is the disease).
IDENTITY (binding): per-seed all legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/
lost/gameDays/personDeaths/totalDeaths.
GUARDRAILS (pooled, vs control): national/wins/sat/
full/wave5 treatment >= control - 1; people deaths
<= ceil(1.10x control); median gameDays >= control - 5;
lost <= control + 1; sense census: no treatment
utterance > 5 blockers or > 700 chars.
GO = GATE + CONTACT + PRIMARY + IDENTITY + GUARDRAILS
+ SPAM. NO-GO = opt-in stays, classify §14a.
Sense-read judges damping: every treatment line read
for truth, timeliness (deferred lines still true when
spoken), near-duplicates, robotic cadence; a deferred
line that arrives stale/false is a sense failure
reported against the arm even if counts pass.

## Panel / telemetry / proof

§15 panel scripts/balance-panel.js before
(CAPSPEND+CAPRESERVE=1, CAPDAMP unset) / after (all
three =1), competent, pooled seeds if extended else
pilot, 150d, substrate env, CAPDAMP declared
intervention; compare .md attached. Panel blind to
voice spend — bars judge.
Telemetry-check vs scale-wall baseline attempted
verbatim on treatment corpus; recorder-corpus refusal
is known pattern — record verbatim, baseline NOT rolled.
Proof scripts/test-sim-capdamp-a.js pre-corpus: gate
form (all three required); CAPDAMP off = exact
CAPRESERVE (ceiling 8, consecutive-dawn voices);
deferral (non-empty flip inside 4d silent, persists ->
voices at gap expiry, reverts -> never voices);
empty-blocker immediate inside gap; reserve slot
(5 spaced non-last-gate voices, 6th non-last-gate
silenced, last-gate voices as 6th, 7th silenced);
numeric silent; truth clause; CAPVOICE=0 silence;
analyzer broken controls (lag grace vs second-dawn
count, empty-lag, damped dawn, min-gap violation).
Observable lines, not no-throw. Capreserve + capspend
+ capvoicetruth proofs as regression.
Evidence evidence/2026-12-13/sim-capdamp-a.md: verdict
vs bars, lag/spam/last-gate/truth all legs, wall
numbers all legs (national/table sat/full+lesser/wins/
wave5/median/lost/people), voice sense-read with
quoted lines, village assessment, blanks, metric
review, findings for coordinator.
