# Audit: villagers' own paths, personality, abilities, gardens (2026-12-15)

Steve's questions, verbatim:

> "Are villagers living their own paths? Cooperating with the collective
> according to personality? All build types and abilities being gained and
> actually used? Are abilities any good? This is a roguelike and the
> abilities and skills earned and developed as well as the choices of
> synergistic ones should make or break the game. Gardens need to be worth it
> if they're going to take that long and require so much care."

## How it was measured

`probe.js` runs one seed for 60 days with a bot and records:
- player abilities held each day (holder-days);
- each `useAbility` call, accepted or refused;
- telemetry for grants, villager fight casts and god verbs;
- each villager's sharing style, temperament, goal, calling, track levels,
  abilities and pulling-weight work (`recordWorkHist`, summed over the run);
- garden sowing and harvests.

Two bots were run:
- `capable`, the classic reference bot. It uses abilities.
- `playloop`, the play-loop bot. It never calls `useAbility`.

Each bot ran 8 seeds (7, 42, 99, 1234, 555, 777, 2026, 31337).
`summary.js` gives `summary.txt`; `sharing.txt` holds the sharing-style split.

The ablation (`ablation/`) runs the `capable` bot on 16 seeds, 60 days each.
The arms strip:
- System abilities from the player;
- System abilities from the villagers;
- System abilities from both;
- human skills from the player and the villagers;
- everything.

Stripping happens before and after every part of the day. Results are in
`ablation/compare.js` and `ablation/compare.txt`.

## Findings

### Do abilities and skills make or break a run? Skills do; System abilities don't yet

Ablation: the `capable` bot, 16 seeds, 60 days each.

| stripped | runs lost | villagers alive | pantry at end |
|---|---|---|---|
| nothing | 1/16 | 10.9 | 4844 |
| System abilities, player | 1/16 | 11.1 | 2667 |
| System abilities, villagers | 1/16 | 11.1 | 1471 |
| System abilities, all | 1/16 | 11.3 | 2168 |
| human skills, all | **7/16** | **9.2** | 2286 |
| everything | 6/16 | 9.3 | 1797 |

**Human skills carry the game.** Stripping them loses 6 seeds the baseline
held and saves none (p ≈ 0.03). Living villagers fall by 1.75 ± 0.74.

**System abilities change nothing measurable.** This holds for the player,
for the villagers and for both:
- survival and living villagers are unchanged;
- fights won are unchanged;
- the pantry dips about 2,000 to 3,000 kcal, but the standard error is about
  2,300, so that is noise.

This matches Steve's "Abilities should be stronger, and they were always
meant to be powered by food." It covers the first 60 days only; the Table
game is longer.

### Are abilities gained and actually used?

They are gained.
- `capable`: the player held 56 different abilities across 8 runs, about 6 at
  any end.
- Villagers held 74 of the 142, about 3.1 each.
- Under the play loop: 23 for the player and 53 for villagers. Runs there end
  earlier, and the player is never offered an ability outside a fight.

Using them is another matter. Of the active abilities the player held:

| bot | active held | ever used | never used |
|---|---|---|---|
| `capable` | 22 | 14 | landslide, trophy_room, iron_stomach, stoke, green_whisper, water_breathing, trade_of_blows, war_cry |
| play loop | 10 | 6 | green_whisper, green_thumb, iron_stomach, second_wind |

The villagers' most-held abilities are never cast:
- green_whisper: 1,760 holder-days;
- iron_stomach: 1,298;
- green_thumb: 154.

The play loop has no ability use outside fights. The data defines 68
actions:
- 44 for combat;
- 11 explore, 7 camp, 5 social and 1 field. None of these 24 can be reached
  from the play loop's screens.

`gossip_network` is never referenced in code. Seven others are referenced
only once or twice: hive_mind, cornered_rat, open_book, feast_engine,
cartographers_eye, crowd_favorite and keepers_oath.

### Are villagers living their own paths?

Partly.
- **Callings spread across 11 paths** (forager 24, hunter 23,
  survivalist 15, caregiver 13 and others; `capable` runs).
- **Villagers grow.** They gain 2.3 track levels in 60 days and hold about 3
  abilities.
- **Goals are mostly one goal.** party_up is the top goal for 43 of 103
  villagers. Their own goals bias their daily choices (villager-goals), but
  the play loop shows almost none of it.

### Do villagers cooperate according to personality?

No (`sharing.txt`). The 12 sharing styles (characterGen) do not predict how
much a villager works for Haven or how fast they grow.

| bot | keeps for self: work, levels | gives: work, levels |
|---|---|---|
| `capable` | 17,686, 2.29 | 18,247, 2.55 |
| play loop | 13,779, 1.17 | 10,790, 0.67 |

The two bots point opposite ways. Sharing style is read in only two places:
- the share of a rare big haul ("selfish" keeps 50%; the rest vanishes);
- who is likelier to rob the pantry (storage.js).

The villager brain's need-versus-growth weighing is the same for everyone.

### Are gardens worth it?

No.
- **Yield.** The median sowable crop gives 16 kcal per bed per day, after 30
  days to first harvest (shoots; roots 90; berries 180; woody 730). Only
  grains and nuts reach 250 to 340 kcal per bed per day, and only because
  they fall through to the generic 30-day profile.
- **Harvests in practice.**
  - `capable`: 136 beds sown, 5 harvests in total (23,130 kcal).
  - Play loop: 102 beds sown, no harvests.
- **Crops chosen.** The beds left at the end hold muscadine (365 days),
  blackberry (180), spicebush and sassafras (730): crops that cannot ripen
  inside the run.
- **Magic.** Garden magic (green_whisper, green_thumb) takes 4 to 12 days off a
  bed per cast. Only the one villager assigned as keeper ever works the
  garden, so the many who hold it never cast it.
- **Raids.** C14 measured raids trampling every bed before it ripened.
