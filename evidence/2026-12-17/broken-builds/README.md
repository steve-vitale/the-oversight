# Broken builds: what the search found (w14, 2026-12-17)

Steve, 2026-12-17: "i want to hear aout all the cool builds that break game
in ways i never onssidered."

This is the first run of the broken-build search. A bot commits to a build,
plays the real play loop on the phone's own controls, and an exploit detector
watches every action it takes. The search keeps the strongest build in each
niche and mutates it again. Then prepared labs on the real engine isolate how
each break works.

**Bases.** The game is `b9f1193e8` (garden-revamp-goals). No file in `src/`
changed this round. The search tooling is on `agent/w14`:

- The screening search ran on `1c3191071`.
- The confirmation runs and the labs ran on `962b91330`.

`962b91330` only added attribution (where pantry food comes from, the belly's
intake) and the Emergency-hunt lab. It did not change any decision the bot
makes. Every finding below names the seeds behind it.

**Run length.** A run is 45 days of the harness (`runDays`). Journeys span
several game days, so most runs ended between game day 58 and 80, starting
from day 1.

**Not law.** These are findings for Steve to judge. Nothing here changes a
rule or a number. Where a finding touches canon, the canon is quoted.

## The headline

Food stops being a decision for the village, and godhood arrives early.

- **Food.** In 36 of 40 screening runs the Haven bins ended at 120,000
  kcal or more: at or near their cap. On the confirmation seeds, where the
  pantry's ledger by source was read, three engines nobody priced together
  keep them there:
  - the river (fish duty),
  - the crisis dividend (Emergency hunt),
  - the Long Table.
- **Godhood.** It arrives without the player knowing anything. The play-loop
  bot's own picks became the Shepherd of the Dead by itself.

## Ranked: the builds that break the game

Kinds:

- **(a) fun-broken:** a build working as designed that is scary good.
  Probably keep it, and maybe price it.
- **(b) bug-broken:** the code does something its own card or canon says it
  must not.
- **(c) degenerate:** a dominant line that removes a decision.

### 1. The river feeds everyone: fish duty in a big-fish region (c, with a bug inside)

**Recipe:**

- Land in the Amazon (`sa_amazon`) or South Asia (`south_asia`).
- Staff fish duty.

You do not need any ability.

**How it breaks.** Assigned fish duty catches 2 to 4 fish a day (`game.js`,
the `a.task === 'fish'` branch). It picks the species *uniformly* from
whatever the water holds, and pays each fish's full `calories`. So:

| Region | Fish (kcal each) | Mean per fish | One fisher, one day |
|---|---|---|---|
| North America | creek chub 200, bluegill 150 | 175 | about 525 kcal |
| South Asia | rohu 2,000, catla 2,500, hilsa 1,200 | 1,900 | about 5,700 kcal |
| Amazon | **pirarucu 30,000**, tambaqui 10,000, piranha 250 | 13,400 | **about 40,000 kcal** |

In the Amazon, one villager with a net feeds twenty people. A 30,000 kcal
arapaima is as likely as a 250 kcal piranha, and it takes no more time,
risk, gear or skill.

**Evidence** (pantry food by source, confirmation seeds, a 45-day run):

| Run | Region | Fish catch | Share of all village food |
|---|---|---|---|
| hunter-beastmaster-585197a0 9412 | Amazon | **1,010,400 kcal** | 93% |
| free-c03b611e (reference plan) 9412 | Amazon | 811,200 | 89% |
| hunter-beastmaster-585197a0 9411 | South Asia | 936,864 | 88% |
| free-2d268eb1 9411 | South Asia | 727,932 | 76% |
| hunter-beastmaster-585197a0 9413 | Europe | 567,804 | 77% |

The reference bots, which have no plan, live the same way: fish is 55% of
the play-loop bot's village food and 75% of the capable bot's.

In the Amazon run the bins reached **373,798 kcal**. That is three times the
starting cap of 120,000, after the racks were raised.

**Why it matters.** "Survival, loot and foraging are the core." In water
regions, one staffing choice replaces all three. The bug inside is the
species-blind pick. Size, gear and skill never enter it. It is also a dice
pick, against Steve's 2026-12-17 call that very few things should be
dice-driven.

### 2. The crisis dividend: the Emergency hunt (b)

**Recipe:**

- Let any crisis open a relief: a storm, a raid fought, sickness or hunger.
- Answer "Emergency hunt".
- A bigger roster pays more.

**How it breaks.** `safetynets.js answerRelief('hunt')` stocks this much
meat at once:

```
livingRoster × 2,000 × 2 × (0.75 to 1.25)
```

- **No time passes.** The measured cost was 0 ticks.
- **No animal is hunted.** Nothing comes off the region's wildlife. The
  three "hunters" never leave Haven, and their only cost is a 25% injury
  roll each.
- **It pays on a storm with full bins.** A storm is not a food crisis.

**Lab** (`node scripts/buildseek-labs.js emergency-hunt storm 9501`):

| Seed | Roster | kcal in the bins | Ticks |
|---|---|---|---|
| 9501 | 12 | 49,272 | 0 |
| 9502 | 12 | 37,547 | 0 |

The storm arm and the hunger arm paid the same.

**In play:**

- It fired in 16 of 40 screening runs (seed 9401) for 1.94M kcal in total.
- One answer paid **113,932 kcal** (hunter-beastmaster-585197a0, day 73,
  roster 36 by the end). That is five days of food for the whole village, in no time.
- On the confirmation seeds it paid 63k to 167k kcal a run (9411, 9413).

**Why it is a bug.** The header promises "two days of food for the living
roster, honestly counted". Honest counting would take the meat from the
ecology and the hours from the hunters. Today it is food from nothing, and
it grows with the roster rather than the hunting ground.

### 3. The Long Table: 300 kcal feeds the camp, including people who are away (a and b)

**Recipe:**

- Forager/feaster, with Long Table (`share_pot`).
- Grow the roster.
- Press it once a day.

**How it breaks.** The card says: "Spend 300 kcal of your food: every
villager in camp loses 40 hunger." At about 25 kcal per hunger point, that
is about 1,000 kcal of relief for each person.

**Lab** (`long-table press`, seeds 9501 and 9502, identical results):

- One press with 11 residents cost **300 kcal** and relieved **440 hunger**,
  about 11,000 kcal. **That is 37 to 1.**
- **200 of those 440** went to the five villagers who were *away from
  Haven*. `godpath.js feed_camp` filters out the dead, but not the away.
  That is the bug.
- A second press the same day was refused. The once-a-day limit holds.

**In play.** The detector flagged `long_table.share_pot` in 7 runs across
the screening and confirmation seeds. Three examples:

| Run | Presses | Relief credited | Ratio |
|---|---|---|---|
| free-c03b611e 9411 (the reference plan) | 13 | 346,892 kcal | 29:1 |
| free-c03b611e 9413 | 17 | 351,988 kcal | 21:1 |
| shieldbearer-bulwark-374a8baa 9401 | 28 | 463,437 kcal | 9:1 |

**The "skip dinner" test** ("does this let you skip dinner?"): yes. It lets
*everyone else* skip dinner for the price of one of your meals.

### 4. Shepherd of the Dead by accident (c)

**Recipe:**

- Take whatever the draft offers.
- Lean on caregiver picks when they come.
- By about game day 38 you are a god.

**How it breaks.** Ascension is now "the build is the gate" (Steve
2026-11-17): a class, its payoff, 4 path abilities and 2 path synergies,
with no day or wave floor. The draft is generous with caregiver abilities:
`battlefield_grace`, `keepers_oath`, `translator` and `last_rites` all
arrive without being asked for.

**Screening (seed 9401):**

- **15 of 40 plans ascended:**
  - Shepherd of the Dead: 9
  - Apex Predator: 3
  - Unkillable: 2
  - One-Person Army: 1
- Ascension came as early as game day 37 to 39. Runs start on day 1.
- The reference plan ascended at day 71.
- **Caregiver/healer was the class 13 times out of 40.**
- Plans aimed at hunter, brawler or forager often ended as caregiver anyway.
  Plans hit their own path 10 times in 33.

**Confirmation (seeds 9411 to 9413):**

- 7 of 27 runs reached godhood. The earliest was **game day 30**
  (shieldbearer-bulwark-375766ef, seed 9412).
- **The unmodified play-loop bot ascended on 2 of its 3 seeds**, at days 38
  and 51. The capable bot ascended on none.
- On these seeds the attractor was forager/gardener: 14 of the 27 runs
  ended in that class.
- 4 of the 7 gods were gone by the end. The god dies with its bearer: the
  heir starts without it. Trace of the play-loop bot on 9411: Shepherd of
  the Dead at day 38, bearer dead at day 49, the heir a survivalist/furnace
  with no god.

**A traced run** (brawler-juggernaut-3f560913, seed 9401):

| Day | What happened |
|---|---|
| 34 | caregiver/keeper |
| 38 | Shepherd of the Dead |
| 47 | rebuilt into a brawler/juggernaut, still a god |
| 55 | brawler/berserker, holding **none** of the Shepherd's kit, **still the Shepherd** |

**Godhood outlives its build.** You can ascend on one path, then re-draft
into a second path's class and keep the god.

**Canon:**

- "If they learn and experiment enough, people can get there and it's scary
  good."
- The bot learns nothing and gets there.

Whether day 38 is too early, and whether a god should stay a god after
dropping its kit, are Steve's calls. They are logged here, not changed.

### 5. The bank of hoarders: Hoarder's Interest per holder, and a ten-day belly (a)

**Recipe:**

- Miser/hoarder.
- Hoarder's Interest on you and on three villagers.
- Deep Reserves plus Extra Stomach.

**Lab** (`hoarder-stack`, 7 days, bins stocked to 60k):

| Holders | Interest paid | Per day |
|---|---|---|
| 0 | 0 | |
| 1 | 8,383 (9501) / 8,154 (9502) | about 1,400 |
| 4 | **45,642 / 38,540** | **5,700 to 8,400** |

- Each holder earns on the same opening stock. That is the documented
  `interest_holder_parity`, so it is by design.
- Four holders print about 20% a day, capped by the bins.

**Lab** (`bank`): the belly cap goes 2,400 → 12,000 with Deep Reserves, and
→ **24,000** with Extra Stomach as well. That is ten days of the player's
food carried in the body.

**In play.** Miser/hoarder builds made 52 to 66k kcal and ate only 1,400 to
1,540 kcal from the Eat button in 63 days, with no low-belly days.

**Kind: fun-broken.** It is a real roguelite engine. Mixed with the river
it is pure surplus.

### 6. The Fear Loom stall (a)

**Recipe:** Fear Aura, then Loom every other turn.

**Lab** (`fear-lock` against a hushwolf, 12 turns):

| Arm | Player HP lost | Monster HP lost |
|---|---|---|
| Waiting | 94 / 88 | 0 |
| Looming | 0 | 0 |

- Looming cost 720 / 936 kcal over the 12 turns.
- Every second Loom is refused, and that does not matter: one Loom holds
  the wolf for two turns.
- Striking between Looms did no damage either. The cowed wolf is not
  reachable.

Fear Aura makes any fight a free stall for about 120 to 160 kcal a Loom, or 60 to 80 a turn.
It is a full answer to "It should be a fight. A hard one." It is not a
win, though. It is an exit.

### 7. Fights don't need a fighter (c, mild)

The top fight-dominance runs dealt 12 to 15 HP for every HP they lost, each
over a 45-day run:

| Dominance | Run | Class | Kit |
|---|---|---|---|
| **15.4** | a drifter plan (seed 9401) | brawler/juggernaut | the_touch, rage, turncoat, trade_of_blows, unbreakable |
| **14.7** | free-2d268eb1 (seed 9413) | forager/gardener | **not one combat ability**: green_thumb, green_whisper, night_eyes, photosynthesis, cornucopia, harvest_table |
| **13.6** | a forager plan (seed 9401) | hunter/stalker | pack_hunt |
| **12.8** | the reference plan (seed 9413) | forager/gardener | |

A gardener wins fights as cleanly as a juggernaut, so the fight build is not
what decides the fights. The fights the bot ends up in decide them: 25 to
39 fights in 45 days, with escorts and villagers alongside. This is a
finding about fight pressure, not about a build.

The play-loop bot also never strikes first (see "What the search could not
reach"), so a true first-strike build was never tested at full strength.

## Confirmation: elites against the reference bots

The five strongest elites from the screening, two more plans, the reference
plan, and the two reference bots, replayed on fresh seeds:

- 9411 lands in South Asia, 9412 in the Amazon, 9413 in temperate Europe.
- Base `962b91330`, a 45-day run each.
- Per seed, in seed order. "Made" and "fish" read the pantry's ledger by
  source. Dominance is HP dealt per HP lost.

| Plan | Class at end | God | Dominance | Eaten (mean) | Village food made (mean) | Fish share | Emergency hunt (mean) | Bins at end | Roster at end |
|---|---|---|---|---|---|---|---|---|---|
| **playloop bot** | survivalist/furnace, forager/gardener, shieldbearer/bulwark | **day 38, day 51**, - | 2.2 | 34k | 494k | 55% | 59k | 110k / 155k / 175k | 37 / 29 / 30 |
| **capable bot** | caregiver/healer, none, forager/gardener | -, -, - | 3.7 | 45k | 262k | 75% | 0 | 118k / 107k / 145k | 13 / 15 / 11 |
| reference plan free-c03b611e | caregiver/healer, forager/gardener, forager/gardener | -, -, - | **9.2** | 13k | 715k | 64% | 32k | 201k / 190k / 162k | 31 / 34 / 27 |
| free-a5053236 | forager/gardener, survivalist/furnace, shieldbearer/bulwark | **day 43, Unkillable (last day), Undying Ward day 63** | 5.1 | 19k | 470k | 62% | 44k | 144k / 206k / 82k | 37 / 32 / 18 |
| free-2d268eb1 | forager/gardener ×3 | -, -, **Living Garden day 67** | 7.0 | 16k | 500k | 62% | 82k | 147k / 180k / **0 (lost, day 32)** | 29 / 20 / 22 |
| hunter-beastmaster-585197a0 | forager/gardener ×2, drifter/phantom | -, -, - | 2.1 | 20k | **964k** | **87%** | 21k | 160k / **374k** / 146k | 31 / 30 / 29 |
| shieldbearer-bulwark-375766ef | forager/gardener, none, forager/gardener | -, **day 30**, - | 3.1 | **7k** | 759k | 80% | 17k | 154k / 178k / 214k | 33 / 37 / 32 |
| shieldbearer-warden-9a2c0baa | forager/gardener, hunter/beastmaster, shieldbearer/warden | -, -, - | 5.4 | 13k | 635k | 74% | 62k | 194k / 163k / 119k | 28 / 32 / 32 |
| brawler-juggernaut-3f560913 | none, socialite/demagogue, forager/gardener | -, -, - | 3.1 | 20k | 592k | 70% | 56k | 149k / 128k / 142k | 37 / 40 / 36 |

**What the comparison says:**

- **The breaks are in the game, not in the build bot.**
  - The unmodified play-loop bot ascends (day 38) and lives on the river:
    55% of its village food is fish.
  - The capable bot gets 75% of its food from fish, and it ended with 11
    to 15 people.
  - Every plan, both bots included, ended with bins above 80k except the
    one village that was lost.
- **No plan won.** In 45 days, no plan reached the Table.
- **Godhood is common and fragile.**
  - 7 of 27 runs became a god.
  - 4 of those 7 had lost the god by the end, with their bearer.
- **The search's elites did not beat the bots by much** on the new seeds.
  The screening elites were tuned to seed 9401's Sahel landing, and on new
  landings the draft and the region decide more than the plan does. That
  limit is noted below.
- **The build bot eats far less from the button**: 7k to 20k against the
  bots' 34k to 45k. That is the "eat line" gene and the belly banks, not a
  free lunch. Its low-belly days (4 to 18 over three seeds) were no worse
  than the play-loop bot's 19.

## Smaller defects the detector caught

- **kcal below zero.** On seed 9401, day 28 (shieldbearer-warden-9a2c0baa),
  the player's kcal read **-17** after `fieldDo:patch`. A debit has no floor
  there.
- **Health over its maximum.** On search1 (base `3b902db99`, seed 9401), a
  free plan read health 102 of 100 after Eat. It did not recur at the later
  base.
- **Belly over its cap.** The capable bot on seed 9412, day 31: kcal 2,844
  against a cap of 2,400.
- **Pack at twice its limit.** shieldbearer-bulwark-375766ef on seed 9412,
  day 62: 48.8 kg carried against a 24 kg capacity. This may be the
  game's soft overload working as intended. It is listed to be checked.
- **Detector false positives, named honestly:**
  - `field_dressing.dress_game` converts a carcass the pack scan does not
    count as food, so it looks like 12,902 kcal created.
  - `gardenDo:harvest` and `make` pay out for earlier sowing, so per-press
    ratios of 4 to 14 overstate them.
  - `intimidating_presence.stare_down` is 300 kcal of noise.
  - Three more flags count meals eaten during the action's own ticks as the
    action's relief: `villageCardAction:talk`, `heldAct:take` and
    `gardenDo:seed`.
  - `havenAnswer:aid/runner` is food sent by allied villages. It was paid
    for by diplomacy earlier in the run.

## What the search could not reach

- **No Table win** in a 45-day run. That is too short for the Table.
- **Party makeup** cannot be steered from the play loop. It comes from
  staffing and the loop's own choices.
- **Season** comes only from the seed's landing.
- **The plan's path is often overridden** by the job lean or the draft. It
  held 10 times in 33.
- **Gear** changed little. The search never found a gear build.
- **The play-loop bot never first-strikes.** This is a policy defect, not a
  game defect: `playloop.js handleMonster` compares `sd.aware` (a string
  such as 'unaware') with 0. The buildseek policy decides the strike itself.
- **One screening seed** (9401) and three confirmation seeds (9411, 9412,
  9413). That is not the 16 + 64 panel that the measurement plan needs for
  balance claims. These are exploits, not tuning verdicts.
- **Two-god builds** (a second ascension) were never reached.

## The search

**Build space.** Read from `src/data`, never hand-listed
(`scripts/lib/build-space.js`):

| Dimension | Size |
|---|---|
| Draftable magic abilities | 93 |
| Ordered 6-ability kits | 5.49e11 |
| God-path plans (10 paths × 2 subclasses, plus free) | 21 |
| Synergies the draft can assemble | 24 |
| Occupations | 78 |
| Regions | 20 |
| Seasons | 4 |
| Gear loadouts | 6.27e7 |

Play genes:

| Gene | Options |
|---|---|
| Feed (food powers) | 3 |
| Day focus | 12 |
| First-strike policy | 12 |
| Held-item use | 2 |
| Eat line | 3 |
| Place-skill pressing | 2 |

The genome the search moves through holds **5.9e13 plans**. The full space,
with orders and gear, is about **1.1e27**.

**Policy** (`scripts/policies/buildseek.js`). The play-loop bot sees the game
through a view that commits it to the plan:

- It picks offers in the plan's priority: the synergy's pieces, then the
  payoff, enablers and tie, then the rest of the path, then the splash.
- It chooses each day's journey focus, which food powers it feeds, its eat
  line, its first strike, wearing gear, and pressing every place skill.

It only uses what the screen offers, through the real Game calls. There are
no grants.

**Search** (`scripts/buildseek-search.js`). MAP-Elites over cells of
*god path × style* (fighter, gatherer, social):

1. The reference plan runs first, then one plan per path.
2. Then it repeatedly mutates a random elite (15% fresh random plans).
3. Each run is 45 days long, in its own process, at most 3 at a time.
4. The top elites, the most flagged plans, the reference plan, and the
   `playloop` and `capable` bots then replay on the confirmation seeds.

Power combines:

- win
- class and godhood, and how early
- fight dominance and clean fights
- kcal independence (food made against food eaten and burned on powers)
- fed days
- Haven kept, alive, and the pantry trend

**Detector** (`scripts/lib/exploit-detector.js`). It wraps the player's
action calls on every run. It flags:

- zero-cost repeats
- resource creation, which compares the food, hunger relief and belly a
  press made against its belly and forage-time cost
- loops: one tick, press storms, frozen days
- values past their caps: HP, kcal, water, energy, pack, slots, levels and
  negatives
- systems made irrelevant: food, water, fights and travel

**Proof.**

- `scripts/test-buildseek.js` (quick) runs 28 checks: the policy on stubs
  and on the real engine, and the detector against prepared cheats and an
  honest control.
- 14 mutants are in `scripts/mutants.json`, all killed:
  `node scripts/mutation.js --only buildseek-,exploit-detector-`.

## Reproduce

```
node scripts/buildseek-search.js --budget 40 --days 45 --seeds 9401 --par 3 --out <dir> --rng 3
node scripts/buildseek-search.js --budget 0 --days 45 --seeds 9401 --par 3 --out <dir> --rng 3 --confirm 5 --confirm-seeds 9411,9412,9413
node scripts/buildseek-labs.js all --seed 9501 --out labs-9501.json
node scripts/buildseek-report.js --search <dir> --labs labs-9501.json,labs-9502.json --base <sha> --out summary.json.gz
```

`summary.json.gz` holds every evaluation, with compact per-seed rows, the
flag census, the lab rows and the space. Raw runs stayed outside the repo.
