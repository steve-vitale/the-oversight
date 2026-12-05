# Competent take-seat verb (SITVERB) — EVIDENCE (arm sim-sitverb-a)

Run: fleshout-20261205T0915Z (Loop A). Axis: scale-onramp.
Base 0ac789836; prereg cfee6b552; build fccb1fca4 + driver
fix 89a4ab540; proof 20/20 pre- and post-corpus.
Fresh band 151001-151016, 16 seeds x 150d death-aware,
paired off (SITVERB=0) / armed (SITVERB=1), both pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1
COURT_ANSWER=1 COURT_SHAPE=host; RAISER_SEAT/ANSWERMAIL_DRIVE
unset. Policy-side only, no src/js change, no win price /
deed gate / bar touched. Pilot §9: armed sat 7/8, off 0/8,
0 errors — extend rule met, judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **GATE: PASS.** Off preview-ready-ever 15/16 (bar >=8),
  0 instrument errors both legs, corpus 32/32.
- **PRIMARY: PASS.** Armed sat **15/16** (bar >=12), armed
  wins **15/16** (bar >=6), off sat/wins 0/16. Every sitting
  won (15/15); the one unsat seed (151008) died d81, before
  the d90 floor, identically in both legs.
- **SECONDARY: PASS.** Deed-ok + payable at sit dawn: 1 seed
  (151013), delivered military_tribute before sitting 1/1
  (100%, bar >=75%), sat FULL. Denominator is thin because
  14/15 sittings happened before the deed gate ever read ok
  (deedOkDays 0 on those seeds — sit-first-ready forecloses
  waiting for full; see metric review).
- **GUARDRAIL vp deaths: PASS.** 9.44 -> 7.38/100 village-days
  (**-2.06**, bar <=+1.0; pooled people deaths 211 -> 110).
- **GUARDRAIL villages lost: PASS.** 7/16 -> 1/16.
- **GUARDRAIL starvation: FAIL.** 0.492 -> 0.671/100d
  (**+0.179**, bar <=+0.15) despite pooled people-starvation
  deaths FALLING 11 -> 10. Per-seed paired starvation armed
  <= off on 16/16 seeds (equal on 15, one fewer on 151007);
  every armed starvation death predates the sit dawn. The
  rate rises only because winning truncates exposure
  (2,234 -> 1,490 village-days). The frozen bar binds anyway:
  **NO-GO (guardrail)**, classified METRIC-BROKEN (§14a) —
  the denominator is not exposure-matched when the lever
  ends runs by winning. No re-scoring; corrected metric
  proposed below for the next run.
- **GUARDRAIL panel: PASS.** Community loss 0.4375 -> 0.0625,
  no_material_signal (16 paired). Panel decision
  review_required overall: table win/entry/sitting 0 -> 0.9375;
  village deaths/100 calendar days regression_signal
  (70.0 -> 82.4) is the same exposure-truncation artifact on
  an all-deaths row (per-run village deaths fell 96.3 -> 77.3;
  player deaths/run 6.38 -> 3.13). Named-class access
  regression_signal is also truncation (runs end at the win
  before later class grants). Panel = instrument, bars = judge.

## Wall numbers
Off: national-ever 14/16 (920 national-days), regional 16/16,
lesser 16/16, full 0/16, waiting 16/16, announced 15/16,
preview-ready 15/16 (423 days), sat 0/16, wins 0/16,
wave4 16/16, wave5 11/16, median gameDays 150, villages
lost 7/16, vp deaths 211, starvation 11, all deaths 1,541.
Armed: national-ever 14/16 (325 national-days — wins end the
count), regional 16/16, lesser 16/16, full 1/16, waiting
15/16, announced 15/16, sat **15/16** (14 lesser + 1 full,
sit days d90 x8, d91-111 rest, median ~d90), wins **15/16**,
all through the Feared door (first-option rule), wave4 16/16,
wave5 9/16 (wins before unlock), median gameDays 90,
villages lost 1/16, vp deaths 110, starvation 10, all
deaths 1,236.

## Sense-test
Sitting reads as a priced, narrated choice, and the win is
plain: 151005 d90 "◈ THE TABLE IS SET. A ring of pale light
waits — take your seat from Haven when you are ready." then
same dawn "◈ THE AUDIT — ... A lesser seat — national
standing, waves 1–3 faced (20/14/6), with 7 wave-4 fought, 9
contests survived, 4 crises weathered. The table does not
rise. It prices." + "◈ For a full seat, the ledger still
wants: only 0 of 2 different wave-5 monsters faced; no
capstone deed delivered..." then the Feared beats and "You
won. Say it plainly: you won. The village endures. The table
signed." Full-seat seed 151013 d104: "◈ THE TRIBUTE — Miguel
and Diana walk out of Haven in the table's service, two
fighters the galaxy asked for by name. The village is smaller
tonight. The seat is open." + "A full seat. national
standing, every wave faced, the deeds complete. The table
rises when you enter." Villager voice while waiting exists
(151013 d99 Dale: "The table's set. The ring of pale light —
it's just sitting there. Waiting on them. What do you think
they'll tell it?"). Flags: (1) announcement and sitting land
the same dawn on d90-floor seeds — the finale is 5 answers in
one dawn, abrupt but player-legal; (2) Feared beats are
template-identical across all 15 wins (names/ledger lines
vary) and first-option always picks Feared, so door variety
is unmeasured by this policy; (3) dawn-ready lags
census-ready on delayed seeds (151013 preview-ready at census
d90-103, sat d104; 151006 sat d111) — dawn encounter/away
state blocks the verb while end-of-day census reads ready.

## Village assessment
The offer was never the wall; the verb was. Off-leg villages
earned the lesser seat 16/16 and then bled for up to 60 more
days (7 lost, 211 people deaths) in front of a standing
offer. Armed, the same villages sit at the floor and win:
who thrived — 14 lesser-seat villages incl. two regional-only
(151003, 151016, national never) and one that was lost d90
off-leg (151010, sat+won d90 armed); who died — 151008,
dead d81 before the table exists, the only armed loss.
151013 is the full-seat proof: deed ok, tribute payable,
delivered, sat full, won. The blank filled: competent can
now sit, deliver, and play doors (env-gated). Blanks
remaining: door choice is first-option (Feared 15/15 —
playstyle balance §13 unmeasurable until the policy chooses
doors by build), no wait-for-full rule (14/15 wins are
lesser because sitting at first readiness forecloses the
deed gate), dawn-vs-census readiness gap.

## Recommendation (no flip rule was frozen; coordinator decides)
Recommend flipping SITVERB default ON in competent (mirror
counterAnswerOn: !== '0'), NOT on this prereg's authority —
the run is NO-GO as frozen — but because the mechanism is
proven at 15/16 sat+win with every cost guardrail moving the
right way in pooled counts, and the sole breach is a
denominator artifact with per-seed proof armed starvation
never exceeds off. If the coordinator wants a clean GO on
paper first, re-judge with the corrected starvation metric
below on a fresh band; do not re-score this band. Either
way, census legs everywhere must then pin SITVERB=0.

## Metric review (§14)
(1) Starvation (and any per-100d death rate) is broken for
win-truncating levers: exposure must be matched — censor
both legs at the armed sit dawn per seed, or bar on pooled
paired counts (armed <= off + k). Proposed next-run bar:
pooled people-starvation armed <= off + 2 AND per-seed armed
<= off on >=14/16. (2) Sat/wins bars were far inside the
pool (15/16 vs 12/6) — future sit work should bar on seat
kind / door variety / full-seat conversion, where the wall
now sits. (3) Secondary denominator (deed-ok at sit) is
structurally thin under sit-first-ready; a wait-for-full arm
needs its own prereg (wait while deed progress + overtime
price bounded). (4) Panel per-100-calendar-day rows inherit
the same truncation artifact; read per-run rows alongside.
Telemetry: attempted vs scale-wall baseline — REFUSED
(recorder-corpus, exit 2, expected); baseline NOT rolled.
Convergence: converging — sitting/winning solved on this
substrate; scale-onramp not converged until the verb is
default (or re-judged GO) and door/full-seat legs measured.
