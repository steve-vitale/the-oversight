# CAPRESERVE material cap-exempt voice — EVIDENCE (arm sim-capreserve-a)

Run fleshout-20261212T2315Z Loop A, axis scale-onramp.
Base aef9b71d9, prereg 093f3e917 frozen before corpus
(pre-rebase 07515b818), lever+instruments 38db5de91
[needs-eyes] (CAPRESERVE=1 layered on CAPSPEND=1, off =
exact CAPSPEND), pilot corpus 3f6e25a7e, panel 1b3e8fe88.
Rebased onto master 03dcc2111 before finishing; proofs
re-run green post-rebase (capreserve 9/9, capspend 8/8,
capvoicetruth 8/8), analyzer re-derivation identical
verdict. Fresh band 252101-252116 (prereg-verified
whole-token at freeze; post-hoc note: sibling journey
r367 also froze 252101-108 the same night — same seeds,
different substrate/question; paired legs unaffected, band
not exclusive). Paired CAPSPEND=1 vs CAPSPEND=1+CAPRESERVE=1,
competent, shipped-stack substrate (flipped flags unset =
ON, CAPVOICE/CAPVOICETRUTH unset = shipped ON, other
opt-ins pinned =0 incl SOLESHORT), 150d death-aware
win-truncated. Pilot 252101-108 paired (16/16 files,
errors 0). Extension NOT spent: pilot gate missed (below),
frozen rule honored. Proof scripts/test-sim-capreserve-a.js
9/9 on two seeds pre-rebase + post-rebase (reserve without
spend = exact cap-3 exhaustion reproduced; both=1 last-gate
voices after cap spent, ceiling 8, numeric silent, truth,
CAPVOICE=0, broken controls). src/js/table.js only
game-code file (23+/1- vs master). Telemetry vs scale-wall
baseline attempted verbatim — REFUSED: "telemetry-check:
refusing recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." exit 2; baseline NOT rolled.
Canon: docs/CANON.md + docs/TABLE.md + docs/SYSTEM-VOICE.md
read at prereg; no canon doc covers capstone voice
wording/cap spend — ground truth table.js + TABLE.md.

## Design tested

(b) material cap-exempt: both gates =1 raises the flat
cap-3 to a spam ceiling of 8; material-signature stamp
unchanged (numeric progress never voices), same-signature
repeat suppressed, line text/truth clause unchanged.
Spam bars preregged: <=8 hard / <=6 observed per seed,
<=2 consecutive-dawn pairs, <=1 same-sig re-voice.

## Verdict vs frozen bars (§14 binding, pilot 8): NO-GO, killed-at-pilot

GATE pass: corpus complete 16/16, errors 0, flags exact
(sole difference CAPRESERVE null vs '1', CAPSPEND=1 both),
stack fires (initStamps 3 + sweeps 1 + launches 4,
identical legs).
PILOT GATE FAIL, two terms:
1. Co-primary cap-material silence treatment 4 != 0
   (control 46; numeric-spend 0 = 0 pass). All 4 are
   census-lag days on 252107: material transitions census
   d56/d61/d64/d68 voiced at the NEXT dawn d57/d62/d65/d69
   — the beat is dawn-only, a state that changes after
   dawn cannot voice until next dawn, and the inherited
   capspend definition counts that transition day whenever
   stamp count>=3. Every post-cap transition therefore
   contributes exactly one unavoidable "silence" day.
2. Spam guardrail: max utterances/seed 8 > 6 (252107,
   hitting the ceiling exactly; consecutive pairs 1 <= 2
   pass, same-sig re-voices 1 <= 1 pass).
Other pilot terms pass: truth 14/14 = 100%, utterances
14 >= 3, control defect contact 46 >= 1, last-gate voiced
3/3 treatment seeds reaching it (control 2/3), identity
exact, wall flat. Extension 252109-116 unspent. Both flags
stay opt-in, no flip. §14 forbids re-scoring either miss.
Classification §14a: METRIC-BROKEN on co-primary (bar 0
unachievable under census-lag definition for ANY design
that voices a 4th+ material state — reserved-last-gate
included; capspend never saw it because its treatment
transitions either never voiced or voiced from count<3)
PLUS a real concept concern on spam: material-exempt
without flap damping narrates every deliverable<->short
flip as veterans die (252107: 8 voices d46-69). Not
CONCEPT-DEAD: mechanism did the thing it claims
(46 -> 4 lag-only days, last-gate 3/3 vs 2/3, truth held);
the bar and the damping are what failed.

## Wall numbers (pilot 8, both legs identical)

national 8/8, sat/table 8/8 (full 2, lesser 6), fullEver
2/8, wins 8/8, wave5-unlocked 3/8, wave4 8/8, deed-met at
sit 3/8, deed-met-but-lesser 1/8 (sole
capstone-undelivered), deed-unmet 5/8 (all
wave5-never-unlocked), lost 0/8, median gameDays 90,
people deaths 52 (monster 16, wild 13, stranger 4, ambush
3, Gavel 3, rest scattered), total deaths 742 (monster
690), starvation 1. Classes: full 2, deed-met-but-lesser
1, deed-unmet-at-sit 5. Organic read, plain: voice-only
arm, no convergence claim. Identity exact per-seed on all
frozen fields — voice does not feed policy/outcomes.
Full seat gated first by wave-5 unlock (5/8 never), then
capstone delivery (1 deed-met sat lesser undelivered).

## Voice numbers (pilot 8)

Control (CAPSPEND only): utterances 8, truth 8/8,
numeric-spend 0, cap-material 46d (252107 34d + 252101
12d), last-gate reached 3 seeds, voiced 2.
Treatment (+CAPRESERVE): utterances 14, truth 14/14,
numeric-spend 0, cap-material 4d (all census-lag, above),
last-gate reached 3, voiced 3/3, blocker-contact 9,
max blockers 3, max line 491 chars. Treatment-only
voices: 252101 d80 short-empty ("Close that gap and no
other gate...") where control stayed silent 12d;
252107 d57/d58/d62/d65/d69 tracking deliverable->short->
last-gate. Five seeds never reached capvoice state
(never-ready capstone, wave5-never-unlocked) — voice is a
lesser-window surface only, silent there honestly.

## Sense-test (all 14 treatment lines read)

All truthful, none claims last-gate while barred; the
d69 252107 last-gate line is the right line at the right
time: Amina Diallo "...the capstone deed is in our hands:
the military tribute can be delivered now from Haven. Ruby
Callaghan and Sanne Bakker would be the two who leave...
And that delivery is the last gate the ledger names."
Control never voiced it (cap spent d55, 34 cap-material
days to the d90 full sit). Repetition is the cost:
252107 d57/d58 consecutive near-duplicates (wave-5
blocker closes overnight — real news, same paperwork
frame), d62/d65 same frame opening verbatim ("The
military tribute is the capstone deed we almost hold")
from different speakers 3 days apart; 252101 d76/d77 same
frame consecutive dawns as standing closes. A villager
keeping a ledger would say these things; saying all of
them, every flip, reads as narration of churn. That is
the spam guardrail biting correctly, not a false alarm.

## Panel (§15)

review_required screen (8 paired competent cases, pilot
seeds, 150d, substrate env, CAPRESERVE declared
intervention before unset / after =1, --par 4; both legs
8 cases, 0 cached): every observed metric delta exactly
0 — table win/entry/sitting 1 = 1, national 1 = 1, player
deaths 2.75 = 2.75. review_required is the screen label
(luck percentiles insufficient/not_observed), no
regression_watch. Attached capreserve-panel-{before,after}
.json.gz + compare md/json; compare exit 2 is the
review_required label, files written. Panel blind to
voice spend; prereg bars judge (§15) — NO-GO stands.

## Village assessment

252107 is both halves: control spends 3 voices by d55
(deliverable with 3 blockers -> short), then silence
through five material transitions including the d68
last-gate state, sits full d90 never having heard it;
treatment voices every transition and the last gate d69 —
and also voices the veteran-death flip-flop in between
(Ines Duarte -> Ruby Callaghan -> Sanne Bakker as payable
pair churns), 8 lines in 24 days. 252101 heard the
last-gate line d77 in BOTH legs, did not deliver, lost a
payable veteran, sat lesser deed-met-but-lesser — voice
was right and timely; delivery is policy/player choice,
not voice (blank below). 252104 clean: 2 voices, last
gate d89, full d96. Five villages never got a deed in
hand to name. Blank filled: none shipped (opt-in only).
Blank documented: lag-blind metric + undamped flip
narration.

## Successor lever (named, not landed)

New prereg, fresh band, two fixes together:
1. Lag-corrected cap-material metric: count a material
   signature silent only from its SECOND dawn (sig present
   at census, still unvoiced after the next dawn beat) —
   transition day itself is not silence, it is physics.
   Control contact must be re-derived under the corrected
   definition (252107 control still ~29d, contact ample).
2. Flap damping OR reserved design: either (a) reserved
   last-gate + gate-close voices only (cap-3 for the
   rest), or (b) material-exempt with deliverable<->short
   flip suppression inside a window (e.g. kind-flip voices
   at most once per 7d unless last-gate/empty-blocker),
   ceiling aligned with guardrail (one number, not 8/6).
   Spam bars stay binding; sense-read is the judge of
   whether damped lines still tell the truth in time.

## Metric review (§14)

Co-primary split (capspend's recommendation) worked:
numeric-spend 0 isolated cleanly. Cap-material definition
inherited a census-lag flaw capspend's data never exposed:
it counts the unavoidable dawn-lag day, making 0
unachievable precisely when the lever works. That is
metric-broken, not a friendlier re-score — this run stays
NO-GO under its frozen header; correction is for the next
prereg. Spam guardrail <=6 vs ceiling 8 was an internal
inconsistency in my own prereg (guardrail sized from
capspend max-4 transitions; real churn hit 8) — successor
must pick one ceiling and defend it by sense-read, not by
predecessor max. Convergence: NOT converged on capvoice
spend (numeric converged, cap channel mechanism works but
undamped + mismeasured); NOT converged on full seat
(voice-only arm).

## Findings lines for coordinator

- [open] 2026-12-12 — table — CAPRESERVE material
  cap-exempt NO-GO killed-at-pilot (sim-capreserve-a,
  band 252101-108): treatment cap-material 4 (all
  census-lag days) vs control 46, numeric 0=0, truth
  14/14, last-gate voiced 3/3 vs 2/3, identity exact,
  wall flat (national 8, sat 8, full 2, wins 8, wave5 3,
  median 90, people 52); spam guardrail failed (max
  8 utterances/seed > 6). Opt-in stays, extension unspent.
- [open] 2026-12-12 — table — cap-material-silence metric
  counts unavoidable dawn-lag: transition after dawn
  voices next dawn, definition charges that day whenever
  stamp>=3, so bar 0 is unachievable for any design
  voicing a 4th+ material state. Successor prereg must
  lag-correct (silent from second dawn) — METRIC-BROKEN,
  not concept-dead.
- [open] 2026-12-12 — table — undamped material-exempt
  narrates veteran-death flip-flop (252107: 8 voices
  d46-69, consecutive near-duplicates, repeated frame).
  Successor: reserved last-gate/gate-close, or flip
  damping window; one ceiling number defended by
  sense-read.
- [open] 2026-12-12 — table — 252101 heard last-gate
  d77, never delivered, lost payable veteran, sat lesser
  sole capstone-undelivered: voice timely, delivery
  choice is the choke above voice.
