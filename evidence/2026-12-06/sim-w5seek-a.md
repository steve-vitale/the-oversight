# Wave-5 seek drive — EVIDENCE (arm sim-w5seek-a)

Run fleshout-20261206T0515Z Loop A, axis scale-onramp.
Base a88038edd, prereg decfbd529 frozen before corpus,
build 99593c7c0 (src/js/win-plan.js only + driver/analyzer/
proof). Fresh paired band 173101-173116 x 120d death-aware
win-truncated, door substrate matching w5contact
(DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT default ON,
WAITFULL/CAPFIRST OFF asserted), control W5SEEK=0 exact old,
armed W5SEEK=1. Pilot 8 paired: extension rule MET (errors
0, control sat 7/8, eligible 5/8, armed holder-days 153,
faced 9>=6, guardrails held) — confirm run, judged pooled
16. Proof scripts/test-sim-w5seek-a.js 8/8 pre- and
post-corpus. Telemetry vs scale-wall baseline attempted —
REFUSED recorder-corpus exit 2 (known); baseline NOT rolled.

## Verdict vs frozen bars (§14 binding): NO-GO
- GATE PASS: corpus 32/32, errors 0, control sat 15/16,
  eligible 10/16 (w5 unlocked + lesser priced).
- PRIMARY seek PASS: armed directed launches 21 (bar >=16)
  vs control 0; plan-w5 holder-days 351 (bar >=80) vs 0.
  Caveat: 18/21 directed launches are one seed (173113);
  median eligible seed directed 0-1. The belief exists now;
  launches mostly don't follow (party-stage wait, below).
- PRIMARY faced FAIL: distinct w5 faced at sit pooled
  armed 20 = control 20 (bar control+4); deed-slot met
  armed 6/16 = control 6/16 (bar +2). This miss is the
  NO-GO. No re-scoring.
- VOICE PASS: 11 lines on 8 seeds, 11/11 truthful (named
  faced count = census faced that day), <=2/seed, control 0.
  Present on 8/8 seeds where retarget/voice state fired
  (voiceEligibleSeeds 7 by retarget census; 173101 voiced
  d90 same-day as faced hit 2, holder-days 0 in census).
- IDENTITY PASS: control w5seek holder-days 0, voice 0,
  proof =0 fixture exact old.
- GUARDRAILS PASS: sat 15=15, wins 15=15, lost 0=0,
  starvation 1=1, vp deaths 67 vs 65 (bar +16).
- Enablement per prereg: NO-GO -> W5SEEK stays opt-in =1
  only; default NOT flipped. Unset/=0 exact old.
- PANEL §15: review_required (16 paired competent, 120d,
  W5SEEK declared intervention; compare attached
  w5seek-panel-compare.md). Table win/entry/sitting delta
  0 (0.9375 flat), national 0.5625 flat, community loss 0;
  village deaths/run +1.125 regression_watch (interval
  crosses 0), luck rows insufficient/not_observed. Panel =
  instrument, bars = judge; corroborates no wall movement
  and a small death cost to watch.

## Wall numbers (16 paired)
Control: national 9/16, regional 16/16, lesser-ever 16/16,
full-ever 0/16, sat 15/16 lesser, wins 15/16, wave4 16/16,
wave5-unlocked 10/16, faced pooled 20, deed-met 6/16,
median gameDays 94, lost 0/16, vp deaths 65, starv 1.
Armed: national 9/16, regional 16/16, lesser-ever 16/16,
full-ever 2/16, sat 15/16 (13 lesser + 2 full), wins 15/16,
wave4 16/16, wave5-unlocked 10/16, faced pooled 20,
deed-met 6/16, median 94, lost 0/16, vp deaths 67, starv 1.
One unsat both legs (173105, survived 120d lesser priced,
unlock d104, faced 1). Six seeds never unlock wave 5
(199-pin class, identical both legs — lever cannot act).

## Mechanism read (why faced didn't move)
Retarget fires and voice speaks, but three chokes remain:
1. Party-stage wait: retargeted holders sit at stage party
   (173107: 70 party holder-days vs 28 hunt in window);
   launchParty needs a Haven-idle trusted companion and
   mostly fails late-game, so directed launches are rare
   except 173113 (18). Holder-days without launches.
2. Deed-seek gate almost never consulted: gate w5seek seek
   fired 1 time pooled (173113); armed gate avoids vs w5
   6 (solo/unarmed or non-w5seek holders). Meetings still
   arrive incidentally (scholar/generic expeditions), same
   rate both legs — faced pooled identical 20.
3. Full seats moved anyway: armed full 2/16 vs control 0
   (173102 faced 5 vs 2, sit d97 full; 173111 faced 2=2
   but capstone/sit timing converted). Conversion here is
   trajectory/timing luck on top of deed-met seeds, not a
   faced-rate effect — do not claim the lever converts.
   Control deed-met 6/16 sat lesser every time (capstone/
   national co-binding, fullseat lever 2 stands).

## Sense-test (voice read verbatim, all 11 lines)
Villagers sound like people naming a real paperwork gap:
173102 d54 Viktoria: "The table's ledger wants two
different Producers faced before it calls our seat the
full one. We've faced none. I'm going out to meet one —
meeting counts, even if we run." d56, after spoiler faced:
"We've faced one of the Producers... I'm going out to find
the other kind — and if it runs us off, that still counts
as facing it." 173105 Owen, 173107 Wanjiru/Brian, 173111
Emad, 173113 Waad, 173115 Hans, 173116 Harrison — 4
templates across 11 lines, no same-seed repeat, counts
always true. Repetition risk is template-level (2 per
faced-state) if this ever defaults on; acceptable at
<=2 lines/run, flagged for a variety pass before enable.
Hunt/launch voice unchanged (depart beat). No robotic
spam observed.

## Village assessment
173102 armed: unlock d54, Viktoria voices deed d54/d56,
village faces spoiler d56, cancellation d57, timeslot
d72, finale_crew d75 (vKill), editor d89 — faced 5,
sits FULL beloved d97. Cost: Tashi dies to spoiler d85,
Oliver d93, vp deaths 5. Control same seed faced 2, sat
lesser d90. Who thrived: the village that heard the deed
early (unlock d54, long runway) — consistent with
w5contact runway finding. 173113 armed: 18 directed
launches, gate deed-seek fired once, faced 3=3 control,
sat lesser feared d94 (regional + no capstone named at
audit), vp deaths 3, all-deaths 122 vs 104 control —
seeking cost bodies without changing the seat. Blank
filled: deed belief + voice in floor-wait. Blank
documented: belief does not launch parties; party
formation late-game is the choke, then capstone.

## Residuals / next blanks
1. Launch choke: w5seek holders wait at party stage.
   Next lever shape: companion supply for deed parties
   (relax Haven-idle/trust for w5seek, or hunt-stage
   retarget preserving existing party) — fresh prereg,
   do not silently widen this arm.
2. 199-pin: 6/16 never unlock; lever inert there by
   design. Unlock timing remains co-binding (w5contact).
3. Capstone: deed-met lesser 6/16 control, 4/16 armed
   lesser deed-met — capstone roads (fullseat lever 2).
4. Voice template variety (4 templates) before any
   default-on reconsideration.

## Metric review (§14)
Bars held; the faced bar did its job — seek activity
(directed 21, holder-days 351) would have false-GO'd on
activity alone while faced was flat. Two metric notes for
next arm: (a) directed launches concentrated 18/21 on one
seed — add per-seed directed>=1 share bar; (b) holder-days
counts companion copies carrying needWave5 without the
w5seek stamp (351 vs stamped 234) — report both, judge on
stamped. Full-ever 2 vs 0 is NOT a primary metric and was
not re-scored as one. Convergence: converging — deed
belief/voice landed opt-in; faced rate unmoved; launch
choke named. Not converged.
