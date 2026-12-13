# Sign-stack flip evaluation — EVIDENCE (arm sim-signflip-a)

Run fleshout-20261212T2315Z Loop A, axis scale-onramp.
Base aef9b71d9, prereg 115348410 frozen before corpus
(pre-rebase 78320a69f), instruments 594282887, pilot
corpus d990403bb, panel 16fb2112a; rebased cleanly
onto master 199241130 (journey r365/r366 + ship bump
landed meanwhile; no file overlap, no stop-at-pick),
proof re-run 8/8 green post-rebase, analyzer recheck
byte-equal. Band 251101-251116 whole-token verified
free at prereg (evidence/scripts/docs + claims);
disclosure: journey-landing r366 prereg (b660e28d4,
landed during this run) independently froze
251101-251110 on a different substrate — paired legs
here are unaffected, but the band is no longer
exclusively this arm's. Paired identical seeds,
competent, 150d death-aware, control = shipped
defaults (SEEKCONTACT/VETASK/SIGNWEIGHT absent),
treatment = all three =1 (sole delta), equiv all =0
on 251101-102 exact control (whole-file equal modulo
leg/flags). Pilot 8 both legs; pilot gate FAILED
(heavy-contact-lost pattern, below) so no extension
to pooled 16 per frozen prereg — judged at pilot.
Summary signflip-pilot-summary.json;
perseed-signflip-a/ (18 files). Proof
scripts/test-sim-signflip-a.js 8/8 pre+post corpus;
signweight proof 8/8 still green. No src change:
stack stays opt-in. villager-objectives.js/
conversation.js/table.js/win-plan.js/competent.js
untouched. Telemetry vs scale-wall baseline attempted
verbatim — REFUSED: "telemetry-check: refusing
recorder-corpus input: all 18 --current rows carry
top-level anchorCommit, so they are sweep recorder
rows, not runs." exit 2; baseline NOT rolled.

## Verdict vs frozen bars (§14 binding, pilot 8): NO-GO, killed-at-pilot

GATE pass: errors 0 both, residual 0 both, n=8=8,
flags exact, control all va/seek/signWeight stats 0,
equiv =0 exact on 2 seeds.
CONVERSION-COST FAIL (binding term, pilot-kill
clause): 251103 treatment contacts 5 (>= 4), village
lost, control same seed won — the 248109 pattern,
reproduced on a fresh band against shipped defaults.
PRIMARY pass exactly at bound: wins 5 >= 6-1,
national 7 >= 8-1, fullEver 0 >= 1-1, wave5 5 = 5.
GUARDRAILS fail: lost 3 <= 2+1 pass, sat 5 >= 6-1
pass, but median gameDays 90 < 97-5 and people
58 > ceil(50x1.10)=55. MECHANISM not judged at
pilot supply (launches 2 < pooled bar 3; contacts
5 >= ceil(2/2) and >= control+3, directed 2/2,
picks 18 — conversion itself repeated).
Kill class (§14a): CONCEPT-DEAD as a flip (not as a
mechanism): conversion is real (signweight GO +
contacts 5/2 launches here) but flipping the stack
to shipped default prices a village-lost tail that
has now appeared in both bands that priced it
(248109, 251103). Do not flip. Successor is a
conversion-cost cap arm (weight decay after first
SEEK contact per launch, or trio stand-down once
the second kill is banked), then re-price the flip.

## Pilot wall (251101-108)

Control (shipped): national 8/8, sat 6 (full 1,
lesser 5), wins 6/8, wave4 8/8, wave5-unlocked
5/8, wave5-faced 4/8, median 97, lost 2,
starvation 3, people 50 (6.25/run), monster deaths
750. Classes A-unlocked 5, B1-readiness-held 3,
residual 0. Va/seek/signWeight all 0.
Treatment (stack): national 7/8, sat 5 (full 0,
lesser 5), wins 5/8, wave4 8/8, wave5-unlocked
5/8, wave5-faced 5/8, median 90, lost 3,
starvation 4, people 58 (7.25/run), monster deaths
722. Classes A 5, B1 3, residual 0. Va: asks 2
voices 2 launches 2 trios 2 blocks 3 contacts 5
standdowns 0 gateW4 24 (trick 7 avoid 7 other 5;
gate split counts SEEK+w5seek seeks together).
Seek: signs 103 directed 2 blind 0 armorBlocks 0
voices 2. SignWeight: legBoosts 75 picks 18 (all
sign species, trickKnown 7) voices 5.
Reported-not-judged: contacts/directed launch 2.5,
defer5Days 160 vs 180 (20 fewer veteran-deferred
days), vets2ever 6=6, maxLivingVetsSum 16 vs 19,
killersAllSum 23 vs 25, livingAtSitSum 6 vs 10. People causes treatment:
monster 16, the wild 7, a stranger 5, sickness 5,
starvation 4, ambush 4, contest 4, thirst 3, tail.

## What actually happened, seed by seed

Six seeds identical legs (no directed launch; stack
inert). Two diverged, both directed:
251103: the cost, again. 1 directed launch, picks 7
(trickKnown 6), contacts 5 — SEEK on Reunion d60-62
x5. Wave-5 unlock d66 vs control d86, w4+ kills
Congregation d64 / Influencer d66 / Editor d67 —
and the village behind the trio collapsed: people
9 vs control 3 (Reunion 2 d62-63, wound, sickness,
wound_fever, thirst, starvation d75), living 10 ->
8 (d63) -> 4 (d73), pantry 0 by d73, village lost
d76, never national. Control sat lesser d94, 3
people dead. Same shape as 248109: conversion
banked veterans and an early unlock while the
roster thinned past recovery; whether the hunts
caused the thinning or re-rolled a fragile village
is again not separable on n=1 — but it is now n=2
across two bands, which is what the frozen bar
priced.
251106: 1 directed launch, picks 11 (trickKnown
1/11), contacts 0, gateW4 17 (trick 6 avoid 7) —
trick supply bound again (251111-shape from
signweight). Sit lesser d90 vs control full d102,
people 5 vs 3: the walk cost the full seat without
converting. Unlock d61 both legs.
B1 seeds (251101/102/108) unchanged: no directed
launch reached sign ground; launch supply remains
2 directed / 8 villages.

## Sense test (people, not counts)

251106 weight voices captured, truthful on trick:
Elif d60, "Fresh sign — and the beast itself, where
Elif said it would be. We don't know its trick yet.
Eyes open." — self-source third-person weakness
repeats verbatim (signweight finding, still unfixed)
and Stan repeats the identical line same part
(once-per-member). 251103 directed/weight voices
were NOT captured (driver say cap 800 reached before
the launch window) — sense-read for the binding seed
rests on gate/kill/death records, named as a capture
gap, not papered over. No voice claimed a trick the
village did not know in captured lines.

## Village assessment

Ordinary villages on this band are rougher than
signweight's: shipped control wins 6/8, loses 2,
~6 people dead per village. Who thrived: 251105/
251107 unlock d55/d64 and sit d90 both legs
untouched by the stack. Who died: 251102/251104
lost both legs (16 and 14 people) — the stack
neither saved nor killed them. The blank this arm
filled: the flip question is answered — conversion
without a cost cap is not safe to ship as default;
the tail is real and repeatable. Blanks exposed:
conversion-cost cap design, trick supply on
directed ground (251106), launch supply (2/8),
voice polish + say-capture cap.

## §15 balanced panel

Panel as preregged (competent, pilot 8, 150d,
SEEKCONTACT+VETASK+SIGNWEIGHT declared interventions,
substrate env both legs, before first):
signflip-panel-before/after.json.gz +
signflip-panel-compare.md attached. Decision
review_required (screen, 8 paired): win/entry/
sitting/national delta -0.125 each regression_watch,
community loss +0.125 regression_watch, player
deaths/run +0.25 regression_watch, village deaths/
run -2.5 no_material_signal. Panel is instrument,
not judge — directionally consistent with the frozen
NO-GO, neither needed nor used to reach it.

## Metric review (§14)

The heavy-contact-lost pattern bar did exactly its
job: pooled guardrails at pilot (lost +1, wins -1)
would have read as "at bound, extend and see"; the
pattern term named the 248109 shape in advance and
killed the flip at pilot without spending pooled
16. Keep it in the cap successor prereg verbatim.
Median gameDays guardrail (-7) is partly mechanical
(a lost village truncates) — successor should keep
it but read it alongside lost, not as independent
evidence. Mechanism launches>=3 pooled was never
judged; supply (2 directed/8) remains the scarce
step and any cap arm must budget pilot launches
honestly. Convergence state: killed-at-pilot
(flip); axis scale-onramp not converged — wave5
5=5, national 7 vs 8, full 0 vs 1 at pilot.

## Next blanks (findings for coordinator)

- Conversion-cost cap arm FIRST, then flip re-price:
  weight decay after first SEEK contact per launch
  and/or stand-down once second kill banked
  (villager-agency.js/win-plan.js), judged with the
  heavy-contact-lost bar carried verbatim + wall
  primary; fresh band (251109-116 tail of this band
  is unspent by this arm but journey r366 touched
  251101-110 — verify before reuse).
- Trick supply: 251106 picks 11 trickKnown 1,
  contacts 0, full seat lost; census trick-known
  wave-4 species by binding window (repeat).
- Launch supply: 2 directed / 8 villages; B1 seeds
  never launch (repeat, win-plan ask seat).
- Weight voice polish: self-source "where I said",
  once per launch not per member (repeat).
- Driver say cap 800 truncates late voices on
  chatty seeds (251103 binding seed uncaptured);
  raise cap or prioritize directed/weight lines.
