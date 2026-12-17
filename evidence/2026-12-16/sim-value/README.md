# What the sims can tell us (2026-12-16)

Steve asked whether there is value in the sims that we are not getting. This folder holds the first run of five standing evals. Each is a suite in `scripts/evaluation-suites.json`, and `node scripts/evaluate.js list` shows them: `content-coverage`, `pick-vs-outcome`, `seed-vs-choice`, `run-enders` and `naive-first-run`. They are documented in `docs/EVALUATION.md` under "What the sims can tell us".

All five come from one tool, `scripts/sim-value.js`. It plays the whole runs, one process per run, using `scripts/sim-value-probe.js`. The reads are in `scripts/lib/sim-value-lib.js`. The first-run player is `scripts/policies/naive.js`.

## What was run

Both panels ran on the merged base at commit 977277786, for 150 days each. The seed picks the start (origin), the same way the campaign tools do.

- **panel.** Seeds 27001-27016 (16) × 10 policies = 160 runs. The policies are:
  - the reference family: reference, reference-chaos, reference-dark and reference-league;
  - the livelihood bots: capable, maker, merchant and caregiver;
  - the play-loop bot (playloop);
  - the new first-run player (naive).
- **holdout.** Seeds 28001-28064 (64) × capable and naive = 128 runs. This is "the same policy across many seeds".

None of the 288 runs failed. The raw per-run JSON stays on D: (`D:/owtmp/w5/simvalue/{panel,holdout}/raw`, 7.4 MB). This folder holds:

- `*-summary.json.gz`: every read;
- `*-report.txt`: the plain report;
- `*-config.json`: seeds, policies and days.

To reproduce a report from a panel directory, run `node scripts/sim-value.js --analyze <dir>`.

## The findings in plain words

### What is dead, or never reached

Every content list comes from the data files and the modules' `@ontology` headers. Across all 160 panel runs, these were reached by **no** policy:

- **The Network's last piece.** The titan `the_network` never even gave an omen, and the monster `network_heart` was never met. `network_tower` and `network_limb` appear only in reference runs.
- **One ability: `phoenix_clause`.** It was never held. Every other ability was held by someone in some run: 141 of 142.
- **Two gods: `the_between` and `market_god`.** Neither was ever held by anyone. The other eight were.
- **16 of 57 synergies were never active:**
  - undying_fury, rain_catcher, perfect_chrysalis, delver, refuses_death, trade_of_blows;
  - trailblazers_promise, stones_remember, unstoppable, fear_itself, one_person_army;
  - war_chest, living_armor, fevers_end, blood_iron, static_edge.
- **15 of 35 ending codas were never reached.** These include:
  - `track:combat`, `track:field`, `track:craft` and `track:strange`;
  - both gods above;
  - keeper, juggernaut, bulwark, warden, trickster, seer, undying, hoarder and dealer.
- **The `question` conversation beat.** The other four beats are spoken, but only by the reference and livelihood bots.
- **19 telemetry signals were never emitted.** Among them:
  - the favor-company outing (`favor_company_*`);
  - `favor_water_collect`;
  - the villager pit, trap and weapon teaching (`npc_pit`, `npc_trap`, `pit_teach`, `pit_overhear`, `weapon_teach`);
  - `villager_gear_trade`, `armor_gift`, `ability_evolved`, `god_aspirant_wake`, `rearm_take` and `place_known`.
- **5 systems were never called:** network-campaign, perceive, presentation, timeSettlement and voice-system.
  - presentation and voice-system are mostly the screen.
  - timeSettlement is how the phone settles time. The harness advances time its own way, so **sims never exercise the time settlement**.

Some of these are not dead. Read them against the code before deleting anything.

- **Food items.** Seven `class: food` items never show by id (pemmican, hardtack, canned_beans and others). Food in the pack is carried under display names, and 1,641 such names showed up as "uncatalogued". These are a probe blind spot, not dead content.
- **Three abilities with actions were held but never pressed by anyone:** `thief`, `grave_robber` and `scarecrow`. That is a bot gap until shown otherwise.
- **80 passive abilities were held but never seen to trigger.** Most passives emit no signal at all, so this list says "unmeasured", not "unused".

**Bot gaps.** The report lists every item that some policies reach and others do not. The biggest patterns:

- **naive and playloop never reach the second half of the game.** That means no national or global rank, no wave 5, no Table, and no `finale` or `nielsen` titans. Both stop at 10 of 16 stage beats.
- **naive and playloop never hold a conversation.** All the conversation systems are uncalled.
- **Only the reference family ever reaches the Table doors.**
  - The `storm` door was earned only by reference-chaos.
  - `maker` reaches no door at all.

### What is broken-strong, and what is a trap

**Nothing clearly stands out yet.** The panel tested 202 items: picked-vs-passed for offered abilities, and a landmark comparison for gained synergies, paths, subclasses, gods and builds. Every comparison is within a policy, at a permutation p < 0.01.

- **Panel.** 1 flag, where about 6 would be flagged by chance alone. The one flag is `lucky_rock` as a trap: runs that held it won 23 points less often and survived about 9 fewer days.
- **Holdout** (64 seeds, capable and naive). 3 flags, where about 6 would be expected by chance:
  - `intimidating_presence` held: Haven kept +9 points and +13 days;
  - `stoke` and `the_touch` taken from offers: fewer days survived.

  None of the three repeats from the panel.

Read this as: **16 seeds per policy cannot see a broken build or a trap that exists**. The pick-vs-outcome read is wired, honest about chance, and ready. To use it:

1. Turn the leads into forced-pick arms, the way `paths-win.js` forces a path.
2. Or run 64+ seeds per policy.

What the panel does show:

- **Pick rates are very uneven.**
  - `fusion_reactor` is taken every time it is offered (49 of 49).
  - Also taken often: night_eyes 70%, stoke 62%, extra_stomach 61%, bird_strike 61%, lucky_rock 60%.
  - Rarely taken: taste_vision 4%, switcheroo 4%, hoarder 5%, pact 8%, gravity_well 8%, sweetener 9%.
  - These rates are the bots' scoring, not people's.
- **The most common bearer builds** are:
  - hunter/stalker (30 runs);
  - survivalist/furnace (26);
  - forager/gardener (22);
  - caregiver/healer (11);
  - socialite/showrunner (11).

  The rest appear in 1 to 7 runs each, and none differs from the others clearly.

### How much the seed matters

On the panel, the policy explains most of the outcome:

| Outcome | Explained by the policy | Explained by the seed |
| --- | --- | --- |
| Days survived | 72% | 6% |
| Haven kept | 78% | 3% |
| Won | 68% | 4% |

That is mostly the gap between the reference family and everyone else. The reference family kept every Haven (64/64) and won 48 of 64. The others kept 11 of 96 and won none.

Once the strategy is roughly fixed, the seed matters much more:

- **Livelihood family (capable, maker, merchant, caregiver):**
  - the seed explains 41% of days survived and 41% of Havens kept;
  - the choice of livelihood explains 3% and 7%.
- **Reference family:**
  - the seed explains 29% of wins and 24% of days;
  - the choice of road explains 10% and 5%.
- **Holdout (64 seeds), capable alone:**
  - its median life is 79 days, but the middle 80% of seeds run from 61 to 124 days;
  - 2 of 64 seeds won and 6 kept the Haven.

The largest share in every family is seed and policy together, around 55-70%. The same seed played a little differently becomes a different game. That is normal for a roguelite: one changed choice reshuffles every later draw.

Within the seed, the landing site carries most of the weight. On the panel, 13 landings over 16 seeds explain 90% of the seed means' differences in days survived. On the holdout, 25 landings over 64 seeds explain 41%. Where you land is the seed's biggest lever.

### What ends runs

**Ends across the 160 panel runs:**

- 85 Havens lost: 80 scattered and 5 with no bearer left;
- 48 wins;
- 21 Table endings that lost the door (downgraded);
- 2 lone deaths;
- 4 still alive at day 150.

**By phase:**

- **Early (days 1-30).**
  - Runs almost never end here: 1 of 160.
  - Bearers die often, though: 118 deaths in 160 runs. The causes are fights in the wild (44), alien strangers (26), starvation (11), thirst (10), the night and sickness.
  - The succession carries the Haven on.
- **Mid (days 31-90).** This is where Havens are lost: 61 of 85.
  - In the 14 days before a Haven scatters, the deaths are fights in the wild (31), monsters (25), starvation (12), thirst (15 counting dehydration) and aliens (7).
  - It is a mix of losing fights and running dry, not one killer.
  - Of the panel runs that ended in the mid game, 25 were reference-family wins. reference-league wins by about day 82.
- **Late (days 91+).**
  - 24 more Havens scatter, with starvation and thirst leading.
  - The Table settles 44 runs: 23 won, 21 downgraded.

**Combat stops paying from wave 3.** The table covers the bearer's own fights on the panel. A fight counts as lost when it was lost or fled.

| Wave | Fights | Lost or fled | Bearer killed | Won | Loot tier per fight | Read |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 823 | 32% | 5% | 68% | 0.42 | baseline |
| 2 | 895 | 26% | 3% | 74% | 0.39 | safer, about the same reward |
| 3 | 929 | 72% | 8% | 27% | 0.19 | risk without reward |
| 4 | 1,871 | 76% | 5% | 15% | 0.10 | risk without reward (mean HP lost 69) |
| 5 | 970 | 77% | 4% | 10% | 0.08 | risk without reward |

The holdout shows the same shape: lost or fled is 50% / 46% / 80% / 83% at waves 1-4. The villagers' own field fights at waves 4-5 win 6-11% of the time.

Steve's rule is that combat is the risky choice unless you bring a build and a party. From wave 3 these bots' fights are high risk with *falling* reward. Two caveats:

- Reward here is only kills and loot drops. Wave progress, standing and trophies taken later are not counted.
- "Fled" includes the bots' own choice to run.

Both still point at the same question for design: what does a wave-3+ fight pay?

### The first-run player

`naive` plays only the play loop's surface, plus the offer and contest cards. It takes random plausible choices from what the screens show, with no game knowledge.

**Panel (16 seeds):**

- median life 60.5 days (p10 45, p90 68.5);
- 1 Haven kept, no wins.

**Holdout (64 seeds):**

- median life 55 days (p10 47, p90 68);
- no Haven kept, no wins;
- the first bearer died in the early game in 62 of 64 runs.

**What ends it:**

- Every run is a lost Haven: 33 scattered and 31 with no bearer left to carry on.
- Its bearers die mostly in fights in the wild: 296 of 502 bearer deaths on the holdout. Each run fights 24 times on average.
- The next biggest killers are dehydration (77), the night (25), contests (25), sickness (21) and starvation (18).

So **a newcomer who takes fights on a coin flip and drinks only when thirsty dies in the first month.** The Haven lasts about two months because successors carry it.

For comparison, the play-loop bot that knows what it is doing lives a median 72.5 days, and capable lives 89.5.

The newcomer reaches less of the game:

- 58 of 72 monsters, against 66-71 for the others;
- 36 of 44 contests;
- 10 of 16 stage beats;
- one god in 16 runs;
- no Table door.

## What these evals cannot establish

- **That a zero-reach item is dead.** A gap every bot shares looks the same. Open the code first.
- **That a pick causes the outcome.** A bot picks from its own state, so a flag is a lead for a forced-pick arm.
- **That 16 seeds can see small effects.** They cannot: the chance count is printed beside the flags.
- **What a person would do.** `naive` never learns across runs, so it is a floor, not a newcomer's experience.
- **The full reward of combat.** Only loot and kills are measured.
- **The phone's time settlement.** It is not exercised by any sim.

## Proof

- **`scripts/test-sim-value.js` (quick, 34 checks).** It proves:
  - the catalog comes from data, the ontology and source;
  - every read works on fixtures: coverage, within-policy comparison (Simpson), the landmark cut, the permutation null, seed/policy decomposition, phases, bearer deaths after `combat_end`, and wins counted as surviving;
  - the probe reads fights, loot, NPC casts, builds and a lost Haven;
  - a real run ends the same with and without the observer;
  - the first-run player stays on its surface, taps any offer, and plays real days with no errors.
- **12 instrument mutants** (`instruments-simvalue-*`, `instruments-naive-first-offer`) in `scripts/mutants.json`. All are killed by that test (`node scripts/mutation.js --only instruments-simvalue,instruments-naive`). The instruments area's files now include `scripts/lib/sim-value-lib.js` and `scripts/sim-value-probe.js`.
