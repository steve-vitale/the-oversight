# CAPVOICE blocker-naming truth clause — EVIDENCE (arm sim-capvoice-a)

Run fleshout-20261212T1915Z Loop A, axis scale-onramp;
adoption-finish under fleshout-20261212T2115Z (1915Z
worker cancelled after committing the flip, before
evidence/panel). Base cc240037e, prereg c37cf71ab frozen
before corpus, lever+instruments afd5094ed [needs-eyes],
flip e87ab8722 [needs-eyes] (CAPVOICETRUTH default ON,
=0 exact old). Fresh band 244101-244116 (prereg-verified).
Paired CAPVOICETRUTH 0 vs 1, competent, shipped-stack
substrate (flipped flags unset = ON: W5SEEK/MEETSUPPLY/
SIGNSCHOLAR/FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/ASKVOICE,
INITSTAMP unset; other opt-ins pinned =0 incl SOLESHORT),
120d death-aware win-truncated. Pilot 244101-108 paired,
extended pooled 244101-116 paired (32/32 files, errors 0,
anchor afd5094edacc both legs). Adoption re-derivation:
analyzer re-run pilot+pooled byte-identical to committed
summaries capvoicetruth-{pilot,pooled}-summary.json;
independent perseed read confirms flags differ ONLY in
capvoicetruth (0 vs 1) on all 16 seeds, identity fields
incl sat (analyzer list omits sat) zero diffs, utterance
blocker-naming substring check 18/18 treatment, 7/9
control unnamed. Proof scripts/test-sim-capvoicetruth-a.js
8/8 adoption re-run (default ON names blockers; =0 exact
old line+plain stamp key; last-gate, short-shape,
re-voice on blocker change, cap 3, CAPVOICE=0 silence,
broken controls detected). §15 panel attached
(capvoicetruth-panel-{before,after}.json.gz, compare
md/json — see Panel). Telemetry vs scale-wall baseline
attempted — REFUSED verbatim: "telemetry-check: refusing
recorder-corpus input: all 32 --current rows carry
top-level anchorCommit, so they are sweep recorder rows,
not runs." exit 2; baseline NOT rolled. src/js/table.js
only game-code file (diff master...HEAD -- src/ verified);
conversation.js / villager-objectives.js untouched.
Canon: docs/CANON.md + docs/TABLE.md read at prereg; no
canon doc covers capstone voice wording — ground truth
table.js fullSeatShortfall + TABLE.md seat pricing.

Instrument note (pilot v1): capvoicetruth-pilot-v1-
instrument-summary.json is the pre-fix analyzer read —
treatment truth 7/8, 1 "false" at 244107 d66, the
"Almost is not delivered." short frame missed by a
case-sensitive regex. That is an analyzer bug, not a
false game line: the line names its sole blocker
verbatim (quoted below). Fix (regex /i + proof case)
landed in flip commit e87ab8722; corrected pilot summary
truth 8/8. Both summaries committed so the correction
is auditable, not silent (§14 taxonomy rule).

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: corpus complete 32/32, errors 0 both legs,
flags exact (sole difference CAPVOICETRUTH, verified
per-seed), stack fires (control initStamps 10 + sweeps 7
+ launches 10; treatment identical 10/7/10).
PILOT GATE pass (8): treatment truth 8/8 = 100%
(>= 3 utterances), identity exact, sat/wins/national
7/7/6 = control (no catastrophic drop); extension earned.
PRIMARY pass (pooled): treatment truth 18/18 = 100%,
utterances 18 >= 6, defect-shape contact 13 >= 2
(uttered while another full-seat gate closed), control
silent-on-blocker 7 >= 1 (control truth 2/9 = 22% —
defect demonstrated on this band, not substrate-missing).
False lines 0 both legs.
IDENTITY pass: per-seed legs identical on won/national/
sat/full/fullEver/deedMet/faced5/wave5/lost/gameDays/
personDeaths/totalDeaths (adoption read adds sat to the
analyzer's list; zero diffs on every field, 16 seeds) —
voice does not perturb outcomes.
GUARDRAILS pass, all flat-equal: national 12 = 12,
wins 14 = 14, sat 14 = 14, full 1 = 1, wave5 7 = 7,
people deaths 98 = 98 (<= ceil(1.10x)), median gameDays
90 = 90, lost 2 = 2.
GO = GATE + PRIMARY + IDENTITY + GUARDRAILS; the
default-ON flip in e87ab8722 is earned under the frozen
prereg and stands (=0 exact old clause+key, [needs-eyes]).

## Wall numbers (pooled 16, both legs identical)

national 12/16, sat/table 14/16, full 1/16, fullEver
1/16, wins 14/16, wave5-unlocked 7/16, wave4 15/16,
deed-met at sit 7/16, deed-met-but-lesser 6/16 (sole
capstone-undelivered 5, compound scale-national+capstone
1), deed-unmet 7/16 (all wave5-never-unlocked), lost
2/16, median gameDays 90, people deaths 98 (wild 23,
monster 24, wound 10, sickness 9, starvation 7, stranger
5, thirst 4, arena 4, ambush 3, rest scattered), total
deaths 1280 (monster 1182), starvation 7. Classes:
full 1, deed-met-but-lesser 6, deed-unmet-at-sit 7,
lost 2. Organic read, plain: voice-only change — no
convergence claim. Ordinary villages on this band sit
lesser mostly; full seat gated first by wave-5 unlock
(9/16 never), then capstone delivery (6 deed-met sit
lesser on the undelivered capstone). This arm removes
only the silent-on-blocker voice at that choke: a
watcher now hears every other closed gate named.

## Sense-test (lines read, not just counted)

Worst control lines (silent-on-blocker, defect shape):
- 244114 d78 Raj Patel: "The ledger has a finished page
  in it — the capstone deed, the military tribute,
  deliverable now from Haven. Manaaki Moala and Leo
  Martin would be the two who leave — 2 payable veterans
  stand ready and the price is 2. It only waits on us
  choosing." Say-time missing: "only 0 of 2 different
  wave-5 monsters faced" — "only waits on us choosing"
  is the lie by omission; delivering still sits lesser.
- 244116 d77 Ava Garcia: "...deliverable now, from
  Haven, whenever we choose. Christian Bernstein and
  Carlos Diaz would be the two who leave — 2 payable
  veterans stand ready..." Same unnamed wave-5 gate.
Treatment, same seed-day (244114 d78 Raj Patel): same
frame + "But delivering it would not by itself open the
full seat — the ledger still wants: only 0 of 2
different wave-5 monsters faced." Truthful and plain.
Last-gate shape (244114 d79 Leo Martin, blockers close
overnight): "...deliverable now, from Haven, whenever
we choose... And that delivery is the last gate the
ledger names." The blocker-signature stamp re-voiced
next day — the village hears the gate close.
Short shape (244107 d66 Brooklyn Niu, the v1-instrument
line): "1 of 2 payable, short by 1. Almost is not
delivered. The count that calls it ready includes you,
and you cannot be the one who leaves. And even with
the pair standing, the full seat would still want: only
0 of 2 different wave-5 monsters faced." Honest count,
honest scholar-split, blocker named.
Short last-gate (244107 d79 Onni Korhonen): "...cannot
be delivered until that gap closes... Close that gap
and no other gate the ledger names stands in the way."
Multi-blocker (244115 d86 Caleb Jones): "...the full
seat would still want: only 1 of 2 different wave-5
monsters faced; standing is regional — the full seat
asks for national standing or higher." Both named.
Sense verdict: lines read as a person keeping a ledger,
not a system dump — organic blocker lists run 1-3 items
and stay readable; the clause never claims delivery
opens the seat when it would not, and says so when it
would. One nit, flagged for eyes: in the proof fixture
(early-game state) the clause lists 11 blockers in one
breath — unreachable organically at lesser-seat capvoice
time on this band (max 3), but a player who somehow
reaches capvoice state early would hear a wall of text.
Silence audit: eligible lesser+capvoice-state days with
no line — control 107 (stamp-same-state 101, other 6),
treatment 98 (stamp-same 49, cap-3 43, other 6). The
truth clause re-voices on blocker change, so treatment
speaks more (18 vs 9) and hits the unchanged cap 3 on
4 seeds; silence is stamp/cap discipline, not a stuck
voice. "Other" 6 both legs (pool/seat edge days) —
identical legs, not introduced by the clause.

## Panel (§15)

review_required screen (16 paired competent cases,
120d, substrate env, CAPVOICETRUTH declared intervention
before =0 / after =1, --par 4; both legs 16 cases, 0
cached): every observed metric delta exactly 0 — table
win/entry/sitting 0.875 = 0.875, national 0.75 = 0.75,
village deaths 80 = 80/run (cross-checks corpus
1280/16), player deaths 2 = 2, community loss 0.125 =
0.125. review_required is the screen label (luck
percentiles insufficient/not_observed), no
regression_watch. Panel is the instrument, prereg bars
the judge (§15) — verdict above stands; panel confirms
identity modulo voice at village level. Panel built
pre-rebase on e87ab8722 substrate (adoption-finish);
compare exit 2 is the review_required label, files
written.

## Village assessment

244114 is the arm working: Raj voices deliverable-but-
wave5-barred d78, Leo voices last-gate d79 after the
blocker closes, Manaaki voices short d87 — three honest
states in nine days, village still sits lesser d90 on
the undelivered capstone, but nobody was told delivery
alone would open the full seat. 244102 is the band's
only full seat (sit d96 full, won) and its two lines
were truthful in both legs. Who thrived/died: identical
both legs by construction (identity bar) — this arm
changes what is said, not who lives. Lost villages
244101 (d48, 11 people dead) and 244110 (d55, 12) never
reached capvoice state; voice is a late-game surface.
Blank filled: silent-on-blocker capstone voice (control
7/9 lines silent -> treatment 0/18, truth 22% -> 100%).
Blank documented: cap-3 now binds on 4 treatment seeds
(re-voice on blocker change spends the cap earlier);
if blocker sets churn more in other substrates the
voice could go quiet before the last gate — successor
candidate only if observed, not tuned here.

## Successor lever (smallest first, named not landed)

1. Wave-5 unlock remains first gate (9/16 never) —
   next axis pressure there, not more voice.
2. Capstone delivery itself: 6/16 deed-met sit lesser
   on the undelivered capstone (scholar-split payable
   short in 4) — the deed the voice now describes
   honestly still does not get delivered.
3. Cap-3 spend under blocker churn (above) — watch
   item for the next voice audit, no change now.

## Metric review (§14)

Bars held and bit: truth rate at say-time caught the
control defect exactly (7 silent of 9) and treatment
zero; contact floor (>= 2 defect-shape) was exceeded
13x over, so GO does not rest on a thin sample; identity
bar is the right judge for voice and held on every field
including sat. Weaknesses: (a) the analyzer's identity
list omits sat — adoption read covered it, successors
cloning this analyzer should add it; (b) v1 instrument
regex missed a capitalized frame — frame-pool audits
must match case-insensitively, and the v1 summary is
committed so the correction stays visible; (c) truth
rate counts a line naming every blocker as truthful
even if the list is long — readability (fixture 11-item
list) is sense-judged, not bar-judged; next voice prereg
could cap blocker-list length in the bar. Convergence:
converged on capstone-voice truthfulness for this
substrate; NOT converged on full seat — choke order
wave-5 unlock > capstone delivery > voice (now honest).

## Findings lines for coordinator

- [open] 2026-12-12 — table — CAPVOICETRUTH default ON
  GO pooled 16 (sim-capvoice-a, band 244101-116): truth
  18/18 treatment vs control 2/9 (silent-on-blocker 7),
  contact 13, identity exact all fields incl sat, wall
  flat (national 12, sat 14, full 1, wins 14, wave5 7,
  median 90, people 98), panel all-delta-0
  review_required, proof 8/8, =0 exact old. Flip
  e87ab8722 [needs-eyes] stands; adoption-finished
  under 2115Z.
- [open] 2026-12-12 — table — cap-3 binds earlier under
  blocker-signature re-voice (43 cap-3 silence days
  treatment vs 0 control; 4 seeds capped): watch for
  voice going quiet before last gate on churnier
  substrates; no tuning without observed harm.
