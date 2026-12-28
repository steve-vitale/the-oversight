# Why stripping synergies changes nothing (C15, lane fights, 2026-12-28)

Read-only; no tuning. Non-goal seeds 9501-9516, playloop, varied landing, none arm.
The probe in a snapshot of 01f011e167, outside the repo, also recorded:
- each day, which synergies were in force for the bearer and for each villager;
- every hasSynergy read that came back true;
- every time a bearer's modTarget applied a synergy modifier (the game's own _modWatch observer);
- every time a villager's magicTarget came out different with that person's synergies than without
  (the same call made again with their synergies set aside, then restored);
- the trigger bus's own tally of fires (Scattering.triggers.stats.fired).

The runs reproduce the screen (11 of 16 won). Per-run summary: runs.json.gz.

## They form, early and widely

Bearer: 22 kinds over 16 runs. airtight, tells and string_wall are in force in all 16 runs, from about day 57-60.
Next most common: everybodys_friend (10 runs), clean_kill (10), sun_garden (9), farsight (8), blood_tracker (8).

Villagers: 38 kinds. Every run has surgeons_calm, field_pharmacy, fevers_end, blood_tracker and
peacemakers_voice. Counted once per run per villager, surgeons_calm was held by 261 villagers over the 16 runs,
field_pharmacy by 243 and blood_tracker by 223. Median first day is 15-40.

## What they change

Bearer: almost every application is social. trust.gain_mult was applied about 130,000 times (tells, string_wall,
everybodys_friend, word_of_mouth), drama.resolve_bonus about 6,200 (string_wall, airtight).
Food and hunting applications over all 16 runs:

| modifier | applications |
|---|---|
| sun_garden forage.yield | 246 |
| clean_kill meat yield | 216 |
| hunt.find_chance (farsight, blood_tracker, owl_hours) | 345 |
| iron_gut poison chance | 93 |
| combat (clean_kill, apex_predator) | 5 |

Villagers: times a synergy changed the value, and the mean change each time:

| synergy | target | changes | mean change |
|---|---|---|---|
| blood_tracker | hunt.find_chance | 10,918 | +0.23 |
| farsight | hunt.find_chance | 3,851 | +0.33 |
| owl_hours | hunt.find_chance / hunt.success | 1,391 | +0.43 / +0.21 |
| sun_garden | forage.yield | 1,239 | +0.59 |
| closed_loop | forage.yield | 1,453 | +0.17 |
| apex_sense | hunt.find_chance | 1,139 | +0.36 |
| fevers_end | healing.true_cure | 372 cures | |
| surgeons_calm | healing.amount | 67 | +15 HP |
| field_pharmacy | healing.amount | 49 | +18 HP |
| apex_predator | combat.vs_beast_damage | 162 | +0.3 |

All other synergy modifiers combined changed a value fewer than 600 times.

Fight triggers: 19 synergies carry them (push, stun, burn, bleed and the like). Over 16 runs they fired 41 times
(master_of_flame 21, called_shot 10, ember_harvest 4, 4 others once or twice), in 1-3 runs each.
All trigger fires, from abilities, gear and synergies together, numbered 2,935. The bearer formed one fight synergy
(mourners_chorus, 5 days). hasSynergy read true only for stand_together (37 reads).

No synergy has a price: synergies.json carries no metabolic field, so a formed synergy costs no food.

## Outcome

| arm | won | deaths/run | hungry/run | lean days | plenty days |
|---|---|---|---|---|---|
| none | 11/16 | 1.7 | 181 | 18.6 | 28.8 |
| synergies stripped | 13/16 | 2.1 | 172 | 17.5 | 26.2 |

On 16 seeds, no effect is measurable in either direction.

## Facts the lead asked for, in short

- They form: the bearer has three by day 60 in every run; villagers have dozens of kinds from day 15.
- The bearer's synergies move trust gain and drama resolution almost exclusively.
- Villagers' synergies add to hunt find chance and forage yield thousands of times, and heal a little.
- Fight synergies almost never fire (41 of 2,935 fires).
- They cost nothing and decide nothing measurable here.

Whether combinations should be stronger, or should reach fights and food more often for the bearer,
is the lead's balance call. Steve: "I love the broken builds component of roguelites."
