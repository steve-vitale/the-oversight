# Armored solo field fights: facts for Steve (w12, 2026-12-23)

Measurement only. No game code or data changed. Measured on tree
4a68489bfd (garden-revamp-goals). The branch tip has since moved to
2edfcf810e; the diff touches encounters, fightChoices, playloop and
spawn-knack, but neither fieldFight nor the armor curve. Raw output stays
off the repo (D:/owtmp/w12/b).

`summary.json.gz` holds:
- every grid cell;
- the tactical comparison;
- the per-run sim tallies;
- the carcass table;
- the plan;
- the probe scripts.

Why: a lone villager wearing bark armor and carrying a hunting spear kills
the Highbeam Deer 192-200 times in 200. "Nobody kills it alone" was an
agent's benchmark, not Steve's words. Steve's words: "It should be a
fight. A hard one."

The plan (`plan` in the summary) was written before any run, and the runs
followed it. Two corrections came after it:
- The carcass kcal is read from each monster's carcass table, because the
  probe's own read missed `hiddenKcal`.
- "Body armor" means a torso piece with protection 15 or more (bark or
  better). Clothing such as a flannel shirt counts separately.

## 1. Fight grid: one villager, full-HP monster, 200 fights per cell

Setup:
- Seed 20261223, which is not a goal seed.
- The first non-player resident, abilities cleared.
- Items are only the cell's gear, worn through autoEquip. HP is 100
  before each fight.

Armor rows:
- none;
- bark_armor (protection 15);
- hide_armor (protection 30, the best armor in recipes.json).

Weapon columns:
- bare;
- hunting_spear (bonus 30). It is the spear in the fight tests and also
  the best craftable melee weapon;
- crossbow with 12 bolts (bonus 28, the best craftable ranged weapon).

Bravery 40. Each cell: kills / deaths / villager fled (monster fled) · mean HP lost, of 200.

| monster (wave) | none, bare | none, spear | none, crossbow | bark 15, bare | bark 15, spear | bark 15, crossbow | hide 30, bare | hide 30, spear | hide 30, crossbow |
|---|---|---|---|---|---|---|---|---|---|
| gallowdeer (1) | 0/18/182 · 84 | 0/60/140 · 92 | 0/99/101 · 100 | 0/0/200 · 73 | 192/0/8 · 68 | 199/0/1 · 58 | 0/0/200 · 70 | 200/0/0 · 39 | 200/0/0 · 35 |
| hushwolf (1) | 0/26/174 · 85 | 73/120/7 · 100 | 144/55/1 · 76 | 10/0/190 · 74 | 200/0/0 · 31 | 200/0/0 · 21 | 200/0/0 · 52 | 200/0/0 · 16 | 200/0/0 · 12 |
| bulldozer (1) | 0/0/200 · 82 | 136/63/1 · 92 | 185/15/0 · 61 | 29/0/171 · 71 | 200/0/0 · 26 | 200/0/0 · 16 | 173/0/27 · 48 | 200/0/0 · 15 | 200/0/0 · 10 |
| mirror_stag (2) | 0/5/195 · 84 | 0/122/78 · 103 | 0/153/47 · 108 | 0/0/200 · 73 | 200/0/0 · 53 | 200/0/0 · 43 | 0/0/200 · 69 | 200/0/0 · 30 | 200/0/0 · 26 |
| memory_projector (2) | 0/7/193 · 81 | 181/15/4 · 79 | 186/14/0 · 58 | 75/0/125 · 69 | 200/0/0 · 23 | 200/0/0 · 14 | 185/0/15 · 43 | 200/0/0 · 13 | 200/0/0 · 9 |
| gavel (3) | 0/35/165 · 85 | 0/78/122 · 97 | 0/99/101 · 101 | 0/22/178 · 83 | 0/34/166 · 88 | 0/33/167 · 87 | 0/15/185 · 80 | 0/27/173 · 86 | 0/42/158 · 89 |
| redactor (3) | 0/0/187 (13) · 78 | 0/0/178 (22) · 83 | 0/0/176 (24) · 81 | 0/0/0 (200) · 28 | 0/0/0 (200) · 28 | 0/0/0 (200) · 25 | 0/0/0 (200) · 16 | 0/0/0 (200) · 16 | 0/0/0 (200) · 16 |

Bravery 10. Each cell: kills / deaths / villager fled (monster fled) · mean HP lost, of 200.

| monster (wave) | none, bare | none, spear | none, crossbow | bark 15, bare | bark 15, spear | bark 15, crossbow | hide 30, bare | hide 30, spear | hide 30, crossbow |
|---|---|---|---|---|---|---|---|---|---|
| gallowdeer (1) | 0/1/199 · 73 | 0/35/165 · 86 | 0/90/110 · 97 | 0/0/200 · 63 | 157/0/43 · 66 | 194/0/6 · 56 | 0/0/200 · 61 | 200/0/0 · 39 | 200/0/0 · 35 |
| hushwolf (1) | 0/3/197 · 73 | 69/126/5 · 100 | 143/57/0 · 76 | 0/0/200 · 63 | 200/0/0 · 31 | 200/0/0 · 21 | 184/0/16 · 53 | 200/0/0 · 17 | 200/0/0 · 13 |
| bulldozer (1) | 0/0/200 · 66 | 151/49/0 · 90 | 193/7/0 · 63 | 1/0/199 · 62 | 200/0/0 · 25 | 200/0/0 · 16 | 190/0/10 · 47 | 200/0/0 · 15 | 200/0/0 · 9 |
| mirror_stag (2) | 0/0/200 · 73 | 0/117/83 · 101 | 2/158/40 · 107 | 0/0/200 · 63 | 200/0/0 · 52 | 200/0/0 · 43 | 0/0/200 · 61 | 200/0/0 · 30 | 200/0/0 · 26 |
| memory_projector (2) | 0/2/198 · 71 | 160/36/4 · 83 | 186/13/1 · 59 | 21/0/179 · 61 | 200/0/0 · 24 | 200/0/0 · 14 | 188/0/12 · 42 | 200/0/0 · 13 | 200/0/0 · 9 |
| gavel (3) | 0/20/180 · 78 | 0/43/157 · 87 | 0/95/105 · 98 | 0/13/187 · 72 | 0/20/180 · 82 | 0/29/171 · 83 | 0/9/191 · 72 | 0/18/182 · 79 | 0/17/183 · 78 |
| redactor (3) | 0/1/199 · 74 | 0/0/198 (2) · 77 | 0/0/196 (4) · 78 | 0/0/0 (200) · 27 | 0/0/0 (200) · 28 | 0/0/0 (200) · 25 | 0/0/0 (200) · 17 | 0/0/0 (200) · 16 | 0/0/0 (200) · 15 |

What the grid says:
- **There is a cliff, not a curve.** Without armor, a spear rarely kills
  wave-1 and wave-2 monsters and often dies (30% deaths against the deer).
  With bark armor and any weapon, a villager kills every wave-1 and wave-2
  monster tested at least 96% of the time, with no deaths. Armor alone,
  with no weapon, never kills the deer, so it takes armor and a weapon
  together.
- **The fights still cost something.** Bark and spear against the deer
  loses 68 of 100 HP on average; hide and spear loses 39. The price is
  real, but the outcome is certain.
- **Wave 3 is still not soloable.**
  - Gavel: no kills in any cell; up to 21% deaths.
  - Redactor: with armor it is always driven off (monster fled 200 of
    200) and never killed.
- Bravery 10 gives the same picture (bark and spear against the deer:
  157 kills in 200).

## 2. Where the 71% comes from

All four absorb sites use one formula:
- reduction = effP / (effP + K), with effP = protection x (1 - pierce).
- The function is `Game.armorReduction` in game.js.
- The four sites: the tbDamage player block and the tbDamage
  villager/ally block in game.js; the villager block and the ally block in
  fieldFights.js.

Bark: 15 / (15 + 6) = 0.714. The Highbeam Deer has no pierce (no monster
below wave 3 has any).

How the 71% was built, in four steps:

| when | commit | change | bark absorbs |
|---|---|---|---|
| 2026-10-03 | 592340c75c (Steve) | Bark armor, protection 10. Armor was a flat subtraction then | 10 points per hit |
| 2026-10-09 | 04a8570dc1 [needs-eyes] | Diminishing curve P/(P+20) and a pierce hook ("kills immunity cliff") | 33% |
| 2026-11-05 | 50881fbf2f [needs-eyes] | Gear protection retune, about x1.5 on every piece: bark 10 to 15, hide 20 to 30 | 43% |
| 2026-11-06 | 5c5481852d (sim-survivaltime-b) | K 20 to 6 | 71% (hide 83%) |

About the last two steps:
- Both were sized for **wave-4 tactical fights**. Those have pierce
  0.2-0.5 and 850-1500 HP.
- The rule they cite is Steve 2026-11-05 (quoted in
  evidence/2026-11-06/sim-survivaltime-b.md): "if a fighter in full gear
  and armor appropriate for the tier still can't survive, the gear isn't
  good enough."
- The K run measured only wave-4 TB kill rate (5.0% to 16.4%), survival
  and starvation. It did not measure wave-1 or wave-2 field fights.
- The two retunes landed a day apart and multiply together. Either one
  alone would leave bark at 43% (protection retune only) or 62.5% (K only).

**Same curve in both engines:**
- The tactical fight and the field fight use the same function and the
  same protection values.
- Measured against the Highbeam Deer in each engine, the share of damage
  absorbed is the same:

  | armor | field fight | player's tactical fight |
  |---|---|---|
  | bark | 0.714 | 0.710 |
  | hide | 0.836 | 0.842 |

- What differs is the size of each hit:
  - **Field fight:** about 30 raw per landed round. That is the 20-30
    beam plus 10-16 antler thrash every round, with no movement or cover.
    Bark lets about 9 through.
  - **Tactical fight:** 10.7 raw per player hit over 300+ hits, for 3.1
    through with bark.
  - The tactical fight has the wind-up, cover and stepping out of the
    lane. The probe did not separate beam hits from antler hits there.

## 3. Does it matter in play

32 fresh non-goal seeds (72301-72332), the playloop policy, varied
landings, 120 days. A read-only wrap of every `fieldFight` call;
bearer-led fights are excluded.

Where the runs landed:
- sa_amazon 6
- africa_sahel_savanna 6
- east_asia 7
- na_eastern_woodlands 6
- south_asia 4
- eu_temperate 3

How the runs ended:
- 11 ended "survived" at day 120.
- 16 ended "over-other". One of those still reached day 120; the rest
  stopped early.
- 5 ended "village-lost".

So 1991 fights is not 32 x 120 days of exposure.

- **Body armor is common from the start.**
  - Day 1: 138 of 332 residents wear torso armor of protection 15 or more.
    It comes in the starting kit (characterGen gives bark_armor).
  - Day 30: 227 of 348.
  - In every run, someone wore body armor on day 1.
- **Field fights:** 1991 led by villagers, 553 of them (28%) solo.
- **Solo fights are armored fights:** 502 of the 553 solo fights (91%)
  were led by a villager in body armor.

  | wave | solo armored fights | kills | drove off | villager fled | deaths |
  |---|---|---|---|---|---|
  | 1 | 123 | 98 | 22 | 2 | 0 |
  | 2 | 108 | 88 | 18 | 1 | 0 |
  | 3 | 82 | 25 | 25 | 32 | 0 |
  | 4 | 137 | 4 | 28 | 105 | 0 |
  | 5 | 42 | 2 | 3 | 37 | 0 |
  | 6 | 10 | 0 | 2 | 8 | 0 |

  An armored villager alone never died in a field fight in 32 runs.
- **Solo fights won:** 340 of 553 solo fights were won (kill or drove
  off); 315 of those 340 wins (93%) were by armored villagers. Solo wins
  by armor: bark 117 of 175, hide 103 of 157.
- **Meat:**
  - Haven took in 37.7M kcal of meat. Game meat (hunting) was 29.7M, fish
    6.3M, expedition haul 1.7M.
  - Solo armored kills left carcasses of at most 65,180 kcal, about
    **0.17%** of Haven's meat, and only if every carcass were hauled home.
  - A villager's kill leaves a carcass on the tile. A haul is not linked
    to the fight that made it, so this is an upper bound.
- **Villager deaths to monsters:**
  - 146 villager deaths in all (telemetry). 116 of them were field-fight
    deaths (vDie). Of those:

    | fight | deaths |
    |---|---|
    | solo | 1 (a villager in apology padding, protection 9, wave 4) |
    | in a party | 115 |

  - Of the 115 party deaths:
    - 97 were leads with no torso armor (90 at waves 4-6), all already at
      50 HP or less when the fight began;
    - 16 wore armor;
    - 2 wore clothing.
  - Other causes: alien_beam 33, the arena 8, thirst 6, The Cancellation
    5, and a few animals (Jaguar, Black Bear, Amur Tiger, porcupine).

**Plain reading:**
- Armored solo wins are common and safe at waves 1-2. They are about a
  quarter of all villager field fights.
- They bring almost none of Haven's meat.
- They do not reach wave 3 and beyond.
- Villagers die to monsters when they are wounded, unarmored and fighting
  late waves, not when they are armored and alone.

## 4. Options (none built, no dice)

**A. Light goes through bark (the beam axis that already exists).**
- *The cause:* the Highbeam's weapon is light. Bark and hide stop
  antlers, not a beam.
- *What already exists:*
  - items.json already marks the gear that stops light:
    `armor.beamResist` (alien armor, worldroot plate, commander's coat,
    and others).
  - alienPlayers.js already treats beam resistance as "its own axis".
  - fieldFight already splits each hit into its beam share (`beamShare`)
    and its antler share.
- *The change:* the beam share is absorbed only by beamResist protection;
  the antler share by all armor. The same rule goes in tbDamage for the
  player.
- *Effect on the deer:* bark and spear would take about 29 of a 38 hit
  instead of 9, close to fighting unarmored (0 kills, 30% deaths).
- *Elsewhere:* nine beam monsters change:
  - wave 2: review_drone, memory_projector;
  - wave 4: congregation;
  - wave 5: finale, finale_opening;
  - wave 6: the three network pieces.

  This is a large shift at waves 4-6, where it makes alien armor the
  answer to beams. It would need panels on every policy before landing.
  It matches existing fiction and data; it is not a new system.

**B. Pierce on the deer (data only).**
- *The cause:* the beam finds the gaps in lashed bark.
- *The change:* `mdef.pierce` is the existing hook (wave 3+ monsters
  carry 0.1-0.25). Set a pierce on gallowdeer only.
- *Effect:* it touches only the deer, in both engines. With pierce 0.5,
  bark absorbs 56% and hide 71%.
- *Limit:* the value would be set by simulation; one data line. It does
  not touch the wider cliff: bulldozer, hushwolf and mirror_stag are
  still 100% wins with bark and a spear.

**C. Armor wears under heavy hits.**
- *The cause:* bark lashed with vine splits; hide tears.
- *The change:* a hit above a size the piece can take cracks it, and its
  protection drops until it is mended or replaced. It is caused by the
  blows, not rolled.
- *Effect:* it makes long armored fights cost the armor, in every fight
  and in both engines.
- *Elsewhere:* it is the biggest of the three. Items need wear state
  (saves and migration), a pack line showing the damage ("If you don't
  know, it doesn't show" applies), and a mending route, probably a
  recipe. It moves the wave-4 numbers the K retune was set for.

**D. Leave it.** The case for it:
- **It is still a fight.** Bark and spear against the deer costs 68% of
  the villager's HP on average. Wave 3 and above are not soloable (25 of
  82 wave-3 solo fights ended in a kill).
- **It does not feed the economy.** Solo armored kills are at most 0.17%
  of Haven's meat, and they kill no one.
- **Two of Steve's rules point this way:** "There should be value in
  finding basic weapons in the early game ... They MATTER" (2026-10-03),
  and the 2026-11-05 gear rule quoted in part 2.

The case against: the outcome is certain. A 96-100% win with no deaths
is a chore, not a decision ("Decisions, not chores"), and it is not "a
hard one".

**One fact to weigh, whatever is chosen:** the 71% comes from two
retunes, one day apart, both sized for wave-4 tactical fights. Nobody
measured them on wave-1 and wave-2 field fights. Halving only one of the
two (protection back to 10, or K back to 20) is not among the options
above, because each was argued for wave 4.
