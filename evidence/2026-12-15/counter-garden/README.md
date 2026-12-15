# Counter, garden and the System's lines in the play loop (ledger C14, C2)

Steve 2026-12-15: "We can't get away from having actual items that add weight
and go in an inventory, to be processed back at home." / "Where are you at on
the system/contests? We had so many good system lines that were very funny."

## What changed

- **Counter (C14).** `journeys.js counterOptions/counterDo` offer every verb the
  classic Haven stores offers, each with its blocked reason. The card shows one
  or two choices up front; the rest sit behind "More at the counter".
- **Garden (C14).** `game.js gardenChoices/gardenDo` gained the way back into the
  hall, a caretaker chosen from who is at Haven, and seeds ordered quickest
  first. The evening card shows the beds and the choices.
- **The System's lines (C2).** `src/js/systemFeed.js` notes every 📺 line at
  `emit` until a play-loop surface shows it, then accounts for the rest. The
  night shows the day's best two lines, first light the best overnight line,
  and a contest card its last two commentary lines. The rest wait one tap away.
- **The bot (`scripts/policies/playloop.js`)** uses the garden, asks a caretaker,
  reads the night and dawn feeds, and never presses a blocked choice.

## Bugs the bot found

1. It pressed a blocked "clean" and the carcass spoiled (survival 5/8 → 2/8).
   The policy now ignores blocked choices; a test fails if it presses one.
2. The garden took the bearer outside the hall and left no way back to the
   stores (1/8). "Back into the hall" now appears outside.
3. A caretaker could only be named from inside the garden gate.
4. Browser: the evening root class `card` picked up the classic `.card` margin
   and pushed the screen 20px past 844. Renamed `has-card`.

## Sweeps (playloop policy, 60 days)

`driver.js`; env `SEEDS`, `POLICIES`, `OUT`, `PL_NOGARDEN`, `PL_NOKEEPER`.

| arm (8 seeds unless noted) | survived |
|---|---|
| before C14 (C1 baseline) | 5/8 |
| blocked-press bug | 2/8 |
| stranded outside | 1/8 |
| garden, no reclaim, 16 seeds | 5/16 |
| **garden with reclaim, 16 seeds** (`sweep-60d-playloop*.json`) | **6/16** |
| **no garden, 16 seeds** (`sweep-60d-playloop-nogarden*.json`) | **7/16** |

Garden vs no garden, matched: discordant 5 vs 6 (noise). Means at the end:
pantry 2384 vs 561 kcal, roster 6.4 vs 5.4, bearers 3.7 vs 4.1. Capable
stayed 7/8 across the engine changes. Older runs are in `superseded/`.

## Finding: no bed ripens, because the neighbours trample it

Across 16 seeds × 60 days the bot sowed ~11 beds a run and harvested none.
An instrumented run (seeds 7, 42, 99, 1234; probe kept outside the repo)
counted 70 commons raids, 46 beds trampled, and 0 beds lost to weeds. The
raids are the existing commons system working as designed. The bot forages
about 75 times a run, much of it on neighbours' ground, so tension climbs and
with no deal they raid every 3–4 days. Crops need 30–180 days.

The answer the game already has is talking about the shared ground at their
fire. That conversation is classic-only, so it belongs to C7 (other havens).
Until then the garden is a cost in the play loop. I did not change raid or
crop numbers.

Caretakers are often unavailable: villagers are away from Haven by day and at
dusk, so the keeper choice is often refused with its reason.

## The System's lines (C2)

`scripts/test-system-feed.js` runs with narration on (sims mute it by default,
so the sweeps' `plCastTop` reads 0). Seed 7, 20 days: 173 lines. Shown: fight
72, dawn 13, night 6, and about one each at a place, Haven and the arena.
Listed: 72, mostly at dawn. Filtered as decoration: 7. Unaccounted: 0.

Seeds 42 and 99 list 45–52 lines at dawn. Those are overnight contest and
show narration; the arena and show phases still play on classic screens.

## Not done here

- Food does not yet visibly become power in the play loop: abilities are
  used only in classic fights (C11, blocked on Steve's ONE-GAME calls), and
  growth is C13.
- The garden cannot pay off until the commons deal reaches the play loop (C7).
