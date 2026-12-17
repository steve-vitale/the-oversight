# Does it make sense for this game? Whole-game review, 2026-12-17

Steve asked for this review on 2026-12-17: "We need to find all major flawed events like that and do a thorough review. Asking if the event, mechanics, behavior even makes sense for this game."

Five reviewers each covered one area:
- Haven life;
- world events and monsters;
- villagers;
- the player's actions;
- the run's arc and the economy.

All five read the same frozen snapshot, c4b3667b8, and changed nothing. They used non-goal seeds only: never 5001-5016 or 50101-50164. Raw output is in `D:/owtmp/review/<area>/`, and the lead's notes are in `D:/owtmp/review/FINDINGS-lead.md`.

Every finding was judged against Steve's own words. The verdicts are:
- **game**: the game is wrong;
- **bot**: the sim bot plays unlike a phone player, which hides or creates a defect;
- **Q**: Steve decides.

No fix cuts content.

## The pattern

Most of the worst failures share one shape: **a cost the player can't see and can't answer**. Examples:
- a raid with no sign beforehand;
- a beam weapon with no tell;
- a muster that silently stops all work;
- an upkeep tax nobody mentions;
- leavers who keep eating.

That breaks "If you don't know, it doesn't show" and "Decisions, not chores." The second shape is **chores that eat villagers' lives**: water hauling, and reads that only repeat the screen.

## Ranked findings

| # | Finding | Numbers | Verdict | Owner |
|---|---|---|---|---|
| 1 | **Haven muster never ends, and nobody works while it lasts.** It starts once a wave-4/5 monster is within 3 tiles (median day 37) and runs 18-67 days. 20-32 sheltered people do no duty, even cooking, water or the garden on Haven's own tile, and still eat. The sheltered are not defenders. The muster's own line promises "the garden crews double up… We outlast it". | 7/11 Havens starved; 25/38 raids broke through for 30% of stores each. The old bot's stand-down caused 159 monster deaths instead. | game | w12 |
| 2 | **Monster raids on Haven come with no warning, from any distance.** The raid is a daily roll; the news only comes after. It drafts monsters 8+ tiles away. From day 45 villagers can't flee once it breaks in. Waves 1-3 never trigger a muster. | 63% of play-loop villager deaths fall within 2 days of a raid; 4 nights killed 15-16 each; 25% of home fighters die. | game | w8 |
| 3 | **Stranger (alien) beam kills from full HP with no tell.** It has a 25% chance per turn to hit for 90-110% of max HP and ignores armour. The warning prints the same turn as the hit. The fight starts with no standoff. | Top bearer killer: 29 of 74 deaths. 8 of 11 died from 90+ HP; 4 died before pressing anything. | game | w7 |
| 4 | **First winter is a wall.** The pantry cap is 150k and sits 90%+ full on days 21-60. Winter put-by wants about 1M. Expand storage exists only in the classic view, so the play loop can't reach it. Refused surplus is destroyed (CAPDOOR off) yet still credited as given. | Capable: 10/12 villages starved, mean day 81. About 217k kcal destroyed per run. | game | w9 |
| 5 | **Water hauling eats villagers' days.** The cistern is fixed at 40 L. A villager's own run brings 2-4 L against 10-14 L for an assigned run. Above 10 people the urge never switches off. | Play loop: 52% of dawn picks, 80% of departures, 13 deaths on water runs. Capable is the same. | game | w9 |
| 6 | **Leavers become ghosts.** The escape goal turns into an endless trip. Leavers stay on the roster, drink and eat from Haven, add surplus, and die as Haven's dead. Membership already has a proper leave rule; this path doesn't use it. | 34 leavers, 1,133 villager-days, 18 deaths; 4 of 5 villager starvations were leavers. | game | w10 |
| 7 | **Big territorial monsters re-fight you right after a clean escape.** Those fights also say "You're on your own." while the party fights. | The Algorithm: 34 fights in 10 seeds, 0 wins, up to 7 in one day. | game | w7 |
| 8 | **Applications arrive almost nightly.** `_migFace` removes the wrong person from the home village (it matches by name). "People are finite. They must come from another village." | About 59 a run; Haven grows 11 to 25-42; 6 of 38 neighbours emptied. | game | w8 |
| 9 | **Human grudge raids.** "Hold" wins free (the whole roster counts, sick and away included). "Fight" is a dice table. Ignoring costs less than paying. | The bot paid 4 of 5 times and never held. | game + bot | w8 |
| 10 | **Lingering raiders.** The text says "at the treeline"; they are on Haven's tile fighting every tick. | 109 fights, 18 deaths in 10 runs. | game | w12 |
| 11 | **Emergency hunt is free food.** Roster × 4,000 kcal with no place, prey or time. The card says two hunters; the code sends three; the rally option is missing. | 86k per hunt; always right. | game | w12 |
| 12 | **The Table is asked every evening once it's available.** Steve: "Make it an option in haven once unlocked." | About 15 asks a run. | game | w12 |
| 13 | **villageLives is a second, dice-driven brain.** It wounds or feeds 1-2 villagers a day, away or not. | 94 wounds in 394 days, 30% on people away; 166k kcal from nowhere. | game | w10 |
| 14 | **Hunting reads only repeat the screen.** Read Sign, Track and Read Beast are always available and still level the skill. | Pressed about 3,000 times in 32 runs. | game | w10 |
| 15 | **Stages bunch early and start before the System.** The village gets named on day 2-5, before wake-up on day 8. 6-7 stages land by day 17; "national standing" by about day 18; then gaps of 20-47 days. | All 42 runs. | game | w10 |
| 16 | **Headliners pile up around Haven and never leave.** The roaming cap doesn't cap most spawns. Away raids spawn a top-wave monster from nothing. | 2-6 beside Haven; 13-30 roaming against a cap of 8-11. | game + Q | w7 |
| 17 | **Text that lies.** The hushwolf "new monster" spawns nothing. The storm "kcal you'll never see" deducts nothing. A titan line shows a raw ID and coordinates; titans are placed relative to the player rather than Haven. Weather is undefined on day 1. The aid-runner card hides its risk. | | game | w7, w12 |
| 18 | **Population upkeep is a silent flat food tax.** | 6.5-9.5k kcal a day late, about 28% of villager eating, never shown. | game + Q | w9 |
| 19 | **Scatter party carries 1,200 kcal a head**, so the hunt for a New Haven has a 3-4 day window. | | game | w8 |
| 20 | **Escort fights are nearly free.** | With 3+ allies, two-thirds of wins cost 0 HP; 2 of 546 away fights lost. | Q | — |
| 21 | **Villager food doesn't depend on the work done.** About 2,000 kcal a day each, whether they hunted, hauled water or walked away. | | Q | — |
| 22 | **Win rate is below the 35-60% band** on these panels. | Capable 0/12; playloop 6/24. | measure first | w5 |

## The bot and the measurements

| Finding | Owner |
|---|---|
| The bot never strikes first: `(sd.aware||0)===0` compares a string label with a number. | w6 |
| The bot reacts to hidden lurkers the screen doesn't show. | w6 |
| The bot almost never fishes. | w6 |
| The bot never wears found gear. | w6 |
| The bot never manages party invites. | w6 |
| The bot picks the first option 60% of the time. | w6 |
| The bot never investigates the quiet woods. | w6 |
| Stranger deaths run 7× higher under the play loop than under capable. | w6 |
| Bearers starve or go thirsty at Haven beside full stores (4 cases). | w6 |
| The bot spends its one evening answer on petition questions, so petitions never reach a vote. | w12 |
| Every sim lands on Oct 14 in eastern woodland, so tuning has never seen winter's lean season. Varied landing lost 2/12 villages against 7/24 fixed. | w5 |
| The commonest ending (Table "downgraded") records no `runEnd`. "Sad winners" fired 0 times in 48 runs. | w5 |
| Run length is set by the bot's `LATE_DAY` 125 and its last-chance sits. | w5 |

## Checked and fine

- the fold offer, low-trust leaving, exile, aid, begging, kin arrivals, and the scatter party forming;
- events firing inside their windows, wave unlock days, stage monster groups appearing, storms sheltered;
- contests, which carry real tradeoffs;
- hunting odds, priced escapes and the first-strike rule;
- photosynthesis, which doesn't skip dinner;
- the difficulty rise (deaths per 100 resident-days go 0.19 → 0.91);
- System wake on day 7, succession, and the save/Continue hooks;
- adults only throughout.
