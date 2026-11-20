# Armies supply themselves; no baby system (2026-11-20)

Steve: "No, armies need to supply themselves. You keep choosing mechanical simple solutions when the reality is that the army is made of the complex villagers that live in this world. This game doesn't turn into risk all of a sudden. Yeah there never should have been a baby system."

## The camp (`titans.js` `titanMusterUpkeep`; numbers in `titans.json` `_camp`)

**Removed:**
- 1,000 kcal per blade per day from the bearer's pack.
- Haven's committed villagers eating at Haven while they were also counted at the muster.

**How a camp feeds itself:**
- **Its people forage.** Each person forages 1,100 kcal a day. A Haven villager adds 350 per food skill they know (scrounger, tracker, game sense, field dressing, camp cook, animal ken, stalk, patient aim, preservation instinct, blood trail), up to 3.
- **The land thins.** The land around the camp yields 5% less for each day the camp stands, down to 30%.
- **Homes send what they choose.** Each ally's home sends its people's share from its own pantry: need x how giving its people are (from their temperaments) x 0.5.
- **The Living Garden** feeds the camp on a harvest day, as before.
- **The bearer can choose** "Carry food to the camp" to bring up to 4,000 kcal from the pack.

**When the camp goes hungry:**
- Everyone eats from one pot. Below 80% fed, a person loses up to 8 health a day.
- After enough hungry days, by temperament, a person walks home: anxious 2, cautious, hotheaded or reckless 3, gentle or curious 4, bold or warm 5, steady 6, stoic 7.
- An ally walking home costs their link 2 trust. Haven's own simply return to work.

## No baby system

Removed:
- the day-270 births in `simVillageDay`;
- the baby half of the naming rite: `babyNamingPending`, `nameBaby`, `nameUnnamedBabies`, the village-card "Name the baby" action and its typed-name UI, and the parents' ask;
- the `villageBirth` drama.

Use-names for trusted villagers stay. Hunger no longer prefers "the very young".

## Tests

- New: `scripts/godpath/test-titan-camp.js` (14). It has a failing control that removes the "eat at the camp, not at Haven" hook.
- Updated, each with a DESIGN CHANGE ON PURPOSE note:
  - `test-garden-army-muster-upkeep` (42);
  - `test-main67-titan-standdown` (22);
  - `test-mantle-coalition-20261015` (14);
  - `test-coalition-recruitment-20261015` (24);
  - `test-blitz-titan` (57);
  - `test-drama-transitions-20261007` (27; it now proves no birth fires even with every roll forced).
- Not on the green list and now stale: `test-naming-rite-20261022.js`, `test-kinfirst-b.js` and the `kinfirst-*` instruments test baby functions that no longer exist.

## Measurement (64 matched seeds 190423-190486, same observer; baseline `evidence/2026-11-20/no-children/scorecard-64`)

| bot | wins | villages lost | Herald | Nielsen | Finale |
|---|---|---|---|---|---|
| reference | 37 → 36 | 2 → 0 | 47 → 52 | 2 → 14 | 4 → 0 |
| reference-chaos | 39 → 35 | 4 → 3 | 47 → 43 | 1 → 5 | 2 → 0 |
| reference-dark | 28 → 41 | 4 → 1 | 44 → 54 | 7 → 30 | 4 → 1 |

- Famine losses fell from 10 to 4.
- Dark-branch wins are back to 5, and the reference and dark bots both see 8 gods.
- **To investigate:**
  - Finale kills fell 10 → 1, while Nielsen kills rose 10 → 49. The Finale is a three-node march over days. Not checked: whether its camps now thin out through walking home before the heart, or the cast shifted.
  - The dark bot wins 64%, above the 35-60% band.
  - No bot ever uses "Carry food to the camp".
