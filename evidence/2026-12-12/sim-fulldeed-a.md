# Full-after-deed pricing census — EVIDENCE (arm sim-fulldeed-a)

Run fleshout-20261212T1315Z Loop A, axis scale-onramp.
Base 33d593b78, prereg d106ae037 frozen before corpus,
instruments 8e41f50de. Band 236101-236116 (whole-token:
only 236101 as range-bound mention in journey r357/r358
preregs, not a used seed; rest zero hits, filenames
none, live claims assign 236 here, sibling 237, Loop B
233/234 claimed actual 235). Single leg, competent,
120d death-aware, shipped defaults: stack flags UNSET
= ON, opt-ins pinned =0 (SIGNLAUNCH/COMPWIDE/
HOLDERSUCC/RANGERSTAMP/FRAGILESWEEP/WINDOWRESTRAINT/
WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/SOLESHORT/
VETPAIR — VETPAIR absent in src/js on this base).
Pilot 8 GO (gate+completeness+contact; deed-met 2,
deed-unmet 6), extended pooled 16 (16/16, errors 0;
pilot driver hit a 900s timeout under sibling load
after 6 seeds, remaining seeds resumed, none re-rolled).
Proof scripts/test-sim-fulldeed-a.js 8/8 pre+post
corpus. Identity: 236106/236109 re-run
FULLDEED_CENSUS=0 — won/lost/gameDays/deaths/sit/says
all identical. Summaries fulldeed-{pilot,pooled}-
summary.json; perseed-fulldeed-a/ (16 files). §15 panel
N/A single-leg census (prereg). Telemetry vs scale-wall
baseline attempted — REFUSED verbatim: "telemetry-check:
refusing recorder-corpus input: all 16 --current rows
carry top-level anchorCommit, so they are sweep recorder
rows, not runs... Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
exit 2; baseline NOT rolled. No src/js change.
conversation.js/competent.js untouched.

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0, flags exact (flipped recorded
unset, opt-ins =0), stack mechanism fires (initStamps
16, sweeps 6, deedparty launches 20). COMPLETENESS
pass: residual 0, every seed exactly one terminal
class, census coverage min 0.967, sit snapshot 16/16.
CONTACT pass: deedMetAtSit 9 (bar >=3). IDENTITY pass
(above). The gap is priced, below.

## Headline: the capstone is the whole deed->full gap

Deed-met at sit 9/16, full 3/16, deed-met-but-lesser
6/16 — and ALL 6 lesser seeds are priced by exactly
one family: capstone-undelivered 6/6 (sole gate 5,
compound with scale-national 1). Nothing else prices
anything on deed-met seeds: ladder peak 3 on 16/16
(nationalCounted 55-92 vs 40 needed), contests 7-13
(need 3), crises 3-4 (need 3), integration stage 3
(need 2), food deed met 16/16, waves w1-w4 faced
12-26/9-15/5-8/3-7 vs needs 5/5/4/3, scale national
15/16 (only 236112 regional). The deed gate itself
(deedGateReady ok) held on 8/9 deed-met seeds; the
ninth (236112) missed only scale. Full seats all
delivered military_tribute at the sit dawn
(236109/236110/236114). Charter route: chartered
links 0/16 at sit. Embassy route: bundle feasts 0/16
at sit (stage 3 everywhere — the bundle, not the
stage, is dead). Tribute is the only live road, and
it prices in payable veterans, not readiness.

## Priced gate table (deed-met-but-lesser 6, at sit)

seed sit deedMet runway gates capstone-class routes(vet/pay, charter, bundle)
236106 93 65 28 sole capstone ready-not-payable 2/1, 0, no
236107 97 82 15 sole capstone ready-not-payable 2/1, 0, no
236111 90 82 8 sole capstone ready-not-payable 2/1, 0, no
236112 90 90 0 scale+capstone ready-payable 2/2, 0, no
236113 90 75 15 sole capstone never-ready 1/0, 0, no
236115 90 88 2 sole capstone ready-not-payable 2/1, 0, no

Daily census splits the 6 into three mechanisms:
(a) PAYABLE WINDOW MISSED (2): 236106 deedOk+payable>=2
on d66-76 (11 days, capvoice named Victoria/Kate then
Kate/Maya deliverable d58/d67), 236111 deedOk+payable
d82-87 (6 days) — a payable veteran then died/left and
by the sit dawn payable was 1. Competent delivers only
at the preview-ready sit dawn (deliver-first); nobody
delivers during the floor-wait while the deed stands
complete and the pair stands ready. A human player
could have; the voice told them to.
(b) SCHOLAR SPLIT, NEVER PAYABLE (2): 236107 tribute
ready d71-97 (27 days) payable never above 1;
236115 ready d82-90 payable never above 1. Readiness
counts the scholar (Steve 2026-11-10), delivery pays
2 non-scholar veterans — the second payable veteran
never existed. This is the open scholar-payment
steve-call, now priced at 2/16 seeds on this band.
(c) VETERAN DIED, NEVER RE-BLOODED (1): 236113 tribute
ready d59-63 (payable 1 even then), then a veteran died;
sit veterans 1 (the scholar) payable 0 despite faced5=5
and runway 15d. Plus (d) 236112: ready-payable from
d81, deed met only on sit day d90, still regional —
delivery alone would not have made it full; scale was
co-binding.
Gate-days in deed-met window: capstone-undelivered
29/16/9/1/16/3 days on the six lesser seeds (the full
window, every day — it never closes early); scale 1d
(236112). Full seeds closed capstone only at sit dawn
(gate-days 10/2/25, crises 2d on 236114 early window).

## Terminal census (pooled 16)

full 3 (236109/110/114, all tribute), deed-met-but-
lesser 6 (above), deed-unmet-at-sit 7 =
wave5-never-unlocked 5 (236103/104/105/108/116),
unlocked-no-contact 1 (236102, unlock d92 sit d93
sat-before-runway, crises 2/3 co-short),
contact-faced-1 1 (236101, unlock d88, faced 1,
tribute was ready d59 then veteran died, sit 1/1).
lost 0, never-sat 0, full-ever-lesser 0, residual 0.
Deed-unmet seeds also all capstone-undelivered
(never-ready 7/7; charter/bundle 0) — capstone would
price them next even if the deed landed.

## Wall numbers (pooled 16, single leg shipped defaults)

national 15/16, sat 16/16, full 3/16, full-ever 3/16,
wins 16/16, wave5-unlocked 11/16, wave4 16/16,
deed-met-at-sit 9/16, median gameDays 91, lost 0,
starvation 0, people deaths 89 (5.56/run), monster
deaths 1235 (activity). People causes: the wild 23,
monster 20, a stranger 7, alien 6, ambush 5,
wound-that-wouldn't-close 5, contest 3, sickness 3.
Vs stackflip treatment band (deed 5, full 3, wave5 8,
national 15): this band deeds more (9) and unlocks
more (11) yet full is flat at 3 — the extra deed-met
villages all stopped at the capstone. Band variance
in deed/unlock, mechanism identical.

## Sense-test

Voice explains lesser-vs-full honestly and by name —
where it speaks. Audit + shortfall at every lesser sit
names the exact missing gate ("For a full seat, the
ledger still wants: no capstone deed delivered
(military tribute, trade charter, or feast embassy)"
236106/107/111/113/115; 236112 adds regional scale
truthfully). CAPVOICE names the scholar split in plain
words before the sit: 236115 d83 Hector Fischer "1 of
2 payable, short by 1... The count that calls it ready
includes you, and you cannot be the one who leaves";
236107 d72 David Kim same shape. Deliverable windows
are voiced with names (236106 d67 Kate Ding and Maya
Singh; 236112 d81 Meera Reddy and Fiona Cisse) — a
player hearing that and not delivering made a choice.
Gaps: 236111 had a 6-day deedOk+payable window with
ZERO capstone-deed lines (cap/state-change/speaker
pool silence — the one seed where nobody said it);
236113's voice stopped after d60 while the veteran
died and the window closed silently. Audit lesser line
still leads "waves 1-3 faced" before naming w4/w5
counts — truthful, slightly burying the deed.

## Village assessment

236106 is the near-miss that prices the lever: deed
done d65, two payable veterans standing d66-76,
villagers naming them, then one dies and the village
sits lesser d93 with faced5=4 and everything else
overflowing. 236107/236115 did everything except
produce a second non-scholar wave-4 killer — the
scholar blooded, one villager blooded, and the table
priced the scholar's own kill at zero payable.
236113 faced five Producers and still could not field
two living veterans. Who thrived: 236109/110/114
delivered tribute and sat full (236110's second
payable veteran only stood on the sit dawn itself).
Who bled: people deaths 89, worst 236106 (14) — the
deed-met villages pay in people (6 lesser seeds: 14/
3/10/9/8/3). Blank filled: the deed->full gap has a
name, a count, and a day-price. Blank documented:
charter and embassy are decoration on this substrate
(0/16, 0/16); tribute-or-nothing is the real capstone.

## Successor lever (ranked, expected conversion, not landed)

1. Deliver in the window: when deedGateReady ok +
   ladder peak>=3 + capstone payable-ready during the
   floor-wait, deliver then (SOLESHORT shape already
   exists opt-in in competent; villager voice already
   names the pair). Expected +2 full on this band
   (236106/236111; 3->5). Bounded to deed-complete so
   the CAPDELIVER early-delivery failure (mercy window
   starving unbanked deeds) cannot recur — deeds are
   banked before delivery. Test SOLESHORT flip paired.
2. Scholar-split payment (Steve-call): what the
   scholar pays when the pair is scholar+1. Expected
   +2 (236107/236115) if a payment exists; design
   ruling, not tuning.
3. Second payable veteran drive (sibling vetpair):
   blood a second non-scholar wave-4 killer and keep
   both alive. Expected up to +3 (236107/113/115),
   overlapping #2; also feeds wave5-never-unlocked 5.
4. Charter/embassy revival: 0/16 both routes — any
   conversion is speculative until a route exists in
   ordinary play; priced last.

## Metric review (§14)

Bars held; contact bar (deedMet>=3) was met at 9 and
the pricing pool was deep enough to split mechanisms.
The terminal-class set earned its keep: without the
capstone sub-classes (ready-payable / scholar-split /
never-ready) all 6 lesser seeds would read as one
"capstone" blob and lever #1 (window) vs #2 (ruling)
vs #3 (drive) could not be priced apart. Weakness:
daily census granularity — 236110's payable pair
stood only intraday on the sit dawn (daily maxPay 1,
delivered anyway); sit-dawn snapshot catches the
outcome but not the hour. Future censuses should
record capstone readiness at the deliver-first call.
Convergence: converging on the deed (9/16 deed-met,
wave5 11/16 under shipped defaults) and NOT converged
on full (3/16; capstone prices 6/9 deed-met villages,
charter/embassy dead). Ordinary villages now reach
the deed and stop at paperwork — that is the wall
this run measured, not moved.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan/table — full-after-deed
  pricing census (sim-fulldeed-a, band 236101-116,
  shipped defaults): deed-met 9, full 3, deed-met-
  lesser 6, deed-unmet 7 (never-unlock 5/no-contact 1/
  faced-1 1), residual 0. ALL 6 lesser priced by
  capstone-undelivered (sole 5, +scale 1); ladder/
  contests/crises/stage/food/w1-w4 price nothing
  (peak3 16/16, counted 55-92). Charter 0/16, bundle
  0/16 — tribute only road. Mechanisms: payable
  window missed 2 (236106 11d, 236111 6d deedOk+
  payable, veteran died before sit-dawn-only delivery),
  scholar-split never-payable 2 (236107/115), veteran
  died 1 (236113), scale co-binding 1 (236112).
  Successor: deliver-in-window (SOLESHORT shape)
  expected +2; scholar payment steve-call +2; vetpair
  up to +3. No src/js change.
- [open] 2026-12-12 — table voice — capvoice silent on
  236111's whole 6d deliverable window (0 capstone
  lines) and after 236113's veteran death; audit/
  shortfall/CAPVOICE otherwise name the exact gate
  and scholar split truthfully.
