# Court-silence voice + engine verb whitelist — EVIDENCE (arm sim-courtvoice-a)

Run: fleshout-20261205T0715Z (Loop A), axis scale-onramp, blanks #4
(court-silence voice) + #5 (engine whitelist). Base 67fd32515
(courtshape tip); prereg f7409f781 (rebased 7079a6073); build
6298d7773 [needs-eyes] (rebased 7d8091534 onto master 05764e0fd
after deedgate/deepening landed — no hierarchy.js overlap, proof
re-green post-rebase). Fresh band 150801–150808, 8 seeds × 150d
death-aware, three paired legs off (COURT_ANSWER=0 COURTVOICE=0) /
on (COURT_ANSWER=0, COURTVOICE unset = default ON) / answered
(COURT_ANSWER=1 host default, COURTVOICE unset), all legs
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 pinned.
No price/gate/seasoning bar touched; src/js/hierarchy.js only.

## Verdict vs prereg (metric binding §14 — miss = NO-GO, no re-score)
- **V1 gate: PASS.** Court staged 7/8 off leg (bar ≥4, all lead,
  d64–115), pending 379 seed-days (bar ≥150), 24/24 files,
  0 instrument errors.
- **V2 fires/cadence: PASS.** On leg 50 voice lines pooled (bar ≥8);
  every seed with ≥14 pending days voiced (7/7, counts 2–12);
  every line on a pending snapshot day with wait ≥6; per-seed gaps
  all ≥7d; no seed over ceil(pending/7)+1.
- **V3 speakers: PASS.** 43 distinct speakers pooled (bar ≥4);
  max same-speaker streak 2, zero streak violations on rotatable
  (rosterAlive ≥3) line-days.
- **V4 silence/identity: PASS.** Off leg 0 voice lines. Paired
  off/on per seed: daily census arrays identical, deaths identical,
  calls identical, sayCount difference == voice count exactly
  (5/7/0/10/2/7/12/7) — nothing else spoke or moved differently.
- **V5 answered no-spam: PASS.** Answered leg 0 voice lines total:
  7/7 staged courts answered host promptly, national 7/8, no court
  ever waited 7 days, so the village never had to mention it.
- **W1 whitelist invalid: PASS (proof).** All 50 invalid
  shape/verb pairs + garbage (banana/empty/null/undefined) return
  'invalid' with one voiced refusal naming the court's real
  answers; pending object, links, pantry, pool, national, refused,
  deferrals byte-unchanged. Unknown shape: non-refuse refused,
  pending stays (previously the beat died); refuse still works.
  No-pending returns null silent.
- **W2 whitelist valid: PASS (proof).** All 20 valid pairs land
  their named effect on staged miniatures (courtbuttons EXPECT
  fixtures); legacy shape-less lead/belong normalize as the card
  renders and their valid verbs work; regressions courtbuttons
  31/31, courtshape 26/26, courtconfirm 20/20, courtmail 14/14.
- **GO — voice default ON kept** (frozen rule), COURTVOICE=0
  opt-out. Whitelist lands as correctness fix regardless.

## Per-seed
| Seed | Staged | Pending | Voice on | Speakers | Deaths off/on/ans | End off/on/ans | Wave off/on/ans |
|---|---|---|---|---|---|---|---|
| 150801 | lead d115 | 37d | 5 | 5 | 60/60/58 | surv/surv/surv | 5/5/4 |
| 150802 | lead d99 | 52d | 7 | 7 | 50/50/80 | surv/surv/surv | 5/5/5 |
| 150803 | — | 0 | 0 | 0 | 49/49/49 | surv/surv/surv | 5/5/5 |
| 150804 | lead d75 | 76d | 10 | 8 | 150/150/140 | surv/surv/surv | 5/5/5 |
| 150805 | lead d64 | 19d | 2 | 2 | 46/46/45 | lost d82/lost d82/lost d87 | 4/4/4 |
| 150806 | lead d91 | 56d | 7 | 6 | 78/78/61 | lost d148/lost d148/surv | 5/5/5 |
| 150807 | lead d65 | 86d | 12 | 10 | 105/105/110 | surv/surv/surv | 5/5/5 |
| 150808 | lead d98 | 53d | 7 | 7 | 59/59/55 | surv/surv/surv | 5/5/5 |

All staged courts lead shape again (7/7; non-lead voice lines are
proof-fixture only, same unexercised-in-sims caveat as every court
arm). Unstaged 150803 survived regional, no polity — seasoning/
primacy shortfall, identical all legs. Staging ran later than
courtshape's band (d64–115 vs d59–84); pending pool still 379
seed-days, bars met with margin.

## Wall numbers
Off: national/table/wins **0/8**, staged 7/8 pending 379d answers
0, wave4 8/8 wave5 7/8, median survival 151d, survived 6/8,
deaths 597/1,139 village-days (52.41/100d), starvation 3,
villager combat (§14c) 541.
On: identical in every number — national/table/wins **0/8**,
wave4 8/8 wave5 7/8, median 151d, survived 6/8, deaths 597/1,139,
starvation 3, villager combat 541 — plus 50 voice lines. That
identity is the result: the village now notices its waiting court
and nothing else in the world moves.
Answered: national-ever **7/8** (all held to end/loss), table/wins
**0/8**, wave4 8/8 wave5 6/8, median 151d, survived 7/8, deaths
598/1,145 (52.23/100d), starvation 1, villager combat 532, voice
0. Death causes off leg: villager combat 274, expedition 150,
combat 117, the wild 14, monster 14, starvation 3 — fighters die,
as every band; voice changes none of it, by design.

## Village assessment
Seven villages built realms and ignored their own court for
19–86 days each. Before this arm that wait was total silence after
staging day; now Eduardo, Rowan, Naran, Tomas and Theo take turns
naming it weekly in 150801 while Emberhold, Thornfield and The
Hungry Road wait 35 days, and 43 different villagers speak across
the band — no village hears one voice nagging. Who died: fighters
(541 of 597 off-leg deaths villager-combat channels; starvation
3). 150805 died at d82 with its court 19 days pending — it got
two waiting lines (Wei, Domingo) before the village fell; the
voice does not save anyone, it makes the neglect audible. Blanks
filled: #4 court-silence voice (default ON, paired-silence
proven) and #5 engine whitelist (wrong verbs can no longer
release a realm, found a pool, or bargain by accident — from any
caller, not just the fixed card).

## Sense-test
Read all 50 on-leg lines. They sound like people who know a court
is waiting: speaker-named, waiting fires named, days counted,
answers priced in plain words ("feast them, host them, or write
the law cold"), silence named as a cost ("Silence is an answer
too, and they're hearing it"; "Until we answer we're a realm on
paper, not in fact"). Three phrasing shapes balanced 18/16/16;
speakers rotate through real names (knowledge-gated firstRef —
miniature fixtures show stranger descriptors where names aren't
known yet, honest gating). Repetition flag, honestly: the stake
tail clause is identical on every lead line and the answers list
never varies, so by week 10 (150807, 12 lines) the tail reads
formulaic even as speakers/days rotate — same template class as
vetvoice/defervoice, acceptable, but a wait-escalation or
personality-bent variant is a real future blank, not done here.
No line claims anything false: waits, names, and answers all
match the staged beat; answered/no-court/exiled villages say
nothing.

## Panel / proof / telemetry
Balanced panel (§15): not run, per prereg — pure voice +
refusal-only whitelist; paired off/on trajectory identity (V4:
daily/deaths/calls byte-identical, sayCount delta == voice count)
is strictly stronger evidence of "nothing else changed" than a
panel screen, and courtshape's panel covers the answered
substrate. Proof scripts/test-courtvoice-a.js **45/45** BEFORE
corpus, re-green after corpus and after rebase onto master;
courtbuttons 31/31 post-rebase too. Corpus
evidence/2026-12-05/perseed-courtvoice-a/ (24 files, 0 instrument
errors), summary courtvoice-summary.json (verdict go:true).
Telemetry: attempted vs scale-wall baseline — REFUSED
(recorder-corpus input, exit 2: all 24 rows carry anchorCommit);
baseline NOT rolled, per prereg.

## Metric review
Bars held and were the right shape for a voice arm: cadence,
rotation, and identity are deterministic properties, and the
corpus measured them without statistics. Notes: (1) V3 streak
max read 2 despite never-previous rotation by villager id —
speaker identity in the analyzer is first-name string, so two
villagers sharing a first name (or a shrinking pool) can read as
a streak; bar allowed ≤2 and passed, but a future voice arm
should capture speaker id in the driver for an exact streak.
(2) V1 pending pool (379d) came in under courtshape's per-seed
rate because staging ran later on this band; the ≥150 bar had
margin either way — pool-sizing (§14b) was honest. (3) Answered
leg voice=0 is the cleanest possible V5 read; the bar's
wait≥6 clause never had to fire. (4) gameDays exposure 148–152
on survived seeds; rates use it consistently. No metric proved
wrong; no re-score needed.

## Next blank
Table/deed legs behind national remain the binding scale wall
(answered national 7/8, table/wins 0/8 — deedgate arm just
diagnosed the take-seat/capstone verb absences). Behind it:
non-lead court shapes still unexercised in sims (voice + whitelist
for them are proof-only), voice tail-clause variety over long
waits, speaker-id capture for exact streaks.

## Convergence
Converging: court waiting is voiced by the village weekly with
rotation, trajectory-identical; engine answers are whitelisted
per shape. Scale-onramp NOT converged (table/wins 0/8 all legs).
