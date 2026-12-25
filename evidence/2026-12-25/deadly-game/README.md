# Lions, tigers and buffalo brought home with empty hands

On a hunt a villager chose, anybody could take an animal marked `deadly` (the lion, the
Amur tiger and the African buffalo), bare-handed and unhurt, while a wolf needed an armed
hunter by trade. `foodStore.js takeGameNear` knew the words `hard` and `medium` and let
anything else through. Fixed on agent/w15-deadly, 9597691eca, from 73d77a9159. 1a83c54f23
(the ship set) has the fault too: the same rule and the same three animals.

## Terms, written before the runs

- Seeds 87301-87316, `capable` and `playloop`, 120 days, varied landing, 64 runs.
- Both arms play the same files. The old one is `hook.js` with OLD=1, which reads the
  danger word raw, exactly as the old code did in both places the fix changes play.
- It fails if, in either bot, the 95% interval of the paired difference (goals-eval's own
  window) is wholly below zero for resident-days or wholly above it for lost Havens.
- Sixteen pairs see only a large harm. A pass means no large harm was seen.
- Beside it, not deciding: what each kind of village hunt brought in, by animal.
- Read once, when all 64 are done.

## Result: passes its terms, with a warning about food

Read once with `read.js`, all 64 done, none failed. After minus before, a run.

| | capable | playloop |
|---|---|---|
| resident-days, shared window | +48.5 [-5.6, 110.5] | +17.9 [-72.9, 95.3] |
| lost Havens | 4 to 4, 0.00 [0.00, 0.00] | 0 to 2, +0.13 [0.00, 0.31] |
| Table wins | 2 to 3 | 14 to 12 |
| people dead | 23 to 19 | 57 to 61 |
| deadly animals brought in on villagers' own hunts | 93 to 27 | 197 to 48 |
| food from all villagers' own hunts, kcal | 6.46M to 4.26M (-34%) | 13.24M to 5.83M (-56%) |

- The deadly kinds left are taken under the rule a wolf already had: an armed hunter by trade.
- Only 6 of 16 runs in each bot had a deadly kill in the old arm. The other 10 pairs
  play out the same in both, so this rests on 12 pairs, not 32.
- The two Havens lost (playloop 87304 and 87316) both scattered with nothing in the pantry.
  With the old rule the same two runs won at the Table with 119,000 and 258,000 kcal put by.
  One tiger was worth 48,000 kcal, about three weeks of food for one person. These Havens
  had been living on 35 and 34 such animals nobody was fit to kill. Two runs can't show
  that the fix loses Havens. They do show how it could.
- Sixteen pairs see only a large harm. The interval for playloop's lost Havens touches zero.
