# The human dead on the map, in the play loop (w9, 2026-12-24) [needs-eyes]

Status: agent decision, ported on the lead's approval; for Steve's eyes.

## What was missing

A person's body lay where it fell, but only the classic view drew it or
offered anything to do with it (app.js CORPSE SYSTEM). In the play loop it
was invisible. A bearer the village brought home lay by the dug grave, "the
filling of it is yours" (corpses.js recoverBearer), and the play loop had no
way to fill it, so no bearer's marker was ever raised there.

## What came across

The classic cell's five actions, whole, through journeys `bodiesHere`,
`bodyItems` and `bodyDo`, on the place screen and at Haven's evening fire.
Each one calls the classic function, under the classic condition:

| Action | Classic function | Condition (classic) | Time said before the press |
|---|---|---|---|
| Look closely | examineCorpse | always | "Who it was. No time" (0 ticks) |
| Search the body / Sift the ashes | the pack sheet over corpseTakeItem, corpseUseItem, corpseEatItem, corpseLootAll (Take all never takes the human meat) | something left | half an hour the first time the body is handled (8 ticks, _corpseFirstTouch); each take after costs no time |
| Say a few words | payRespects | not yet said | a few minutes (4) |
| Bury them / Bury the ashes | buryCorpse (the marker at the fire, createGrave) | always | about an hour (16), "what they carry goes with them" |
| Butcher the body | corpseButcher | a person, not ashes, not yet butchered; with no blade the row shows "Needs a blade" and cannot be pressed (the classic refuses it) | a few minutes (4) |

The clock is the one the classic used: a day is 512 ticks, unchanged since
2026-10-04, before the corpse system.

**Known only once found or told.** A body shows only if it has an account at
its place, by anyone: an arrival there leaves one (found), a death where the
bearer stands leaves one (found), and another bearer's account is told. A
bearer brought home is known too. At Haven's own fire, where no account is
kept, the village tells you (deathKnown). Ground nobody walked shows nothing.

**The same death.** The account names them only when the bearer knows the
name, and the place's line does the same, so the dawn row's risk ("Vera found
dead here") and the place ("Vera lies here, today.") name the same person,
or both say someone. After burial the body and its rows are gone and the
marker stands at the fire. The ground's risk still remembers the death.

**Search uses the existing pack sheet.** It is the same screen, over what
they carried: their things in the pack's own lines, and per item Take, Use,
Eat and Leave, by the classic loot view's gates. It fits one phone screen at
390x844 and at 390x736, and nothing new was invented for it.

Animals' carcasses stay in the classic view (ledger systems.corpses: what is
still to port there is animals only). No bot presses these actions yet, so
sims are unchanged by the actions themselves. The new account, left when a
death happens where the bearer stands, feeds placeRisk: what the dawn row
says, not what it offers (this branch sits on the reasons without the
ranking). goals-eval has not been run.

## Proof

- scripts/test-bodies-playloop.js (quick, green-listed), 48/48. It covers
  not yet known, found, told, each action at its classic cost, buried (gone,
  with the marker at the fire), Haven's fire, and four controls: an
  animal's carcass, ashes, no blade, and an unknown name.
- Mutants, all 11 killed: bodies-known-always, -told-ignored, -name-ungated,
  -butcher-ashes, -butcher-bladeless, -bury-time-wrong, -words-repeat,
  -unprepared, -seen-death-unfound, -haven-absent, -takeall-human.
- Screen scene r-bodies passes 21/21 at 844 and at 736. In order it shows:
  the dawn row names the death; out at the place, the body line; Look
  closely; More here; Search opens the sheet with its time said before the
  press; Take all; Bury; the body is gone and the marker stands.
- At 736 the body line costs a choice row, as a news card does, to keep one
  phone screen.

## Butcher: a cause, not a roll, and the last row (2026-12-25)

The lead asked for the classic's roll of 2 to 4 portions to be replaced
by a cause, now that the play loop reaches it, and for Butcher never to
sit beside Bury as if the two were equal.

How many portions (corruption.js butcherPortions, called by corpseButcher):
- Start at 2.
- Add 1 for a big body: the dead person's kcalPerDay is 2200 or more,
  someone who ate more than most. The game keeps no other body size for a
  person.
- Add 1 for skilled hands: the one cutting knows the 'clean' technique,
  the same skill that raises butcherYieldFrac for a kill.
- Take 1 away for a bloating body and 2 for a rotting body or bones (the
  corpse's stage).
- The result is held within the old 2 to 4, so nothing gets richer.
- The blade stays a gate, as before: none, no butchering.

The classic callers share corpseButcher: the classic cell's Butcher button
(app.js) and Red Hunger (cannibal_frenzy in game.js). Both now get the
caused count, and both no longer draw one R() per butchering, so a classic
run that butchers draws its later random numbers in a different order. No
bot butchers. Playloop 77101 and capable 77101 were byte-identical to the
base before this change, and that is untouched, because nothing on those
runs calls corpseButcher.

Order: at the place, Butcher is now the last choice of all, after the
place's own actions. At Haven's fire it is the last row of the list. Bury
and Say a few words stay where they were.

Proof:
- test-bodies-playloop has 8 new checks. Seven cover the cause table and
  that it gives the same every time; one checks Haven's order. The
  check on what a real butchering gives now asks for exactly the caused
  count.
- r-bodies checks that Butcher is the last choice at the place, at both
  heights.
- Mutants, all 7 killed: butcher-portions-rolled, butcher-size-ignored,
  butcher-skill-ignored, butcher-rot-ignored, butcher-range-unbounded,
  bodies-butcher-beside-bury-haven, and bodies-butcher-beside-bury-place
  (the last one is killed by screen-truth r-bodies).
- The other tests that name corpseButcher pass: test-corruption-20261009,
  test-crisis-slope-kind-20261013 and
  test-journey-deepening-r52-falsy0-siblings-20261026.
- test-corruptfirst-a fails the same 3 temptTick/remember checks with and
  without this change. It is on neither the green list nor the
  quarantine, and those 3 checks don't touch corpseButcher.

## Seen on the way (not changed)

The first villager death fires the classic crisis "The first grave". Its
answer says the village buried them ("You do not let anyone else lift the
shovel"), while the body may still lie out on the ground where it fell.
This is the classic's own words, and the decision is Steve's.
