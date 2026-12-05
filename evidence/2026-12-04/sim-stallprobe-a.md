# Known-stall-seed reproduction probe — EVIDENCE (arm sim-stallprobe-a)

Run: fleshout-20261204T2315Z (Loop A), adoption-finish
fleshout-20261205T0215Z. Axis: scale-onramp. Base master
3cffcf438; prereg f6f434aef (frozen before sims); instruments
b293daeff. Diagnostic only: no flip, no src/js change.
Corpus: evidence/2026-12-04/perseed-stallprobe-a/ (16 cells:
8 seeds x talkonly/paired, 150d, competent verbatim + talk,
PARTYSTART=1 + TIERSTRIKE=1 both legs, COUNTER_ANSWER=1
paired only). Summary: stallprobe-summary-stallprobe.json.
Panel: stallprobe-panel-{before,after}.json.gz +
stallprobe-panel-compare.{md,json}. Instrument errors 0,
reconcileBad [].

## Verdict: DIAG-GO (3/3, bar was >=2/3)

Judged ONLY against the frozen prereg (§14). Primary metric:
counter staging/stall on the 3 known-stall seeds in the
TALK-ONLY leg. All three staged AND stalled:

| seed | propose (day/score/target) | fresh counter | max pending | blocked re-knocks |
|---|---|---|---|---|
| 150261 | d7 / 51 / Emberhold | 1 | 144d | 15 |
| 150270 | d7 / 56 accept, d16 / 52 / Thornfield | 1 | 135d | 11 |
| 150274 | d6 / 39 / Stonebridge | 1 | 146d | 24 |

DIAG-NO-GO (0/3 + all scores >54) is nowhere near met.
Counters still occur on current substrate; counterrejudge's
vacuity on fresh 150301-150316 was band luck / seed
selection, not substrate shift. Per prereg, an enriched-band
flip re-judge is justified next. No flip in this arm.

Fresh seeds 150401-150405: 0/5 counters either leg, 16
propose judgments all accept, scores 66-83. The counter band
(35-54) was hit only by the deliberately-reused stall seeds,
on very early proposes (d6/d7/d16, scores 39/51/52). Fresh
first-proposes (d13-d88) already score 66+. So counters are
real but rare under talk-early play: they need a low-opinion
neighbour met in the first days, before talk builds the
score past 54. A blind fresh-band confirm would very likely
repeat counterrejudge vacuity; enrichment is mandatory.

## Secondary (reported, not judged)

Paired leg cleared every stall (uncleared []): 4 answer
calls, 2 sweeten-formed (150261 d8 re-judge 72, 150274 d7
re-judge 76; 1,500 kcal each, 3,000 total), 2 walked
(150270 d17 + d25, Thornfield countered twice at 52 and was
walked away from twice, then accepted at 67/73 on d27).
Pending-counter days: talk-only 425 vs paired 4.
Second links: talk-only 6/8 -> paired 8/8 (150261 + 150274
gain their second link only when the counter is answered).
Second links via raise: 12 -> 17. Link total 25 -> 30.
Propose judgments: talk-only 17 accept / 3 counter / 0
decline (20); paired 22 / 4 / 0 (26). Decline band (<35)
never fired either leg.
Fresh-seed cells are identical across legs (no counter, no
answer, same deaths/standing) — the only divergence is the
3 stall seeds, as designed.

## Wall numbers (both legs, 8 seeds, 150d)

| metric | talk-only | paired |
|---|---|---|
| national / table-sittings / wins | 0/8, 0/8, 0/8 | 0/8, 0/8, 0/8 |
| table invitations (panel raw) | 8/8 | 8/8 |
| wave-4 unlocks / wave-5 unlocks | 8/8, 7/8 | 8/8, 7/8 |
| median survival | 150d (8/8 survived) | 150d (8/8 survived) |
| scale ranks | regional 8/8 | regional 8/8 |
| polityEver | 5/8 | 7/8 |
| deaths/100d (total / villager) | 71.2 / 68.5 | 67.1 / 64.1 |
| starvation/100d | 0.08 (1 death) | 0.17 (2 deaths) |
| second links / via-raise | 6/8, 12 | 8/8, 17 |

The wall has not moved: every village survives, reaches
regional, unlocks wave 4 (7/8 wave 5), is invited to the
table — and none reaches national, sits, or wins. Answering
counters buys links and polities (5->7), not scale rank.

## Per-seed table

| seed | leg | standing | links | 2nd | polity | maxPend | deaths (starv) |
|---|---|---|---|---|---|---|---|
| 150261* | talkonly | 320 | 1 | no | no | 144 | 99 (0) |
| 150261* | paired | 350 | 2 | yes | no | 1 | 96 (0) |
| 150270* | talkonly | 325 | 2 | yes | no | 135 | 65 (0) |
| 150270* | paired | 502 | 4 | yes | yes | 1 | 57 (1) |
| 150274* | talkonly | 550 | 1 | no | no | 146 | 160 (0) |
| 150274* | paired | 550 | 3 | yes | yes | 1 | 122 (0) |
| 150401 | both | 701 | 4 | yes | yes | 0 | 75 (0) |
| 150402 | both | 714 | 6 | yes | yes | 0 | 75 (0) |
| 150403 | both | 832 | 4 | yes | yes | 0 | 148 (0) |
| 150404 | both | 199 | 3 | yes | yes | 0 | 115 (1) |
| 150405 | both | 506 | 4 | yes | yes | 0 | 117 (0) |

* known-stall reuse. All seeds regional, wave 5 except
150404 (wave 4), all survived 150d, none won.

## Sense-test (SENSE-TESTING LAW)

Counter staging, 150274 talk-only d6: "⛓️ Stonebridge
doesn't say no. They say: 'They won't bow to Haven. But
they'll TAKE Haven — 5,000 kcal/week, them primary. That's
the offer.' The table is set — accept their terms, sweeten
the offer, or walk away." Sensical and people-like: a
neighbour village naming a price and a hierarchy, not a
refusal. The tragedy of the talk-only leg is in what does
NOT follow: that offer sits unanswered 146 days while the
policy re-knocks 24 times into the blocked pending counter.
No villager ever says "we still owe Stonebridge an answer"
— the stall is silent in-world. That silence is the blank
the paired leg fills mechanically but nobody voices.

Answer lines (capture fix verified in corpus, not just
fixtures): 150261 paired d8 "You send Emberhold 1,500 kcal
of Haven's food — no strings, just weight behind your
words. The gift talks. Emberhold reconsiders — at YOUR
terms, Haven primary as you asked." and 150270 paired d17
"You walk away from Thornfield's table. They'll remember
you came — and what you wouldn't pay." Both gift-talks and
walk-away paths are now captured in counterSays (the
sweetenvoice blank #4); talk-only legs correctly hold only
the staging line. No bare-'counter' flooding: counterSays
holds 1-5 lines/seed. One noise class remains: "table is
set" also matches the galactic-table invitation ("◈ THE
TABLE IS SET…" d90, every seed) and once a village-animal
line (150274 paired d46) — 1-2 false lines/seed, filed to
sim-findings, not a verdict risk.

Early villager talk reads like people guarding trust:
"'You haven't earned that yet,' A person, maybe 60s says.
(Trust too low.)" / "A woman, maybe 30s, with a limp looks
at you flatly. 'Why should I listen to you?'" Repeated
verbatim across villagers in the first days — plausible for
strangers, robotic by the third repetition. Known pool-size
wart, not this arm's blank.

## Village assessment

Who thrived: fresh villages that never met a counter —
150403 (standing 832, 4 links) and 150402 (714, 6 links,
polity of 7) climbed clean. Who stalled: the three reuse
villages spent the whole run regional with 1-2 links
talk-only; answering the counter doubled/tripled their
links and formed polities on 150270/150274, but 150261
still ends polity-less at standing 350 — clearing the stall
is necessary, not sufficient. Who died: almost nobody of
hunger (1-2 starvation deaths per leg across 1,200
village-days); deaths are combat-shaped — villager combat,
expedition, and combat causes dominate every seed (e.g.
150274 talk-only 160 deaths: 93 expedition, 33 combat, 32
villager combat). Villages survive and link; they bleed on
expeditions while the scale ladder above regional stays
shut. Missing capability is not food or survival — it is
whatever converts links+polity+standing into national.

Blanks filled: counterrejudge vacuity explained (band luck,
counters alive on current substrate); answer-line capture
verified live in corpus. Blanks documented: unanswered
counter is silent in-world for 135-146 days; fresh-band
counter rate 0/5 makes unenriched confirms vacuous.

## Balanced panel (§15)

stallprobe-panel-compare.md attached in corpus commit:
decision review_required, 8 paired competent cases,
COUNTER_ANSWER declared intervention. National/table/wins
0->0, no material signal. One regression_signal: mean
sampled living NPCs 8.68 -> 8.28 (delta -0.401, interval
-0.772 to -0.113); regression_watch on player deaths/run
4 -> 4.5, first-bearer access, eligible NPC named-class
access. Panel is instrument, not judge (§15): it does not
override DIAG-GO. Read honestly: divergence comes only
from the 3 stall seeds; answering counters grows links and
expedition exposure while village deaths/run actually fall
(106.75 -> 100.625). The NPC-sample dip is an investigation
note for the enriched re-judge, which must carry a deaths/
NPC guardrail — not a reason to re-score this probe.
Telemetry check vs scale-wall baseline: tool refuses
recorder-corpus input (anchorCommit rows are sweep rows,
not runs) — same shape as prior arms; baseline NOT rolled.

## Proof

scripts/test-stallprobe-a.js post-corpus: PASS 10/10
(driver flags, capture regex all answer paths + decoys,
analyzer GO/NO-GO/MIXED fixtures, staged-counter live
clear-vs-stall, determinism). Re-run post-rebase in
adoption-finish; count reported to coordinator.

## Metric review

Metrics held. The primary (stage/stall on reused seeds,
talk-only) answered exactly the question counterrejudge
left open, and the NO-GO arm of the bar (all scores >54)
would have named the mechanism had it fired. One proposal
for NEXT run, not this one: the enriched flip re-judge
should pre-register a counter-incidence floor on its band
(e.g. >=3 counters talk-only) as a validity gate, so a
vacuous band reports INSUFFICIENT-DATA instead of consuming
a verdict slot, plus the panel's NPC/deaths guardrail above.

## Next blank recommendation

Enriched-band COUNTER_ANSWER flip re-judge (prereg's stated
successor): known-stall seeds + fresh, validity gate on
counter incidence, deaths/NPC guardrail from this panel.
In parallel the louder wall fact stands: 8/8 regional,
8/8 table-invited, 0 national, 0 sittings — links are no
longer the binding constraint on this band; the
regional->national conversion is.

Convergence: DIAG-GO. Evidence+corpus land on any verdict;
no flip, no src/js change in this arm.
