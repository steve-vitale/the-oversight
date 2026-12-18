# Ascension counts only magic-with-magic synergies (2026-12-18)

The Lead's answer to Q2 was (c): "Count only magic-with-magic synergies
toward ascension." Steve: "If they learn and experiment enough, people can
get there and it's scary good." Gods by accident in 4 of 8 bot runs was too
easy.

## The change

The change is in commits `66b502782` (game) and `6aa8ef435` (the
deliberate builder's policy).

- `godpaths.json` `rules.capstone.synergyLegs`: "magic". Before, any leg
  counted.
- `deriveGodhoods` (godhood.js) now computes `magicSynergySets` for each
  path synergy. Each is a leg set made only of magic-lane abilities, or of
  synergies that are themselves magic with magic.
- A held synergy counts toward `synergiesNeeded` (2) only when the person
  holds one of those magic sets (`synergyCountsToward`). This applies to the
  player and to villagers.
- The ascension hint names only synergies that would count.
- `scripts/policies/ambition.js`: the deliberate builder drafts only magic
  legs.
- Every god still has magic-with-magic synergies to reach:

| god | synergies |
|---|---|
| one_person_army | 12 |
| undying_ward | 5 |
| apex_predator | 4 |
| shepherd_of_the_dead | 5 |
| the_between | 4 |
| all_seeing | 3 |
| voice_of_the_relay | 5 |
| unkillable | 11 |
| market_god | 3 |
| living_garden | 8 |

## God counts, before and after, on the same non-goal seeds

`godshed.js` (in summary.json.gz) counts gods and kit sheds.

The playloop and reference trees are:
- before: the merge `287860319`;
- after: the merge plus the three changed files.

**Playloop bot, seeds 9101-9108, 90 loop days:**

| | before | after |
|---|---|---|
| player gods | 6/8 (days 41, 87, 47, 106, 102, 50) | 0/8 |
| villager gods | 49 (1,749 god-days) | 2 (Living Garden, 86 god-days) |
| runs with 5+ villager gods | 5 | 0 |
| gods shedding kit pieces | 0 | 0 |

**Reference bot (deliberate builder), seeds 9101-9104, 90 loop days:**

| | before | after |
|---|---|---|
| player gods | 3/4 (Unkillable d32, Shepherd d29, Shepherd d34) | 1/4 (Unkillable d30) |
| villager gods | 23 (525 god-days) | 1 (14 god-days) |

**w14's round-2 recipes** (buildseek-probe, 45 loop days, on w14's base
`036923eca`, with and without the same three files):

| recipe, seed | before | after |
|---|---|---|
| explorer-cartographer-2ac4d4ed, 9411 | Unkillable, day 51 | Unkillable, day 51 |
| explorer-cartographer-2ac4d4ed, 9412 | Unkillable, day 31 | none |
| explorer-cartographer-2ac4d4ed, 9413 | All-Seeing, day 26 | none |
| hunter-beastmaster-2d3b542a, 9401 | Apex Predator, day 25 | none |
| survivalist-undying-88b427a7, 9401 | Shepherd of the Dead day 35, then the Unkillable too (two gods) | the Unkillable, day 67 |
| reference plan, 9401 | Apex Predator, day 29 | none |

- Before, 6 of 6 ascended, with gods from day 25. After, 2 of 6.
- The survivalist build reaches its own path's god, later, and only one.
- The 9411 explorer run holds magic-with-magic synergies, so its ascension
  stands. The runs are identical before and after.
- On base `8ce002014` (my merge), w14's explorer run on 9411 does not
  ascend at all. w14's numbers need w14's base, which is why these probes
  run on `036923eca`.

## Warning: runs end sooner without the gods

Mean game day reached in 90 playloop loop days: 110.1 before, 91.9 after.
Per seed:

| seed | before | after |
|---|---|---|
| 9104 | 105 | 67 |
| 9106 | 117 | 87 |
| 9107 | 123 | 58 |
| 9108 | 104 | 83 |

- On 9107 (`godshed2.js`), the before run survived to the 90-loop-day cap
  at day 123. It had 6 gods and 40 deaths (10 to monsters).
- The after run **lost the village at day 58**, after 43 loop days. It had
  40 deaths: 18 to monsters, and the bearer starved on day 52.
- Reference bot: 99, 89, 68, 81 before; 71, 62, 67, 64 after.
- The villager gods (Unkillable, Undying Ward, Shepherd of the Dead) were
  carrying survival.
- The final goals-eval's run-length goal is the gate for this. See the
  report.

## Proof

- `scripts/godpath/test-ascension-magic-legs.js`: 15 passed. It is on
  quick.
- Mutants, all killed:
  - asc-magic-legs-off
  - asc-magic-legs-skill-lane-counts
  - asc-magic-legs-prefix-counts
  - asc-magic-legs-not-held
  - asc-magic-legs-hint-names-skill
  - asc-magic-legs-data-off
  - instruments-ambition-magic-legs-ignored
- 13 godpath and ascension tests pass.

## Two gods at once: canon is silent

- STEVE-ANSWERS (2026-11-17): "Once they get enough built in the same path
  with enough synergy they can ascend." Also: "2-3 including the player
  character isn't crazy in a single village."
- Nothing says whether one person can hold two godhoods.
- The rule is left as it is, and the build is written up for Steve as a
  broken build (in the report).
- With (c), the recorded two-god run now makes one god.
- The god-kit guard (B4) keeps the bot brain from letting a kit go. A
  player can still shed a kit by hand and climb a second path.
