# Dice conversions: sickness, gifts, losses, learning (w5, 2026-12-17)

Steve, 2026-12-17: "ver few things in this should be 'dice3 driven". The
Lead's task, from the dice census: villager sickness (1), gifts from
nowhere (4), losses (7) and learning by coin (9) come from modelled
causes, with no new dice.

## Panel

Seeds 72001-72016 (not goal seeds), policies capable, playloop and
reference, 120 days, one probe per run (`probe.js`, outside the repo;
it wraps game methods and only counts). Totals over the 16 runs are in
`panel-72001-72016.json.gz`, by stage:

| stage | tree |
|---|---|
| before | f48cd242e (garden-revamp-goals at the start) |
| after1-sickness | f5a31f2fe |
| after4-gifts-first-cut | 97e32cba2 |
| after7-losses | a2563e347 |
| after-all-first | 9a9c49170 (armful gifts and learning) |
| after-all-final | 9a9c49170 plus the cache-motive threshold (12a0dcb31); playloop run with it, capable and reference without it (they bury no caches: 0 robberies either way) |
| cache-threshold-check | the threshold alone, playloop |
| gifts-all-mix-check | the first-cut gifts on 9a9c49170, playloop: checks whether gift materials drive playloop deaths |

Raw per-run JSON is on D:/owtmp/w5/conv, not committed.

## Before / after (before -> final; capable / playloop / reference)

Sickness (1): body load per person and route, which starts half full and clears a little each day. An illness comes when the load reaches 1.
- Villager tick fever 156/211/103 -> 88/91/89. Ticks are inactive in the cold now, and a tick's load clears when it is removed.
- Villager food poisoning 7/28/1 -> 0/3/0. A villager eats few raw or monster meals: the gut doses of the top villagers came to 0.1-0.2 over 100 days (playloop 72001-72003), and gut clearance (0.003 a day) removes more than that. This is the outcome of the model, not a tuned target; see the question below.
- Villager wound fever 11/11/4 -> 8/8/0.
- Player gut rot 3/3/20 -> 26/3/33. The capable bot lives longer and drinks more risky water; the rate per drink is unchanged.
- Player disease 12/4/71 -> 9/2/89. Player poison 0/3/24 -> 1/6/10.

Gifts (4):
- The 6%-a-day cache gift is gone. Villagers home from forest or wetland trips leave one armful: whatever the stash has least of that the ground offers. Hauls and expeditions on wooded ground also bring a log, and a successful hunt brings its hide.
  - Bark 707/785/759 -> 565/333/674. Branch 781/891/829 -> 498/314/673. Wood 465/542/490 -> 333/226/496.
  - Vine 264/295/270 -> 257/323/556. Hide 158/110/120 -> 201/195/642.
  - The first cut gave every material the ground offered, and the reference policy got about 3x (bark 2214). The playloop bot sends few forest trips, so it now gets half its old materials.
  - Giving playloop its old materials back (gifts-all-mix-check) left its outcomes the same: lost 8 vs 8, villager monster deaths 229 vs 232, starvation 27 vs 11. Materials are not what decides its runs.
- Watchers' packages:
  - Care: after 6 points of favour seen since the last package. 113/118/136 -> 120/99/109.
  - Dead drop: only when you are short of food, water or health. 333/358/348 -> 466/480/451.
  - Persona: one per new encounter. 16/30/34 -> 18/44/52.
- Alien loot adds up per source instead of rolling: 253/324/595 -> 201/276/461.

Losses (7):
- Cache robbery. You beside a cache guard it. One of ours whose errand ends at the cache digs it up if their motive (cacheAppetite) is above 2.5. Another fire's ranging adds up by distance, and the witness is a villager of ours out near the cache.
  - Playloop robberies 12 -> 14. With motive above 1 the count was 33-39, so the threshold was set on these seeds to keep the old rate.
- First-come loot (_lootTaker) adds up per claimant: haven 30/21/25 -> 25/25/18, ours 8/16/11 -> 13/10/17.
- The psycho's urges add up; the victim is the weakest, and who saw is the watch, or you at home.
  - Theft seen 3/7/6 -> 0/0/0 and unseen 3/5/9 -> 7/17/21, because the bots post no patrols.
  - The night-theft line now names the watcher, or says nobody saw who (5b0d8a438).

Learning (9), isolated (after7-losses -> after-all-first): villager plants known per person at day 60: 34.90/31.25/30.90 -> 34.85/30.85/32.65. At the end: 43.93/44.77/39.96 -> 46.06/44.18/39.35.

Outcomes (won/lost of 16), before -> final:
- capable 1/11 -> 0/11
- playloop 6/4 -> 4/8
- reference 12/0 -> 11/1

Playloop villager monster deaths went 159 -> 232. Per seed they range from 1 to 34, and reference went the other way (103 -> 86). The gift-materials check rules materials out. goals-eval screen 16 / confirm 64 is the judge (see the report).

## Proof

- Tests (quick):
  - godpath/test-food-sickness-causes.js
  - godpath/test-survival-gift-causes.js
  - godpath/test-villager-loss-causes.js
  - godpath/test-plant-learning-causes.js
- Every new check runs with Math.random pinned to 0 and to 0.999999.
- Mutants (all killed):
  - sickness-tick-load-clears
  - gift-trip-ignores-trust, gift-trip-armful-fixed, gift-care-package-rolls, gift-dead-drop-blind, gift-persona-repeats, gift-alien-loot-rolls, gift-aid-offer-first-hard-day
  - loss-cache-motive-ignored, loss-cache-low-motive, loss-cache-unguarded, loss-cache-witness-rolls, loss-loot-taker-rolls, loss-loot-taker-farthest, loss-psycho-theft-rolls, loss-psycho-witness-rolls, loss-psycho-victim-any, loss-psycho-line-claims-seen
  - learn-word-of-mouth-rolls, learn-mentor-random-plant, learn-fire-gate-rolls, learn-listen-one-lesson, learn-witness-anyone, learn-lesson-rolls

## Checks on the merged tree (7e04a0010)

- `node scripts/check.js --quick --jobs 3`: 484 passed, 4 failed. Three of the failures are the stale proofs: measurement-proof-update, measurement-workflow and phone-frame-proof. The fourth, living-garden-deed-attainment, hit the 120s timeout while goals-eval was running beside it; run alone it passes 8/8 in about 115s.
- `node scripts/goals-eval.js --par 3` (screen 16, confirm 64): no confirmed slip, 4527s.
  - On the screen, abilities-make-or-break (capable) missed. On the 64 confirmation seeds it was met (lostMore 4, met in 61.5% of resamples), so it is not confirmed. The previous round reported the same screen slip on its own tree.
  - Unchanged misses: abilities-used, villagers-own-paths (playloop), selfishness-by-personality (capable).
