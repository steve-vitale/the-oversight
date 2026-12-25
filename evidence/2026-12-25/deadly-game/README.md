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
