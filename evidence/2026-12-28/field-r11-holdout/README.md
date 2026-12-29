# Field lane, round 11: the holdout for C18-C22, the C20 garden ablation, two traces

Lane: field (agent/goal-field). The commits under test, cumulative, one arm each:

| arm | commit | change |
|---|---|---|
| a | 9538d80a26 | base (the storage reword, words only) |
| b | 384260b6fd | C20 cleaning a kill is one rule for everyone |
| c | 3f1bbf4867 | C21 unboiled water at 0.10 a litre |
| d | ce9eec01ca | C22 tribute as sent, and C18 everyone starts new (C22 and C18 are measured together) |
| e | 44bb016024 | C19 the feast buff is part of the next fight |

How: each arm was a git archive of its commit plus the read-only observers
(goals-probe.js with food-ledger-obs, meal-why, garden-obs, surplus-obs).
`SEED=<s> POLICY=playloop DAYS=90 ARM=none SIM_LANDING=varied node scripts/goals-probe.js`,
seeds 73001-73064 (fresh; none of 5001-5016, 50101-50164 or 27001-27016),
at most 6 processes, under SIM-QUEUE lines 1 and 6. Raw output is outside the repo
(D:/owtmp/goal/field-out/r11). summary.json.gz holds every run's outcome, food,
resident and task figures for all five arms, the ablation, and both traces.

## Step by step (64 seeds each)

| metric | a | b (C20) | c (C21) | d (C22+C18) | e (C19) |
|---|---|---|---|---|---|
| won | 50 | 47 | 42 | 50 | 49 |
| deaths | 161 | 170 | 170 | 154 | 148 |
| hungry person-days | 10126 | 9944 | 10469 | 9671 | 9903 |
| resident-days | 83336 | 80528 | 84532 | 73455 | 73659 |
| given through Feed it (kcal; surplus-obs fed, offered only from plenty) | 22.0M | 18.0M | 18.7M | 15.8M | 15.8M |
| pantry at the end | 34.8M | 27.3M | 28.1M | 28.2M | 27.4M |
| joins / leaves | 1176/348 | 1106/319 | 1143/329 | 1058/297 | 1060/301 |
| levels per villager | 4.85 | 4.74 | 4.86 | 4.55 | 4.56 |

Over the whole round, a to e: wins 50 to 49, deaths 161 to 148. Resident-days
fall 12%, Feed it gives 28% less and levels per villager fall 4.85 to 4.56.
(An earlier wording of this note called the Feed it figure "food eaten"; it is
not: food in per resident-day is 4165, 3961, 3925, 3959, 3941.) Broken down by
step, from these runs:

| step | run-days | resident-days | mean size (res-days a run-day) | mean size days 1-60 (runs of 60+ days) | food in per res-day | joins (migrants/named/kin/pets) | joins a run-day | leaves | deaths | levels per 30 villager-days | plenty days |
|---|---|---|---|---|---|---|---|---|---|---|---|
| a base | 4490 | 83336 | 18.56 | 17.98 | 4165 | 1176 (284/239/415/238) | 0.262 | 348 | 161 | 3.21 | 2199 |
| b C20 | 4538 | 80528 | 17.75 | 17.00 | 3961 | 1106 (268/260/378/200) | 0.244 | 319 | 170 | 3.13 | 2058 |
| c C21 | 4676 | 84532 | 18.08 | 16.86 | 3925 | 1143 (268/256/410/209) | 0.244 | 329 | 170 | 3.12 | 2083 |
| d C22+C18 | 4195 | 73455 | 17.51 | 17.00 | 3959 | 1058 (248/250/369/191) | 0.252 | 297 | 154 | 3.20 | 1933 |
| e C19 | 4237 | 73659 | 17.38 | 16.63 | 3941 | 1060 (252/250/380/178) | 0.252 | 301 | 148 | 3.20 | 1960 |

- C20 is the one step where Haven is smaller at the same run length (-4 to -5%):
  fewer arrivals (joins a run-day -7%; kin -37, pets -38, migrants -16), not
  more leaving (-29) or deaths (+9). The arrivals that follow plenty fall with
  the food (plenty days -6%, food in a resident-day -5%, garden -29.9M). Steve's
  rule says nothing that would shrink the garden, so it is not called intended.
  The test is SIM-QUEUE line 18: the base and C20 roots under the new glaze bot.
- C22+C18's fall in resident-days and levels per villager is run length: 8 more
  wins, sooner (median win day 66 to 62), and the two scatterings. Per day,
  Haven's size, arrivals, food and levelling are unchanged. The scatterings
  follow from Steve's rule as written (C18 below).

The tables with every metric and each seed whose outcome moved are below.

What each step did, read from the runs:

- **C20 (a to b).** Food in moved by source: garden -29.9M, meat +2.29M,
  fish +1.39M, counter +0.39M. Fish stay as they are (the lead). The garden
  loss is not the plenty throttle (days it engaged 1519 to 1330) and not
  villagers valuing hunts over the garden (hunt days moved t 1.3, uncorrelated
  with the garden loss). It goes with the bearer's garden work (r 0.5). The
  ablation below takes it apart.
- **C21 (b to c).** The five lost wins are all runs that lived to day 90
  without winning (73021, 73026, 73033, 73060, 73063: W to L90); deaths are
  unchanged (170) and Feed it gave more. It is slower progress, not more danger.
  Left as the run judged it, Steve's "about 0.10, judged by a run".
- **C22 + C18 (c to d).** Wins 42 to 50, deaths 170 to 154. Two runs now end
  early with the scattering: 73045 (day 9) and 73057 (day 8). See the C18
  trace.
- **C19 (d to e).** Neutral: wins 50 to 49, deaths 154 to 148, 13 seeds'
  outcomes moved both ways, feasts 363 to 366.

## The C18 early scattering (12-day pantry trace, seeds 73045 and 73057, arms c and d)

Each dawn: Haven's pantry, residents, empty-pantry nights, and the bearer's
hall meal the night before (bearerMealBurn).

| seed | | day 2 | 4 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|
| 73045 c | pantry / empty nights | 27560 | 16500 | 8100 | 7050 | 2100 | 0 / 1 | 0 / 2 | 2736 / 0 |
| 73045 d | pantry / empty nights | 26060 | 14700 | 4800 | 3000 | 0 / 1 | 0 / 2 | scattered | |
| 73057 c | pantry / empty nights (11 people from day 5) | 26760 | 11580 | 1760 | 0 / 1 | 500 / 0 | 3010 | 0 / 1 | 0 / 2 |
| 73057 d | pantry / empty nights (12 people) | 26020 | 10120 | 880 | 0 / 1 | 0 / 2 | scattered | | |

The bearer's meal: arm c 1,000-1,500 kcal a night for 14 days (half ration
while new), arm d 2,000-2,400 from day 1 (a founder eats the whole need), about
7,000 kcal more in the first week out of a 30,000-35,000 kcal start. Both
seeds came within one empty night of the scattering in arm c too. Lean onset by
day 5 is 14 of 64 runs in both arms. This is Steve's rule as written. The
opening margin is asked in docs/OPEN-QUESTIONS.md, not tuned.

## The C20 garden ablation (SIM-QUEUE line 11)

16 seeds (the six with the largest garden loss a to b, then 73001-73010),
90 days. A0 base, B0 C20, B1 C20 without the counter's butchering practice
credit, B2 C20 with the bearer's cleaning held at the old 0.30/0.40, B3 both.
An extra observer (parts-obs.js) counts the bearer's day parts by what the bot
pressed.

seeds in every arm: 16 (73001 73002 73003 73004 73005 73006 73007 73008 73009 73010 73014 73020 73033 73038 73042 73056)

| | A0 | B0 | B1 | B2 | B3 |
|---|---|---|---|---|---|
| wins | 11 | 11 | 11 | 11 | 11 |
| days | 1198 | 1173 | 1146 | 1108 | 1108 |
| garden kcal in | 40419k | 19326k | 19304k | 24308k | 24308k |
| meat kcal in | 5544k | 7025k | 6989k | 5318k | 5318k |
| bearer garden ticks | 111737 | 68264 | 68121 | 72240 | 72240 |
| bearer cleanings | 29 | 58 | 46 | 39 | 39 |
| kcal kept by bearer cleaning | 0k | 0k | 0k | 0k | 0k |
| parts at home | 6828 | 6458 | 6298 | 6133 | 6133 |
| parts on a journey | 611 | 536 | 524 | 566 | 566 |
| parts: idle | 3559 | 3393 | 3309 | 3234 | 3234 |
| parts: fire | 1160 | 1149 | 1122 | 1079 | 1079 |
| parts: travel | 1060 | 989 | 966 | 947 | 947 |
| parts: counter | 519 | 536 | 510 | 507 | 507 |
| parts: field | 460 | 477 | 469 | 486 | 486 |
| parts: garden | 554 | 330 | 330 | 346 | 346 |
| parts: fight | 77 | 61 | 55 | 62 | 62 |
| parts: forage | 37 | 49 | 51 | 27 | 27 |
| parts: area:investigate | 8 | 8 | 8 | 8 | 8 |
| parts: area:fill | 4 | 2 | 2 | 3 | 3 |
| parts: feed | 1 | 0 | 0 | 0 | 0 |

per-seed garden kcal (k):
73001 A0 0  B0 0  B1 0  B2 0  B3 0
73002 A0 2849  B0 3303  B1 3303  B2 2772  B3 2772
73003 A0 4086  B0 3608  B1 3608  B2 3641  B3 3641
73004 A0 3245  B0 2582  B1 2582  B2 2582  B3 2582
73005 A0 0  B0 0  B1 0  B2 0  B3 0
73006 A0 4394  B0 3399  B1 3399  B2 3485  B3 3485
73007 A0 1666  B0 23  B1 23  B2 1141  B3 1141
73008 A0 933  B0 837  B1 837  B2 825  B3 825
73009 A0 0  B0 0  B1 0  B2 0  B3 0
73010 A0 1832  B0 1491  B1 1491  B2 1488  B3 1488
73014 A0 5210  B0 1049  B1 1049  B2 4136  B3 4136
73020 A0 4034  B0 702  B1 702  B2 880  B3 880
73033 A0 3178  B0 1116  B1 1116  B2 2309  B3 2309
73038 A0 3851  B0 1194  B1 1194  B2 1049  B3 1049
73042 A0 2632  B0 22  B1 0  B2 0  B3 0
73056 A0 2509  B0 0  B1 0  B2 0  B3 0

Read:
- Wins are 11 of 16 in every arm.
- The practice credit does nothing (B1 = B0).
- The bearer's own cleaning yield is 5.0M of the 21.1M garden loss (B2 against B0).
- The bearer's garden parts fall from 554 to 330-346 in every C20 arm, and
  his counter, field, travel and fire parts hardly move. The bearer does not
  trade the garden for the counter. He has less garden to work.
- Haven's hands moved from the garden to forage: villager forage days
  5448 to 6295, garden days 504 to 419.

Seed 73042, A0 against B0, a daily trace of what the bot's garden rule reads
(garden-trace.js). It is a cold landing:
- Both arms reach 2 empty beds by day 3, then the card says "Glaze a light
  first" every day.
- In A0 a villager takes 6 garden days and finishes a glazed light by day 39.
  The bearer's garden magic then harvests 526k kcal.
- In B0 the bot asks for foragers 27 times (A0: 5). The people asked stay on
  forage, nobody takes a garden day, no light is built, and the harvest is 0.

The bot never pressed the card's glaze option and never sowed a seed the card
names as worth it with magic (a long wait without it). A careful player
reading "Glaze a light first" would press it. That is a bot defect, not a
C20 one. It is fixed in the bot in its own commit (PL_NOGLAZE=1 keeps the old
bot), with its own holdout (SIM-QUEUE line 18).

## Census of day-0 rules for C18 (read-only, at 3f43a1474c)

**Day-0 footing census (read-only).** All paths are under D:/owtmp/goal/field/src/js/ unless marked data/. "B" = bearer, "F" = founders, "OV" = other villages. **[BAL]** marks a rule that can move food, survival or leaving. **[W]** marks words only.

**Meals / food**
- game.js:2547 [BAL]. newGame sets `arrivedDay[bearerId] = scholar.day||1`. Only B gets this. Founders never get an arrivedDay, so later code sees B as "new" and every founder as "known".
- game.js:33970 and 33986 [BAL]. `trust = v.trust[B] ?? 10`. `halfRation = trust < 30 && bearerNewToHaven()`, and the cut is `_cut = 0.5`. Only B can be half-rationed. B starts at trust 15 (game.js:2814), so B is certain to eat half from day 1 until trust reaches 30 or day 14. No resident has a half-ration path (villagerMealDay at game.js:35627 has none). The comment at 33961-33968 claims "no bearer special-casing", but the asymmetry comes in through arrivedDay.
- game.js:34886 bearerNewToHaven [BAL]. If arrivedDay is set, it returns `isNewcomer(B)`, which is 14 days. Otherwise a non-empty lineage means known, else new while `day <= 14`.
- game.js:34095 [W]. The meal line: "Half ration — they don't know you yet…".
- party-bond.js:328 isNewcomer. True while `day - arrivedDay < 14`, false when there is no arrivedDay. So F are never newcomers and B is one for 14 days.

**Trust**
- game.js:2809 / 2814 [BAL]. F get `trust[rid] = 5 + rand(0..15)`, so 5-20. B is then overwritten to a fixed 15. The comment at 2811: "THE VILLAGE DOESN'T TRUST YOU YET. You're new". The ranges are close (F average about 12.5), but only B's number feeds the half ration.
- Missing-trust defaults: `:10` at 33970, 35638, 20557 and 21240; `||10` at 3625 and 6652; `==null?15` at 35492. These are fallbacks and apply to everyone alike.
- Later arrivals start higher than founders. The **[BAL]** effect is on leaving (see below).
  - membership.js:1279 and betrayal.js:4764: trust 20.
  - membership.js:2162: trust 40.
  - membership.js:1919: `R0.trust`.

**Bonds / affinity**
- game.js:20565 genGroups (called at 2796) [BAL]. At day 0 F are grouped into 'friends', 'confidants' and 'faction' (2-4 each). B is filtered out of all groups. Each shared group adds +25 to pairAffinity (betrayal.js:195-201). Readers:
  - Trust ripples: 40% to the group (game.js:20547).
  - Moot exile votes: voters with `aff < 10` vote exile (game.js:35525). A founder has group-mates who vote "no". B, with no group, starts with no defenders.
  - Exile loyalty: justice.js:672.
  - Betrayal inviter: betrayal.js:1136 uses a flat +20 for a non-player target versus trust for B.
  - Bond perception: bond-initiation.js:334 'firegroup'.
  - Objectives: villager-objectives.js:1896.
- game.js:2157 genConflicts (called at 2799) [BAL+W].
  - Effect: 1-2 founder pairs get pre-existing tension 55-74, which subtracts from pairAffinity.
  - Text: "{a} and {b} don't speak. It's not new." / "Their peoples have history… generations".
  - Reading: this is history from before day 0 between founders. Different heritage could be framed as peoples' history rather than personal history, but "It's not new" is personal (ambiguous).

**Knowledge / memory**
- villager-brain.js:1965 vbrainFoundersKnowWater [BAL]. Called on first depart (game.js:9817) or first advancePart (32316), and gated to day ≤ 1.
  - Each roster member except B gets the true water within max(2, npcMaxDist) rings as their own memory. They also get the nearest water beyond the board if the board has none.
  - B and newcomers know only what they have seen. This is the clearest case of F being treated as "already living here".
- game.js:2887-2891 familiar plants. Seeded for every roster member, B included, by home-region tier (game.js:2998 gives B's codex entries). Same footing for everyone.
- game.js:2903 `scholar.seenTiles = {}`. B knows only home. F have no comparable map seed apart from the water above. Equal except for water.
- game.js:28402-28414. Seeds trust 12-70 and 60% known names, but only inside debugDay7Experience. Debug only, ignore.

**Work output / stranger curve**
- game.js:34836 strangerFactor = `0.8 + 0.2*min(1, d/7)`. The day count comes from villagerDaysHere (34893): Haven has no foundedDay, so it uses `scholar.day`. All F are on the same curve from day 0, so equal. B's own work does not use this pipeline.
- Opposite issue (not day 0) [BAL]: someone arriving on day 30 reads the village's age, so they get the full 1.0 factor. Only membership.js:390 newcomerExpectedDaily passes 0. foodStore.js:1221 uses the same village clock.
- game.js:35406 freeloader 5-day warmup ladder. Same for all.

**Membership / leaving**
- membership.js:2080 [BAL]. `since = arrivedDay[id] || 0`, and there is no leaving before `since + graceDays`. data/migration.json:131-135 sets graceDays 14 and trustBelow 12.
  - Founders count from day 0, the same clock as B's 14 days, which fits the rule.
  - But founders start at trust 5-20, so about 7 in 16 of them start under the bar of 12. From day 14 their leaveMind grows, while migrants arrive at 20+. Founders are on worse footing than later arrivals.
  - B can never leave, which is by design.

**Party**
- party-bond.js:357 findVeteranBuddy skips newcomers, so F qualify as veterans from day 0. In practice bravery ≥ 10 is also needed, and that is 0 at the start.
- The newcomer walking-buddy rule at game.js:7041 applies only to mid-game arrivals. B is not assigned tasks, so it has little effect.

**Talk / UI words [W]**
- game.js:2800 comment: "12 strangers". Consistent with the rule.
- data/characterGen.json:4533 and 4727: "I don't know you…". Consistent, said symmetrically.
- game.js:21239: the "?" marker for trust under 30 applies to every NPC alike.
- convoTopics.js:671 and 726 read lineage only after a bearer death, not at day 0.
- conversation.js:3534 and data/lifeseeds.json "before the scattering": past lives from before the world, the same for everyone.

**Other villages**
- game.js:11330-11338 genVillages. Each starts with `day: 0`, population 8-12, pantryKcal 15k-25k, and `knowledge: 0-4` (random "codex-like level"). Opinion is unset (0). There is no foundedDay and no established flag, so OV start new.
  - Ambiguous: `knowledge 0-4` gives them a starting know-how level that Haven has no counterpart for.
  - Their pantry works out to about 0.6-1.6 days per person, against Haven's 3-4 days.
- villageAgency.js:588: splinters get `foundedDay` mid-game, which is legitimate.
- betrayal.js:7140: capacity = pop + 1-2. Neutral.

**Asymmetries that move balance, most important first**
1. The half ration falls on B alone, because only B has an arrivedDay.
2. Founders' pre-made groups (+25 affinity) shield them in moots while B has none.
3. Founders know the water at the start; B does not.
4. The genConflicts history among founders.
5. Founders start below the leave bar while later migrants start above it (equal treatment at day 0, but founders end up behind newcomers).

Everything else is either symmetric or words only.

## Full comparison tables (compare.js)

## C20 cleaning one rule: a (9538d80a26) -> b (384260b6fd)
| metric | outa | outb |
|---|---|---|
| runs | 64 | 64 |
| won | 50 | 47 |
| days | 4490 | 4538 |
| deaths | 161 | 170 |
| hungry | 10126 | 9944 |
| resDays | 83336 | 80528 |
| fedKcal | "22021k" | "17994k" |
| endPantry | "34797k" | "27266k" |
| spoiled | "19863k" | "17723k" |
| raid | "1902k" | "2272k" |
| vill | 1841 | 1770 |
| joins | 1176 | 1106 |
| leaves | 348 | 319 |
| tributeKcal | "4646k" | "5067k" |
| feasts | 382 | 374 |
| feastOk | 382 | 327 |
| deathCauses | {"contest":6,"alien_beam":33,"combat":68,"monster":28,"ambush":7,"Gavel":1,"The Spoiler":1,"a wound that wouldn't close":1,"the Black Bear":3,"the wild":5,"Big Ugly":1,"aid-runner":1,"a stranger":1,"thirst":3,"the arena":1,"The Congregation":1} | {"ambush":8,"combat":77,"monster":26,"contest":7,"The Eater":1,"Gavel":1,"the wild":7,"the arena":2,"the Bengal Tiger":1,"alien_beam":31,"Network Mast":1,"The Cancellation":1,"the Black Bear":1,"starvation":1,"sickness":1,"The Strike":1,"the Lion":2,"aid-runner":1} |
| medianWinDays | 64 | 65 |
| levelsPerVillager | 4.85 | 4.74 |
| abilPerVillager | 3.2 | 3.17 |

seeds whose outcome moved (59 of 64): 73001 L90->W86, 73002 W60->W61, 73003 W72->W49, 73004 L90->W54, 73005 L81->L80, 73006 W48->W42, 73007 W77->L64, 73009 L84->L90, 73010 W62->W86, 73011 W58->L90, 73012 W75->L90, 73013 W86->L90, 73015 W72->L64, 73016 L90->W65, 73017 W54->W77, 73018 W75->W61, 73019 L90->W68, 73020 W77->W71, 73021 W61->W52, 73022 W86->W78, 73023 W49->W47, 73024 W62->W52, 73025 W72->W70, 73026 W65->W64, 73027 W86->W64, 73028 W87->L90, 73029 W60->W63, 73030 W68->W75, 73031 W52->W77, 73032 W54->W58, 73033 W60->W66, 73034 W84->W59, 73035 W63->L90, 73036 L90->W65, 73037 W62->W80, 73038 W80->W81, 73039 W75->W62, 73040 W64->W90, 73041 W54->W53, 73042 W90->W83, 73043 W50->W52, 73046 W61->W76, 73047 W58->W66, 73048 W51->W56, 73049 L59->W58, 73050 W55->L60, 73051 W69->W71, 73052 W46->W53, 73053 W77->L90, 73054 W68->W63, 73055 W53->W63, 73056 W57->L90, 73058 W59->W61, 73059 W77->W79, 73060 L90->W61, 73061 L90->W79, 73062 W62->W78, 73063 W77->W84, 73064 W65->L90

## C21 water: b -> c
| metric | outb | outc |
|---|---|---|
| runs | 64 | 64 |
| won | 47 | 42 |
| days | 4538 | 4676 |
| deaths | 170 | 170 |
| hungry | 9944 | 10469 |
| resDays | 80528 | 84532 |
| fedKcal | "17994k" | "18737k" |
| endPantry | "27266k" | "28149k" |
| spoiled | "17723k" | "17053k" |
| raid | "2272k" | "1960k" |
| vill | 1770 | 1807 |
| joins | 1106 | 1143 |
| leaves | 319 | 329 |
| tributeKcal | "5067k" | "5421k" |
| feasts | 374 | 392 |
| feastOk | 327 | 332 |
| medianWinDays | 65 | 66 |
| levelsPerVillager | 4.74 | 4.86 |
| abilPerVillager | 3.17 | 3.23 |

seeds whose outcome moved (27 of 64): 73002 W61->W66, 73007 L64->L90, 73010 W86->W85, 73014 W80->W78, 73015 L64->L77, 73017 W77->W73, 73019 W68->W79, 73021 W52->L90, 73022 W78->W82, 73025 W70->W73, 73026 W64->L90, 73029 W63->W57, 73030 W75->W73, 73033 W66->L90, 73034 W59->W64, 73036 W65->W62, 73037 W80->W83, 73038 W81->W62, 73040 W90->W85, 73048 W56->W68, 73050 L60->L55, 73051 W71->W69, 73052 W53->W50, 73053 L90->L67, 73054 W63->W71, 73060 W61->L90, 73063 W84->L90

## C22+C18: c -> d
| metric | outc | outd |
|---|---|---|
| runs | 64 | 64 |
| won | 42 | 50 |
| days | 4676 | 4195 |
| deaths | 170 | 154 |
| hungry | 10469 | 9671 |
| resDays | 84532 | 73455 |
| fedKcal | "18737k" | "15828k" |
| endPantry | "28149k" | "28240k" |
| spoiled | "17053k" | "12176k" |
| raid | "1960k" | "1710k" |
| vill | 1807 | 1723 |
| joins | 1143 | 1058 |
| leaves | 329 | 297 |
| tributeKcal | "5421k" | "4698k" |
| feasts | 392 | 363 |
| feastOk | 332 | 315 |
| deathCauses | {"ambush":8,"combat":76,"aid-runner":3,"monster":24,"contest":8,"The Eater":2,"Gavel":1,"the wild":7,"the arena":2,"alien_beam":30,"Network Mast":1,"The Cancellation":1,"the Black Bear":1,"dehydration":1,"sickness":1,"the phoenix link":2,"the Lion":2} | {"ambush":8,"combat":67,"sickness":2,"monster":27,"alien_beam":38,"the Eurasian Badger":1,"the expedition":1,"the Black Bear":1,"aid-runner":2,"contest":3,"thirst":3,"the arena":1} |
| medianWinDays | 66 | 62 |
| levelsPerVillager | 4.86 | 4.55 |
| abilPerVillager | 3.23 | 3.11 |

seeds whose outcome moved (58 of 64): 73001 W86->L90, 73002 W66->W56, 73003 W49->W61, 73004 W54->W50, 73005 L80->W73, 73006 W42->W50, 73008 L90->W83, 73010 W85->W71, 73011 L90->W76, 73012 L90->W90, 73013 L90->W66, 73014 W78->W71, 73015 L77->W75, 73016 W65->W80, 73017 W73->L90, 73018 W61->W55, 73019 W79->W61, 73020 W71->L90, 73021 L90->W72, 73022 W82->W67, 73023 W47->W48, 73024 W52->W67, 73025 W73->L90, 73026 L90->W53, 73027 W64->W61, 73029 W57->W58, 73030 W73->W70, 73031 W77->W69, 73032 W58->W69, 73033 L90->W60, 73034 W64->W60, 73035 L90->W54, 73036 W62->W73, 73037 W83->W40, 73038 W62->W55, 73039 W62->W58, 73040 W85->W59, 73041 W53->W49, 73042 W83->W57, 73043 W52->L43, 73045 L90->L4, 73046 W76->W62, 73047 W66->W51, 73048 W68->W63, 73049 W58->W69, 73050 L55->W54, 73051 W69->W63, 73052 W50->W63, 73053 L67->W54, 73054 W71->W66, 73055 W63->W54, 73056 L90->W84, 73057 L51->L4, 73058 W61->W58, 73059 W79->W72, 73061 W79->W62, 73062 W78->L90, 73064 L90->W62

## C19: d -> e
| metric | outd | oute |
|---|---|---|
| runs | 64 | 64 |
| won | 50 | 49 |
| days | 4195 | 4237 |
| deaths | 154 | 148 |
| hungry | 9671 | 9903 |
| resDays | 73455 | 73659 |
| fedKcal | "15828k" | "15790k" |
| endPantry | "28240k" | "27427k" |
| spoiled | "12176k" | "13129k" |
| raid | "1710k" | "1710k" |
| vill | 1723 | 1725 |
| joins | 1058 | 1060 |
| leaves | 297 | 301 |
| tributeKcal | "4698k" | "4800k" |
| feasts | 363 | 366 |
| feastOk | 315 | 318 |
| deathCauses | {"ambush":8,"combat":67,"sickness":2,"monster":27,"alien_beam":38,"the Eurasian Badger":1,"the expedition":1,"the Black Bear":1,"aid-runner":2,"contest":3,"thirst":3,"the arena":1} | {"ambush":8,"combat":61,"sickness":2,"monster":26,"alien_beam":36,"the Eurasian Badger":1,"the expedition":1,"the Black Bear":2,"contest":3,"aid-runner":2,"dehydration":1,"a stranger":1,"thirst":3,"the arena":1} |
| medianWinDays | 62 | 62 |
| levelsPerVillager | 4.55 | 4.56 |
| abilPerVillager | 3.11 | 3.08 |

seeds whose outcome moved (13 of 64): 73003 W61->W54, 73014 W71->W63, 73015 W75->W72, 73018 W55->W53, 73021 W72->L90, 73024 W67->W60, 73031 W69->W65, 73034 W60->W76, 73038 W55->W59, 73040 W59->W83, 73042 W57->W55, 73048 W63->W80, 73049 W69->W65

## round 11 total: a -> e
| metric | outa | oute |
|---|---|---|
| runs | 64 | 64 |
| won | 50 | 49 |
| days | 4490 | 4237 |
| deaths | 161 | 148 |
| hungry | 10126 | 9903 |
| resDays | 83336 | 73659 |
| fedKcal | "22021k" | "15790k" |
| endPantry | "34797k" | "27427k" |
| spoiled | "19863k" | "13129k" |
| raid | "1902k" | "1710k" |
| vill | 1841 | 1725 |
| joins | 1176 | 1060 |
| leaves | 348 | 301 |
| tributeKcal | "4646k" | "4800k" |
| feasts | 382 | 366 |
| feastOk | 382 | 318 |
| deathCauses | {"contest":6,"alien_beam":33,"combat":68,"monster":28,"ambush":7,"Gavel":1,"The Spoiler":1,"a wound that wouldn't close":1,"the Black Bear":3,"the wild":5,"Big Ugly":1,"aid-runner":1,"a stranger":1,"thirst":3,"the arena":1,"The Congregation":1} | {"ambush":8,"combat":61,"sickness":2,"monster":26,"alien_beam":36,"the Eurasian Badger":1,"the expedition":1,"the Black Bear":2,"contest":3,"aid-runner":2,"dehydration":1,"a stranger":1,"thirst":3,"the arena":1} |
| medianWinDays | 64 | 62 |
| levelsPerVillager | 4.85 | 4.56 |
| abilPerVillager | 3.2 | 3.08 |

seeds whose outcome moved (59 of 64): 73002 W60->W56, 73003 W72->W54, 73004 L90->W50, 73005 L81->W73, 73006 W48->W50, 73007 W77->L90, 73008 L90->W83, 73009 L84->L90, 73010 W62->W71, 73011 W58->W76, 73012 W75->W90, 73013 W86->W66, 73014 W80->W63, 73016 L90->W80, 73017 W54->L90, 73018 W75->W53, 73019 L90->W61, 73020 W77->L90, 73021 W61->L90, 73022 W86->W67, 73023 W49->W48, 73024 W62->W60, 73025 W72->L90, 73026 W65->W53, 73027 W86->W61, 73028 W87->L90, 73029 W60->W58, 73030 W68->W70, 73031 W52->W65, 73032 W54->W69, 73034 W84->W76, 73035 W63->W54, 73036 L90->W73, 73037 W62->W40, 73038 W80->W59, 73039 W75->W58, 73040 W64->W83, 73041 W54->W49, 73042 W90->W55, 73043 W50->L43, 73045 L90->L4, 73046 W61->W62, 73047 W58->W51, 73048 W51->W80, 73049 L59->W65, 73050 W55->W54, 73051 W69->W63, 73052 W46->W63, 73053 W77->W54, 73054 W68->W66, 73055 W53->W54, 73056 W57->W84, 73057 L51->L4, 73058 W59->W58, 73059 W77->W72, 73061 L90->W62, 73062 W62->L90, 73063 W77->L90, 73064 W65->W62

