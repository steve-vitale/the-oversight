# Survival levers and investigation register

## Haven's measured draw is what the stores lost (2027-01-02, fix/blind-bugs, blind study of the tile day)

| Lever | Read in | Before | Now |
|---|---|---|---|
| The day's entry in burnHistory (pantryNetBurn: the stores line's nights, "Haven eats about N", the take and join words, the tribute draw, the league granary's famine draw, villageDailyNeed, the feast line) | game.js villageEats, pantryMeasuredDraw, notePantryByBearer, pantryMarkNow | the meals drawn (pack meals included) less what villagerMealDay saw given, plus the bearer's meal; work food reaches the pantry on trips and duties, never through that path, so it read about gross eating (22,600 a day in the study, against a real fall of 8,600) | what the stores lost between one day-end and the next (pantryMark, set at depart), with the bearer's own transfers put back (donations, batches put away, the homecoming haul, takes into the pack); an old save's first day with no mark keeps the old count once |

This is a gameplay change as well as a display one: every reader of the measured burn
now sees a smaller draw when Haven's people bring food in (the granary opens for less, the
food tier reads higher). Not yet measured on a holdout; the lead runs it.

## The feast buff is part of the next fight (2026-12-28, field lane C19, agent/goal-field)

Steve (STEVE-ANSWERS, question UI 2026-12-28): "Honestly the feasted buff is
some of the weakest gameplay we could use. Needlessly complex. Kinda dumb
mechanic. Should be a minor part of a social or combat play if anything". The
lead: "Go ahead, execute it all." Proved by scripts/test-feast-buff.js (its
old-code control fails 6), mutants feast-next-fight-tbend-hook and
feast-next-fight-dawns-end-it. The 64-seed holdout is in
evidence/2026-12-28/field-r11-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| How long FEASTED lasts | feastBuff.js feastedActive, endFeastWithFight; game.js tbEnd | until the second dawn after the feast (durationNights 2), counted down in day parts | the next fight, however far off; its end clears it whatever the result. No clock |
| What the player is told | feastDawnWord, grant line, feastedLine | "until tomorrow's dawn (N parts left)" | "until the next fight is over", "for the next fight" |

Unchanged: the devotion gate, the multiplier (quality uplift x devotion), the
smoke's draw and the twists. Whether the multiplier should also be smaller is
asked in docs/OPEN-QUESTIONS.md; no number was tuned by hand.

Holdout (64 seeds 73001-73064, playloop, 90 days, against the C22+C18 commit): wins 50 to 49, deaths 154 to 148, hungry person-days 9671 to 9903, feasts 363 to 366; 13 seeds moved both ways. Neutral.

## Everyone starts new, all at once (2026-12-28, field lane C18, agent/goal-field)

Steve (STEVE-ANSWERS, question UI 2026-12-28): "When the game starts, everyone
is supposed to be new. This is a widespread error. The start of the game is an
instant change for everyone in the world, it happens all at once." Proved by
scripts/test-everyone-starts-new.js (its old-code control fails 6 of 10),
scripts/godpath/test-bearer-meal.js section 5 and its w8-gate control, mutants
start-founder-circles and start-bearer-new-14-days. The 64-seed holdout is in
evidence/2026-12-28/field-r11-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The original body's hall meal, days 1-14 | game.js villageMeal (bearerNewToHaven) | half the need at trust under 30 (newGame set its arrivedDay; the founders beside it ate in full) | a founder: the whole need. A body that arrives after the start (arrivedDay) is still new for 14 days, as before |
| Circles drawn at the start | game.js newGame genGroups, betrayal.js pairAffinity | friends, confidants and factions: +25 affinity for each pair in one (it shielded founders in a moot's exile vote, aff < 10, and justice's loyalty, aff >= 25) | strangers who sat together: no affinity of their own (gr.start); ripples and fire-group perception unchanged; an adopted village's circles keep their +25 |
| An old wound's words | game.js genConflicts, the noticing line | "It's not new." | "Their peoples never did." (the tension between peoples is unchanged) |

Left as they were, with the reason in docs/OPEN-QUESTIONS.md: founders knowing
Haven's nearest water on day 0 (a w12 lead decision), the founders' 5-20
starting trust against the leave bar of 12, and later arrivals' higher trust.

Holdout (64 seeds, measured together with C22 against the C21 commit): wins 42 to 50, deaths 170 to 154, hungry person-days 10469 to 9671, resident-days 84532 to 73455, given through Feed it 18.7M to 15.8M kcal (food in a resident-day unchanged; the fall in resident-days is shorter runs). Two runs (73045, 73057) now scatter on day 8-9: the founder bearer eats about 7,000 kcal more in the first week, and both seeds came within a night of it before. Not tuned; asked in docs/OPEN-QUESTIONS.md.

## A vassal's tribute arrives as sent (2026-12-28, field lane C22, agent/goal-field)

Steve's pick (STEVE-ANSWERS, question UI 2026-12-28): "Remove it: tribute
arrives as sent." Proved by scripts/godpath/test-tribute-week.js (the national
week; its old-code control fails 2) and mutant tribute-national-quarter. The
mutant tribute-national-gain-unnamed was retired with the gain it guarded.
The 64-seed holdout is in evidence/2026-12-28/field-r11-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| A vassal's weekly tribute on the national stage | hierarchy.js linkTick | x1.25 on the road (_mult), named in the note | what they send arrives |
| Arrears called in, national | hierarchy.js linkTick | x1.25 | as sent |

refuseTheScale no longer lists polity logistics among its costs.

Holdout: measured together with C18 (see that entry); tribute kcal 5.42M to 4.70M over 64 runs.

## Unboiled water is one dose a litre for everyone (2026-12-28, field lane C21, agent/goal-field)

Steve's pick (STEVE-ANSWERS, question UI 2026-12-28): "One dose per litre for
everyone, about 0.10, judged by a run." game.js unboiledDose(who, litres) adds
UNBOILED_LITRE_DOSE (0.10) a litre to the water body load (a full load
sickens; no roll). Proved by scripts/test-water-litre-dose.js (its old-code
control fails 7 of 10), mutants water-bottle-three-doses and
water-resident-village-flag; the five cistern and sickness mutants were moved
to the new call sites. The run that judges 0.10 is the 64-seed holdout in
evidence/2026-12-28/field-r11-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| A risky bottle drunk (1 L) | game.js drinkWater -> riskyWaterDose | 0.3 a drink (the 2nd drink of a fresh load sickens) | 0.10 (the 5th litre of a fresh load) |
| The bearer at the cistern's creek side | game.js drinkCisternCreek | 0.10 for each 2 L begun that day | 0.10 a litre |
| A resident's day on the creek side | game.js villageDrinks -> villageSicknessTick | 0.10 a day for every candidate when anyone drank dirty (village flag) | 0.10 a litre of their own (villageDrinks records each resident's creek litres; 2 L when no count was kept) |

Holdout (64 seeds against the C20 commit): wins 47 to 42, deaths 170 to 170, hungry person-days 9944 to 10469. The five lost wins all lived to day 90 without winning (slower, not deadlier).

## Cleaning a kill is one rule for everyone (2026-12-28, field lane C20, agent/goal-field)

Steve's pick (STEVE-ANSWERS, question UI 2026-12-28): "One rule for everyone:
60% base, more with skill and gifts." food.js butcherYieldFrac is the rule,
and every path reads it. Proved by scripts/test-clean-one-rule.js (its
old-code control fails 9 of 13), mutants clean-one-rule-bearer-old-scale and
clean-one-rule-haul-flat. The 64-seed holdout is in
evidence/2026-12-28/field-r11-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The bearer cleaning a carcass | food.js butcherYieldFrac (cleanCarcass, Field Dress, the kill-line footer, the carry weight) | 0.30 the first time, 0.40 once the technique is known, x the bearer's gifts | workFood.hunt.meatShare (0.60) + 0.04 a rung of the body's butchering skill (specialistSkill: trade and practice), x their gifts; the bearer's cleaning now counts as practice (grantFoodXpCredit 'butcher') |
| The butcher asked | food.js askSpecialist 'butcher' | 0.40 + 0.04 x skill | the same rule with their skill and gifts |
| A villager's hunt, trap line | foodStore.js takeGameNear, fieldStores.js homeLineWalk | 0.60, x1.3 with Field Dressing | the same rule with their skill and gifts (Field Dressing's card value) |
| A hauler fetching a body | killCarry.js takeBodyMeat (villager-mapmem.js) | a flat 0.50 | the same rule with the hauler's skill and gifts; what a body is believed to hold is read at the ordinary 0.60 |

The fat cap (0.75 for bear, boar, javelina) and the 0.95 ceiling are
unchanged. A villager's fish is not cleaned (share 1), unchanged.

Holdout (64 seeds against the base): wins 50 to 47, deaths 161 to 170, given through Feed it 22.0M to 18.0M kcal, food in a resident-day -5%, Haven 4-5% smaller from fewer plenty-driven arrivals (kin, pets, migrants); by source garden -29.9M, meat +2.29M, fish +1.39M. The ablation (16 seeds) puts 5.0M of the garden loss on the bearer's own cleaning yield and none on the practice credit; the rest is no glazed light in the cold and fewer garden hands, with a bot that never pressed Glaze (a bot defect, fixed in the bot with its own holdout). Under the fixed bot (evidence/2026-12-29/field-glaze-holdout, 64 fresh seeds) the base and C20 are within noise on mean size, arrivals a run-day, plenty days and garden kcal.

## Feed it feeds everyone the plenty line allows, not one a night (2026-12-28, field lane, agent/goal-field)

The lead's approval, after the surplus read (evidence/2026-12-28/field-surplus):
the bins held 100k kcal or more on 806 of 1,012 run-days and 7.1M kcal spoiled
while the pantry fed 244 residents' growth. Proved by scripts/test-feed-ability.js
(claim 6, its old-code control and the mutant food-feed-one-a-night). The
64-seed holdout is in evidence/2026-12-28/field-feed-nightly.

| Lever | Read in | Before | Now |
|---|---|---|---|
| Residents fed from the pantry a night | foodStore.js villageFeedTick (tracks.json feed) | at most pantryPerNight = 1, the least grown | every resident whose own gate allows it (at Haven, not hungry, shares the pot, once a night), least grown first, while the plenty line holds; the line is re-read after each feeding |

Decision (non-goal seeds 72001-72064, playloop, 90 days, the same observers on both):

| | Baseline | Candidate |
|---|---|---|
| Wins | 46 | 50 |
| Human deaths | 148 | 146 |
| Hungry resident-days | 12.4% | 11.5% |
| Spoiled | 17.4M kcal | 13.3M kcal |
| Levels per villager | 4.02 | 4.79 |
| Abilities per villager | 2.96 | 3.14 |

Five seeds went from a loss to a win and one from a win to a loss (72063,
not traced). Taken: growth comes from food that used to rot, and no warning
moved the wrong way. Untouched: the fresh-only plenty line, and the winter
put-by with a hard season ahead.

## A raider carries what that person owns (2026-12-27, w15, agent/w15-raiders-own) [needs-eyes]

The lead's order. Proved by `scripts/godpath/test-their-things.js` (quick), its two
controls and eleven mutants, and the `seen` scene of scripts/phone-raid-browser.js at
390x736 and 390x844. Its 16 is in evidence/2026-12-27/raiders-own.

| Lever | Read in | Before | Now |
|---|---|---|---|
| What a raider strikes with | theirThings.js raiderGear, raidFight.js raiderFighter, villageAgency.js _raidLineFight | nothing, with a spear drawn | what they own: 68 in 100 have a weapon, middle 12 |
| What a raider wears | the same | nothing | what they own: it stops 42% of a blow on average. In the line it is told as health |
| What a dead raider had | theirThings.js raidDeadThings | nothing | goes home with whoever got away; lost if nobody did |
| What somebody brings when they join from a village | theirThings.js bringTheirThings | things made up on the day | what they owned there, and their own keepsakes |
| What Haven's people hold when they go out to a raid | theirThings.js havenArmsUp | what they had on | their own best, fetched by the rule they range out by |
| What is known of the band before you answer | theirThings.js raidSeen | how many | how many and how they are armed, if anybody is home to look |
## The waking cold reads the air, not the weather word (2026-12-27, w12, agent/w12-weather-word) [needs-eyes]

The lead's call, after the cold night (9c9b08e31a): the day shiver and rest's shiver read the
weather roll's word 'cold'. In a mild or hot season a cold roll is not freezing: at 31 °C on a
summer midday the shiver took 20 kcal and said "The cold snap steals your warmth". A clear
winter midday at -1 °C took no day shiver, only temperature.js's stand-in 12. The new test is
temperature.js airFreezes(day, part): that part's tempC is below 0. It sits beside nightFreezes.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The day shiver | game.js advancePart | the weather word 'cold', exposed, dawn to dusk as each part ends: 20 kcal | the part's air below freezing (airFreezes), exposed: 20 kcal |
| Rest's shiver (no healing, energy held at 40) | game.js doAction 'rest' | the weather word 'cold', exposed | the air below freezing, exposed |
| temperature.js's shiver | stressTick | 12 kcal at the start of any part whose air froze, on days the roll did not say 'cold' | 12 kcal at the start of the night part whose air freezes, whatever the roll: one tax per part |
| The bot's rest mirror | scripts/policies/winsupport.js restReady | the weather word | Game.airFreezes, as rest reads it |
| Voice | the shiver and rest lines | "The cold snap steals your warmth", "the cold snap won't let go" | "The freezing air steals your warmth", "the freezing air won't let go" |
| The numbers | 20 and 12 kcal; the exemptions (Haven, tent, fire, cold-blooded) | | unchanged: no new numbers, no dice |

What it moves:
- Cold rolls in warm seasons no longer cost 20 kcal a part or stop rest from healing.
- Clear freezing parts cost 20, not 12.
- A cold snap's freezing night part now costs its 12 as well.
- A run that opens in a freezing winter (eu_temperate day 1 is -1 °C at midday) cannot heal by
  resting out in the open until it is by a fire, in a tent or at Haven.

Not panel-measured: this is an agent change on the lead's call, not Steve's words. Proved by
`scripts/test-waking-cold.js` (19/0; it fails 11 on 894eb2ff51), the four waking-cold mutants,
and the screen scenes w12-freezing-morning and w12-warm-cold-morning at 390x736 and 390x844.
The 16 (evidence/2026-12-27/w12-waking-cold, seeds 95001-95016) shows no harm by either guard
and no Haven lost. The bearer's shiver kcal went from 244 to 224 on capable and from 660 to 932
on playloop: freezing clear parts in eu_temperate and na_eastern_woodlands now cost 20. Day
shivers at or above 0 C went from 14 to 0. Neither bot rests in the field, so failed rests are
unmeasured. No run opened in winter: the sim starts runs in spring, while a December browser
starts in winter.

Then, on the lead's call, the coming day follows the air too (endDay's roll). "The coming day
is cold" means its dawn freezes: airFreezes(day + 1, 0), the day's coldest part.

| Lever | Read in | Before | Now |
|---|---|---|---|
| "A cold snap." and its screen effect | game.js endDay | every cold roll: 35 of 50 (capable) and 41 of 75 (playloop) were said on days whose air was at or above 0 C | a cold roll whose coming dawn freezes |
| cold_blooded's food refund (20% of 2200) | game.js endDay | every cold roll | every coming day whose dawn freezes, whatever the roll (a clear freezing winter day refunds, a warm cold roll does not) |

The coming-day 16 (evidence/2026-12-27/w12-coming-day, seeds 95201-95216) shows no harm and no
Haven lost. Cold snaps announced before a dawn at or above 0 C went from 78 to 0. Playloop's
refunds went from 24 to 106, 86 of them on clear freezing days.

Villagers are treated the same (the lead's call): villager-magic.js magicBody, read at the
evening meals after the roll, saves body.cold_need when the coming dawn freezes, not on the
weather word.

## Haven lays in siege wood when it sees the beast coming (2026-12-27, agent/w12-siege-wood)

This is w6's find. On seeds 90815 and 90816, every fireless night came in a siege, with the beast
within reach of the woodlot, and the pile held 0 to 4 logs. Traced in the base (ffde81b635):
- Haven laid in fire.musterKeepDays of wood only once a muster held (the beast within 2) and the
  yard was still open. On three of those four runs that window lasted 1 to 3 days.
- A beast seen 3 or 4 tiles off for days before the muster was not laid in for.
- Mending went ahead of the wood.
- On 90816 the cistern's boiling took about 25 of the 36 logs laid in, in the first five shut days.
- The shut sieges ran 10 to 40 days, far past any six-day stock.

Proved by `scripts/godpath/test-siege-wood.js` (quick) and the `siege-wood-*` mutants. The 16
is in evidence/2026-12-27/w12-siege-wood.

| Lever | Read in | Before | Now |
|---|---|---|---|
| When Haven lays in a siege stock | havenWork.js havenUpkeepDay, havenSiegeSeen | mustered (beast within 2) and the yard open | also with no muster, while a wave-4+ beast is on the ground Haven watches (shelter.js musterWatchReach, the muster's own stand-down reach of 3) and the yard is open |
| Wood or mending first | havenUpkeepDay woodFirst | wood first only when the hearth was short or it was cold | also while laying in for a siege |
| The numbers | haven-work.json fire.musterKeepDays, shelter.js stand-down reach | 6 days, 3 tiles | unchanged: no new numbers, no dice |

Left as it is (the lead's agent decision, 2026-12-27; logged for Steve): the boiling still spends
the siege stock once the yard is shut. Clean water against a fire is a real tradeoff, and the long
siege is the pressure the player has to break.

## A spear counts for whoever holds it (2026-12-27, w15, agent/w15-spear-counts) [needs-eyes]

The lead's order. With no real bow carried a spear takes the ranged slot, and
the reader looked in the melee slot alone. Proved by
`scripts/godpath/test-spear-counts.js` (quick), the mutants
`spear-strikes-as-bare-hands` and `bow-strikes-up-close`, and the spear-counts
scene at 390x736 and 390x844. Its 16 is in evidence/2026-12-27/spear-counts.

| Lever | Read in | Before | Now |
|---|---|---|---|
| What a spear alone adds for one of Haven's, or for someone who turned on it | equipment.js weaponBonusOf | nothing: they struck as with bare hands | its own bonus (15 to 30), half of it on each blow on the board; also in hunts, contests, and what they think of their own strength |
| A bow up close | equipment.js weaponBonusOf | nothing | nothing |

## Calm goes by the animal's state, on the hunt (2026-12-27, w12, agent/w12-calm-animals) [needs-eyes]

The lead's order from w15's find: Calm reached no animal (every beast on a
fight board is a monster) and ended a fight on an even coin; its only target
was a person who turned on you. Proved by `scripts/godpath/test-calm-animals.js`
(quick), the `calm-*` mutants and the k-calm-animal scene at 390x736 and 390x844.

| Lever | Read in | Before | Now |
|---|---|---|---|
| Who Calm is for | abilityActions.js animal_ken.calm_beast, abilities.json | a fighter on the board that was not a monster: in practice a hostile person, 50% to end the fight | the animal in front of you on the hunt (scholar.animal); never in a fight, never a person |
| Whether it settles | encounters.js encCalmRead | an even coin | frightened (alert 0.5 or more, or fleeing, hiding, cornered, hunkered, playing dead) or fed (hunger 35 or under) settles; starving (hunger over 70) or coming on, charging or pawing and not fed does not; read before the 10 minutes are spent |
| What it does to the board | encounters.js encCalm | the fight ended as 'calmed' | it goes back to grazing where it stands (watching you no more); a cornered one, one that was coming on, or the land's apex predator leaves the ground |
| Where a player finds it | fieldChoices.js calmMove, playloop-field.js | the classic combat bar only | a "Calm it" row on the hunt card with its read; blocked with why when it would not settle; no row when the animal is at ease |

Animals on the hunt carry no wound field, so no wound is read (none was invented).
Measured by a 16 on fresh seeds 92001-92016 (terms in evidence/2026-12-27/w12-calm).

## Meat Haven knows is safe is fetched as food work (2026-12-24, agent/w16-known-meat)

The lead's call: scored on the food it brings home, with the walk, the danger
and how long it stays good weighed as for any food trip. Proved by
`scripts/godpath/test-known-meat.js` (quick) and the `known-meat-*` mutants.

| Lever | Read in | Before | Now |
|---|---|---|---|
| When it is weighed | villager-mapmem.js mapmemHaulCandidate | Haven under 5,000 kcal, or the person past 50 hunger | also whenever Haven is short of its days of food (havenFoodNeed); never when somebody is already on the way to that body |
| What it weighs | villager-objectives.js HAUL candidate -> foodStore.js haulWorkWeight | 1 + up to 3 by size, cut to as little as 0.15 of that while Haven is hungry | the person's own food-trip weight x (meat Haven can use / parts of the trip) / (what their food trips bring a part) |

## Villagers' magic works and is paid for in food (2026-12-23, agent/w6-abilities)

37 of the 94 magic abilities did nothing when a villager held them, and
villagers are about 12 of Haven's 13 people. `src/js/villager-magic.js` is one
reader for what a person's held magic does to a number; the numbers are the
cards' own (`abilities.json`, `synergies.json`). Proved by
`scripts/godpath/test-villager-magic.js` and `test-field-quiet-abilities.js`
(quick) and the `magic-*`, `field-*` and `pairing-*` mutants. Measured results
by group are in evidence/2026-12-23/abilities.

| Lever | Read in | Before | Now |
|---|---|---|---|
| What a villager's magic costs | game.js villagerMealDay -> magicBody; villager-build.js buildScore | nothing: only the player paid | every held card's daily kcal is added to their day's food; choosing a card weighs it (1 point for each 1,000 kcal a day). After a day on under 60% of their need, a gift that brings no food in is let lie until a day finds them fed: no cost, no effect (settleGifts, the bearer's rule too) |
| What the player's magic costs when they starve | game.js endDay -> settleGifts, metabolicDaily; engine/modifiers.js | every held card's daily kcal, whatever the body holds | gone to bed on under 60% of the body's need, before the night's burn, cards that bring no food in cost nothing and do nothing until a day finds the body fed; cards that do bring food are kept up and paid for |
| Gifted gathering, hunting, fishing | foodStore.js foodRoleLean, foodTripCatch | not read | the catch is multiplied by the card, and a gift tips someone toward that work |
| Rain caught, water cleaned | magicWater, before the hearth's boil | not read | added at Haven's cistern by people at home, never past its room |
| Cold, sun and a banked belly | magicBody | not read | the cold day's extra need falls, sun feeds three day-parts, and a bank is eaten ahead when stores are full and lived on when they are thin |
| Healing | game.js healerRounds, villager-learning.js healerPatch | not read | the card multiplies the patch |
| The road | magicWork, foodStore.js carcass share, havenWork.js waterCarryL | not read | cheaper miles leave more day for the work; a lighter load carries more home |
| The hearth's wood | havenWork.js havenHearthBurn | not read | the best fire-tender at home saves wood (each point of heat is a quarter more burn) |
| Pairings in fights | godpath.js villagerStrikeMult, absorbVillagerHit, fieldStrike, fieldIncoming | not read | the card's fight numbers, under the card's conditions |
| First gifts that did nothing (Night Eyes, Green Whisper, Beast-calm) | party/standoff/food quiet, game.js forage gift, encounters.js animalTurn | a multiply on a base of 0: no effect in the player's hands (Beast-calm also lowered their own early warning) | quiet +0.1 a level; a hidden find's tally +0.2 a sweep; animals notice at x0.75 a level |
| The Touch, Iron Gut | game.js campHealerId, sleep; eatOne, food.js eatStashOne | rest and first aid only; spoiled food only | the healer when nobody is trained, and the holder's own night's healing x1.3; raw food's sickness dose x0.25 |

Haven's own food target still counts 2,000 kcal a head, not the magic's price.

## A lean season ahead is known through people (2026-12-18, agent/w9-pressure-d)

docs/PRESSURE-PROPOSAL.md part D, "Food that needs the player". Proved by
`scripts/test-putby-known.js` (quick) with a failing control (the old
calendar rule would have opened it) and the `putby-*` mutants. The panel is
in evidence/2026-12-18/pressure-d.

| Lever | Read in | Before | Now |
|---|---|---|---|
| Winter put-by ahead of the season | foodStore.js winterPutByOpen -> havenKnowsLean (read by foodWorkPick's cook pull, havenFoodNeed's reserve target and game.js prodThrottleEngaged) | opened from the calendar alone (hardSeasonAhead): Haven's cooks foresaw every lean season without anyone telling them | a season still ahead opens it only if the bearer told the hall (the evening ask "The season turns": Put food by, which keeps food hands off wood, water and stone, or Hands to other work, a no that holds for the season: asked at most once a season, no busy work) or Haven has lived a lean season on this land before; a lean season already here opens it as before |

Measured (playloop, 100 days, varied landing, 48 non-goal seeds 76001-76016
and 77001-77032):
- famine losses: attentive 14 against neglectful (PL_NOFOODCALLS) 24, paired
  12 to 2;
- the attentive arm is unchanged by the gate: 3 against 3 on 76001-76016;
- the neglect arm is about as before: base 17 against tip 19 on 77001-77032,
  paired 3 to 1.

So most of the gap comes from the existing daily food calls; the put-by is now
also the player's call. No goal or confirm seeds were used. Capable tells the
hall before staffing its winter cooks.

## The body's ledgers held to their limits (2026-12-18, agent/w14)

The broken-build search's exploit detector caught the player's own numbers
past their limits (evidence/2026-12-17/broken-builds). Fixed at the source;
proved by `scripts/test-food-body-caps.js` (quick) with failing controls and
the `body-*` mutants.

| Lever | Read in | Before | Now |
|---|---|---|---|
| A field cost on an empty belly | game.js doAction('forage') sweep, cupboard and stash pry, cellInteract thorns and shifting rubble | the cost ran the bar negative (-50 from 10 kcal; -17 seen after fieldDo:patch), deepening the night's starvation deficit | spends what the belly holds and stops at 0, like every other paid action; hunger past empty is the night's starvation |
| Letting an ability go that raised a cap | game.js recomputeActiveSynergies -> settleBodyCaps | Survivor let go left 110 of 100 health; Deep Reserves let go left 12,000 kcal on a 2,400 cap | only when a cap fell (a gained ability never trims a body already past a cap): health is held to the new maximum (lost capacity). The belly keeps the food already in it (the lead's call from canon, 2026-12-18; Steve: "go for realism without eing annoying"): the kcal over the new cap are said aloud, burn down by ordinary metabolism, and no intake raises a belly while it is over its cap (food.js bellyAfter, used by every intake that clamped to the cap; eat()'s own clamp no longer snaps it down). The detector flags a belly over its cap only when it rose |
| A carcass past the pack's capacity | exploit-detector pack check | flagged over_cap (a 30 kg pirarucu on a 24 kg pack) | not a defect: a kill is never refused and its haul is paid by the burden tier (engine/calories.js burdenTier, 'straining' from 95%, Steve 2026-10-06 "weight is a calorie tax"); the detector leaves carcass weight out and still flags any other overload |

Caps that fall outside the ability set (2026-12-18, agent/w14-r3): a bonded
Come Home relic (+10 max health, relicEnhancements.json) unequipped rides in
the pack and keeps its +10, so it cannot overflow. Molt, by hand or cheating
death, healed to the maximum the shed relic gave (110 of 100); it now heals to
the maximum of the skin that wears nothing. A relic gone by any other road is
settled at the next action (tickAction calls settleBodyCaps; the Market God's
Audit already recomputes). No status in statusEffects.json and no feast surge
moves max health or the belly's cap, so no buff's expiry can leave the body
over one. Proved in test-food-body-caps.js with controls and the body-molt-*,
body-caps-not-settled-between-actions, body-relic-pack-loses-bonus and
body-feast-raises-belly-cap mutants.

## Water and upkeep are people's work (2026-12-17, agent/w11)

Steve 2026-12-17, verbatim: "yeah upkeep houldnt be numbers ut a refletion
of villagers simply doiung real work. everything has a ost. dont just fake
it,, flesh out ontent depth ut dont introduue eaningless work just for the
sake of it. go for realism without eing annoying." and "ver few things in
this should be 'dice3 driven". Review items 5 and 18
(evidence/2026-12-17/sense-review). Code: `src/js/havenWork.js`, numbers in
`src/data/haven-work.json`. Evidence:
[evidence/2026-12-17/haven-work](../evidence/2026-12-17/haven-work/README.md).

| Lever | Read in | Before | Now |
|---|---|---|---|
| A villager's own water run | villager-objectives.js objReturnEffect | 2-4 L, arrived clean | what one person carries in Haven's kit by body, skill and season, no roll (two buckets 12 L, a yoke 21 L, the barrel cart about 52 L at full strength), arrives as creek water for the hearth to boil |
| An assigned water run | game.js resolveOneAssignment | R(10,14) x skill, dirty | the same carry rule as an own run |
| The urge to fetch water | villager-objectives.js WATER candidate | below 2 believed water-days, whatever the cistern held | only while the cistern has room for half a load; villagers whose own road keeps Haven (home, belong, peace, survive) go below 3 days and weigh it x1.5 |
| Cistern size | havenUpkeepDay cistern job | 40 L, grown only from an app.js button | dug deeper by 120 L a stage (2 worker-days and 4 stone, or 3 without stone) while a full cistern holds under 3 days of drinking |
| Water carriers | havenUpkeepDay kit job | none | a yoke once Haven has 8 people (1 worker-day, 3 wood), the cart at 18 (3 worker-days, 12 wood) |
| Population upkeep | villagePressure.js pressureDaily | (living - 6) x curve upkeepPer kcal a day from the stores, silent | no kcal drawn. Work, by up to half of the fit villagers at Haven (those with no duty asked first, then those on one), who make no food that day and still eat: firewood (0.5 logs a head above 6 a day x curve scale, x2 in a cold season, plus the boiling), mending (wear 1 a head above 6 a day x curve scale x weather: rain 1.5, storm 2, cold 1.25, snow 1.5; a worker-day mends 14) |
| Unmended wear | havenWork.js toolsFactor, villagerMealDay | none | wear is spread over everyone's kit: past 1 unit of unmended wear a head, every villager's work slows 10% a unit, at most 30%; a day's mending is worked once a worker-day's wear (14) has built up, or sooner once it slows hands |
| An empty woodpile | havenUpkeepDay | none | a cold night: each resident at Haven loses 3 HP |
| Hunger | havenUpkeepDay | none | while the pantry is under 2 days, the cistern and carriers wait; wood and mending go on |
| Muster | havenUpkeepDay, havenWoodlotOpen | none | (2026-12-18, the lead's call; the same rule as w12's partial muster) only work within the monster's reach stops. While no wave-4+ monster is within muster.yardReach (1) of Haven, wood is still cut: people lay in fire.musterKeepDays (6) days of burn, and at least muster.crewMin (2) go out. While one is in reach, nobody goes for wood and the hall burns the pile. There is no flat floor. The sheltered mend and build inside |
| The bearer's water at home | game.js villageMeal, hallCup | the hall meal handed over a 1L bottle; drinking was a separate press | at the hall meal the bearer drinks clean cistern water, 1 L (+50) for each 50 short, none at 95+, never more than the cistern holds; no bottle, no tick, no roll. Drinking at Haven fell from about 1 press a game day to 0.02-0.12 (w13's press ledger, seeds 33001-33008). Steve 2026-12-17: "We want the player making decisions, not just grinding out resources constantly." |

Set on tuning seeds 7201-7204 (play loop 100 days, capable 90 days; neither
the reviewers' nor the goal seeds), as food not made by workers and slowed
hands per villager-day, against the old flat draw on the same seeds (play
loop 167 kcal, capable 24):

| Step | Play loop | Capable | Villages lost (play loop) |
|---|---|---|---|
| base (flat draw) | 167 | 24 | 0/4 (capable 2/4) |
| mending 6 a worker-day | 235 | | 2/4 |
| 10; a hungry Haven still mends | 201 | | 3/4 |
| 14 | 178 (a third slowed hands) | 235, nearly all slowed hands | 0/4 (capable 2/4) |
| 14; duty villagers mend; slowing by wear a head | 97 | 36 | 2/4 (capable 3/4) |

The capable row at 14 found two defects, both fixed: nobody on a duty was
ever asked to mend, and the slowdown read a small Haven's few units of wear
as many days of backlog. Losses on four seeds swing on the raid roll (most
of the last row's deaths were raids at Haven), so losses are read on the
reviewers' panel in the evidence, not here.

On the reviewers' panel (evidence README) villages lost, pooled, went play
loop 14/40 to 11/40 and capable 14/28 to 15/28; the villagers capable panel
alone 4/16 to 8/16. The open item here (no wood under long musters,
vill/capable 7112) was answered on 2026-12-18 by the muster row above. Capable
villages lost went from 14/28 to 13/28, and 7112 is now kept to the end. The 41
cold nights left on 7112 all fall while a monster sits within one square of
Haven (days 31-92). The 6-day lay-in is untuned; boiling burns most of it.
Evidence: [evidence/2026-12-18/haven-muster](../evidence/2026-12-18/haven-muster/README.md).
### Haven's hearth, Form A (2026-12-21, agent/w11-fire)

Steve 2026-12-21: "Warm work needs it but don't let this get tedious. We
don't want this game to feel like a grind." Evidence:
[evidence/2026-12-21/haven-fire](../evidence/2026-12-21/haven-fire/README.md).

| Lever | Read in | Before | Now |
|---|---|---|---|
| The hearth's burn | havenWork.js havenHearthBurn, haven-work.json fire | havenFireBurn: 0.5 log a head above 6 people, times the curve's upkeepScale, doubled in a cold season. It was 0 early and 0 for a small Haven | the night's heat (nightTicks 256) plus the day's cooking (cookTicks 96), at the field fire's rate of a log every 192 ticks. One hearth per seatsPerHearth (12); heat doubles in a cold season; a fraction of a log carries over. About 1.8 logs a day warm and 3.2 cold for one hearth. The boiling burns its own, as before |
| A cold hearth | havenHearthLit; game.js nearFire, sleepQuality, the cook duty, hearthBoil; food.js askSpecialist; journeys.js handsPlan and counterOptions | only villagers were hurt on a cold-season night with the pile short; everything else went on | from a night the fuel cannot feed until wood reaches Haven: nothing cooks or smokes at Haven (the counter's choices and asks are offered blocked with the reason), nothing boils, and the hall sleeps cold (coldhall, heal 20). In a cold season the night costs everyone at home coldHurt, the bearer too. Talk and gatherings are not gated |
| Voice | havenUpkeepDay, havenHearthRelight, havenHearthCause | "The woodpile ran out: a cold night by a small fire." every cold night | one line when it goes cold, with its cause; one when it is lit again; one warning warnDays (2) ahead when nobody can cut |
| Who keeps it | havenUpkeepDay | wood came first only in a cold season; at most half the hands | under a day's fuel, wood comes first in any season, and a lone fit hand at home still cuts |
| A wood ask | game.js resolveOneAssignment wood, havenCutLogs | R(5,9) × skill | one part of the person's cut, no roll: 6.5 × skill and nerve × body × the best woodcut edge they or the stash hold (fell ×1.25, prune ×1.1) |

Measured on seeds 62001-62016, base ae4c4ad5d4 against 2d311a4a7d:

| | Capable, 90 days | Play loop, 90 days | Capable, 200 days, varied |
|---|---|---|---|
| Wood asks per day | 0.131 -> 0.086 | 0.083 -> 0.057 | 0.108 -> 0.085 |
| Cold-hearth nights | 76 -> 108, all in a shut muster | 326 -> 312, all but 5 in a shut muster (5 had nobody fit home) | 0 -> 95, all in a shut muster |
| Villages lost | 2 -> 3 | 8 -> 6 | 8 -> 7 |

Before, a cold night was counted only in a cold season. Now any cold night
counts, though all of them fell in a cold season. No cold night came from
an ordinary day. No survival gain or loss is claimed on 16 seeds. musterKeepDays at 10
instead of 6 moved capable's cold nights only from 108 to 105, because the
shut stretches last weeks. It stays at 6.



These fix four defects w6 found (seeds 62001-62008). Evidence:
[evidence/2026-12-18/haven-fuel](../evidence/2026-12-18/haven-fuel/README.md).

| Lever | Read in | Before | Now |
|---|---|---|---|
| A wood ask under a muster | shelter.js musterPlan, migration.json muster.woodlotTasks | wood was work beyond the yard. A lone or anxious asker was held every day, and the card had said "Each day: gather wood" | while the yard is open, wood is yard work in pairs (the same rule as havenWoodlotOpen). Once the monster is within reach, a crew of crewMin with the nerve still cuts. Re-measured: putting wood in yardTasks stopped bold crews (62001 capable cold nights 6 -> 45), so the yard's rule holds only while it is open |
| A held ask | havenWork.js havenYardHold, game.js assignTask, havenLife.js | accepted silently | a held yard ask (water) is refused and shows disabled with its reason. A wood ask on a shut woodlot is accepted and says it waits on a crew; the row reads "(only with a crew)" or "(held: muster)" |
| Haven's fuel | havenWork.js havenFuelLogs, havenBurnLogs; hearthBoil; havenUpkeepDay | the hearth burned only the woodpile | the woodpile first, then the hall stash's logs, then its branches at a third of a log each (the field fire's FIRE_BURN_TICKS / FIRE_BRANCH_TICKS). Donating wood to the stash says the hearth burns it. The pack is never burned |
| Boiling | (decision) | no press | none added. Water is Haven's job, by Steve's call (STEVE-ANSWERS 2026-12-18: "Haven's job (Recommended)") |

Measured per game day on seeds 62001-62008 (90 days), tip 053978696 vs 5af81b5da6:

| | Capable | Play loop |
|---|---|---|
| Bearer under 15% water | 17.7% -> 17.5% | 13.3% -> 11.3% |
| Boil stalls | 17.4% -> 16.4% | 30.7% -> 23.8% |
| Cold nights | 99 -> 82 | 283 -> 208 |
| Villages lost | 3 -> 3 | 1 -> 3 |

Both new play-loop losses are raid scatters: havenRaidTick is still a roll.
On eight seeds this cannot be told apart from divergence. No survival gain
is claimed.

## Food from work, refused food kept, bigger bins, fish by cause (2026-12-17, agent decisions)

Steve 2026-12-17: "tie to work, but villagers are pursuing different path
with diffferent roles. some gaather wa more, others do moree hunting or
looting, others stay home and ook or proess. but it should be tied to
reality." and "ver few things in this should be 'dice3 driven". Agent
decisions, not Steve's words; numbers set on non-goal seeds. Evidence:
[evidence/2026-12-17/work-food](../evidence/2026-12-17/work-food/README.md).

| Lever | Read in | Before | Now |
|---|---|---|---|
| Villager day production | villagerMealDay, foodStore.js foodTripCatch, homeCookDay (characterGen.json workFood) | a flat kcal a day per villager (villagerDayProduction), whatever they did | only what the day's work brought home: kcalPerPart (1,300, from real return rates; was 5,000) per part out, times ground, season and the person's body, a +/-10% spread inside those causes; water, fire, guard and building bring no food; WORKFOOD=0 restores the flat day |
| Who works food | foodStore.js foodWorkPick, villager-objectives.js | the flat day made roles moot | path, job and temperament leans (pathLean, jobLean, temperLean, homebodies cook) weighed against how short Haven is of targetDays (6) of food (leanWeight 16) |
| Next job | villager-objectives.js objTick | a villager picked about one objective a day | a villager whose objective is done picks again before dusk (work-food only) |
| Nearest piece | game.js pantryDraw floor1 | stopped at the first piece above need, so a fed villager ate about 1,000 of 1,400 kcal and read as starving (blocking healing) | takes the nearest piece when it is within twice the need (Steve 2026-10-14, no fractionating) |
| Food reach (was Thin ground) | foodStore.js foodReach, villager-objectives.js FORAGE distance | a drawn 1-2 tiles (2-3 on thin ground), capped by the person's range, so a forager-profile person never left the first ring | no draw: the person's own range, +1 when half the near ground is bare, a homebody goes out once Haven is half short; the ground is chosen within that reach by what they believe it holds (villager-brain.js spatialScores) |
| Walk on | foodStore.js foodTripCatch (workFood.walkOnParts 0.5) | a forager on a picked-bare patch scraped it for x0.3 and wounded its vigor (40-62% of gather trips) | they remember it bare and walk on to the neighbouring patch that holds food, losing half a part; only with none near do they scrape |
| Asked foraging (w5 2026-12-24) | foodStore.js dutyFood, foodTripHaul; game.js resolveOneAssignment | a 300-600 kcal draw a part x competence x trust, all four parts, stripping two to four patches each part; a lead who runs the foraging was paid it even while out on a trip of their own | the pay of their own trip to that ground (stock, vigor, what they know, season, body), no draw; one patch a day; three daylight parts, home by night; nothing on top of a trip of their own. An asked trip walks as far as their own (foodReach), where it was held to two tiles. Trust still decides whether they go, no longer how much they find |
| Asked fishing (w5 2026-12-24) | game.js resolveOneAssignment (fish), foodStore.js dutyFood, foodGround; villager-brain.js vbrainAlignObjective | a whole day's catch every part worked, then a full gathering trip | one day's catch over three daylight parts, from the water they would choose; the trip after the morning is the rest of that day at the same water; fished out, the day is free and they gather |
| Asked for wood, stone or deadfall (w5 2026-12-24) | villager-brain.js vbrainAlignObjective; game.js standingAskDue | one part at the work, then a full foraging trip | three daylight parts at the work, from Haven, no trip after; out of doors while it is light. Anyone doing asked work drops the errand they had picked but not set out on, and is not called off it to walk with a forager |
| Whoever runs a kind of work, a task lead (w5 2026-12-24) | game.js resolveAssignments; villager-brain.js standingAssignmentOf | paid every part, night too, also while out on a trip of their own: up to four hunts a day | one day's work a day, by the same rules as someone asked: a hunt, the racks or the garden once, wood, stone and deadfall by daylight, nothing at Haven while out; their day is that work, with no trip on top |
| Ground memory and spreading out | villager-brain.js spatialScores, foodTripCatch | memory was the pre-trip estimate; foragers converged on the same patch | memory is what the patch actually gave, fading over 6 days as it regrows; a patch fellows went to this morning is worth 1/(1+n) |
| Cooks on the racks | foodStore.js foodWorkPick; capable.js putByForWinter | put-by at full weight and the bot's winter cooks held through the whole lean season (17-33% of villager-parts in it) | put-by only while the season is ahead; each cook already at it halves the pull; the bot releases its cooks when the season arrives |
| Water run | villager-objectives.js WATER, objReturnEffect (workFood.waterCarryL 20) | a drawn half-day or more, ~12 L | one part per tile out, one 20 L carry by competence |
| The hall meal, side chores, guards, role returns | villager-objectives.js objPick, objAskCompanion; foodStore.js noteFoodReturn | EAT took daylight parts; side chores kept their weight in famine; a guard only watched; unarmed hunters kept hunting | one sitting at dusk; side chores x max(0.15, 1 - need); a guard who walks out with a forager guards and gathers too, and comes home with their own catch (a rally guard who heard a raid only guards); each role weighed by its own kcal per part brought home |
| Hunt-duty wounds | game.js huntDutyWound (characterGen.json workFood.huntWound) | a roll each hunt: 8-22% by temperament over competence, 10-30 health, whatever was hunted | no roll: a dangerous animal turns on the hunter, kill or miss; a big one (10,000+ kcal) only when cornered at the kill; small game never. Guard = competence x (1 + weapon) x stance (bold 0.8, cautious 1.25); short of the threat, 10-30 health by how far short |
| Wildlife regrowth | game.js simEcology | a 30% coin flip for one more animal on each tile, each species, each day | three tenths of a young animal a day carried on the tile (t.wildGrow) until a whole one shows: the same mean, and a lone animal is no longer stuck at one |
| Fish duty | game.js fish duty, foodStore.js takeGameNear | the species picked uniformly from the region list (w14 broken-builds item 1) | the nearest water that holds fish; what is landed follows the fisher's arms and skill (hard fish need arms and tier 1.4; a fisher by trade lands 1.5x), bounded by landKcalPerPart per part and carryKcal; the catch comes out of that water's stock |
| Fish stock by size | game.js simEcology | every fish species 24 a tile, regrowth 0.35 | species above stockRefKcal (500 kcal) hold 24 x ref/kcal and regrow at 0.35 x sqrt(ref/kcal): a big fish is scarce and slow to come back |
| Garden beds (w9 2026-12-18, gardens from real rates) | gardenCultivation.js gardenCapacity, gardenPeopleBeds (gardening.json plot, residentsPerBed, maxBeds) | 2/4/6/9 beds by Haven tier, each an abstract plot | a bed is a 40 m2 household plot; the tier's beds plus one for every 4 living residents, at most 12 |
| Garden yield | gardenBedKcal, gardenHarvestUnits (gardening.json profiles/plants kgM2, kcal100g) | profile units x yieldScale (set by simulation) x codex level, and the keeper's 0.8 x competence x trust | the crop's real low-input fresh yield per m2 x kcal per 100 g x the bed's m2, then weeds, practices, dry spell and magic; yieldScale 1 |
| Garden growth | gardenGrowRate, gardenFrostKills, gardenForecast, gardenTickBeds (gardening.json growth, tender) | maturity counted in calendar days whatever the season | a crop grows by its season's warmth (cool 0.5, cold and frozen 0); a tender crop (cassava, sweet potato, taro, yam) dies in the cold; ripe days forecast through the seasons ahead |
| Gardener practices | gardenPractices, gardenCareFactor (gardening.json practices) | none (the 0.8 x competence haircut stood in for skill) | spacing x1.15 and seed x1.3 from the sower, pest care x1.2 from whoever weeds, a dry spell unwatered costs up to 50%; from a farmer's or gardener's trade (botanist, herbalist: seed and pests) or from 1/3/5/8 harvests brought in |
| Garden labour | gardenLabour, gardenWorkDue, gardenKeeperTurn, villager-brain garden_keeper / keeperHeld (gardening.json labour, laborDaysM2) | sow 16 ticks, tend 16 ticks a day for every bed, harvest 16; the keeper held at Haven every day | sow / weed / harvest 42 / 22 / 36% of the crop's person-days per m2 (the player in time, a keeper from one day); weeds due at 12-14 days; a keeper stays home only on a day the beds have work and forages like anyone otherwise |
| Garden storage | stockPantry keepDays, gardenKeepDays, gardenWaitsInGround (gardening.json keepDays, groundKeepDays) | every garden harvest spoiled in 3 days in the store | a lifted crop keeps keepDays (sweet potato 120, yam 180, roots 30-60, greens 3); cassava and sunchoke wait in the ground while the store is full, up to groundKeepDays |
| Seed saving (w5 2026-12-27, agent decision, the lead's) | gardenCultivation.js gardenSeedWanted, gardenSeedFor, gardenHeldSeed (gardening.json sowing.seedUnits, sowing.held) | a farming village's codex taught it and nothing read it; the seed packet and seed vaults could not be sown | whoever worked with plants, or a bearer who learned it, holds 2 units of a crop back from a harvest as dry seed (out of the food, never spoils, up to 2 a crop); the packet sows once after last frost, a vault each known crop once | measured on its own 16 (90701-90716): no harm, no gain claimed; used in 11 of 32 runs (evidence/2026-12-27/seed-saving/) |
| What the wild takes (w9 2026-12-18, Steve: "Growing things without garden magic should be basically pointless.") | gardenWildFactor, gardenTickBeds, gardenSowValue (gardening.json wild.takePerDay) | a crop lost nothing while it stood in the bed | each day a crop stands in the bed the wild takes 10% of it ((1 - 0.1)^days kept); a plain bed brings at most 1,515 kcal per person-day of its labour in its best month (trade gardener 2,718) against a forage day of 3,900; a daily level-1 Green Thumb cast brings it on in days, median month 13,473 |
| Winter garden (w9 2026-12-18, Steve: "Garden magic is the only way to cultivate in winter.", "Greenhouse needed to grow in winter.") | gardenMagicTakes, gardenMagicGate, cultivateGarden, gardenTickBeds | garden magic grew any bed in any season | in a cold or frozen season magic takes only on a bed under a glazed light; nothing grows there without magic; a light keeps the frost off a tender crop |
| Greenhouse (w9 2026-12-18) | gardenGlassCap, gardenGlazeGate, gardenGlaze, gardenGlazeDue; game.js garden keeper, gardenChoices glaze (gardening.json greenhouse) | none | a light over one bed takes 2 person-days, 6 wood and 2 rawhide or 4 oiled cloth (or 12 fiber woven on the spot, a day more); Haven roofs 1/2/3/4 beds by tier plus one per 8 people; a keeper builds on a day the beds need nothing, only when someone at Haven works garden magic |
| Hunt duty (w9 2026-12-18, Steve 2026-12-17: "ver few things in this should be dice3 driven") | game.js villagerHuntResolve (v.huntStalk) | a random animal weighted by count; a kill on a roll against the hunter's chance | the commonest game on the nearest ground; a day adds the hunter's chance (difficulty, trade, weapon, tracking, knowledge) to a stalk carried day to day, and the day it reaches a whole animal they take it (the same expected kills, no draw) |
| How much a day's hunting brings (w15 2026-12-25, the lead's call) | foodStore.js huntRate, takeGameNear; characterGen.json workFood.hunt (perDay, trade, most, dayParts); v.huntStalk | a hunt people chose, and since w5's asked hunt an asked one too, took half an animal a part of anything it was allowed to take at all: about 1.5 a day, a hare or a warthog alike | the row above, for both kinds of hunt: 0.7 of an easy animal a day, 0.4 of a medium one, 0.15 of a hard one, +0.2 for a hunting trade, plus the weapon, +0.3 for the tracker's gift, times tracking learned, at most 0.95, then the season, their body, magic and wire. What is short of a whole one is kept for that kind of animal and fades over 6 days (trailDays). Difficulty counts twice: it still decides whether they can take the animal at all. This lowers what chosen hunts bring, to about a half for easy game and a third for medium. An empty day is remembered for how much closer it brought them |
| Asked hunting (w5 2026-12-25; replaces the hunt duty above) | villager-brain.js vbrainAlignObjective; game.js resolveOneAssignment, askedHuntHome; foodStore.js dutyFood, takeGameNear | a stalk kept from day to day at the nearest ground, one animal at most, once at dusk; on a day they walked out, the trip back to a beast's ground, which brings no food, and the hunt marked done | a hunt of their own: ground they would choose, what is there, by their hands, one day's work over three daylight parts, on the trip or from Haven. A hurt hunter comes home with all they took. Animals too hard for their hands are no longer stalked, so they no longer wound |
| Hunting taken on as a duty (w5 2026-12-25) | villager-brain.js vbrainAlignObjective (DUTY hunt); game.js forage return | the trip back to a beast's ground: a hide and practice, no food | a food hunt of their own, with the hide when something was taken, and the practice |
| Gifts on a hunt (w5 2026-12-25) | foodStore.js takeGameNear | Tracker, Game Sense and Field Dressing counted only on an asked hunt | on every hunt: Tracker 1.3 times the game found (not on top of tracking learned), Game Sense 1.4, Field Dressing 1.3 times the meat kept |
| Known hands for strange meat (w5 2026-12-25) | villager-mapmem.js mapmemHaulCandidate | up to two for any strange body | a second only while there is still a load for them |
| Residents' trap line (w5 2026-12-27, agent decision, the lead's) | fieldStores.js homeLineNight, homeLineWalk, homeLineTrip, homeLineWeight; villager-objectives.js TRAPS (characterGen.json workFood.trapLine) | a fixed pull of 1.6 (2.4 with thin stores); one roll a trip for 100 to 400 kcal, a pit roll for 400 to 1,000; no animal taken | four real wires (and a pit) on one tile; a night adds the trapper's chance, the animal leaves the tile, a catch keeps 3 nights; the trip weighed by the meat expected a part of the day against their usual food trip, and by the share of that promise their walks have really found. First 16: passed its rule but held (4 Havens starved against 0; one traced to trappers never learning that wires come up empty, fixed). Second 16: HARM, playloop resident-days -223 [-489, -8]: fed neighbours send fewer people to Haven; their snares' meat now counts inside the food they already get. Third 16 (92301-92316): no harm by the rule (resident-days capable -31 [-132, +54], playloop +32 [-144, +224]), but unresolved: 3 Havens starved in the arm and 3 in the base. Confirm (91901-91916): passed; playloop close to the line (resident-days -137 [-307, +3], capable +65 [-70, +206]); no Haven lost that the base kept |
| What a trap can hold (w5 2026-12-27, agent decision) | fieldStores.js trapTakes (recipes.json takes), read by checkTraps, havenSnareDaily and Haven's line | the recipe's own list: eastern woodland animals, so nothing at all in most regions | that list, and what animals.json says is snared (up to 4,000 kcal) or trapped (7,000 to 30,000), but not the region's hunters of people. Yours and the neighbours' too. Measured with the row above: this part is the likely cause of the harm there |
| When a trap closes (w5 2026-12-27, agent decision, the lead's) | fieldStores.js trapNight, trapTaker, read by game.js checkTraps, havenSnareDaily and Haven's line | yours and the neighbours': a 0.4 draw each dawn, a random kind of those there; a mender's wear a coin toss; neighbours set on a random tile near them | nights add up to one (0.4 a night, times 0.65 a level of wary ground: 3 nights fresh); the kind there is most of; a mender's use goes every other catch; neighbours set where there is most and nobody else traps. 91301-91316: no harm (resident-days capable +47 [-37, +126], playloop +66 [-4, +136]; no Haven lost that the base kept). Neighbours take three times the animals (39 to 125 a run); counted since, their ground is not hunted out |
| A catch still alive in your trap (w5 2026-12-27, agent decision, the lead's) | fieldStores.js trapMeet, read by game.js checkTraps; recipes.json alive; characterGen.json huntWound (guardBy.known 1.75, bearerHungryKcal 500) | rolls, and only two animals: a rattlesnake in the box 60% for 8 to 14 (15% if you knew the recipe's third level), a boar in the pit 35% for 12 to 20 (10% for 5 to 10); its venom never ran or wore off | any animal with a close defense in a box, pit, weir, basket or trotline, read as a hunter's wound is: threat against your guard, 10 to 30 health when you fall short, nothing when you do not. Going in blind, alone and unarmed now always costs (boar 19, snake 18 and real venom, deer 15); knowing the trap's safe way, fed, rested and unhurt costs nothing from a snake, and nothing from a boar with a weapon in hand. 16 on 92701-92716: no harm, but it says nothing of this row: no bot was hurt at a trap in either arm. PREPARED runs 94401-94416 (traps-prepared): not knowing the way, 2.7 wounds and 38 health a run, 7 of 16 runs hurt; knowing it, 0.13 and 1.5; no harm to Haven seen |
| The gill net, theft from your snare, being seen at theirs (w5 2026-12-27, agent decision, the lead's) | fieldStores.js netNight, lineThief, lineSeenBy (RATES) | net: a 0.35 draw each dawn, 1 to 3 fish at random; theft: up to 0.25 a catch within 6 tiles of a fire; seen: 0.35 | net: nights add up to one at 0.35, one fish for every 6 in the water, 3 at most; theft: a walker passing within a tile whose haven's hunger (0.75 famine, 0.5 under a day's food) outweighs their giving, caution and trust; seen: the walker or the fire within a tile, in daylight. 16 on 92701-92716: no harm; no bot took a fish off a net, and theft and being seen were too rare to judge |
| Refused surplus (CAPDOOR) | villagerMealDay | the share a full pantry refused vanished while the ledger recorded it given | on by default: it goes into the villager's own store, what that cannot hold is eaten at the fire; the ledger records only what the pantry took (CAPDOOR=0 restores the old leak) |
| Bigger bins | havenLife.js 'storage', foodStore.js startStorageBuild (characterGen.json storageBuild) | the play loop had no door to storage | Build bigger bins: 24 day-parts of hands (+12 a tier; a builder halves, stash halves again), done by residents as their home chore; a tier is pantry cap x1.5 and +20 L cistern. Fixed w9 2026-12-18 (w14 broken-build search): a tier multiplied the cap read through pantryCapKcal(), which already holds the Longhouse x1.25, so tiers compounded at x1.875 (1.85M kcal by tier 5 on seed 9401); a tier now multiplies Haven's stored cap once (759k by tier 5) |
| Preserved food and the cap | havenFoodNeed | | decided no: preserved food stays inside the fresh cap (capLost 0 in every work-food arm with bins and CAPDOOR) |
| Lean season | villagePressure.js isLeanSeason (read by the lean warning, lean upkeep, hardSeasonAhead: winter put-by and winter-first) | softened food < leanBelow 0.85; temperate winters 0.85, so 0 lean days in 576 fixed runs (w5) | the land's own season food (before seasonSeverity softens it) at or under 0.85; eastern-woodland, temperate-Europe and east-Asian winter food 0.85 -> 0.7. Fixed landing: 0 -> 60 lean days in 100; villages lost playloop 6 -> 6, capable 7 -> 16; varied: playloop 9 -> 7, capable 9 -> 9 (71001-71024) |

Measured (non-goal seeds 71001-71024, 100 days, base 302942de7 against the final tree; evidence README): villages lost fixed playloop 7 -> 6, fixed capable 19 -> 7, varied playloop 4 -> 9, varied capable 13 -> 9; wins 6 -> 6, 0 -> 1, 8 -> 3, 0 -> 1; capLost per run 258k/89k/202k/22k -> 0 in all four. The varied play loop is worse and is open. goals-eval (12db63acb): gardens-worth-it **slipped, confirmed** for both bots: a forage-day now brings 11.5k-18.8k kcal against a garden work-day 1.8k-3.3k (baseline forage 0.8k); not resolved, the threshold is unchanged.

## Food kept back, Feed it and the winter put-by (2026-12-16, agent decisions on Q25-Q34)

Agent decisions on the parked questions (docs/OPEN-QUESTIONS.md, recorded as
agent decisions, not Steve's words), for ledger C14. Steve 2026-12-15: "We
can't get away from having actual items that add weight and go in an
inventory, to be processed back at home. Food should be one of the biggest
limiters to success and survival of a haven. Everyone has to eat." Evidence:
[evidence/2026-12-16/food](../evidence/2026-12-16/food/README.md).

| Lever | Read in | Before | Now |
|---|---|---|---|
| Kept share of a day surplus / carried haul | villagerMealDay, forage-trip return, villageLives haul (foodStore.js keepSplit, keepHaul) | the untrusted or selfish share vanished; flat selfish 50% / pragmatic 80% of a big haul | kept share by sharing style (characterGen.json sharingPot.keep, 0 generous .. 0.8 hoarder) plus temperament (temperKeep, -0.1 .. +0.1), dried into the keeper's own store (x0.8 kcal, 15-day shelf; a preserver keeps better); a full store (10,000 kcal) sends the rest to the pantry |
| Food work of someone sent home to help | foodStore.js foodWorkPick opts.owed, villager-objectives.js objPick, party.js sendHome, sendHomeFoodOwed | a trip picked while away went ahead; food work weighed only by the pantry's own need | re-weighed from Haven on being sent home; while owed runs hold them, food work weighs as the whole need (1), role and skill choose the kind; the stores reading better first end it with nothing owed (agent decision 2026-12-26) |
| A keeper's meals | villagerMealDay | own catch, then the pantry | own catch, then their own store, then the pantry |
| Kinds in the pot | stockSurplus, duty catches | generic "Foraged food" | meat / fish / greens by duty, path and former work |
| Trampled garden bed | commonsRaid | dies | growth starts over, crop lives |
| Feed it (bearer) | foodStore.js feedIt, play loop evening | none | 1,500 kcal for L1->L2, 3,000 for L2->L3 of a held ability or skill, from the pantry above 8 fresh days (was 4; set on non-goal seeds), once a day |
| Feed it (villagers) | villageFeedTick after the evening meal | none | 2,000 kcal for 5 track XP; the pantry feeds one resident a night (least grown; since 2026-12-28 every resident the plenty line allows, see the top of this register); a keeper from their own store above 2 days of their meals |
| Hungry Haven sharing | foodStore.js hungerShareTick, from villageEats before the empty-pantry count (characterGen.json sharingPot.hungerShare) | keepers held their stores while Haven starved | when the pantry is under 2 days of what Haven eats, keepers bring out their stores by temperament: keep under 0.3 at once (holding 4 days x keep), under 0.6 once the pot is under half a day, the rest only on the last hungry night and then half, bonded friends first; an unbonded hoarder (keep 0.7+) may slip away with their store (25% a night); a dead keeper's store goes to the pot |
| Keeper growth while Haven is hungry | feedGate | a keeper fed from their store above 2 days of their meals | no growth from a keeper's store while Haven is hungry (hunger level above 0) |
| Winter first | feedHeadroomKcal, feedGate | none | with a hard season within 14 days (season food -20%), the pantry feeds no growth until 20 days of what Haven eats are preserved; keepers hold their whole store |
| Winter put-by | foodStore.js winterPutByOpen, read by prodThrottleEngaged | above 4 fresh days food workers turned to wood, water and stone | while a hard season is within seasonLookDays (or here) and less than leanReserveDays is preserved, nobody eases off food work |
| Rack size | game.js cook duty (resolveOneAssignment), characterGen.json racks | 125 kcal x roster x (shelf - 2), about one day of food | 2000 (about 12 days at a 15-day shelf; a preserver's longer shelf holds more); set on 96 non-goal seeds (500: +3.2, 2000: +5.3 days) |
| Keeper growth needs plenty | foodStore.js feedGate | a keeper fed growth from their own store above 2 days of their meals | only while Haven's pantry is above the plenty line (food-solution-power: power tracks the Haven's food, not hoards) |
| Garden keeper cover | gardenCultivation.js gardenKeeperTurn, gardenStandIn (gardening.json volunteer.standIn) | a keeper who died or left held the beds by name; a keeper away, sheltering or leading other work left them to weed; no lean-season harvest in 16 census runs | a dead or departed keeper is replaced by the volunteer rule (+1.0 +/- 1.9 tuning, +2.7 +/- 1.6 holdout days); the day stand-in (first free hand works beds the keeper cannot) ships off: +1.0 tuning but -0.4 +/- 2.0 holdout against replacement alone; winter yield was the gardener's own competence (occupation, practice, cautious 0.9) x trust (replaced 2026-12-18 by practices, see Gardener practices); set on 96 + 96 non-goal seeds (see evidence) |
| Pulling-weight ledger | tracks.js creditDeed (deedForHaven) | every deed counted whole | a deed on Haven duty counts whole; on their own pursuit only 1 - keep share |
| Brain: Haven work vs own pursuit | villager-brain.js scoreCand | personality blind | Haven chores x(1 - 0.4 keep), own pursuits x(1 - 0.25 (1 - keep)) |
| Bots' winter put-by | capable putByForWinter (maker, merchant, caregiver inherit), playloop counter | none | a cook on the racks (two at ten residents) while hardSeasonAhead; the play loop smokes meat instead of cooking it |

Measured (goals panel only, 16 seeds x 90 days plus 8 x 200, same bots both
roots): run-length **slipped** for capable, from a mean ending day of 91.5 to
78.4 (Steve: 80-120). Feed it accounts for about 5 of those days (83.5 with it
off). Capable Havens are lost on 12 of 16 seeds, against 7 before; turning
Feed it off does not restore that. selfishness-by-personality and
villagers-own-paths are newly met, and food-limits is met for both bots. The
change is not cleared.

Follow-up, same day, on non-goal seeds (evidence README, first section):
- **Hungry-Haven sharing and the 8-day plenty line.** On the merged game the
  branch is +11.1 +/- 3.5 days over the merged base on 96 tuning seeds and
  +7.1 +/- 3.2 on 96 holdout seeds. Feed it at 8 days costs nothing
  measurable (+1.2 +/- 1.6 on 480 seeds).
- **Winter put-by.** +8.9 on the tuning seeds and +0.5 on the holdout.
- **Goal seeds, run once.** run-length is still 79.1 against 88.1 for the
  merged base: not cleared.


## Reachable work-refusal follow-up (2026-11-28)

The [real assignment-refusal renderer exception](../evidence/2026-11-28/assignment-refusal/README.md) blocked the existing food-deal and known-goal appeal options. Guarding the absent Back button restores their availability; existing obedience, trust, one-portion price and task settlement are unchanged. Prepared real UI/Game contrasts verify Leave it, an actual250kcal soup payment, goal-aligned wood work, saved assignment and Continue. The original campaign's later accepted request returned4wood; this is a separate natural result. Restored delegation can affect resources/survival and must not be described as human-neutral merely because the headless policies do not load app.js. Fresh seven-policy/all33 maintenance hashes and metrics agree with the parent in these seven cases; the real comparison remains review_required for insufficient sampling. No numeric tuning or new outcome rule.

## Actual preparation and retained evolved cultivation (2026-11-28)

The [food repair](../evidence/2026-11-28/food-recovery/README.md) preserves actual private butcher/cook/smoke results until edibility is learned, rather than reprocessing them into35kcal/raw text. It keeps unknown flesh unavailable as food, preserves poison/parasites/portions and commits completed Pack work. Legacy lost outcomes are not reconstructed. This restores an authored food route; no claim of unchanged human survival follows from unchanged prices.

The [evolution repair](../evidence/2026-11-28/evolution-choice/README.md) exposes the actual earned choice and retains root cultivation for a player's or resident's own evolved ability. No new ability/slot/mastery is granted. Actual L3 cultivation remains200kcal/16ticks/12days with the existing2.5 yield and daily limit. The original run proves the chosen form,150-kcal dawn delivery, later paid cultivation and Continue. This restores availability and can affect food/progression; it is not a numeric rebalance. Correcting an earlier night warning after a later meal changes narration only.

Real neutral maintenance uses seven policies, one seed each, all33 metrics and observer-on/off jobs. Comparing the food candidate to the final evolution candidate yields identical per-policy contracted values in those seven cases, with existing unknowns; the real scorecard remains **review_required** for insufficient samples. This is a bounded diagnostic, not a16-seed screening study,64-seed holdout, useful NPC-evolution census or survival clearance. Any proposed numeric tuning still needs the prescribed matched cohorts and tradeoff review. No default-off experiment or golden combat threshold was changed.

## Completed combat durability and visible earned effects (2026-11-27)

The initialized settlement transaction now also wraps final combat completion; it requests the ordinary checkpoint after native theft/counterplay and existing outcome hooks. This changes recovery from a closed tab, not damage, food payment, AI, yields or pressure. The failed first browser replay showed correct screens but uncommitted outcomes; final two-height replays preserve the actual lost/returned weapon and exact one-portion counterplay before unload and in six independent recovery processes. Journal normalization and garden receipts reveal existing knowledge/growth without granting or tuning it. Real seven-policy neutral maintenance with all33 metrics and frozen-runtime430 quick/1,171 full checks pass. No survival or win-rate improvement is claimed. The natural day-nine baker used Ella's actual work to craft a replacement knife; the earlier0/64 controller gap remains unresolved. [Checkpoint6](../evidence/2026-11-27/build-consequences/README.md) retains adverse pilots and the next player/villager ability-parity investigation.

## Completed tile results and phone-loss persistence (2026-11-27)

Hunts now update the visible resources/creature immediately and commit the completed action through the existing saver. This changes recovery after a killed phone tab, not native damage, food costs, hit odds, yield or AI. The initial browser pilot retained stale HUD and missing immediate-storage failures. Both phone sizes now retain every paid attempt, actual wound and final carcass before leaving; separate recovery processes load the original bytes unchanged. Unchanged refusals request no new checkpoint. Stalk copy now reports settled range rather than invented footprint age or travel heading. Actual seven-policy neutral maintenance qualifies the apparatus; no balance gain is claimed, and earlier0/64 controller outcomes remain unresolved. [Checkpoint5](../evidence/2026-11-27/tile-outcomes/README.md) also retains the natural raccoon weapon loss and hidden end-of-fight narration as the next repair.

## Local trail refusal and reviewed meal convenience (2026-11-27)

Follow fleeing prey now refuses without payment when no current bolted animal exists; Read Sign/Track stop inventing fresh sign from lifetime sightings. Multi-portion eating repeats native bites, risks and ticks until full or interrupted, retaining single-bite combat. No yield/pressure/victory numbers changed. Same current controller on both frozen Game roots gives identical all33 outcomes across64 pairs, no validity errors; review_required and no human-quality claim. Native risky-bite equivalence and real paid/Cancel/Continue touch proof qualify the narrow change. [Checkpoint4](../evidence/2026-11-27/trails-meals/README.md) retains limitations, including the newly observed stale Hunt HUD.

## Nearby-request controller coverage (2026-11-27)

A separately declared same-Game experiment enables only already-ready local handoffs; explicit COMPETENT_VILLAGE_REQUESTS=0 preserves the prior controller. It completes35 visit reports and2 food gifts in27/64 runs. Both arms win0/64; capable mortality rises and its one Table entry disappears, while the three livelihood profiles have lower player mortality. All33 metrics and exact reproduced cases remain review_required. No Game price/yield/pressure tuning. [Checkpoint3](../evidence/2026-11-27/controller-requests/README.md) separates this from the prior Game intervention, records limitations and selects continued cause tracing and actual player flow as next work.

## Physical errand settlement (2026-11-27, candidate only)

Bring requests now settle through actual nearby food gifts, rather than remote forage turn-in with a phantom500-kcal pantry grant. Visit requests require returning a report instead of remotely crediting5 integration. New bring offers promise gratitude; no item is fabricated for legacy barter copy. Native gift substance, food intake and3-tick settlement remain. This is a progression/resource intervention: [checkpoint2 and all33 outcomes](../evidence/2026-11-27/worth-playing/CHECKPOINT-2.md) retain the matched16-per-policy comparison as review_required. Maker deaths/run0.5→1 is a signal to investigate. An exact maker27006 replay isolates remote creek credit versus an unfinished report; the unchanged bot never uses the new return action. No difficulty/yield/price knob was adjusted to offset this. Next: a separately declared same-Game controller coverage experiment, actual player-visible reporting and continued natural play; no small-effect or general survival clearance.

## Current reserve investigation (2026-11-27)

Use [the current report](STATE-OF-UNION-2026-11-27.md) and [evaluation routing](EVALUATION.md). The current33-metric livelihood screen has0/64 wins and60 community losses; the distinct fuller-controller screen has50/64 wins and the independent reference47/64. Those are strategy descriptions, not a matched causal comparison or ordinary-player difficulty. Cooperative roads can include actual covenants; the earlier absence inference below was wrong.

An exact-row trace isolates capable27001's day68 failure as five empty communal settlements with thirteen known living people, not mass human death. New read-only reserve status, visible countdown and normal donation route address that hidden rule. Prepared three-seed mechanics and two-height touch flows prove the warning's timing, cancellation, transfer, Continue and recovery; a no-gift control still scatters. The fresh64-pair compatibility comparison preserves every observed33-metric value and remains review_required for unknowns. No numeric deadline, yield, pressure, NPC or policy change. Next: observe a person's prediction and actual response before selecting a balance lever. See [reserve evidence](../evidence/2026-11-27/reserve-warning/README.md).

## Initial integration investigation (2026-11-27, superseded interpretation)

The Claude difficulty curve and village-loss model are now included in the combined candidate, alongside later Muse fixes. No new numeric balance lever was tuned during this integration. One current observer/controller on both roots gives 0/64 candidate wins for capable/maker/merchant/caregiver and village loss at mean 71–74 days; the public baseline won 64/64. This large multi-system comparison does not isolate a cause. Retain review_required; inspect real starvation/scattering, raid, water, succession and Table-opportunity trajectories before changing a lever. Current full 31-metric comparison is in evidence/2026-11-27. Steve’s 80–120-day average ended-run intent remains the design reference. Fresh reference/chaos/dark/league screen wins 45/64 with mean runs 98–110 days and no village losses; these are different policies/seeds, not a causal comparison. Wins exceed the working target, route/god diversity remains narrow, and league never takes a distinct league road. A duplicate sponsor-ID combat softlock was fixed without RNG or numeric tuning. Investigate player affordances and intended route execution before selecting a balance lever.


## The difficulty curve (2026-11-15, branch only, measured)

Steve 2026-11-15: "progressively more difficult to survive", "Early survival
should be easier", "we are tuning for village deaths not bearer deaths".
One data table, `src/data/difficulty-curve.json` (read by
`src/js/difficultyCurve.js`), now sets these levers by game day (keyframes
1/21/45/70/90, linear, flat after 90; neutral when missing or disabled):

| Lever | Read in | Before | Day 1 -> 21 -> 45 -> 70 -> 90 |
|---|---|---|---|
| Raid roll when ripe | havenRaidTick | 18% | 6 -> 18 -> 30 -> 40 -> 45% |
| Raid cooldown | havenRaidTick | 7 d | 10 -> 7 -> 6 -> 5 -> 4 |
| Extra raiders / raid cap | havenRaidTick | 0 / 5 | 0/5 -> 0/5 -> 1/6 -> 1/7 -> 2/8 |
| Village-strength raiders | havenRaidTick | none | +1 per 4 living villagers past 5, weight 0 -> 0 -> 0.5 -> 1 -> 1 |
| Fresh top-wave raiders (share of slots) | havenRaidTick | 0 | 0 -> 0 -> 0.2 -> 0.4 -> 0.6 |
| Siege gorge per lingerer-night | havenGrowthDaily | x1 | 1 -> 1 -> 1.5 -> 2.5 -> 3 |
| Carry-on through the houses (no fleeing inside; palisade -1) | havenRaidTick | none | 0 -> 0 -> 1 -> 2 -> 3 |
| Roaming monster cap | worldMonsterCap wrap | +0 | -1 -> 0 -> +1 -> +2 -> +2 |
| Stranger (alien) encounter roll | apRollEncounter | x1 | 0.5 -> 1 -> 1.2 -> 1.4 -> 1.5 |
| Villager daily production | villagerMealDay | x1 | 1.1 -> 1 -> 0.92 -> 0.85 -> 0.8 |
| Population upkeep, kcal/day per living villager past 6 (x1.5 in the lean season; since 2026-12-17 worked by villagers, not drawn, see the first section) | villagePressure.js pressureDaily | none | 0 -> 0 -> 60 -> 120 -> 180 |
| Season and place: food and water abundance (region base x season, e.g. woodland fall food 1.35, temperate winter food 0.85, Sahel dry food 0.48 / water 0.39); applied to villager production, the player's forage yield and each water haul | villagePressure.js seasonAbundance | x1 | table in difficulty-curve.json pressure.abundance |
| Severity of the scarce side of a season (plenty is never scaled) | seasonAbundance | none | 0.5 -> 0.7 -> 0.85 -> 0.95 -> 1.0 |
| Daily raid on a villager away from the Haven | villagePressure.js awayRaidTick | none | 0 -> 0 -> 10 -> 16 -> 22% |

Overtime knobs still stack on top after day 90 (the tier deltas are kept).
Pressure on big villages (Steve 2026-11-15, "I want all those pressures"):
the upkeep, season and away-raid rows. Season and place (Steve 2026-11-15,
"Season and location should introduce different pressures") make some
starts plentiful and some barren. Measured and tuned in
`evidence/2026-11-15/village-pressure/README.md` (winter food 0.5 lost
15/16 capable villages on the woodland start; 0.85 loses 8/16). A season is lean when food is under 0.85; the lean season is announced 10 days ahead with the
stores and the mouths. An away raid is a real fieldFight settled through
hurtVillager. Also: deeds with a `work` value in `tracks.json` count as
pulling weight on the freeloader clock ("most activities should count
towards pulling weight"); the clock subtracts the 7-day work rate from net
pantry take, for the bearer and villagers alike.
Also on this branch: lingering raiders do not hunt a successor (Q11), and
`ladderCashOut` waits for day 90.

Measured (64 holdout seeds 190423-190486, base vs candidate, one collector;
`evidence/2026-11-15/difficulty-curve.md`): villages reaching the end
reference 97% -> 95%, capable 94% -> 88%, competent 61% -> 44%; villages lost
0 -> 2, 2 -> 8, 24 -> 36; wins 62 -> 56, 54 -> 44, 24 -> 9; mean ended-run
length 97.9 -> 95.4, 92.9 -> 97.9, 84.0 -> 79.7; first bearers lost by day 21
11 -> 7, 10 -> 6, 6 -> 3, but more lost on days 22-60. Community warning:
reference villagers alive at the end 41 -> 22, villager monster deaths x2.6.
Sensitivity: raid levers do not lose reference villages even doubled;
production is a cliff that kills capable villages long before reference ones
(x0.45 from day 70: capable 16/16 lost, reference 3/16). Reference stays
above the proposed 35-60% band; the lever that would place it there is a
design call (population-scaled upkeep, a storage-testing winter, raids on
the people away working). Unknown: maker/merchant/caregiver, the neutral
proof refresh, phone receipts for the hidden cash-out button.

## Real ability draft and track thresholds (2026-11-14, branch only, not shipped)

Progression lever, Steve's ruling for Phase 2 item 3: level-up sheets (player
and villagers) are drawn from the whole eligible pool by rarity and by what the
holder already has, instead of 3 of the next 6 entries of one kit; the player
may reroll or banish for kcal (4 each per run); track thresholds went from
18/48/96/192/384 to 18/32/50/72/98/130/168/215. All numbers are data
(`godpaths.json` `rules.offers.draft` / `reroll` / `banish`, `tracks.json`
`thresholds`); `draft.enabled: false` restores the old sheet.

Survival relevance: the old fixed order handed everyone each kit's first,
life-keeping entries; the draft does not, and it charges food for rerolls.
Measured on capable only, 12 seeds, 150-day cap: wins 12/12 before and after;
sheets per run 9.58 -> 13.75; bearer deaths per run 1.67 -> 1.92 (not separable
from noise at 12 seeds); payoffs held 0.67 -> 1.33; abilities on one path
3.42 -> 4.92; active synergies 4.83 -> 5.33. Two intermediate threshold tables
each lost a different one of four seeds. Detail and tables:
`evidence/2026-11-14/real-draft.md`.

Unknown, and owed before this is treated as cleared: the 16-seed matched
screen and 64-seed holdout for capable / maker / merchant / caregiver, the
observer-neutral proof refresh, villager outcomes (they level on the same
scale and now see more sheets), and the phone receipts for the sheet's two new
buttons. Decision: land on the branch for review; do not tune these numbers to
a win-rate target.
## Knowledge wiring (2026-11-14 candidate, unmeasured)

Steve: "No pity, that's why we have skills that can be improved. Knowledge is
the pity system." Before this change all 17 `unlock` ids, 11 mechanical keys
and 15 mapped targets in `src/data/knowledge.json` had no reader. They now do
(`node scripts/audit-knowledge.js` prints the full table; the guard is
`scripts/godpath/test-knowledge-wired.js`). Every one is an addition or a
removed penalty for someone who holds the skill; nothing that was free is
locked. No sweep has been run: the direction of each lever is known, the
size of its effect on survival, community and progression metrics is not.

Survival-affecting levers added (holder = the player unless stated):

| Lever | Skill | Effect |
|---|---|---|
| Boil time | purify_boil L1 | 32 -> 24 ticks per boil; fuel x0.8 (L2) / x0.6 (L3) |
| Solar purification | purify_solar L1-3 | 1 / 2 / 3 L of risky water made clean per clear day, no fire; L3 1 L under cloud |
| Rain fire | fire_rain L1 | the -0.25 friction-fire rain penalty is waived |
| Cold-night exposure | shelter_debris L1-3 | health loss 15 -> 10 (L1) -> 4 (L2) -> 1 (L3) |
| Wound infection | wound_care L1 | daily wound-fever / lockjaw chance halved below 40 health |
| Wound death | wound_care L3 | with the player at Haven, a villager's wound that would kill holds at 1 health |
| Disease resistance | herbal_medicine L3 | 30% chance a mundane contraction never takes hold |
| Night travel | star_navigate L1/L3 | night encounter surcharge x1.5 -> x1.35 -> x1.10 |
| Encounter slip-away | animal_behavior L3, tactics_small L3 | +0.3 each on the existing avoid roll |
| Night detection | nocturnal_patterns L3 | 0.15 -> 0.30 (authored value; L2 unchanged) |
| Strike criticals | anatomy L2/L3, fear_manage L3 | 10% / 20% for x1.5; +15% at or below 40% health |
| Party tactics | tactics_small L1-3 | villager strikes +1 (L1), x1.15 (L2), x1.3 (L3); villagers who know it count |
| Crafting | tool_knap L1, cordage L1 | stone / vine / fiber recipes 85% -> 100% (blind 35% -> 60%); L3 knapping +2 tool uses |
| Traps | snare_wire L1, mending L1/L3 | wire snare 2 -> 4 uses; one mend for 2 more uses; 50% of catches cost no use |
| Smoking meat | preserve_food L1 | the solid job (0.95x, 30 d) without the rough first try |
| Trauma | fear_manage L2/L3 | marks land at 50% / 10%; a villager who knows it takes half the fear from a monster attack |
| Grief and cheer | ritual_meaning L2, morale_keep L2/L3 | village grief days halved; cheer +1 / +2 days; any living member carries it |
| Integration | system_theology L2/L3 | integration gains x1.2 / x1.5 (faster ability slots) |
| Away-forage haul | plants known by that villager | x1.0 knowing nothing, up to x1.4; never below the old haul |
| Forage ground choice | plants known by that villager | villagers work the ground they know first; unchanged for one who knows nothing |
| Villager hunt | track_read (villager) | the hunter's own tracking multiplies their find chance |

Techniques (skill + ability) also became mechanical: Precise Mend (healing
x1.5), Ghost Trail (hunt finds x1.25), Still Hunt (+0.15 night hunt),
Surgical Grace (one heal in four doubled), Clean Transfer (no wound
infection), Steam Veil (rain cannot stop or tax your fire), Owl's Ledger (no
night encounter surcharge), Peaceweaver, Deep Read, Front Runner.

Watch items for the first sweep, either direction: Precise Mend and Ghost
Trail unlock for anyone who knows the skill, because `field_medicine` and
`tracker` are now skill-lane abilities carried by the same skill, so a
wound_care knower heals x1.5 on top of the existing triage / field-medicine
multipliers; away-forage hauls can only rise; integration can run up to 50%
faster. The seeded errand panel in `scripts/test-person-trust-20261108.js`
was re-pinned (FORAGE 2 -> 1, WATER 187 -> 191, EAT 59 -> 64) with the
bisected mechanism recorded in the test. The balance observer proof was not
refreshed here (it was already stale on this branch).
## Trigger layer and status currency (2026-11-14 candidate, UNMEASURED)

Lane branch `worktree-agent-a4c322e76b4aeb673` (build engine phase 2, items 1
and 2). No balance panel has been run on it; every claim below is what the
code and the proof tests do, not a measured effect. Measure before merge
calibration:16 matched screening seeds per policy, then64 holdouts, all23
metrics, with a fresh observer proof (Game inputs changed).

Enemy-pressure levers that moved (monsters.json `attacks[].status`, landed by
`Game.seAttackStatus` from `tbDamage`): burn on Sun-Charged Bite0.5, Sunflash
Lunge0.35, Full Discharge0.4, Eureka0.5, The Broadcast0.35; slow on Lure and
Grasp0.5, Death Coil0.6, Sporefall0.4, Dust-Choked Charge0.4, Cliffhanger
Drag0.5, Catch Up0.5; bleed on Raking Claws0.4. Burn is3 HP a turn for three
turns (two stacks at most) and goes through `wornDamage`; slow halves the
player's movement for two turns and now also caps what a slowed monster or
villager walks through `tbStepToward`. Expect more incoming damage and fewer
clean retreats against those twelve attacks; watch bearer and companion
deaths, retreat use and first-bearer survival.

Build levers that moved: all seven synergies that multiplied strike damage
flat (cornered_fury1.25, ringcraft1.3, trade_of_blows1.25, borrowed_surge1.4,
loud_and_proud1.2, blood_rage1.2, blood_iron1.25) plus master_of_flame
(cook.kcal1.25) and living_armor (armor.flat+15) lost the multiplier and
gained a triggered behaviour; evolutions system_combat__apex1.6→1.2 with x1.75
on targets under half health, system_combat__untouchable dodge+0.25→+0.15
with a hesitate on dodge, system_dark__ascendant1.8→1.4 with a50% fear. Four
abilities apply burn or slow (pyrokinesis, fusion_reactor, static_toss at
level2, landslide). Seven status interactions exist where one did. Villagers
who hold blood_frenzy, feast_engine, trophy_room or any synergy with a trigger
now get the effect in tactical fights; before, eight of ten payoffs were
player-only. Net strike damage for a synergy-heavy player build is lower on
paper and control is higher; whether that is a survival regression is unknown.

Known unknowns: villager synergy holders are rare (12 held days to discover),
so NPC exposure may be near zero in a panel; read opportunity before calling
any lever inert. A save made before this change keeps the old evolution
multiplier copied on the ability and also gets the new trigger. Decision: land
as plumbing plus content for measurement; do not tune these numbers to a
win-rate target.

## Partial food transfer granularity (2026-10-21)

Player decision lever: whole units from a large pack stack can now be donated
up to current pantry room while retaining the remainder. Gift rewards use only
transferred calories under existing per-gift rules; taking gifts back still
revokes owed rewards. No crop timing/yield, capacity, food/ability price or time
cost changed. The UI saves completed gifts and explains failed persistence.

Game-only64-case screen on the old controller preserves all23 and exact Game
hashes. Separate same-Game controller screen keeps wins16/7/9/8; caregiver
deaths/run1.375→1.5 is a regression_watch, not an automatic verdict. Nine cases
change some metric;18 independent root/case replays preserve the reported hash,
row and all23. Both82-job long audits have eight true observer controls. All ten
extended cases per arm end through309 without watchdog recovery.

Actual gifts23→15, gift kcal46,465→49,065, with ten partial transfers in seven
campaigns and no receipt disagreement. Crop intake1,715,632→1,730,323 and
nourishment1,671,820→1,686,773; measured spoilage7,485,137→7,392,297. These
are exploratory coupled policy effects, not independent small-effect evidence,
net profit or broad playstyle clearance. Retain the caregiver watch and the
unallocated residual. Decision: ship the real player portion action and shared
controller; measure earned Gardener and upper-tier opportunity before Muse's
numerical calibration. Do not optimize these numbers to a win-rate target.

## Donation controller methodology (2026-10-21)

No Game lever changes. The controller's contribution timing now follows actual
food transfers, and its safe-food reserve excludes unusable items. Capacity
preflight avoids futile whole-stack gifts; a second donation decision now
honors its documented two-day reserve and the same safety rules. This can
change forage timing, survival, community trust and progression; compare all23
per policy as a declared controller revision. Do not restore wins to a target.
The direct-donation observer checks physical receipts independently of native
policy counters. Partial player transfers and earned build cohorts remain
follow-ups; retained garden-transfer evidence supplies the tradeoff decision.

Current64-case screen remains review_required: wins15→16/6→7/9→9/8→8;
deaths/run rise for capable/maker/caregiver. Fourteen independent changed-case
replays match hashes/rows/all23. Both82-job long arms pass eight real neutral
controls each; all ten extended cases per arm reach real endings through309.
Claimed180 gifts versus97 physical transfers become23 matched gifts, with
83→0 refusals. This is accounting accuracy, not increased sharing: actual
gift calories493,516→46,465, crop intake1,719,837→1,715,632 and measured
spoilage7,058,265→7,485,137. Named pack snapshots expose unsafe meat gifts
but do not justify every lost safe crop gift. Decision: share the truthful
controller with watches open, then add the real partial-transfer action;
do not calibrate crop prices or label the storage result an improvement.

## Solo campaign methodology (2026-10-21)

No Game lever, crop timing, food price, haven capacity or ability changed.
The driver continues living solo campaigns; community history persists through
recovery. Report snapshots no longer create NPC agency defaults. All23 metrics
match across64 paired current-policy cases;54 Game hashes differ, so this is
not equivalence. The named historical cutoff case loses at164 instead of being
stopped alive at162, with communityLost1 on both arms. Preserve that loss and
the prior garden warnings; neither longer observation nor unchanged win rate
clears calibration. Controlled funded isolation proves continuation mechanics,
not naturally sustainable solitary play. Decision: share this measurement fix
before harvest/storage improvements and Muse's numerical calibration.

## Garden controller methodology (2026-10-21)

No Game lever changed. Real player harvest/preparation/meal/storage behavior is
added to the shared simulation policy, with original food/seed/labor/power prices.
Same corrected Game on both arms; only competent.js changes. All23 retain the
explicit methodology label and review_required decision. Wins16→15/7→6/8→9/10→8
for capable/maker/merchant/caregiver; deaths/run increase across all four, with
survival, community, eligible NPC class and contest/show warnings. The decision
is to share the functional controller and preserve these warnings, not optimize
win rate or declare a Game regression.24 adverse/flip diagnostics and128 matching
independent screen replays are retained. Cases without player harvest preserve
their old Game hashes after the rejected combat-meal guard was corrected.

Cultivated primary nourishment rises to1,675,601 kcal over74 observed campaigns;
that does not cancel other domains or establish build viability. High nominal
spoilage, unallocated output, four-bed policy ceiling and whole-stack pantry
limits remain explicit. Fix the actual-ending harness cutoff next; inspect the
communityLost definition before changing stop semantics. See GARDENS.md and
garden-controller-audit-r1 for costs, scope, evidence and decision.

## Canonical player garden food (2026-10-21)

Lever: harvesting now retains the same species' canonical raw cooking risk,
shelling, identification, believed name and shelf life. Previously bare garden
stacks bypassed these requirements. Prepared direct harvests reproduce six
must-cook species plus nuts and unknown food. Growth, yield, seed/labor costs,
power prices, NPC duty and controllers are unchanged. Existing harvested save
items are not migrated. This may reduce available ready food or introduce real
preparation work; inspect all23 domains and actual opportunities, not win rate
alone. Publish the safety prerequisite separately before teaching controllers
to harvest. Natural viability and numerical calibration remain open.

Decision evidence: the frozen baseline/candidate64-case screen retains identical
outcomes, all23 metrics and final state hashes, with four neutral observer
controls each. No player harvest occurs in this unchanged policy, so absence
of a screen signal does not clear preparation work or garden-path balance.
Publish the reproduced caller/UI safety correction after release gates; then
repair and measure the controller separately. See garden-food-safety-audit-r1.

## Cultivated-food accounting and completed meals (2026-10-21 release9a83bc686)

No crop profile, food price, growth/yield, hunger/healing, duty or controller
lever changed. `gardenShares` and gardenIntakeTotals add source metadata only.
The Pack/prep callback now saves an actually consumed physical meal after its
whole callback returns, retaining completed food, reserve, action costs and
receipts before unload. Failed storage is reported in existing feedback and
does not replace the checkpoint. This fixes a real phone-tested gap; it is not
a free food/healing adjustment. Core time settlement remains unchanged.

Both64-case balanced arms use current observer/harness/policies and four
neutral controls. Every outcome/all23 vector matches. Both82-job long audits
retain exact RNG/outcomes/all23 and state hashes with only gardenShares and
gardenIntakeTotals removed. Existing producer/intake data and all other Game
fields remain. Browser-only saving is verified separately; node excludes app.js.

The74 observed campaigns have6 harvesting and5 eating known crop food.
Known useful crop nourishment45,981 kcal is a lower bound, not a net-profit
claim. Direct reserve debits686,880 kcal, NPC hunger equivalents160 kcal and
nominal seed input369,950 kcal remain separate, with normal metabolism and
duty opportunity costs unpriced. The shared policy pays2,818 cultivation
actions but never calls player harvest, so these economics are not a valid
garden-build calibration. Fix and compare that controller on the same Game
before adjusting numeric levers.33,225 nominal output kcal is unallocated;
do not silently classify it as waste or count it as meals.

Decision: retain measurement and the completed-meal persistence fix in
development release9a83bc686. Quick282/0 and full1,054/0 preceded the push;
publication-r1 verifies171 production inputs and clean phone boot. Preserve all earlier balance and
garden viability warnings. Codex next owns controller completion; Muse retains
numeric calibration. Actual NPC caution-crop preparation and dawn overshoot
are open boundaries, not silently changed to make the report look better.

## Company-favor release30f630d36 (2026-10-21)

`favor-rules.json` owns minimum continuous presence32 ticks, shared-fire
radius2, partner distance1, fear relief40 and social relief20. The relief
matches ordinary comfort and requires an actually kept company promise.
Existing kept/renounced promise trust and bond consequences remain. New
requests are due at the current dawn, rather than the generic next-day floor.
Old unavailable open requests receive one pinned fair night on load.

Join grants no relief, food or healing. Paid waiting uses normal metabolism;
nearby Sleep retains its real recovery. Active attendance reserves the NPC's
labor: garden duty and other autonomous work cannot happen simultaneously.
Explicit orders interrupt presence. Standing roles survive the interruption.
Fire expiry, distance, door side, danger and bearer ownership are real gates.

Matched16-per-policy panels under the same collector retain review_required:
wins capable16→16, maker6→7, merchant8→8, caregiver10→10. Every changed
metric case (capable8, maker8, caregiver4) replays complete state/outcome/all23
exactly. First coarse differences are trust at day74/day93 and NPC work/food
at day100. These do not establish the causal chain to later endings. More wins
do not erase prior garden, class, community, gear or Table warnings. No
compensating HP, food, reward or Table tuning was added. See the dated
company-favor audit and passive opportunity report before claiming use.

Decision: retain this authored playable-job correction for development release.
Quick277/0 and full1,049/0 preceded the push; publication-r1 verifies171
production inputs and clean phone boot. Natural completed-night viability
is unproven; prepared touch completion is a separate boundary. Muse retains
numerical calibration. No population equivalence or difficulty improvement is
claimed from this screening panel.

## Completed time persistence (2026-10-20 candidate)

Candidate d09f47ea2-20261021-042230 changes when time/Sleep writes become durable,
not cost/healing/metabolism numbers. Completed waking recovery is now saved,
and an actual depleted bedtime's five-HP penalty is also retained through
Continue. These effects matter to people who reload; headless campaigns do not
measure that advantage/cost boundary. Failed partial settlement cannot overwrite
the prior checkpoint. Old partial nights cannot be reconstructed by a clock clamp.

Current-reader matched16-per-policy screens retain identical all23 vectors,
four neutral controls/arm and no warnings. Four exact terminal diagnostic pairs
retain outcomes/RNG/all23, with only saveSeq and existing pacing clock differences
in state. No win, HP, food or Table adjustment compensates for the correctness
fix. Earlier garden/playstyle/class/gear/community/Table warnings remain open.
Read TIME-SETTLEMENT.md and overnight-save-audit-r1, including the corrected
report-reader identity and historical raw-state damage, before calibration.

## Terminal caregiver investigation (2026-10-20)

No Game numerical lever changed. Four preselected capped cases reach actual
engine wins after faithful extension; earlier caregiver Table-pace/population
warnings remain open. The shared simulator now ends partial combat turns with
real public Wait, preserving its ability hooks.64 matched methodology controls
retain identical complete Game states and all23 vectors; rare10003 exercises
the former shortcut. This is a harness correction, not a balance improvement.
Current phone feedback/Table entry fixes change presentation, not Game gates.
See TERMINAL-CAMPAIGNS.md and caregiver-terminal-audit-r1 for source identities,
all measures, actual phone evidence and the next overnight-save integrity lane.

## Haven entrance shipped (2026-10-20,9026efa1d)

Generated tents can no longer occupy the south doorstep(4,5). A tent that
would have landed there moves to(2,5), with the same private RNG draws and
the same distinct shelter count. An independent before/after census of256
private terrain seeds finds115 formerly blocked doorsteps, zero afterward,
with identical shelter/fire/hall/teaching-garden counts and only those two
cells changed. These are layout seeds, not256 naturally played campaigns.
Saved/player-built grounds are not regenerated or cleared. The final fallback
also resolves nine paid tents blocking every preferred spot, using connected
non-garden ground. The128 saved-obstruction tests preserve all structures.
Final after-r2 panels reproduce all192 retained case endpoints; earlier
diagnostics keep their historical source identities. Production readback is
retained as haven-access-publication-r1.json.

Step outside now lands south of the centered hall rather than on northern
garden rows. Older yards can use a connected east/west approach; a sealed
yard refuses the transition without deleting structures or granting combat
flight. A normal door crossing still spends no ticks/food. Walking retains
its actual per-step price, so changed starting position can change route cost,
exposure and who is nearby. Completed transitions persist immediately; combat
door saves happen after flight settlement, never halfway through it.

The matched16-per-policy screen is review_required: maker class access14→7/16,
caregiver first-bearer day30 survival13→9/16, and community-loss/progression/gear
watches accompany lower player deaths in some cohorts. Win changes in either
direction remain diagnostic. No food, HP, skill, gear or reward offset was made.
Thirty selected exact replay pairs reproduce full state/outcomes/all metrics.
Fixed seed1 maker/caregiver ablations restore original outcomes and all23
metrics only when old tent placement is restored; removing new saves or
restoring the old landing alone retains the candidate metrics in those cases.
This isolates a layout dependency in two cases, not a population conclusion.

Independent seeds10000–10063 (64 per maker/caregiver, same roots/observer)
do not reproduce the screen's large class/survival drops. Maker class access
is53→51/64; paired day30 survival48→48/62 has changed coverage, not64 known
survivals. Caregiver day30 survival is47→50/64 and class access51→60/64.
Those observations do not prove equivalence or cancel other warnings.
Caregiver Table invitations42→30/64 and wins40→30/64 remain meaningful
review signals; maker wins33→32/64. All23 metrics and coverage stay retained.

The56 independent-panel replay pairs cover every binary win change and the
predeclared adverse-domain cases, with exact full state/outcome/metric matches.
Four repeated canonical eligibility probes (two lost and two gained caregiver
wins, sorted seed) leave the final state unchanged. The losing sides lack
third-wave breadth:1–2 distinct encounters against the existing lesser-seat
requirement3; the winning sides have3–4. These probes explain those four
endpoints, not all population outcomes. Several campaigns stop alive at the
150-day observation cap; they are not proven permanently unable to progress.

Decision: retain the actual entrance/saved-state correctness fix, with the
scorecards still review_required and caregiver Table pace explicitly open.
No gate, cost or reward is relaxed to recover wins. Public-release viability
is not cleared. Next bounded work follows fixed caregiver campaigns to actual
terminal endings, with later-game phone Continue/action evidence. See the
haven-access audit for raw panels, failed pilots, controls and limitations.

## Joint creek-run milestone (2026-10-20)

Water requests move from unavailable words to a real temporary-companion trip.
Each trip collects four liters through four existing fillWater calls:40 kcal,
four action ticks, ordinary walking costs and2kg of carried player water.
The partner carries the other2L and cannot simultaneously produce assignment
stock or depart on another autonomous job. Home delivery preserves real water
quality; risky water enters the dirty cistern and still needs ordinary boiling
and wood. It does not become clean water merely because a favor was kept.

The existing two-day favor window and normal promise consequences apply;
departure is at a dawn after acceptance. Previously impossible saved open
water jobs get a single persisted two-day grace window on Continue so that
enabling the feature cannot impose a retroactive deadline penalty. This is an
intentional compatibility lever, not a permanent extension on every load.
Late/partial home returns salvage real water, with no kept-promise reward.
The four sibling joint jobs retain their unavailable/no-penalty contract.

Availability, willingness to promise, lost NPC production, trust outcomes,
walking exposure, fuel use and dirty-water supply may alter every balanced
domain. Retain the same-observer matched screen and feature census before
publication. Do not compensate difficulty to restore a win percentage.
Prepared trip checks establish mechanics; mixed-policy nonuse alone does not
establish usefulness, and a collection event is not a drinking receipt.

Matched 16-per-policy screen against982cb3c40 remains review_required. Wins
are16→16,8→9,13→13,8→8 (capable/maker/merchant/caregiver). Capable deaths
rise2.375→3.125/run and earned good gear16→15/16; merchant deaths rise
1.5625→1.75; caregiver class access14→13/16. All four communities retain
zero loss and first-bearer day30/day60 survival is unchanged in this sample.
The six selected replay pairs (every changed win plus worst adverse deaths,
NPC hunger and gear per policy, ties by seed) reproduce full state, outcome
and all metrics. Early trust/needs differences are associations, not proof
of the causal path to later deaths. No campaign emits a water-trip phase
event: these policies do not establish natural trip use or payoff. Prepared
native journeys and40 focused checks prove the physical contract separately.
Decision: ship the bounded executable favor with these unresolved campaign
watches retained for Muse; no food/HP/reward adjustment to recover percentages.
See evidence/2026-10-20/water-favor-audit-r1.md and retained scorecard/replays.

## Favor clocks and legacy day-end compatibility (2026-10-20)

Accepted food/wound/illness favors retain their existing costs and due-day
windows. The resolver now permits deeds throughout the due day, closes them
at its nightly sweep, and refuses kept-promise credit for late matching deeds.
An unrelated action can no longer expire the job early that morning. These
changes affect trust and obligation outcomes even though no numeric reward,
food, health or damage parameter changed. Reading the People journal is pure;
its requirements and effective deadline use the same canonical promise.

The native expiry journey also found a critical old-save day-end failure:
accepted historical seven-square maps crashed in regrowth and trap traversal.
World-map scans now use actual row dimensions; tileAt returns undefined for
an absent row just as it already did for an absent column. Weekly depletion,
wildlife, nets/genesis, reveal, travel/forage scans and map abilities retain
their existing nine-square order on current maps. Existing terrain is not
regenerated. This restores the ability to survive beyond midnight on those
saves; it is not a survival buff to compensate for a win percentage.

Verification and the matched screen against Muse recovery f11f1eab5 are
retained in the favor-journal audit. The older a864 comparison is intermediate
history, not proof of the merged source. Keep every survival, community,
resource, progression and earned-gear warning; five unfinished joint jobs
remain unavailable and are not cleared by journal visibility.

Final merged screen: 16 matched seeds per capable/maker/merchant/caregiver,
150 controller iterations, 64 observed cases plus four neutral controls per
arm. All controls match and both sources stayed fixed. Wins are respectively
15→16, 12→8, 11→13 and 11→8. Decision: review_required. Capable deaths and
day-60 coverage, maker Table entry/invitation and deaths, merchant day-30/60
survival and player class access, and caregiver Table entry/invitation,
day-30/60 survival, deaths and player class access stay under review. Higher
wins do not clear those warnings. Craft/trade tier-3+ access is zero in both
arms for these mixed controllers; this is an opportunity/route-usage gap to
inspect, not proof that crafting is broken or pacifist play is viable.

Twenty-one preselected exact replay pairs cover every binary win change in
either direction plus each policy's largest adverse death, NPC-hunger and
earned-gear change when present. Full state, outcomes and all metric vectors
match their original panel cases. The first coarse differences are trust in
20 pairs and NPC needs in one; this does not establish the causal path to an
ending. Retain the correctness fixes and warnings for Muse calibration; do
not restore false/early favor settlement or add difficulty offsets to target
the old win percentage. This screen is not 64-seed holdout confirmation.

## Conversation ownership and honest answers (2026-10-20)

Menu ownership, stable labels, explicit subject selection and required answer
acknowledgments change available social decisions and RNG consumption. They
can alter trust, obligations, staffing and progression without numeric survival
tuning. Existing costs, food supply, HP, damage and difficulty are unchanged.
The source-frozen r7 screen against Muse a4404566 retains 16 matched seeds per
capable/maker/merchant/caregiver, all 23 metrics, raw cases and four passing
observer-neutrality pairs. Wins are 16->14, 9->11, 7->6, 5->12 respectively.
These mixed policies do not establish pacifist viability.

Decision remains review_required. Capable access/gear watches, maker national/
community/hydration/class/gear watches and NPC-class signal, merchant access/
community/class watches, and caregiver survival/death/NPC-class/contest-gear
watches remain visible. Day-60 eligibility changes remain separate. More wins
clear none of them. Thirty selected exact replay pairs cover every binary win
flip and the worst adverse deaths, hungry-NPC and earned-gear case per policy;
all replay full state/outcomes/metrics. Early trust differences are observed
associations, not a causal explanation for the ending. No difficulty offset
was applied to recover an old percentage. Retained evidence is in
evidence/2026-10-20/conversation-structure-audit-r7.md and its linked scorecard.
This r7 decision precedes Steve's additional favor-action audit; remeasure any
subsequent fulfillment changes against the same observer and policy revision.

## Muse/main reconciliation decision (2026-10-19)

Titan stand-down releases normalized mustered workers, preserves Haven-only
upkeep and pays the existing five trust to each actual answering foreign village.
It cannot dismiss a live battle; it cancels only that Titan's pending commitment.
The bounded regression proves direct API refusal as well as menu dispatch.
No new numeric survival tuning accompanies the narrative/succession ports.
The 16-seed mixed screen remains review_required: higher wins coexist with
capable death/day-60, maker day-60 and merchant high-tier gear watches. Seven
exact replay pairs preserve the evidence; early trust/community divergence is
not an explanation of the ending. Retain warnings and investigate rather than
compensating difficulty to recover an old win percentage. See dated
release-main67-audit-r1.md, scorecard, feature census and raw panels.

## Protected sleep and encounter persistence (2026-10-19)

Tier-2 Haven watch now prevents world-monster turns during sleep on the actual
Haven tile, including a raider already pinned there. Awake bearers and sleepers
without the palisade still engage. Wilderness sleep remains exposed. This
restores the existing watch promise; it changes exposure and can change how
much of the night is actually slept and charged. No food, HP, damage or raid
probability is adjusted to offset the result.

Peacemaker retains its declared spent action on the original actor when peace
ends combat during dispatch. Its chance, immunity rules and food costs stay
fixed. Finale's item counter consumes one unit from the exact finite usable
stack; zero/negative/nonfinite or less-than-one stock cannot fund a whole item.
Missing legacy units still mean one item. Memory remains 250 kcal and the
encore still refuses it. Fight signature data, armed hazards, spent counters,
grid size and Table-trial identity now survive Continue. Old saves cannot
reconstruct resources that were already omitted; do not invent fresh spoils.

The corrected Finale bot parser/preferences are a separate methodology change,
shared identically by both Game roots. Matched 16 per mixed profile gives wins
capable 13→13, maker 8→7, merchant 5→5, caregiver 11→10. Total bearer deaths are
43→48, 26→32, 24→21 and 24→30 respectively. Capable/caregiver community loss
also rises 0→1 cases. First-bearer day-30/day-60 survival is unchanged. Review
all 23 metrics in release-contact2-screen-r1.md; wins cannot cancel deaths or
community warnings. Eastern Woodlands maker16 gives 4→5 wins with deaths and
community losses unchanged. All 16 requested carpenter offers are absent in
each arm; that cohort proves no carpenter viability.

Decision: retain the correctness repairs with these watches, without numerical
difficulty compensation. Nine selected mixed-policy pairs and the regional
ending change replay exact full states, outcomes and metrics. Their coarse
daily divergences do not establish the complete causal chain to an ending.
The persistence-only follow-up preserves all 64 outcome/metric vectors; its
one changed full-state hash is exactly the newly retained /run/tbfight fields
in capable20011. No broad balance-equivalence or public-launch claim follows.
See release-contact2-audit-r1.md and retained raw panels in dated evidence.

Counter/worksite recovery2026-10-19: explicit zero/fractional/nonfinite units
cannot create pemmican; unitless legacy singletons remain one. Build storage
on Haven's actual tile outside a live fight, retaining ordinary48/builder24
ticks, costs and capacity gains. Positive hide handling teaches L1 only when
the material actually enters the pack; no guaranteed crafting or higher
knowledge. Cooked counter meat reaches the existing16-tick Smoke,95% learned/
80% novice yield,30/15-day shelf. Parasites/undercooking remain unresolved by
smoking. Pemmican's20 ticks, recipe,97% retention and120-day shelf stay fixed.

Matched16 per mixed policy: capable wins12→13, maker8→8, merchant5→5,
caregiver11→11. Retain the changed capable seed20002's extra death and
seed20008's NPC-hunger increase; a win gain does not cancel either concern.
All23 metrics are reviewed; Eastern Woodlands maker16 has unchanged metrics.
Source-matched exact diagnostic replays are retained with the counter audit.
This bounded correctness restoration is not an all-playstyle viability or
small-effect balance claim; no compensating difficulty tuning. Earlier
class/death/coverage watches remain. See release-counter-audit-r1.md.

Fletching recovery (local 2026-10-19): real crafted/looted ID-only ammunition
now counts and is spent like material-tagged rounds. Restore the primary
Bowyer knowledge route and recognize current forest_floor woodland tiles on
the field-book shelf. Keep the 30% first-ruin book chance, 50% eligible field
shelf roll, craft success probabilities, material costs and combat numbers.
Showing the actual craft probability changes information, not those levers.

The full-kit gearing controller is a separate methodology revision on the
same Game. Its matched 16-seed screen has capable wins 14→12, maker 9→8,
merchant 5→5 and caregiver 10→11. Preserve Table entry/invitation, maker death/
coverage and merchant/caregiver class-access watches. Thirteen exact selected
pairs cover every ending change, lower class-access case and greater death
count; coarse daily summaries do not prove full ending causality. Retain
mechanically correct use of owned gear without tuning Game difficulty to
recover a win quota. Existing opt-in trap-material banking stays.

Under that identical controller, final Game before/after roots reproduce all
64 default and 16 named Eastern Woodlands maker states/outcomes/23 metrics.
No natural fletching craft was observed: known weapon recipes in the sampled
maker rows remain L1/unfunded. Prepared actual discovery, paid crafting,
damage, normal retreat/win and Continue prove a usable route, not its frequency
or all-playstyle balance. Keep earlier concerns and final release gates open.
See evidence/2026-10-19/release-fletching-audit-r1.md and retention-r1.json.

Arena/stock recovery(local2026-10-19): settle co-taken fates before selecting
the successor; never let an empty weapon/medicine entry create an item, dose or
donation credit. NPC treatment preserves unused bottles/doses. These change
death ordering and real resource consumption, not difficulty numbers. Keep
beam damage, learning withdrawal, HP, food and reward tuning unchanged.

Matched16 per mixed policy keeps the full23-metric comparison. Wins rise
13→14 capable and9→10 caregiver; maker9 and merchant5 remain. Capable death-rate/
class-access and merchant death-count/rate watches remain. Seven exact changed
case pairs reproduce their retained states/outcomes/metrics; coarse first daily
differences do not establish entire ending causality. Named Eastern Woodlands
caregiver16 overlaps default trajectories; do not pool it. The final ability-copy
bridge preserves all64+16 outcomes/metric vectors and every mechanical data
field. Retain the stock/succession repairs for integration, with these warnings
and earlier watches open. No survival compensation or general balance clearance.
See evidence/2026-10-19/release-integrity-audit-r1.md and its source/raw retainer.

Trust/feast recovery(local2026-10-19): invalid trust IDs and legacy null standing
are guarded; actual landed noncombat feast healing earns a saved use. Preserve
Muse first-blow combat attribution. Treatment's unchanged140kcal bill is now
shown before and after use. Trust23/feast21/current-hint6 pass at7/42/99;
two-height native treatment/legacy Continue and164-input ordinary/Deer frames
pass; quick228/full1000 are green. Matched64 plus named caregiver16 keep every outcome/all23 metrics; all7
changed-state pairs replay exactly. Keep prior warnings. See release-tail-audit-r2.md
in evidence/2026-10-19. The20-contract shared-kit batch is closed, but the full
canonical map still includes24 original non-godpath proofs:2 pass,22 need
behavior/fixture/tooling dispositions. Prioritize real arena succession and
zero-stock handling, then craft/worksite access. Expansion stays frozen; final
five-journey/installed/handoff/device and public-release decision gates remain.

Sealed-arena recovery(local2026-10-19): the learning withdrawal now honors
existing noFlee. Wild withdrawal and judges stay; sealed fights can reach real
later death after a rescue. Shared14/22 checks pass at2/42/99 and survival44 at
7/42/99; quick225/full997 pass. The original hopeless survivor fixture is retained as a real death;
a separate honest finishing kill proves living settlement. Current two-height
164-input Deer/Wait/escape frames pass without capture errors. Matched64 plus
named regional16 agree in every full state, outcome and all23 metrics; keep
all earlier warnings and make no natural-use claim. See release-sealed-audit-r1.md
in evidence/2026-10-19. Two historical behavioral reviews remain: fraying trust
ID/load hygiene and noncombat feast-use credit. Expansion stays frozen; final
five-journey/installed/handoff/device gates and public-release decision remain.

Party identity/settlement recovery(local2026-10-19): companion membership
excludes the current bearer and duplicate/stale IDs without rewriting legacy
arrays. Actual surviving tactical villagers receive the existing fight/alien
deeds once; personal retreat earns survival rather than a shared win. Preserve
the fight-entry bearer through succession. Wound/position settlement accepts
one canonical body per person/owner; a later clone cannot overwrite real HP.
This changes party capacity, travel behavior and earned NPC progression. No
damage, HP capacity, food price, XP amount or reward-rate compensation.
Final64 matched rows retain capable15->13/16 wins, maker8->9, merchant8->5,
caregiver10->9, with Table, day60 survival, death, class, hydration and earned/
contest gear warnings. A named Eastern Woodlands capable16 reproduces its
mixed warnings.23 current-source exact replay pairs cover all13 ending flips
and independent adverse cases; first daily NPC XP differences are associations,
not full ending causes. Preserve the current alien-player weapon beam's
90–110% max-HP base; do not restore an old75% fixture value to make tests green.
Decision: retain canonical body ownership and earned survivor credit, keep all
earlier watches and investigate without softening difficulty. See
release-party-audit-r2.md in evidence/2026-10-19.

Hoarder parity recovery(local2026-10-19): living resident holders now receive
the existing2.5% interest, or5% for their own two-Miser build, from one shared
opening pantry per calendar day. The1000kcal threshold and real shared cap
remain. Canonical saved receipts prevent repeated calls, Continue, roster
reordering, succession or later cap space from paying twice. This restores
NPC availability and guards player duplication; it adds no compensating rate,
food price, damage, HP or reward tuning.22 checks at three seeds and actual
two-height NPC dawn/Continue/same-day Wait pass. All64 mixed-policy full states,
outcomes and23 metrics equal the retained parent; the separate16-case Eastern
Woodlands market-hoarder cohort has equal outcomes/metrics and two changed
states, each exact-replayed as only the payment ledger. Prepared NPC payments
are150/160kcal from actual3000/3200kcal dawn openings. No natural NPC use,
all-playstyle viability or small-effect claim follows. Decision: retain parity
and saved guards, keep every earlier warning, and avoid difficulty compensation.
See release-interest-audit-r1.md in evidence/2026-10-19.

Cornucopia caller recovery(local2026-10-19): restore the existing15% per real
plant gather, capped at150%, to actual player units and NPC gathering output.
Walking preserves a person's chain; other work, failure, combat and dawn break
it. Canonical saved per-person chains prevent mantle inheritance. No base yield,
food price, HP, damage or reward compensation.33 checks at three seeds and
actual two-height gather/walk/gather/Continue/Wait pass. The64-row matched
screen keeps capable15/16, maker8/16 and merchant8/16 wins; caregiver11 to10/16,
Table invitation/entry and class access each lose one case. Farmer has only
four qualifying starts out of16 declared, with12 exclusions; it is insufficient
for balance claims. Four exact replay pairs reproduce all states/outcomes/23
metrics, including caregiver20010's lost win/class and independent death/hunger
watches. First observed pantry changes on days37/55/60/111 are associations,
not complete ending causes. Decision: retain the authored perk's real callers,
preserve earlier warnings and investigate without making survival easier to
restore wins. See release-cornucopia-audit-r1.md in evidence/2026-10-19.

Relay calendar/lifetime correction(local2026-10-19): existing1 grounding/day,
service/unlock progress and3/7-day beats now advance once per actual person/
calendar day, with saved receipts. Communications still advance every part.
NPC posts do not bill player upkeep; legacy counters/unlocks remain. Death
or explicit permanent departure reopens the post; a successor must claim it.
Temporary travel/nonfatal/refused death preserve a living holder. These change
available labor, office service and progression, not just display. No rate,
food, HP, damage or reward compensation.17/18 shared checks at three seeds
and native two-height claim/Wait/Continue/post-Continue Wait pass. Final64:
capable wins13 to15/16 but day60 survival4 to3/16/class15 to13/16; maker8 to8
with4 individual flips; merchant7 to8 but class11 to10/16; caregiver13 to11,
community loss0 to1/16 and earned/contest-show gear16 to15/16. All23 values and
unknowns remain;20 exact selected pairs cover every15 ending flip and other
adverse cases. Decision: keep correct clocks/person ownership, retain all old
watches and investigate without softening difficulty. See release-relay-audit-r1.md.

Ordinary commerce correction(local2026-10-19): existing25% buyer Haggle now
applies to cart/resident payment and visible quotes, composed once with an
existing cart confrontation cut. Physical portions/preserved value/tab rails,
stock supply, time and base prices remain. Restore authored1 social practice
per real paid participant/day across cart sale/buy, resident and river; saved
caps and actual pre-time identity apply. Ineligible stale sellers cannot take
food. A crowded neutral conversation now pages its business offer instead of
omitting it; focused questions/threads remain. That availability can change
decisions and random streams; do not force old trajectories by hiding it.
Final64 watches: capable national/day30 survival; maker Table access/wins,
national/day30 survival, deaths/run, community loss and contest/show gear;
merchant day60 survival, death rates, class/earned gear/contest-show gear;
caregiver death rates and class access. Wins13 to13,11 to8,6 to7,12 to13/16
are review signals in both directions. All23 values/unknowns remain in the
scorecard;22 selected pairs cover every15 ending flip and independent adverse
cases. R1's unchanged wins do not certify the final menu recovery. Decision:
keep physical commerce/progression correctness, retain all prior warnings and
investigate without numerical compensation. See release-commerce-audit-r2.md.

Paid food-budget correction(local2026-10-19): existing25kcal/hunger pricing
now bounds actual gift and feast-guest relief. Bite/meal/full25/60/120 caps
remain; until-full consumes real whole portions until paid need or stock runs
out. Host reserve gains its paid attendee share, clipped by capacity; online
reactor exclusion and actual provenance/intake remain. Price/yield/HP/trust
formulas are unchanged. These are survival levers, not just receipt changes.
64-case screen: capable13 to13/16 wins but deaths2.9375 to3.625, community loss
1 to2/16, low water0.02533 to0.06522, class15 to14/16 and earned gear14 to13/16;
maker10 to11/16 wins with national15 to14/16 and earned gear16 to15/16;
merchant wins/invitation/entry10 to6/16 and class15 to12/16; caregiver11 to12/16.
All23 remain in the scorecard.25 exact replay pairs cover18 ending flips and
independently adverse measures. First daily hunger/reserve differences are
associations, not proof of complete ending causality. Decision: keep physical
food correctness and investigate every warning without compensating difficulty.
Final8-case UI maintenance preserves every physics state/row/metric vector;
actual phone tests separately verify visible reports and Continue. No broad
playstyle or release clearance. See release-meal-budget-audit-r1.md and retainer.

Pantry gift settlement(local2026-10-19): credit only actual deliberate pack or
finished-counter transfers, retain physical stock/access/provenance/caps, and
reverse actual reward trust plus one pending return charge. Capped nominal
trust never becomes debt. Modern Generous practice reverses across promotion
without erasing prior practice. Rates,6/12 thresholds, food yields and prices
stay fixed; internal NPC production earns no player gift credit.29 shared
checks at three seeds and unchanged19-assertion anti-farming test pass. Current
64-case screen keeps all win outcomes,56 states and63 full metric vectors;
all8 changed cases replay exactly. Capable earned T3+15→14 and contest/show
T3+14→13 remain watches, despite unchanged95-day ending in20006 and a higher
day60 trust observation. Keep correctness without compensation; investigate
real contest opportunity/recipient traces rather than assume wins excuse it.
See evidence/2026-10-19/release-counter-gift-audit-r2.md and retention-r2.

Muse35 reconciliation(local2026-10-19): retain shared-meal company every sitting
with32 social-need relief, instead of the old probabilistic8; preserve its
existing random-draw structure. Canonical-person extinction guards actual
identity/death rather than a redundant roster snapshot; real ghost villages
end once, living legacy saves survive. Food-atom conservation and succession/
narration fixes remain in the finite cutoff. No price/HP/food-yield/difficulty
compensation. Quick206/full978 and three-seed legacy/dawn proof pass.
The same-method64 bridge matches all original states/outcomes/23 vectors;
the candidate remains review_required in all four16-case cohorts. Wins
16→13/6→10/9→10/8→11 are investigation signals in either direction. Capable
first-bearer day60 survival7/16→3/16, deaths/run2.5625→2.9375 and contest/show
gear16/16→14/16 worsen; maker eligible NPC class access0.17187→0.10913 and
caregiver day30 survival13/16→7/16 also require attention. All23 metrics and
unknown/exposure fields remain in the final scorecard/raw panels. Selected
exact replays cover every binary win flip and independent worst death/gear
cases. Early daily social differences are associations, not complete ending
causality. Keep correctness and inspect these tradeoffs without a win quota.
See evidence/2026-10-19/release-muse35-audit-r1.md and scorecard-final-r1.

Finished counter pickup(local2026-10-19): restore primary abfc6d33's public
food transfer for2 ticks, using actual capacity/water/body modifiers, personal
stock and current activity/camp guards. No calorie/yield/price/spoilage/recipe
change or communal gift credit. Carried food retains risks and origin. Actual
two-height shell/pack/native reload/eat150kcal and full-pack refusal pass. All64
default campaign full states/outcomes/23 vectors match; this does not establish
natural use or erase older warnings. Keep correctness without compensation.
See evidence/2026-10-19/release-prep-food-audit-r1.md and retention-r1.

Table entry ownership(local2026-10-19): recover native access and scene guard
from primary b4f697e3. Pending fights/contests, ended/exiled and inaccessible
bearers cannot seat; priced remote access remains for actual eligible holders.
No price/day/content/deed/difficulty adjustment. All64 win/loss outcomes agree;
five full-state/row/23-vector differences replay exactly. Capable deaths/run
2.5→2.5625 and deaths/100d2.59033→2.65525 rise slightly; living-NPC exposure
falls slightly in capable/maker/caregiver. Retain all resource, survival,
progression and gear coverage in metric-review-r1 and scorecard. Screen
no_material_signal is not equivalence and cannot cancel older warnings. Keep
correct ownership without compensation; first daily differences are associations,
not complete ending causality. See evidence/2026-10-19/release-table-entry-audit-r1.md.

Care/save limits(local2026-10-19): restore primary776fac2ee's canonical person
charge keys and saved Lifeline map/total so reload or replacement bodies cannot
mint extra rescues. Remove a duplicate NPC-heal recipient append that bypassed
the canonical departed-person filter. Keep existing prices, amounts and
personal-refusal/Phoenix priority. Red19/7→green26/0; native phone saved charges
remain spent through reload. All64 campaign outcomes/23 vectors match; the one
state difference is exactly the two new empty saved fields. This measures no
observed campaign effect, not natural opportunity or all-playstyle viability.
Retain earlier adverse warnings and no compensation. See
evidence/2026-10-19/release-care-save-audit-r1.md and retention-r1.

Muse26 integration (local2026-10-19): retain actual food portions, paid gifts/
returns and personal attribution, NPC knowledge/work changes and the already
shipped PITKNOWLEDGE default on. SURPLUSFEED stays off; killed experimental
levers stay inactive. Preserve actual combat damage and party actor/body/save
repairs; exclude the harness AI-turn fallback. No compensating HP/damage/food
tuning. All23 metrics are retained; common-method bridge64/64 exact and final
screen review_required. Wins13→16/9→6/9→9/9→8 for capable/maker/merchant/
caregiver, with capable hydration, maker progression/community/food, merchant
class/gear and caregiver progression/60-day-survival/class warnings. Coverage
changes remain unknown where applicable. All27 ending flips and worst adverse
metric cases are included in32 exact pairs; first summary differences on days2–7
do not establish complete ending causality. Retain correctness and investigate
tradeoffs; no broad balance/viability or public release clearance. See
evidence/2026-10-19/release-canonical-audit-r1.md and scorecard-r1. Earlier
coalition/party warnings remain in force.

Party-entry initiative (local 2026-10-18): retaining the current actor key
across a late-ally order rebuild fixes a demonstrated stranded villager turn.
No HP/damage/food change or harness AI-turn fallback. This affects real combat
progression and survival:64 matched campaigns change59 states/metric vectors.
Capable/maker/merchant/caregiver wins13→13/13→9/9→9/7→9; maker first-bearer60d
survival falls0.5625→0.3125. Deaths per100days rise for maker1.2409→1.8712,
merchant1.2215→1.8371 and caregiver0.8334→1.9536; merchant NPC hunger also rises.
Retain all23 metrics and32 selected paired reviews, including every22 binary
win/loss flip. Correctness repair is retained with warnings, not compensated
with easier fights or more food. Party UI status is a separate usability repair;
its bridge preserves all64 mechanics-panel states/outcomes/23 vectors. See
release-party-audit-r2.md and scorecard-r2. No broad viability or launch clearance.

 Survival levers and investigation register

Large-battle scale(local2026-10-18): initial24x24 coalition field/10x10 titan
body follows Steve's direct request for density and scale. This is a real
mechanical lever, not just larger artwork: whole-body nearest targeting and
reach, edge-origin lines and bursts around the body, full-arena telegraphs,
and wider ally spacing change exposure and positioning. Existing9-cell attack
defaults stay; runtime attack calls use their live arena bounds. No HP/damage/
food/gate changes compensate. Save/Continue retains body/arena/entry metadata;
ending maps bearer, people and new corpses/loot back to legal world squares.
The64 matched campaigns preserve every state/outcome/all23 metrics with8 neutral
controls; this does not prove large-battle balance or erase the preceding
coalition recovery warnings. Prepared phone encounters remain a separate gate.

Coalition recovery checkpoint(local2026-10-18): restore the existing primary
12-cell movement and whole-body reach; living allies hold a fight when the
bearer stands back; render actual recruited fighters; remove the successor's
former NPC army role. Recover legal titan/Finale placement and invalid-save
coordinates. Network's started march locks new Haven commitments too.
Distinct living adults replace repeated-call copies. Original coalition data
is restored: base2, trusted6 at trust70/opinion10; initial20/heart10 gates remain.
Each real blade still costs1000 kcal/day. Preserve current Muse wounded-person
health, equipment, placement and health synchronization. Reinforcement charges
only actual new answering fires. This is survival-affecting recovery, not a
claim of balance improvement. The matched16-per-policy screen is review_required:
capable13→13 wins with worse community/class/gear access; maker9→13; merchant9→9
with more sampled low-food exposure; caregiver9→7 with lower Table/gear access.
All22 win/loss flips and worst adverse metric cases form26 exact paired reviews.
Coarse differences start days9–113; no complete ending-cause claim. Retain the
correctness repairs and warnings without compensation or broad viability claims.
Four later presentation-only bridges reproduce all64 states/outcomes/23 vectors.
See evidence/2026-10-18/release-placement-audit-r1.md and scorecard-r5.md.

Table trial isolation(local2026-10-18): the optional summoned champion no longer
inherits/removes a nearby world titan, grants campaign-heart tools, triggers a
Haven breach or resolves the world army. It remains a real opt-in death risk.
No numeric lever changes. The same-observer16-per-policy screen preserves all64
Game-state hashes/outcomes/all23 metrics, with8 neutral controls per arm. Actual
phone pass-turn play produces death, succession and weakened continuation.
Decision: retain the recovered boundary repair; do not compensate difficulty
or erase earlier candidate warnings. See table-trial-isolation-audit-r1.md.

Daily Market controller coverage(local2026-10-18): experimental intent profiles
spend actual quoted activation/barter or debt,keep1200 personal kcal and decline
Audit/third-marker quotes. This is a controller budget,not changed Game numbers.
Natural seed9014 purchases expose goodGear0->1 with unchanged win/death records
but100->119 game days and different NPC/intake/progression sample denominators.
Review those tradeoffs;no price,metabolism,difficulty or reward tuning is implied.
See market-daily-audit.md for all23 metrics,actual costs and current proof limits.

Intentional Market controller review (local2026-10-18): no Game survival lever
changed. The new market-dealer/market-hoarder profiles deliberately prefer real
offered Miser powers over generic survival scores. Descriptive16 screens show
wins8->10 alongside day60 first-bearer survival8->5,deaths22->27,community loss
0->1,national reach16->15 and class access12->11. Retain the strategy tradeoff
for investigation;two additional wins do not cancel the other signals. Generic
merchant16 preserves all full states/outcomes/all23 vectors. Do not tune Game
prices/gates/metabolism from this controller comparison. See market-build-audit.md.

Market acquisition measurement (local2026-10-18): actual paid/borrowed deliveries
now enter source market and earned-good-gear access, excluding starting gear,
quotes/refusals and food-as-gear. Receipt diagnostics preserve unknown activation
cost. The measurement-only witness keeps full Game state/RNG exact while fixing
goodGear0->1 after an actual paid delivery;no gameplay or survival lever changed.
Contract market-grants-2026-10-18 retains all23 IDs/directions/tolerances. Shared
proof19/0 across64 starts (1216 assertions plus128 on/off action worlds),five
rejected faults,four proof-runner custody checks,neutral7,quick174/full946 pass.
Both Game roots reobserved:16/64 all80/320 full states/outcomes/all23 vectors
exact,zero sampled eligible Market holders/calls/unknown residents;both terminal.
See evidence/2026-10-18/market-observer-audit.md and continuation for exact handles.
Natural Market use/retention,NPC wishing and broader God/noncombat watches remain.

Normal named Market UI (local 2026-10-18): the ordinary ability button opens a
one-screen choice/quote/confirm card, including familiar suggestions and exact
names. Fully equipped holders can name armor; default bots retain their actual
upgrade availability. Quotes include activation fuel, barter, markers and Audit;
cancel/refusal are free and stale terms require review. Native mobile and saved
transactions pass. Trail mix bag now distinguishes the500-kcal item from150-kcal
Trail mix without changing IDs or mechanical values. Final19/0,640/640 prepared
processes (22,272 assertions),five rejected faults,neutral7,quick172/full944 pass.
Matched16 all80 full states/outcomes/all23 vectors exact;no Market holders sampled.
Read evidence/2026-10-18/market-choice-audit.md and continuation. Earned-source
telemetry is covered above;natural Market cohorts,NPC/scene/scale parity and broader watches remain.
Browser proof guidance is in docs/BROWSER-PLAYTESTING.md and AGENTS.md. Local only.

Market physical delivery follow-up (local 2026-10-18): paid food/material wishes
now carry actual consumption, crafting/ammo, mass, expiry and alien knowledge
metadata. Focused32 checks,576/576 prepared processes (21,056 assertions),five rejected
faults,native Pack Eat after Continue,neutral7,quick171/full943 pass. Terminal16
has all80/320 full states/outcomes/all23 vectors exact in16/64. Proofs
are retained under market-delivery-*.
Read evidence/2026-10-18/market-delivery-audit.md and its continuation for terminal
results and pilot failures. Prices, daily limit, hunger gate and marker debt stay
unchanged; fully paid ordinary food returns at most800 against840 paid. Actual
named-item UI is covered above; earned-source observer and natural Market cohorts remain open.

Catalog/paid dawn repair (local 2026-10-18): real catalog tiers and unknown
wish refusal, once-per-person daily refresh/guard regeneration, and complete
paid God dawn persistence are repaired. Prices remain authored. Focused 26/0,
512/512 prepared processes (19,008 assertions), seven new and five maintained
faults rejected, neutral seven policies/150 days, actual mobile Wait/Continue
and paid normal wish pass; quick170/full942 pass. See market-dawn-repair-audit.md and
market-dawn-continuation.json in evidence/2026-10-18 for exact final check logs.
Matched16/64 preserve all 80/320 outcomes and all23 metric vectors; 55/80 and
223/320 full states are exact. All25 differing screen states and13 selected
holdouts revalidate; only dawn books and real saveSeq differ in those cases.
Corrected replay alignment retains same-day occurrence; old screen r1 first
boundary fields are invalid. No natural Market holder was sampled. Actual named
UI, usable food/material delivery and Market earned-source telemetry remain
open; these are next before any Market playstyle claim. Broader God watches
and roadmap remain. Local only; no remote publication.

Physical Audit follow-up is also terminal:16/64 all full states/outcomes/all23
vectors exact, but80 exact screen opportunity replays observe zero eligible
Market holder-days/debt/calls. No utility claim follows. See the prior
market-audit-repair-audit.md and market-audit-continuation.json.

Muse87 reconciliation (local2026-10-18): merged Muse87ee7568 occupations,
meal/social/mercy changes and retained default-OFF experiments with the selective
paid God runtime. Both Game lanes survive; the sole index conflict preserves the
shipped Muse tag plus God and regional-audio entries. Prepared64 passes384/384
isolated suite/start processes; native mobile Deer/Wait/replacement buttons,
Settings dpad side, paid Garden/Army and Voice choice/Continue pass. Neutral7,
quick167/full939 pass, including the actual two-seed trust-observer neutrality gate.
Current matched16/64 are terminal and review_required.64 retains all23 metrics,
320 cases/325 raw jobs per arm: capable class45→42, maker Table31→26, merchant
Table24→21/class49→47, caregiver Table27→22/deaths69→76. These require investigation,
not a win quota or automatic verdict. Core runtime is not full scene/scale/budget
or natural all-playstyle viability clearance. See evidence/2026-10-18/
muse-87-reconciliation-audit.md and godverbs-continuation.json. No remote push.

God runtime recovery candidate (local2026-10-18): paid capstone actions and
reactive/day/NPC effects are restored; this is a large survival-affecting wiring
change. Authored prices and weaknesses remain: Army150 kcal/real physical pain,
Ward60 per carried wound/three strains/oneHP floor/half self-heals, Phoenix500 plus
a real other life (never starvation), Garden200 feeds other bellies, coin shields
exclude beams. Current source opts/private damage receipts survive wrappers.
Person-owned grounding costs and actual paid meal/new-lesson recovery are active;
queued player command turns remain player choices. See the dated audit for exact
proofs and limits.16 review_required retains capable/community/gear, caregiver
scale/gear and socialite death watches despite some win gains. Historical standalone context: current combined16/64 supersede it above; no win quota or broad balance clearance.

Food attrition caller repair (local2026-10-18): Game.hurtFromStarvation now
owns the actual meal/famine refusal/death boundary through private generic
receipts. Prices remain8/4 HP, unmitigated; nonviolent hunger cannot supply
food. Personal caps/physical Molt prices still apply. Real meal deaths now
remove residents; snapshot loops prevent skipped neighbors and repeated
famine deaths. This can change population, food pressure, community, later
build/gear opportunity and succession.23×64 prepared checks, four rejected
faults, actual mobile Continue and quick158/full930 verify function. Final
16 is retained/review_required: capable deaths30→32 despite wins15→16;
maker entry9→8; merchant gear13→12/direct12→10/class14→13/entry7→5;
caregiver first-bearer30d9→8 and60d6→5; socialite class9→8. All23 reviewed,
no errors. Ten exact warning replays first diverge at real meal death replacing
an old zeroHP living roster ghost; later warning causality is not fully proven.
64 is retained/review_required: capable wins/entry59→55 and class54→52;
merchant30d survival41→39/class52→49; socialite community loss20→27,
class40→37/direct58→56. Every policy/all23 retained; no errors.28 exact
adverse replays match;13 first diverge at real meal death replacing a ghost,
one at the subsequent effect of a real famine fallen-list entry; an exact
single-record diagnostic restores its whole baseline state/outcomes/all23.
That is causal diagnosis, not proposed suppression of a real death. No clearance/
win quota or erasure of factual deaths. See the dated deep trace/counterfactual.
See starvation-audit.md/continuation.json in evidence/2026-10-18. Pre-existing
zeroHP roster ghosts require a separate honest save-recovery design.

Personal survival outcome/price repair (local2026-10-18): NPC ordinary world,
tactical and field callers share a canonical person's daily/weekly budget,
with conservative old-counter migration, real Molt worn-copy loss and no
spite ration for named sickness. Sealed field deaths do not retry world
rescue; successful player personal refusal syncs its health mirror. This can
change food pressure, gear, population and later opportunities.41×64 checks,
five rejected faults, actual mobile Save/Continue and quick157/full929 pass.
16 all80 outcomes/all23 exact,79 states exact; independent64 all320 outcomes/
all23 exact,317 states exact. Six exact replays isolate former-bearer mirrors/
contribution history; dead-bearer mirror readers remain to audit. No numerical
quota or reward tuning; previous warnings persist. Famine bypassed this path
at that freeze; the food arm above repairs it. Broader parity remains open.
See survival-parity-audit.md and continuation in evidence/2026-10-18.

Survivalist qualification (local2026-10-18): actual personal own-magic death
refusal and a later living dawn replace class-age/synergy proxies. Existing
recognized gods, kit/core/day gates, costs, HP, loot and food rules persist.
Starvation Second Wind still creates no food. Removing unearned power/gifts
can change later survival, community and gear opportunity.34×64 checks, four
rejected faults, actual mobile dawn/plate/Continue, neutrality and quick156/
full928 verify function.16 review_required: caregiver entry7→6, good gear14→13,
direct contest13→12.64 retained/review_required; exact replays retained; wins are not a quota and
cannot cancel warnings. See survival-deed-audit.md and continuation. NPC
passive/budget parity and player world-refusal mirror remain separate work.

Field outcome settlement (local2026-10-18): persist actual NPC field final
health through a private once-only same-state/person/amount/start-HP receipt.
Gross damage no longer erases real in-fight healing or Second Wind. Contests
also settle healing-only rounds. Costs, odds, damage and god gates stay.
This can change later residents, food pressure, succession and outcomes.
17 real checks across64 starts, four rejected faults, mobile Save/Continue
and fresh neutrality verify mechanics. Matched16 remains review_required:
caregiver deaths21→29, capable23→30 and direct contest gear11→10, merchant
good gear15→13, maker14→13. More wins cancel none of these. Independent64 is retained/review_required;
exact warning traces are retained; no balance clearance or win quota
tuning. See field-health-audit.md and continuation in evidence/2026-10-18.

Capstone observer repair (local2026-10-18): the real grant boundary now records
player/NPC and dawn/nested gifts once, as source capstone.14 actual acquisition
checks across64 prepared starts, three rejected faults and seven-profile
neutrality pass; quick154/full926 are green. Contract revision is
capstone-grants-2026-10-18. BOTH frozen Hunter roots use one corrected collector. Corrected16 screens
retain160 exact Game hashes/rows/other19 metrics; corrected64 holdouts now retain all640 exact Game controls. Retained-arm checks require unchanged full Game
state, campaign rows and other19 metrics against each historical arm.
Original reports remain historical, including merchant9016's false goodGear0.
See capstone-observer-continuation.json in evidence/2026-10-18. No Game lever,
reward buff, win compensation or general playstyle clearance is implied.

Hunter actual hunt (2026-10-18): replace age/synergy qualification with fresh
stronger-prey personal kill, solo or actual paid Pack Hunt with intact allies.
Existing gods persist; kit/class/payoff/day80 and all combat/food/loot numbers
stay. This can remove unearned Apex power/gifts and change survival, careers
and gear opportunity.61 checks across64 starts each, real mobile fight/dawn/
Continue and quick153 verify functionality. The16 screen is review_required:
merchant good gear16→14/direct contest13→11, socialite16→15/14→13; caregiver
entry8→7. Capable/maker win gains coexist with extra deaths. Eight exact screen replays and the terminal original-observer
independent64 are retained/review-required; no win/loot compensation or
blanket survival clearance. See apex-port-audit.md in evidence/2026-10-18.

Paid-action persistence (2026-10-18): Continue now retains generic player and
identity-keyed NPC used-action maps. Losing those maps reopened paid finite
actions or NPC first-use plans mid-fight. Preserve authored prices, limits and
player/NPC bodies; no fabricated old-save history. This closes a reload-based
power gain, so a lower win count would require investigation, not compensation.
Prepared actual casts/payment/refusal and mobile reload verify the transition;
mixed bots do not ordinarily reload. See verb-use-audit.md for separate16/64
measurement and limits. Hunter activation remains a separate next change.

Ward fitting deed (2026-10-18): new ascensions require an actual hostile wound
carried for another known living person, with both alive at a valid exit.
Class age/synergy alone no longer qualifies. Existing recognized gods persist;
class/payoff/four-path/day80 gates, action costs and damage numbers stay. Pending
fight evidence survives save/load; old saves get no invented history. This can
remove unearned Ward survival power and capstone gifts. Decision: retain the
actual-outcome gate without compensating wins;32 checks across64 prepared
starts, four rejected faults, real mobile ceremony/Continue and quick150/full922
prove functionality. The16 screen retains78 complete states/79 outcome-metric
pairs exactly; capable9003 removes an unearned bearer Ward while both arms
still win. Independent64 retains313/320 exact states and319 outcomes/all23
vectors. Fourteen exact replays and two qualification snapshots explain five
real Leech receipts, a saved null field, and maker10020 losing unearned Ward80.
Its baseline wins146; candidate remains unentered at150, one player death each.
Retain the actual gate without win/loot compensation; no horizon-independent
win-probability claim follows. See ward-deed-audit.md and its exact
source plan in evidence/2026-10-18; no general survival or gear clearance.

Aegis recipient prerequisite (2026-10-18): NPC planning/casting can link to the
bearer. A linked hit is routed once before the protected body's worn avoidance,
armor and damage history, through the living present protector's own pipeline.
Its source modifiers and defenses apply once; expired/departed links stop.
No food price or damage coefficient changed. Removing double mitigation can
increase protector wounds, while reciprocal NPC protection opens a real action;
do not assume survival neutrality. Direct alien beams still use a separate
resolver outside this interception. This prerequisite arm predates the separate
Ward fitting deed above.
Focused baseline4/12→candidate12/12,64 prepared starts, fresh neutrality,
quick149/full921 and actual mobile paid NPC protection/save-load pass. The
Game-only16/64 comparison uses identical new conversation policies; old-policy
package results are not its baseline. See ward-aegis-plan-r1.json and
ward-aegis-audit.md in evidence/2026-10-18; no balance clearance or win tuning.
Decision: retain the recipient correction provisionally because double armor
and unusable reciprocal protection violate the actual action. The16 screen's
one lost win/community survives as a warning, with exact case replay showing
the real larger carried wounds. Independent64 review remains required.

Conversation overflow repair (2026-10-18): retain the seven-content-plus-silence
budget, but keep all offered choices reachable through explicit page navigation.
Urgent leads and exits retain priority; direct-question answers keep their
authored exemption. Navigation changes no transcript, trust, calorie, clock or
exchange budget. Ordinary actions still use their existing handlers and costs.
Available choices and policy decisions can change, so survival/RNG equality
must not be assumed. Rumors, personal topics and promises were hidden by the
first cap; their real paths now pass. The natural40-day feast case1234 loses
its qualifying opportunity while the unconditional real food-chain proof still
passes; retain this coverage watch rather than force a deadline. See the dated
overflow audit and its negative controls. No meal, damage or win quota was tuned.

Muse batch db040f52 reconciliation (2026-10-18): caught and suspected theft
now record grievances of20 and12 respectively through the existing bond
resolver. This can change relationships, motives and subsequent policy choices.
Close-bond mantle successors (bond>=20 or depth>=1) receive five additional
trauma; hostile/neutral handoffs retain10. Crisis menus cap content at7 plus
silence, preserving an exit and priority leads; reactive question menus remain
exempt. These are upstream changes retained for comparison, not proven neutral
survival effects. Muse's prepared proofs do not establish an unchanged win rate.
Keep these levers separate from the intake-only experiment's frozen roots.

Intake instrumentation prerequisite (2026-10-18): no intentional survival
lever change. Receipts preserve existing food amounts, NPC need/relief,
absorption, refunds, risks, costs, RNG and clocks. The feast's existing zero
host reserve credit is exposed as a separate finding, not repaired here.
Ration returns after cap clipping can exceed banked nourishment; zero useful
intake is reported without compensating food. See INTAKE-TELEMETRY.md for
semantics. Matched screen/holdout and strict state controls are in progress;
do not claim outcome neutrality before reviewing them.

Comfort arc repair (2026-10-17): on the live comfort thread, the first response
engages and the next empathic follow-through resolves as comforted. Generic
feeling menus no longer re-offer the opening at stage2 or completed comfort
at stage3. Stale opening/completed clicks receive no consequences or exchange
credit. Existing four-stay resolution and other emotional threads still work;
words-only40 trust cap is unchanged. Shorter honest arcs can change actual
trust, mood, dialogue budgets, policy choices and subsequent RNG, so do not
infer survival equality from unchanged numerical parameters. Actual390x844
chat and19 checks in9 isolated scenes,64 prepared empathy seeds and4 source
faults verify behavior. Five-policy16-seed screens retain78/80 exact complete
states/outcomes/23-metric vectors; caregiver5007 loses a Relay win but keeps
its first bearer alive, while5010 still wins with a different path. No quota
tuning. Independent seeds6001–6064 are now retained against frozen5fe2/4a4a:
312/320 states and313 outcomes/metric vectors match, with capable class
access46→44 still a watch. Exact actor replays show one missing original-body
recognition and one missing successor recognition, alongside five fewer player
deaths; fewer deaths do not cancel the class warning. See the holdout review.
Useful intake
and prior all-playstyle gear/progression warnings remain open. Read the dated
comfort-arc-audit.md; this does not certify natural social-path viability or
finish Muse's shared-voice/context finding.

Warcourt controller repair (2026-10-17): raid decisions now use the actual
scholar.health / Game.maxHealth() fraction, including larger or wounded
capacity. The old hp/maxHp fighter fields were absent and defaulted to full
health. Unknown/invalid values refuse new raids; exceptions are reported.
Refused terms withdraw when hurt. The70% policy threshold, pantry,
force, costs and game rules are unchanged. This is a separate controller
revision after the9072 holdouts, not a Game balance improvement. Eleven guard
checks fail on old code and pass after repair, including real schema, capacity,
zero/unknown health and pending-strike decisions. Fresh seven-policy neutrality
passes; five seed4101 default trajectories/outcomes/all23 metrics exactly match
the retained old-controller holdout. These controllers do not use warcourt,
so that equality is compatibility only. Natural conquest coverage and its
seed8601 pantry block remain open. See warcourt-health-audit.md.

Muse9072 integration review (2026-10-17): exposure/fire accusations are
Steve-approved gameplay and carry actual honesty/trust costs. The source
also consumes game RNG during day-end processing, so later fights, food
and rewards can change across matched seeds. Preserve the inherited source;
change no numerical lever here. Five-policy16-seed screens retain caregiver
wins3→10 alongside maker good-gear15→11, socialite direct contest/show
gear16→12 and community/resource watches. The new Witness door accounts
for one caregiver win; it does not alone explain all changed wins. Read
the exact selected-case replays and all23 metrics, then independent holdouts
before small-effect claims or tuning. No win quota or automatic reversal.


Combat input repair (2026-10-17): a light movement refresh replaced combat
buttons without reconnecting their handlers. Blocked/no-budget attempts
could strand a player at0 move/1 act. Rewire the buttons and target bar;
move pad handedness to Settings. This restores intended player choices and
can affect human survival, but changes no damage, beam, cost or enemy rule.
Fresh seven-profile14-case trajectories/all23 vectors remain exact; that
engine equality cannot certify UI input. Actual390x844 pointer checks prove
Study and Wait after blocked/zero-budget movement and real asynchronous
turn return. Decision: repair input; do not compensate difficulty or restore
a win-rate quota. See dated deer-combat-audit.md and source-fault receipt.


Counter-material decision (independent64-seed holdouts complete,2026-10-17):
retain the real paid pickup without tuning odds, gear tiers or Table gates.
Maker early armor crafts5→18, wins33→30 (paired interval includes zero), direct
contest/show T3+ weapon/armor access47→44; review_required. Community loss stays
6/64 and first-bearer survival is unchanged where observed. Two exact terminal
probes find missing food-use deeds despite available granted feasts; one has
no reactor refusals or deaths. Investigate paid ability use/bearer attribution,
not a win quota or mere feast count. See counter-material-r1-holdout-audit.md.
Other three profiles retain64 exact states and metric vectors each. The
current food-use deed is specifically combat-only; field care/craft does not
mark it. Mixed profiles drive off feast draws, so audit actual combat windows
before calling their unfulfilled deed a game defect or changing its rule.

Counter material access (2026-10-17): actual personal counter materials can
now be taken to the pack at camp, for two ticks per successful transfer.
Pack capacity includes water and the bearer's actual weight modifier. Stock,
quality, provenance and spoilage are conserved; food/lumps/bonded objects,
spoiled stock and remote or contested access refuse without payment. Handling
hide uses the existing seen-only recipe lesson (L1), never grants a mastered
recipe. This enables real crafting opportunities and changes subsequent time,
equipment, food and survival decisions. No recipe, reward, armor magnitude or
Table requirement was tuned. Compare source2af against16fb with identical
controllers and current observer; retain all23 metrics and investigate both
directions of win changes. Phone proof uses a prepared functional save.
Natural maker uptake and survival tradeoffs need the matched panels; neither
the phone success nor test count establishes playstyle viability.

Measurement-method change (2026-10-17): targeted livelihood controllers now
reserve three current kcalCap buffers of pack food as stock for maker/merchant,
avoid deliberate hunts and feast fights, use the actual drive-off choice,
and prioritize bounded local care. These choices can change measured survival
and community outcomes without changing any game lever. Always overlay the
same current controller/harness on both game roots. Original mixed policies
retain identical state/outcomes/all23 vectors in eight compatibility cases.
Never attribute this controller revision to gameplay tuning. Its current
counter-material opportunity block and new care/trade counters stay visible.
The stock target scales with personal calorie capacity, not a fixed daily
metabolic burn; avoid describing it as exactly three calendar days of food.

Steve: "Winning shouldn’t be easy. A reduction in win rate is cause for investigation and consideration not automatically assuming it’s a regression. Keep documentation on our levers that impact survival."

These are investigation axes, not a direction to make wins easy. Inspect the
actual current functions/data before changing a number. Preserve player and
villager parity, knowledge gating, food-powered magic and a losable Table.

Map-edge discovery correction (2026-10-17): drifting smoke uses legal x=0/y=0
positions rather than substituting3 for a falsy coordinate. This can change
exiles' available village hints and subsequent choices; it changes no smoke
odds or founding/probation costs. Actual distant/adjacent axis contrasts and
negative controls distinguish discovery from being beside cooking fires.
Final campaign comparisons must include this correction, not relabel older
source identities. Muse's newly published213fdda2 is not yet integrated.

Beam/ambush continuation (2026-10-17): beam HP damage now checks the real
living fighter and worn Phase Shawl once. The existing90-110% target-capacity
formula and0.7 per resistant piece remain; target capacity and armor come from
the target, rather than borrowing the bearer. This can make beams harder for
higher-capacity bodies and removes borrowed NPC protection. Investigate those
survival/challenge shifts in the final matched cohorts; do not offset them to
preserve wins. Canonical player HP now follows beam damage. Empty/fallen
beam targets do not create damage or random draws; echoes cannot borrow gear.

Ambush nick/caught/return-swing/knockout HP hits now use the canonical damage
method with their existing RNG and1HP floor. Wounds record HP actually lost;
phase or zero-floor damage cannot invent wounds or reveal an unused effect.
Plot outcome, outgoing plot progress, time/trauma and case settlement remain.
The Suburb wrapper forwards these options and still halves positive healing.
Explicit Blood Price/Retribution payments and nightmare healing reductions
remain separate from incoming-hit avoidance.

World illness/exposure continuation (2026-10-17): corpse stack first-touch,
burial and prep-counter illness now use addHealth, keeping real combat HP and
scholar HP together while worn avoidance gets one roll. Existing corpse loot
already used addHealth; its message now reports actual HP loss. The same is
true for the three newly routed paths. NPC extreme-weather3HP uses the NPC's
own worn item and retains its1HP floor. Infection odds, trauma, burial/action
time, food consumption and weather remain. World avoidance now describes harm
without inventing a blow. Betrayal and remaining core/encounter direct writes,
terminal death classification and final cohort comparisons remain open.

Worn avoidance lever (Phase Shawl, 2026-10-17): the authored probability remains
25%, now read only from actual accessory slots. Duplicate shawls do not stack.
Each incoming hit gets one chance; field/duel settlement cannot grant another.
Status ticks/spasms and separate overnight hunger/thirst HP hits now use the
same worn effect. Calories, hydration, energy and illness duration still cost
the same. This repairs previously dead gear behavior and can change survival;
final matched16/64 evidence is still required after all routes are ported.
The eight-case observer-neutral maintenance panel is not balance certification.
Betrayal, corpses, exposure and remaining direct HP writes are still open;
terminal disease/death rules must be classified separately from HP damage.
The later world-damage wording pass above replaces the generic blow text
outside combat. No wins-preserving retune.

Caregiver/clinical levers (2026-10-17): only actual other-person critical rescue
and later joint survival earn the deed. Existing rounds15HP/day and departure
patch25HP, self treatment, magic costs, kit/day gates and gift values remain.
Physical groups replace remote treatment: home doctors still work when the
bearer travels, while away doctors/patients cannot supply/receive home care.
Fever-damage protection follows the patient's group. Other medical contact and
NPC charge/refusal parity cases remain unfinished.

The all23-metric64-seed holdout requires review: Capable wins55→57/64, but
Risk-aware community losses increase16/64, sampled living NPCs fall0.574, death
rate rises0.778 per100days, and NPC class access falls. Winseek hungry-NPC
exposure increases0.0266. Other watches stay in the report. Clinical-only
controls reproduce318/320 full outcome rows/metric vectors; two old-proxy
Shepherd cases lack a rescue, with ten canonical replays retaining their
consequences. No number is tuned to make these signals green. Investigate
doctor availability and actual care/departure opportunities before considering
treatment magnitudes. Different downstream decisions/RNG consumption can
change whole routes; every later death is not automatically a direct heal loss.

Gear usability lever: the caregiver baseline granted real tier4 Commander’s
Coat armor with30 protection, but the pack discarded metadata and offered no
Wear. The separate view repair now proves real torso equip, armor0→30 and
Continue, plus honest unknown-food testing. No reward/stat rule changes.
Its eight exact maintenance pairs do not replace the care16/64 comparisons
or settle all-playstyle balance. This is not evidence for raising drops.
The care and pack audits retain their distinct source identities.

Explorer/memory levers (2026-10-17): the deed needs personal fieldwork and a
real true lesson. Successors retain their actual known plant names; no new
discovery/XP/integration is awarded. This changes decisions after mantle:
a64-case prerequisite-only screen reproduces all combined treatment rows and
metric vectors. Nine exact three-arm replays locate the first memory import;
Socialite4 deaths4→12, Winseek7 deaths13→8 but Table entry1→0. More knowledge
is not a guarantee that a mixed bot survives better.

The64-seed holdout has no directional regression_signal, but retains gear,
class, national and Table-entry watches. Capable wins53/64→55/64 prompt review
in either direction, not a quota. Preserve actual personal memory rather than
erase it to restore an old trajectory. Screen attribution is not a64-seed
holdout ablation claim. See the Explorer audit for original sources/unknowns.

Market deed lever (2026-10-17): actual paid food-to-nonfood goods settlement
can qualify both the buyer and resident seller. The existing gates and Vault
Key reward stay unchanged. River refusal now preserves partial stores when
the total is insufficient; completed goods/credit belong to the paying actor
before the unchanged128-tick cost can transfer the mantle. This repairs a
real starvation-boundary successor gift without reducing survival costs.
All320 matched mixed-policy pairs against integrated Muse22a58969 are exact,
including all23 metrics and hashes, but none exercises qualifying trade.
Do not read zero movement as merchant viability. The prepared phone proof
demonstrates real food payment, personal parity and gifts, not campaign rates.

Open trade levers: cart/resident Haggle pricing versus the river modifier;
resident paid-food removal without an NPC nourishment record; optional
merchant route/controller coverage; tools/accessories outside the current
weapon/armor gear metric. Audit each before changing prices or broadening the
contract. Existing contest/show gear outcomes do not settle these questions.

Relay deed lever (2026-10-17): Voice requires the actual living office holder,
not10 days in class or a synergy. Other kit/payoff/day gates and office costs
remain. Matched16/64 against dbaff515 changes only3/320 trajectories: each
old arm ascended Voice while another person held the office. Capable holdout
wins55/64→54/64, without a directional regression signal in the23-metric
comparison; investigate the lost win, do not restore an unearned god to meet
a target. Six exact canonical replays retain outcomes and ownership evidence.
Voice has no named gear gift. Prior community/gear watches remain open.

Campaign totals in individual entries below refer to their cited historical
inputs. The latest combined comparison is
`evidence/2026-10-17/muse-tip-audit.md`; retain source identities
when comparing it with older entries.

Current integration warning: under Muse79a3895e policies and a common driver,
Winseek's64-seed holdout mean sampled living NPCs falls7.227→6.814, a paired
regression signal requiring attribution. Capable wins57/64→55/64 prompt
investigation only. Capable named-class access45/64→46/64 does not confirm the
earlier screen decline. Contest/show tier3+ weapon/armor access is46/64
Capable,48/64 Risk-aware,60/64 Socialite and32/64 Winseek after integration;
craft/trade remains0 in these mixed cohorts. These are recipient-aware gear
access signals, not proof of every playstyle's viability or reward sufficiency.
No prize/cost/difficulty knob was tuned to clear this comparison.

Canonical Risk-aware13 shows the exposure tradeoff: village loss on day34
with1 player death versus village survival through152 calendar days with10
player deaths (first bearer death9→52). Winseek1024 loses its village in both
arms, day63→79, with9 player combat deaths in each and different NPC losses.
Neither replay attributes the whole combined repair stack to one lever.
Keep community loss, living-population samples and exposure beside death
counts and wins; do not optimize one in isolation.

| Lever family | Actual sources | Measure beside wins |
|---|---|---|
| Palisade sleep exposure and encounter continuity | `Game.monsterTurn`, `tbSignatureState`, `syncRun`, `load`; `abilityActions.js`, `sigW5.js` | actual interrupted/full nights, time and food charges, awake/wilderness contacts, paid counters after Continue, bearer deaths and community losses |
| Needs and food-power costs | `food.js`, `foodPower.js`, ability data | bearer/NPC deaths, low food/water, useful intake and unknown receipts |
| NPC food attrition settlement | `Game.villagerMealDay`, `villageEats`, `hurtFromStarvation` | actual 8/4-HP hits, nonviolent refusals, shared caps, real deaths/remaining residents, skipped meals, community/gear opportunity and legacy zeroHP ghosts |
| Enemy pressure and current-wave readiness | monster data, `fieldFights.js`, `engine/combat.js`, progression | lethal exposure, gear tiers, retreat use, first-bearer survival |
| Field health outcome settlement | `fieldFights.js`, `equipment.js`, `Game.hurtVillager`, contest callers | actual ending HP versus gross damage, healing/refusal retention, stale receipts, residents, later food pressure, deaths and gear opportunities |
| Gear and prize acquisition | item data, contests/shows, trader/fan callers | real recipient, source, delivered tier, actual equip/use and access by policy |
| Knowledge and jobs/builds | tracks, occupations, ability/godpath data, villager build brain | class/subclass access, actual chosen/kept offers, NPC eligibility, opportunity counts |
| Community support and succession | village agency, care, food settlement, mantle callers | living known NPCs, hungry fraction, community loss, bearer changes and who earned a deed |
| Scale, aid and endings | scale/network/Table callers | entry versus win, aid participation, readiness, ending diversity and competing terminal outcomes |
| Controller decisions | actual named policy and driver | what was attempted, refused, funded and used; controller changes need explicit methodology comparison |

The current wave-release levers (audited 2026-10-17) are in `standing.js`
and `Game.unlockedWave()`. Raw standing is not the released wave. The wave-3
ledger/day prerequisite remains; later waves also require village capability:

| Release | Armor worn | Weapons to hand | Counters known | Living veterans |
|---|---|---|---|---|
| Wave 4 | 4 fighters at protection ≥15 | 5 fighters | 3 | 2 with wave-3+ kills |
| Wave 5 | 6 fighters at protection ≥20 | 7 fighters | 4 | 3 with wave-4+ kills |

These are the existing `standingCfg().readyDemand` values, not new tuning or
target quotas. The reader counts actual roster members, including the bearer;
NPC gear and history can supply village readiness. Armor must be worn; a
weapon can be equipped or carried. Exposure/fleeing does not create veteran
history. `recordWaveKill()` feeds the faced deed through `progression.js`;
direct ledger scoring alone does not.

Wave 5 also needs a wave-4 faced deed. Only 100 plenty points count toward
its 200-point bar, so bread alone cannot buy that release. The peak ratchet
keeps an already released wave open after losses. A fresh proof scenario
must reset that fixture memory explicitly; gameplay must retain it.

Investigate readiness hold durations, which bars bind, who obtains and wears
gear, living veterans, and deaths before/after release alongside wins and
standing. Those diagnostics are not yet additional metrics in the 23-metric
contract. Do not remove holds or alter these demands merely to restore an
old test or increase wins. Prepared proof and unchanged-source evidence:
`evidence/2026-10-17/standing-fixture-audit.md`.

Water rationing is an existing survival lever in `Game.villageDrinks()`:
with N ≥1 living NPCs (bearer excluded), combined clean/dirty supply below 2N
liters selects 1L per head; otherwise 2L. Clean water is drawn first, dirty
water carries sickness risk, and unmet ration need costs health through the
death pipeline. Entry and recovery are announced once per transition. This
is the current game's rule, not a new tuning recommendation. Measure supply,
actual draws, ration state, dirty exposure and unmet need beside deaths and
wins; a lower cistern draw during rationing is not evidence that NPCs stopped
drinking. Bearer bottles remain a separate physical supply. Prepared proof:
`evidence/2026-10-17/food-water-fixture-audit.md`.

For each proposed change record: problem and actual caller; exact source
baseline; affected levers; alternatives;16-seed screen/64-seed confirmation
when balancing small effects; all23 per-policy signals; raw changed-outcome
traces and unknowns; real UI proof where behavior changes; accepted tradeoffs
and unresolved human feel questions. Keep wins that increase with worse
survival visible. Keep earlier endings separate from equal-day exposure.

Current refresh decision: preserve Muse's lazy death-player attribution and
all default choices. Explicit origin/region configuration and import guards
must preserve complete standard observations. No reward, HP, food, kit,
reactor, god-deed or difficulty lever is changed by this measurement unit.
Raw zero-difference screening is measurement/driver evidence, not a balance
verdict or proof that every playstyle has good gear. Broader roadmap work
and human design questions remain open.

## Authored physical attacks restored (local2026-10-17)

The Sahel Sunback's `lunge` and Sunback/Dustboar secondary `melee` moves had
no geometry: declared attacks resolved against empty cells. The local lunge
repair restores the existing authored damage/range/windup, committed aim,
safe movement and cover/body blocking. It changes no stats, food costs or
prize definitions. This is an enemy-pressure lever: expect changed survival
and downstream RNG paths rather than forcing old wins to remain identical.

The16-seed screen had unchanged wins and19 additional bearer deaths across
four controllers. The separate64-seed confirmation has capable wins53→52,
capable deaths208→206, socialite deaths633→640 and winseek deaths712→729.
Risk-aware community loss7→9 and contest/show grade3 gear53→50 remain watches;
do not hide them behind win rate. All23 metrics and intervals are retained in
the lunge holdout comparison; useful intake remains unknown. These are four
controllers in one region, not certification of all jobs/playstyles.

Review the actual prize path as well as the incidence flag: contest prizes
cap at `min(3, unlockedWave())`, with existing risk/hardened chance modifiers.
One watched risk-aware case stays at wave2 after the repair and cannot roll
tier3 contest gear despite24 wins in26 contests. Two baseline phase blades arrive
on day152, near the standard driver's horizon. That progression/cadence
coupling needs a dedicated noncombat-access audit, not an automatic loot buff.
The raw150-day results stay authoritative; selected longer-horizon diagnostics
are labelled separately in `evidence/2026-10-17/lunge-audit.md`.

## Human fight state (local2026-10-17 candidate)

Persistent wounds remove free NPC healing between fights; real worn gear
replaces missing bonuses and flat30/40 HP on entry. Local hostile villagers
use the existing half weapon bonus and actual armor too. These pressures can
move survival in either direction. Final64-seed confirmation has capable
wins52→58 and deaths206→148, but risk-aware deaths350→364 and Winseek729→758.
One capable case loses its village at41 instead of winning at90; another has
no observable day60 survival because the village ends at39. Keep competing
endings and exposure beside deaths; do not preserve a win quota. No nominal
HP/damage/loot/food retune. Full gate remains red. See parity-repair-audit.

Reward interpretation also needs the actual recipient and category. The current
goodGear flag counts player armor/weapon grants, excluding accessories and
utility tools; aggregate contest/show outcome counts include NPCs. Selected
real prize replays confirm wave3 opportunities even in two watched gear-loss
cases, with valuable other receipts but unknown actual use. Keep that unknown;
a category/use extension needs a versioned contract and common remeasurement.

The shared tip advanced to9e4d623b after these measurements. Reconciliation
and refreshed input-bound proof precede publication or any current-tip verdict.

## Treeline pressure and tactical retreat (audited 2026-10-17)

The existing nightly `havenGrowthDaily` loop asks for 500–1499 kcal per
living lingering raider before overtime scaling. Actual pantry loss follows
real item draws and their rounding; record receipts rather than equating
requested calories with calories taken. An active Table suppresses this
gorge. Endure leaves the raider in place and does not stop the next gorge.
In `commsTick`, an unresolved crisis clears lingering flags when
`day - crisis.sinceDay > 6`; this is the actual valve condition, not a
promised exact number of gorge nights for every call order or crisis state.

A sortie requires at least two available NPCs besides the bearer. The current
muster takes up to three; it draws 2000 kcal per mustered fighter and reports
actual food paid. It then runs real field fights: surviving wounds persist,
parties can break and villagers can die. Read returned `cleared`, `broke`
and fight outcomes alongside `ok`; a funded attempt is not a victory. The
predation observer now exposes those response receipts. Measure pantry loss,
response/refusal opportunity, food paid and fighter harm beside survival.
No rates changed in this audit. See combat-predation-audit.md in dated evidence.

In tactical `tbMonsterTurn`, a monster below its authored `fleeAt` threshold
tries the generic retreat check with `Math.random() < 0.7`. Both comparisons
are strict; wolf-break adjustments and earlier behavior hooks remain. The
current data has15 positive thresholds; the proof checks their actual
identities/values and the belltoad's HP/probability boundaries. These prepared
checks do not establish campaign combat safety or justify making wins easier.

## Succession and link-event costs (audited 2026-10-17)

The prepared young-link sequence in hierarchy.js starts at trust24: actual
succession stages a renegotiation and takes8, leaving16. The tested interval
also records an empty weekly tribute (trust -2) and the unanswered beat lapses
at age7 (trust -6), leaving8. The lapse's own receipt is14→8, not16→8.
Measure event deltas, tribute history, answer attempts and net trust separately
before deciding which lever moved. No costs changed in this audit.

An older kept link instead enters mourning; the tested day12 tend is refused
with no food spent or trust gain while mourningUntil=17. This is not proof
that every succession branch behaves alike. The experimental renegans and
succession policy files remain deleted; their absent armed phases are not
measured successes. See dated succession-event-fixture-audit.md for proof
scope and limits.

## Aid runners (audited 2026-10-17)

Eligible runner sends use comms.js danger0.12 +0.02×wave, then a strict
roll<0.4 fatality test inside a mishap. Wave1 danger is about0.14; wave5 is0.22.
An injured runner pays one extra day-part; a hot road (attracted>=2) refuses
volunteers. These odds and delays are unchanged. Fatal outcomes now delegate
to the ordinary hurtVillager death path, producing health0, corpse, removal
and fallen receipt. Previously corpse-only registration left the dead runner
available for village work and the switchboard. Ordinary non-Phoenix subjects
are verified; this unit does not certify special death-intercession paths.

The default four mixed campaign controllers record zero runner deaths in the
matched16/64 panels; all320 pairs have identical state hashes and metrics.
That is a coverage limitation, not evidence that runner risk is harmless or
that diplomatic gear rewards are adequate. The prepared boundary/phone cases
prove the corrected ordinary casualty path. Useful-intake receipts remain
unobserved. Capable wins63/64 holdouts both before and after, with115 bearer
deaths; the other three policies have0 wins. This uneven controller result
still needs challenge/controller and build-diversity investigation. No win
quota, odds reduction or survival buff is justified by this unchanged result.

## Combat action eligibility (2026-10-17)

Off-screen monster and villager phases now require positive actual vHp,
alongside the existing alive/lead conditions. Ordinary damage can reach0
before the cached vAlive flag updates; the former gap allowed dead villagers
to strike or perform tricks and packs to keep hitting their corpse. Existing
round-end death prevention remains: Second Wind restores1 HP; funded Ember
Heart restores20 and pays600 kcal as24 hunger; an unfed Ember cannot revive.
The real wild caller retains the villager death and the living wounded
monster, without a kill award. No damage, reward or readiness lever changes.

The correction changes future monster wounds and RNG consumption, so later
campaigns can diverge. Matched16/64 panels flag capable wins60→57/64,
deaths109→112 and community losses2→4. Socialite prize gear59→53 and
winseek class/gear access39→32 /51→48 remain watches. Winseek absolute
deaths fall515→491 while its exposure-adjusted death rate rises: inspect
duration and competing endings, not only totals. No win quota is applied.

All three lost capable wins have neutral diagnostic replays. Case46 stays
alive/uninvited even at163 actual days in a matched180-policy-day extension;
controller/gate/build-path investigation remains open. Equal-duration
socialite22/24/47 lose tier3 prizes, including case24 winning more contests
while receiving repeated tier2 gear. Reward code is unchanged. Inspect
delivered tiers, categories, recipients, equip/use and opportunity counts;
the four mixed controllers and current gear metric do not certify all
playstyles, accessories, utility tools or noncombat-only contest rewards.
See the dated audit, full23-metric comparisons, traces and mobile receipt.

## Experimental retreats and bearer survival (2026-10-17)

COMPETENT_DPS_RACE in scripts/policies/competent.js remains default off.
It measures incoming damage per turn and dealt damage per strike in early
windows, then attempts a nearest-edge retreat after two losing assessments.
This is separate from COMPETENT_DIRECTIONAL_FLEE, whose destination choice
needs its own matched campaign experiment. A flee decision or barrier attempt
is not proof of a successful escape or original-bearer survival.

The preserved seed13 prepared200-HP hushwolf replay assesses retreat at68 HP
but loses the bearer at-2 HP before a barrier push. The mantle transfers and
Game.over remains false. Count bearer deaths and community continuation
separately. Seed46's prepared belltoad replay instead actually crosses the
barrier and retains the original bearer at33 HP. Neither result establishes
a universal benefit. The historical pilot already left the DPS lever off;
this proof repair changes no policy or Game parameter.

Monster flight also differs from a player flee or kill: seed23's20-HP wolf
routes alive at5 HP, paying no kill credit; a separate10-HP wolf is killed by
an actual strike and pays one attributed kill. Track encounter result,
original identity, death receipts, living escapes, destination, pursuit,
duration and actual reward receipts. See dps-race-audit.md and its six-arm
shared-runtime proof. Do not tune survival from Game.over alone.

## Audible creature feedback (2026-10-17)

Configured direct voices now follow the existing declaration; non-wolf rush
and non-turtle ambush voices follow actual contact. Anaconda and Sweeps Week
keep their instant-move start silent. No windup, damage, pattern, food cost
or reward parameter changes. The shared regional renderer respects the
effects mixer and mute, stops explicitly and uses private noise rather than
gameplay RNG. Human audibility and recognition remain possible survival
levers even when the mechanical turn sequence is unchanged.

All320 matched16/64 policy/seed pairs retain identical complete observations
and all23 metrics. Three saved combat snapshots add only an audio
deduplication marker, verified by six canonical replays; original hashes
remain retained. These sound-blind controllers cannot decide whether restored
feedback changes a human's reaction time, clarity or difficulty. Native
playback/PCM checks prove functioning audio, not a favorable balance verdict.
Listen in the ordinary mix before judging loudness or identity. See
regional-audio-audit.md; earlier gear/class and useful-intake watches stay open.

## Water prey habitat and escape (2026-10-17)

Explicit water habitat, available wet cells, submerge duration and tool readiness
affect encounter access and food opportunity. Miss/evasion still pays50 kcal;
three ordinary turns resurface fish. Old saved dry actors relocate or release
without food. Species calories, difficulty, rewards and enemy stats are unchanged.
Unknown cues remain gated. See PREY-RUNTIME.md and water-prey-audit.md.

Two-region64 holdouts retain mixed outcomes: default risk-aware deaths273→285
and gear58→60; default winseek deaths491→450 but gear48→43 and class32→29.
East risk-aware deaths329→348 and capable wins57→56 require consideration, not
automatic buffs. Useful intake remains unobserved; survival denominators can
be63/64. Twelve selected exact replays include zero fish Hunt calls, so these
results cannot isolate fishing or certify all playstyles. Record actual use,
paid attempts, catches, nourishment and alternative acquisition opportunities.
Hunt currently pays food without a day-budget tick; retain this timing question
for investigation. Native prepared fish proof verifies behavior, not campaign
viability or human clarity of hidden/resurfaced labels.

## Authored windup versus actual warning (2026-10-17)

Missing windup metadata need not mean instant damage: real direct/melee/burst
paths default six expanded moves to one pending turn (including Death Roll's
explicit0). Shared proof now guards their declarations and damaging resolves.
Actual movement avoids local melee/burst but direct attacks track the target.
Sweeps Week's first-turn rush remains immediate; its followup is warned.
Unknown grid markers stay gated; passing a mechanics test does not establish
first-encounter human readability. No timing, damage, reward or controller
parameter was changed for this proof repair. See monster-telegraph-audit.md.

## Ending visibility and authored codas (2026-10-17)

All70 god/subclass/track moral codas now compose with the chosen path final.
The real Table sheet survives consecutive choices and the final screen reads
the retained outcome+coda. Human comprehension/access can affect an actual
run, even when these UI-blind controllers make identical choices. All320
matched16/64 complete rows and23-metric vectors are unchanged; keep unknown
intake and prior death/class/gear watches. No seat/stake/loss/day-floor, cost,
reward or enemy parameter changed. Native prepared seating/final/replay proof
is not natural campaign acquisition or a human voice verdict. See the dated
coda-reconcile audit.

## Attendance and false knowledge (2026-10-17)

False plant names can change what a player believes about food and equipment.
A remote fireside helper must not overwrite earned/tested knowledge, item
labels or the player's journal. Gate the player-facing helper at the caller;
keep resident false claims and attending-player lessons, including showing,
trading and haul lessons, alive. Teacher error chances and costs are unchanged.

All320 matched16/64 complete rows, observations and23-metric vectors stay
identical in four mixed policies. Two Winseek final hashes differ: actual
remote lessons previously corrupted Sassafras/Hickory knowledge and names.
Four exact replays verify the correction; a later eligible haul lesson still
teaches the false label. This protects earned information, not a win quota.
Keep unknown useful intake and earlier gear/class/death watches. Native
prepared day/Journal proofs do not certify natural all-playstyle viability;
the observed true-name leak in a wrong-label description remains open.
## Drifter escape and reward audit, 2026-10-17

The scoped Drifter port changes qualification from the old class/synergy
proxy to actual personal living escape from fresh above-capacity prey. It
does not change flee odds, costs, stats or rewards. Preserving the existing
noFlee flag through Continue closes a demonstrated sealed-fight loophole.
See evidence/2026-10-17/drifter-deed-1231-audit.md for proofs and all-metric
measurement. Earlier clinical survival/community/NPC findings remain open.

Historical finding before the separate worn-effect repair: the native reward
check found Phase Shawl had no Wear action and no runtime
ID reference despite its prose25% phase-avoidance promise. Count this as an
unresolved useful-gear dead spot, not proof that escape progression rewards
are sufficient. A proper worn-effect implementation must cover NPC/player
parity, real damage and slot opportunity cost; no numerical buff is inferred.

The later Phase Shawl repair is recorded above under Worn avoidance lever;
the old missing-effect finding is historical. Natural usefulness and slot
opportunity remain open, rather than an unimplemented worn effect.

## Release restoration: non-combat gear (2026-10-18, review remains open)

Restore the primary branch's validated reward lane from591bed8c and terminal
win-credit guard from6e346d12, missing from the reconciled Muse candidate. The
frozen control is0ae32ba1; current collector/controller and16 matched seeds per
capable/maker/merchant/caregiver are used on both roots. The screen remains
review_required: capable first-bearer day60 survival.2→0, maker hungry-NPC
fraction.1721→.2034 and community loss2→3/16. Gear access rises, which does not
cancel those warnings. Two preselected cases replay exactly, including lockjaw
and later succession deaths in capable20006 and starvation/community loss in
maker20009. These are observed paths, not isolated reward causality.

Levers: broadcast tier2/3 after3/6 personal contest wins or40/70 audience favor;
extreme-contest apex eligibility after8 wins/100 favor (or existing wave4), with
existing .25 apex roll; successful ordinary TV gift chance .35; hot packages
retain tier1 curios at .45/.30 rather than eliminating fuel/medicine. Ordinary
trade stock tier2/3 after3/8 real transactions, base1200 kcal per tier plus the
existing random markup. These are restored authored values, not newly inferred
Steve law. Ordinary monster caps stay; gifts remain nonfood and discoveries
remain hidden until used. Failed phases cannot mint contest-win credit.

Dependency from9751d72b: restore beamResist on the same eight existing tier4
armor definitions, without changing protection, weight, food costs, beam damage,
raid rates, HP or other survival parameters. Commander/worldroot/bloodplate/
farstrider/lifebound/second-skin/adaptive/conqueror gear can protect its actual
wearer through the existing beam resistance caller. This is material survival
exposure, not a cosmetic flag. Inspect first-bearer survival, deaths, community,
resources, class access and earned-gear sources alongside wins. No difficulty
quota and no claim that all playstyles or every beam scene are now proved.

Decision: recover missing paid/earned routes and functional equipment, retain
the control and all23 metric warnings, then test actual mobile reward-to-effect.
Do not raise rewards further merely because a mixed bot does not use a route.
Actual mobile contest/show delivery→Wear/Equip→protection/Deer damage, paid
ordinary trade and save/Continue pass. Natural trade access remains zero in the
generic screen. See evidence/2026-10-18/release-reward-audit-r1.md. Retain this
restoration locally for release review; launch balance and all-playstyle
viability remain uncleared. No further survival tuning in this restoration.

## Browser turn recovery and presentation (2026-10-18)

Phone playtesting reproduced a terminal UI freeze after the engine had already
transferred the mantle. Continue also lacked a controller restart for saved enemy
turns. The async driver now retains an announced but unresolved actor across a
save, resolves it once after Continue, and presents the fight ending. Announcement
and resolution are separate browser tasks, with the same550ms nominal turn budget.
Combat damage, speed, accuracy, reward, AI choice and food values are unchanged.

These repairs can alter survival in formerly stalled or reload-skipped browser
fights: a real enemy turn now happens. Do not infer that effect from synchronous
bot campaigns. Preserve difficulty and actual death/succession; do not compensate
by raising HP or food. Gilded Guard's phantom coin narration for nonholders is
removed; actual beam absorption remains zero. Tactical knowledge stays in the
Codex while repeated live design commentary is removed. See MOBILE-PLAYTEST.md.


## Garden and opening/scene repair (2026-10-18)

No garden cost, seed, growth, yield, NPC duty, combat damage/speed or AI choice
changed. The canonical garden now renders on fixed ground, gives persistent
creation/sowing results and shares one set of controls with the Haven panel.
Faster opening actors use the same browser cadence as later turns. Walking
invalidates the scene on actual node/hall transitions and live narration; a
stale grove screen after arriving home was reproduced and repaired.

Both matched16-per-policy screens preserve64 complete states/outcomes/all23
metric vectors, plus8 observer-neutral controls. These synchronous campaigns do
not estimate the survival value of usable browser turns or accurate arrival UI.
Do not compensate for enemy turns now being readable/resumable by raising HP or
food. Actual garden food acquisition, two-unit sow, pending save, multiple-target
combat win and Deer Wait/escape are separate phone evidence. Full natural crop
maturity and broad all-playstyle viability remain unproven. See the garden/opening
audit and MOBILE-PLAYTEST.md.

## Succession encounter locality and browser data (2026-10-18)

The active animal now parks on the actual origin tile before a dead bearer is
replaced. The successor has no remote animal alias in the hall. A legacy indoor
alias is cleared without spawning an animal indoors. This repairs encounter
locality and can change later opportunities and campaign trajectories; it is
not a numeric survival adjustment.

The matched screen against983 gameplay has four changed outcome rows: capable
20001/20003/20009 and maker20004. Capable wins12→13/16 while deaths per100 days
rise3.389833→3.494798; maker Table entry/wins10→9/16. The maker20004 successor is
alive at its day138 controller horizon without a Table entry, rather than a
win at115. All four exact-case passive replays agree with their retained rows;
their coarse first differing daily summaries do not establish the complete
causal path. Merchant and caregiver retain all23 metric vectors. Preserve the
scorecard warnings; more wins do not cancel the death-rate watch, nor does the
maker win decrease alone justify making survival easier.

Decision: retain the locality repair for release review, investigate these
tradeoffs and retain prior reward warnings. No HP, food, accuracy, damage,
growth or reward tuning compensates for it. Broad all-playstyle viability and
small effects remain unproved.

Boot data now uses versioned requests matching the offline manifest. This
prevents an installed build mixing current logic with old survival definitions.
Node file-backed fetch represents response status and URL paths; a separately
declared harness-only comparison on983 gameplay preserves all64 complete states,
outcomes and23-metric vectors. Compare the final candidate against the baseline
rerun under that same harness. The browser update evidence is distinct from
those synchronous panels; neither certifies the other.

## One-viewport phone controls (2026-10-18)

The board, current messages, survival HUD and movement/action row now stay in
one phone viewport. Explicit tools/history replace the board area without
covering controls. Conversation/contest choices use real buttons in the action
row, with DOM-only paging. Actual paging preserves time/calories, the line and
available choices; no engine read/RNG call occurs while browsing pages.

The final64-case phone-frame screen reproduces every full state, outcome and
all23 metric vectors from the prior repair, with8 passing neutral controls.
Against the same-harness983 baseline it retains the four previously reviewed
outcome changes and their warnings. No numeric lever or policy changed.
These synchronous results do not estimate the survival benefit of reachable
phone controls. Actual touch play at both sizes separately completes zero-move
Wait and escape. Keep existing difficulty decisions and physical-device gates.

## Conversation favor follow-through (2026-10-20)

This changes access and promise semantics, not numeric difficulty parameters.
Food and basic care can be performed from the request; they pay the existing
pack/time costs. Concrete favors now require their own physical deed receipts.
Generic task completions, hello/comfort and food gifts cannot substitute for
joint outings, watch shifts or overnight presence. Unsupported old open jobs
have an explanation and no-penalty close, without completion rewards. Request
voice decoration no longer introduces random questions or contradictory claims.

Retained 16 matched seeds per capable/maker/merchant/caregiver, 150 controller
iterations, under the same observer/policies/harness: 64 observed plus four
neutral controls per arm. Final r3 is source-stable and all controls match.
Both r7-to-r3 and a440-to-r3 comparisons retain all 23 metrics; this is a screen,
not a 64-seed/holdout confirmation. Mixed controllers do not prove pacifism.

Wins r7 -> favor r3: capable 14 -> 15, maker 11 -> 7, merchant 6 -> 10,
caregiver 12 -> 6 (each /16). Against a440: 16 -> 15, 9 -> 7, 7 -> 10,
5 -> 6. None is automatically an improvement or regression verdict.

The favor-only screen flags capable national access, first-bearer survival,
deaths, community loss, living NPCs and eligible NPC class access; maker Table
entry/invitation, day-30 survival and community size; merchant day-30 survival,
NPC class access and contest/show gear; caregiver Table entry/invitation,
first-bearer survival, community loss and player class access. Maker and merchant
day-60 eligibility changed: keep the coverage warning and denominators. The
combined a440 screen also retains maker earned-gear and merchant NPC-class
warnings. A gain in wins cannot clear any of these warnings.

Decision: retain the bounded correctness repair for development review and
keep the balance decision `review_required`. Do not restore false fulfillment
or compensate with HP/food/reward tuning to recover a win-rate target. Selected
exact-case replays cover every binary win flip plus each policy's largest
adverse deaths, NPC hunger and earned-gear change. See the favor-action r3 audit
and raw panels/replays for verified counts and coarse first differences; those
are diagnostic associations, not causal explanations of endings. Five authored
joint jobs and remaining callback/voice prose gaps stay release blockers.

## Garden cultivation candidate (2026-10-20)

Register: capacity2/4/6/9 by existing Haven tier; bed preparation120 kcal;
new crop profiles in gardening.json (shoots30/28 days, roots generally90 days
and single harvest, slower berries/woody crops and named exceptions); species
unit yields with real food values; existing human knowledge bonus unchanged.
Planted legacy crops keep their cycles/yields until replanted. Reclaim costs40
kcal. Green Thumb/Whisper cultivation costs200 kcal through useAbility, advances
4/8/12 growth days with owned Whisper synergy2/4/8, and applies the declared
Thumb/Cornucopia next-harvest multipliers. Per-bed daily limits persist through
replanting. NPC casts use their own food/hunger and practice. A standing worker
uses one garden assignment/day, subject to availability and other orders.
Surplus diversion maintains living crops before alternate work. These change
food, labor, time and action/RNG trajectories; none is a free survival buff.

Controller revision: public outdoor sowing, truthful success counts, real
caretaker orders/reclaim/cultivation and reserved caretaker staffing. Both
baseline e984 and candidate use that identical controller. Its results cannot
be compared to the preceding audit as if only Game changed.

Matched16 seeds per capable/maker/merchant/caregiver,150-iteration screen,
all23 domains, same current observer/harness/controllers, four neutral controls
per arm: wins14→15,10→7,10→6,11→11 (each /16). Retain review_required. Capable
flags class/earned gear/contest-show gear; maker flags Table entry/invitation,
day30 survival, deaths, living residents and earned gear; merchant flags Table
entry/invitation, class and contest-show gear. Caregiver has no threshold flags
but changed cases are still replayed. No aggregate gain clears another warning.

38 predeclared paired replays cover every binary win flip in either direction
plus the worst adverse deaths, hunger, earned gear, class, community and day30
cases. Each arm exactly matches retained full state, outcome and all metrics.
First coarse differences occur at day2 after work, including kcal, needs and
some rosters. They establish changed early time/work allocation, not a causal
explanation of each later ending. No HP, food subsidy or win-rate restoration
was added. Named offered-farmer coverage is only1/64 played per arm (63 actual
absent offers); passing selection and campaign neutrality do not make that a
viability sample. Small-effect confirmation/holdouts remain calibration work.

Decision: retain the requested cultivation redesign for development playtests
subject to fresh mobile/save/offline and full-check gates. Preserve the scorecard
warnings for Muse rather than claiming balance clearance. Crop delivery is not
useful intake. Ordinary-only and eligible-NPC-magic viability remain unproven.
See garden-cultivation-balanced-r1, farmer-balanced-r2, raw panels and per-policy
replay-r1 reports. Winning remains hard; lower wins alone are not a veto.

## Historical garden direction and dead spots (2026-10-20)

No gameplay lever changes in this audit/tooling milestone. Current capacity
is six at every Haven tier; ordinary crop growth7/12/14 days and repeated
5,000-kcal harvests every3 days lack invested-ability growth hooks. Current
controllers plant in64/64 screen cases but harvest in0/64. Ten extended
cases reach terminal outcomes by day356; one delivers14,400 garden kcal.
Full-pantry diversion precedes tending, and dead beds cannot be reclaimed.
Prepared predicate contrast proves that branch, not every natural death.
The intended correction is Haven-scaled beds, modest slow ordinary farming,
paid garden magic, maintenance separate from unwanted surplus and reclamation.
Treat food output, useful consumption, labor/opportunity and all23 domains
separately. NPC garden-ability use and crop-specific intake remain unknown.
See GARDENS.md and garden-longplay-audit-r3.md; no runtime balance clearance.

## Linkform courtship levers — pilot survival read (2026-10-23)

No gameplay lever changes. Policy-side pilot only (scripts/policies/linkform.js,
env LINKFORM, default OFF; zero src/js), 8 identical seeds × 3 arms, 180d
death-aware, census armed substrate. The levers spend pantry kcal on
diplomacy (accord gifts 2,000 kcal per link, tend 1,500 kcal per link-week),
so survival was watched.

- linkform-cadence (LINKFORM=1, KILLED — wrong lever, removed): starvation
  deaths 6 vs 2 baseline, dissolutions 4 vs 1. The extra courtship (propose
  2/day from day 15, tend every 3 days, always sweeten) outspent the
  trust/tend economy — pantry cost with no diplomatic gain. Killed with root
  cause; no trace remains.
- linkform-overcourt (LINKFORM=2, kept env-gated OFF): starvation 4 vs 2,
  median survival 135d vs 166d baseline, on 8 seeds — noise-adjacent but a
  watch item for the re-stage (5 links × 1.5k/week tending + 5 accord gifts
  is real pantry load). No new death modes on any arm.

Decision: neither arm lands as a change. The cadence mode is deleted; the
overcourt instrument stays env-gated default-off pending a re-stage with the
metric review's mean-dip primary (evidence/2026-10-23/sim-links-diag.md).
Re-stage must carry the starvation/median-days guardrails with tighter bars.

## Contests on meters and choice beats (2026-11-14, screening only)

Lever changes (plan Phase 4; numbers in `src/data/challenge-options.json`,
design in `docs/CONTESTS.md`):

- 14 template contests and 16 bespoke contests resolve on a meter judged at
  the climax instead of a WIN menu line. Winning now requires taking paid
  options: the cheapest build-less winning line costs roughly 25-50 health
  on high and extreme billing (duel, drop, hide, tithe, honey, tidepool,
  exchange) and a few health, trauma or kcal on low and medium billing.
  Demand 7 of a build-less maximum of 9 (quiet and vigil 6; wheel and
  lottery 6; tithe 5); hardened +1.
- Build head starts and gated options lower that cost (two fitting path
  abilities +1, contest lore 2/3 +1 each, godhood lean, one gated option per
  phase). Sickness, trauma 60+ lower the start by 1 in the matching
  categories.
- A first-timer is not told how far an authored choice moves the meter or
  what it costs; one play or one watched run of that contest states them.
- Six crises and twelve events (days 30-134) open a choice. Costs are the
  bearer's own kcal, health (floored at 1), trauma, village trust and
  unity/fracture; gains are pantry kcal, trust, audience favor, track XP,
  lore, and four System gifts (tier 2-3) outside combat.
- Bots: `capable` and `competent` (and every policy composed from it) plan
  the contest phase tree from the stated stakes
  (`scripts/policies/contest-play.js`); the harness default "option 0" no
  longer applies to them. `CAPABLE_CONTEST_PLAN=0` restores capable's old
  per-phase scoring for an A/B.

Measured: 4 seeds x 150 days x capable, one observer, before and after, in
`evidence/2026-11-14/contests-read-build.md`. That is a screening read, not
the 16 matched seeds and 64 holdouts the measurement plan asks for a small
balance effect, and the maker/merchant/caregiver columns were not run.
Unknown: effect on first-bearer survival to day 60, on the pacifist roads,
and on the Table's three-contests-survived bar. The balance proof inputs
(Game, policies) changed and the neutral maintenance proof was not
refreshed here.

## The Table: no day floor, the build is priced (2026-11-16)

Steve 2026-11-16: "if they are strong enough to win they should be allowed to
go early, but the final challenges etc shouldn't become easier. It should take
an incredible build." Levers: `winDayFloorOk` always true; the cash-out cut;
`table-beats.json` price terms wave (6:+4, 5:+3, 4:0, 3:-2, else -4), veterans
(4:+3 ... 0:-3), synergies (9:+2, 6:+1, 3:0, else -2), abilities (6:+1, 3:0,
else -1), keepsake (3:+1, 2:0, else -1); `price.barAdd` 5. Bearer burn on a
working day counts as pulling weight. Measured in
`evidence/2026-11-16/table-early/README.md`: reference won 44/64 (69%),
capable 28/64, competent 6/64; mean ended run 69 days.

## The god layer and the whole-game bot (2026-11-16)

Steve 2026-11-16: "the path unlocks a final, partly game breaking ability as
you ascend to godhood. Phoenix is one of those abilities ... We need our sims
playing the whole game." Levers:
- `phoenix_clause` unlock.type `ascension`: no longer drafted, gifted or
  NPC-granted. Phoenix arrives as the Unkillable's god verb at ascension
  (rise from someone else's ash, 500 kcal). Volunteers need trust
  90+; exile needs two unwilling burns with the village's real trust under 25.
- Ascension needs class + subclass payoff + 4 path abilities + the path's
  authored deed + (wave 4 or day 80). The aspirant tier is off.
- Earned mercy (`table.js tableActive`): a delivered capstone shelters the
  village from raids and roaming monsters only once the Table is waiting. Before,
  a feast bundle delivered by day 15 froze the war for the rest of the run.
- Fishing line is craftable (2 fiber + 1 stone), seen (L1) from day 0.
- Courtship: returning to a village's fire a week or more apart is +2 opinion,
  to 15 (the trade charter needs 10).
- Bots: the reference bot runs `scripts/policies/ambition.js` (god intent,
  deeds, capstones, peer charters and courtship, the late war, contests,
  full-seat hold); `reference-dark` is the dark-branch variant.
Measured in `evidence/2026-11-16/whole-game/README.md`.

## Ascension is the build; the final powers are worth it (2026-11-17)

Steve 2026-11-17: "It's based on the build synergy, not any waves. Once they
get enough built in the same path with enough synergy they can ascend. All
gods need to work this way. Only after ascension should they get that final
game breaking ability and those abilities have to actually be worth it."
Levers (`src/data/godpaths.json`):
- `rules.capstone`: `synergiesNeeded` 2 (discovered synergies that use an
  ability of the path), `minWave` 0 and `minDay` 0 (no floor), `deedGates`
  false (the deeds are recorded but no longer gate). Same rule for every god.
- `rules.capstone.synergyLegs` "magic" (Lead Q2 (c), 2026-12-18; before:
  any leg). A synergy counts toward `synergiesNeeded` only when the person
  holds one of its leg sets made entirely of magic-lane abilities (or of
  synergies that are themselves magic with magic). Human-skill legs learned
  in ordinary play no longer complete a god (godhood.js `magicSynergySets`,
  `synergyCountsToward`). The reference bot drafts only magic legs.
  Non-goal seeds, same observer:
  - playloop bot, 9101-9108, 90 days: player gods 6/8 → 0/8, villager gods
    49 → 2 (1,749 → 86 god-days);
  - reference bot, 9101-9104: player gods 3/4 → 1/4, villager gods 23 → 1;
  - w14's round-2 recipes, buildseek, 45 days: 6 of 6 ascended → 2 of 6.
    The two that still ascend reach their own path's god: Unkillable at day
    51, and at day 67 (was two gods from day 35).
  - Warning: mean end day fell on the playloop seeds (110 → 92). See
    `evidence/2026-12-18/ascension-magic-legs`.
- Turn the Pain `painMult` 3; Take the Wound `reflect` 0.5; Raise Echo
  `rounds` 0 (until the fight ends); Phase Out `perFight` 0 (once a round,
  100 kcal each); Phoenix `riseHpFrac` 1 (rises whole, player and villager).
- Bots: the reference bot drafts its path's synergy partners (`AMBITION_SYN`)
  and practises held legs of undiscovered synergies (`REF_PRACTICE`); its deed
  rules run only while `deedGates` is true.
Measured in `evidence/2026-11-17/build-gate/README.md`.

## People are finite (2026-11-17)

Steve 2026-11-17: "People are finite. They must come from another village."
Levers: `membership.js` `takeMigrant` (every newcomer leaves another village,
which keeps `MIGRANT_KEEP` 6); applications, invited visitors and wayfarers
pass it; the thin-village auto-recruit and both 0.08/day desperation floors
are removed. Measured in `evidence/2026-11-17/finite-people/README.md`
(reference, 64 matched seeds): won 60 -> 56/64, villages lost 0 -> 2, mean
ended run 77 -> 88 days, Haven at run end 31 -> 17. No holdout round and no
maker/merchant/caregiver panel yet. A raise of `price.barAdd` was measured
first (5 -> 9/10/11/12: 50/41/19/13 wins) and discarded as a symptom lever.

## Moving is not cooperative (2026-11-17)

Steve 2026-11-17: "It's not necessarily cooperative. I think you built that
mechanic wrong." (picked: they choose to leave, taken by force, both
directions). Replaces `MIGRANT_KEEP`. Levers in `src/data/migration.json`:
`lossOpinion` -8 (x2 taken), `grudge` (opinion < -20, 4%/day),
`strikeCaptives` 1-2 at trust 0, `overrunTakes` 1, `leave` (trust < 12, < 40
when crowded or hungry, 4%/day, 14-day grace), `draw` (room, food, home in
famine x2 or standing lower). Measured in
`evidence/2026-11-17/migration/README.md` (reference, 64 matched seeds): won
56/64, villages lost 2, doors lost 4, mean ended run 87 days, Haven at run
end 20. No holdout round.

## The rout (2026-11-17)

Steve 2026-11-17 picked "Both, war first". Lever: `havenGrowth.js havenRout`,
`migration.json rout` (2+ raiders standing outnumber able unsheltered
defenders at home: scatterChance 0.4 each, pantryTake 0.3). Measured in
`evidence/2026-11-17/war-comes-home/README.md` (reference, 64 matched
seeds): won 56 -> 56, 5.3 routs a run, 0.9 people scattered, 66k kcal
sacked. No holdout round.

## The Table prices what the build did (2026-11-18)

Steve 2026-11-17 picked "Both, war first" (second half). Levers:
`table-beats.json price.terms` replace wave / synergies / abilities with
`lateKills` (10:+3, 6:+2, 3:+1, 1:0, else -3), `discovered` (16:+2, 11:+1,
7:0, else -2), `practice` (6:+2, 3:+1, 1:0, else -1); `barAdd` 5 unchanged.
Measured in `evidence/2026-11-18/price-what-the-build-did/README.md`
(reference): won 37/64 matched and 37/64 holdout (58%), doors lost 16/20,
mean ended run 101/97 days.

## Villages with character; nomads, kin, collapse merges and the fold-in (2026-11-18)

Steve 2026-11-18: "I don't want war to always happen. It's a possibility
depending on the neighboring villages that spawn and the people that spawn in
them." and "New Villagers can also be nomads or people looking for their
family etc. or if a village nearby is about to collapse they might combine
with yours or vice versa". Levers (`migration.json`):
- `villagePeople.temperaments`: rostered adults get a temperament, and the
  village's character (`vaCharacter`) is read from them.
- `war {boldAtLeast 0.6, givingBelow 0.6}`: only warlike villages raid on a
  grudge, and warlike villages never ask to merge.
- `roads {min 4, max 10}`: a finite pool of nomads joins without costing any
  village.
- `family.dailyChance 0.004`: scattered kin of a living villager find Haven,
  only when Haven has room.
- `merge {collapseAt 4, famineDays 10, dailyChance 0.08}`: a dying or starving
  neighbour petitions to combine with Haven.
- `fold {peopleAtMost 3, hungryDays 2, dailyChance 0.5, declineCooldown 10}`:
  a generous neighbour offers to take a failing Haven in.

Measured in `evidence/2026-11-18/village-character/README.md` (reference, 64
matched seeds): won 37 -> 38 (59%), mean ended run 101 -> 97 days, median
run 85, doors at 5% or more of wins: 4, full-seat wins 63%. No holdout round.

## Shelters, merges and the parts nobody played (2026-11-18)

Steve 2026-11-18: "Address all gaps. Are all parts of game getting played yet?
Engaging content or just filler?" Levers:
- `membership.js buildShelter`: at Haven, wood comes from the woodpile first.
- `housingCap`: shelter beds add on top of the tier's ceiling (before, the cap
  was the larger of the two).
- `villageAgency.js`: a collapse merge is voted on even when Haven is full,
  brings its own beds, and counts +6 at the vote.
- `pods.js`: the Jackpot is staged by the pod bargain.
- Reference-bot rules R50-R61.

Measured in `evidence/2026-11-18/census/README.md` (reference, 64 matched
seeds):
- won 38 -> 43 with the old bot on the new game, 45 (70%) with the new bot;
- mean ended run 96 days;
- doors at 5%+ of wins: 4.

Above the 35-60% band. No counter-lever applied, pending Steve. No holdout round.

## Villages keep a core; old slights fade; titans can be fought (2026-11-19)

Steve 2026-11-19: "Unblock all these things. It's probably a sim/intelligence
system issue if paths aren't being properly explored." Levers:
- `migration.json keep.atLeast` 4, `growth.dailyChance` 0.05,
  `chosenFactor` 0.5;
- `hierarchy.js linkTick` thaws linked neighbours too;
- `titans.js` "Arm the allies";
- reference R62-R64.

Measured in `evidence/2026-11-18/census/README.md` "Round 2" (reference, 64
matched seeds): won 45 -> 48 (75%), mean ended run 94 days. First titan kills
(Herald, Nielsen). No holdout round. Above the 35-60% band.

## The three roads: chaos, levies, realm musters, answered courts (2026-11-19)

Steve 2026-11-19: "Chaos must actually be a viable strategy- how does it get
you to the table?" Levers (`src/data/roads.json`, `src/js/roads.js`):
- plunder: spoils 2,500-5,000, 1-2 of theirs dead, 60% of their stores burned, disarray 30 days;
- feud: 1,500 kcal, 60% (+20% if trusted), 40 days, weekly raid 50%;
- chaos regional: 2 villages broken, the first 21+ days ago;
- chaos national: a realm broken, or 2 villages in disorder at once; holds 21 days past the last deed;
- disorder core: 4;
- bait: titan -35% max HP, floor 15%, 1-3 of theirs dead, 25% the runner dies;
- titanNeed: proportional to titan health, floor 3;
- levy: 3 blades, -5 trust, -10 opinion;
- realm muster at national: x2;
- global: a season after national.

Reference bot R65 answers the national and global beats.

Measured in `evidence/2026-11-19/roads/README.md` (64 matched seeds, no holdout):
- reference: won 53/64 (83%), up from 48;
- reference-chaos: won 54/64 (84%), 41 by the Storm door.

Both are above the 35-60% band.

## Harder: the Table bar and late food pressure (2026-11-19)

Steve 2026-11-19: "Make harder."
- Table `barAdd`: 5 -> 8.
- Production: day 70 0.85 -> 0.75; day 90 0.8 -> 0.65.
- Upkeep per villager past 6: day 70 120 -> 200; day 90 180 -> 300.

64 matched seeds (`evidence/2026-11-19/harder/README.md`):
- reference won 45%, reference-chaos 53%, reference-dark 38% (8 dark wins); the first two were 83% and 84%.
- Mean ended run: 112-124 days.
- Villages reaching the end: still 86-91%, because a lost door is an ending.

Luck now reaches the wheel, feuds, titan baiting and plunder deaths (`luckChance`/`luckAvoid`).

## The Finale is sized to the world (2026-11-19)

Steve 2026-11-19, on three proposed Finale changes: "Yes do 1, 2, and 3."
- **Army sized to the region** (`roads.js titanNeed`, roads.json `titanMuster`):
  - The need is Haven's own cap plus 60% of the neighbours' fighters (each living neighbour's population x 0.7).
  - At least one ally is always required, and the need never exceeds the titan's own number (Herald 10, Nielsen 12, Finale 20).
  - The Network keeps its flat 20.
  - The march floors follow the army it started with: the heart wants half (at most 10), a node a quarter (at most 5, at least 2).
- **Haven's own blades** (`titanHavenCap`, roads.json `havenBlades`): 3, plus 1 per 4 villagers past 12, at most 8.
- **Chaos reaches the Finale's march** (`titanPiece`): bait wounds the march node now standing, and the wound carries into that fight.

Measured on 64 matched seeds with the same observer; the reference bots did not change. Results: `evidence/2026-11-19/finale/README.md`.

| Bot | Titans slain, before → after | Wins, before → after |
|---|---|---|
| reference | 10 → 26 | 29 → 30 |
| reference-chaos | 19 → 39 | 34 → 34 |
| reference-dark | 7 → 31 | 24 → 28 |

- Every extra kill was a Herald.
- Villages reaching the end: 86-91% → 92-95%.

The Finale still never fell. The reference bot hunted it under the heart's id; with that bot fix (same game), wins went 30 → 33, 34 → 38 and 28 → 28, and the Finale still never fell:
- Many runs are won at the Table around day 62-72, before the Finale is located.
- In longer runs no ally answers the second call. Haven's own 7-8 march, against a need of 9-14.

The spent coalition is the next lever (open for Steve).

## Named neighbours; the Trickster's luck (2026-11-20)

- No children (Steve 2026-11-20). Neighbours' people are all adults, and a village regains people as named adult wanderers. Before this, the roster drifted until a "4-person" fire listed only children.
- The titan need counts each neighbour's named living adults. A village never met still counts population x 0.7.
- Misdirection (Trickster payoff) multiplies `luck.global` by 1.25. This is the lead's default for OPEN-QUESTIONS Q20.

64 matched seeds (`evidence/2026-11-20/coalition/README.md`).

| Bot | Wins, before → after | Finale kills |
|---|---|---|
| reference | 33 → 37 | 3 |
| chaos | 38 → 37 | 0 |
| dark | 28 → 35 | 5 |

- These are the first Finale kills.
- All three bots stay inside the 35-60% band, near its top.
- Villages reaching the end: 91-95%.

## The camp: armies supply themselves (2026-11-20)

Steve 2026-11-20: "armies need to supply themselves ... the army is made of the complex villagers that live in this world."

**Removed:** 1,000 kcal per blade per day from the bearer's pack; Haven's committed eating at Haven as well.

**Now** (titans.json `_camp`), each person in camp:
- needs 2,000 kcal;
- forages 1,100, plus 350 per food skill a Haven villager knows (at most 3);
- forages on land that thins 5% per camp day, down to 30%.

**Food from outside the camp:**
- Each ally's home sends need x giving x 0.5 from its own pantry.
- The Living Garden feeds the camp on a harvest day.
- The bearer may carry 4,000 kcal out from the pack.

**Hunger:**
- Below 80% fed, a person loses up to 8 health a day.
- They walk home after 2 (anxious) to 7 (stoic) hungry days.
- An ally walking home costs their link 2 trust.

Measured in `evidence/2026-11-20/camp/README.md`.

## The camp provisions itself (2026-11-20, later)

Steve: "They must have the intelligence like when exploring or anything else to stock up on food and supplies."
- **Getting ready:** people in a camp gear up like an expedition.
- **Packing:** they pack 1-5 days of food by temperament, at most 8,000 kcal, from their own home, never below 3 days of food for those who stay.
- **In camp:** they share the forage, then eat from their packs.
- **Restocking:** a dry pack sends them home to restock. The daily delivery from home is removed.
- **Bot:** judges mid-march readiness by the node floor.

64 seeds (`evidence/2026-11-20/camp-provision/README.md`):

| Bot | Wins, before → after |
|---|---|
| reference | 36 → 43 |
| chaos | 35 → 42 |
| dark | 41 → 37 |

- Finale kills: 1 → 7.
- Reference and chaos are now above the 35-60% band.

## The whole game, played: bot rules and the national panel (2026-11-20, later)

Steve: "Continue fleshing out the game so the whole thing is being played."
- **Game:** the national beat shows each shape's own answers, plus Refuse. Before, a conquest realm's "Feast" released the realm.
- **Measuring bot (no game lever):** the reference bot uses the kitchen counter, sells to traders, declines betrayal from people it distrusts, buys from hawkers, searches monster bodies when fit (each body once), stocks the armory and pharmacy, and repays aid debt.
- **New `reference-league` bot:** plays covenants and charters.

64 seeds (`evidence/2026-11-20/whole-game/README.md`):

| Bot | Wins, before → after |
|---|---|
| reference | 43 → 40 |
| chaos | 42 → 45 |
| dark | 37 → 35 (4 dark-branch wins, was 0) |
| league | 36 (new) |

- Bearer deaths for reference and chaos are at baseline once body searching waits for fitness. Dark is at 3.44 per run (was 3.00).

## Haven fights rare; a raid that breaks Haven scatters it (2026-12-16)

Steve (2026-12-16): "Haven fights should be rare, but yes if there's a monster or human raid, we should give people a chance to basically scatter with a couple villagers, get auto added to a party and hope they can find a New Haven that will adopt them before they die to monsters or starve."

- **New lever:** `difficulty-curve.json` `havenRaidRare.chanceScale` multiplies the day's raid roll (curve plus overtime) in havenRaidTick. Set to 0.25 by `scripts/haven-raid-calibrate.js`: the largest scale where both bots meet at most 0.34 forced Haven fights in 30 days (agent decision: our reading of "rare").
- **Fixes, no number:** a raider met at the door and still standing leaves Haven's tile (raiderWithdraw); only lingerers reach a sleeper; titans and campaign pieces are never drafted as raiders or cast as wanderers or feast draws.
- **Changed rule:** a rout that overwhelms Haven breaks it into a party of three on the road (scatter.js); a human raid at over twice the able at home too. Before, unsheltered villagers ran off one by one and Haven stood. Round 2 (coordinator decisions 2026-12-16): "a single unsheltered person caught in a rout should NOT break a Haven": it breaks when more than `migration.json scatter.breakShare` (0.5) of the people at home were caught outside or every one caught outside is down; short of that, those caught outside run with `rout.scatterChance` as before. Adoption "goes through people": a hungry haven (famine, or under `scatter.hungryDays` of food) takes the party only if it brings `scatter.bringDays` of food a bed or a skill they lack; a giving (`scatter.generousAt`), well-fed (`scatter.wellFedDays`) haven that does not think poorly of Haven takes it in; otherwise the petition's roll with their temper weighed (`givingWeight`). All marked fallbacks (agent decisions), not yet set by simulation.

16 seeds 61001-61016, 90 days, before = commit 0839ff1f43 (`evidence/2026-12-16/haven-raids/README.md`):

| | capable before → after | playloop before → after |
|---|---|---|
| forced Haven fights / 30 days | 2.69 → 0.02 | 2.24 → 0.25 |
| raids / 30 days | 2.67 → 0.89 | 2.74 → 1.35 |
| villages alive at day 90 | 7 → 2 | 0 → 0 |
| mean end day | 80.9 → 78.0 | 71.9 → 76.4 |

- Warning: capable villages alive fell; famine ends without a raid scatter rose 9 → 12. Ablation (`evidence/2026-12-16/haven-raids/ablation`): putting back the Haven fights of before at scale 1 gives 6 alive and 9 famine ends; the capable bot lived on the raiders it killed at Haven. Goals eval: capable slips skills-make-or-break, abilities-make-or-break and villagers-own-paths against the before root (`evidence/2026-12-16/goals-eval`). Awaiting Steve's call.
- A party taken in mostly starves with its new haven 13-24 days later. Round 2 check (`evidence/2026-12-16/forage-raids`): the bookkeeping holds (their stores, the party's food and any gift counted once); the adopted haven starts with the 3-4 days a far record keeps and loses the far sim's unmapped "ranging" (about 60% of need), so it lives on what its people forage. Design question open.
- Foraged food per day fell with rare raids (goal seeds 945 → 709 a run-day; screening seeds 728 → 598): kcal per trip-day unchanged (825 → 818; 799 → 808), trips fewer (1.08 → 0.82; 1.14 → 0.94). Villagers forage only when stores are nearly gone (FORAGE gate 4,000 kcal absolute) or they are hungry; raids used to empty the stores sooner. A per-capita gate was tried as an experiment (alive 1 → 4 at 0.25, 4 → 5 at scale 1, inside the noise of 16 runs) and not shipped; foresight belongs with the food work of w9 (`evidence/2026-12-16/forage-raids`).
- **Changed rule (coordinator 2026-12-16, through people):** an adopted neighbour's people know what a home villager knows after as many days as their village lived: field-track XP (experts at the two most practised), focus-duty practice, their profile's plants and that many tiles of their turf as walked ground (`migration.json adoptKnow.byDay`, measured on the home village, capable, screening seeds 61001-61016, shipped raid scale, to day 60). Haven's carried people (fold-in, scattered party) now keep their tracks, skills, plants and walked ground; before, they arrived blank. Same seeds at raid scale 1 (3 adoptions): kcal per trip-day after adoption 544/740/832 -> 759/863/838; days lived after 4/32/14 -> 10/32/6; at the shipped scale no adoption and identical runs. The adopted haven still ends in famine (`evidence/2026-12-16/adopt-knowledge`).
- **Changed numbers (coordinator 2026-12-16: "Set the adoption numbers by sim, on non-goal seeds"):** `migration.json scatter` hungryDays 1 -> 0.25, wellFedDays 3 -> 3.75, bringDays 3 -> 0.25, generousAt 0.62 -> 0.61, skillLevel 2 -> 1 (a floor; the skill bar now follows the far record's experts). Measured (`scripts/adopt-numbers-probe.js`, capable, 61001-61016): neighbours under 0.25 days of food starve within a week 76% of the time, above it 0-3%; they sit at their full four-day store 79% of the time; giving mean 0.578, top quarter 0.609. With a rout stood in on day 45 (shipped raid scale): taken in 14/16 vs 13/16, alive at day 90 1 vs 1, mean end 71.1 vs 70.3 (`evidence/2026-12-16/adopt-numbers`).
- **Fix, no number (coordinator Q2, 2026-12-17):** the garden lies at the village the bearer lives in (`gardenHome`: the village's px/py, (4,4) when unset). Beds, the work gate, the keeper and the green-hand casters were pinned to tile (4,4), so an adopted fire could never garden. A home game is unchanged. Rout on day 45, capable, merged with w9's food work: days lived after adoption 27.3 -> 27.9 on 64 holdouts (+0.7, interval -3.0 to 4.8; 16 screening seeds had shown +4.1), alive at day 90 7 -> 9 of 64, garden duty 0 -> 1.1% of the adopted people's days. Their duties are real and their work carries 85-95% of the far record's intake; the adopted haven still dies the late famine that ends Haven itself in 12 of 16 runs, about a week sooner (`evidence/2026-12-16/adopted-haven-econ`). Goal-seed slips from rare raids did not hold on 64 non-goal seeds (`evidence/2026-12-16/goals-confirm64`).
- **Changed rule (coordinator 2026-12-17: "Off-screen neighbours shouldn't live in a kinder world than on-screen ones."):** the far sim (`simVillageDay`, `_linkedVillageWeek`) multiplies a neighbour's hands and ranging by Haven's difficulty-curve production and season food factor on the village's own day (`farLandFactor`: 1.49 on day 1, 1.31 on day 30, 0.80 on day 45, 0.55 on day 90; it was a flat 1). No compensation. Capable, 90 days, rout forced on day 45, seeds 62001-62064: adopted 55 -> 54 of 64 (z 0.25), neighbours' hunger deaths per village 0.32 -> 0.09, their end stores 3.73 -> 3.61 days, the party's days after the scatter 24.0 -> 25.6 (interval -1.5 to 4.8), alive at day 90 4 -> 2 (`evidence/2026-12-17/far-season`).
- **Fix, no number (coordinator 2026-12-17):** the garden keeper is held at the fire while the garden has beds: a voluntary outdoor objective becomes a Haven chore, like medic duty (since ae578f302 the keeper could walk out by draw and leave the beds unworked). Fright on a monster attack and the leave-the-hall tile reset follow `gardenHome` instead of (4,4).

## Kill XP: a person's killer takes half their track XP (2026-12-18)

Steve (2026-12-18): "A large share (Recommended)". "The killer takes a large share of the victim's track XP, as the System harvesting a cultivated subject."

- **New lever:** `tracks.json killHarvest.share` 0.5, set by sim within "large" (0.35 / 0.5 / 0.75 swept). The price, from data:
  - corruption: chosen 12, justified 4, +3 for each earlier killing, up to +30;
  - dread +25 and bond -12 on each person who saw it;
  - a murder case for a seen villager killing.
- **New lever:** `killHarvest.temptation` (harvestPull). Temperament, malice, hunger, the village's norm and the corruption already carried weigh the harvest. It is added to a ringleader's plot motive, with no roll. The numbers are agent decisions; only the share was swept.
- **Measured:** 90 loop days, non-goal seeds, fixed landing, base 39d0dcb7f (`evidence/2026-12-18/kill-xp`).

| | capable 9101-9112, base -> 0.5 | playloop 9101-9108, base -> 0.5 |
|---|---|---|
| plots armed | 15 -> 24 | 13 -> 21 |
| villages lost | 3 -> 4 | 1 -> 3 |
| mean end day | 83.5 -> 81.0 | 115.6 -> 115.6 |
| wins | 0 -> 0 | 1 -> 0 |
| runs with a villager who went dark | 0 -> 3 | 0 -> 1 |

- **Warning:** losses rise in both bots, with mean end flat. In capable it is one seed in every share arm, from a plot the pull arms. Eight playloop seeds cannot separate it from chance. Awaiting the Lead's call (report question 1).
- **Confirmed on 64 paired seeds (Lead Q1 (a)):** 9201-9264, varied landing, tip 3311ee514, rule on against removed. Villages lost: capable 30 -> 29, playloop 24 -> 26 (sign test p 0.79). Wins: 0 -> 3 and 9 -> 12. Mean end: capable +0.2 days, playloop -4.3 days (90% interval -8.9 to +0.8). The warning does not hold; the playloop end-day lean is reported, not a slip. A villager went dark in 17% of runs.

## Raids from known sources; neighbours and arrivals from causes (2026-12-17)

The lead's rounds 6 and 7 asked w8 to make these outcomes follow causes. Steve,
2026-12-17: "ver few things in this should be 'dice3 driven". Details are in
`evidence/2026-12-17/raid-sources` and `evidence/2026-12-17/world-causes`.

- **Applications (`migration.json apply`).** A neighbour applies when their own
  reasons have built up: famine or trouble at home, a partner or people of
  theirs at Haven, Haven's name. Each person carries a leaky stock, and there is
  no roll. Applications a run fell from 50-59 to 2.5-6. A thinned village takes a
  settler from the road, never someone from nowhere.
- **Scatter carry (`scatter.carryKcal` 8,000; wounded runners half).** Each
  runner carries what one person can, never more than Haven had left. It was a
  flat 1,200 kcal a head.
- **Raids (`raidSources.js`, `migration.json raids`).** Villages and monster
  dens build a resolve to raid, weighed against how weak Haven looks. Every raid
  is warned first, by a rumour and then scouts. A headliner that nobody killed
  claims ground and grows a brood: `broodGrowDays` 10, chosen on 63001-63008.
  The daily raid rolls, the grudge 4% and wanderers from nothing are gone.
  Raids a run went from 3.9-4.7 to 0.06-0.44. Villager deaths within 2 days of a
  raid fell from 206-428 a panel to 0-5. Havens lost fell from 22 to 5 across the
  four reviewer panels. No village raided a hale Haven.
  Correction, 2026-12-24 (w5): these deaths count slain monsters. People only: 58-144 a panel to 0-3 (see the note in the evidence README).
- **Neighbours' crises (`migration.json crisis`, reach 0).** A crisis is a stock
  of what presses on the village: a beast on its own tile, a raid it suffered,
  famine or a lean store, and people it has lost. It replaces the 1.5% daily
  roll. Village-days in crisis went from 3.9% to 1.9% on 610001-610016 (5.0% on
  63001-63008). Reach 1 kept villages in crisis 37-68% of days, refusing all aid.
- **Leaders** die of famine, a festering quarrel, or a bold leader going out to a
  beast at the door (`leaderDeath`). Deaths went from 1.00 to 0.31 a run.
- **Visitors (`strangers`).** Visitors are real people of villages that know
  Haven, and the villages take turns. Of visitors a run, curious went 7.5 to
  25.9, trader 15.8 to 11.6, fleeing 6.9 to 1.5, scout 7.7 to 0, and hostile 1.19
  to 0. Hostile acts need nobody watching and at most 2 able at home.
- **Kin (`family.hopDays` 70).** Kin walk, the nearer regions first: 3.25 to 2.94
  a run.
- **Followers.** Followers went 1.69 to 1.69.
- **Invitations.** An invitation is a threshold at 50. Lure acceptances went
  from 30.0 to 19.6.
- **Merge, fold and commons.** Merge asks went 0.88 to 0.19. Commons raids went
  4.19 to 3.38 a run, each warned by torches first.
- **Survival on 610001-610016 (playloop).** Deaths went 59.8 to 58.3. Runs ending
  early went 6 to 3. Haven living at the end went 12.4 to 11.6. Neighbour
  villages alive went 3.94 to 3.69.
- Correction, 2026-12-24 (w5): "Deaths went 59.8 to 58.3" counts slain monsters and cannot be counted again.

## Rolls left out of round 7; raids a little less rare (2026-12-18)

Steve, 2026-12-18: "Raids should be a little less rare. The rest are okay."
w8 round 8. Details, seeds and per-arm numbers are in
`evidence/2026-12-18/raids-less-rare`. All runs are playloop, 90 days, varied
landing.

- **Conversions.** These rolls now come from causes, with the same outcomes
  and no new roll:
  - The hierarchy strike's dead, wounded and loot: who meets whom, plus
    `raids.spoilsCarry` 1,200 kcal for each fighter who walks home.
  - The roads feud-sowing: `roads.feud.checkTempers`.
  - collectSystemFavor: every 6 days instead of 4% a day.
  - Commons tension: the pair's tempers while both are home.
  - The rout scatter: `rout.runTempers`.
  - Visitor theft: the first night waker sees it. Unseen, a thief takes
    one person's carry.
  - havenRaidTick fires only from denRaidLaunch.

  The dead raidChance/awayRaidChance curve values are removed. Conversions
  alone took the panel from 0.2 raids a run to 0.
- **Starving bands and paid bands (`raids.bandBold`, `feedMemoryDays` 30).**
  A village in famine that sees Haven better fed comes as a band. A band that
  is fed again and again is held off less each time. These gave no raids on
  their own, because the bot fed every scout ask.
- **Dens grow (`raids.broodDraw` 3, `broodBreedDays` 12, `broodBreedHunger`
  1.5).** Free monsters near a den are drawn to it, and a fed brood breeds.
  The roaming cap no longer thins a den's brood.
- **Raids.**
  - Raids a run went from 0.13 to 0.13 on 63101-63108 and from 0.2 to 1.1 on
    610101-610110 (0.17 to 0.67 over all 18 runs).
  - Every raid was warned by a rumour and scouts.
  - Deaths per raid night went from 3 to 1 and from 2.5 to 2.18.
  - Villager deaths a run went from 38.4 to 28.4 and from 32.6 to 36.9.
  - Correction, 2026-12-24 (w5): these deaths, and the deaths per raid night in this section, count slain monsters. People only: 6.1 to 2.8 and 4.5 to 5.1 a run; 0 to 1 and 0 to 0.18 per raid night.
  - No Haven was lost. One Haven was scattered on day 86 and adopted.
  - Applications went from 18.75 to 12.1 on the calibration seeds. On the
    panel they went from 3.7 to 13.5, from a neighbour's famine on two
    seeds; all were refused.
  - Visitors stayed mostly curious: curious / trader / fleeing went from
    232 / 105 / 40 to 249 / 124 / 48.
  - Breeding every 8 days would have doubled deaths per raid night (5.22).

## Rivals who grow (2026-12-21, part B first slice)

Read `evidence/2026-12-21/rivals`. Neighbour villages' people earn Haven's
deeds at Haven's rates (`migration.json rivals`) and are ranked on Haven's
ladder. Survival levers it adds:
- **Tribute.** A dominating rival above Haven asks `tributePerHead` 400 kcal
  a person each `tributeDays` 7. Paying moves the food to them. Refusing
  adds `refuseIntent` 0.3 to their raid resolve, on the warned raid ladder.
- **Yokes.** A yoked fire pays its master `yokeTake` 0.25 of its stores a
  week. A thinner neighbour is closer to famine.

On 64101-64108 (playloop, varied landing, 120 days) neither of these fired.
Haven's deaths, food and resident-days are identical with and without
rivals.

## Contested ground (2026-12-22, rivals part B second slice)

Read `evidence/2026-12-22/rivals-ground`. The amount a neighbour takes
from the ground is unchanged. Two things change: where it lands, and when.
- **Where.** Their own ground first: within `groundReach` 2 of their fire
  and nearer it than Haven. They take shared ground within `shareReach` 4
  only when their own is bare. That take is commons strain, and a split
  deal keeps them off Haven's side.
- **When.** A fire Haven has not approached takes `unapproachedTakes` 4.7
  stock a day (`stripUnapproached`), instead of everything at once when
  Haven approaches.
- Rivals take no game, and their food is unchanged.

On 64301-64364, famine losses out of 64: tip 18, null 12, branch 11.
Branch vs tip: -10.9 points, 95% interval -22.6 to +0.7. Branch vs null:
-1.6, -11.8 to +8.7. There is no sign of harm, but this is not a famine cut:
the null alone moved the tip by 9 points. Takes within 2 of Haven fell from
5,891 (tip) to 3,304. Neighbours' people at day 30 held (2,219 vs 2,180).
Lever decision: kept, because Steve asked for contested ground and it costs
Haven no measurable famine. Two builds that failed (food taken twice, and
food parity) are recorded in the evidence README.

## Raw meat is smelled (2026-12-23, w15, blind study 1 item N)

Read `evidence/2026-12-23/world-truth`. The game told players they smelled of
meat at night and nothing read what they carried.

| Lever | Read in | Before | Now |
|---|---|---|---|
| Raw meat on the move | party.js monsterComing | carried meat ignored | adds the meat's strength (1 some, 2 strong) to how well a meat-hunter on the next ground finds you |
| Raw meat asleep outdoors | party.js nightScent, from game.js sleep | carried meat ignored | the nearest meat-hunter (one ground, two for a true nose on a strong smell) comes in and wakes you, once a night; sleep on and it takes the raw meat. A fire fed to last holds it off; preserved meat does not smell |

Measured on 84001-84016 (non-goal), playloop and capable, 30 iterations:
- fights (108 and 168), nights and outcomes are the same before and after; one
  more monster was noticed on the way (13 to 14);
- the bots slept out 101 times (all `capable`), 5 with raw meat, none near a
  hunter, so the panel alone cannot price the night;
- on 320 nights of the same runs, raw meat would have brought something on 9%
  of the wild ground (a rabbit's worth) or 12% (a carcass), and on none of it
  without meat.
Lever decision: kept. It has a cause, it is said beforehand (the sleep
preview), and each way out of it is ordinary play: smoke it, feed the fire,
leave it, sleep at home.

## Food shared is food that left Haven (2026-12-23, w15, blind study 1 item O)

| Lever | Read in | Before | Now |
|---|---|---|---|
| foodShared (the Table's food price, food stance, stage texts) | ledger.js shareFood, fedVillage | every 200 kcal or more put in Haven's own pantry, and any gift to a Havener, 1 a 1,000 kcal, no ceiling; village aid a flat 1 | only food that reaches another village or a non-Havener, 1 a 1,000 kcal, at most 5 a delivery |

Measured on 84001-84016, playloop and capable, 30 iterations, against item N:
foodShared at the end fell from 97 to 37 a run (`playloop`) and 53 to 43
(`capable`); what is left is mostly plants taught, which counts as before. All
32 runs survived in both. People at the end 11.4 to 12.8 and 11.2 to 11.1,
fights 108 to 100 and 168 to 188: the runs part company early, so these are
within what a changed run does by itself, not a measured effect.
Lever decision: kept. The count now means what the texts and the Table say it
means. It makes the food side of a seat harder for someone who only ever fed
their own.

## The hall hears of food without a number (2026-12-23, w15, blind study 1 item A)

| Lever | Read in | Before | Now |
|---|---|---|---|
| What a told place is worth to listeners | placeLore.js worth (tellTheFire, bestYours) | calories only, so nuts and unsorted food were heard as nothing and the ground was avoided | uncounted food is heard at the calorie level matching its handfuls (poor, fair, good, rich) |

Measured on 84001-84016, playloop and capable, 30 iterations, against item O:
People at the end 12.8 to 12.5 (`playloop`) and 11.1 to 10.8 (`capable`), all 32
runs survived in both, fights 100 to 101 and 188 to 174, food hoarded 5.7 to
0.1 a run in `playloop` (two seeds). Nothing here is clear of run-to-run noise
at 16 seeds: no sign of harm, and no claim of a gain.
Lever decision: kept; people now go where you say the food was.

## Meat smells for everyone; work offsets hoarding (2026-12-23, w15, follow-up)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Raw meat on an expedition night | party.js villagerNightScent, from villager-agency.js expeditionLeg | ignored | the player's rule: the nearest meat-hunter within its nose comes in and they meet it; if it is still standing it takes the meat. Whoever has learned it, or whose hall knows, keeps a fire |
| foodHoarded | game.js takeFromPantryBulk | takes less gives over 3,000 kcal a day for a week | takes less gives less work for Haven |

Measured on 84001-84016 with the rest of the branch: see the evidence README.

## Fights with people, wounds and the one fight loop (2026-12-24, w15)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Who acts before your first turn | game.js tbGo, tbNextTurn, tbActTurn | the phone dropped the opening turn of one to three of a pack, and your party joined late in the sims | everyone joins first, then acts in order of speed, once each, on the phone and in the sims alike |
| An attacker's turn on the phone | game.js tbActTurn | a person who attacked you stood still for the whole fight: their turn threw and was swallowed | they take a person's turn |
| Rally Aura | game.js tbGo | the first of its two rounds was spent before anyone could use it | lasts the two rounds it promises |
| A stranger's opening beam | alienPlayers.js openingSpent | fired, and then the owner acted again before you | the shot is their opening turn |
| A new wound | statusEffects.js, game.js | could finish someone before anybody had a turn | its first tick never finishes anyone, on either side; how hard it bleeds is unchanged |
| Holding a wound | game.js tbHoldWound, fightChoices.js | a potion, or nothing | your action, theirs or a friend's stops it, by who they are |
| People who attack you | game.js tbHostileTurn | bled without harm, and a stun or a falter cost them nothing | they bleed, lose the turn, and can be spared when it is all they have |
| Lifeline, Molt, Ember Heart, Second Wind | game.js tbWouldFall | not asked when a bleed was what killed | asked, as for a blow |
| When somebody who came at you gives up | party.js NERVE, tbBroken, tbKneel | a 55% roll below 12/30/45% health, or a 40% roll to run; one kneeling ended it for all | no roll: health lost plus what they saw (fell .25, knelt .2, ran .15, the one who began it double) against nerve (.88/.7/.55); each alone |
| Whom an attacker goes for | party.js tbWhomTheyGoFor, game.js tbDamage (_hurt) | the nearest, and always you when a friend was just as near, whatever the friend did to them | whoever within reach has hurt them most, by blows whose striker they saw (not a trap, a wound's toll, a blow out of cover or one while blind); nobody has: the nearest, you first |
| Somebody beaten with an enemy beside them | party.js tbWayClear | knelt, whatever ground was open | runs for ground they can reach this turn with none of you beside it, and is gone next turn unless run down; caught, held or hemmed in, they kneel |
| The strangers' gear | alienPlayers.js | nine pieces did nothing | they do what is written on them, shown a turn ahead |
| Somebody in an attacker's way | party.js (raider and rebel steps) | they walked in a straight line and stopped if anybody stood in it, their own side too: 28 to 55 of 100 turns in an uprising ended with no step and no blow | they walk round, by the way beasts and friends do |
| Where a big animal stands when a fight opens | game.js startCombat | only its corner was looked at, so its body could open on you, a friend or a tree | its whole body on free ground if there is any, never on anybody, as far off as a small one would open |
| A call to come together (Rally) | game.js Rally | walked everybody in at full speed, held feet and slowed ones too | moves each by the steps they really have; held feet stay where they are. **Unmeasured:** 2385b83216 came after the branch's 64 runs, as a one-line fix with its own test |

No number was tuned. How the runs move is measured branch by branch; see the evidence README.

## What the codex teaches about three beasts works in the fight (2026-12-26, w15, agent/w15-taught-answers)

Agent decisions on the lead's order (docs/OPEN-QUESTIONS.md). Terms, prepared
fights and the 16: evidence/2026-12-26/taught-answers.

| Lever | Read in | Before | Now |
|---|---|---|---|
| Poisoning the Eater's meal | sigW4.js badMeals, tbEaterPoison | cost nothing, offered to anyone, and no food counted as bad | one real spoiled or tested-bad item from the pack each time; offered only to a bearer who has learned it |
| What the Eater eats | sigW4.js boardFood, eatSquare | a number with no food behind it | the richest food really growing on the board, gone from the land after |
| The Algorithm's counter | sigW4.js noteTurn, sigAlgorithm | forgot your last move, so repeating cost nothing | a move repeated is answered half again as hard, and it says beforehand what it expects; a different move is not |
| The Timeslot's Daytime Slot | sigW5.js tsReschedule | still struck | harmless, as it says |
| The way out of a burst | fightChoices.js clearSquare | offered only alone | offered with friends beside you too, when the marks really cover you |

## The bearer may drink the cistern's creek water, by choosing it (2026-12-24, w8, agent/w8-cistern-water)

An agent decision on the lead's call (docs/OPEN-QUESTIONS.md). Why: w13's
seed 75901, a bearer dehydrated at Haven beside creek water the residents drank.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The bearer's water at Haven with no clean water | game.js cisternOffer, drinkCisternCreek, fillWater(opts), hallCup; havenLife.js havenGatherings (creekdrink, creekfill) | clean only: the cup and Fill refused, Fill said "The cistern is dry" | the stores offer the creek water by choice, said plainly; a litre for each 50 short, at a resident's body load for the same litres (cisternCupDose, one reader with villageSicknessTick: 0.10 for each 2 L begun that day, the residents' number unchanged); a bottle filled there stays risky (boilable) and takes drinkWater's 0.3 a drink, as any risky bottle; never poured unasked |
| The playloop bot at bedtime | scripts/policies/playloop.js bedtime | drank risky bottles under Water 30; nothing from the cistern | the same mark: with no bottles and Water under 30, presses Drink unboiled creek water (PL_NOCREEK=1 is the arm without) |

Proved by scripts/godpath/test-cistern-creek.js and the cistern-* mutants.

## The bearer eats by need and is known after 14 days (2026-12-24, w8, agent/w8-bearer-meal)

An agent decision applying docs/DECISIONS.md 2026-10-23 (see
docs/OPEN-QUESTIONS.md). Why: evidence/2026-12-24/hunger-holdout.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The bearer's hall meal | game.js villageMeal -> tableNeed (villagerMealDay reads the same function) | a fixed share by trust: 1,000 new and under 30, 2,000 under 60, 2,200 at 60 and over, to the bank cap | the need the night will burn (calories.dailyNeed plus metabolicDaily) less what the belly holds, half for a new body under trust 30, never past the bank cap or into a bank |
| The abilities' price at the hall (the lead's option ii) | game.js villageMeal (pricePart, scholar.tablePrice) -> endDay (settleGifts, metDrain) | the price was part of the need but the meal stopped at the fed line (kcalCap), so a bearer whose need passed 2,400 left Haven's table short every night | the hall serves the price as its own part past the fed line and the next endDay spends it first, once; it never enters the bank and is not carried a day. Half ration, rationing and the plate cut it like the rest (a bigger plate does not grow it). Away from Haven nothing changes. The beat says "Your abilities took N kcal of it" when it is above zero |
| The bearer's half ration (trust under 30, body new) | game.js villageMeal -> bearerNewToHaven, party-bond isNewcomer; newGame sets arrivedDay | the original body was new for the whole run: 1,000 kcal a night at trust under 30, at any day | new for 14 days from the day it joined Haven, as any arrival; then 2,000 under trust 60 and 2,200 above. Old saves: known after day 14 |

Proved by scripts/godpath/test-bearer-meal.js (quick) and the bearer-meal-*,
bearer-table-* and bearer-price-* mutants. The 14-day fix alone was screened
on 79701-79716; the full fix (by need and the price part) is registered for
a 16-pair screen on 79901-79916 against 5eb53e04bb, and 79801-79864 is kept
for the final version's 64: see evidence/2026-12-24/bearer-meal.

## A fight begun from across the ground (2026-12-24, w15)

| Lever | Read in | Before | Now |
|---|---|---|---|
| When a fight with something that doesn't chase comes apart | game.js tbWalkedClear, from tbEndCheck | whenever nobody is within its reach, before the first turn too | once somebody has been within its reach and is no longer; or after a whole round in which nobody came nearer |
| An encounter survived | game.js tbEnd (noteScholarTrickObservation) | counted for any beast alive at the end | not for one nobody got near to |

A correctness fix, not tuned. It makes some fights real that used to end free,
so runs will move; that is not measured yet.

## The week's tribute, read by who the master is (2026-12-25, w8, agent/w8-famine-tribute)

An agent decision on the lead's approval of the famine-tribute proposal
(docs/OPEN-QUESTIONS.md). Why: a Haven in famine was charged as a fed one, and
two dice decided whether its master said so or asked for more.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The week's tribute to a master | tributeWeek.js tributeWeekCard, answerTributeWeek; havenLife.js havenAsks 'tributeweek' | a row "Pay tribute to X / N kcal/wk, due", paid down to the last of the shelf | one card when due: pay, the other answer (hands 3 days or someone to ask for time 2 days), pay nothing, part; each priced in Haven's nights or people |
| A week short | tributeWeek.js tributeWeekSettle, from hierarchy.js linkTick | arrears and trust -6 whatever Haven held; said on a 0.4 roll | by the master: starving takes what is owed; hard takes the shelf down to its floor (migration.json tributeWeek.floorNights); others wait for a hungry Haven (under hungryNights 3) or when asked; else trust -6, said |
| Hands for the week | tributeWeek.js answerTributeWeek (m.loaned), tributeWeekSettle | none | a person away handsDays 3; a fed master counts it as the week; refuses by temperament (tributeWeek.balk) |
| Grain to a hungry Haven | tributeWeek.js tributeWeekSettle | none | from a fed master with giveMasterNights 20 days, a leader no bolder than giveBold 0.3, link trust giveTrust 60; out of its pantry, at most a week's tribute |
| The master's extra call | hierarchy.js linkTick, primaryDemand(linkId, why); tributeWeek.js tributeDemandWhy | a 0.2 roll each week, kind picked at random | its own food under demandNights 3 days (more food); or a bond at leanTrust 40 every leanWeeks 4 (hands from a hard leader, counsel otherwise) |
| A bow's terms | havenLife.js counter card | the terms only | the terms and what a week of them leaves Haven, in nights |
| The morning's list | systemFeed.js missWeight | a master's answer could fall below the bar | lines about tribute, what is owed and what a master took or sent are offered at first light |
| The playloop bot | scripts/policies/playloop.js askChoice 'tributeweek', 'counter'; gatherings | pressed every tribute row; accepted every counter | pays the week if the card says it leaves AFFORD_DAYS 5, else part if that does, else the other answer, else nothing; walks from terms that leave fewer than 5 nights |

Proved by scripts/godpath/test-tribute-week.js, the tribute-* mutants and the
screen scene scripts/screen-truth/k-tribute-week.js. Numbers to be judged by the
registered run.
## A kill weighs what it weighs (2026-12-25, w5)

| Lever | Read in | Before | Now |
|---|---|---|---|
| What the bearer brings home of a kill | killCarry.js landKill, killTake | all of it, whatever it weighed | what the pack has room for, and what the people with them can carry |
| A fishing trip's most | foodStore.js takeGameNear | workFood.fish.carryKcal 12,000 for anyone | their own room: workFood.carry.kg (20) by health, older age, pack and gifts, less their gear, at kcalPerKg (1,000) |
| A hunting trip's most | foodStore.js takeGameNear | none | the same room, and the companion's; the rest is a body they know of |
| How many go for known meat | villager-mapmem.js | 1, who took all of it | up to 3, each only while there is a load left |
| When a known body is too far gone to go for | villager-mapmem.js mapmemHaulCandidate | days left under (2 x distance + 3) / 3 | not reached before the day it turns, at 1.5 parts a tile |

Less food comes home, on purpose, and no other food was raised to make up for
it. Not yet measured against the old game: the paired runs are registered
before they start, in evidence/2026-12-23/pressure/README.md.
## Strangers keep what the last fight left on them (2026-12-23, w15)

| A stranger's health when they return | alienPlayers.js (wound, purse) | whole every time | the wound stays and mends 3 a day; the cruel hunt again at six tenths, the raging in any state they would not run from, everyone else whole |
| How often one can come back in a new body or better gear | the purse (alienPlayers.js) | no limit | rich three, comfortable one, broke none; the loser of a fight between strangers needs it to come back |
| Falling to a stranger | game.js tbWouldFall, tbPersonFalls | its own copy of the rule: a friend's Lifeline never asked, falling together counted as a win at 0 health | judged as any other fall |
| Killed by a beam | apBeamHit, through the same two | asked no refusal of death | the same refusals and last rites as a blow |
| Someone who met a stranger and lived | game.js | nobody heard | first light has it; news only |

## Plots against you follow the rule villagers' plots do (2026-12-23, w15)

| How often the same few plot against the bearer | betrayal.js plotNewCause, plotCooled, plotStandDown | every six days in one run, 18 times, nearly all expired unseen | staying home is a refusal; they let it go when nerve runs out, the quarrel mends or the village stands with you; the careful, and anyone without a quarrel, need something new and worse; a better harvest is not that |
| Knowing of one | plotConscience, plotTell, plotWhy | only in the leader's hints | the weakest of them may tell, and says why; hearing it ends the plot and gives a case for the moot |
| Killings nobody saw | knownCrimes | counted in fear, accusations, amends, moods and an exile's asking | only the ones somebody saw |

## What cannot be fought does not hold you; an ambusher that can follow does (2026-12-24, w15)

| Leaving a monster whose fight is refused | standoff.js leaveOf | only from an edge; one bearer died of thirst in a hollow (seed 84711) | from any square |
| A Network piece loose in the wild | network-campaign.js | could not be fought | fights; only a piece of the march is the march's |
| The anaconda and other ambushers that follow (data `follows`) | game.js monster turn | stood where the fight opened | spend the turn coming closer and strike on the next, measured by the whole body |
| Where a big animal opens | game.js startCombat | could open on top of the bearer (16 of 324 openings) | on free ground, if there is any |

Correctness fixes, none tuned. Measured together only for the plots (64 seeds, see
evidence/2026-12-23/world-truth). The strangers' wounds and purse, the refusals and
the ambushers have no holdout of their own.

## A no to someone asking to join holds until their own life changes (2026-12-25, w10, agent/w10-pkg-nofamine)

| Lever | Read in | Before | Now |
|---|---|---|---|
| When a refused person asks again | membership.js applicationHeld, applicantLife, applicantChanges | when anything on the card changed, Haven's food or roof answer included, whether they could know it (who-comes 16, play-loop: 76 asks after a no, 39 for the same reason, some a day later) | only when something in their own life changed: a new reason, home's stores worse, a new trouble, a partner gone to Haven or buried, one of theirs newly at Haven; Haven's food or roof turning over counts when their village met Haven or has someone there. No timer, no roll |

Who joins Haven is survival-affecting (resident-days). An agent decision on
the lead's rule; measured on fresh seeds against 12b2eed1e9 before merging
(evidence/2026-12-25/who-comes-2 terms).

Then (2026-12-25, the lead): a Haven change (can feed one more, has room)
brings someone back only if it stood in the way at the no and word of it has
reached their village since (someone from Haven at their fire,
membership.js havenWordReaches from game.js catchUpSim on a visit). Before:
Haven's live food or roof answer, whenever their village knew Haven (16 of
50 re-asks within 5 days in who-comes-2, 7 the same or the next day). The
check rerun is in evidence/2026-12-25/who-comes-2-results.

## Sent away, and still there after dawn (w15, 2026-12-26)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Who the uprising comes for | betrayal.js exilePlayer, justice.js justiceTick | sent away by the moot, or fled it | sent away for freeloading or the phoenix fires too |

No number moved. Every one of them was told it would happen; leaving before dawn is still safe. Neither
bot is sent away in the runs we have, so no run measures it.

## A raid you answer with a fight is fought on the board (w15, 2026-12-26) [needs-eyes]

| Lever | Read in | Before | Now |
|---|---|---|---|
| Who fights a raid when the bearer is at Haven | villageAgency.js answerRaidDefense, raidFight.js | up to 4 of Haven's people, each against one of theirs, one after another; the bearer takes no part | the bearer, whoever travels with them and the same up to 4, on the board against the whole band at once |
| Who fights when the bearer is away | the same | the line, without the bearer | unchanged |
| A raider's health, blow and pace | migration.json raids.raider | 90, 6-12 (bold 8-14), 3 | unchanged, now read on the board too |
| When a raider stops | party.js tbBroken | the line fight's own flight rule | on the board, the rule for anybody who comes at you: own wounds and what they see, their leader's fall most |
| Running from it | raidFight.js raidFightHandOver | could not be done | Haven's line finishes it with whoever is left, wounds kept |

No number moved. What the settlement costs (stores if the line breaks, their dead, the feeling between the two
fires) is one function for both ways. The bearer can now be hurt or killed in a raid they chose to fight.
The paired runs are in evidence/2026-12-26/raid-board/README.md.

## Three beasts that now do what they say (2026-12-27, w15, agent/w15-fight-faults-join)

Agent decisions on the lead's order (docs/OPEN-QUESTIONS.md). Prepared fights and the paired 16's
terms: evidence/2026-12-27/beast-items/README.md.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The Timeslot's slot | sigW5.js tsLightSlot, tsMoveToSlot | a line of text | the squares its blow covers; you are set down there when the page turns, unless you own the venue or were bumped |
| Being dull to the Timeslot | sigW5.js tsReschedule | bumped to the harmless daytime slot as often as you liked | once; dull again and it goes, nothing won |
| The Influencer's followers | sigW4.js spawnFan | a number | bodies on the board: 30 health, 5 to 10 a blow, four at most; those still standing sharpen its blow |
| Favor the followers drain | sigW4.js, alienPlayers.js apAdjustFavor | none | one a round for each, from your fondest fan club |
| The Audit's bill | sigW4.js sigAuditHook | always 20 health | 500 kcal of the food you carry, or 20 health if you have less |
| The Audit's tax | sigW4.js auditTaxes | said, never taken | what you did most (your strike, or one ability) at half strength for two rounds |
| The Strike's demands | sigW4.js meet | one press and it left, for nothing | 2,000 kcal you carry, the tool you hold, or three rounds of standing still, counted |
| Your own strikes in wave-5 fights | sigW5.js tbDamage | tired, dramatic entrance, the Rerun's messages and owning a venue passed them by | they count |

## Seven fights that did not do what they said (2026-12-26, w15, agent/w15-fight-faults)

Agent decisions on the lead's order (docs/OPEN-QUESTIONS.md). Prepared cases
only (scripts/godpath/test-beast-faults.js, test-haven-gate-restore.js); **not
measured over whole runs**: no new runs while the merges are being proved.

| Lever | Read in | Before | Now |
|---|---|---|---|
| The Breach (counts towards the crises the Table asks for) | game.js startCombat, havenGateRestore, havenLeftBehind | any fight on the ground beside Haven | a fight on Haven's own ground, or a thing that comes to the gate behind you or goes on to the door |
| How near a one-square beast comes to burst | game.js encWantRange | four squares (the toad three), so the toad, the Drum-Belly and the Callback's ovation burst over empty ground | the burst's own spread |
| The eel's discharge | game.js tbShockCells | any ground | water and the squares beside it, as its counter says |
| The Influencer's followers | sigW4.js | a tenth more each on your friends' blows against it | a tenth more each on its own blow |
| The Eater's growth and its reach into your pack | sigW4.js eaterAte | never | 15 for each 1000 kcal eaten in all; up to 500 kcal of real food a turn when you stand beside it |
| The Timeslot's Daytime Slot | sigW5.js tsReschedule | a bump cancelled the blow being wound up, and you could strike there for the whole stay | it waits for that one blow; a strike there makes the guide pick the next slot, a round ahead |
| An attack on a neighbour | corruption.js psychoViolenceTick | said "hurt badly", took nothing | the fight's own wounds, and the words for how it ended |

## Water runs from what is true (2026-12-26, w12, agent/w12-water)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Where a water run goes | villager-objectives.js objWaterRun, villager-brain.js faceOutdoor, havenWork.js assignWaterRun | a rolled distance and direction (pick of DIRS8), or the asked carry with no walk at all | the nearest water the person knows within a day's walk; knowing none, a search of the ground the spatial sense picks |
| Whether it brings water | villager-objectives.js objAwayStep/objReturnEffect, havenWork.js assignWaterRun | always, wherever they went | only from water ground they stood on; dry ground brings none and is remembered dry |
| How far a search walks | villager-brain.js vbrainWaterReach | the person's ranging (npcMaxDist, 0-6) | a day's walk there and back: 2 rings (a ring a day-part, 4 parts a day) |
| How far known water is worth a trip | villager-brain.js vbrainWaterKnownReach | the person's ranging | the wild ring (12, game.js beyondTile); past a day's walk a long trip, away its parts |
| A board with no water | villager-brain.js vbrainFoundersKnowWater, nearestBeyondWater | water hauled from nowhere | the founders know the nearest true water past the board; none to the wild ring, a dry start |
| Who knows Haven's water | villager-brain.js vbrainHallWater | each person's own memory only | told at the night's hearth to everyone there; the player's walked water too, on nights at Haven |
| What Haven knows on day 1 | villager-brain.js vbrainFoundersKnowWater | origin-seeded ground only (most residents knew no water) | each starting resident knows the true water within max(npcMaxDist, 2) rings, by their own eyes; none in range, a dry start |
| A danger-tightened water run | villager-objectives.js objTightenOrDefer | a drawn orthogonal neighbour | water they know a ring out, or a search of the ring; the ring known dry, it waits |

Agent decisions on the lead's water spec (no roll decides a water trip). Survival-affecting:
measured by the water 16 on fresh seeds 76801-76816 against 76a0f69ae8 (terms
evidence/2026-12-26/w12-water/TERMS.txt), after the lead's all-clear.

## A holder goes to meet the lesser seat's first Producer (2026-12-27, w10, agent/w10-w5seek)

| Lever | Read in | Before | Now |
|---|---|---|---|
| When a win-plan holder seeks a wave-5 kind | win-plan.js w5seekWants (w5seekTick, holderSuccTick), table.js lesserShort | only once the lesser seat was offered, to face the two Producers the full seat wants | also with no seat yet, when a Producer faced is the only term the lesser seat lacks; done once one is faced (or carries on for the second when the lesser seat opens) |

Sending people to meet a Producer is survival-affecting (deaths, resident-days,
veterans). An agent decision on the lead's call (a), not Steve's words;
measured on fresh seeds 77001-77016 against 1241c35459 before merging
(evidence/2026-12-27/w5seek-first terms). Opt-out W5SEEK_FIRST=0.

## A resident's garden cast takes the bearer's cast time (2026-12-27, w8, agent/w8-cast-time)

| Lever | Where | Was | Now |
|---|---|---|---|
| A resident's garden cast | gardenCultivation.js gardenCastTime, castHolds; game.js resolveAssignments, isEngaged | free: no time from their day | the bearer's 16 ticks (gardening.json magic.castTicks), owed; a whole part owed (8 casts) is given up, as a moot holds people |

The lead's ruling (villagers and players are treated the same). Survival-affecting: a held part is a part with no ask, no lead work and no objective started. Measured by the 16 on seeds 91401-91416 against aaaea4b231 (terms in evidence/2026-12-27/garden-cast-time/README.md).

## One party per Producer (2026-12-27, w10, agent/w10-seek-one-party)

| Lever | Read in | Before | Now |
|---|---|---|---|
| How many go out after one Producer | win-plan.js otherSeekParty (w5seekTick) | every win-plan holder at Haven who qualified took the same wave-5 seek with its own companion (playloop 77006: 16 holders, most of the village at once) | one party per Producer: the first holder and the hands its party lacks; the rest keep their work until that party stands down or its holder dies |

Who goes out to meet a Producer is survival-affecting (trip deaths,
resident-days). An agent decision on the lead's call, not Steve's words;
measured on fresh seeds 92201-92216 against 4e33de9051 before merging
(evidence/2026-12-27/seek-one-party terms). Opt-out SEEKONEPARTY=0.

## The price of staying is real food (2026-12-27, w16, agent/w16-weregild)

A moot's price put 3,000 kcal in Haven's pantry from nobody's stores (a
villager), or for whatever was in your belly (you). It now moves real food out
of the payer's own store or your pack, and falls short when they have less
(betrayal.js weregildPaid). Haven gets less food from verdicts than before, and
nobody is starved on the spot by one. The lead's decision, not Steve's words.
Proved on prepared cases (scripts/godpath/test-weregild-paid.js); no matched
runs were made.

## A legacy press says whether it fired (2026-12-27, w10, agent/w10-ability-fired)

| Lever | Read in | Before | Now |
|---|---|---|---|
| What Game.activateAbility returns for a plain-id ability (blood_magic, dowsing, echo_location, field_medicine, herbal_remedy, purify, compost_king, cannibal_frenzy, time_skip) | game.js activateAbility; read by villager-build.js installWitnessWraps, abilityActions.js (feasted form), foodPower.js (the bill line), telemetry-hooks.js | always null | true when the press fired, false when refused |

Survival-affecting through the party's witness: a party beside the bearer
now witnesses a fired legacy press (npcWitnessAbility), which it never did
(null read as "not used"), so villagers can learn these abilities by
watching. A refused legacy press no longer runs the feasted form (its heal
bonus measured 0 HP, but in a fight it marked a feasted combat use).

| Lever | Read in | Before | Now |
|---|---|---|---|
| The food a refused legacy press costs | foodPower.js activateAbility | the tier cost was burned before the branch answered, refusal or not (except time_skip's and echo_location's prechecked refusals) | given back when the branch refuses (herbal "Not sick", purify "Not poisoned", compost_king, cannibal_frenzy, a treatment already used); dowsing on dry ground still pays, by design |

Agent changes on the lead's calls (census follow-up 1; refusals honest),
not Steve's words. Measured together on fresh seeds 93001-93016
(evidence/2026-12-27/ability-fired-panel).
## Rob the Dead is not offered on a stripped body (2026-12-27, w10, agent/w10-grave-gate)

| Lever | Where | Was | Now |
|---|---|---|---|
| Rob the Dead's gate | abilityActions.js _graveRobberReach (precheck grave_robber.rob_grave) | any unburied body in reach passed; on a stripped body, or one whose first thing the pack can't take, the 20 minutes were paid and lootCorpse then refused | only a body with something left whose first thing fits the pack; otherwise the button is off and says why, and a press charges nothing |

Time is survival-affecting. An agent decision on the lead's call, not Steve's
words. Not panel-measured: no default bot presses Rob the Dead (only the
VILENEED arm, off by default; oracle-v2 blacklists it), so default panels cannot move;
the vile-need panel (92601-92616) saw 97 refusals that each cost 20 minutes.


## Every beast closes to what its own blow reaches (2026-12-27, w8, agent/w8-close-reach)

| Lever | Read in | Before | Now |
|---|---|---|---|
| How near a beast comes before it stops to strike | game.js encWantRange (new tbBlowReach), read by the approach loop in tbMonsterTurn | 4 squares for any line, beam, charge, burst or ambush blow, whatever its reach (the Herald reaches 3 at most); the belltoad radius + 1 | the blow's own reach, at most 4: line/beam/charge its length, burst/ambush its radius, melee its reach, lunge/direct its range; the Focus Group closes to its radius as before, the hummice still 2 |

An agent decision on the lead's task from w14's find, not Steve's words. A bow
could shoot about 20 kinds from outside their blow for free. Survival-affecting
(fights land harder on bearers and helpers): measured by the danger 16 on seeds
91801-91816 against 0a90c60774 (evidence/2026-12-27/close-reach). [needs-eyes]

## A pack step keeps a beast within its own blow (2026-12-27, w8, agent/w8-toad-four)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Where a pack beast stands after declaring | game.js tbMonsterTurn, PACK COHESION (keepsClose) | the centroid pull and the surround spread could take it out of its own reach: a Choir Toad held 3-4 squares off, croaking at nothing | no pack step takes it out of its blow's reach (encWantRange), or further off when already short |

An agent decision on the lead's order, not Steve's words. Survival-affecting: pack beasts
(toads, wolves) now strike from where their blow lands (evidence/2026-12-27/toad-four).

## A single blow lands no farther than its written range (2026-12-27, w8, agent/w8-single-range)

| Lever | Read in | Before | Now |
|---|---|---|---|
| How far a single blow lands | engine/combat.js patternCells ('single'); game.js tbBlowReach, read by encWantRange | the aim square at any distance, whatever range the data wrote: a Lunge of range 2 landed from 4 | no farther than `range` when one is written (14 kinds; landlord's 9 changes nothing); without a range, any distance as before; the beast closes to that range |

An agent decision on the lead's order, not Steve's words. Survival-affecting: a bearer out of a
single blow's written range is no longer hit. Danger 16 on 94001-94016 against 941499e86c
passes its terms; capable's resident-days interval reaches zero from below, from two pairs
that both reached the Table sooner (evidence/2026-12-27/single-range). [needs-eyes]

## Villagers treated the same way: skills free, deeds are practice, a lead teaches beside (2026-12-28, long, agent/goal-long)

| Lever | Read in | Before | Now |
|---|---|---|---|
| The food price of a human skill (C31, 36b15bba7c) | foodPower.js abilityKcalCost, foodPowerGate, useKcalFor; abilities.json (31 skill prices removed) | skills cost kcal like abilities, and a bearer under 500 kcal was refused | free for everyone; only abilities eat and only abilities meet the 500 kcal refusal |
| What a villager's deed practises (C32, 084ad8b2e1) | tracks.js creditDeed / deedPractice, tracks.json practice; villager-agency.js expeditionCache, villager-objectives.js medSupplySearchAt | a deed gave track XP only; villager skills deepened only by lessons and the few direct uses | each deed is a day's use of the skills it practises (npcSkillUse, the bearer's thresholds 6 / 12) |
| How fast a lead teaches beside them (C35, 85e9bc443e) | villager-learning.js lessonPull | side-by-side days added 0.02 a day (cap 0.15), whoever the teacher | the same, times the teacher's own level in that skill (1-3); no output bonus |
| Whether someone's request shows on their card (5aa1da37b1) | havenLife.js havenPersonActs (the Talk row); playloop.js people (26defc5b7b) | a villager's link idea (two days) showed only as the field's Talk badge; most died unheard | the Talk row says "They want a word with you"; the bot talks to one such person first each evening |

Steve's words for C31, C32 and C35 (question UI, 2026-12-28; docs/godpath/STEVE-ANSWERS.md):
"Free for everyone. Only abilities eat." "Yes, count their deeds as practice, on the bearer's
thresholds." "Yes: they learn faster side by side; no flat output bonus." The Talk row line is
an agent decision on the lead's call ("what someone asks you should be shown").

| Decision | Evidence |
|---|---|
| Keep all four. National access fell to 0.672 with C31-C35 alone, from link ideas dying unheard; with the Talk row it is 0.828 against the base's 0.875 (regression_watch), global 32 against 21. Wins 55 to 53, entry 0.9375 to 0.875 (regression_watch), player deaths 0.172 to 0.156, hunger and reserve unchanged; villager deepens 1,753 to 4,269, villager evolutions 1,660 to 1,865 | playloop 64 holdout seeds 63101-63164, 120 days (evidence/2026-12-28/long-villager-parity) [needs-eyes] |

## A neighbour answers by who would walk; its faces are its people (2026-12-29/30, field, agent/goal-field)

| Lever | Read in | Before | Now |
|---|---|---|---|
| Whether a linked village answers Haven's aid call (F2, 7aa390f0b2, d032bc454c) | comms.js aidAnswerOf, aidAskVillage | trust plus a roll of 24, less for smoke, a softened plea or wave 3 | their famine and stores against the days their people are away, and the people who would stand (villageRaidParty) less their leader; a small plea brings the champion alone; no nerve line, no roll |
| Who a neighbour's leader, speaker and champion are (aefe5dc95e) | villageAgency.js ensureFaces, vaLivingFaceNames, _vaStartSuccession, _vaMakeSplinterVillage | drawn on day 0 before any roster, from invented names, never checked again | living grown people on its roster in roster order; replaced when they die or leave; a leader's death is a real roster death |
| A foreign roster person's temperament (aefe5dc95e) | game.js villagePersonTemperament; membership.js villageGrowthTick, migrantLands, removeVillager | settlers none (null), people from Haven none (undefined); both counted 0.5 | settlers by the villagePeople weights; people from Haven keep their own |

Steve's words: "Rivals need to play the game like any other village." The nerve line was
dropped on the lead's call (option (a), 2026-12-29); the faces rule on the lead's approval
(2026-12-30).

| Decision | Evidence |
|---|---|
| Keep all three. Line 42 (5a8b3cb553 vs d032bc454c): playloop wins 0.94 to 0.95, aid accepted 470 to 383, 35 refusals for nobody free to send, all from champions who were nobody. Line 48 (d032bc454c vs aefe5dc95e): playloop wins 0.95 to 0.95, aid accepted 383 to 497, accepted per answered ask 0.88 to 0.94 (0.955 on 5a8b3cb553), nobody-to-send refusals 35 to 1; playloop end day +11.4 (wins later), alive +1.1, deaths flat, hungry +52 (t 1.5); capable wins 0.58 to 0.61, deaths -0.42 (t -2.58), Haven people killed in raids 6 to 2. skills-make-or-break (playloop) misses on all three roots (pre-existing, not from this change). No strikes, plunders, conquests or yoke weeks on any root: F1a, F1b, F3 have node proof only | capable + playloop, 64 seeds 73401-73464, 150 days, varied landing (evidence/2026-12-30/f2-faces) [needs-eyes] |
