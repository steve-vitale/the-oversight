# Bots: the hand in a fight, the new evening cards, Haven's hearth (w6 r6, 2026-12-22)

This round is on the bot side only. Census: the play loop on non-goal seeds
64001-64016, 75 days, three arms:

- base: ea1cb57d6d;
- hand only: 615b696ffc with `PL_NEWCARDS=old`;
- hand and cards: 615b696ffc.

capable ran on 64001-64008. The probe is scratch, in
`D:/owtmp/w6/probe/probe6.js`. `summary.json.gz` holds every run's ends,
counters, hands and cards.

## 1. The hand in a fight (w10's sling question), d988f62c45

Since "Ready" really puts a ranged weapon in hand and stows the blade, a
bearer can hold a sling or bow with no ammo. The card then offers no Strike,
and the fight bot never pressed the free swap.

- On seed 9338, 4 of 4 fights started that way.
- On the base panel, 55 of the fights began with a ranged weapon in hand, all
  55 with no ammo: bow 16, crossbow 17, crude bow 17, phase sling 3, starfall
  bow 2.
- Most were worn by the gear choice (a bow in the ranged slot with no blade
  to put before it), not readied in a hunt.

Read from the state (the pack the player knows), on the card's free swap:

- an empty weapon is swapped for the hardest hitter that can strike (fists
  before nothing);
- bare hands draw a pack weapon;
- a ranged weapon with a foe at arm's length gives way to a harder melee
  weapon.

The hunt does not Ready a weapon with no ammo. Fight-parity gives the bot no
weapons view, so it is unchanged.

| | base | hand only |
|---|---|---|
| fights begun with an empty ranged weapon | 55 | 39 |
| swaps pressed | 0 | 26 |
| empty Readies passed | n/a | 90 |
| villages lost / survived to the end / bearer deaths | 5 / 6 / 6 | 3 / 9 / 5 |
| people at the end | 233 | 233 |

That is 16 pairs, not significant either way. Nothing moved the wrong way.

## 2. The new evening cards, 615b696ffc then c7046a52f8

The cards were answered by their first choice.

- **A rival's envoy:** paid when the stores barely feel it; refused with 6+
  people home to hold a line; otherwise paid only if Haven keeps 5 days of
  food after it. The fight-averse arm pays what it can.
- **Fewer mouths:** Haven feeds everyone. The exception is the scattering
  clock's last night, for someone who brings in less than half of what they
  eat.
- **Merit:** the better hand runs the work. The game only lets a better hand
  ask.
- **Put-by:** I tried keeping the hands on wood or water with under 2 days of
  either on the evening header. It fired once on the panel, on 64001, which
  then scattered at day 64 with an empty pantry. With the put-by taken, the
  same bot lived to day 93. c7046a52f8 takes the put-by always again.

On the panel the cards appeared as put-by 16, fewer mouths 7 (all fed; the
last night never came), merit 4 (all given), and **tribute 0**. Tribute also
did not appear in four 150-day runs (64001-64004). Its answer is proven only
on the card's own text (test-playloop-new-cards.js), not in play. The
hand-and-cards arm differs from hand only only on 64001 (the put-by), which
is now reverted.

## 3. Haven's hearth

| Item | Result |
|---|---|
| Held asks, rechecked on w11's real card (4e350dd0d9) | A yard ask under a muster is drawn blocked and is not pressed, as before. The task a person already does ("Doing it each day", now: true) had been read as held, so the staffing went looking for someone else. It is now a met ask. |
| Cooking at a cold hearth | Neither bot cooks there: competent's cookPack and garden prep read nearFire, which skips a cold hearth. |
| The counter's Cook, Smoke and ask-someone rows | Skipped when blocked (playloop.js counterHome). The play loop pressed Boil 0 times. |
| capable's fetch-and-boil | Boils only by nearFire. |
| competent drinkSafe and capable's heed (69a2fef9b9) | Pressed Boil whatever the fire: 134 refused Boil presses in 8 capable runs ("Need a fire to boil water."). After the gate: 0, with the same 105 real boils. People at the end and deaths are identical (83, 1). The presses did nothing, so nothing else moved. |

None of the 8 capable runs had a cold hearth day. The refused Boils were in
the field.

## Found outside the bot side

- **cookFood ignores a cold hearth.** game.js cookFood scans for any 'fire'
  cell and does not skip Haven's cold hearth cells, as nearFire does
  (havenHearthCellCold). A player cooking from the pack at Haven with the
  hearth cold is allowed to cook. Neither bot does it. This is w11's lane.
- **The field Ready ignores ammo.** fieldChoices.js weaponChoices offers
  "Ready the sling" with no stones in the pack. The bot no longer presses it,
  but a player sees it. This is w10's lane.
- **test-playloop-sense.js fails since 77a1f8b934 (the w8 merge).** The check
  is "the kit in a real fight". On seed 61901 the fixture's gallowdeer fight
  now ends in a run before the build's verbs are pressed. It fails on the
  lead tip ea1cb57d6d as well. It is not caused by this branch: the new
  bare-hand draw now takes the spear out of the pack first, but the fight
  still ends the same way.
