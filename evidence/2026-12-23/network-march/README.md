# Can the last march be won? (w14, 2026-12-24)

An existence check on the Network march (four masts, four limbs, the heart) from
three saves the capable bot reached on its own, with nothing added: its own bearer,
gear, blades and food. `march-play.js` plays the march with the fight card's own
buttons. Escorts were stared down where the bearer had Stare Down ("with"), or
fought ("without").

| Save | Blades at the start | Marches | Met the heart | Beat it |
|---|---|---|---|---|
| 14009, with Stare Down | 26 | 20 | 13 | 12 |
| 14009, without | 26 | 12 | 0 | 0 |
| 14005 (its bearer has no Stare Down) | 43 | 24 | 4 | 0 |
| 14008, with | 36 | 8 | 0 | 0 |
| 14008, without | 36 | 12 | 0 | 0 |

The smallest force that won had 10 blades left at the heart. Without Stare Down
the best was 24 blades, which took about 1,070 of its 8,700 health.

**Decision: the Network's numbers stay, and there is no second band.** That is the
lead's decision (2026-12-24), not Steve's words, on "Should be almost impossible
to get" (Steve, 2026-12-23) and on this table. Escorts stay as they are: a strong
build winning is reported, not weakened.

## Limits, plainly

- One save of three wins. All three come from one bot, so this says a win exists,
  not how often a player gets one.
- Every win found leans on Stare Down against the escorts.
- The player script was improved between sets (g1, then g3a, g4, g5), so the sets
  are not a clean comparison with each other. Within a set they are.
- The player already refused to stare down the mast itself. Before the fix below a
  person could press it and lose the march that way.
- Several marches start from one save, so they are not independent runs.

## Who did the damage

Five of the 12 wins still replay exactly with the last version of the player script
(sets g4 and g5; `damage-replay.jsonl.gz`). In those five:

| Win | Whole march, by the bearer | At the heart, by the bearer | Blades at the heart |
|---|---|---|---|
| g4, seed 1 | 42% | 50% | 17 |
| g4, seed 2 | 43% | 42% | 18 |
| g5, seed 3 | 48% | 84% | 11 |
| g5, seed 6 | 26% | 46% (two bearers) | 14, then 12 |
| g5, seed 7 | 44% | 78% | 11 |

Together 41% of the march and 60% of the heart. The fewer blades that arrive, the
more of it the bearer does. The other seven wins (g1, g3a) used earlier versions of
the player and do not replay, so their shares are not known.

## The mast could be frightened off (fixed)

A Stare Down that landed on the last body standing sent the mast away. The fight
ended as a rout with the mast still up, and the march lost its assault. Now nothing
built (masts, limbs, heart, the Finale's crew and credits) and no titan you have
marched on can be stared, talked, calmed or bought off, by you or your people. The
button is missing, and a stale press costs nothing and says why.
`scripts/godpath/test-pieces-hold.js`: 24 checks. It presses all 43 combat verbs
(860 presses, dice forced both ways) and every other button on the card (102).
Without the rule, two verbs lose the assault: Stare Down and Walk In. A third press
did it another way: Calm could be used on one of your own allied blades, and ended
the whole fight. All three mutants are killed.

## Proposal, not built: Stare Down without the draw

**Today.** It works when a random number falls under 50% plus the bearer's menace.
The card itself adds 25% a level, so in play that is 75% at level 1 and the 95% cap
from level 2. A villager has a flat 50%. A miss can be tried again next turn, so over
a long fight it nearly always lands. The draw is in three places: the bearer's button
(`abilityActions.js`), a villager in a played fight (`game.js`, tbVillagerAbility),
and the off-screen fight (`fieldFights.js`). War Cry (60%) and Walk In (35%) use
draws of their own in the same places and would follow the same road later.

**Instead.** It works when what the creature has seen outweighs its nerve.

- *Its nerve*: what kind it is (skittish low, hungry middling, territorial high;
  fearless and built things never), plus company still standing beside it, plus blood
  it has already drawn from you.
- *Against it*: how hurt it is, how much of that the starer did, whether it has
  watched one of its own fall, whether you hold what it fears, and the starer's menace
  (the same modifiers as today). Your own open wounds count for it.

Same creature, same moment, same answer. A stare that fails can only work later if
something changes, so the button would say in words where it stands ("It has not
looked away once", "It keeps glancing at the trees") once you know that kind, and say
nothing if you do not.

**Neither stronger nor weaker.** Set the kinds' nerve so that, over recorded ordinary
fights, the share of *fights* in which a stare ends up working is what it is today,
by wave and by who stares. It must be per fight and not per press, because of today's
free second tries. Fit on one seed set, check on another. What will change is who it
works on: early on a fresh, territorial beast it will work less, and on a hurt one
that has seen you kill it will work more. One thing to decide then: the Network's
escorts are fresh when a march meets them, so this would make the 14009 wins harder
unless its bearer hurts them first.
