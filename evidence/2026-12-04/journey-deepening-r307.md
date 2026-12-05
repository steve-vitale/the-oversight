# Journey leg DEEPENING — r307 run note (2026-12-04, Lane A)

## Run
Run `playtest-loop-20261205T0244Z`, leg 2 deepening, rotation 2→3 at
closeout. Base `3fceb0f69` (master moved to standing199-b during the
panel; branch rebased before merge, levers OFF there too). Prereg
frozen before pilot:
hidden_files/evidence/2026-12-04/journey-deepening-r307-prereg.md.
FRESH band 109901–109908 (zero hits in preregs/journey notes).
Driver/analyzer r303 clones verbatim except tag/seeds (diff-verified).
Pilot 109901–903 clean (3/3 survived), panel 109904–908 exit 0,
analyzer exit 0 (1898 lines), telemetry quiet. INFRA: first
registration killed by my own 600s timeout + a VM restart
mid-checkout (partial tree, branch 0 ahead, no registry entry);
partial removed, re-registered detached — checkout took ~23 min
under load 15+. Heartbeat loop setsid 600s.

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: QUIET (1/8; GO bar ≥2/8).** Unlocked 2/8
  (r303: 4/8) — 109904 unlock d63, faced d66, 1 wave-5 fight as a
  pair, 0 kills, village then lost d76 to scatter-hunger; 109902
  unlock d74, never faced, survived d101 pop 12. Wave-4: 32 fights /
  8 kills (r303 42/7), banked2=2, scholar/player deaths 16
  (r303 26). First deepening band with a wave-5 fight fought at
  all — but it was the village that died, and no wave-5 kill yet.
- **Q1b HOLDER-DEATH MOOT-CLOSE: UNTESTED again** (fourth band).
  mootedCloses=0, strandedDays=0, overwrites=0, favorEndSittings=0.
- **Q2 STRANDED: GO (vacuous).** 0 stranded runs/dawns.
- **Q3 GROWTH-LINE: GO.** badLines=0, growthCalls=9.
- **Q4 descriptive:** trios/quads 0 (16th straight run);
  departures 156, partyFights 699 (r303 168/727); bows equipped 21;
  trick learned rate 0.86, countered-12 still 0/8, w4 kills known
  0/8; muster slain 3 titans, march slain 2; coalition reached10=5,
  stuck79=4 (r303 2/6 — coalition reach improved); exiles 0
  panel-wide (r306 establishment batch-exile shape did not appear
  on this leg/band); parting noClose=0 (r303 2); trust
  strangerGains=1 (carried verdict, no new trust call); ladder
  opens/mints/holds 8/8.

## Village assessment (plain words)
Seven of eight villages survived to day 100/101 with 62 people
(pops 7–12); three reached global scale, five regional. The one
loss, 109904, is the story: it banked two wave-4 killers by day 63,
actually faced wave 5 on day 66 in a pair and lived — then
scattered hungry by day 76 with 9 villager deaths. Fighting the
next wave did not save it; food did it in. Everywhere else the
pattern holds: pairs fight constantly (699 party fights), scholars
die and are replaced (16 mantle passes, down from 26), knowledge
spreads (trick learned 0.86) but never to the 12-deep counter rung,
and wave 5 mostly stays a locked or unvisited door.

## People check — PASS with nits (3 full transcripts)
Dakota (109902 d80, HVAC, intense): leadership arc coheres
("someone has to decide, and I'd rather it be someone who'll lose
sleep over it"; counting heads at the fire), closing matches — but
"What did you see out there?" is answered with a Lotus teaching, a
topic jump. Brunhilde (109901 d80, midwife): secret photo confessed
and comforted honestly, teach-me want engaged ("Show me when we
work together") — double goodbye again. Jack (109903 d80, PT aide):
"Just... talk. Like people used to" opens into a stockpile
reveal (betrayal:accept) — opener/scene mismatch; the pocketed
deflection after is honest. Double goodbye quantified: 73/113
transcripts carry 2+ goodbye lines — routine, cosmetic, documented.

## Blank documented
(1) Wave-5 facing is real but singular and lethal-adjacent: the
only village to face it died of hunger ten days later; unlock
without facing (109902) remains the norm. (2) Double goodbye in
65% of transcripts. (3) Talk-opener/betrayal-reveal mismatch
(Jack). No game change this run.

## Reachable / fun / winnable
Reachable: wave-5 door opens (2/8) and was walked through once.
Fun: villages live, fight, talk like people; anticlimax is
unlock-without-facing plus the one facing village starving.
Winnable: still stops at the threshold — 0 wave-5 kills on the
band, trios still never form, counters never reach 12.

## Metric review
Q1 faced bar did its job: 1/8 QUIET distinguishes "door opens"
(r303 4/8 unlocked, 0 faced) from "walked through" (1 faced, 0
kills). Keep ≥2/8 faced for the next deepening band; add kills as
a reported secondary, not a bar, until facing repeats. Q1b stays
UNTESTED four bands running — staged probe still owed rather than
waiting. Telemetry quiet (8 files, 4 metrics vs r192 baseline);
baseline NOT rolled (second band of the TIERSTRIKE-default regime,
prereg condition).

## Gate / closeout
No src/js change (driver + analyzer + this note). Syntax-checked;
pilot + panel + analyzer + telemetry are the evidence. Full gate
not run — no game code touched. Merged locally, pending ship; no
push/bump.
