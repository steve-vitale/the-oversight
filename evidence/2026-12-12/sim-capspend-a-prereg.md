# CAPSPEND cap-3 spend audit — PREREG (arm sim-capspend-a)

Run fleshout-20261212T2215Z Loop A, axis scale-onramp.
Base 1aa13a552. Frozen BEFORE any new corpus sims.
Canon read: docs/CANON.md, docs/TABLE.md, docs/SYSTEM-VOICE.md,
docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-capvoice-a{,-prereg}.md.
No canon doc covers capstone voice wording/cap spend; ground
truth is src/js/table.js (tableCapVoiceBeat/_capVoiceBlockers/
fullSeatShortfall) + TABLE.md seat pricing. Src scope table.js
only; villager-agency/win-plan/villager-objectives/conversation
untouched.

## Audit finding (code + capvoice corpus reanalysis, pre-corpus)

Defect CONFIRMED, two halves:
1. Cap spend: stamp key embeds the EXACT blocker strings, so a
   numeric-only progress step ("only 0 of 2" -> "only 1 of 2"
   wave-5; ladder counted-points/track detail churn likewise)
   re-voices and spends one of the flat cap-3 utterances.
   Capvoice treatment corpus (244101-116): 3/18 utterances were
   numeric-only re-voices (same capstone key + same blocker
   categories, digits only changed: 244104 d91, 244115 d86,
   244116 d78). 43 cap-3 silence days treatment vs 0 control.
   Harm observed, not hypothetical: 244115 spent its 3rd voice
   d86 on 0->1 wave-5 progress, then the wave-5 gate actually
   CLOSED d88 (blockers fell to standing-only) and the voice
   stayed cap-silent d88-90 to the sit — 4 cap-material-silence
   days, the only such seed; the other 39 cap days were
   same-material-state silence (harmless).
2. Blocker-list length: organic lists are sensible — max 3
   blockers, max line 467 chars, 9 distinct shapes over 18
   lines (sense-read in evidence). The 11-item fixture list is
   unreachable organically: tableCapVoiceBeat requires seat
   lesser, which already requires w1>=4,w2>=4,w3>=3,contests>=2,
   crises>=2,regional+,stage>=2,food-thesis,ladder peak>=1, so
   at most 9 other-gate blockers can print (w1,w2,w3,w4,w5,
   contests,crises,standing,ladder) and the ladder entry can
   carry its long ladderLine suffix. No list truncation fix:
   naming every blocker is the CAPVOICETRUTH truth contract;
   truncating to top-N+count would re-open silent-on-blocker.
   List shape is a guardrail census below, not the lever.

## Fix under test (voice-only, smallest)

New env gate CAPSPEND, typeof-guarded process.env form, opt-in
=1; unset/=0 = exact current behavior (exact stamp key, exact
lines). =1: stamp key uses a MATERIAL signature — capstone
state key + blocker categories with digits normalized and the
ladder-line suffix stripped — so numeric-only progress does
not re-voice and does not spend cap; a gate opening/closing,
standing-rank change, ladder-peak change, or capstone
kind/payable change still re-voices. Cap stays 3, now counting
distinct material states. Line text unchanged when it speaks
(full exact blocker list, truth preserved). No gate, price,
delivery, RNG, or mechanics change; only the stamp key string
and therefore which dawns speak. GO authorizes flipping
CAPSPEND default ON (=0 exact old, [needs-eyes]); NO-GO leaves
it opt-in.

## Substrate / seeds / horizon (frozen)

Paired identical seeds, competent only, shipped defaults both
legs exactly as capvoicetruth driver (flipped flags UNSET = ON:
W5SEEK/MEETSUPPLY/SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/
DEEDPARTY/ASKVOICE, INITSTAMP unset, CAPVOICE/CAPVOICETRUTH
unset = shipped ON; other opt-ins pinned =0 incl SOLESHORT).
SOLE variable: control CAPSPEND unset, treatment CAPSPEND=1.
Driver cloned from capvoicetruth-driver-20261212.js (utterance
capture + daily census retained verbatim; flags record capspend
null vs '1', capvoicetruth null both legs).
Fresh band 249101-249116 whole-token verified by this worker
before corpus: git grep -lw each seed over evidence/**/*.md +
docs/*.md + scripts/*.js zero hits; perseed filenames only
unrelated 2491319/2491345 tokens; goal hidden_files/*.md zero.
Pilot 249101-249108 paired; extension 249109-249116 paired
(pooled 16/leg) ONLY if pilot gate passes. Horizon 150d
death-aware win-truncated (assignment; reachability surface,
cap silence needs the long floor-wait tail; never fixed 200d).

## Bars (binding, §14 — miss = NO-GO, never re-scored)

Definitions: material signature = capstone state key + blocker
categories (digits normalized, ladder suffix stripped).
Numeric-spend utterance = utterance whose material signature
equals the previous utterance's on that seed.
Cap-material-silence day = eligible day (seat lesser +
capvoice state, no utterance) with stamp count>=3 whose
material signature differs from the last voiced signature.
Primary metric: numeric-spend utterances + cap-material-
silence days, per leg.
GATE (both phases): corpus complete, errors 0, flags exact
(CAPSPEND sole difference), stack fires (initStamps+sweeps+
launches > 0 each leg).
PILOT GATE (extension): treatment primary = 0, treatment
truth rate 100% (capvoice classifier), treatment utterances
>= 3, control defect contact >= 1 (numeric-spend or
cap-material day in pilot), identity exact (below), no
catastrophic wall drop (sat/wins/national each >= control-1).
Fail = killed-at-pilot, no confirm; classify §14a (control
contact 0 = substrate-missing, never a GO).
PRIMARY (pooled): treatment primary = 0 AND control defect
contact >= 2 (numeric-spend utterances + cap-material days),
treatment truth 100% with utterances >= 6, of which >= 2
uttered while another full-seat gate was closed.
IDENTITY (pooled, binding): per-seed legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/lost/
gameDays/personDeaths/totalDeaths — voice-only, trajectories
identical expected.
GUARDRAILS (pooled): national/wins/sat/full/wave5 treatment
>= control - 1; people deaths <= ceil(1.10x control); median
gameDays >= control - 5; lost <= control + 1; sense census:
no treatment utterance > 5 blockers or > 700 chars.
GO = GATE + PRIMARY + IDENTITY + GUARDRAILS; earns CAPSPEND
default-ON flip in table.js only. NO-GO = opt-in stays,
classify §14a.

## Panel / telemetry / proof

§15 panel scripts/balance-panel.js before (CAPSPEND unset) /
after (=1), competent, pooled seeds if extended else pilot,
150d, substrate env, CAPSPEND declared intervention; compare
.md attached. Panel blind to voice spend — bars judge.
Telemetry-check vs scale-wall baseline attempted; recorder-
corpus refusal is known pattern — record verbatim, baseline
NOT rolled on LOUD without explained-vs-bug verdict.
Proof scripts/test-sim-capspend-a.js pre-corpus: unset/=0
exact current key+numeric re-voice spends cap (old behavior
reproduced), =1 numeric-only change silent + cap unspent,
=1 material gate-close re-voices after numeric steps (the
244115 shape), =1 cap still 3 material states, truth clause
still names every blocker, CAPVOICE=0 silence, broken
controls fail. Observable lines, not no-throw.
Evidence evidence/2026-12-12/sim-capspend-a.md: verdict vs
bars, primary both legs, truth, wall numbers both legs
(national/table full+lesser/wins/wave5/median/people),
every distinct line shape sense-read, silence audit, village
assessment, blanks, metric review, findings, convergence.
