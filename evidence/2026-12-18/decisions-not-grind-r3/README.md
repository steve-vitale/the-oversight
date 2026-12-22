# Decisions, not grind, round 3 (w13): the garden card, the shelter row, thirst

Branch `agent/w13-r3`, from `garden-revamp-goals` at 0a3cb6524 (which has w5, w6, w9, w10 and w12 merged).

Steve's words (2026-12-18, verbatim):
- "Sims should vary. Garden magic is the only way to cultivate in winter. The game isn't supposed to take crazy long. Growing things without garden magic should be basically pointless. Greenhouse needed to grow in winter."
- From DIRECTIVES: "Decisions, not chores." and "If you don't know, it doesn't show."

Every number here is from simulation or the engine. Every band is proposed.

## 1. The garden card as a decision

**What the card said before.** For each seed: the day it ripens, and the kcal a harvest gives. A plain bed did not read as little. Garden magic, glass and the season were not on the card.

The card also came up by itself in four cases:
- a ripe bed;
- weeds, even with a keeper;
- a dead bed;
- an empty bed whenever seed was in the pack.

**What it says now** (`gardenCultivation.js`, `game.js` gardenChoices and gardenSeedNote, `playloop.js` gardenCard):

- **gardenBedWorth(pid)** works out one bed of a crop, sown today in the bed it would go in. A bed under a light counts as under glass. It gives two sides:
  - *plain:* the seasons ahead and the wild's daily take, as w9's `wild.takePerDay`;
  - *magic:* the strongest garden magic the player knows of, cast each day it takes. In the cold, it takes only under glass.

  A tender crop that the cold kills outside glass dies.
- **gardenMagicKnown()** lists:
  - the player's own Green Thumb or Green Whisper;
  - a resident's, only once the player has seen them cast. The codex sources count, and so does `village.gardenMagicSeen`, which is set when a resident casts while the player stands at the beds.

  A resident's magic the player never saw does not show.
- **The card's line** (gardenOutlook) is one of:
  - "Without garden magic a bed gives little: the wild takes most of a crop that grows for weeks."
  - "Your (or Mara's) garden magic brings a bed on in days, before the wild takes it."
  - In the cold, with no magic: "nothing grows now without garden magic, and that only under glass".
  - In the cold, with magic and no light: "... Glaze a light first."
  - In the cold, under a light: "only the bed under glass grows, by your garden magic".
- **The seed note** sets the harvest against a day's foraging (workFood.kcalPerPart x 3 = 3,900 kcal). For example: "about 90 kcal a harvest, next to nothing beside a day's foraging". With known magic it adds the magic's ripe day and worth: "with your magic under glass: ripe on day 11, about half a day's foraging".
- **The front choices:**
  - *Sow* names the best seed, by food per day to the first harvest, and what a harvest is worth, adding "with your magic" when the magic brings it in.
  - *New bed* says "Without garden magic a bed gives little".
  - *Glaze* says "Under it your garden magic grows in the cold", or "Nothing grows under it without garden magic".
- **When the card comes up by itself** (`gardenChoices().raise`):
  - a ripe bed;
  - a dead bed;
  - weeds, only with nobody keeping the beds;
  - an empty bed and seed, only when sowing is worth it. That means either the best plain harvest pays its labour at least a forage day per person-day (the bar a resident sows by, gardenSowChoice), or known garden magic brings a crop in within the sowing horizon.

  A plain bed that would give little waits for the player's own Garden action. The card is still one tap away.

Cut: nothing. Every choice is still there. Nothing changes for the play-loop bot: it reads gardenChoices' ids and gates, which are unchanged.

**Tests:** `scripts/godpath/test-garden-honest-card.js` (23 checks; quick runs it). Its failing controls are seven mutants, all killed:

| Mutant | What it breaks |
|---|---|
| garden-card-unseen-magic | the unseen-magic gate |
| garden-card-seen-cast | the record of a cast the player saw |
| garden-card-magic-side | the magic side of the bed's worth |
| garden-card-cold-glass | magic counted in the cold outside glass |
| garden-card-forage-words | the harvest set against a forage day |
| garden-card-raise-sow | the card raised for any sow |
| garden-card-raise-keeper | the card raised for weeds the keeper tends |

## 2. The shelter row

This is audit item 7 (round 1): "A one-option Haven ask every evening, Build shelter (+2, 10 wood) | 0.38/day | A nag with a single answer."

**What was wrong.** The row stood at the fire every evening. Without the wood, `buildShelter` returned null, and havenGatherDo still reported ok. The bot pressed it whenever every bed was taken.

**What it does now** (`havenLife.js` havenShelterRow). The row shows only while a person needs a bed, and it names them:
- someone sleeping rough ("1 sleeps rough; it frays trust");
- someone walking here with no bed;
- someone asking to join beyond the room ("Ines and 2 more ask to join, room for 2");
- every bed taken ("the next to join sleeps rough").

With beds to spare and nobody waiting, there is no row. It says the 10 wood. Short of wood, it is refused and still says who needs it: "12/12 housed · every bed taken; ... the woodpile has 4 of the 10 wood".

The sub keeps "used/cap housed" first, which is the line the bot reads. The classic Haven panel's build button is unchanged.

**Tests:** `scripts/godpath/test-shelter-row.js` (11 checks). Its failing controls are three mutants, all killed:

| Mutant | What it breaks |
|---|---|
| shelter-row-only-when-needed | the row stands with beds to spare |
| shelter-row-wood | the row opens without the wood |
| shelter-row-names | the row no longer says who needs the bed |

## Before and after, same non-goal seeds

Panel: playloop on seeds 34001-34016, LANDINGS=fixed, DAYS=150. Base is 0a3cb6524; after is the round-3 tip.

- 16 of 16 runs have an identical outcome and an identical state trace (hp, food, water, pantry, pack, roster, deaths). The only differences are the observer counts of presses and options seen.
- Shelter presses fell from 35 to 13. These were the 22 presses without the wood, which changed nothing. Haven built the same shelters on the same days.
- Garden presses are unchanged (204 to 204).

The summary is in `r3-summary.json.gz`. Raw runs are outside the repo, in D:/owtmp/w13/r3-base and r3-after.

## 3. The play-loop thirst, after the merge

This is the share of play-loop trace rows where the bearer's water is under 15, on seeds 34001-34016, playloop:

| Tip | Rows with water under 15 |
|---|---|
| c81a7843d, round 2 (r2-w-ab) | 12.8% (178 of 1,391) |
| 0a3cb6524, the merge | 5.3% (69 of 1,312) |
| round-3 tip | 5.3% (same runs, state identical) |

This is the number only. w6 is fixing the bot's never-released asks.

## Phone pass

`phone/garden-proof.js` was run at 390x736 and 390x844:
- 30 trusted CDP touches at each height, and 0 untrusted;
- no page scroll at either height (receipts `phone/garden-390x736.json` and `phone/garden-390x844.json`; shots in `phone/shots/`).

It walks these steps, by touch:
1. The card does not raise itself for a plain sow in the cold.
2. Opened in the cold with no magic: its line, the seed note, and Glaze's note.
3. With Green Thumb: "Glaze a light first".
4. A light glazed by taps, a day's work at a time.
5. Under glass: the line, Sow's note, the seed note's ripe day, then sown and cultivated.
6. The shelter row: refused while the woodpile has 4 (the light took 6 logs). With ten more logs it is raised by a tap, and the row goes.
7. A growing day without magic: the plain line, and the seed note set against a forage day.

The prepared steps are labelled in the script, as Game API calls:
- onboarding;
- an empty counter;
- two empty beds, dandelion known and seed in the pack;
- Green Thumb learned;
- hides in the stash, topped up overnight because a hide went from the stash in the night;
- the woodpile set back to 10 after the night's fire;
- ten logs hauled;
- the calendar moved on to a growing day.

The pass found three problems, now fixed:
- A refused row showed only its wood, not who needs the bed.
- A two-line row in a scrolling list was squeezed by its neighbours. Rows in a scrolling list now keep their full height.
- "More in the garden" ran the page to 742 px at 736. The full list now drops the line, which was already read.

## Checks

- **Quick on the tip:** 543 passed, 6 failed. Three are the expected stale proofs (measurement-proof-update, measurement-workflow, phone-frame-proof). The other three fail identically on 0a3cb6524 before this branch, so none is from it:
  - `test-living-garden-deed-attainment.js`: wiring 0/16;
  - `test-muster-partial.js`: 5 FAILs on hall and yard work under a muster;
  - `test-playloop-petition.js`: `ReferenceError: rnd is not defined` in `scripts/policies/playloop.js` petitionAnswer.
- **Ontology and wiring:** validate-ontology passes; check-wired shows 0 unwired for gardenCultivation.js and havenLife.js.
- **After merging garden-revamp-goals 053978696 (acc6b63d1):** `test-playloop-petition.js` passes 9/9 and `test-muster-partial.js` has no FAIL (the lead's fixes). The living-garden deed test still fails as on the base.
- **goals-eval on acc6b63d1** (`node scripts/goals-eval.js --par 3`, 136 screen runs and 192 confirmation runs): **no confirmed slip.**
  - The screen missed two goals that the baseline met: food-limits (capable) and food-solution-power (playloop).
  - Neither is confirmed on the 64 confirmation seeds.
  - food-limits (capable): missed there, but met in 38.3% of resamples; the interval reaches the threshold.
  - food-solution-power (playloop): spearman -0.234 on the confirmation seeds. The confirmation baseline misses it too.
  - The other goals are unchanged: skills-make-or-break, builds-gained, villagers-own-paths, selfishness-by-personality, info-both-ways and run-length are met; gardens-worth-it is met for playloop (ratio 8.76) and missed for capable (5 invested runs of the 8 needed).
