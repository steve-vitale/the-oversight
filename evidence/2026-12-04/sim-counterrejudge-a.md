# Counter-answer flip re-judge — EVIDENCE (arm sim-counterrejudge-a)

Run: fleshout-20261204T2115Z (Loop A). Axis: scale-onramp.
Judged base: master 93890c5e3 (TIERSTRIKE default-ON
a174fe2a3 included); anchor 96436b6b4efd (instrument commit).
Policy flags only, zero src/js. **No default flipped.**

## Pre-registration
`evidence/2026-12-04/sim-counterrejudge-a-prereg.md`
(f8a7c889b, before any judged sim). Fresh 150301–150316,
150d, COMPETENT_TALK=1 both legs, COUNTER_ANSWER armed only,
PARTYSTART=1 + TIERSTRIKE=1 pinned both legs, RAISER_SEAT
unset. Gate >=3 fresh counters + >=3 answers. P1 clearance /
P2 second +2 / P3 via-raise +3. Guardrails deaths both
definitions x1.10, starvation RATE <= talk+0.15/100d
(revised clause), median >=0.8x. Flip COUNTER_ANSWER only
on GO (talk not flipped — no talk-off leg in design).

## Verdict — VACUOUS/INSUFFICIENT-DATA: zero counters staged

| Bar | Threshold | Result | Pass |
|-----|-----------|--------|------|
| G1 fresh counters talk-only | >=3 seeds | **0/16** | NO |
| G2 answers armed | >=3 | **0** | NO |
| P1/P2/P3 | clearance/+2/+3 | not judgeable (0 stalls; second 16=16, viaRaise 51=51) | — |
| Guardrails | x1.10 / starv rate / median | identical legs: deaths 74.22/100d both, villager 71.69 both, starvation 0.253/100d both (6/2370), median 150=150 | pass (trivially) |

Legs are **byte-identical in outcome on 16/16 seeds**
(verified field-by-field minus mode/counterFlag): nobody
knocked, so the answer habit never fired. Per prereg this
is VACUOUS, never GO/NO-GO on the lever; band NOT extended;
**COUNTER_ANSWER stays default OFF.** Pairconfirm2's HELD
stands unrevised — this arm neither confirms nor refutes it.

Why zero? All 64 propose judgments scored 57–84 (min 57,
seed 150310 d44); counter band is 35–54, accept >=55 — no
judgment even landed near the band. Pairconfirm2 talk-only
had 7 counters in 39 judgments (scores 39–53, all d6–16,
first-propose scores often <55). Here first-propose days
were mostly d11–31 with scores 61–80: villages courted
later/stronger, or this band is simply counter-poor. At
pairconfirm2's fresh rate (4/13) 0/16 has p≈0.3%; at the
stallscreen rate (3/24=12.5%) p≈12%. So either band luck
at the lower rate, or the substrate moved counter
occurrence down (TIERSTRIKE default-on is combat-side;
journey r301–r303 also landed since pairconfirm2's base).
This arm cannot distinguish; it records the miss honestly.
Metric review proposes the discriminating next step.

## Wall numbers (both legs identical)
Wins 0/16, national 0/16, table 0/16, wave-4 16/16,
wave-5 16/16, median survival 150d, survivors 15/16
(150308 lost d120), polities 12/16, regional 16/16,
second links 16/16, via-raise 51, links total 75.
Deaths 1,759/2,370 village-days (74.22/100d), villager
1,699 (71.69), starvation 6. Cause mix: expedition 767,
villager combat 524, combat 345, the wild 28, monster 24,
contest 10, alien 9, starvation 6, dehydration 6, thirst 5.

## Village assessment (plain words)
Sixteen villages that all learned to talk and all got
their second link without ever being named a price. Every
courtship was accepted outright — 64 asks, 64 yeses, no
counters, no declines — most villages ending regional with
2–8 links, standing 300–932. Who thrived: 150311 (8 links,
standing 610) and 150303 (standing 932, though 193 dead —
the highest toll; standing bought with bodies). Who died:
150308, lost at day 120 despite 4 links and wave 5; the
expedition road is the killer everywhere (767 of 1,759
deaths), not starvation (6). Nobody reached national; the
seat remains beyond the regional road. The counter wall
pairconfirm2 cleared simply never appeared on this band —
which is itself the finding: on current substrate a plain
fresh 16 may stage nothing to answer.

## Sense-test
- No counter line exists to read (0 staged); counterSays
  bucket holds only endgame "THE TABLE IS SET" lines
  (16, one per seed — table invitation voice, not counter)
  + 2 stray matches. Gift-talks capture added, never fired
  (no sweeten happened; sibling voice arm owns that line).
- Formation lines verbatim template, e.g. 150311 d17:
  "Benoit brings it home: Thornfield bows to Haven — one
  organization, us primary. Tribute: 4,000 kcal/week. The
  relationship starts at trust 30." Named carrier, same
  sentence every link (carried template finding).
- Talk is real: 7,201 talks / 20,012 deep turns per leg.
  Refusals still never happen (0 declines in 64 judgments)
  — picker property, carried.
- No robotic behavior beyond template repetition; nothing
  to judge about answering because nothing was asked.

## Balanced panel (§15)
16 seeds, 150d, competent; before talk-only env, after
armed env, COUNTER_ANSWER declared. Compare
`counterrejudge-panel-compare.md`: decision
**review_required**, 16 paired cases, every observed metric
delta exactly 0 (20 no_material_signal; review_required
driven only by not_observed/insufficient luck metrics).
Panels counterrejudge-panel-{before,after}.json.gz; cases
in /tmp. Panel corroborates identical legs; per §15 it is
evidence, not judge, and does not rescue the gate.

## Telemetry deviation check
REFUSED recorder corpus (all 32 rows anchorCommit) — same
known outcome as pairconfirm2/talkpair/stallscreen. Not
forced, baseline NOT rolled, no LOUD lines exist.

## Metric review (next run, §14)
1. Gate did its job: without it this would read as
   "no effect" NO-GO. It is VACUOUS — the phenomenon did
   not occur. Do not file as concept-dead (§14a:
   substrate/band, not mechanism; staged proof still
   clears counters observably).
2. Counter occurrence is now the open question, not
   clearance. Next arm should discriminate band luck vs
   substrate shift cheaply BEFORE a confirm spend: e.g.
   screen fresh seeds talk-only at short horizon (counters
   stage d6–16 when they stage) to estimate current rate,
   or re-run known-stall seeds 150261/150270/150274
   talk-only on current substrate as a reproduction probe
   (labeled reuse, diagnostic only). If known seeds no
   longer counter, substrate moved and pairconfirm2's HELD
   may be moot; if they do, fresh rate is just low and
   enrichment is again necessary.
3. Starvation-rate clause untested (identical legs);
   keep it for the next judged arm — justification stands.
4. P2 ceiling: second links 16/16 talk-only here — on
   counter-free bands P2 cannot move; bars remain tied to
   stall seeds via P1. Fine, but note saturation.

## Next blanks
1. Counter-occurrence screen / known-seed reproduction
   probe on current substrate (metric review #2), then
   flip re-judge only if counters stage.
2. Sweeten narration (sibling sim-sweetenvoice-a).
3. Picker that can say no; ladder/counter bypass (carried).

## Findings for coordinator
- **RE-JUDGE VACUOUS: 0 counters / 0 answers on fresh
  150301–150316, legs identical 16/16. No flip.** (This arm.)
- **COUNTER MAY BE RARER ON CURRENT SUBSTRATE:** min
  judgment 57/64, none in 35–54 band; first proposes
  later/stronger than pairconfirm2. Band luck vs substrate
  shift unresolved. (This arm.)
- **WALL: national/table/wins 0/16, wave-5 16/16, median
  150, polities 12/16, regional 16/16, second 16/16 both
  legs.** Expedition deaths dominate (767/1759). (This arm.)

## Proof and landing
- Prereg f8a7c889b; instruments 96436b6b4. Proof
  scripts/test-counterrejudge-a.js 10/10 BEFORE corpus;
  AFTER corpus re-run 10/10 PASS (staged counter still clears armed / stalls talk-only; miniatures deterministic, off-mode identical)..
- Corpus evidence/2026-12-04/perseed-counterrejudge-a/
  (32 files, anchor 96436b6b4efd, 0 instrument errors,
  reconcile bad 0), summary counterrejudge-summary-
  counterrejudge.json.
- VM restart killed first panel-before build; corpus
  intact, panel re-run. Heartbeat once lock-refused
  (>120s), noted.
- Zero src/js, no flip, no push/bump/merge. Pending
  coordinator merge.

## Convergence
**VACUOUS/INSUFFICIENT-DATA — not converged, not killed.**
Flip decision remains open pending counter occurrence on
current substrate.
