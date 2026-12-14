# CAPVOICE truth audit (blocker-naming clause) — PREREG (arm sim-capvoice-a)

Run fleshout-20261212T1915Z Loop A, axis scale-onramp.
Base cc240037e (worktree fast-forwarded from stale
26322c847, its Dec-6 capvoice commits already in master).
Frozen BEFORE any corpus sims. Canon read: docs/CANON.md,
docs/TABLE.md (full seat = deedGateReady waves 5/5/4/3/2,
3 contests, 3 crises, stage>=2, food-thesis, national+,
ladder peak>=National, delivered capstone),
evidence/2026-12-12/sim-{windowdeliver,fulldeed,askvoice}-a.md.
No canon doc covers capstone voice wording; ground truth
is src/js/table.js (tableCapVoiceBeat/_capVoiceState/
fullSeatShortfall) + TABLE.md seat pricing.
conversation.js, villager-objectives.js (Loop B) and
win-plan.js (sibling sim-seekcontact-a) untouched —
CAPVOICE lives in table.js, fix lands there.

## Defect under audit

tableCapVoiceBeat (CAPVOICE default ON since Dec-6)
names the capstone deed deliverable/short truthfully,
but is silent on every OTHER full-seat gate still
closed. 239102 d71: "deliverable now, whenever we
choose" while crises still barred full — delivering
then still sits lesser for a reason nobody voiced
(windowdeliver). Silence variants: 236111 zero lines
in a 6d deliverable window; 236113 voice stopped after
the veteran died (fulldeed). Audit class per utterance,
against gate state AT SAY TIME: truthful /
silent-on-blocker (other full-seat gate closed, line
does not name it) / false (capstone claim itself wrong:
roads, payable counts, names, scholar-split).

## Fix under test (voice-only)

New env gate CAPVOICETRUTH, typeof-guarded process.env
form, default OFF (= exact shipped line, exact stamp
key). =1: append a blocker clause built from
fullSeatShortfall().missing minus the capstone entry:
- other gates closed, deliverable: "But delivering it
  would not by itself open the full seat — the ledger
  still wants: <missing...>."
- other gates closed, short: "And even with the pair
  standing, the full seat would still want: <...>."
- no other gate, deliverable: "And that delivery is
  the last gate the ledger names."
- no other gate, short: "Close that gap and no other
  gate the ledger names stands in the way."
Stamp key gains the blocker signature under =1 only,
so a blocker closing/opening re-voices (cap 3/seed
unchanged; CAPVOICE=0 still silences all). No gate,
price, delivery, RNG or state change beyond the stamp
key string. GO (below) authorizes flipping
CAPVOICETRUTH default ON (=0 exact old clause+key,
[needs-eyes]); NO-GO leaves it opt-in.

## Substrate / seeds / horizon (frozen)

Paired identical seeds, competent only, shipped stack
defaults both legs exactly as windowdeliver driver
(flipped flags UNSET = ON: W5SEEK/MEETSUPPLY/
SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/
ASKVOICE, INITSTAMP unset; harness substrate on;
other opt-ins pinned =0 incl SOLESHORT=0). SOLE
variable: control CAPVOICETRUTH=0, treatment =1.
Driver cloned from windowdeliver-driver-20261212.js +
capvoice utterance capture: every "◈ THE CAPSTONE
DEED" say recorded with say-time snapshot (deed gate,
capstone roads/payable/veterans, seat, ladder peak,
fullSeatShortfall missing list, stamp) — pure reads,
no RNG. Daily census retained (silence audit: eligible
lesser+capvoice-state days with no line, classified
stamp-same/cap/seat/pool/other from census+stamp).
Fresh band 244101-244116 verified whole-token by this
worker before corpus: git grep -lw over evidence/**/*.md
+ docs/*.md + scripts/*.js zero hits; perseed filenames
zero; goal hidden_files/*.md zero (sibling 243xxx).
Pilot 244101-244108 paired; extension 244109-244116
paired (pooled 16/leg) ONLY if pilot gate passes.
Horizon 120d death-aware win-truncated (prior bands:
median gameDays 92, sits d90-100; fulldeed/windowdeliver
comparability; never fixed 200d).

## Bars (binding, §14 — miss = NO-GO, never re-scored)

Primary metric: voice-truth rate = truthful capvoice
utterances / all capvoice utterances, silent-on-blocker
and false both untruthful, judged per leg.
GATE (both phases): corpus complete, errors 0, flags
exact (CAPVOICETRUTH sole difference), stack fires
(initStamps+sweeps+launches > 0 each leg).
PILOT GATE (extension): treatment truth rate 100%,
treatment utterances >= 3, identity exact (below),
no catastrophic wall drop (sat/wins/national each
>= control - 1). Fail = killed-at-pilot, no confirm.
PRIMARY (pooled): treatment truth rate 100% with
utterances >= 6, of which >= 2 uttered while another
full-seat gate was closed (defect-shape contact), AND
control silent-on-blocker >= 1 (defect demonstrated on
this band; control truth 100% = substrate-missing
NO-GO, mechanism untested, never a GO).
IDENTITY (pooled, binding): per-seed legs identical on
won/national/sat/full/fullEver/deedMet/faced5/wave5/
lost/gameDays/personDeaths/totalDeaths — voice must
not perturb outcomes.
GUARDRAILS (pooled): national/wins/sat/full/wave5
treatment >= control - 1; people deaths <= ceil(1.10x
control); median gameDays >= control - 5; lost
<= control + 1.
GO = GATE + PRIMARY + IDENTITY + GUARDRAILS; earns
CAPVOICETRUTH default-ON flip in table.js only.
NO-GO = opt-in stays, classify §14a.

## Panel / telemetry / proof

§15 panel scripts/balance-panel.js before (=0) / after
(=1), competent, pooled seeds if extended else pilot,
120d, substrate env, CAPVOICETRUTH declared
intervention; compare .md attached. Panel blind to
voice truth — bars judge.
Telemetry-check vs scale-wall baseline attempted;
recorder-corpus refusal is known pattern — record
verbatim, baseline NOT rolled on LOUD without
explained-vs-bug verdict.
Proof scripts/test-sim-capvoicetruth-a.js pre-corpus:
=0 exact old line+key (fixture), =1 names crises/other
blockers, =1 last-gate line when none, short-shape
clause, blocker-signature re-voice, cap 3, CAPVOICE=0
silence, broken controls fail. Observable lines, not
no-throw.
Evidence evidence/2026-12-12/sim-capvoice-a.md:
verdict vs bars, truth rate both legs, wall numbers,
worst utterance transcripts quoted, silence audit,
village assessment, metric review, findings lines,
convergence state.
