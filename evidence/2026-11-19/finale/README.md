# The Finale is sized to the world (2026-11-19)

Steve, on the three proposed Finale changes: "Yes do 1, 2, and 3."

## What changed

1. **The army a titan needs is sized to the region** (`roads.js` `titanNeed`; roads.json `titanMuster`).
   - The need is Haven's own cap plus 60% of the neighbours' fighters. A neighbour's fighters are its population x 0.7.
   - At least one ally is always required: a titan is never Haven alone with extra steps.
   - The need never exceeds the titan's own number (Herald 10, Nielsen 12, Finale 20).
   - The Network (the key titan) keeps its flat 20.
   - The march's floors follow the army it started with (`finaleFloors`). The heart wants half (at most 10); a node re-face wants a quarter (at most 5, at least 2).
   - The placement line now says both numbers.
2. **Each road raises its army its own way.**
   - Yoke levies and the realm's x2 quota already existed.
   - Chaos bait now reaches the Finale: `titanPiece` finds the march node standing now, bait wounds it, and the wound carries into that fight (`tbWorldHpFor`).
3. **Haven sends more of its own as it grows** (`titanHavenCap`; roads.json `havenBlades`).
   - 3, plus 1 per 4 villagers past 12, at most 8.
   - Replaces the literal 3 in `titans.js`: readiness, commit, the self-bar action and its hint.

**Tests:** `scripts/godpath/test-roads.js` has 61 passing, with failing controls. `scripts/test-blitz-titan.js` has 57 passing; its fixture is now a full region, a design change on purpose, noted in the file.

## Measurement (64 matched seeds 190423-190486, 150 days, varied landing, same observer)

Step 1, game change only (bots unchanged): `scorecard-base-64` (HEAD 61c31f3a0) vs `scorecard-cand-64`.

| bot | wins | titans slain | villages reaching end |
|---|---|---|---|
| reference | 29 → 30 | 10 → 26 | 86% → 94% |
| reference-chaos | 34 → 34 | 19 → 39 | 91% → 92% |
| reference-dark | 24 → 28 | 7 → 31 | 89% → 95% |

- Every extra kill was a Herald.
- Doors at 5% or more of wins moved: reference 5 → 4 (relay 3 → 0), chaos 3 → 2. These are small counts on 64 seeds; I read this as noise, not a verdict.

Step 2, bot fix only (same game): `scorecard-cand-64` vs `scorecard-bot-64`.
- **The fix:** `reference.js` R62 hunted a titan by `def.monster`. For the Finale that is the heart (`finale`), which is not on the map while the crew stands. The bot now marches on `titanPiece`.
- **Wins:** reference 30 → 33, chaos 34 → 38, dark 28 → 28.
- **Doors:**
  - reference: back to 5 doors at 5% or more of wins;
  - dark: 6 doors, including a first `defiant` win;
  - Nielsen: slain 3 times by the dark bot.
- **The Finale: still 0 kills.**

## Why the Finale still never falls

The diagnostic is `finale-diag.js`; its end-of-run titan state for the reference bot is in `finale-diag-reference-bot.jsonl`.
- **Short wins end the run first.** Many runs win at the Table around day 62-72, before the Finale is located (days 49-101).
- **Long runs muster Haven's own 7-8 but zero allies.** In every Finale muster, no linked village answered the second call; the need was 9-14. The coalition is spent after the Herald. This is the next blocker. It is not part of this change and is a question for Steve.
- **The chaos bot baited the Finale 100 times.** Its marches mostly ended as "unreached-node": the walk to the titan's map tile does not arrive. That is a bot travel limit, not yet investigated.
