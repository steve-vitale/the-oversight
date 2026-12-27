# When a hunt goes wrong: the causes of a hunting wound (design note, w9 2026-12-27)

Design only; nothing is built. The lead's agent decision (2026-12-27): a hunt
of a dangerous animal should be able to go wrong even for someone who can
take it, under the memory "combat is the risky choice", through readable
causes and never a roll (Steve 2026-12-17: "Very few things dice-driven").
It is built after w13's caused close reactions and the caused strike
(agent/w13-close-defense 4d5ee82651, evidence/2026-12-26/hunt-causes) merge,
and reuses their causes. Every rule below is an agent decision unless quoted.

## What is wrong now

`huntDutyWound(hr, comp, temp)` (game.js) wounds only when the hunter's guard
(competence x (1 + weapon) x stance) is under a fixed threat: 1 for an animal
that turns on its hunter (fleeDifficulty 'dangerous'), 0.5 for one of 10,000
kcal or more cornered at the kill. But a hunter only faces what they can take
(foodStore.js takeGameNear through gameInHand): hard and deadly game needs a
weapon and a practised hand, medium game one or the other. Whoever can take it
has guard enough, so the rule returns 0. The paired 16 on seeds 7101-7116
(evidence/2026-12-26/own-hunt-wound) saw 0 hunting wounds in 2,886 trips home.
The threat never changes with the moment, and the guard never falls with it.

## The rule

A wound comes when, at the moment they closed with it, the animal's **threat**
is above the hunter's **guard**. Both are read from causes that are on the
record for that trip; nothing is drawn.

### The animal's threat (what it brings to the moment)

It starts from what the animal can do up close, the same field w13's close
reaction reads (animals.json `closeDefense`: bite, antlers, horns, tusks,
beak, pinch, spurs; the biting behaviours bite by nature). **An animal with no
close defense never wounds** (a deer bolts, it does not bite); one that turns
on its hunter keeps the base it has now.

Then it rises with the state it was in, each a cause w13 already names for the
bearer on the board (encReactRead), read here from the trip:

- **Cornered.** encReactRead: it lashes out when it has no way out. Off the
  board, a kill is closed at bay: a trip that brought it down met it cornered.
  A trip that only walked up on it ("faced", no take) met it with a way out,
  so it breaks away, unless it is a charger (encReactRead: "a miss brings
  it"), which comes.
- **Wounded.** An animal struck before and not yet taken: the hunter's own
  trail on it is under way from an earlier day (foodStore.js huntTrail, w15's
  progress). A hurt animal that is followed up turns.
- **With young.** In the season its young are at foot, a mother defends them.
  This needs data: a `youngSeason` (season name) on the animals whose codex
  already says so (elk, moose, bison, deer: "A cow with a calf is dangerous
  always"; the rut likewise as `rutSeason` for the stags and bulls). Data
  first; an animal without the field never gets the rise.

### The hunter's guard (what they bring to it)

As now, competence x (1 + weapon) x stance by temperament, then it falls with
the hunter's own state, read off their record that day:

- **Tired:** their need for rest or food is high (npcNeeds energy and hunger,
  the same thresholds the brain already uses to send someone home).
- **Hurt:** they set out under a share of their ceiling (villagerMaxHealth).
- **Alone:** nobody walked with them (no guard companion on the trip,
  v.away purpose 'guard', and no one else hunting that ground that part).
  Someone at their back keeps the guard whole.

### How hard it lands

Unchanged: by how far the guard is short of the threat, minDmg..maxDmg health
(10-30), through hurtVillager, so worn gear can still turn it
(huntWoundHome, merged with c7d106b937).

### Numbers

Every factor is data (characterGen.json workFood.huntWound: `threatBy`
{cornered, wounded, young, rut, charger}, `guardBy` {tired, hurt, alone}),
set by simulation on non-goal seeds and never on goal seeds. The aim is not a
target rate: it is that a practised, rested hunter with company is safe at an
animal they can take, and the same hunter alone, tired or after a wounded or
cornered boar is not.

## What the player sees

"If you don't know, it doesn't show." The ask card's risk line
(huntRiskRead) names the causes Haven knows of: "worse alone", "worse tired",
"the sows have young now" when the codex knows the young season. A wound comes
home told by its cause: "The boar was cornered at the kill, and the tusks found
her." "Alone and tired, he was slow when it turned." No figure that the codex
would not give.

## One reading for the bearer and the villager

The bearer on the board already meets these causes through encReactRead and
the caused strike. The villager's wound reads the same animal fields
(closeDefense, behavior, the young and rut seasons) and the same cornered and
charger rules, through one shared helper that both call, so a boar is the same
animal whoever hunts it (Steve: "when in doubt we treat them the same way").

## Proof when built

- Prepared hunts through the real trip home (npcNodeTravel), each cause on and
  off for a hunter who can take the animal: rested with company (safe), then
  alone, tired, hurt, the animal cornered, wounded, with young; a deer (no
  close defense) never wounds; a failing control on the merge base.
- A mutant per cause, and one that returns the old fixed threat.
- scripts/godpath/test-phase-shawl.js with the new route.
- A paired 16 (playloop and capable, 125 days, non-goal seeds, same bot
  files): resident-days, Havens lost read as villageLost (not "over-other",
  which includes Table wins), hunting wounds and deaths, hunt trips, and the
  food the hunters brought home.
