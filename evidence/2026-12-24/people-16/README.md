# People who come for you: how often real runs meet it (16 pairs)

## Terms, fixed before any run (2026-12-24)

- Question (the lead's): the prepared fights show what a fight with four of your
  own costs. How often does a real run meet one? This is a count, not a verdict:
  nothing merges on it, and Steve decides.
- Before: the "after" arm of the loop 64 (one fight loop, wounds and faltering,
  the careful bots). After: that plus the whole people set, and nothing else:
  attackers walk round each other, each gives up alone, they go for whoever they
  saw hurt them most, a beaten person runs, and the bot that lets a runner go.
- `capable` and `playloop`, seeds 86401-86416, 120 days, varied landing, 64 runs.
- Counted in each arm: fights where two or more people or strangers come for you,
  in how many runs, how many of them were armed, whether friends were there, how
  each ended, and bearers down in one per 1,000 days played.
- Beside it: resident-days over the shared window, and lost Havens, as mean paired
  difference a run with a 95% interval. Sixteen pairs can only show a large harm.
- Nothing is tuned on these seeds.
- Added before the first run: both arms also have the shared driver fix c31ea77299,
  as the 64 does. Hashes: before a6f57ebe5df7e2d88d535eab191720af2a8e542c (the 64's after arm),
  after 19b60931cfd85135f1791eca4bd6514c3f2196f6.
- If the 64 rejects the loop branch, this stops too: the people set sits on it.

## Read once, 2026-12-26

All 64 runs finished with no failure. `read.js` in this folder is the reader.

**A real run never met it.** No fight in 64 runs (7,288 days played) had two or more people or strangers
against the bearer, in either arm. So the count is 0, with nothing to say about arms, friends, how
such fights end, or bearers down in one.

| | capable, before / after | playloop, before / after |
|---|---|---|
| fights with one person or stranger | 5 / 5, in 5 runs | 38 / 38, in 15 runs |
| of those, won | 5 / 5 | 33 / 33 |
| fights with two or more | 0 / 0 | 0 / 0 |
| resident-days, paired | the same in every pair | -0.19 [-0.59, 0.21] |
| lost Havens | 4 / 4 | 2 / 2 |
| Table wins | 3 / 3 | 14 / 14 |

What the people set changed in these runs is one fight: a betrayer who gave up before now runs. That
is a count, not a verdict. The bots may avoid what brings two people against you, so a player could
still meet it; the prepared fights are the only evidence of what it costs.

**The merge is the lead's decision (2026-12-26), not Steve's**, on the evidence of the prepared fights. This
16 says nothing about harm either way: no run met such a fight.
