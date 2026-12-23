# The moot remembers; a refused lure moves the plotters (w10, 2026-12-18)

Branch `agent/w10-moot-memory`, commit bbd68bd376. The Lead asked for this after
seed 9108 in the Kill XP panel.

On that seed the same three accused were acquitted 4 times of ambushing the same
target. These were 4-5 separate ambushes (separate plots and acts), not one act
tried again; my earlier report said "the same ambush", which was wrong. The other
pattern on that seed: lures that were refused re-armed every 4 days, by the clock.

## What changed (src/js/betrayal.js)

**The moot keeps a judged record**, by act and by accused
(`judgedRecord`, `recordJudged`, `priorJudged`).

- An act that has already been judged does not come back to the fire without new evidence (`plot.newEvidence`).
- A new act of violence against the same target carries each earlier judged case into the room. Each one adds 12 toward guilty (MOOT_PATTERN). For comparison, a prior conviction already adds 15.
- The evidence row reads "before the fire over X N time(s) already".

**A refused lure moves people, by cause.**

- Each refusal costs the plot one day of nerve. Starting nerve depends on the leader's temperament (`lureTemper`): hot 7, steady 5 (the old window), careful 3.
- A hot leader's grudge against the target deepens by 4.
- The target trusts the inviter 4 less.
- At no nerve the plot dissolves, and the pair stands down. They move against that person again only on a stronger motive.
- A plot whose leader or target is gone dissolves.
- The 4-day clock stays only for plots against the player, who answers through acceptInvite.

**Proof**

- `scripts/godpath/test-moot-memory-lures.js` passes 18/0 on seeds 9101, 7 and 42. It is on the green list as a quick test.
- Failing control: on the pre-fix tree the test crashes ("G.judgedRecord is not a function").
- 11 mutants, all killed: moot-act-guard-off, moot-pattern-ignored, moot-acquittal-unrecorded, moot-resolve-unrecorded, moot-pattern-any-target, lure-refusal-ignored, lure-nerve-flat, lure-no-grudge, lure-no-wary, lure-standdown-ignored, lure-clock-back.

## Paired panel (non-goal seeds 9301-9332, varied landing)

Setup:

- mmA is the Part C tip (3311ee514).
- mmB is the follow-up tip (3591dc56b4). It holds this change plus the two busy-work fixes (`../busy-work-fixes/`).
- 90 loop days, capable and playloop bots, the same probe for both arms.
- The first 16 seeds ran before an outage and the last 16 after it. All 128 runs are complete.

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| villages lost | 10 | 9 | 9 | 9 |
| wins | 1 | 1 | 5 | 3 |
| mean end day | 86.9 | 87.1 | 120.1 | 119.1 |
| plots armed | 63 | 63 | 144 | 106 |
| plots sprung | 34 | 32 | 68 | 55 |
| expired by clock | 29 | 23 | 74 | 39 |
| stood down (nerve) | 0 | 5 | 0 | 7 |
| dissolved, person gone | 0 | 3 | 0 | 3 |
| lure refusals counted | 0 | 38 | 0 | 67 |
| moot cases | 34 | 32 | 66 | 54 |
| acquitted | 31 | 28 | 53 | 41 |
| convicted | 3 | 4 | 13 | 13 |
| repeat acquittals of the same accused | 5 | 4 | 17 | 7 |
| ambush deaths | 4 | 4 | 11 | 10 |
| runs gone dark | 5 | 5 | 10 | 9 |
| "Ready" presses | 0 | 0 | 927 | 33 |
| ... that changed the hand | 0 | 0 | 1 | 33 |
| ... same-day repeats | 0 | 0 | 785 | 0 |

Every plot in B that expired by the clock targets the player, as designed: no
villager plot ends by the clock.

"Repeat acquittals of the same accused" counts different acts too. The judged
record does not stop a new act; it carries the earlier ones into the room.

**Paired outcomes**

- Capable:
  - lost-only discordant pairs: 2 before, 1 after (sign test p 1.0);
  - end day difference: +0.19, 90% interval -1.5 to +1.9.
- Playloop:
  - lost-only discordant pairs: 2 / 2 (p 1.0);
  - end day difference: -1.0, 90% interval -8.2 to +6.2.

**Playloop wins went from 5 to 3.** Discordant pairs: 3 won only before
(9301, 9309, 9312) and 1 won only after (sign p 0.63).

- 9309 differs in its Ready presses (41 no-ops before, 1 after).
- 9301 and 9312 have no Ready no-ops in the before arm, so those divergences come from the moot and lure change.

This is not significant on 32 pairs. I report it and have not tuned on it.

## Files

`summary.json.gz` holds the aggregate, the probe source, the aggregator source,
and per-run rows:

- deaths, plots and how each plot ended;
- cases, the judged record and stand-downs;
- field presses.

Raw output stays on D:.

## Extension to 64 pairs (seeds 9301-9364; Lead Q2 (a), 2026-12-21)

Seeds 9333-9364 use the same trees, the same probe and the same settings as the
first 32.

| | capable A | capable B | playloop A | playloop B |
|---|---|---|---|---|
| villages lost | 20 | 21 | 18 | 20 |
| wins | 1 | 1 | 11 | 7 |
| mean end day | 85.6 | 84.6 | 117.9 | 117.9 |
| plots armed | 182 | 152 | 222 | 192 |
| expired by the clock (all against the player in B) | 83 | 57 | 109 | 82 |
| stood down (nerve) | 0 | 8 | 0 | 8 |
| lure refusals | 0 | 92 | 0 | 120 |
| moot cases | 100 | 85 | 109 | 94 |
| acquitted | 85 | 66 | 82 | 66 |
| convicted | 14 | 18 | 27 | 28 |
| repeat acquittals of the same accused | 31 | 15 | 22 | 10 |
| ambush deaths | 10 | 11 | 18 | 17 |
| "Ready" presses (that changed the hand) | 0 | 0 | 1741 (8) | 83 (83) |

No villager plot expired by the clock in B.

**Paired outcomes**

- Lost-only pairs: capable 2 before / 3 after; playloop 3 / 5. Sign p is 1.0 and 0.73.
- End-day difference: capable -0.98 (90% interval -2.6 to +0.6); playloop -0.08 (-5.1 to +5.0).

**Playloop wins fell from 11 to 7.** Discordant pairs: 5 won only before, 1 won
only after (sign p 0.22). In the six discordant seeds:

- 9338: the plots are identical in both arms. The ready fix is the only difference, because the sling now really comes to hand.
- 9309 and 9301: the ready presses differ.
- 9312 and 9345: plots diverge, with no ready presses in either arm.
- 9328: won only after, with plots diverging.

Two causes are involved, and the effect is not significant on 64 pairs. I made no
change. Taste question for Steve: is the play bot's Table win sensitive to
holding a sling in hand rather than a blade?
