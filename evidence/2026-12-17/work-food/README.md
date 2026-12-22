# Villager food from real work, refused food kept, bigger bins, fish by cause (w9, 2026-12-17)

Agent work on branch agent/w9. Steve 2026-12-17: "tie to work, but villagers
are pursuing different path with diffferent roles ... it should be tied to
reality." and "ver few things in this should be 'dice3 driven". The levers are
in docs/SURVIVAL-LEVERS.md (top section). Numbers were set on non-goal seeds
only.

## What changed

1. **Food from work** (commit 6b19aaf43, tuned in 12db63acb). The flat
   villagerDayProduction is replaced: a villager eats and gives what their
   day's trips brought home (forage, hunt, fish, a home cook's day), from the
   ground, the season, the prey or fish actually there, and their body and
   skill. There is a +/-10% spread inside those causes and no flat chance.
   Roles lean by path, job and temperament. Supporting fixes found by sim:
   - next job before dusk;
   - the nearest pantry piece (the crumb stop flagged fed villagers as
     starving and blocked healing);
   - a farther forage on thin ground.

   `WORKFOOD=0` restores the flat day.
2. **Surplus leak closed** (100900179). CAPDOOR is on by default. What a full
   pantry refuses goes into the villager's own store, and the rest is eaten.
   The ledger records only what the pantry took.
3. **Bigger bins** (ca1c4783e). The play loop's Haven screen has "Build bigger
   bins". Residents do it as their home chore, so it costs food-work time.
   Preserved food stays inside the fresh cap; the sim showed no reason to move
   it out (capLost 0 in every work-food arm).
4. **Fish by cause** (w14 broken-builds item 1, in 6b19aaf43). The fish duty
   no longer picks the species uniformly. What a fisher lands depends on:
   - the nearest water that holds fish;
   - their arms and skill;
   - the land and carry room;
   - the stock in that water. Big fish hold a smaller stock and regrow
     slower.

## Tuning: kcalPerPart (seeds 72001-72012, fixed landing, 100 days)

| Arm | Playloop lost / won | Capable lost / won |
|---|---|---|
| flat day (base) | 4 / 4 | 8 / 1 |
| 2600 | 10 / 0 | 10 / 0 |
| 2600 + nearest piece | 8 / 0 | 10 / 0 |
| 3400 | 10 / 0 | 9 / 1 |
| 3400 + fish + thin ground | 7 / 0 | 8 / 0 |
| 4200 | 5 / 1 | 4 / 2 |
| **5000 (chosen)** | **4 / 3** | **5 / 1** |
| 4200, targetDays 4 | 5 / 2 | 6 / 2 |
| 3400, targetDays 12 | 8 / 0 | 12 / 0 |

## Re-measure: seeds 71001-71024, 100 days, base (302942de7) vs final

Lost = villages lost; famine = scattered by hunger (mean day).

| Panel | Lost (base -> after) | Famine | Won | Bins built (runs) | capLost per run |
|---|---|---|---|---|---|
| fixed playloop | 7 -> 6 | 6 @92 -> 6 @97 | 6 -> 6 | 0 -> 21 | 258k -> 0 |
| fixed capable | 19 -> 7 | 19 @79 -> 6 @75 | 0 -> 1 | 0 -> 23 | 89k -> 0 |
| varied playloop | 4 -> **9** | 4 @77 -> 9 @86 | 8 -> **3** | 0 -> 19 | 202k -> 0 |
| varied capable | 13 -> 9 | 12 @75 -> 9 @75 | 0 -> 1 | 0 -> 22 | 22k -> 0 |

Production over need, mean pantry and residents alive, by game-day window
(base -> after):

| Panel | 1-20 | 21-40 | 41-60 | 61-80 | 81-100 |
|---|---|---|---|---|---|
| fixed playloop | 1.51/60k/11.8 -> 1.52/131k/11.5 | 1.50/146k/18.5 -> 1.41/320k/17.8 | 0.94/144k/25.2 -> 0.70/409k/23.9 | 0.81/88k/27.4 -> 0.72/341k/24.3 | 0.72/53k/28.5 -> 0.65/331k/22.3 |
| fixed capable | 1.49/57k/11.2 -> 1.62/121k/11.1 | 1.47/129k/11.1 -> 1.64/257k/11.0 | 0.96/80k/10.4 -> 1.08/283k/10.4 | 0.85/16k/9.8 -> 1.20/232k/9.8 | 0.71/11k/9.2 -> 1.01/219k/9.0 |
| varied playloop | 1.20/59k/11.8 -> 1.58/136k/11.3 | 1.06/149k/18.7 -> 1.04/220k/17.1 | 1.01/174k/25.2 -> 0.95/341k/23.1 | 0.89/159k/28.9 -> 0.86/314k/22.2 | 0.82/139k/30.7 -> 0.86/259k/22.8 |
| varied capable | 1.16/63k/11.0 -> 1.58/136k/11.1 | 1.06/124k/10.8 -> 1.10/201k/10.9 | 1.06/81k/10.3 -> 1.47/218k/10.1 | 0.97/34k/9.4 -> 1.62/229k/9.7 | 0.89/16k/8.6 -> 1.58/188k/9.7 |

Reading:
- Capable Havens are lost far less often, both fixed and varied.
- The play loop holds on fixed landing but regresses on varied landing
  (9 lost against 4, 3 won against 8).
- The play loop's winter production falls to 0.65-0.72 of need on fixed
  landing. Its village stops growing at about 22-24 people where the flat
  day reached 28-31.
- The mean pantry is high in every window, so the play-loop losses happen
  in runs that crash, not across the board. This is open.

## Fish (seeds 9411-9413, varied landing, 45 bot days)

`fish-9411-9413.txt.gz` holds the base lines (the fish total excludes the
flat production) and the final lines (`"Fish catch"` is the fish duty's
stockPantry source).

| Seed, region | Policy | Fish, base (share) | Fish, after (share of all food stocked) |
|---|---|---|---|
| 9411 south_asia | capable | 392k (0.89) | 558k (0.39) |
| 9411 south_asia | playloop | 415k (0.80) | 463k (0.22) |
| 9412 sa_amazon | capable | 198k (0.64) | 101k (0.08) |
| 9412 sa_amazon | playloop | 401k (0.81) | 121k (0.06) |
| 9413 eu_temperate | both | 0 | 0 |

In the Amazon, big fish (pirarucu, tambaqui) need arms and skill, and their
small stock is fished out. A bare-handed non-fisher lands nothing there; a
Fisherman lands about 10k kcal a day until the stock is gone. In South Asia,
small fish keep landing about 4,900 kcal a day for an ordinary fisher and
about 10,400 for a Fisherman.

## Goals (screen 16, confirm 64), tree 12db63acb (before the lean-season change)

`node scripts/goals-eval.js --par 8`. Four goals missed on the screen and
were met in the baseline. Three were not confirmed: food-solution-power
(playloop), abilities-make-or-break (capable), and the confirmation baseline
misses those too.

**gardens-worth-it slipped, confirmed for both policies.** It was met in 0%
of resamples.

| Policy | Garden kcal per work-day | Forage kcal per forage-day | Ratio (min 1.0) | Baseline ratio |
|---|---|---|---|---|
| capable (confirm) | 1,793 | 18,766 | 0.10 | 4.63 (forage 823) |
| playloop (confirm) | 3,345 | 11,546 | 0.29 | 2.75 (forage 848) |

The cause is item 1:
- A villager's forage trip now carries the food the flat day used to
  provide: kcalPerPart is 5,000 a part out, and the probe counts four parts
  as a day.
- The goal compares that with a garden work-day.
- Lowering kcalPerPart to meet the ratio starves the villages (see Tuning).
- The garden's yield per work-day sits in the garden lane.

Not resolved here. The threshold was not moved and no goal seed was used.

## Lean season (coordinator item from w5, commit after 12db63acb)

- **Before:** isLeanSeason compared the early-softened food value with a
  strict `<` against 0.85, and temperate winters were 0.85.
- **Now:** lean is the land's own season food (region x season) at or
  under leanBelow. Temperate winter food is 0.7 in eastern woodland,
  temperate Europe and east Asia.
- Tested by `scripts/test-lean-season.js`; mutants lean-season-* killed.

Lean days in game days 1-100 come from `lean/leancount.js`, which reads
region and season only, on seeds 71001-71024.

| Arm | Fixed: lean days (runs with any) | Varied: lean days (runs with any) |
|---|---|---|
| before | 0 (0/24) | 477 (9/24) |
| comparison only (winter 0.85) | 1440 (24/24) | 696 (12/24) |
| **comparison + winter 0.7 (chosen)** | 1440 (24/24) | 867 (15/24) |

Village losses on the same seeds (100 days; famine mean day; wins):

| Arm | Fixed playloop | Fixed capable | Varied playloop | Varied capable |
|---|---|---|---|---|
| not lean (final work-food tree) | 6 @97, won 6 | 7 @75, won 1 | 9 @86, won 3 | 9 @75, won 1 |
| comparison only | 11 @95, won 3 | 14 @86, won 2 | 8 @84, won 4 | 9 @79, won 1 |
| **comparison + winter 0.7** | 6 @85, won 7 | 16 @85, won 0 | 7 @87, won 5 | 9 @77, won 1 |

0.7 was chosen because it loses the fewest villages over all four panels
(38 against 42), and the play loop does as well as or better than the
not-lean tree. Capable on fixed landing loses 16 of 24, up from 7, though
still under the old flat-day base of 19. This is open.

A likely cause, not verified: capable's putByForWinter keeps one or two
cooks on the smoke racks while hardSeasonAhead holds, which is now the whole
60-day winter. With food from work, cooks on the racks bring no food in.

The lean panels' summaries are in `panels-summary.json.gz`
(lean1-*, lean2-*).

## Raw

Raw panels and logs stayed on D:/owtmp/w9 (arc/out, wf). Only the gzipped
summaries are here (`panels-summary.json.gz`).

## Real returns, and why villages starved at them (coordinator follow-up, 2026-12-17)

The coordinator's call on the gardens-worth-it slip: the threshold stays and
the garden goal stays; fix the cause. kcalPerPart 5,000 made a forage-day
about 18.8k kcal, several times what real foragers bring home.

### 1. Returns set from real rates, not by sim

| Data | Before | Now | Why |
|---|---|---|---|
| workFood.kcalPerPart | 5,000 | 1,300 | A forager works three parts of a day. On ordinary ground that is about 3,000-4,000 kcal brought home (measured: 2.6 parts, 2.3k-3.2k a gather trip). |
| workFood.fish.landKcalPerPart | 2,500 | 1,500 | The same ceiling for a day at the water. |
| workFood.waterCarryL | (the duty's ~12 L) | 20 | One person carries one 20 L container per water run. |
| workFood.walkOnParts | (none) | 0.5 | Walking on from a picked patch to the next costs half a part. |

Sources. These were first quoted from memory. They were checked on 2026-12-18. Marks: [V] verified in the source; [V2] verified at second hand (another paper quoting it); [U] not verified.
- Kaplan, Hill, Lancaster and Hurtado 2000, "A theory of human life history evolution", *Evolutionary Anthropology* 9(4):156-185, Table 2 p.162 [V].
  - Adult men produce 2,412-8,089 kcal a day across the forager groups, and women 916-4,397. This corrects the 3,000-7,000 quoted from memory.
  - Most food comes from adults aged 20-50 [U]: the paper's argument, but this figure was not checked.
- Marlowe 2010, *The Hadza*, p.120 [V2, via Kraft et al. 2021]: Hadza women forage about 4.1 hours a day and men about 6.1.
- Kelly 2013, *The Lifeways of Hunter-Gatherers*: Table 3-4 (p.54) lists return rates by resource [V that the table exists]. Its values are [U]. The return rates used instead are Simms 1985 (Great Basin) [V]: deer 17,971-31,450 kcal an hour, cattail root 128-267.
  - Temperate-winter plant returns near zero, and large game as lumpy and unreliable, are [U] as Kelly's words.
- Binford 2001, *Constructing Frames of Reference*: cited by others for stored food carrying cold seasons [V2]. The book was not read [U].
- A 20 L container is the standard water carry [U: a common jerrycan size, not from a source].

### 2. Why villages starved at real returns, and the people fixes

Diagnostics ran on seeds 72001-72006, fixed landing, 100 days, with the capable and playloop bots. Allocation was sampled each day-part.

Causes found:
- **Cooks on the racks all winter.**
  - The capable bot never released its winter cooks.
  - foodWorkPick kept put-by at full weight through the whole lean season.
  - Cooks were 17-33% of all villager-parts in the lean season, and they bring no food in.
  - This is the verified cause of capable fixed-landing losses going 7 -> 16 with the lean winter.
- **Water hauling.**
  - A water run was a drawn half-day or more, carrying the duty's ~12 L.
  - It took 10-17% of daylight.
- **The hall meal took a daylight part.** EAT took one or two daylight parts.
- **Guards brought nothing.** A guard walking out with a forager only watched (8-23% of parts brought no food).
- **Unarmed hunters.** They kept hunting at 100-600 kcal a part.
- **Picked-bare patches.** 40-62% of gather trips landed on bare ground (x0.3), while the ground two and three tiles out held 250-300 stock untouched. Three causes:
  - Foragers followed each other onto the same patch (115-178 trips shared a tile-day, out of 202-280).
  - Their memory of a patch was the pre-trip estimate, never what it actually gave.
  - The forage distance was a drawn 1-2 tiles. Forager-profile people were capped at 1, and the "thin ground" farther draw was clamped away by that cap.
- **Homebodies stayed home.** They were excluded from food trips even when the stores ran out.

The fixes are all people, with no new rolls:

| Fix | Where |
|---|---|
| Cooks put food by only while a hard season is still AHEAD. Each cook already at the racks halves the pull. The capable bot releases its winter cooks once the season arrives. | foodStore.js foodWorkPick; scripts/policies/capable.js putByForWinter |
| A water run takes one part per tile out and carries waterCarryL. | villager-objectives.js objPick WATER; objReturnEffect |
| The hall meal is one sitting at dusk or night; by daylight people work. | objPick EAT |
| A forager is out for the rest of the day. | objPick FORAGE partsLeft |
| As Haven runs short, side chores, visits, seeking, exploring and hauling give way (weight x max(0.15, 1 - need)). | objPick |
| Who guards a forager gathers alongside them, and brings their own catch home. A rally guard who heard a raid only guards. | objAskCompanion, objCommitGuardOffer; game.js npcNodeTravel |
| A person weighs each food role by what it has brought home per part (their own trips, else Haven's). | foodStore.js noteFoodReturn, foodReturnExpect, foodWorkPick |
| Walk on: a forager who finds a patch picked bare remembers it and walks on to a neighbouring patch that holds food. Only with none near do they scrape. | foodStore.js foodTripCatch |
| A forager remembers ground by what it actually gave, and that memory fades over six days as picked ground grows back. | foodTripCatch; villager-brain.js spatialScores |
| A forager does not follow fellows onto the patch they went to this morning. | spatialScores |
| Reach: a person walks for food as far as their own range, one tile more when the near ground is bare. A homebody goes out once Haven is half short. The departure distance is that reach (the old drawn distance is gone under work food). A hunter heads for ground where they saw game. | foodStore.js foodReach; objPick |

Tests: `scripts/test-food-labour.js` (26 claims) and `scripts/test-work-food.js` (40). Mutants killed: food-people-*, work-food-eat-by-day and work-food-water-half-day.

### Diagnostic arms (seeds 72001-72006, fixed, 100 days)

| Arm (each adds to the one above) | Capable: mean end day, villages lost of 6 | Playloop: mean end day, villages lost of 6 | Hunger streaks started, recovered (capable / playloop) |
|---|---|---|---|
| kcalPerPart 5,000 (the round's tip, for reference) | 83, 4 | 93, 2 | not measured |
| real returns only (kcalPerPart 1,300) | 36, 6 | 61, 5 | not measured |
| + returns learned, cooks only ahead of the season, a forager's day | 52, 6 | 55, 6 | 17, 0 / 25, 12 |
| + the evening meal, a hungry Haven drops side chores | 51, 6 | 59, 6 | 17, 5 / 16, 7 |
| + the water errand | 67, 4 | 66, 6 | 13, 2 / 21, 12 |
| + guards gather | 62, 5 | 57, 6 | 11, 3 / 16, 8 |
| + reach, honest ground memory | 81, 6 | 67, 6 | 11, 3 / 13, 2 |
| + spreading out, walking on | **102, 0** | **102, 1** | 6, 0 / 13, 9 |

The end day reads past 100 when the bot sleeps through its last day. Playloop runs that end at the Table are not counted as lost. Bare-patch gather trips fell from 40-62% to 14-26% (seeds 72001 and 72005, 40 days), and every one of the remaining bare-patch trips walked on.

### Hunger streaks (w13's measure)

A streak starts on a day the pantry holds under one day of food. It counts as recovered when the pantry reaches two days within 21 days.

On seeds 72001-72006 the final people fixes leave capable at 6 streaks, none recovered. Each streak is the 60-day lean winter itself: Havens live hand to mouth through it at 0.5-0.7 of need, and nobody dies of it. The play loop has 13 streaks, 9 of them recovered. These streaks come back when spring returns, which is past the 21-day window for a winter streak. Living through a lean winter on what the day brings is what real cold-season foragers without stores do (Binford 2001). The gap is the fall surplus. At real returns, fall production runs 1.1-1.2 times need, so the put-by reaches only 6-8 days before winter.

### 3. The garden, read the same way

Run: `garden-calibrate.js --scales 1,4,8`, with the ordinary garden (nobody casts). It used screening seeds only, 90 days, on the tree with real returns and the people fixes (the r7 snapshot).

| yieldScale | Capable: garden kcal per work-day / forage kcal per forage-day (ratio) | Playloop: same | Beds alive (mean) |
|---|---|---|---|
| 1 | 28 / 4,982 (0.006) | 66 / 3,885 (0.017) | 8.4 / 9.3 |
| 4 | 82 / 5,007 (0.016) | 226 / 3,889 (0.058) | 7.8 / 6.4 |
| 8 | 229 / 4,981 (0.046) | 422 / 3,894 (0.108) | 8.5 / 8.0 |

A forage-day now sits inside the real 3-6k range. Villages survive, and their beds stay alive: 8-9 per run, against 0.5-3 before the people fixes. Even so, a garden work-day returns 1-2% of a forage-day.

What real gardens return:
- **Kraft et al. 2021** ("The energetics of uniquely human subsistence strategies", *Science* 374, doi 10.1126/science.abf0130): horticulturalists get higher energy returns per hour than hunter-gatherers, for about the same time spent.
- **Bowles 2011** (*PNAS* 108:4760): early cereal cultivation was no more productive per hour than foraging.

So a tended plot returns roughly one to a few times foraging per hour of work over its cycle. On top of that, it stores: roots keep for months, and cassava keeps in the ground. The goal's 1.0 is the low end of that range.

Why the game falls short is in its data:
- A bed holds a few plants. A sweet-potato bed is 30 units x 130 kcal = 3,900 kcal per 100 days, which is 3-5 real plants or about 1.5 m². A cassava bed is 20 x 350 = 7,000 kcal per 270 days, which is one or two plants.
- A keeper's whole day is counted against 2-9 such beds.
- A real 100 m² plot of sweet potato gives about 200k kcal a season (2-3 kg/m², about 860 kcal/kg). That is roughly 50 times the game's bed. Berries are nearer 10 times (about 0.5 kg/m²).

Two realistic ways to close the gap. Both are garden-lane design calls (bed size against keeper labour), so neither was made here:
- **Beds the size of a real household plot.** That means a yieldScale of about 50 for roots and about 10 for berries. A per-profile scale would fit better than one number.
- **Tending a few beds takes part of a day.** The keeper would bring food or water the rest of the day. The goal's work-day count would then need a decision on how to count a part-day keeper.

yieldScale is unchanged at 1.

### 4. Seeds 71001-71024, 100 days: villages lost (famine + raid), and won

Losses are split as follows:
- **Raid:** three or more villagers killed by monsters, or more than 50k kcal pillaged, in the last 3 days before the loss.
- **Famine:** any other scattering.

The tool is `arc/lossy.js`, on the merged panels.

| Tree | Fixed playloop | Fixed capable | Varied playloop | Varied capable |
|---|---|---|---|---|
| flat day (302942de7) | 7 (5+2), won 6 | 19 (19+0), won 0 | 4 (2+2), won 8 | 13 (12+0, 1 other), won 0 |
| kcalPerPart 5,000 + lean winter (56875edfe) | 6 (4+2), won 7 | 16 (10+6), won 0 | 7 (5+2), won 5 | 9 (6+3), won 1 |
| real returns + people fixes (cfeccd4af, r8 snapshot) | 12 (10+2), won 1 | **4 (2+2)**, won 0 | 11 (8+3), won 5 | 9 (9+0), won 0 |
| + Haven judged by food brought (r9, playloop only) | 10 (8+2), won 2 | | | |

Production over need, mean pantry and residents alive, by game-day window (r8):

| Panel | 1-20 | 21-40 | 41-60 | 61-80 | 81-100 |
|---|---|---|---|---|---|
| fixed playloop | 1.20/90k/11 | 1.11/163k/13.2 | 0.70/264k/20 | 0.51/184k/19.7 | 0.41/122k/17 |
| fixed capable | 1.23/84k/10.9 | 1.17/133k/10.9 | 0.73/101k/10.4 | 0.60/26k/9.7 | 0.50/12k/9.5 |
| varied playloop | 1.27/104k/11.3 | 0.90/175k/14.6 | 0.68/232k/19.1 | 0.53/250k/20 | 0.55/262k/18.8 |
| varied capable | 1.31/100k/11 | 0.90/145k/10.9 | 0.89/90k/10 | 0.90/54k/9.6 | 0.71/51k/9.1 |

What this shows:
- **Capable.** Real returns with the people fixes lose the fewest capable Havens of any tree: 4 of 24 on fixed landing, against 16 with the lean winter at the inflated returns. Varied capable holds at 9.
- **The play loop is worse at real returns.** Its Havens took in 8-16 newcomers between days 33 and 49, on the eve of the 60-day lean winter. They went from 11-14 people to 20-30, then starved through the winter at 0.4-0.7 of need.
  - Newcomers are accepted from a card. The card judged the food by the flat expectation, so it always said "The pantry can carry one more."
  - At 6149eae0c the card reads the food actually brought and the winter stores, and the play-loop bot reads the card. On seeds 71003, 71013 and 71014 the population now holds at 10-16 instead of 25-30. Those three Havens are still lost in the winter, later (days 91-94).
  - The full panel was not re-run on 6149eae0c: the lead capped sims at 3 at a time, and goals-eval came first.
- **Open.** The play loop still makes only about half of what capable makes per resident in winter. Capable assigns duties; the play loop leaves villagers to their own picks. The fall put-by (6-8 days) is far short of a 60-day lean winter.

### 5. The two results the coordinator asked to explain

**Capable fixed-landing losses went 7 -> 16 with the lean winter.** The rack-cooks cause is verified:
- In the lean season, cooks on the smoke racks took 17-33% of all capable villager-parts.
- The bot's putByForWinter assigned cooks and never released them.
- foodWorkPick kept put-by at full weight through the whole 60-day season, not just ahead of it.
- Cooks bring no food in, so a Haven living hand to mouth lost a fifth to a third of its hands.
- The loss split confirms it: 10 famine and 6 raid, against 5 and 1.
- With the fix (and the other people fixes), fixed capable loses 4.

**Varied play loop got worse: 4 -> 9 lost, 8 -> 3 won (flat day vs kcalPerPart 5,000).** The losses split 2+2 -> 6+3 (famine+raid). There are two causes:
- **Famine rose from 2 to 6.**
  - The flat day fed every resident whatever the land held. Under it, varied play-loop Havens grew to 30-53 people.
  - Under food from work, the same Havens stopped at 21-33, then ran hand to mouth until they scattered.
  - Mostly this happened with no lean season at all. It was the labour causes in section 2, which grow with the population: more foragers piling onto the same few near patches, cooks and water.
- **Two of the raid losses hit Havens holding 690-704k kcal** (seeds 71006 and 71012). Haven raids grow with pantry wealth (havenGrowth.js raid rule). With CAPDOOR and the bins, stores no longer leak, so a rich Haven drew raids that overran it.
- Wins fell with the famines.
- At real returns with the people fixes (r8), varied play loop is 11 lost (8+3) and 5 won.

### 6. Leftover rolls turned into causes (8b58d82eb)

| Roll | Before | Now |
|---|---|---|
| Hunt-duty injury (game.js resolveOneAssignment 'hunt') | `Math.random() < max(0.03, 0.08-0.22 by temperament / competence)`, 10-30 health, whatever was hunted | `huntDutyWound` (characterGen.json workFood.huntWound). Only what the hunter closed with wounds: a dangerous animal (kill or miss), a big one of 10,000+ kcal cornered at the kill, never small game. Guard = competence x (1 + weapon) x stance (bold 0.8, cautious 1.25). Short of the threat, 10-30 health by how far short. |
| Wildlife regrowth (game.js simEcology) | a 30% coin flip for +1 per tile, species and day | three tenths of a young animal a day, carried on the tile (t.wildGrow) until a whole one shows. The mean is the same, and a lone animal can now grow. |

Proof: `scripts/test-rolls-to-causes.js` (15 claims, on the green list as quick). Mutants rolls-cause-* (5) were killed.

Not converted this round:
- The player's trap catch (game.js checkTraps, `trapChance` 0.4 x modifiers).
- The NPC snare line (villager-objectives.js, `R() < 0.4`) and the pit line (`R() < 0.18`).
- simEcology's natural-death (5%) and migration (10%) draws.

The reason: about 20 green-list tests pin the trap and snare behaviour (test-trapline-*, test-snare*, test-hunter-traps, test-structural-traps-proof, test-trap-balance and others). They need their own pass with the hunter lane. The forage distance draw and the forage trip length are already gone under work food (section 2).

A related people fix: the guard who walks out with a forager keeps the guard's purpose and carries the gather role, and brings their own catch home. A rally volunteer who heard a raid only guards.

### 7. Results on the final tip

**Tip.** The final tip is 34124d5cc on agent/w9. It merges garden-revamp-goals 2d83aa69b and holds every change above.

**Quick check** (`node scripts/check.js --quick --jobs 3`): 483 passed, 3 failed.
- The three failures also fail on garden-revamp-goals 2d83aa69b. All three are retained proofs whose inputs moved:
  - test-measurement-workflow;
  - test-measurement-proof-update;
  - test-phone-frame-proof.
- They need proof refreshes, which this round was not allowed to make.
- On the way to green:
  - mutants whose code moved were rewritten at the real call sites;
  - four fixtures were updated for work food or the regrowth change, each on purpose and with a comment in the test (dawn-materialize-honesty, retarget-gossip, person-trust re-pin, main67 seed-inherit);
  - mixed line endings in three source files were normalized.

**goals-eval** (screen 16, confirm 64, `--par 3`, 7,455 s):

| Goal | Screen | Confirm (64 seeds) | Verdict |
|---|---|---|---|
| gardens-worth-it (capable) | ratio 0.252 | 0.228 (garden 1,184 kcal per work-day; forage 5,200 per forage-day) | **SLIPPED (confirmed)** |
| gardens-worth-it (playloop) | 0.372 | 0.49 (garden 2,425; forage 4,951) | **SLIPPED (confirmed)** |
| food-limits (capable) | missed | met in 47.7% of resamples | not confirmed |
| food-solution-power (playloop) | missed | confirmation baseline not met either | not confirmed |
| abilities-make-or-break (capable) | missed | confirmation baseline not met either | not confirmed |
| run-length (capable) | missed | confirmation baseline not met either | not confirmed |

All other goals were met on the screen, or missed as they did in the baseline. The report is in `goals-r13-report.json.gz`.

**Why gardens-worth-it slips.** The forage side moved; the garden did not. In the confirmation baseline, gardens met the goal because a forage-day brought home only 823-876 kcal. That is a fifth of the low end of real adult forager returns. The garden then delivered 1,807-4,604 kcal per work-day.

At real return rates (section 1), a forage-day is 4,951-5,200 kcal. The garden delivers 1,184-2,425 kcal per work-day, about what it did before. The garden reached 1.0 only against a forage rate that was not realistic.

The fix belongs to the garden lane, and the coordinator ruled out moving the threshold or the goal. Section 3 gives two realistic ways:
- beds the size of a real household plot;
- tending as part of a day.
Both are design calls on bed size against keeper labour. Nothing in the garden was tuned here, and no goal seed was used to set a number.

### 8. Gardens from real rates (lead's follow-up, 2026-12-18)

The lead would not merge with gardens-worth-it slipped. The cause was in the garden data. Like forage, it was unrealistic. Steve's words, which the revamp follows:
- "Revamp garden entirely."
- "It seems like garden rows/number should upgrade with haven size."
- "IRL things take too long to grow so we need to account for that reality."
- "Gardens are only a little effective without a character who has invested in gardening abilities etc."
- "Gardens need to be worth it if they're going to take that long and require so much care."

What changed (src/data/gardening.json schema 2, gardenCultivation.js, the game.js garden actions and keeper duty, villager-brain.js keeper candidate):

| Part | Before | Now |
|---|---|---|
| A bed | an abstract plot; 2/4/6/9 by Haven tier | a 40 m2 household plot. Beds are the tier's, plus one for every 4 living residents, up to 12. |
| Yield | profile units x yieldScale (set by sim), x codex level; the keeper took 0.8 x competence x trust | kgM2 (real low-input fresh yield) x kcal per 100 g x 10 x 40 m2, then weeds, practices, dry spell and magic |
| Growth | calendar days, winter or not | growing-days by the season's warmth: hot/warm/mild 1, cool 0.5, cold/frozen 0. Tender crops die in the cold. The sow choice forecasts the ripe day through the seasons ahead. |
| Skill | none (the 0.8 x competence haircut) | practices, each its own cause: spacing x1.15 and seed x1.3 from whoever sowed; pest care x1.2 from whoever weeded; an unwatered dry spell costs up to half. They come from a farmer's or gardener's trade, or from 1/3/5/8 harvests brought in. A plain hand gets the plain low-input yield. |
| Labour | sow, tend and harvest 16 ticks each; tend every day; the keeper held at Haven every day | sow/weed/harvest are 42/22/36% of the crop's person-days per m2 (the player pays in time). Weeds come due 12-14 days after the last weeding. The keeper spends a day in the rows only when the beds have work; on other days they get food-work ads like anyone. |
| Storage | every garden harvest spoiled in 3 days in the store | a stored crop keeps keepDays (sweet potato 120, yam 180, temperate roots 30, taro 21), never less than the plant's own shelf life. Cassava and sunchoke wait in the ground while the store is full. A bed bigger than the pack: the player carries what fits, and the rest stays ripe for the next trip or the keeper. |
| Magic | Green Thumb/Whisper growth days and yield multipliers | unchanged (an alien ability; "Keep the whole game") |

What a bed gives (40 m2, weeded, from the data):

| Crop | Growing-days | kg/m2 | kcal/100 g | Plain bed kcal | Labour (person-days) | kcal per labour-day | Gardener's bed (spacing, seed, pests) | Keeps |
|---|---|---|---|---|---|---|---|---|
| Dandelion (shoots) | 35, again 21 | 0.25 | 35 | 3,500 | 0.40 | 8,750 | 6,279 | its own 2 days |
| Burdock | 105 | 1.0 | 72 | 28,800 | 1.20 | 24,000 | 51,667 | 30 days |
| Sunchoke | 150 | 1.0 | 73 | 29,200 | 1.20 | 24,333 | 52,385 | 30, or in the ground 120 |
| Groundnut | 365 | 0.6 | 90 | 21,600 | 1.20 | 18,000 | 38,750 | 30 days |
| Sweet potato (tender) | 120 | 0.7 | 86 | 24,080 | 1.70 | 14,165 | 43,200 | 120 days cured |
| Cassava (tender) | 270 | 0.82 | 160 | 52,480 | 0.68 | 77,176 | 94,149 | 3 days lifted, 365 in the ground |
| Taro (tender) | 240 | 0.69 | 112 | 30,912 | 1.40 | 22,080 | 55,456 | 21 days |
| Cushcush yam (tender) | 240 | 0.84 | 118 | 39,648 | 1.40 | 28,320 | 71,129 | 180 days |

A labour-day in a bed pays far more than a forage day (about 3,000-5,000 kcal). This is real: cultivation's hourly return beats foraging (Kraft 2021; Bowles 2011, below). Two limits keep gardens "only a little effective" without investment:
- Area. 5 plain burdock beds give about 144,000 kcal a season. A Haven of 14 eats about 28,000 kcal a day, so that is about 5 days of food.
- Time. Nothing ripens for months, and nothing grows in winter. A gardener's trade, harvests and green magic are what move it.

The labour figure counts only the bed's crop work. It leaves out land clearing (the 64-tick break-ground is separate), travel and processing, which Kraft's figures include.

Sources, with check status: [V] verified in the source; [V2] verified at second hand; [S] a secondary or extension source; [U] not verified.
- Plot size [V2]: home gardens average 61 m2 in Bangladesh and 20 m2 for promoted gardens in Chile (Marsh, FAO *Food, Nutrition and Agriculture* 22). Hanunoo swiddens are about 0.5 ha a family. 40 m2 is our choice inside that range.
- Yields:
  - FAOSTAT via Our World in Data [V]: sweet potato 12.6 t/ha (world) and 7.0 (Africa); cassava 8.2 (Africa); taro about 6.9; yam 8.4. We use these low-input figures.
  - Sunchoke 10-20 t/ha on poor soil, and burdock about 10 t/ha: extension sources [S].
  - Groundnut (Apios) 0.6 kg/m2: our estimate [U].
  - Greens 0.25 kg/m2 a cut: our estimate below amaranth's 11-28 t/ha over several cuts [S].
- Energy per 100 g, USDA SR [V]:
  - sweet potato 86, cassava 160, taro 112, yam 118, sunchoke 73, burdock 72;
  - strawberry 32, muscadine 57, lambsquarters 43, amaranth leaves 23.
- Maturity [V]: sweet potato about 4 months; cassava 6-18 months; taro 8-12 months. Burdock 90-120 days [S].
- Storage:
  - [V]: sweet potato cured up to a year (3-4 months in the tropics); cassava spoils within about 3 days once lifted and keeps up to 24 months in the ground; taro keeps 2-4 weeks at 20 C; yam keeps up to 6 months in a barn; sunchoke is left in the field over winter.
  - Temperate roots 30 days in a cool store: our estimate [U].
- Labour:
  - cassava 173-222 person-days/ha (Nweke, COSCA) [V2];
  - sweet potato 2,550 person-hours/ha (Nakano 2012) [V2];
  - yam 300-400 person-days/ha [U];
  - taro not found (we use 350, [U]);
  - burdock, sunchoke and groundnut 300 person-days/ha: our estimate [U].
  - The sow/weed/harvest shares come from cassava without land clearing: seedbed 41 + planting 32, weeding 38, harvest 62 person-days/ha (Nweke, *The Cassava Transformation*, Table 4) [V2].
- Weeds [V2]: season-long weeds cost sweet potato 65-88% and cassava about 70% (Cooper et al. 2024; Ekeleme et al. 2021). Our floor is 30% of the harvest, after 58 weedy growing-days. The 14-day grace is our estimate [U].
- Practices [V2]:
  - spacing +16% (cassava, Nwokoro 2021) and +10-20% (sweet potato, Liang 2023);
  - pest and disease losses of 12-82% (cassava mosaic) and up to 80-100% (sweet potato weevil);
  - clean planting material: 15.0 vs 2.7 t/ha for sweet potato (Namanda 2019);
  - drought costs cassava 59% (Orek 2020) and sweet potato 49% (Solis 2014).
  - Our factors are set below these ranges because the losses overlap.
  - Watering takes 0.0018 person-days per m2 per dry day. That is our estimate of carrying about 25 mm a week [U].
- Season growth rates (cool 0.5, cold 0): our estimate [U]. Most crops do not grow below about 5-10 C.
- Cultivation against foraging:
  - Kraft et al. 2021, *Science* 374:eabf0130 [V]: horticulture gave about 1.5-2x the daily and hourly returns; 2,162 vs 729 kcal an hour; 7,520 vs 3,061 kcal a day; 4.1 vs 4.5 hours a day.
  - Bowles 2011, *PNAS* 108(12):4760 [V]: early cultivation 1,041 kcal an hour against foraging 1,662.
  - The two disagree on whether early farming paid more an hour. Ours sits on Kraft's side for the bed's own labour, with all the waiting.

Diagnostic runs (goals-probe, non-goal seeds 71001-71003, 90 days, after the cool-season commit a7af2bb7a; the goal's own measure: garden kcal per garden work-day against forage kcal per forage-day):

| Landing, bot | Garden kcal | Work-days | Garden kcal/day | Forage kcal/day | Ratio | Harvests |
|---|---|---|---|---|---|---|
| fixed, capable | 0 | 3.7 | 0 | 5,020 | none | 0 |
| fixed, play loop | 176,009 | 11.5 | 15,291 | 4,719 | 3.24 | 21 |
| varied, capable | 7,000 | 3.5 | 2,000 | 4,616 | 0.43 | 2 |
| varied, play loop | 386,100 | 19.5 | 19,808 | 4,656 | 4.25 | 25 |

What this shows:
- The fixed landing is Ohio in mid-October: 40 cool days, then winter, and the runs end near day 90-125.
  - The capable bot breaks ground and sows late (days 77-91, in winter), so nothing ripens in the window. Its keeper never has work, so it has no keeper days.
  - Under real seasons that is the honest result: a garden sown in an Ohio October gives its food next spring.
- The play loop's harvests come from the player's Green Thumb casts. Magic growth days count in any season. The magic is unchanged, and it is the "invested" path Steve named.

### 9. goals-eval on the merged tip 92b11008c (screen 16 / confirm 64)

Command: `node scripts/goals-eval.js --par 3 --out D:/owtmp/w9/goals-r14` (4,540 s). The report is in `goals-r14-report.json.gz`. No thresholds, probe or goal seeds were changed.

gardens-worth-it is met for both policies on the screen:

| Policy | Garden kcal | Work-days | Garden kcal/day | Forage kcal/day | Ratio | Harvests | Beds lost to weeds | Green Thumb casts (player / keeper / other) |
|---|---|---|---|---|---|---|---|---|
| capable | 677,859 | 33.9 | 19,980 | 5,384 | 3.71 | 54 | 0 | 48 / 18 / 64 |
| play loop | 909,206 | 35.2 | 25,827 | 5,096 | 5.07 | 85 | 0 | 56 / 24 / 138 |

- Work-days are above the 20 floor for both policies, so tending now costs real labour.
- The casts column shows that much of the garden food in a 90-125 day window starting in an Ohio October comes from invested growing magic. The magic is unchanged. A plain sown bed in that window gives little until spring, which is the real rate.

Screen misses that were met in the baseline, and what the confirm (64 seeds) found:

| Goal (policy) | Screen | Confirm | Verdict |
|---|---|---|---|
| food-limits (capable) | missed | met, in 95.4% of resamples | not confirmed: met on the confirmation seeds |
| food-solution-power (play loop) | missed | missed; the confirmation baseline also misses | not confirmed |
| abilities-make-or-break (capable) | missed | missed; the confirmation baseline also misses | not confirmed |

No goal confirmed a slip.

Quick on 177db5874 (`node scripts/check.js --quick --jobs 3`): 501 passed, 3 failed. The 3 failures are the proof-freshness tests that also fail on the base: test-measurement-proof-update, test-measurement-workflow and test-phone-frame-proof. No proof was refreshed.

### 10. Seasons: garden magic, the greenhouse, hunt duty, pantry bins (w9 round, 2026-12-18)

Steve, verbatim: "Sims should vary. Garden magic is the only way to cultivate in winter. The game isn't supposed to take crazy long. Growing things without garden magic should be basically pointless. Greenhouse needed to grow in winter."

**What changed (agent/w9-seasons):**
- **Wild take.** A standing crop loses a tenth a day to birds, rodents and deer (gardening.json wild.takePerDay; gardenWildFactor). Garden magic's daily care covers the bed, so no wild take applies on those days. The take resets at sowing and harvest. The sow note forecasts it, so it stays honest.
- **Winter needs magic and glass.** In a cold or frozen season nothing grows without magic. Magic takes only on a bed under a glazed light (gardenMagicTakes, gardenUnderGlass). A light also keeps frost off the bed.
- **Greenhouse** (gardening.json greenhouse, new Haven content). It is built one light at a time. Each light covers one bed and takes:
  - 2 person-days, 6 wood and 2 rawhide;
  - or 4 oiled cloth instead of the rawhide;
  - or 12 fiber woven on the spot, which costs a day more.

  Haven roofs 1, 2, 3 or 4 beds by tier, plus one bed per 8 living residents. The garden keeper glazes on a garden day with nothing else due, and only when someone at Haven works garden magic. The player can glaze from the garden choices.
- **Sowing.** A resident sows only a crop that pays more per labour-day than a forage day (3,900 kcal), unless someone at Haven works garden magic.
- **Hunt duty from causes.** The animal is the commonest on the nearest prey tile. The old chance became stalk progress, carried from day to day, and a kill happens when the stalk is complete. There is no new roll.
- **The 0.8 efficiency comment** was stale; it now says what the code does.
- **fishing_line** has no craft path in the play loop, although the recipe exists (2 fiber + 1 stone). It is handed to w10 (fieldChoices.js) and w6 (the bot rule).
- **Pantry bins** (w14's finding). storageBuildWork (foodStore.js) and expandStorage (food.js) multiplied a cap that already held the Longhouse x1.25, so each tier compounded at x1.875. Each tier now multiplies Haven's stored cap once. Caps by bins tier with the Longhouse, seed 9401:

| Bins tier | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| before | 150,000 | 281,250 | 527,344 | 988,770 | 1,853,944 |
| after | 150,000 | 225,000 | 337,500 | 506,250 | 759,375 |

Saves that already stored an inflated cap are not repaired. Hoarder's Interest stays as a broken build.

**One bed, by season.** These numbers are kcal per person-day of the bed's own labour, against a forage day of 3,900. Each figure is the mean over 6 regions of the best crop for each sowing month; the minimum is in brackets. `plain` is no practices and no magic. `trade` is every practice learned. `magic1` and `magic3` are garden magic at levels 1 and 3.

The 30-day window shows what a bed returns inside the season it was sown in:

| Mode | cold | mild | hot | cool | warm |
|---|---|---|---|---|---|
| plain | 0 | 0 | 0 | 0 | 0 |
| trade | 0 | 0 | 0 | 0 | 0 |
| magic1, no glass | 285 (0) | 11,244 | 10,128 | 10,626 | 8,371 |
| magic1, under glass | 8,794 (7,970) | 11,244 | 10,128 | 11,168 | 8,371 |
| magic3, under glass | 43,198 | 42,423 | 39,477 | 43,198 | 34,649 |

The one cold figure without glass above 0 is a late-winter sowing that reaches spring.

Over a 120-day window, a bed sown in a season grows on into the next:

| Mode | cold | mild | hot | cool | warm | max |
|---|---|---|---|---|---|---|
| plain | 649 | 1,353 | 1,302 | 365 | 934 | 1,515 |
| trade | 1,164 | 2,081 | 1,977 | 656 | 558 | 2,718 |
| magic1, no glass | 12,648 | 12,716 | 12,706 | 11,609 | 8,224 | 15,791 |

By landing region over 120 days:

| Region | plain | trade | magic1 |
|---|---|---|---|
| sa_amazon | 1,515 | 2,718 | 14,055 |
| south_asia | 1,323 | 1,571 | 11,503 |
| africa_sahel_savanna | 1,012 | 575 | 8,410 |
| eastern woodlands, eu temperate, east asia | 872 each | 1,564 each | 12,933 each |

Without magic a bed never reaches 3,900 in any season or region (at best 0.70 of a forage day, with every practice learned). With magic it makes 2-11x a forage day in season. In winter, magic makes almost nothing without glass, and about 2.3x a forage day under glass.

**goals-eval** was run on f558ea4d4 (game cd496d703e8e1860): varied landing, screen 16 (2,678 s), then confirm 64 of the four screen slips (8,247 s), against w5's varied baselines with gardens-worth-it re-measured:

| Goal | Screen | Confirm (64 seeds) | Verdict |
|---|---|---|---|
| food-limits (capable) | hungryShare 0.201 | met in 97.1% of resamples | not confirmed |
| food-limits (playloop) | 0.124 | met in 97.1% | not confirmed |
| food-solution-power (playloop) | spearman -0.421 | -0.285; confirmation baseline not met either | not confirmed |
| run-length (capable) | meanEndDay 135.9 (8 runs) | 102.4 (64 runs), met | not confirmed |

There is no confirmed slip.

**Run length.** The base is w5's 3a01be35e, the same game source as this branch's base, on the same 64 confirmation seeds and long panel. Its mean last day is 113.4. This branch's is 102.4. The reference is 90.9. These changes shorten runs; they do not lengthen them.

**gardens-worth-it.** It is judged only on runs where garden magic was cast. It reads unknown below 8 such runs (the plan's minimum count). plainRatio is report-only.

| Panel | capable | playloop |
|---|---|---|
| screen 16 | unknown: 6 of 16 invested, ratio 1.179 | met: 12 of 16 invested, ratio 2.248 |
| the 64 confirmation seeds (the none-arm runs above, report only) | met: 25 of 64 invested, ratio 1.826 | met: 51 of 64 invested, ratio 3.313 |

In both panels, plainRatio is 0 for both policies. On the confirmation seeds, runs that land in winter and invest read ratio 3.19 (capable, 5 runs) and 4.38 (playloop, 11 runs).

The re-measured baseline entries, from each baseline's own reference runs:
- screen: capable unknown (6 of 16); playloop met, 2.087;
- confirm: capable met, 2.57 (24 of 64); playloop met, 1.897 (43 of 64).

**Files.** `seasons-r15.json.gz` holds the per-bed tables (every region and month) and both goals reports.
