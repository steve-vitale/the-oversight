# Missed lines at night and first light: ranking (feed lane, 2026-12-28)

Change: c92a98335e (systemFeed.js missedTake/missRank, comms.js mustShowSaid's
ask, progression.js trial offer flagged as an ask, playloop.js "Also said").

## Measurement

Playloop policy, narration on, seeds 33101-33108 (not goal or confirm seeds),
60 days, base a0227af4a7 vs candidate c92a98335e, same harness. The script
(`measure-missed.js`, here) takes the night after `fireEvening` and first light
at the dawn's `journeyKinds`, the same takers the screens call. Raw per-seed
output: D:/owtmp/goal/feed-out/m-{base,cand}-*.json (not kept here);
`summary.json.gz` holds every take's counts.

The runs are identical (offered counts match take for take): the ranking is
voice only, it changes nothing in play.

| 964 takes (8 seeds) | base | candidate |
|---|---|---|
| lines flagged must-show, per take (max) | 1.03 (12) | 1.03 (12) |
| lines that matter (weight >= 3), per take (max) | 5.24 (23) | 5.24 (23) |
| takes with more than 5 that matter | 363 | 363 |
| takes with more than 5 flagged | 19 | 19 |
| offered per take | 3.57 | 3.57 |
| lines that matter lost (Messages only, marked dropped) | 1611 | 0 |
| of them flagged must-show | 530 | 0 |
| reachable past the five ("Also said"), per take (max) | 0 | 1.67 (18) |
| audience trial offers lost / offered | 49 / 31 | 0 / 80 (all first) |

What was lost on base, by kind: lines weighed by their words 1081; must-show
from the System 212, the shared ground 68, a claim to lead 50, the neighbours
44, going their own way 34, the wild changing them 29, first sign news 21,
suspicion at the fire 20 / easing 16, corruption 12, a crisis at the door 6,
an aid debt 6, a linked fire 6.

Finding: flag inflation is rarely past the cap (19 of 964 takes); the crowding
is by word weight (a death or loss weighs 4 to 10, a flag 3), so half of all
flagged lines lost their place. The trial (weight 3, flagged) lost 61% of the
time. Now an ask with an open deadline comes first and is never cut, and every
line that matters stays reachable.

## The rule

1. An ask due by a day still to come (entry.missAsk, set by
   `mustShowSaid(why, run, ask)`), soonest due first, always offered.
2. Then weight (missWeight, a must-show flag counting at least 3).
3. At equal weight, flagged must-show before words.
4. Then newer first.
Five offered; past them every line of weight >= 3 is listed under "Also said
overnight" / "Also said today" in the opened list; only weight < 3 is dropped
to Messages. The classic log showed all of them, newest first, unranked.

## Proof

- scripts/godpath/test-missed-ranking.js 14/14 (on base: fails, the trial
  dropped, the phone scene reproduced).
- test-missed-lines, test-tribute-week updated on purpose (newer first; past
  the cap reachable).
- Mutants killed: missed-no-ask-tier, missed-asks-capped,
  missed-over-cap-dropped, missed-older-first, missed-words-before-flag,
  mustshow-ask-unflagged, trial-offer-not-an-ask; moved and killed again:
  missed-list-uncapped, dawn-word-before-the-dead, missed-ranks-on-words,
  must-show-helper-unflagged.
- Browser, trusted touch, 390x844 and 390x736: screen-truth-check
  `feed-ask-first` 12/12 each (strip leads with the trial, opened list has the
  trial first and the seven must-show lines past the five, a swipe reaches the
  last, page does not scroll). b3-gone-and-word 10/10.
- check.js --quick: only the 7 known failures.
