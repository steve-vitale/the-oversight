# Why ordinary villages never unlock wave 5 — EVIDENCE (arm sim-wave5gate-a)

Run fleshout-20261212T1215Z Loop A, axis scale-onramp.
Base 0c82b48b1, prereg 674bc8ad5 frozen before corpus,
instruments a664c3053. Band 232101-232116 (fresh:
whole-token git-grep evidence md + scripts js +
filenames, no hits). Single leg, competent, 120d
death-aware, stackenable-control substrate, stack
flags ALL explicitly 0 (shipped defaults; sibling
stackflip cannot contaminate). Pilot 8: gate +
completeness pass, never-unlock 3/8, extended pooled
16 (16/16, errors 0). No src/js change. Proof
scripts/test-sim-wave5gate-a.js 12/12 pre+post corpus.
Identity: 232102/232104 re-run WAVE5GATE_CENSUS=0 —
won/lost/gameDays/maxWave/deaths list/sit/says all
identical. Summaries wave5gate-{pilot,pooled}-
summary.json; perseed-wave5gate-a/ (16 files). §15
panel N/A: single-leg census, no intervention leg to
compare (stated in prereg). Telemetry vs scale-wall
baseline attempted — REFUSED recorder-corpus exit 2
(known); baseline NOT rolled.

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0, flags exact, stack silent
(initStamps/sweeps/launches/bypass 0), n=16.
COMPLETENESS pass: residual 0, every seed exactly one
terminal class, census coverage 0.976 of days to sit,
usable share 1.0. CONTACT pass: never-unlock 5/16
(bar >=4). IDENTITY pass (above).

## Headline: standing points are NOT the gate — living veterans are

The coordinator hypothesis (standing short of 200)
is overturned on this band. 15/16 villages crossed
capped standing 200 (median crossing d54, range
40-78; only 232104 never, max 175). Median capped
max 446 (range 175-652) — villages end with more
than double the T5 bar. War is the dominant leg
(median at max: war 275 = 69% of capped, diplomacy
102 = 25%, plenty 40 = 9%; warPts 7-18, links 0-4,
feasts 0-7). plentyCapT5 never binds (0 seeds, 0
cap-bind days; plenty max 140 on one seed, capped
still 652). w4-faced never binds terminally (16/16
faced, median d50, latest d82). w3 never binds
(all d25). The binding term is the combat-readiness
deferral inside villageStandingTotal(): gated pinned
at 199 while capped sits at 275-461, because
waveUnlockReady(5) wants 2 LIVING wave-4+ killers
(veterans) alive at once and villages field 0-1.
14/16 seeds spent deferral days (366 total, median
24.5 per deferred seed); rd5 short-bar days while
capped>=200: veterans 408, armor 41, weapons 8,
tricks 0. Even unlocked villages waited: capped-200
crossing to unlock delay median 23d (0,1,9,14,17,23,
23,26,30,33,45); unlock days 54-95, sit-unlock gap
median 20d, one seed unlocked the day it sat
(232113, d92=d92).

## Terminal-class census (pooled 16)

A-unlocked 11, B1-readiness-held 4 (232102/107/111/
115), B-standing-short 1 (232104), B2-plenty-cap 0,
C-w4-never-faced 0, D-w3 0, D-both-incomplete 0,
residual 0. Never-unlock 5/16 vs predecessor band
9/16 — unlock rate varies by band, the mechanism
does not: 4 of 5 never-unlocks had standing to
spare (capped 275-461, surplus +75..+261) and faced
wave 4; they lacked a second living veteran.
Within-34/25/20 of 200 among never-unlocks: 1/1/0
(only 232104, shortfall 25 = exactly one war point;
its diplomacy was 0 despite 3 links/2 seasoned —
none regional+, and 0 feasts; war-only village).

Per-seed (class, unlock/sit, cappedMax, war/dip/
plenty at max, cross200, w4faced, defer5d, living/
all w4 killers at max):
232101 A 54/91 652 450/102/140 x54 f45 defer0 3/3
232102 B1 -/91 461 325/136/0 x40 f40 defer52 1/2
232103 A 87/93 537 375/102/60 x57 f35 defer30 2/2
232104 B -/90 175 175/0/0 x- f82 defer0 1/1
232105 A 63/90 511 375/136/0 x54 f53 defer9 4/6
232106 A 81/91 451 275/136/40 x55 f73 defer26 2/3
232107 B1 -/90 327 225/102/0 x71 f47 defer20 0/0
232108 A 81/90 446 250/136/60 x48 f65 defer33 2/2
232109 A 73/93 432 250/102/80 x50 f50 defer23 3/3
232110 A 68/90 436 300/136/0 x54 f44 defer14 3/4
232111 B1 -/90 302 200/102/0 x51 f50 defer40 1/1
232112 A 95/103 352 250/102/0 x78 f66 defer17 3/3
232113 A 92/92 457 275/102/80 x47 f79 defer45 2/2
232114 A 70/90 315 275/0/40 x69 f53 defer1 2/3
232115 B1 -/91 275 175/0/100 x59 f40 defer33 0/1
232116 A 75/98 646 450/136/60 x52 f38 defer23 1/3*
(*at-max snapshot after unlock; a veteran died
between unlock d75 and max day.)
Crossings pooled: capped100 median ~d38 (32-67),
capped150 median ~d47, capped200 median d54.

## Wall numbers (pooled 16, single leg)

national 13/16, sat 16/16, full-ever 2/16, wins
16/16, wave4-unlocked 16/16, wave5-unlocked 11/16,
median gameDays 91, lost 0, starvation 2, people
deaths 75 (4.69/run), monster deaths 1258
(activity). People causes: the wild 20/75 (27%),
monster 16 (21%), sickness 9, a stranger 5, ambush
5, contest 4, wound-that-wouldn't-close 4, arena 3.
Full-ever 2/16 here vs 0/16 predecessor band —
band variance, not a change (no game change landed
by this arm; shipped defaults both).

## Sense-test

The readiness hold is voiced truthfully and by name
— villagers act like people who know exactly what
they lack: 232102 Rachel d40 "Tyler is blooded, and
that's the whole list — one where the fifth draft
wants two blooded fighters alive at once"; d54
Benoit "nobody here has blooded a fourth-draft beast
and lived... we're at none" (Tyler dead by then —
killers all 2, living 1 at max; the count moved
because a person died, and the voice tracks it).
232111 Amina/Nathan/Mara/Timoti/Vy rotate weekly
naming Easton as the one of two (d50-78) — speaker
rotation works, template repeats verbatim across
speakers (same two sentences), so by week 5 it reads
as a rota announcement, not conversation. 232115:
Catalina blooded d59-73, then d80 "not one of us
living has killed a fourth-draft beast" + weapons
short named too — honest compound shortfall. 232107
never blooded anyone (killers 0/0) despite facing
wave 4 from d47 and capped 327: Kairat/Tomas/Theo
name it d71/78/85. What nobody voices: a PLAN to
blood a second fighter (who hunts, with whom) —
the diagnosis is social, the remedy is not; that
blank is the successor lever's shape. Standing
itself (blood/bonds/bread) is System-voiced at wave
4 unlock, truthful; feasts/links that feed standing
are not narrated as standing — villagers feast and
bond for their own reasons, which reads right.

## Village assessment

232102 is the tragedy in one line: capped 461 by
d78, national, faced wave 4 d40, sat lesser d91
after 52 deferral days — Tyler blooded, died, and
no second killer ever coexisted with another.
232107/232115 never produced (or kept) even one
living wave-4 killer; 232115 also bled 16 people
deaths (band worst) with armor+weapons co-short.
232104 is the only true standing-short village:
war-only (175), links existed but none regional+
(diplomacy 0), no feasts, wave 4 faced only d82 —
one more war point (+25) or one regional link (+34)
or two feasts (+40) would have crossed 200, though
veterans 1/2 would then have held it at 199 anyway.
Who thrived: 232101/232105 full seats, unlock d54/
63 with 3-4 living killers. Blank filled: the gate
is identified and priced — it is not points.
Blank documented: no villager-side plan to create
the second veteran; template repetition in the
weekly veteran voice.

## Successor lever (smallest first, named not landed)

Priced in the gate's real currency (living veterans,
not standing points — no component lever moves B1:
+34 link/+25 war/+20 feast all land on capped
surplus +75..+261):
1. Villager-side second-veteran drive: when capped
   >=200 (or deferral voiced) and living veterans
   ==1, a named pair-hunt plan to blood a second
   fighter (perception-gated, party of the veteran +
   a fit companion vs wave-4) — the drive-first shape
   Steve's intelligence rulings already demand.
   Expected: converts B1 4/16 if the hunt succeeds
   and both live; also cuts median 23d unlock delay.
2. Readiness demand shape (Steve-call): veterans
   2 living -> 2 ever-blooded (VETSHAPE instrument
   exists) or 1 living + 1 dead — would unlock
   232102 (2 all) and 232115 (1 all: no), not
   232107 (0) / 232111 (1). Design call, not tuning.
3. Standing-short tail (232104 shape, 1/16):
   regional+ filter on diplomacy (2 seasoned links
   scored 0) — smallest component lever, +34/link
   if seasoned-nonregional counted; moves only the
   tail, and veterans would still pin it.

## Metric review (§14)

Bars held; completeness/contact bit as designed.
The prereg's class set earned its keep: without the
B1/B2 split (added from code reading before corpus)
4/5 never-unlocks would have misfiled as
"standing-short" on gated 199 and the successor
lever would have been priced in points that cannot
move it. Coordinator's within-34/25/20 distribution
is retained but read as tail-only: it prices the
1/16 B class, not the gate. Future gate censuses
should pre-register deferral-days and rd5 short-bar
days as co-primary (they were reported here, not
barred). Convergence: this measures the gate, moves
nothing. Ordinary villages on this band: national
13/16, wave5 11/16, full 2/16, wins 16/16 lesser-
mostly. Not converged on full seat; wave-5 unlock
converges only when two wave-4 killers happen to
coexist — luck, not village intent.

## Findings lines for coordinator

- [open] 2026-12-12 — standing — wave-5 gate census
  (sim-wave5gate-a, band 232101-116, shipped
  defaults): unlocked 11/16, never 5/16 = B1
  readiness-held 4 + B standing-short 1; B2 cap 0,
  C w4-never-faced 0, residual 0. Standing is not
  short: 15/16 crossed capped 200 (median d54),
  median capped max 446; plentyCapT5 never binds;
  w4-faced 16/16. Binding term is readiness
  veterans (2 living wave-4 killers): 366 deferral
  days, veterans short 408 rd5-days, median
  cross200->unlock delay 23d. Successor: villager
  second-veteran pair-hunt drive; demand-shape is
  Steve-call. No src/js change.
- [open] 2026-12-12 — standing — veteran-hold voice
  truthful/named/rotating but template-verbatim
  weekly (232111 Easton d50-78) and diagnosis-only:
  nobody voices a plan to blood a second fighter.
