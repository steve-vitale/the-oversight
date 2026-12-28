# Offers, the build brain, and fight synergies: what follows deeds (C15, lane fights, 2026-12-28)

Read-only. Non-goal seeds 9501-9516, playloop, varied landing, none arm.
The probe in a snapshot of 01f011e167, outside the repo, also recorded:
- each distinct offer sheet: day, source, paths, the path picked, and at a level-up the draft's own weight by path (draftWeights);
- the bearer's track XP at the end;
- every villager who fought in each tactical fight, counted over all of its turns.

Per-run summary: runs.json.gz.

## 1. Offer sheets follow deeds

Where a sheet's paths come from:
- **Arrival sheet** (game.js:28487-28520 firstAbilityChoices): cards earned by week-one deeds.
  Foraging 3 times earns green_thumb (forager); foraging 4 times earns cold_blooded (survivalist). Every bot run forages that week,
  so all 16 arrival sheets carry forager and survivalist, and 11 of 16 picks are forager.
- **Level-ups**: tracks.js:752-769 pumpLevelUps, then levelUpOffers (tracks.js:712), then godpath.js kitSheet and draftSheet (godpath.js:959-990).
  The pool is every unheld magic ability in every kit; it is not thin. Magic abilities by path: brawler 9, shieldbearer 8, explorer 9, drifter 9,
  forager 10, survivalist 14. Nothing filters a path out.
- **Weights** (godpath.js:925-951 draftWeight; godpaths.json rules.offers.draft):
  - rarity 10 / 5 / 2, with a per-level ramp;
  - x3 for the levelling track's own kit (ownTrackMult);
  - +60% per held ability on the same path, up to 3;
  - x1.5 for the job's path before a class is named;
  - x3 for completing a synergy, x1.5 for a partial one;
  - x2.5 for a payoff.
  Region plays no part.
- **Which track levels is decided by deeds** (tracks.json deeds): fight_won 2 XP and fight_survived 1 go to combat;
  foraging, hunting and the like 1 each to field; conversation and trade 1 each to social. Thresholds are 18, 32, 50, 72, ...

Measured, 98 distinct sheets:

| source | sheets |
|---|---|
| level_up:field | 38 |
| level_up:social | 17 |
| arrival | 16 |
| gifts (no source) | 12 |
| level_up:combat | 5 |
| level_up:strange | 5 |
| level_up:craft | 5 |

End-of-run bearer tracks: field 3-7 and social 3-5, but combat 0-4.
Brawler and shieldbearer together carry 20-27% of the draft weight on a combat level-up and about 7-11% on any other.

The fight-heavy case:
- 9508 (27 fights, combat level 4, the highest) had 2 combat level-ups by day 40, at 20% and 24% fight-path weight.
- 9507 (25 fights) had 1, at 27%.
- 9505 (7 fights) and 9513 (8 fights) had none.

So offers follow deeds. The bot forages and talks every day and fights about once a week, so its sheets are mostly field and social.
Correction to the earlier figure: drifter 28% and caregiver 29% of offers came from counting re-presented sheets.
Counted as distinct sheets, cards offered by path are forager 31%, survivalist 13%, caregiver 12%, hunter 9%, explorer 8%, drifter 7%,
miser 7%, socialite 6%, brawler 5%, shieldbearer 3%.

## 2. buildScore and drifter: commitment, not a sign error

villager-build.js:363-470 buildScore, scored in a harness (seed 9601) for every magic ability.

Fresh bearer, no magic held, mean by path: hunter 2.48, socialite 2.33, drifter 2.32, shieldbearer 2.31, explorer 1.99, brawler 1.90,
miser 1.61, forager 1.60, caregiver 1.41, survivalist 1.13. Drifter is third; blink at 3.44 is among the top cards.

Holding green_thumb, green_whisper and cornucopia (the bot's usual forager start): forager mean 9.01, hunter 3.26, drifter 2.77,
the rest 1.4-2.4. The jump comes from:
- the build-around term, +1.5 per held ability sharing a path (villager-build.js:397);
- the same-track term, up to +2 (villager-build.js:383);
- synergy partners, +2 per held leg and +6 for completing one (villager-build.js:404);
- pathLean (villager-build.js:421).
For villagers, the calling also adds +3 on their own path and -2 for a rival path (villager-build.js:438-441).

No missing term and no sign error were found. Drifter loses once a forager start is held because every term rewards keeping to one path.
In the runs, the brain passed over brawler when it was offered (9508 days 27 and 40; 9505 day 34; 9513 days 8 and 29).
Whether that is a sensible person's choice is a design reading: it is the "builds compound with commitment" rule (C15 2026-12-15).

## 3. The master_of_flame gap was a miss in my probe, and it changes last round's first cause

startCombat calls tbBeginTurn() before it returns (game.js:40475). Party members are added after that by the startCombat wrapper
(party.js:2280-2297). Raids (raidFight.js:102) and reinforcements (game.js:43626, 43656, 48542) also add fighters to a fight in progress.
That is supported by the engine. My probe read the fighters only at the first tbBeginTurn, so it missed every party member.

Counted over all turns: 238 of 259 fights had villagers fighting (1,148 villager fighter-fights).
Fights with a fight-synergy holder, against fires (fires from the earlier run, same seeds):

| synergy | holder fights | fires |
|---|---|---|
| ember_harvest | 48 | 4 |
| master_of_flame | 36 | 21 |
| mourners_chorus | 18 villager + 4 bearer | 1 |
| slipstream | 16 | 0 |
| called_shot | 9 | 10 |
| loud_and_proud | 9 | 2 |
| thorn_purse | 9 | 1 |
| paid_to_leave | 4 | 2 |
| borrowed_surge | 3 | 0 |
| sanctuary | 1 | 0 |

So "holders are rarely in a fight" (evidence/2026-12-28/c15-fight-synergies) was wrong: holders were in about 150 fights.
What stays rare is the condition, once a holder fights.

One missing event explains slipstream's zero. A villager's dodge (godpath.js:2101-2107, absorbVillagerHit) returns 0 and raises no onDodge.
The bearer's dodge raises it (game.js:44376). So no villager holder of slipstream can ever fire it. This is a holder-parity wiring gap.
Not fixed here; the lead asked for read-only.

The others (ember_harvest on a kill, mourners_chorus on an ally hit for 8 or more, once a turn) have their events raised
(game.js:45191-45193); why they fire so seldom with a holder present is not isolated.

## Found on the way: a level-up sheet can block every later level-up

In 9514 the day-35 field level-up was re-presented about 280 times; in 9516 a sheet about 130 times.
The cause was reproduced in a harness (seed 9602):
- buildDecide names a held ability by its base id (villager-build.js:193 _buildHeld: `e.evolvedFrom || e.id`; buildDecide at villager-build.js:535).
- An evolved ability keeps its new id in s.abilities (game.js:29588: `ab.evolvedFrom = ab.id; ab.id = evoId`).
- chooseAbility looks the replacement up by `e.id` only (game.js:28859).

So when the weakest held ability has evolved, the swap is refused ("Your slots are full ... Choose which ability ... replaces"),
the sheet stays open, and pumpLevelUps queues every later level-up behind it (tracks.js:756). The bot asks again every day.
Harness: held cornucopia, green_whisper and an evolved loud_chewer, 3 slots, a level-up sheet with green_thumb.
buildDecide returns {pick: green_thumb, replace: loud_chewer}; chooseAbility returns null, and the sheet stays open.
A person at the screen picks the entry itself, so this hits the bot (capable's chooser) and any caller using base ids.
Not fixed here.
