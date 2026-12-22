# Decisions, not grind, round 2 (w13, 2026-12-18)

Steve, 2026-12-17: "We want the player making decisions, not just grinding out resources constantly." Canon (DIRECTIVES): "Decisions, not chores."

Round 1 (`evidence/2026-12-17/decisions-not-grind/`) audited the player's day and landed fixes A and C: no Into the pantry press that changes nothing, and Haven's hands at the counter. This round:

1. reruns the hands A/B, the chores panel and the food-loop arm on the merged tip;
2. makes Haven's asks standing (B);
3. gives the quiet woods event a button;
4. makes the river trader ask once;
5. adds a 64-seed holdout of the hands for the play loop.

The garden card waits for w9's next round and the shelter row waits for w12, as the lead asked. All bands and readings here are proposed. Nothing here is Steve's call.

Sims ran on non-goal seeds only: 33001-33008, 34001-34016, 35001-35032 and 36001-36064. Settings: fixed landing, 150 days, `node scripts/fun-eval.js --arms panel`. Raw per-run output stays outside the repo (D:/owtmp/w13). This folder holds this README and the gz summaries.

## Commits (agent/w13-r2, from 8ce002014)

| Commit | What |
|---|---|
| 515ce4ee7 | The quiet woods asks with a button in the play loop: investigate (a day-part) or bar the door |
| 0aa27e10a | Standing asks: an ask is the person's work each day until you change it, they refuse, or they can't |
| 7fefd57a5 | The river trader asks once; browser proof of a standing ask on Haven's people card |
| b01b8d844 | Conversion census refreshed |
| 90565b0bc | Merge garden-revamp-goals af03fa5a9 |
| 31dc9a301 | Standing water ask: a carry a part (superseded by the next two) |
| 2d5dc8b50 | Standing asks worked each part; hunt, cook and garden once a day |
| c81a7843d | Parts out on the person's own run are that run; the parts at home are the ask |
| 576ee8514 | Conversion census refreshed |
| f3fe3405d | This evidence |
| 1951538f7 | Merge garden-revamp-goals 84d44d14d |

## 1. Hands at the counter and the chores panel, rerun on 8ce002014

Round 1's caveat was that w7's policy changes came in after its panels. Rerun on the merged tip: hands on is the default ('season'). Hands off patches `handsMode()`'s default to 'off', a local patch that was not committed.

**Hands A/B** on 34001-34016, paired, hands off against hands on:
- Counter presses fall 38%, from 2,645 to 1,640: shell 799 to 257, putaway 436 to 215, cook 346 to 170.
- Playloop:
  - days +21.6 [90% 11.2, 31.9];
  - Havens kept 10 to 8 (better on 2 seeds, worse on 4);
  - wins 4 to 3.
- Capable:
  - days +0.6;
  - Havens kept 5 to 6;
  - bearer deaths per run -0.56 [90% -1.04, -0.09].

**Chores panel** on 33001-33008, hands off against hands on:
- Playloop: Havens kept 6 to 4, wins 1 to 0, days -3.1 [90% -29, 23].
- Capable: Havens kept 2 to 3, days -19.8 [90% -48, 9].

Across the 24 seeds, playloop with hands on was ahead on 3 seeds and behind on 7. That leans negative, so the lead asked for the 64-seed holdout in section 5.

**Food-loop arm** on 33001-33008 (8ce002014): Havens kept 4 to 7 and wins 0 to 3 without food days. The 32-seed confirmation is section 6.

## 2. B: standing asks

**Before.** An assignment lasted one day-part ("one part per assignment, reassign to continue"). In round 1's audit, 100 of 169 asks on seed 33002 re-asked the same person for the same duty within 2 days.

**Now.**
- `assignTask` keeps the ask (`standing:true`).
- Asking again for the same work says "already on it", with no second obedience check.
- "You should rest." ends it.
- A garden ask makes the person the keeper (`v.gardenKeeper`, w9's), not a second garden order.
- The people card shows the ask ("Each day: fetch water").

The ask ends by cause, never by a roll:
- trust falls under the task's gate (food work 10, the rest 20);
- the person is gone;
- the person is under 40 HP on outdoor work.

Sheltered, the ask holds.

**How it is worked (final form, c81a7843d).** The brain binds the person to a standing ask all day (`villager-brain` assignFeedCandFor, weight 99).
- It is worked each part (`standingAskDue`), at the per-part rate the asks always had.
- A part the person spends out on their own run is that run (the run brings its own haul home), not a second, abstract part.
- Hunt (the stalk accrues once a day, w9), cook (the racks) and garden are worked once a day, at the turn into night. They are skipped on a day the person did that task as their own objective (`v.workedToday`, stamped at commitment; w9's design).
- The resolver gets a copy, so a redirect (a full cistern, prodThrottle) cannot rewrite the ask.

**How it got there.** These are the paired 16-seed panels (34001-34016), each against 515ce4ee7, the commit before standing asks:

| Form | Capable bearer under 15% water | Capable bearer deaths per run | Playloop bearer under 15% water |
|---|---|---|---|
| 515ce4ee7 (per-part asks, re-asked) | 16% of days | 0.88 | 1.7% |
| 0aa27e10a (once a day, one part) | 39% | 1.38 (+0.50 [0.13, 0.87]; dehydration 2 to 6) | 7.0% |
| 31dc9a301 (once a day, 3 carries) | 34% | 2.19 | 9.2% |
| 2d5dc8b50 (each part; own run skips the day) | 21% | 1.75 | 10.2% |
| c81a7843d (each part; own run is its own parts) | 21% | 0.94 (+0.06 [-0.40, 0.52]) | 12.8% |

The causes, read from one capable run's water log (seed 34001, the read-only observer):
1. The hearth boils at 6 L per wood, and wood and deadfall asks had dropped to a third of their per-part rate. The cistern held dirty water and no clean.
2. Skipping the whole day after one own water run (one carry) still brought about 15 L a day, against about 29 L before.

**B, final form against 515ce4ee7, paired:**

| Panel | Policy | Days | Havens kept | Wins | Bearer deaths per run |
|---|---|---|---|---|---|
| 34001-34016 | playloop | +1.1 [90% -14.1, 16.4] | 6 → 11 (+7, -2) | 0 → 4 | -0.06 [-0.47, 0.35] |
| 34001-34016 | capable | -5.6 [-27, 15.7] | 6 → 6 | 1 → 1 | +0.06 [-0.40, 0.52] |
| 33001-33008 | playloop | +13.9 [-13, 40.7] | 5 → 8 (+3, -0) | 0 → 0 | +0.13 [-0.78, 1.03] |
| 33001-33008 | capable | +11.0 [-12.5, 34.5] | 3 → 3 | 1 → 2 | -1.00 [-1.70, -0.30] |

- **Ask presses** fall:
  - playloop: 2.65 a day to 0.98 on the 16 seeds, and 2.57 to 0.96 on the 8 seeds;
  - capable: 1.40 to 0.61, and 1.55 to 0.52.
- **Capable thirst** on 33001-33008: under 15% water on 22.6% of days before, 7.3% now.
- **Open, routed to w6:** the playloop bearer is under 15% water on 10-13% of days, against 2-3% before.
  - The playloop bot asks only for fish and cook (fishStaffed fell from 0.84 a day to 0.05), and it never releases an ask.
  - About 19 accepted asks a run leave most residents bound to fish or cook all day, so fewer take their own water runs.
  - For a player this is an honest consequence of what they asked, shown on the people card. The bot does not read it. (The lead already routed "bots never release standing asks" to w6.)
- **Counter presses** rise with longer runs: 708 to 1,120 on the 8 seeds, 1,462 to 1,904 on the 16.

**Tests and mutants:**
- `scripts/godpath/test-standing-asks.js` has 16 checks.
- Mutants, all killed:
  - assign-standing-once-a-day (the hunt);
  - -each-part;
  - -away-part;
  - -skip-own-work (w9's, now on the hunt);
  - -kept;
  - -refuses-by-trust;
  - -same-ask-again.

**Browser proof** (`phone/standing-proof.js`, `standing-390x736.json`, `standing-390x844.json`): an ask taken by trusted touch on Haven's people card stands and shows "Each day: ...". At both 390x736 and 390x844 it passed: 26 taps, 24 shots.

The people sheet is taller than the screen (782-809 px at 736) on this base, without my changes. The proof records that in `pageTallWithList`. It is routed to w12.

## 3. The quiet woods gets a button (w6: the question came 23 times with nothing to press)

`evQuietWoods` ends "Investigate and the morning is gone ... Bar the door and you learn nothing. Your call."

That is a real decision: a day-part spent tracking the hushwolves against safety. The classic view lists the action next to the cell actions. The play loop reads `areaActions`, which never had it.

Now `areaActions` offers "Investigate the quiet woods" where the bearer stands while the event is open and the pack is alive. It leads the place's actions with its cost, "A day-part". Not pressing it is barring the door.

- **In sims:**
  - the play loop met the event 13 times on 34001-34016 and investigated 12 times; on 33001-33008, 8 and 7;
  - capable runs are byte-identical, because its view already had the action;
  - a run differs from base only from the day of the first investigation;
  - in the week after investigating there were no bearer deaths and no rise in deaths (base 3, with the button 2, over 12 runs).
- **Open:** on 34001-34016 playloop wins went 3 to 0 and Havens kept 8 to 6. These are endings that diverge after days 16-24. Across both panels, Havens kept went 12 to 11. goals-eval (section 7) is the gate.
- **Tests:** `scripts/godpath/test-quiet-woods-choice.js` has 6 checks. Mutants playloop-quiet-woods-offered and playloop-quiet-woods-pack-gone are killed.
- **Browser proof** (`phone/quiet-proof.js`, `result-390x736.json`, `result-390x844.json`): seen and pressed by touch at both sizes, 4 taps.

## 4. The river trader asks once

**The bug.** The trader card stayed up after an answer, and feed, trade or snub could be pressed again.

**Now.** `traderCard` hides once `rt.greeted` is set. `feedRiverTrader`, `tradeRiverTrader` and `snubRiverTrader` answer "The trader already has your answer." and do nothing.

`scripts/godpath/test-trader-one-answer.js` has 5 checks. Mutant trader-one-answer is killed.

## 5. Hands at the counter: 64-seed holdout (playloop)

The lead's request: the 24-seed reading leaned negative (3 seeds ahead, 7 behind), so check it on 64 seeds.

Setup: seeds 36001-36064, playloop, tip c81a7843d. Hands on is the default ('season'). Hands off uses the same tip with `handsMode()` defaulting to 'off' (local patch, not committed). Both arms carry the read-only food-flow observer, which also counts the residents the counter holds.

Paired, hands off against hands on:
- **Havens kept:** 37 and 37. Better on 15 seeds, worse on 15.
- **Wins:** 6 to 9.
- **Days:** -2.9 [90% -11.8, 6.0].
- **Bearer deaths per run:** 0.98 to 1.20, paired +0.22 [90% -0.12, 0.56]. The interval crosses 0. Black Bear deaths go 14 to 22 and the expedition 2 to 11. The day mix is the same (hunt days 26.6% against 25.7%, forage 36.4% against 36.2%).
- **Counter presses:** 12,473 to 8,449 (-32%).

The lean is not confirmed. The cause the lead named (residents' parts going to the counter instead of food or water work) is not what the numbers show:
- Haven's hands hold about 0.07 residents a day at the counter, about 0.2 resident-parts.
- Haven's people brought 23,697 kcal a day with hands off and 23,477 with hands on.
- The bearer's days under 15% water are 8.9% with hands off and 10.0% with hands on.

The bearer-death difference (+0.22, not significant) is the one reading to watch.

## 6. The food loop: paired on 32 seeds (35001-35032)

Tip 31dc9a301. Playloop with food days against `NO_FOOD_DAYS=1` (forage and hunt taken off the dawn menu). A read-only observer (`foodFlow`, a scratch patch to fun-probe.js that was not committed) recorded:
- the kcal Haven's people brought (`noteFoodBrought`);
- pantry inflows by name;
- the player's pack gains on field presses;
- the player's meals from the pack;
- pantry donations and the pantry's need.

No food number changed.

**Outcome:**
- Havens kept 13 to 16 without food days. Better on 7 seeds, worse on 4, so not significant.
- Wins 2 and 2.
- Days +5.6 [90% -4.4, 15.7].
- **Bearer deaths per run 1.16 to 0.63, paired -0.53 [90% -0.89, -0.17]. This holds.**
- The 8-seed reading (88% against 50%, 3 wins against 0) was mostly noise.

**Kcal per day:**
- Haven's people brought 21,700 (with food days) and 22,300 (without).
- The player's field pickups were 642 a day with food days (2.9% of what came in) and 177 without.
- By day kind:
  - the player picked up about 935 kcal on a forage day, 926 on a hunt day and 840 on an explore day;
  - the player ate 840-940 a day from the pack.
- A food day feeds the bearer for about a day. Haven's people bring 19,000-20,000 on those days and 20,000-28,000 on other days.

**The cost split:**
1. **Exposure is the main cost.**
   - Bearer deaths per 1,000 days:
     - hunt days 22.5 (16 deaths: Black Bear 7, snakes 3);
     - forage days 8.7 (11 deaths: starvation 6);
     - without food days: staying at Haven 4.0, exploring 8.0.
   - In all: 37 bearer deaths against 20; starvation 9 against 0.
   - Part of it is a trap. In 3 runs the bearer sits away in a monster standoff for 4-6 days, presses the standoff move "leave" and walks about 4 times a day, and never gets home: pack 0, food and water at 0, the pantry at home holding 70,000-120,000 kcal.
   - All 6 such streaks end in a bearer death. The same streaks appear in the other panels (1-2 runs each).
   - Routed to w6. If the game truly offers no way out while watched, w7 takes it.
2. **Time.** Without food days, the bearer's day becomes staying at Haven (56% of days) and exploring (25% against 14%). New knowledge per day is about the same (2.28 against 2.36 early). The freed time buys little else; the gain is fewer deaths.
3. **A pantry that doesn't need it:** that is not what happens.
   - The player's food almost never reaches the pantry: Into the pantry was pressed 0 times, and Haven's hands shelved about 0.5 stacks a day.
   - On food days the pantry holds a median 3 days of food (p25: 1 day), so it is not full.
   - The haul is simply small: about one person's day.
   - Havens are lost when the roster scatters after the pantry runs down. Villager starvation was 15 deaths with food days against 5 without.

The lead has taken this to Steve as a design question (should Haven's food depend on what the player does?). No retune is routed.

## 7. goals-eval

`node scripts/goals-eval.js --par 3` on c81a7843d, run in a worktree. The report is copied as `goals-c81a7843d.md`.

The screen missed six goals the baseline met:
- food-limits (capable);
- food-solution-power (playloop);
- skills-make-or-break (capable and playloop);
- abilities-make-or-break (capable);
- gardens-worth-it (capable).

The 64-seed confirmation cleared every one. Each was met on the confirmation seeds, except food-solution-power (playloop), which missed there just as the confirmation baseline does. **No confirmed slip.**

## 8. Quick check

`node scripts/check.js --quick` on c81a7843d: 510 passed, 4 failed.
- Three failures are the expected stale proofs: measurement-proof-update, measurement-workflow and phone-frame-proof.
- The fourth was test-conversion-ledger's census freshness. After `scripts/conversion-census.js`, committed as 576ee8514, it passes 12 of 12.

After the sims, the branch merged garden-revamp-goals 84d44d14d (1951538f7). That brought in w14, w7-r8 and w11-r6; w11-r6 adds "a full cistern sends water to the pot" next to the water branch. The mutant catalog is the union of both sides (708).

On the merged tip:
- quick: 512 passed; the 3 failures are the stale proofs;
- the 10 mutants from this round are killed again;
- the panels above were run before the merge, on c81a7843d.

## Files

- `goals-c81a7843d.md`: the goals-eval report on the tip.
- `r2-summary.json.gz`: one row per run for every arm above (days, kept, won, bearer deaths with causes, water and hunger shares, counter and ask presses, quiet woods, and the food-flow kcal per day where observed). No traces.
- `phone/`: the two browser proofs with their results and shots.
