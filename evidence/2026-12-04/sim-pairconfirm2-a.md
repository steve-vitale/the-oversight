# Counter-enriched pair confirm — EVIDENCE (arm sim-pairconfirm2-a)

Correction, 2026-12-24 (w5): the "fewer village deaths" given below as support count slain monsters, so they do not show that fewer people died.

Run: fleshout-20261204T2015Z (Loop A). Axis: scale-onramp.
Judged base: master e37c89272; all 32 judged cells + both
panels ran on that one base (anchor 4a3ba01fc528 = instrument
commit on top of it). Master moved mid-run after the corpus
(sim-tierrejudge-b TIERSTRIKE default-on, a174fe2a3); this
branch rebases onto it only after the evidence commit, per
prereg — no judged number comes from the new substrate.
Policy flags only, zero src/js. No default flipped in this
arm; the landing decision stays a coordinator/Steve call.

## Pre-registration (committed before any judged sim)

Full text: `evidence/2026-12-04/sim-pairconfirm2-a-prereg.md`
(commit 35bcbee36). 16 paired seeds, 150d death-aware,
competent verbatim, PARTYSTART=1 + RAISER_SEAT unset both
legs; talk-only (COMPETENT_TALK=1) vs paired (+COUNTER_ANSWER=1).
Known-stall deliberate reuse 150261/150270/150274 + fresh
150281–150293 (freshness checked in prereg). GATE G1–G3
(counter occurrence; fail = VACUOUS/INSUFFICIENT-DATA).
Primary P1 clearance 100% / P2 second links >= talk-only+2 /
P3 via-raise >= talk-only+3. Guardrail: deaths/100d and
villager deaths/100d each <= talk-only x1.10, starvation
<= talk-only+2, median >= 0.8x. GO+guardrail breach = HELD.

## Verdict — HELD: primary passes big, starvation guardrail fails by one death

Judged strictly against the prereg; no re-scoring.

| Bar | Frozen threshold | Result | Pass |
|-----|------------------|--------|------|
| G1 known reproduce | 3/3 fresh counter talk-only | 3/3 (150261 d7 Emberhold 51, 150270 d16 Thornfield 52, 150274 d6 Stonebridge 39 — same days/targets/scores as screen) | YES |
| G2 fresh counter | >= 1 of 13 fresh | 4/13 (150287 d6, 150288 d7, 150291 d6, 150292 d12) | YES |
| G3 answers | >= 3 paired answer calls | 8 (6 sweeten-formed, 2 walk) | YES |
| P1 clearance | every talk-only stall cleared paired, 0 paired stalled | 7/7 cleared, max pending 1d paired vs 124–146d talk-only; 0 paired stalled | YES |
| P2 second links | paired >= talk-only + 2 | 15/16 vs 9/16 (+6) | YES |
| P3 via raise | paired >= talk-only + 3 | 42 vs 24 (+18) | YES |
| Guard deaths/100d | <= 69.24 x1.10 | 62.01 (1,404/2,264d vs 1,576/2,276d) | YES |
| Guard villager/100d | <= 65.77 x1.10 | 58.35 (1,321 vs 1,497) | YES |
| Guard starvation | <= 3 + 2 = 5 | 6 | **NO** |
| Guard median | >= 0.8 x 150 | 150 vs 150 | YES |

**HELD.** The counter half is no longer vacuous — it is the
whole story of this band. Seven villages stalled talk-only
(986 pending-counter days, 89 blocked re-knocks); paired,
every stall cleared within a day of the answer, second links
went 9→15 of 16, raise-formed second links 24→42, polities
7→13, total deaths fell by 172. The one breached clause is
starvation: 6 paired vs 3 talk-only, one death over the
+2 allowance. Three of the six are arm-only (150274 d118,
150292 d125 x2 — seeds whose talk-only twins starved
nobody); the other three are the same deaths on the same
days both legs (150270, 150281, 150290). Per §14 the bar
binds: this is HELD, not GO, and the flip decision needs
the coordinator/Steve to weigh a 1-death starvation breach
against the clearance evidence — or a follow-up arm under a
revised starvation clause (metric review #1). This arm does
not re-score itself.

## The stall class, confirmed and cleared (plain words)

Sixteen villages sit down to talk, someone ready to answer a
counter-price — and this time the counter actually comes, on
seven of them, always in the first two weeks, always a
near-miss (scores 39–53, seven of eight judgments within
nine points of acceptance). Talk-only, the price sits on the
table for four months: villagers keep asking, the scholar
keeps saying yes, and every propose is turned away by the
open negotiation — 130 raises answered yes talk-only, only
24 second links formed through them, because the raise path
is dead while the counter sits. Paired, somebody goes back
to the table the next morning. Six times the pantry is full
enough to sweeten — 1,500 kcal, a rounding error — and the
re-judgment lands 59–76, comfortably over the line: the
village that wouldn't bow accepts Haven's terms after all.
Once (150270) the pantry is thin (5,350 kcal, then 11,540),
so the scholar walks away twice — and even that works: the
table clears, asks flow again, and the village that died at
day 138 talk-only with two links lives to 150 paired with
four. The known seeds repeat their screen shape exactly
before the answer (same counter days, villages, scores) and
then diverge completely: 150261 goes 1 link → 6, deaths
122 → 86; 150274 goes 1 → 4 links. The fresh stalls behave
identically — this is not an enrichment artifact. On the
nine seeds where no counter ever staged, the legs are
byte-identical in outcome, as they should be: the flag is a
guard at a door, and on those seeds nobody knocked.

The cost, where it exists, is divergence, not the sweetener:
150292 paired forms its links, then dies at day 126 with two
starvation deaths on day 125, where its talk-only twin —
stalled, one link, 155 deaths — survives to 150. One seed
trades a long stalled life for a shorter connected one.
Band-wide the trade runs the other way (deaths −172,
survivors 12/16 both legs, median 150 both), but the
starvation clause exists to catch exactly this shape, and
it caught it by one death.

## Per-seed table

| seed | leg | days | end | wave | standing | links | second (viaRaise) | stalled maxPend | fresh/blocked | answers | deaths (vill, starv) |
|------|-----|------|-----|------|----------|-------|-------------------|-----------------|---------------|---------|----------------------|
| 150261 KNOWN | paired | 150 | survived | 4 | 199 | 6 | YES (5) | no 1d | 1/0 | 1 sweeten-formed | 86 (86, 0) |
| 150261 KNOWN | talkonly | 150 | survived | 5 | 440 | 1 | no | YES 144d | 1/17 | 0 | 122 (118, 0) |
| 150270 KNOWN | paired | 150 | survived | 5 | 402 | 4 | YES (3) | no 1d | 2/0 | 2 walk | 65 (62, 1) |
| 150270 KNOWN | talkonly | 138 | lost | 4 | 199 | 2 | YES (0) | YES 124d | 1/7 | 0 | 61 (54, 1) |
| 150274 KNOWN | paired | 150 | survived | 5 | 400 | 4 | YES (2) | no 1d | 1/0 | 1 sweeten-formed | 120 (119, 1) |
| 150274 KNOWN | talkonly | 150 | survived | 5 | 475 | 1 | no | YES 143d | 1/29 | 0 | 101 (99, 0) |
| 150281 | paired = talkonly | 149 | lost | 5 | 542 | 6 | YES (5) | no 0d | 0/0 | 0 | 74 (67, 1) |
| 150282 | paired = talkonly | 150 | survived | 5 | 590 | 2 | YES (1) | no 0d | 0/0 | 0 | 131 (124, 0) |
| 150283 | paired = talkonly | 150 | survived | 5 | 627 | 4 | YES (3) | no 0d | 0/0 | 0 | 81 (76, 0) |
| 150284 | paired = talkonly | 150 | survived | 5 | 551 | 6 | YES (5) | no 0d | 0/0 | 0 | 82 (74, 0) |
| 150285 | paired = talkonly | 150 | survived | 5 | 617 | 4 | YES (2) | no 0d | 0/0 | 0 | 103 (98, 0) |
| 150286 | paired = talkonly | 150 | survived | 4 | 199 | 5 | YES (3) | no 0d | 0/0 | 0 | 106 (104, 0) |
| 150287 fresh-stall | paired | 150 | survived | 5 | 340 | 4 | YES (2) | no 1d | 1/0 | 1 sweeten-formed | 65 (57, 0) |
| 150287 fresh-stall | talkonly | 150 | survived | 5 | 860 | 1 | no | YES 146d | 1/14 | 0 | 130 (124, 0) |
| 150288 fresh-stall | paired | 150 | survived | 5 | 680 | 5 | YES (3) | no 1d | 1/0 | 1 sweeten-formed | 84 (78, 0) |
| 150288 fresh-stall | talkonly | 150 | survived | 5 | 375 | 1 | no | YES 144d | 1/9 | 0 | 86 (84, 0) |
| 150289 | paired = talkonly | 132 | lost | 5 | 471 | 4 | YES (3) | no 0d | 0/0 | 0 | 101 (90, 0) |
| 150290 | paired = talkonly | 57 | lost | 4 | 125 | 0 | no | no 0d | 0/0 | 0 | 41 (38, 1) |
| 150291 fresh-stall | paired | 150 | survived | 5 | 452 | 3 | YES (2) | no 1d | 1/0 | 1 sweeten-formed | 80 (73, 0) |
| 150291 fresh-stall | talkonly | 150 | survived | 5 | 425 | 1 | no | YES 146d | 1/8 | 0 | 112 (109, 0) |
| 150292 fresh-stall | paired | 126 | lost | 5 | 562 | 3 | YES (1) | no 1d | 1/0 | 1 sweeten-formed | 95 (90, 2) |
| 150292 fresh-stall | talkonly | 150 | survived | 5 | 685 | 1 | no | YES 139d | 1/5 | 0 | 155 (153, 0) |
| 150293 | paired = talkonly | 150 | survived | 5 | 656 | 4 | YES (2) | no 0d | 0/0 | 0 | 90 (85, 0) |

Band: propose judgments paired 50 accept / 8 counter / 0
decline of 58; talk-only 32/7/0 of 39. Sweeten re-judgments
6, all accept band (59, 59, 66, 72, 76, 76), 9,000 kcal
spent total. First-link source 8 raise / 7 ladder / 1 none
both legs (the counter strikes the raise path after the
first ask as often as on it). Answered raises paired 61
accepted / 0 refused / 84 expired; talk-only 130/0/233 —
talk-only villagers ask more than twice as often and form
far less: the stall manufactures futile asks. Talk paired
6,850 talks / 19,914 deep turns; talk-only 6,887 / 20,241.

## Wall numbers

Paired: wins 0/16, national 0/16, table 0/16, wave-4 16/16,
wave-5 13/16, median survival 150d, survivors 12/16,
polities 13/16, regional 15/16 (+1 village, 150290 died
d57). Talk-only: wins/national/table 0/16, wave-4 16/16,
wave-5 13/16, median 150d, survivors 12/16, polities 7/16,
regional 15/16. The pair moves the polity layer (7→13) and
link depth; the seat itself — national, table, win — is
still unreached on both legs. The counter wall is closed;
the wall above it stands.

## Deaths

Paired 62.01/100 village-days (1,404/2,264), villager
58.35; talk-only 69.24 (1,576/2,276), villager 65.77.
Cause mix paired: villager combat 576, expedition 447,
combat 249, the wild 45, monster 18, a stranger 12,
starvation 6. Talk-only: villager combat 578, expedition
526, combat 325, the wild 44, monster 26, starvation 3.
The paired leg's saving is expedition + combat deaths on
the cleared seeds (150261 −36, 150287 −65, 150292 −60
despite dying earlier); its cost is 3 arm-only starvation
deaths. No exotic killer either leg.

## Village assessment (plain words)

Picture sixteen villages where the scholar sits down every
day. On nine, nobody ever names a counter-price and the two
legs live identical lives — first friendships by voice,
second soon after, most standing regional by season's end,
one (150290) dead at day 57 before any of it matters. On
seven, the second village they court answers with a price
instead of a yes. Without an answer habit, those seven
spend the season asking and being told yes and then no —
130 accepted asks forming almost nothing — growing only on
the System's ladder grants, one link apiece, standing tall
but alone (150287: standing 860, one link, 130 dead). With
the answer habit, the price is met the next morning with a
gift of food or an honest walk-away, the courtship
completes, and the village grows a real network: three to
six links, polities on six of the seven, far fewer
expedition deaths. Who thrived: the cleared villages, most
of all 150261 and 150287, whose death tolls halved. Who
paid: 150292, connected and dead by day 126, two of its
people starved the day before the end — the one village
where opening the road shortened the life. Nobody reached
national on either leg; the seat is still beyond the
regional road this fix paves.

## Sense-test

- Counter stage line captured on all 7 stall seeds, both
  legs (the #2809 bucket works): 150261 d7, "Emberhold
  doesn't say no. They say: 'They won't bow to Haven. But
  they'll TAKE Haven — 5,000 kcal/week, them primary. That's
  the offer.' The table is set — accept their terms, sweeten
  the offer, or walk away." Reads like people: a refusal
  that is not a refusal, a price in the open. Same template
  every time, only the village changes.
- The answer completes the exchange next day: 150261 d8,
  "Katarina brings it home: Emberhold bows to Haven — one
  organization, us primary. Tribute: 4,000 kcal/week. The
  relationship starts at trust 30. Everything from here is
  earned." A named villager carries the news; the sweeten
  itself has no spoken line (the formation line is the only
  narration of the answer) — a voice gap worth noting: the
  player who sweetens hears the outcome, never the offer
  being made.
- Formation line still verbatim per link (38 captured
  paired, 27 talk-only; same sentence, tribute, trust 30).
  Ladder grants narrate identically to raise-formed links.
- Raise-ask lines still not captured (0 raise-ish lines):
  the linkSays 200-cap fills with trust-refusal chatter in
  the first days ("You haven't earned that yet" x many)
  before asks begin. The counter bucket fixed counter
  capture; raise capture needs its own bucket or a
  trust-line exclusion — instrument note for the next arm,
  verdict unaffected (headline counters uncapped).
- Refusals still never happen (0 scored declines in 97
  propose judgments; 0 refused raises of 191 answered):
  the picker property, unchanged. The scholar can now
  answer a counter but still cannot say no to an ask.
- No robotic villager behavior beyond template repetition.
  The walk-away on 150270 (thin pantry, twice) reads as a
  competent player decision, and the village recovered —
  the mechanism has two honest exits, not one.

## Balanced panel (§15)

Built from this checkout, competent policy, 16 seeds, 150d;
before = talk-only env, after = paired env, intervention
flag COUNTER_ANSWER declared. Compare:
`evidence/2026-12-04/pairconfirm2-panel-compare.md` —
decision **review_required** (16 paired cases, 0 errors);
panels `pairconfirm2-panel-before.json.gz` /
`pairconfirm2-panel-after.json.gz`; `cases/` caches in /tmp,
not committed. Flags really differed (before COUNTER_ANSWER
null, after "1"). Village deaths/run 97.25 → 87.75, deaths
per 100d 68.95 → 62.33; national/table/win 0 → 0;
regression watches: sampled reserve below 500 kcal 0.0107 →
0.0397 (the same thin-pantry signal as the starvation
clause), player deaths/run 5.0 → 5.19, first bearer day-30
0.9375 → 0.875. Per §15 the panel is evidence, not the
judge: it corroborates the corpus (fewer village deaths,
thinner reserves) and does not override HELD.

## Telemetry deviation check (body step 10)

`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current 'evidence/2026-12-04/perseed-pairconfirm2-a/*.json'
--metrics national,table,wins,exiled` REFUSED the corpus —
all 32 rows carry top-level anchorCommit (recorder rows,
not runs). Not forced, baseline NOT rolled. Same outcome as
talkpair/stallscreen/counterconfirm. No LOUD lines exist.

## Metric review (for the NEXT run, §14 — no in-run re-scoring)

1. The starvation clause (+2 absolute) is the only breached
   bar, by one death, on a base of 3 — while total deaths
   fell 172 and both per-100d definitions passed with
   margin. The clause as written cannot distinguish "the
   lever starves villages" from "one diverged seed starved
   two people on its last day." Next run should pre-register
   starvation as a rate (per 100 village-days, like the
   other clauses) or arm-only starvation with a stated
   allowance — proposed for the NEXT prereg, not applied
   here. HELD stands under the frozen header.
2. The gate did its job and then some: G2's >=1 fresh bar
   was met 4x over (fresh counter rate 4/13 = 31% of seeds,
   higher than the screen's 12.5% — small-n, but the counter
   is not rare on this substrate when villages talk early).
   Future pair work does not need enrichment to exercise
   the counter; a plain fresh 16 would very likely stage
   several. Enrichment is now a precision tool, not a
   necessity.
3. P2/P3 bars (+2/+3) were cleared by 3x/6x. The effect is
   not marginal; future bars on this lever should be set
   against the polity/national layer, where the wall now
   sits, not second links.
4. Instrument notes: (a) counterSays bucket also catches
   "THE TABLE IS SET" endgame lines and "sweetens" mastery
   lines — harmless, disclosed; (b) linkSays cap still
   floods with trust chatter, raise asks uncaptured (see
   sense-test); (c) per-seed `ms` log field meaningless
   under frozen clock (carried note); (d) pending days are
   snapshot counts (carried).
5. The ladder still bypasses the counter guard (talk-only
   stall seeds' only links are ladder grants) — design
   question, carried a fourth time.

## Next blanks, in order

1. **The flip decision, with the HELD on the table.**
   Coordinator/Steve: flip COUNTER_ANSWER (+ talk) default
   on this evidence despite the 1-death starvation breach,
   or run one more arm under a revised starvation clause
   (metric review #1) on a fresh band — no enrichment
   needed now. Until decided, defaults stay as they are.
2. **Sweeten narration.** The answer has no spoken line;
   only the formation narrates. A voice line for sweeten/
   walk would make the table read like people end to end.
3. **A picker that can say no** (0 declines in 97
   judgments) — design question, carried.
4. **Raise-ask capture** (own say bucket) + rumor template
   widening — voice/instrument, carried.
5. **Ladder/counter bypass** — design question, carried.

## Findings for the coordinator

- **PAIR CONFIRM HELD — PRIMARY PASSES, STARVATION CLAUSE
  FAILS BY ONE.** Gate 3/3+4/13+8 answers; clearance 7/7;
  second links 15 vs 9; via-raise 42 vs 24; deaths/100d
  62.0 vs 69.2; starvation 6 vs 3 (allowance 5). Not GO
  under the frozen header. (This arm.)
- **THE COUNTER IS COMMON, NOT RARE.** 7/16 seeds stalled
  talk-only (4/13 fresh). Talkpair's vacuity was band luck.
  (This arm.)
- **WALK-AWAY WORKS.** 150270, thin pantry, walked twice,
  cleared, survived with 4 links where talk-only died.
  Sweeten formed 6/6, re-judgments 59–76. (This arm.)
- **WALL: POLITY 7→13, NATIONAL/TABLE/WINS STILL 0/16
  BOTH LEGS.** Wave-5 13/16, median 150 both. (This arm.)
- **PANEL review_required**: village deaths down, reserve-
  below-500 samples up ~4x — thin-pantry signal corroborates
  the starvation clause. (This arm.)

## Proof and landing

- Prereg commit 35bcbee36; instrument commit 4a3ba01fc
  (driver + analyzer + proof). Proof
  `scripts/test-pairconfirm2-a.js` 10/10 PASS before the
  corpus AND re-run 10/10 after it (staged-counter
  observable effect both times; no pre-only leg).
- Corpus: `evidence/2026-12-04/perseed-pairconfirm2-a/`
  (32 files), summary
  `evidence/2026-12-04/pairconfirm2-summary-pairconfirm2.json`.
  Verified: 32/32 parse, seed/mode match filename, anchor
  4a3ba01fc528 throughout, 0 instrument errors, reconcile
  bad 0.
- Panel + compare as above; telemetry refused, baseline
  untouched. Logs in /tmp (pairconfirm2-*.log), not committed.
- Zero src/js changed. Judged base e37c89272. Safe-commit
  index clobber struck on both prior commits; repaired with
  `git ls-tree HEAD -- <paths> | git update-index --add
  --index-info`, status verified clean after each. Heartbeat
  once refused (registry lock >120s), retried successfully
  earlier; final heartbeat attempt also lock-refused —
  noted, not blocking.
- Committed in worktree, pending coordinator merge. Do not
  push/bump/merge from this arm.

## Convergence state

**HELD — the pair is measured, not converged as a landing.**
The counter half is now proven in the wild on this substrate
(clearance 7/7, fresh seeds included); the landing is held
by the frozen starvation clause, one death over. Next step
is the flip decision or a revised-clause arm (next blank 1).
