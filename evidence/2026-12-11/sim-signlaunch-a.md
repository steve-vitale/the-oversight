# Sign + launch together — EVIDENCE (arm sim-signlaunch-a)

Run fleshout-20261211T2215Z Loop A, axis scale-onramp.
Base 8e1114132, prereg 5cb2c6f7f frozen before build/
corpus, build dd93aee41 [needs-eyes]. Fresh paired band
188101-188116 x 120d death-aware win-truncated,
signscholar substrate exactly with SIGNSCHOLAR=1 BOTH
legs (DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT
default ON, WAITFULL/CAPFIRST OFF asserted, W5SEEK=1
MEETSUPPLY=1 DEEDPARTY=0 both legs), control
SIGNLAUNCH=0, armed SIGNLAUNCH=1 — only delta. Pilot 8
paired: extension rule MET, confirm run, judged pooled
16. Proof scripts/test-sim-signlaunch-a.js 8/8 pre- and
post-corpus. Telemetry vs scale-wall baseline attempted
— REFUSED recorder-corpus exit 2 (known); baseline NOT
rolled. Heartbeat attempt timed out at 30s (registry
jam, known; noted, not blocking). Band note: 188101-116
was whole-token unused in tracked evidence/scripts/docs
at prereg; sibling sim-bondvoice2-b ran its pilot on
188101-188108 in parallel on a different substrate/arm
(surfaced in sim-findings after corpus) — paired legs
here are unaffected, but the band is not fresh across
the whole fleet.

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO
- EXTENSION MET (pilot): errors 0, control sat 8/8,
  eligible 7/8, armed signLaunchLaunches 4>=1,
  directed-on-deed-unmet seeds 4>=1, faced 17>=14-1,
  sat 8=8, lost 0<=0+1. Confirm run.
- GATE PASS: corpus 32/32, errors 0, control sat 16/16,
  eligible 12/16.
- PRIMARY deed-met FAIL: armed 8/16 = control 8/16
  (bar +2). Faced pooled 29 vs 26 (+3) and full-ever
  3 vs 2, but every faced gain landed on a seed already
  deed-met in control (188103 faced 5=5 lesser->FULL,
  188106 2->3, 188108 2->4, 188102 2=2). No seed crossed
  deed-unmet -> deed-met. This miss is the NO-GO. No
  re-scoring. Pilot read was the same shape: deed-met
  5=5, faced 17 vs 14.
- MECHANISM PASS (bar as frozen): armed
  directed-on-deed-unmet seeds 4/16 (bar >=4/16),
  signLaunchLaunches 4 on 4 seeds, control signLaunch
  stats all 0. Honest read: the bar was absolute, and
  control already sat at it (4/16) — SIGNSCHOLAR=1 on
  both legs raised the directed baseline well above the
  signscholar-era 1/16 shape (scholar signs now aim
  brain launches: control directed 11 on 6 seeds,
  directed-on-scholar-sign 7). The lever fired exactly
  where designed (4 launches, all in the pilot half,
  all on deed-unmet seeds) but directed-unmet seed
  share did not move vs control (4=4) and total
  directed-on-deed-unmet launches fell 8->4 (earlier
  signlaunch + trajectory divergence; cooldown binds
  only signlaunch, not brain launches).
- VOICE PASS: signLaunchVoices 4 = signLaunchLaunches
  4, launch-reason lines 4, control 0, self-third-person
  0, 4/4 truthful against the sign census (below).
- IDENTITY PASS: control signLaunch stats all 0; proof
  =0/unset exact old incl. planted fresh-sign broken
  control, layer-missing inert; confirm half trajectories
  identical on all 8 seeds (seat/days/deaths equal; one
  no-companion block on 188111 changed nothing).
- GUARDRAILS FAIL (one): faced 29>=26, wins 16=16,
  lost 0<=0+1, median 94>=94-5, BUT starvation deaths
  armed 4 vs control 3 (bar <= control; the +1 is
  188102 armed). A guardrail miss is NO-GO on its own;
  primary already missed.
- Enablement per prereg: NO-GO -> SIGNLAUNCH stays
  opt-in =1 only, default OFF, landed with evidence
  (meetsupply/signscholar precedent). Unset/=0 exact old.
- PANEL §15: review_required (16 paired competent,
  120d, SIGNLAUNCH declared intervention; compare
  attached signlaunch-panel-compare.md). Table
  win/entry/sitting 1.0 flat, national 0.625 flat,
  community loss 0 flat; village deaths/run +0.625
  regression_watch (interval -0.5 to 2.25), player
  deaths/run -0.0625. Panel = instrument, bars = judge;
  corroborates no wall movement, small death cost to
  watch (corpus deaths 1233 vs 1223, vp deaths 93 vs
  96).

## Wall numbers (pooled 16 paired)
Control: national 10/16, regional 16/16, lesser-ever
16/16, full-ever 2/16, sat 16/16 (14 lesser + 2 full),
wins 16/16, wave4 16/16, wave5-unlocked 12/16, faced
pooled 26, deed-met 8/16, median gameDays 94, lost
0/16, vp deaths 96, starv 3.
Armed: national 10/16, regional 16/16, lesser-ever
16/16, full-ever 3/16, sat 16/16 (13 lesser + 3 full),
wins 16/16, wave4 16/16, wave5-unlocked 12/16, faced
pooled 29, deed-met 8/16, median 94, lost 0/16, vp
deaths 93, starv 4.
Death causes (vp): control monster 29, the wild 22,
alien 7, wound 5, starvation 3, thirst 4; armed monster
28, the wild 20, alien 7, wound 5, starvation 4, thirst
6. Four seeds never unlock wave 5 (188104, 188110,
188113, 188115 — identical both legs, lever inert by
design); eligible 12/16. Sign supply: control signs
noted 77, armed 68 (trajectory divergence), scholar
signs 23 both legs. Directed launches 11 both legs on
6 seeds; sign-ground picks 11 vs 13; holder-days 255
both, party-stage days 144 vs 147. Signlaunch blocks 8,
ALL no-companion (blocks == noCompanion pooled): the
companion gate, not food/wounds, is the remaining choke
inside the lever (188107: 5 tries, 5 no-companion,
33 party-days, directed 0 both legs).

## Mechanism read (why launch fired, deed-met didn't)
Sign+launch works as built: on 4 pilot seeds a fresh
sign launched a directed pair the same Haven tick,
before any brain lottery (188102 d76, 188103 d76,
188106 d80, 188108 d66 — two on scholar signs, two
first-person self-signs). But the seeds where a holder,
a fresh sign, and an old-eligible companion coincide
are seeds already meeting Producers: faced gains are
overshoot on deed-met villages, the meetsupply shape
again, now with launch supply added. The deed-unmet
seeds that never convert either never unlock wave 5
(4/16), unlock too late to hold a w5seek plan
(188105 unlock d95, 188109 d94, holder-days 0), or hold
a plan with no eligible companion (188107, 188112
28 party-days faced 1 both legs). Kill class: not
concept-dead as a launch verb (perception-clean, gated,
voiced, fired 4/4 tries that found a companion) but
CONCEPT-DEAD as a deed-met lever in this shape on this
substrate: launch supply was not the binding constraint
once scholar signs aim brain launches — companion
eligibility and deed-met-seed selection are. Durable
findings: directed baseline with SIGNSCHOLAR=1 both
legs is 6/16 seeds (not 1/16); signlaunch blocks are
100% companion-gate; confirm-half signlaunch supply
was 0 launches on 8 seeds.

## Sense-test (launch-reason lines verbatim, all 4)
188102 d76: "Luz met The Editor west of Haven, 2 days
ago," Raul says to Owen. "That is Producer country and
the deed is still short — we have faced only one kind
so far. We go and meet one." (sign: editor 3,4 d74
scholar source — true.) 188103 d76: Hannah points
south. "Marcus — Francesca met The Editor out that way
yesterday. No waiting for a party to happen by: the
sign is fresh, so we are the party." (editor 4,5 d75
scholar — true.) 188106 d80: Maya: "Ethan, with me. I
met The Rerun west of here yesterday. The ledger wants
two different Producers faced and we have faced only
one kind so far — we walk that sign now, while it is
fresh." (rerun 2,4 d79 maya — true, first person.)
188108 d66: Wanjiru: "Abdulaziz, with me. I met The
Timeslot southwest of here 3 days ago. The ledger
wants two different Producers faced and we have faced
only one kind so far — we walk that sign now, while it
is fresh." (timeslot 2,6 d63 wanjiru — true.) Villagers
sound like people acting on a named report the day it
matters; no spam (4 lines pooled, cooldown-bounded).
Around the launches the directed/empty lines stay
truthful (188103 empty return d88 after directed trips
d81/d85, then directed again d89/d93 — a village
working sign ground, not a script).

## Village assessment
188103 armed: unlock d62, Francesca's scholar sign of
the Editor south d75, Hannah launches Marcus on it d76
without waiting for the dawn lottery; directed trips
follow (d81, d85, empty d88, d89, d93), faced 5, sits
FULL d94 where control sat lesser d96 — the one seat
conversion, on a village already deed-met by contact.
Who thrived: Hannah's party; nobody extra faced a first
Producer. 188107 armed: unlock d56, signs noted 4,
holder waits 33 party-days, signlaunch tries 5 times
and finds no old-eligible companion every time; faced
2, sits lesser d90, identical to control. Blank filled:
fresh sign as a launch reason with gates + voice.
Blank documented: companion eligibility (trust/profile/
Haven-sensed) is the choke the lever cannot cross
without becoming DEEDPARTY; deed-unmet seeds mostly
lack unlock/holder/companion, not launch intent.

## Residuals / next blanks
1. Companion eligibility inside signlaunch: 8/8 blocks
   no-companion. Widening the pool is DEEDPARTY's lever
   (concept-dead alone); sign+launch+widened-companion
   is the untested triple — a new arm, not a re-score.
2. Directed baseline moved: with SIGNSCHOLAR=1 both
   legs, control directed-seed share is 6/16. Future
   meeting-supply bars must be deltas vs that control,
   not absolutes from the 1/16 era.
3. Deed-unmet seed anatomy: 4/16 never unlock, 2/16
   unlock after d94 with no holder — unlock timing /
   holder supply, not launch, bounds those seeds.
4. Starvation +1 (188102): one death, guardrail-binding
   as frozen; watch if any successor arm launches more.

## Metric review (§14)
Primary held: deed-met caught overshoot faced (+3) and
a full-seat conversion on an already-deed-met seed that
faced/full-ever would have false-GO'd. Mechanism bar
was mis-shaped for this substrate: absolute
directed-unmet seeds >=4/16 passed at exactly the
control level because SIGNSCHOLAR=1 both legs raised
the baseline after the bar's 1/16 shape was named.
Next run: mechanism = delta vs control (directed-unmet
seeds armed >= control+2) AND signLaunchLaunches >=1.
Starvation guardrail (<= control, no slack) bound on a
single death — as frozen it is honest, but a successor
prereg should say whether +1 pooled starvation is the
price it refuses or noise it tolerates, before corpus.
Convergence: converging — sign+launch built, fired,
faced moved, deed-met flat; choke re-named companion
eligibility + deed-unmet seed anatomy. Not converged.

## Findings lines for coordinator (append to sim-findings.md)
- [open] 2026-12-11 — scale-onramp — sign+launch together (SIGNLAUNCH) launched 4 directed pairs on 4/16 seeds, faced 29 vs 26, full-ever 3 vs 2, but deed-met flat 8=8 and starvation 4 vs 3 NO-GO: gains land on already-deed-met seeds; all 8 signlaunch blocks were no-companion (sim-signlaunch-a).
- [open] 2026-12-11 — win-plan — with SIGNSCHOLAR=1 on both legs the directed baseline is 6/16 seeds / directed-unmet 4/16 in control (scholar signs aim brain launches); meeting-supply mechanism bars must be deltas vs control, not absolutes from the 1/16 era (sim-signlaunch-a).
