# Meeting supply for deed hunts — EVIDENCE (arm sim-meetsupply-a)

Run fleshout-20261211T1915Z Loop A, axis scale-onramp.
Base 86326442c, prereg 03592ea67 frozen before corpus,
build fea85c2ec [needs-eyes] + pilot-v1 inert fix
6b98e5ac7 + voice-stamp fix 89f2cb4eb. Fresh paired band
181101-181116 x 120d death-aware win-truncated, door
substrate exactly as deedparty/w5seek (DOORCHOICE=1
DOORPERSON=1, DOORVOICE/DOORREACT default ON,
WAITFULL/CAPFIRST OFF asserted), W5SEEK=1 both legs,
DEEDPARTY=0 both legs, control MEETSUPPLY=0, armed
MEETSUPPLY=1. Pilot 8 paired: extension rule MET,
confirm run, judged pooled 16. Proof
scripts/test-sim-meetsupply-a.js 12/12 pre- and
post-corpus. Telemetry vs scale-wall baseline attempted
— REFUSED recorder-corpus exit 2 (known); baseline NOT
rolled.

## Pilot v1 inert — substrate finding (bars unchanged)
First pilot: signs noted 11, directed launches 0, legs
identical on every number. Cause: aim gated on the
LAUNCHER's plan w5seek stamp, but the brain party_launch
launcher is often a table/veteran holder (needWave 5,
w5seek=false) while the stamp rides on the companion
(181104: every post-sign launch). Fix within prereg
shape: the deed PARTY aims on any member's w5seek stamp.
Summary preserved as meetsupply-pilot-inert-summary.json.
Pilot re-run same band/seeds/bars (control kept —
MEETSUPPLY=0 exact old, fix cannot touch it). Voice
construction fix after pilot v2: empty-return line now
shares the <=1/day stamp (pilot v2 spoke empty+directed
same day on 181104); voice consumes no RNG, armed
181104 re-run byte-identical trajectory (sit d93 lesser,
115 deaths), confirm legs ran fixed code.

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO
- EXTENSION MET (pilot v2): errors 0, control sat 7/8,
  eligible 6/8, armed directed 3>=1, faced 12>=8,
  sat 7=7, lost 1=1. Confirm run.
- GATE PASS: corpus 32/32, errors 0, control sat 14/16,
  eligible 12/16.
- PRIMARY faced FAIL: faced pooled armed 29 vs control
  25 (+4, meets the +4 half) BUT deed-met armed 7/16 =
  control 7/16 (bar +2). This miss is the NO-GO. No
  re-scoring. Pilot scaled read was the same shape:
  faced 12 vs 9 (+3), deed-met 3=3.
- MECHANISM PASS: directed launches 5 on 3 seeds,
  sign-ground picks 13, control directed 0. Signs noted
  50 armed. Holder-days fell 398->305, party-stage days
  182->115 (deed met/standdown earlier on directed
  seeds, not queue refill).
- VOICE PASS: 5 lines pooled, <=1/day/seed, control 0,
  5/5 truthful against sign census (below).
- IDENTITY PASS: control meet stats/voice all 0; proof
  =0 exact old incl. planted-sign broken control and
  unset/=0 byte-identical target/duration; MEETSUPPLY=1
  with W5SEEK=0 inert.
- GUARDRAILS PASS: sat 14=14, wins 14=14, lost 1=1,
  starvation 4=4 (bar +4), vp deaths 93 vs 87 (bar +16).
- Enablement per prereg: NO-GO -> MEETSUPPLY stays
  opt-in =1 only, default NOT flipped. Unset/=0 exact old.
- PANEL §15: review_required (16 paired competent, 120d,
  MEETSUPPLY declared intervention; compare attached
  meetsupply-panel-compare.md). Table win/entry/sitting
  delta 0 (0.875 flat), national 0.6875 flat, community
  loss 0; village deaths/run +1.375 regression_watch
  (interval -0.375 to 5.125). Panel = instrument, bars =
  judge; corroborates no wall movement, small death cost
  to watch (vp deaths +6 pooled in corpus).

## Wall numbers (pooled 16 paired)
Control: national 11/16, regional 15/16, lesser-ever
15/16, full-ever 3/16, sat 14/16 (11 lesser + 3 full),
wins 14/16, wave4 16/16, wave5-unlocked 13/16, faced
pooled 25, deed-met 7/16, median gameDays 94, lost 1/16,
vp deaths 87, starv 4.
Armed: national 11/16, regional 15/16, lesser-ever
15/16, full-ever 3/16, sat 14/16 (11 lesser + 3 full),
wins 14/16, wave4 16/16, wave5-unlocked 13/16, faced
pooled 29, deed-met 7/16, median 93, lost 1/16, vp
deaths 93, starv 4.
Death causes (vp): control monster 31, the wild 19,
wound 7, alien 6, starvation 4; armed monster 34, the
wild 20, alien 7, wound 6, starvation 4. Three seeds
never unlock wave 5 (181103 lost d82, 181107, 181112);
181110 never offered, survived 120d faced 3 — lever
inert there by design (no w5seek holder).

## Mechanism read (why faced rose, deed-met didn't)
Sign ranging works where it fires: 5 directed launches,
13 sign-ground picks, gate seek contacts 5->11. But the
faced gains land on seeds already deed-met in control:
181104 faced 2->5 (deed-met both; armed sat LESSER d93
vs control FULL d97 — meetings overshoot, sit-first
takes the lesser seat earlier), 181116 faced 2->5
(deed-met both), 181109 faced 4->2 yet sat FULL d90 vs
lesser d95 (conversion timing, not faced count). No seed
crossed from deed-unmet to deed-met. Supply is thin and
late: signs noted on 9/16 seeds but directed launches
on only 3 — signs arrive after deed-met/standdown, at
the Haven tile (no direction in them: 181102 three
timeslot signs at 4,4), or while holders wait at party
stage (181113: 29 party-days, 0 launches — launch choke
again) or with no holder at all (181110). Companion
supply was concept-dead; meeting supply in this shape
is real but mis-aimed in time: it deepens meetings for
villages already meeting Producers. Kill class: not
concept-dead — mechanism fired, faced +4 pooled — but
deed-met conversion needs sign BEFORE first facing or
launch supply for sign-holders; as a deed-met lever on
this substrate it is NO-GO. Durable findings: sign store
+ party-stamp aim + sign-ground weight all work and are
perception-clean; launcher-vs-companion stamp split is
a substrate fact future arms must respect.

## Sense-test (meet lines verbatim, all 5)
181104 d83: "Ruby brought word of The Spoiler northeast
of Haven, 4 days ago," Aki says. "That's where the
Producers are working. We walk the sign." (sign: spoiler
5,3 d79 ruby met — true.) d88 empty: "We walked the
sign and found nothing with a face," Aki says.
"Producer country, and no Producer." d92: "Aki brought
word of The Editor northeast of Haven, yesterday," Aki
says. (editor 8,0 d91 aki gave-room — true; self-source
third person reads robotic.) 181109 d60: Zoe points
northwest. "Zoe slipped past The Spoiler out that way
2 days ago. No more ranging blind — we go where one was
seen." (spoiler 3,3 d58 zoe evaded — true; self-source
again.) 181116 d62: Diana: "Diana saw The Timeslot
northeast of here 2 days ago. Producer country — we
range that way and meet one of them." (timeslot 8,0 d60
diana gave-room — true.) Villagers sound like people
walking a named report; fix before any default: first
person when source == speaker. No spam (<=1/day).

## Village assessment
181104 armed: unlock d72, Ruby meets spoiler d79 sign
northeast, Aki ranges on it d83, returns empty d88,
ranges again on Marcus's cancellation sign, meets
timeslot/spoiler/editor by d93, faced 5 — and sits
lesser d93 where control, facing 2, sat full d97. Who
thrived: nobody extra; the village met the show five
times and took the smaller seat sooner. 181109 armed:
Zoe evades spoiler d58 northwest, party walks her sign
d60, faced spoiler+timeslot d62-63, sits FULL d90
(control lesser d95 faced 4). Blank filled: Producer
sign with place/source/day, directed ranging, honest
empty/stale voice. Blank documented: sign arrives too
late / at Haven / without a launching party on most
seeds; deed-met seeds are made before sign supply
exists, or not at all.

## Residuals / next blanks
1. Sign timing: capture scholar-perceived Producer sign
   (v1 excluded) and Haven-tile sign place quality
   (node stale at fight time?) — supply before first
   facing is the deed-met window.
2. Launch choke for sign-holders (181113 party-stage
   wait) — companion supply was concept-dead as faced
   lever, but sign+launch together is untested.
3. First-person voice when source == speaker.
4. Capstone/sit timing: faced overshoot + sit-first
   converts full to lesser (181104) — delivery actor
   arm (sibling sim-capdeliver-a) owns that surface.

## Metric review (§14)
Bars held: faced +4 alone would have false-GO'd on
overshoot meetings; deed-met half caught it. Mechanism
bar (directed>=1) was too weak to judge supply — next
arm should bar directed-seed share or directed launches
on deed-unmet seeds. Faced pooled remains a useful
secondary; deed-met is the honest primary.
Convergence: converging — meeting supply built, fired,
faced moved, deed-met flat; choke re-named sign timing
+ launch supply. Not converged.

## Findings lines for coordinator (append to sim-findings.md)
- [open] 2026-12-11 — win-plan/brain — deed-party aim must read any member's w5seek stamp: brain party_launch launcher is often unstamped (table/veteran) while companion carries w5seek (sim-meetsupply-a pilot v1 inert, directed 0 with signs noted).
- [open] 2026-12-11 — scale-onramp — meeting supply (Producer sign ranging + sign-ground weight) faced +4 pooled 16 but deed-met flat 7=7 NO-GO: gains land on already-deed-met seeds, sign supply late/Haven-tile/no-launch on most seeds (sim-meetsupply-a).
