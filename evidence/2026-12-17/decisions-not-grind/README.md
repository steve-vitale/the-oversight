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
- **C, done: Haven's hands work the counter** (lead: "Proposal C: go"). Commits `7786d2852`, `bde00f46c`, `2b743aef2` and the fix `5e7e4154a`.
  - **The turn.** `counterHandsTurn` in `src/js/journeys.js` runs once at each part's turn, from `resolveAssignments`.
  - **Who counts as free.** A resident at Haven who:
    - is well and not sheltering;
    - has no order, lead or garden day, and is not out;
    - is not in a conversation, and has an idle or finished objective.
  - **What they do.** They clean carcasses (butcher skill) and cook or smoke meat and plants that need the fire (cook or preserver skill). They shell nuts and shelve finished food where the pantry has room.
  - **At their own skill.** The work uses `askSpecialist`'s and `shellNuts`' own transforms, through a new `opts.hands`. It takes none of the bearer's time and teaches nothing by watching. The hand practises.
  - **A real part, for knife and fire work.** That work holds the hand for their next part: a `HAVEN_CHORE` cook objective plus `homeCookDay`, agreed with w9 so their rack cooks count the hand once. Shelling and shelving are done in passing.
  - **What the bearer keeps.**
    - One standing choice on the counter: by the season, cook it, smoke it, or leave the counter to me.
    - Every decision about food nobody knows: lumps, unknown flesh, eating raw, the road, materials, bonded items, keepsakes.
    - Nothing happens while the bearer is away from Haven. With nobody free, or nobody skilled, the item stays on the card.
  - **On the card.** The hands' items are left off, and the card names who will see to them.
  - **Test:** `scripts/godpath/test-counter-hands.js` (25 checks). Mutants `food-counter-hands-skill`, `food-counter-hands-free-time` and `food-ask-specialist-own-say`: killed.
  - **A bug I shipped and fixed (`5e7e4154a`).** In `7786d2852` the bearer's own specialist ask said its line through a `say` that called itself, so every player ask overflowed the stack after the item was transformed. Quick caught it (hide-discovery, unrevealed-meat-yield, buildseek). The chores2 and chores3 panels and the first goals-eval ran on the broken ask; they are superseded by chores4 and the goals-eval below. The test now asks a specialist as the bearer, and the mutant restores the bug.
  - **Two older tests changed on purpose.** `test-counter-pantry-room` and `test-counter-garden` press the bearer's own Into the pantry and clean. They now choose "leave the counter to me" first, and each says why.
  - **Browser:** `phone/hands-proof.js`, by trusted touch at 390x736 and 390x844, with a prepared counter (labelled). It also covers fix A's full-pantry line. Both pass (18 and 17 taps, no page errors), last run on `5321fdd38` (the fix, merged with garden-revamp-goals `390eaa055`, which brings w7's fights and monsters round). The run found the card scrolling the page 44 px at 390x736 with its list open; the hands and full-pantry lines now show only while the list is shut.
  - **After** (`D:/owtmp/w13/chores4`, tree `5e7e4154a`, the same 24 runs as before; chores2 and chores3 were on the broken ask):

    | Counter presses, playloop, whole panel | Value |
    |---|---|
    | Before C (chores1) | 1,197 |
    | After C (chores4) | 571 |

    | Counter verb | Before | After |
    |---|---|---|
    | shell | 344 | 71 |
    | cook | 298 | 175 |
    | Into the pantry | 174 | 71 |
    | clean | 95 | 62 |
    | Ask to clean | 68 | 8 |
    | smoke | 33 | 11 |
    | test (unknown food) | 146 | 136 |

    - Unknown-food presses barely moved (test 146 to 136), as intended: those decisions stay the bearer's.
    - The playloop day budget is flat (30.38 to 30.81 presses a day; chores 12.07 to 11.66, decisions 18.31 to 19.15): other presses replaced the counter's in runs that went differently.
  - **What it costs residents.** A one-seed census (`scratch/hands1.js`, seed 33005, 60 days): the hands held 2 resident parts for playloop, 1 for naive and 0 for capable. Capable barely uses the counter (2 shells, 5 shelvings).
  - **Why outcomes moved.** They moved in every policy, capable included (Havens kept 2/8 before, 0/8 after; median days 100 to 93), though the hands barely touched capable's runs (capable is the same in chores3 and chores4: it never uses the bearer's ask). That is the run diverging, not the hands' work; on 8 seeds it cannot be read as an effect either way. playloop: wins 4 before, 2 after (4, 2, 3 and 2 across the four panels), Havens kept 75% to 50%, median days 137.5 to 106.5. The same-tree A/B and goals-eval (screen 16 / confirm 64), below, are the readings that count.
  - **Hands on or off, one tree** (the clean comparison). The panels above compare trees, so they mix C with chaos. This one runs the same tree, `a29746dd4`, twice on 16 fresh non-goal seeds (34001-34016, playloop and capable, fixed landing, 150 days). The off arm's only change is the default mode, "leave the counter to me" (a scratch patch, uncommitted). Summary: `ab-hands-34001-34016.json.gz`; raw output in `D:/owtmp/w13/ab-on` and `ab-off`.

    | 16 seeds | Hands off | Hands on |
    |---|---|---|
    | playloop wins | 4 | 5 |
    | playloop Havens kept | 56% | 63% |
    | playloop median days | 120 | 125 |
    | playloop counter presses (whole panel) | 2,667 | 1,412 |
    | of which unknown-food tests | 398 | 426 |
    | playloop presses a day (chores / decisions) | 31.2 (12.7 / 18.5) | 31.27 (12.35 / 18.93) |
    | capable wins | 1 | 4 |
    | capable Havens kept | 44% | 44% |
    | capable median days | 106.5 | 109.5 |
    | capable chores a day | 32.52 | 25.42 |

    - The hands take about half the counter's presses and none of the unknown-food decisions. Nothing got worse; every outcome line held or rose.
    - Many of playloop's other presses replace the counter's (the day budget is flat). The bot fills the time it got back. A person decides what to do with it, and that is the point.
    - The earlier panels' swings (8 seeds, across trees) were divergence: the falls there do not appear here.
  - **goals-eval** (`node scripts/goals-eval.js --par 3`, tree `a29746dd4` = C with the fixed ask, merged with garden-revamp-goals `2011d8765`; output `D:/owtmp/w13/goals-d`, 8355 s): **no confirmed slip.**
    - The screen (16 seeds) missed four goals the baseline met. None is confirmed on the 64 confirmation seeds:

      | Goal (policy) | Confirmation seeds | Verdict |
      |---|---|---|
      | food-limits (capable) | met, 97.4% of resamples | not confirmed |
      | food-solution-power (playloop) | met, 77.6% (the confirmation baseline missed it) | not confirmed |
      | skills-make-or-break (playloop) | missed, but met in 36.1% of resamples | not confirmed (interval reaches the threshold) |
      | abilities-make-or-break (playloop) | met, 85.7% (the confirmation baseline missed it) | not confirmed |

    - skills-make-or-break (playloop) is the one to watch: it missed on both seed sets (lostMore 0 of 64 against a baseline that met). The same goal swings on goal seeds in other trees (physical-heir, staff-ask), and the hands do not touch skills, so it is not read as C's effect. It is reported, not explained.
    - Also missed, and missed in the baseline too (so not slips): abilities-used, villagers-own-paths (playloop) and selfishness-by-personality (capable and playloop; the dice-conversions round on the base reported only capable).
    - The first goals-eval (on `2b743aef2`, with the broken ask) was stopped at 100/320 confirmation runs and is void.
  - **Which tree the numbers are from.** The panels, the A/B and goals-eval ran on `a29746dd4`. garden-revamp-goals then moved to `390eaa055` (w7's round, which also changes the playloop policy) and was merged in as `5321fdd38`. On that tip quick passes apart from the three stale proofs (496 passed), the four counter mutants are killed and the browser proof passes; the sims were not rerun.
  - **Not cut by C.** Most clean and cook presses remain because the bot works the counter as soon as it is home, before the part turns. It only finds the work gone when a skilled hand is free at that moment.
- **D-G:** routed to their owners as listed in the table.

## Limits

- Bots are not players. A press count measures what the policy pressed, and a policy can press a dead button that a person would stop pressing (row 1).
- The day budget's "obvious" test reads the bot's own pick rate.
- Talk and the Table are open events: their presses count as decisions, though some (closing a talk) are navigation.
