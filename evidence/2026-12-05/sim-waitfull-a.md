# Wait-for-full seat rule (WAITFULL) — EVIDENCE (arm sim-waitfull-a)

Run: fleshout-20261205T1215Z (Loop A). Axis: scale-onramp.
Base 6f8196c66; prereg dcd1327e8; build 010eca4ec;
proof 21/21 pre-corpus (sitverb 20/20, sitflip 8/8).
Fresh band 152101-152116, 16 seeds x 150d death-aware,
paired control (WAITFULL=0, sit-first) / armed
(WAITFULL=1), both pinned COMPETENT_TALK=1 PARTYSTART=1
TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
COURT_SHAPE=host SITVERB=1; RAISER_SEAT/ANSWERMAIL_DRIVE
unset. Policy-side only, no src/js change, no win price /
deed gate / bar touched, door first-option unchanged.
Pilot §9: waited 5/8, armed full 1 vs control 0, wins
7=7, 0 errors — extend rule met, judged on full 16.
Heartbeat: registry lock held >120s twice mid-run,
skipped (tree-only work, noted).

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **GATE: PASS.** Control sat 15/16 (bar >=8), 0
  instrument errors both legs, corpus 32/32.
- **MECHANISM: PASS.** Armed waited >0 dawns on 10/16
  seeds (bar >=6), 128 wait dawns total.
- **PRIMARY: FAIL.** Armed full seats **2/16** vs
  control 0/16 (delta +2; bar delta >=+3 AND armed
  full >=4). Conversions 152104 (d98) + 152115 (d128),
  both military_tribute delivered. The wait converts,
  but at half the frozen rate. **NO-GO**, classified
  CONCEPT-DEAD as staged (§14a): the mechanism fired,
  the metric was fair, passive waiting alone does not
  close the full seat often enough — see autopsy. No
  re-scoring. WAITFULL stays default OFF; no flip.
- **SECONDARY: PASS.** Sat 15=15, wins 15=15 (bars
  armed >= control - 1). Every sitting won both legs.
- **GUARDRAILS: PASS (all pooled paired counts).**
  Starvation 1 -> 1 pooled (bar <=+2), per-seed armed
  <= control+1 on 16/16; vp (people) deaths 73 -> 103
  pooled (+30, bar <=+60); villages lost 1 -> 1
  (bar <=+1). No per-100d rate bars used (sitverb
  metric review honored).
- **Panel §15:** review_required (16 paired competent,
  WAITFULL declared intervention; compare attached
  waitfull-panel-compare.md). Table win/entry/sitting
  0.9375 -> 0.9375, national 0.6875 flat, community
  loss 0.0625 flat — no_material_signal. Cost rows
  regression_signal as priced: player deaths/run
  1.875 -> 2.6875 (+0.8125), village deaths/run
  71.625 -> 80.4375 (+8.8125, all-deaths incl.
  monsters), mean living NPCs -0.3232, hydration
  watch +0.0248. Panel = instrument, bars = judge;
  the regression rows corroborate the pooled vp cost
  (+30 people deaths) already inside its guardrail.
  (First panel attempt died in a VM restart ~13:31
  CST, /tmp cache lost; re-run into evidence dirs,
  cases deleted, panel.json.gz + compare committed.)

## Wall numbers
Control: national-ever 11/16 (297 national-days),
regional 16/16, lesser 16/16, full 0/16, waiting/
announced 16/15, sat 15/16 (all lesser, sit d90-99),
wins 15/16 all Feared, wave4 16/16, wave5 8/16,
median gameDays 92, villages lost 1/16, vp deaths 73,
starvation 1 pooled, all deaths 1,146.
Armed: national-ever 11/16 (514 national-days — waiting
extends the count), regional 16/16, lesser 16/16,
full-ever 2/16, sat 15/16 (13 lesser + 2 full, sit
d92-150), wins 15/16 all Feared, wave4 16/16, wave5
10/16, median gameDays 102, villages lost 1/16, vp
deaths 103 (+30 = +15 people deaths per converted
full seat), starvation 1 pooled, all deaths 1,287.
Waited 10/16, 128 wait dawns; paired sit delays on
waited seeds 5-60 calendar days (wait dawns < delay:
preview-ready gaps — dawn away/encounter state blocks
the verb while census reads ready, the sitverb gap).
Died waiting: 0. The one loss (152102, village lost
d68) is identical both legs, before the table exists.

## Autopsy — why passive waiting under-converts
End reasons on the 10 waited seeds: converted-full x2,
deterioration (living-floor x1, living-drop x2, pantry
x2), hard-stop x2, hopeless-after-waiting x1. Distance
usually improved (D 3->1 on 152103/106/107) but the
last leg is the capstone, not the deed: 152103 and
152106 closed the deed gate outright (deed ok, w5
faced 4/2) yet sat lesser because military tribute was
not payable (veterans 0/payable 0; veterans 2/payable
1 — the scholar-count split: one of the two veterans
is the scholar, delivery pays 2 non-scholar veterans).
Waiting banks wave deeds while bleeding the veteran
roster the tribute needs; charter/embassy capstones
were never ready on any waited seed (no sealed
charter, no bundle feast — competent pursues neither).
152101 never faced a wave-5 monster in 38 extra days
(w5 0->0, living 8->3, deterioration floor); 152116
stayed regional for 60 extra days (national never
closed, w5 0->1). Passive time + overtime pressure is
not deed-seeking: nothing in competent hunts the
missing distinct wave-5, banks a second non-scholar
veteran, seals a charter, or closes national while
waiting. That active leg is the blank this arm
documents; it is a separate arm, not a tuning tweak
to D or the bound.

## Sense-test
Waiting reads as a priced choice in-world. Overtime
speaks plainly (152101 d112 "◈ OVERTIME ×1 — wave 4–5
monsters return as RERUNS (+25% HP, +12% damage).
Raids come sooner. The table docks your standing −13.
Take your seat from Haven to stop the clock."; d129
×2, standing −32) and the sitting audit names the
price (152101 d130 "The table notes the overtime: 2
weeks kept waiting, 9 of Haven lost meanwhile. Every
door's standing −35." + "◈ For a full seat, the ledger
still wants: only 0 of 2 different wave-5 monsters
faced; no capstone deed delivered..."). Conversion
reads earned (152104 d98 "◈ THE TRIBUTE — Victor and
Brian walk out of Haven in the table's service, two
fighters the galaxy asked for by name. The village is
smaller tonight. The seat is open." + "A full seat.
national standing, every wave faced, the deeds
complete. The table rises when you enter."). Villager
voice while waiting exists but is template-thin: the
same two lines recycle across seeds/speakers ("It
waits. We wait. Somebody should check the snares — the
table doesn't fill the pantry."; "The table's set. The
ring of pale light — it's just sitting there. Waiting
on them. What do you think they'll tell it?") and both
fire long before d90 (d37-86 sightings), so they read
as ambient table-talk, not a reaction to this
village's priced wait. Flags: (1) no villager ever
names the wait's purpose or cost (full seat, missing
deed, overtime) — the choice is legible to the player
via System/audit, silent in the village; (2) overtime
"weeks kept waiting" counts tiers, not calendar
(152107 sat d142 after a 52-day delay, audit says "1
week kept waiting, standing −7" — ladder stretch
makes the tier clock slow; honest per code, reads
odd against the calendar).

## Village assessment
Who converted: 152104 (D2 at d90, w5 short-1 + capstone
payable-short, closed in 8 days, tribute delivered,
full d98) and 152115 (D3, closed w3/w5 + payable in
29 days, full d128). Who waited and bled: 152101
(38d, living 8->3, vp deaths 8->17 paired, still w5
0), 152103/106 (deed closed, capstone unpayable,
lesser d128/124), 152107/116 (hard-stop d142/150,
D->1/2, lesser), 152109/112 (pantry deterioration).
Who never waited: 5 seeds D>=4 hopeless at first ready
(sat lesser at once, identical to control) + 152102
lost d68 both legs. Nobody died waiting; sat/wins
held 15/15 both legs; the price was +30 people
deaths and up to 60 days for +2 full seats. The blank
filled: competent can now wait on a priced, bounded,
deterioration-guarded rule (env-gated OFF). The blank
documented: waiting without deed-seeking does not
convert at rate — the binding legs while waiting are
capstone payability (2 non-scholar veterans) and
distinct wave-5 contact, neither of which passive
time supplies.

## Recommendation
Do NOT flip WAITFULL default ON. Keep the lever
env-gated OFF as the measured instrument. Next arm
(named, not started): active wait — while waiting,
competent seeks the named missing leg (distinct w5
contact / second non-scholar veteran banking /
charter or embassy capstone / national close) with
the same bound + deterioration guard; or a capstone-
first variant that delivers any payable capstone
before waiting when deed distance is wave-only.
Door choice remains first-option (Feared 15/15 both
legs; §13 balance still unmeasurable on this policy).

## Metric review (§14)
Metrics held; pooled-count guardrails behaved exactly
as the sitverb review predicted (starvation pooled
flat 1=1 while exposure grew 1,466 -> 1,755 days — a
per-100d bar would have printed a fake improvement).
Primary bar was honest, not metric-broken: +2 full
seats is real movement, just below the frozen +3/4
that would justify default waiting at +15 people
deaths per conversion. Two instrument notes for the
next prereg: (1) wait dawns undercount calendar wait
(preview-ready gaps) — bar/report paired sit delay
alongside; (2) D's capstone leg (+1 flat) hides the
scholar-count split — a future distance should price
payable veterans explicitly (payable 0 vs 1 vs 2).
Telemetry: attempted vs scale-wall baseline — REFUSED
(recorder-corpus, exit 2, expected); baseline NOT
rolled. Convergence: converging — full-seat conversion
is reachable by waiting (2/16) but passive waiting is
not the lever; scale-onramp not converged until an
active-wait or capstone leg converts at rate and door
choice is measured.
