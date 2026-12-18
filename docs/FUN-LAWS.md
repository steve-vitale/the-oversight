# Laws of fun and replayability

Steve, 2026-12-17 ([STEVE-ANSWERS](godpath/STEVE-ANSWERS.md), "Polish by sim and math"):

> "i want us to get to the point where youu are polishing the game almost entirel via sim and math bassedd on some empirial laws of fun and replayability."

This page states eleven laws. Each law comes from published game-design or psychology work and from Steve's own words. Each one is read off simulated runs by `scripts/fun-eval.js`, with the readings in `scripts/lib/fun-laws.js`. The suite is `fun-laws` in `node scripts/evaluate.js list`.

**Every band on this page is proposed.** A band is our reading of the sources and of Steve's words. It is not Steve's call, and it changes only when he sets it. A reading outside its band is a lead to investigate. It is not a verdict, and it never justifies tuning on its own.

## How the runs are read

`scripts/fun-probe.js` plays one seeded run. It records the same things as `sim-value-probe.js`: reach, offers and picks, builds, deaths, fights and the outcome. It also records:

- **A trace**, one row per game day:
  - the bearer's HP, food and water bars;
  - the pantry, the pack and the people;
  - hunger nights, the wave and the season;
  - the day's fights and deaths;
  - the day's deliberate actions;
  - the decisions offered and taken;
  - how many things were new that day, as **content** (monsters, events, contests, stages, landmarks, wayfarers, offers, abilities, villages, items) and as **knowledge** (codex plants, skills, techniques, animals, recipes).
- **Decisions.** A decision is a menu the screens offered with two or more options, and the press that answered it. The probe wraps the menu functions (`journeyKinds`, `standoffRead`, `fightChoices`, `areaActions`, `counterOptions`, `havenAsks`, the offer card, the contest card and others) and remembers what each one last returned. The press that follows is the pick. Presses on menus it cannot count (conversation turns, classic-grid strikes, the Table) are recorded as **open** presses. A press counts as the player's only when a policy hook made it.

The observer never calls a menu itself, draws no dice and writes nothing. `scripts/test-fun-laws.js` checks that the whole saved state hashes the same with and without it. The only key left out is `state.pacing`, which records wall-clock milliseconds.

`fun-eval.js` runs three arms. It runs one run per process, at most 3 at once, on seeds 33001-33016. It refuses the goal seeds and the confirmation seeds.

| Arm | Runs | What it is for |
|---|---|---|
| panel | 16 seeds × capable, playloop, naive × fixed and varied landing (`SIM_LANDING`), to game day 150 | Every law |
| dice | 8 seeds × 3 policies × 2 more dice streams, fixed landing | The same world and the same player, with the dice drawn differently after the start (`DICE_BURN`). The panel run is stream 0. |
| branch | 6 seeds × days 10 and 35 × playloop and capable | At the first decision of a type on or after the day, each option in turn, read 10 days later. One more run keeps the policy's own choices with fresh dice from that day: the noise floor. |

The branch arm covers three decision types:

- the kind of day (`PLAYLOOP_FORCE_KIND`);
- the answer to a monster, strike or leave (`PLAYLOOP_FORCE_STANDOFF`);
- the System's offer card, by rank (`BRANCH_OFFER`).

The forced choice counts only if it was actually taken. Forcing the policy's own choice must reproduce the panel run exactly. The report prints how many states did.

## The laws

### 1. Meaningful choice

**Statement.** At a real decision, no option is always right and none is always wrong. Which option is best depends on the state.

**Sources.**

- Sid Meier: a game is a series of interesting decisions (GDC 2012, "Interesting Decisions").
- Salen and Zimmerman, *Rules of Play* (2003): meaningful play needs outcomes that are discernible and integrated.
- Dominant strategies as a design failure (Rollings and Morris, *Game Architecture and Design*).
- Steve: "Decisions, not chores." (DIRECTIVES.md)

**Proxy.**

- **Branch arm.** Each option's state value 10 days after the decision:
  - one living person counts 1;
  - a week of food for one counts 0.5;
  - the bearer's full health counts 1;
  - each bearer death counts -1;
  - a scattered Haven counts -10.

  These weights are proposed. The noise floor is the median gap between the policy's own choice and the same choice with fresh dice. For each decision type the arm reports:
  - **matters**: the share of states where the best and the worst option differ by more than the noise floor;
  - the **most often best** option and its share of the states it was offered in;
  - the **most often worst** option and its share;
  - the policy's **regret**: the best value less the value of its own pick.
- **Panel.** The bots' own spread of picks at each decision type: the evenness of the picks, and any option always or never taken when it was offered 10 or more times. This describes the bot as much as the game.

**Healthy (proposed).**

- The choice matters in at least 50% of states.
- No option is best in more than 80% of the states it is offered in.
- No option is worst in more than 80% of the states it is offered in.
- The bots' pick evenness is at least 0.5.

### 2. Agency

**Statement.** How the player plays explains more of the outcome than the seed does, and better play reliably does better.

**Sources.**

- Janet Murray, *Hamlet on the Holodeck* (1997): agency is "the satisfying power to take meaningful action and see the results".
- Greg Costikyan, *Uncertainty in Games* (2013): player performance as a source of uncertainty, against randomness.
- Steve: "contests are to be played, not as RNG." (contestEngine.js header)
- Steve, 2026-12-17: "ver few things in this should be 'dice3 driven". STEVE-ANSWERS records it as: outcomes come from who the people are, what they did, what they know and where they were. That is the agents' paraphrase, not Steve's words.

**Proxy.**

- Variance in days survived and in Haven kept, split into play (policy), seed and the rest, at each landing.
- Seed by seed, the share of matched seeds where `capable` outlives `naive`, and the mean gap in days with a 90% bootstrap interval.

**Healthy (proposed).**

- Play explains at least 30% of days survived.
- Capable play outlives the first-run play on at least 80% of seeds.

### 3. Dice

**Statement.** Very little is decided by a bare roll. With the same world and the same player, other dice should change the run little.

**Sources.**

- Steve, 2026-12-17: "ver few things in this should be 'dice3 driven".
- Costikyan, *Uncertainty in Games*: randomness against the uncertainty players create.
- Juul, *The Art of Failure* (2013): players accept losses they can attribute to themselves.

**Proxy.**

- The dice arm. Variance is split, nested, into play (between policies), world (between seeds inside a policy) and dice (between streams inside a seed). It is read for:
  - days survived;
  - Haven kept;
  - people at day 30;
  - food at day 30;
  - bearer deaths.
- The median day the dice first change the people or the pantry.
- A census of roll sites is w5's work. It will sit beside this reading when it lands.

**Healthy (proposed).** The dice decide at most 25% of the variance in days survived and in Haven kept.

### 4. Learnability and mastery

**Statement.** The game is easy to learn and hard to master. Each step up in competence pays, a newcomer is not crushed at once, and the best play still has room to grow.

**Sources.**

- Raph Koster, *A Theory of Fun for Game Design* (2004): fun is learning, and play goes stale once mastered.
- Bushnell's law: "easy to learn, difficult to master".
- Newell and Rosenbloom (1981): the power law of practice.
- Steve: "Knowledge is the pity system." (DECISIONS.md)

**Proxy.**

- The competence ladder `naive` < `playloop` < `capable`, by median days survived, with seed-paired steps and 90% intervals.
- The naive floor.
- The top policy's success share: won, or Haven kept to the cap.
- New knowledge per day, early, mid and late in the run.

`playloop` and `naive` play the converted play loop; `capable` plays the classic surface. A step between the two surfaces is reported, but it is not read as a competence step.

**Healthy (proposed).**

- Each step adds at least 10 median days.
- Naive survives a median of at least 30 days.
- The best policy succeeds in at most 80% of runs.

### 5. Tension and flow

**Statement.** Threat is present most of the time but not all of it. The challenge keeps up with the player's growing power, the player sometimes escapes by a hair, and a lost run does not drag on after it is lost.

**Sources.**

- Csikszentmihalyi, *Flow* (1990): the challenge/skill channel.
- Jenova Chen, "Flow in Games" (2007).
- Left 4 Dead's AI Director (Booth, 2009): build-up, peak and relax.
- Jesse Schell, *The Art of Game Design* (2008): the interest curve.
- Steve: "It should be a fight. A hard one."

**Proxy.**

- **Danger days.** A day is in danger when the bearer is under 40 HP or a quarter food or 25 water, the Haven has hunger nights or under a day of food, there is a fight, or someone dies. The share of danger days is reported by phase and by sign.
- **Calm stretches.** The longest calm stretch in each run, and the share of runs with 14 or more calm days in a row.
- **The doom tail.** The unbroken crisis at the end of a lost run: hunger nights, deaths, the bearer under 30 HP, or the Haven scattered.
- **Close calls per bearer death.** A close call is the bearer under 20 HP and still standing three days later, or the bearer losing half their HP or more in a fight they did not lose.
- **The bearer's fights.** The share lost per phase, beside the abilities held and the wave.

**Healthy (proposed).**

- Danger on 20-60% of days.
- 14 or more calm days in a row in at most 25% of runs.
- A median doom tail of at most 7 days.
- At least 1 close call per bearer death.
- 5-25% of fights lost in each phase.

### 6. Dead time

**Statement.** Every day brings a decision or something new. Pressing through chores is not play.

**Sources.**

- Steve: "Decisions, not chores." (DIRECTIVES.md)
- Steve, 2026-12-17: "upkeep houldnt be numbers ut a refletion of villagers simply doiung real work ... dont introduue eaningless work just for the sake of it." (STEVE-ANSWERS)
- Meier's interesting decisions.
- Schell's interest curve.

**Proxy.**

- **Dead days.** A dead day has no event decision (an offer, contest, monster, Haven ask, held ground, landmark, fight, talk, the Table or feeding), no fight and no death. A lenient reading also counts any day with something new as live. It is reported beside the headline, and it is generous: a new item in the pack counts as new.
- **Chore share.** One minus the decisions (menu decisions plus open presses) over deliberate actions. The menus-only figure is reported beside it.
- **Routine decisions.** The share of decisions that are routine (the day, the place, home), and how often a routine pick repeats the one before.

**Healthy (proposed).**

- At most 25% dead days.
- At most 50% chores.

### 7. Readable failure

**Statement.** When the bearer dies or the Haven is lost, the player could see it coming.

**Sources.**

- Juul, *The Art of Failure*: failure must feel fair and attributable.
- Salen and Zimmerman: discernible outcomes.
- Steve: "If you don't know, it doesn't show." (DIRECTIVES.md)

**Proxy.**

- **Bearer deaths.** A death is warned when, in the 3 days before it, that bearer's own bars showed it (under 50 HP, a quarter food, or 30 water), or the bearer stood in a fight that day or the day before. The report lists warned deaths, deaths whose cause is named, and the causes that come "out of the blue".
- **Lost Havens.** A loss is warned when the Haven's warning showed 3 or more days before the end. The warning is hunger nights (the pantry warning the screen shows) or a fifth of the people lost within a week.

**Healthy (proposed).**

- At least 80% of bearer deaths warned.
- At least 90% of lost Havens warned.

### 8. Variety and replayability

**Statement.** Runs differ from each other: how they end, the build, the region, the season and the content met. A run sees much of the game, and a winning run sees most of it.

**Sources.**

- Roguelike practice: procedural content and permadeath for run-to-run variety (the Berlin Interpretation, 2008).
- Shannon entropy as a diversity measure.
- Steve: "You shouldn't be able to beat the game without going through a majority of game content." (progression.js)
- Steve: "that starting randomization plus accounting for that locations seasonality should allow for a lot of natural replayability" (sim-harness.js, 2026-11-15).

**Proxy.** For each policy and landing:

- **Evenness** of how runs end, of the first build, of the region and of the starting season. Evenness is entropy over the log of the categories seen.
- **Content distance:** the mean pairwise Jaccard distance between the content two runs met. Content covers monsters, events, contests, landmarks, wayfarers, abilities, stages, titans, crises, items and synergies.
- **Catalogue share:** the median share of each content catalogue a run reached, for all runs and for successful runs.

**Healthy (proposed).**

- End evenness of at least 0.6.
- Content distance of at least 0.4.
- A typical run sees at least 30% of the catalogue.
- A successful run sees at least 50%.

### 9. Build diversity among winners

**Statement.** Many builds win. No single archetype dominates the winning runs.

**Sources.**

- Slay the Spire's metrics-driven balance (Yano, GDC 2019): pick rates and win rates per card.
- Steve: "I love the broken builds component of roguelites." (DECISIONS.md)
- Steve: "Paint a path towards functional godhood ... Most game wins look like that, but not all." (ENDGAME-BUILDS.md)

**Proxy.**

- Among successful runs (won, or Haven kept to the cap): the count of first named builds (by path), the top build's share, and the effective number.
- The mean Jaccard distance between the winners' ability sets.

**Healthy (proposed).**

- The top build in at most 40% of successful runs.
- An effective number of at least 3.

### 10. Comeback and recovery

**Statement.** A bad turn is serious, but it is not a death sentence.

**Sources.**

- Salen and Zimmerman: positive feedback loops and the death spiral.
- David Sirlin's writing on comeback mechanics.
- Juul: failure that teaches.
- Steve on raids: "give people a chance to basically scatter ... and hope they can find a New Haven that will adopt them" (STEVE-ANSWERS).

**Proxy.**

- **Bad turns:** the bearer died, a famine began, a fifth of the people (at least 2) were lost against the week's peak, or the bearer fell under 20 HP. Turns within a week of each other are one episode.
- **Recovered:** within 21 days the run is back to no hunger nights, 2 days of food, the bearer at half HP or better and the Haven standing, and it did not go under in that window.
- **Fatal:** the Haven was lost within the 21 days.

**Healthy (proposed).** 30-70% of bad turns recovered.

### 11. Pacing

**Statement.** A run lasts 80-120 days, and each stage keeps bringing something new.

**Sources.**

- Schell's interest curve.
- Koster: novelty as the fuel of learning.
- Steve: "The game should last 80-120 days on average. Tune using that." (STEVE-ANSWERS, Q15)
- Steve: a stage is "more than just a banner, it's new objectives, gameplay, and monsters." (STEVE-ANSWERS)

**Proxy.**

- Days survived: the median, the share inside 80-120, the share under 40, and the share alive at the cap.
- New content per day, by ten-day bins.
- The day by which half of a run's new content was seen.
- New content per day in days 61-90.
- The first day of each wave.

**Healthy (proposed).**

- A median of 80-120 days.
- At least 50% of runs inside 80-120 days.
- At least 0.5 new things per day in days 61-90.

## The ranking

For each reading, the gap is its distance outside the proposed band, in band units (0 means inside the band). A law's gap is the mean, over its metrics, of the worst gap any policy or cut shows. The report ranks the laws by that gap and names the worst readings. This orders where to look. It is not a quality score, and no lever moves automatically on it.

## What the laws cannot establish

- **Fun.** These are proxies. People are wider than bots: a bot's pick spread describes the bot.
- **What a person would do.** The [player observation protocol](PLAYER-EXPERIENCE.md) remains the only way to learn whether someone predicts a death or feels a choice.
- **Anything beyond the arm's own scope.** The branch arm's verdicts hold only for:
  - the policy that played the other days;
  - the 10-day horizon;
  - the proposed state value.

  An option best at 10 days can still be wrong over the run.
- **Everything about the dice.** The dice arm moves only the shared game stream (`Math.random`). A system that seeds its own stream from the world counts as world here.
- **Slow decisions or warnings.** The daily sample can miss a decision or a warning that came and went within a day.
- **Conversation, classic-grid fights and the Table.** Their menus are not counted, so their presses are recorded as open presses.
- **Which roll mattered.** Burning one draw reshuffles every later draw. The dice share is how far the outcome moves under another stream. It does not say which roll moved it, and it counts world content generated during play from the shared stream (ecology, gossip, wandering monsters) as dice. The roll-by-roll list is the [dice census](../evidence/2026-12-17/dice-census/README.md).
- **Run length where a bot sits at the Table.** The bots share a Table rule that waits for a strong door or day 125 (`CAPABLE_HOLD_LASTDAY`). Runs that end on day 125 measure that rule, not the game's pacing. Run `fun-eval.js` with `TABLE_LATE_SIT=0 PL_TABLE_STRICT=1` to read pacing with the sits off.

## First reading

[evidence/2026-12-17/fun-laws](../evidence/2026-12-17/fun-laws/README.md): 324 runs, the laws ranked by distance from healthy, and the top causes.
