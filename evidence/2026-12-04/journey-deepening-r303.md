# Journey leg DEEPENING — r303 run note (2026-12-04, Lane A)

## Run
Run `playtest-loop-20261204T2143Z`, leg 2 deepening, rotation 2→3 at
closeout. Base `a174fe2a3` — first deepening band with TIERSTRIKE
default-on (landed during registration; first registration attempt
was killed by my own 300s timeout mid-checkout, partial tree removed,
re-registered clean, heartbeat loop setsid 600s). Prereg frozen before
pilot: hidden_files/evidence/2026-12-04/journey-deepening-r303-prereg.md.
FRESH band 109851–109858 (zero hits in preregs/journey notes; 110001
rejected as named). Driver/analyzer r299 clones verbatim except
tag/seeds/date (diff-verified). Pilot 109851–53 clean and reproduced
exactly in panel; panel exit 0, analyzer exit 0 (1956 lines).

## Verdicts (frozen bars)
- **Q1 WAVE-5 WALL: INTERESTING — GO.** Unlocked **4/8** (bar ≥2;
  r299 0/8, banked2 false everywhere). Unlock days 77, 87, 88, 96.
  Wave-4: 42 fights / 7 kills (r299 22/7 — same kills, nearly double
  the fights), banked2=4, scholar/player deaths 26 (r299 32).
  BUT wave-5 was barely faced: 3 unlocked seeds NEVER-FACED, 1
  facedDistinct with 0 w5 fights, 0 kills. The door opens late
  (d77–96 of a d100 horizon) and nothing walks through it in-window.
  Fresh band + TIERSTRIKE default-on are confounded; no attribution.
- **Q1b HOLDER-DEATH MOOT-CLOSE: UNTESTED again.** mootedCloses=0,
  strandedDays=0, overwrites=0, favorEndSittings=0.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=11.
- **Q4 descriptive:** trios/quads 0 (again); departures 168,
  partyFights 727 (r299 102/448); bows equipped 28; trick learned
  rate 0.75, countered-12 still 0/8, w4 kills known 1/7; muster
  slain 4 titans; march slain 1; parting noClose=2 (r299 0);
  coalition reached10=2, stuck79=6. 109854 quiet: 0 departures,
  0 party fights, yet survived wave 4 with 1 w4 kill.

## Village assessment (plain words)
All eight villages survived to day 100/101 — first deepening band
with no losses (r299 lost two to scatter-hunger). 60 people alive
(pops 6–9). Half the villages banked two living wave-4 killers and
unlocked wave 5, but so late that wave 5 itself never really
arrived: no wave-5 fight was fought. Villages fight a lot (727 party
fights), always in pairs, and scholars still die (26 mantle passes)
without the village collapsing. Knowledge spreads (trick learned
rate 0.75) but no counter ever reaches the 12-deep rung.

## People check — PASS with nits (3 full transcripts)
Liam (109851 d80, farmer, grieving): comfort arc resolves honestly
("Careful — that log's hotter than it looks" + boot shift), but the
picker presses stay 4× with the same line and the goodbye doubles.
August (109855 d80, postal, anxious): repay deflected cleanly, then
an invite scene (torn ground, hand on sleeve, leave faster) — but
the closing line "We've got a plan forming" doesn't match fleeing a
hollow. Naran (109857 d80, bus driver, dry): bond accepted, favor
promised, requirements answer honest ("same side of the Haven
door"); double goodbye again — third sighting across bands
(r293 Gladys, r299 Vito, now Liam+Naran). Documented blank, cosmetic.

## Blank documented
(1) Wave-5 unlocks d77–96 but is never faced in-window — the facing
problem moved downstream of the unlock problem; scale leg owns it.
(2) Double goodbye, now routine. (3) Closing-line/scene mismatch
(August). No game change this run.

## Reachable / fun / winnable
Reachable: wave-5 door now opens on half the band. Fun: villages
live, fight, talk like people; anticlimax is unlock-without-facing.
Winnable: closer — survival 8/8 and unlock 4/8 — but 0 wave-5
fights/kills means the win chain still stops at the threshold.

## Metric review
Q1 bar (≥2/8) met at 4/8; next deepening bar should judge FACED
(≥2/8 w5 fights) not just unlocked, since unlock moved. Q1b stays
UNTESTED — three bands without a holder-death shape; consider a
staged probe rather than waiting. Telemetry quiet (8 files, 4
metrics); baseline NOT rolled (fresh regime, one band).

## Gate / closeout
No src/js change (driver + analyzer + this note). Syntax-checked;
panel + analyzer + telemetry are the evidence. Full gate not run —
no game code touched. Merged locally, pending ship; no push/bump.
