# Play-loop bot: rest at dawn when hurt (2026-12-17)

w6 found that the play-loop bot's `dayOut` read no health; only the dusk
outing did. On a test seed a guide caught twice was walked out at 20 HP on
day 7 and died. A player would rest.

**Change** (`scripts/policies/playloop.js`, `restAtDawn`): at dawn, through
what the dawn screen shows (`status().health` of 100 and `pantryDays`), the
bearer stays at Haven when Health is under `REST_HP`, unless the pantry holds
under a day of food (then someone has to go out). `PL_REST_HP` overrides the
threshold for sims; 0 never rests.

**Threshold: 40**, set by sim on non-goal seeds. Tree: agent/w10 at c8c6d84b3
(the base a4ec9d864 merged) plus this read. Raw per-seed output stays on
D:\owtmp\w10 (ge-rest*, ge64-rest*); `summary.json.gz` holds the per-seed rows.

## Screen: 16 seeds (9101-9116), 90 days, both arms

| PL_REST_HP | full arm villages lost | full resident days | abilities arm lost | make-or-break | own-paths grew share |
|---|---|---|---|---|---|
| 0 (never) | 6/16 | 837 | 13/16 | met (0.176, lostMore 7) | 0.846 |
| 30 | 6/16 | 843 | 13/16 | met (0.179, 7) | 0.847 |
| 40 | 4/16 | 863 | 13/16 | met (0.203, 9) | 0.848 |
| 50 | 7/16 | 827 | 16/16 | met (0.239, 9) | 0.843 |
| 70 | 4/16 | 829 | 12/16 | met (0.196, 8) | 0.899 |

abilities-used is not met at any threshold (it was not met before this change
either). On 16 seeds the per-seed outcomes swing both ways at every threshold
(a rest day changes the run's whole draw), so the screen cannot rank them.

## Confirm: 64 holdouts (29101-29164), 90 days, full arm

| PL_REST_HP | villages lost | resident days | deaths/run | own-paths grew share |
|---|---|---|---|---|
| 0 | 24/64 | 793.6 | 7.08 | 0.863 (688 villagers) |
| 40 | 25/64 | 800.7 | 7.22 | 0.876 (695) |
| 70 | 33/64 | 754.9 | 7.23 | 0.854 (669) |

Matched against never resting:
- 40: identical on 33/64 seeds; resident days +7.1 per run (95% CI -20.8 to
  +34.9); villages saved 4, lost 5. Neutral for the village.
- 70: resident days -38.7 (CI -84.2 to +6.9); villages saved 6, lost 15.
  Resting that often leaves the pantry short.

How often it rests (a 90-day probe, seeds 9101/9104/9113/9116): at 40, one to
three dawns per run; at 70, four to sixteen (seed 9116 rested 16 times and
its village was lost).

## Decision (w10)

40. It catches the case w6 found (20 HP) and costs the village nothing
measurable; 70 rests too often. The rest read is a player's judgment, not a
balance lever: it is judged by "does not cost the village", not by a gain.

## Proof

- `scripts/test-playloop-policy.js`: three new checks (hurt with food at home
  rests; hurt with an empty pantry still goes out; whole goes out). 20/0.
- Mutants `playloop-bot-walks-out-hurt` and `playloop-rest-ignores-empty-pantry`
  (area instruments) are both killed.
