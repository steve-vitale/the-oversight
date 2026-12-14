# Capstone-first active wait (CAPFIRST) — EVIDENCE (arm sim-capfirst-a)

Run: fleshout-20261205T1715Z (Loop A). Axis: scale-onramp.
Base c9547a839; prereg 366c55a6c; build c34e8a6b3;
proof 22/22 pre-corpus, post-corpus (waitfull 21/21,
sitverb 20/20). Rebased onto master a68dadb9c before
evidence commit (exports-line conflict vs retend2,
resolved keeping both; proof 22/22 + waitfull 21/21
post-rebase; corpus/panel judged on c9547a839
substrate, disclosed, not re-run). Fresh band 157101-157116, 16 seeds x
150d death-aware, paired control (WAITFULL=1 CAPFIRST=0,
passive wait) / armed (WAITFULL=1 CAPFIRST=1), both
pinned COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host
SITVERB=1; DOORCHOICE/DOORTIE/FLEESTAY/RETEND/RETEND2/
RAISER_SEAT/ANSWERMAIL_DRIVE unset (OFF), CORPSEGEAR/
GRANTVOICE unset (ON at base). Policy-side only, no
src/js change, no win price / deed gate / bar touched,
door first-option unchanged. Pilot §9: waited 5/8,
capfirst deliveries 3/8, wins 8=8, 0 errors — extend
rule met, judged on full 16. (Panel after-leg died in
a VM restart; re-run, cases deleted, panel.json.gz +
compare committed.)

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **GATE: PASS.** Control sat 15/16 (bar >=8), 0
  instrument errors both legs, corpus 32/32.
- **MECHANISM: PASS.** Armed capfirst pre-deed
  deliveries 7/16 seeds (bar >=3), all military_tribute
  (d90-108); charter/embassy never ready, as before.
- **PRIMARY: FAIL.** Armed full seats **2/16** vs
  control **6/16** (delta **-4**; bar delta >=+2 AND
  armed full >=4). Conversions 0; reverse-conversions
  4 (157102/157110/157111/157114 control-full ->
  armed-lesser); 157107/157108 full both legs. Banking
  the capstone early does not convert — it destroys
  full seats passive waiting would have earned.
  **NO-GO**, classified CONCEPT-DEAD as staged (§14a):
  mechanism fired at rate, metric was fair, the concept
  failed on its merits — see autopsy. No re-scoring.
  CAPFIRST stays default OFF; no flip.
- **SECONDARY: PASS.** Sat 15=15, wins 15=15 (bars
  armed >= control - 1). Every sitting won both legs;
  157112 unsat/unwon both legs (survived to horizon).
- **GUARDRAILS: PASS (all pooled paired counts).**
  Starvation 5 -> 5 pooled (bar <=+2), per-seed armed
  <= control+1 on 16/16; vp (people) deaths 123 -> 113
  pooled (-10, bar <=+30 — mercy does cut the bleed);
  villages lost 0 -> 0. No per-100d rate bars used.
- **Panel §15:** review_required (16 paired competent,
  CAPFIRST declared intervention; compare attached
  capfirst-panel-compare.md). Table win/entry/sitting
  0.9375 flat, national 0.8125 flat, community loss 0
  flat, village deaths/run 96.19 -> 92.69 — all
  no_material_signal; review rests on player
  named-class access regression_watch (-0.0625) and
  luck rows. Panel cannot see seat kind; the primary
  (full 6 -> 2) is invisible to it. Panel = instrument,
  bars = judge.

## Wall numbers
Control (passive wait): national-ever 13/16 (625
national-days), regional 16/16, lesser 16/16, full-ever
6/16, sat 15/16 (9 lesser + 6 full, sit d90-151),
wins 15/16 all Feared, wave4 16/16, wave5 11/16,
median gameDays 103, villages lost 0/16, vp deaths
123, starvation 5 pooled, all deaths 1,539, waited
10/16 (99 wait dawns), capstone delivered-ever 6/16.
Armed (capstone-first): national-ever 13/16 (597
national-days), regional 16/16, lesser 16/16, full-ever
2/16, sat 15/16 (13 lesser + 2 full, sit d90-140),
wins 15/16 all Feared, wave4 16/16, wave5 11/16,
median gameDays 99, villages lost 0/16, vp deaths 113
(-10), starvation 5 pooled, all deaths 1,483, waited
10/16 (137 wait dawns), capfirst deliveries 7/16,
delivered-ever 7/16. Died waiting: 0 both legs.
Note the control itself: passive wait full 6/16 on
this band/substrate vs 2/16 on the waitfull band —
CORPSEGEAR-on substrate and/or band strength; the
waitfull NO-GO was against sit-first, this arm's
control shows waiting converts at rate here.

## Autopsy — why banking early forecloses the deed
Two coupled mechanisms, both visible per-seed:
(1) **Mercy freezes deed progress.** Delivery opens
tableActive() sanctity: villager expeditions/win-plan
(the main distinct wave-5 contact channel) suspend;
only scholar tile trips still roll encounters, and
they do not close the gap. Post-delivery deed reads:
157102 w5 0 at d90 delivery, still 0 at d136 bound
(46 days, D 2->2); 157111/157114/157115 w5 frozen at
1; 157110 w4 2->3 only. Only 157107/157108 (w5 1->2)
closed, both already full in control. The prereg's
"scholar trips keep w5 reachable" premise was wrong
at rate: reachable in principle, ~2/7 in practice,
and those needed only one distinct.
(2) **The living-floor guard is not price-aware.**
Tribute removes 2 living; villages delivering at
living 6 land at 4, and waitFullDecision's floor
(living <=4) sits them lesser the next dawn —
157114/157115 delivered d93/d98 at living 4, sat
lesser d94/d99; 157111/157110 same end reason within
6-12 days. The prereg price-adjusted only the
living-drop baseline, not the floor. 4 of 7 deliveries
ended deterioration-living-floor. Even fixing the
floor, (1) leaves 157102-style bound expiry with the
deed frozen — the floor explains the speed, mercy
explains the outcome.
Passive waiting's bleed is also its deed engine:
villagers fighting wave-4/5 monsters is what banks
distinct deeds AND veterans. Removing the pressure
removes the progress. The capstone-payability blank
from waitfull is real, but paying early trades the
payability problem for a deed problem that is worse.

## Sense-test
Delivery reads honest and priced: 157102 d90 "◈ THE
TRIBUTE — Bautista and Ruby walk out of Haven in the
table's service, two fighters the galaxy asked for by
name. The village is smaller tonight. The deed is
done — the seat still waits on the deeds." + mercy
line "the world holds its breath. The wild can still
take your food — but it cannot take your people."
The audit then names the remaining leg plainly
(157102 d136 "only 0 of 2 different wave-5 monsters
faced"; overtime "2 weeks kept waiting, 5 of Haven
lost meanwhile. Every door's standing −23" — note
mercy holds monster deaths, not all loss). Flags:
(1) villager voice is the same recycled ring-of-light
template as waitfull (157102 d98/d110/d125, three
speakers, identical line; also pre-offer d63/d85) —
nobody names the tribute, the departed veterans, or
why the village waits; the two named fighters walk
out and the village says nothing about them.
(2) Overtime voicing under mercy still threatens
"wave 4–5 monsters return as RERUNS... Raids come
sooner" (157102 d113/d136) while sanctity suspends
that pressure — the standing dock is real, the
monster threat is not; a player who banked the
capstone is told to fear what the mercy line just
promised away. Game-side voicing tension, filed as
observation, not fixed here (policy arm).

## Village assessment
Who banked and converted: 157107 (delivered d91,
full d93, 4d sooner than control) and 157108
(delivered d90, full d119, 19d later) — both full
either way. Who banked and lost the full seat:
157102 (46d frozen at w5 0, bound, lesser d136 vs
control full d106), 157110/157111/157114 (floor-
seated lesser within days; control full d151/d103/
d103), 157115 (lesser both, armed 29d sooner, vp
15->11 — the one seed where banking plainly helped
the village if not the seat). Who never delivered:
9 seeds (hopeless D>=4 x5, hard-stop, deterioration,
unsat 157112 identical both legs). Sat/wins held
15/15; the price was 4 full seats for 10 fewer
people deaths. The blank filled: competent can bank
a payable capstone pre-deed on a priced, guarded rule
(env-gated OFF), and the payable window is real
(7/16). The blank documented: early delivery is a
trap under current mercy + floor rules — the active
leg must seek the deed WITHOUT triggering sanctity,
or delivery must wait until the deed is one distinct
from closed.

## Recommendation
Do NOT flip CAPFIRST (or WAITFULL) default ON on this
evidence. Keep CAPFIRST env-gated OFF as the measured
instrument; it is a priced way to buy safety (-10 vp
deaths) at full-seat cost, which may suit a
survival-first policy but is not the scale lever.
Next arms (named, not started): (a) active wait
proper — while waiting, seek the missing distinct
wave-5/veteran leg WITHOUT delivering (deed-seeking
trips/expedition pressure), same bound/guards;
(b) capstone-last-mile variant — deliver pre-deed
only when D<=1 (one distinct short, 157107/157108
shape) with a price-aware living floor; (c) revisit
WAITFULL flip question on current substrate —
passive wait full 6/16 here vs sit-first ~1/16
historically deserves its own fresh-band re-judge
against sit-first, not assumed from the waitfull
band. Door choice remains first-option (Feared
15/15 both legs; §13 balance unmeasurable here).

## Metric review (§14)
Metrics held; the primary measured exactly Steve's
question and the answer was negative at magnitude
(delta -4), not a threshold artifact. Two notes for
next prereg: (1) pilot extend rule fired on mechanism
contact (deliveries 3/8) while pilot primary already
read -1 — contact-only extension spent the confirm
honestly per frozen rule, but a future rule could
require pilot primary >= control - 0 to extend when
the mechanism can reverse-convert; that is a design
choice for the next prereg, not a re-score. (2) Panel
§15 has no seat-kind row: a lever trading full for
lesser seats at equal wins reads no_material_signal
there — seat-kind must stay a corpus primary, never
delegated to the panel. Telemetry: attempted vs
scale-wall baseline — REFUSED (recorder-corpus,
exit 2, expected); baseline NOT rolled. Convergence:
converging — passive wait converts on current
substrate (6/16 full), capstone-first is killed;
scale-onramp not converged until an active deed-
seeking wait or last-mile variant converts at rate
and door choice is measured.
