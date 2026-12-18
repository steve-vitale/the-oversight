# Decisions, not grind: the audit of the player's day (2026-12-17)

Steve, 2026-12-17: "Address all gaps. We want the player making decisions, not just grinding out resources constantly." Canon (DIRECTIVES): "Decisions, not chores."

This is phase 1, the audit. It counts every press a bot player makes in a day, by screen and verb, and splits them into decisions and chores. A **decision** is a fresh menu of two or more options whose pick is not near-certain (under 90% of the times it was offered), or an open event: a fight turn, a talk, the Table. A **chore** is anything else: a plain action, a one-option menu, a menu already answered, or the obvious pick. Bands and readings are proposed, not Steve's.

## How it was measured

- **Instrument.** The fun-laws probe now keeps a press ledger (`scripts/fun-probe.js`): where the press happened (Haven, away, a fight), the function, its verb, and its class. `dayBudget` in `scripts/lib/fun-laws.js` turns it into presses per game day. Both are tested in `scripts/test-fun-laws.js`; their mutants are killed.
- **Panel (before).** Seeds 33001-33008 (non-goal), fixed landing, 150 game days. Policies: playloop (plays the play-loop screen), capable (plays the classic view) and naive (a first-run player). Tree `809d40ccd`: base `2d83aa69b` plus the ledger.
- **Rerun.** `SEEDS=33001-33008 POLICIES=playloop,capable,naive LANDINGS=fixed OUT=<dir> node scripts/fun-eval.js --arms panel`, then `--analyze <dir>`.
- **Food-loop arm.** `NO_FOOD_DAYS=1` takes forage and hunt days off the dawn menu, on the same seeds, for playloop.

## The day, before

| Policy | Presses a day | Decisions | Chores | Food work, share of chores | At Haven | Away | In fights |
|---|---|---|---|---|---|---|---|
| playloop | 40.1 | 22.7 | 17.4 (43%) | 53% | 31.5 (19.2 decisions) | 6.5 (1.3) | 2.2 |
| capable | 43.0 | 17.6 | 25.3 (59%) | 58% | 26.4 (12.8) | 14.8 (3.4) | 1.8 |
| naive | 18.2 | 11.3 | 6.9 (38%) | 37% | 7.7 (3.1) | 6.1 (3.8) | 4.4 |

The fun-laws readings on the same panel:
- **Chores law:** capable 59%, playloop 34%, naive 32%.
- **Dead days:** naive 32%, capable 3%, playloop 0%.

The chores law counts every multi-option menu press as a decision. The day budget above is stricter: an obvious pick counts as a chore.

## Where the play-loop day's chores come from

Presses per game day, summed over 8 playloop runs (732 game days).

| # | Screen and press | Per day | Why it is a chore | Owner of the fix |
|---|---|---|---|---|
| 1 | Evening counter, **Into the pantry** | 9.97 | 86% of all counter presses (7,162 of 8,322) changed nothing. The pantry sat at its cap of 150,000 kcal and the button stayed. The bot presses it up to 16 times an evening. | **w13: fixed** (below). The bot's loop on a press that changes nothing: w6 |
| 2 | Haven's people, **Ask for help** (fish, deadfalls, water, cook, forage) | 2.10 | An assignment lasts one day-part ("one part per assignment, reassign to continue", `resolveAssignments`). On seed 33002, 100 of 169 asks re-asked the same person for the same duty within 2 days; there were only 27 person-duty pairs in 72 days. | w12 (the ask card), with game.js's assignment life (shared with w9's roles) |
| 3 | Evening counter, work with one sensible answer: shell, clean, cook (smoke is the alternative only before winter), test | 1.21 | Each haul is pressed through item by item. | w13 proposal C, coordinated with w9 (villager time) |
| 4 | Body upkeep at Haven: drink from bottles, eat | 1.73 | At Haven, the bearer drinks from their own bottles; Haven's water is not drunk at the hall meal. | w11 (water) |
| 5 | Garden card: **Harvest** (obvious), **Tend** | 0.82 | The card comes up whenever a bed is ripe or untended, even with a keeper. The keeper's harvest delivers 0.8 of the crop and the player's own 1.0, so harvesting yourself pays. | w12 (garden card, gardenCultivation) |
| 6 | Away: the same forage patch pressed until empty; own trade skills pressed at every place (read sign, clean shot, track) | 1.79 | A repeat with an obvious answer. | Forage patch: fieldChoices (w10 has the hunting repeats, S14). Skills: proposal |
| 7 | A one-option Haven ask every evening, **Build shelter (+2, 10 wood)** | 0.38 | A nag with a single answer. | w12 |
| - | Navigation: walk a leg (3.4), end a conversation (1.5), the fire (0.67) | 5.6 | The form's own flow (Steve's journeys). Not counted as grind here, and nothing proposed. | - |

**The classic view (capable).** Its chores are body upkeep: taking from the pantry (3.9), eating (3.6), drinking, boiling and filling water (3.0), walking cells (4.5), the forage action (2.0) and assigning tasks (2.1). The play loop already carries most of that through the hall meal and journeys.

**The first-run player (naive).** Walking legs (2.6), drinking (0.82), the fire (0.81), garden tending (0.59, always the pick when offered) and eating (0.58).

## The food loop

Does the player have to forage every day to keep Haven fed? On this base, no.

Arm: playloop on seeds 33001-33008, the dawn never offering a forage or hunt day.

| | Havens kept | Won | Hunger nights seen (trace rows) | Run length (days) |
|---|---|---|---|---|
| The player takes food days | 6/8 | 4 | 15 | 72-125 |
| No food days at all | 6/8 | 3 | 40 | 73-126 |

- Haven's people feed Haven. The player's food days add margin, about three times fewer hunger nights, but are not a daily requirement.
- The pressure shows as hunger, which is where the decisions Steve named belong: whom to send, whether to ration, a hunt's risk, trade, moving, what to put by.
- **Caveat.** This base still has the old villager food rates. w9's branch cuts a forage part from 5,000 to 1,300 kcal. Re-read this arm once w9 merges, before any claim about the food loop's pressure.

## Phase 2 (fixes without changing the form)

- **A, done: Into the pantry only when there is room** (`src/js/journeys.js` `counterOptions`, `src/js/playloop.js` counter card; commit `cebb3cc8a`).
  - With no room for any finished batch, the counter says the pantry is full instead of showing a button that does nothing. The batch keeps its real choices (pack it for the road).
  - Test: `scripts/godpath/test-counter-pantry-room.js`. Mutant: `food-counter-putaway-room`, killed.
  - For a real player this only removes a dead button. For the bot it removes the loop once w6's bot stops on a counter with no pick.
  - **After** (`D:/owtmp/w13/chores1`, the same 24 runs as before: seeds 33001-33008, fixed landing, 150 days, tree `cebb3cc8a`). Every outcome line in the report is unchanged: deaths, Havens lost, waves, content, warnings. The presses that went were ones that moved nothing.

    | playloop, per game day | Before | After |
    |---|---|---|
    | Presses | 40.12 | 30.38 |
    | Chores (day budget) | 17.41 | 12.07 |
    | Decisions (day budget) | 22.70 | 18.31 |
    | Counter presses at home (whole panel) | 9,115 | 1,990 |

  - The "decisions" fall too, because the day budget's rule called Into the pantry a decision on the runs where the bot's pick of it varied. A button that moves nothing is not a decision, so the measure over-counted before.
  - The chores law (menus only) moves the wrong way, 61% to 72%, for the same reason: the dead presses had been scored as menu decisions. The press counts above are the honest reading.
  - naive and capable: unchanged (naive 18.2 to 18.19 presses a day; capable does not use the counter card).
- **B, proposed: standing asks.** An ask stands until the player changes it, the person refuses, or they cannot do it (hurt, away, sheltering, dead). The decision (who does what) stays; the daily re-ask goes. Files: havenLife's ask (w12) and `resolveAssignments` (shared).
- **C, proposed: Haven's hands take the counter's obvious work.** Residents at Haven shell, clean and shelve, and cook or smoke by one standing choice ("cook it for now" / "put it by"). It is real work that takes their evening, at their own skill's yield; if nobody is free it waits for the player. The player keeps every decision about unknown food (sort, test, nibble, watch, ask), monster meat, eating raw, packing for the road, and the standing choice. Files: journeys.js and food.js (mine), coordinated with w9's villager time.
- **D-G:** routed to their owners as listed in the table.

## Limits

- Bots are not players. A press count measures what the policy pressed, and a policy can press a dead button that a person would stop pressing (row 1).
- The day budget's "obvious" test reads the bot's own pick rate.
- Talk and the Table are open events: their presses count as decisions, though some (closing a talk) are navigation.
