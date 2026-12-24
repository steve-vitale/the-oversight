# Is a known trick read in villagers' away fights? (w13, 2026-12-23)

Asked by the lead after the VETASK walker deaths: walkers whose village
knew the trick died as often as those whose village didn't (14/63 against
6/33).

## How away fights read the trick (code trace)

- fieldFights.js `fieldFight` reads `villageKnowsTrick(mid)`. For wave-4
  species that is `state.villagerTricks` (none of them has a
  `counter`).
  - Known: the fighter's intent becomes `engage` ('trick-known') instead
    of learn-first or party.
  - `villagerTrickAction` then returns the species' trick move under that
    move's own conditions (congregation argue on round%3, audit
    inefficient, eulogy contradict, algorithm tank, and so on). The
    sigW4 field hook (`sigW4FieldMonster`) consumes the move.
- The round-1 opener form of those moves sits behind FIGHTOPEN=1, which is
  off by default. Its flip pilot (f5a5e0fef9) was inconclusive.
- The player's side: the wave-4 verbs (tbCongHeresy, tbAuditRead,
  tbEulogyContradict, tbAlgoTank, ...) are buttons shown whenever that
  monster is in the fight, from round 1, whether or not anyone knows the
  trick (sigW4CombatButtons is gated on the monster being present, not
  on knowledge).

## Direct contrast (contrast.js)

- Seeds 75301-75364, so 64 fights per arm.
- Each fight is one staged away fight: the seed's first three villagers at
  full health, geared, as a party from round 1, against one wave-4
  species (seed mod 9).
- The trio and the species are identical across arms. Only the village's
  knowledge changes.

| arm | lead fled | beast left | lead died | kills | rounds | damage dealt | damage taken (lead) | allies' damage taken |
|---|---|---|---|---|---|---|---|---|
| trick unknown | 62 | 0 | 2 | 0 | 2.0 | 69.5 | 57.7 | 0.0 |
| trick known | 58 | 3 | 3 | 0 | 3.8 | 105.0 | 70.1 | 19.8 |
| known + FIGHTOPEN=1 | 57 | 3 | 4 | 0 | 4.1 | 110.6 | 71.2 | 24.0 |

The 3 "beast left" fights are all eulogy, and only when the trick was
known.

## Answer

- **Is it read?** Yes. This is not a wiring fault.
- **What it changes:** a known trick keeps the trio in the fight about
  twice as long. They deal half again as much damage, and the allies get
  drawn in. But none of the 192 fights ended in a kill, and deaths did not
  fall (2, 3, 4).
  - The trick's effect is real but small against wave-4 bodies. Its
    biggest visible effect is that the fighter commits ('trick-known'
    engage) to a fight it still ends up fleeing.
  - That fits the walker sample: knowing the trick did not protect them.
- **Is it the same as the player?** No.
  - The player can use the species' verb from round 1 in any fight with
    that monster, known or not.
  - A villager needs the village to know the trick, and then only acts
    when the move's round conditions come up. The round-1 opener exists
    but is off by default.
