# Laws of fun: first reading (2026-12-17)

Steve, 2026-12-17: "i want us to get to the point where youu are polishing the game almost entirel via sim and math bassedd on some empirial laws of fun and replayability."

This is the first reading of the eleven laws in [docs/FUN-LAWS.md](../../../docs/FUN-LAWS.md). **Every band is proposed.** Steve has not set any of them. A reading outside its band is a place to look, not a verdict. No game code changed.

## What was run

| Arm | Runs | Set-up |
|---|---|---|
| panel | 96 | capable, playloop, naive × fixed and varied landing × seeds 33001-33016, 150 game days |
| dice | 48 | the same three policies, seeds 33001-33008, fixed landing, 2 more dice streams each (`DICE_BURN` 1009 and 2018 draws after setup) |
| branch | 180 | playloop and capable, seeds 33001-33006, decisions on days 10 and 35, every option forced once, read 10 days later against a dice-only control (`DICE_BURN` 997 on the decision day) |

- **Identity.** The runs came from a frozen worktree at commit `780966240` (base `b9f1193e8`). The summary was analysed with `scripts/lib/fun-laws.js` at `7a6e78365`, where the probe, the eval, `scripts/policies/` and `src/` were byte-identical to the run commit. Later merges of the base changed `src/js/table.js`, `scripts/sim-value-probe.js`, the harness and the policies, so a rerun on a later tip is a new reading, not this one.
- **Rerun.** `node scripts/fun-eval.js` (OUT=<dir>), then `node scripts/fun-eval.js --analyze <dir>`.
- **Seeds.** No goal seeds (5001-5016) or confirmation seeds (50101-50164) were used. One run per process, at most 3 at a time. All 324 cases completed, with no timeouts.
- **Files.** Raw per-run JSON is kept outside the repo (D:/owtmp/w13/fun1/raw). In this folder:
  - `fun-laws-summary.json.gz`: every reading;
  - `fun-laws-report.txt`: the full text report;
  - `fun-laws-config.json`: the configuration.

## The ranking (distance outside the proposed band; 0 = inside)

| # | Law | Gap | Worst readings |
|---|---|---|---|
| 1 | Dice don't decide | **2.31** | Days survived under other dice: naive 83%, playloop 50% of the within-world spread. Haven kept: 40% dice overall |
| 2 | Pacing | 0.63 | Runs inside 80-120 days: naive 19%, playloop 28%, capable 31% |
| 3 | Decisions, not chores | 0.43 | capable chores 62% of actions; naive dead days 35% |
| 4 | Comeback | 0.40 | playloop recovers from 78% of bad turns (band 30-70%) |
| 5 | Tension and flow | 0.36 | Close calls per bearer death: naive 0.10, capable 0.45; naive in danger on 71% of days |
| 6 | Readable failure | 0.25 | Lost Havens warned 3+ days ahead: playloop 80%, capable 85% |
| 7 | Meaningful choice | 0.20 | capable's ability offer matters in 30% of states; playloop leaves 95% of standoffs |
| 8 | Variety | 0.02 | capable fixed-landing winners see 48% of the catalogue |
| 9 | Agency | 0 | Play explains 49% of days survived (seed 21%); capable outlives naive on 94% of seeds by 36 days [90% CI 25-49] |
| 10 | Learnability (the ladder) | 0 | naive to playloop: +53 days paired [90% CI 45-61] over 32 seeds |
| 11 | Build diversity | 0 | 20 successful runs across 8 builds; the top build is socialite at 25%; effective number of builds 6.7 |

## What it feels like, and why

### 1. The same run can go either way on the dice

Hold the world and the player fixed and change only the dice stream:

- capable flips between keeping and losing the Haven on **5 of 16** seeds.
- playloop flips on **6 of 16** seeds, and ends differently on 10 of 16.
- Example: capable on seed 33006 loses the Haven on day 102. With another stream it wins on day 53.
- Example: playloop on seed 33004 loses on day 94. With another stream it wins on day 70.
- naive loses every time either way, but its run length is 83% dice.

The streams split by **day 2**. The first forage and gather yields differ by 1,000-3,000 kcal, and the gap compounds from there.

A 30-day census of capable on seed 33001 counted about **3,950 shared draws per game day**:

- `simEcology` drew 45% and `spreadGossip` 35%.
- The draws that touch outcomes directly are spread thinly: combat `roll`, `gritRoll`, `villagerMealDay`, `depleteRandomTile`, `_lootTaker` and `wanderWorldMonsters` (where monsters walk, and so which encounters happen).

This sits against Steve's call that very few things should be dice-driven. The branch arm shows the same thing from the other side. A dice-only re-roll on the decision day moves the 10-day state value by a median of **1.75** units. That is larger than what most single decisions move it.

### 2. Once the pantry runs dry, Havens live hand to mouth until they scatter

- **Three empty-pantry nights scatter the Haven** (the famine block in `endDay`, `famineGraceDays`). Scattering is how most Havens are lost: capable 18 of its 20 losses, naive 18 of 31 (the other 13 ran out of heirs), playloop all 5.
- **After the first empty night, Havens almost never rebuild a stock.**
  - capable cleared 74 hunger streaks. Only **1** got back to two days of food within 21 days. **70** were hungry again within 21 days. The median best stock afterwards was 0.84 days.
  - playloop reached two days of stock after 9 of 29 streaks.
- Recovery from a famine turn (no hunger, two days of stock, bearer at half HP or more): capable **0%** of 36, playloop 15% of 13.
- capable's pantry is under one day of food on 33% of all days.

The game warns honestly, with the "N more empty nights" line. What it lacks is a way back. The other bad turns recover far better: near death 32-87%, bearer death 48-90%.

### 3. Run length is spread wide, partly by the bots

| Policy | Median days | p10-p90 |
|---|---|---|
| naive | 67.5 | 54-91 |
| capable | 109.5 | 66-150 |
| playloop | 125 | 87-150 |

**7 of 32** playloop runs end on exactly day 125. That is the bots' shared Table rule (wait for a strong door or day 125), so the playloop median measures that rule. Since this run, the base has a switch for it: `TABLE_LATE_SIT=0 PL_TABLE_STRICT=1 node scripts/fun-eval.js` re-reads pacing with the bots' Table sits off (the `run-length-without-bot-sits` suite does the same for sim-value). naive's short runs are the game: its Havens scatter or run out of heirs between days 47 and 102.

New content per day falls from about 2.5-3 in days 1-30 to about 1 by days 61-90. That is above the proposed 0.5 floor for every policy.

### 4. A day of chores

- **capable.** 62% of its actions are chores; counting menu picks only, 99% are chores. It makes 0.68 real menu decisions a day against 45 actions.
- **playloop.** It picks `putaway` in 79% of 31,818 home-menu decisions.
- **naive.** It answers about 11 menus a day on average, yet 35% of its days hold no decision at all.

The home and pack loop is where a day's presses go.

### 5. Deaths come without near misses

- Close calls survived (the bearer under 20 HP, or losing half their HP in a fight, and living) against bearer deaths: capable **25 vs 56**, naive **23 vs 241**, playloop 70 vs 66.
- Deaths are almost always warned: 98-100% have a low bar or a fight in the 3 days before.
- But a typical death is not preceded by a survived scare.
- Danger rises through the run: capable is in danger on 37% of early days, 64% mid and 90% late. naive is in danger on 66-100%.
- Calm stretches are short: the median longest calm is 8 days, or 3.5 for naive.

### 6. Losing a bearer is cheap for a good player

playloop came back from 90% of bearer deaths and 78% of all bad turns, against a proposed 30-70%. The successor takes over and Haven goes on. For capable the same numbers are 48% and 31%.

### 7. Failure is mostly readable

- 20% of playloop's lost Havens and 15% of capable's had under 3 days of warning. The median lead was 9 and 15 days.
- Out-of-the-blue bearer deaths: naive 4 of 241 (dehydration 2, sickness, the night), playloop 1.

### 8. Some choices barely matter in 10 days

- **capable's System offer.** Which of the three cards it takes changes the 10-day state by more than dice noise in only **30%** of states. The mean regret is 0.25 of a noise floor. Abilities may pay off after the 10-day window, which this arm cannot see.
- **playloop's day choice** matters in 92% of states:
  - forage is best most often (42%);
  - visit is worst most often (60%);
  - tend is never worst.
- **playloop's standoff.** The bot leaves in 95% of standoffs, and the branch arm agrees: leaving is best in 67% of states. The low pick evenness is a bot trait, not a game flaw.

## What this reading cannot establish

- **Fun.** These are bot proxies.
- **Which roll mattered.** One burned draw reshuffles every later draw. The roll-by-roll list is w5's [dice census](../dice-census/README.md); read the two together: this reading says how much the stream decides, the census says which rolls decide.
- **Payoffs past 10 days.** The branch arm reads only 10 days after the decision.
- **Run length where a bot sits at the Table.** The day-125 rule sets it in this reading (see section 3 for the switch).
- **Conversation, classic-grid fights and the Table.** Their presses are counted, but not their options.
- **Landing effects beyond the agency split.** Play explains 49% of days survived under fixed landing and 36% under varied landing. Other fixed-against-varied differences were not tested for significance.

See the "cannot establish" list in docs/FUN-LAWS.md for the rest.
