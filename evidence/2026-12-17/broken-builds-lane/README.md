# Broken-build findings in w10's lane: Long Table, accidental gods, the hoarder bank

w14's broken-build search (`evidence/2026-12-17/broken-builds/`) found three
items in this lane. This note has what changed, the before/after numbers on
the same non-goal seeds, and the two items that are reported, not changed.

## (3) The Long Table: shares the food you carry, with the people at the fire

**Before.** Share the Pot took 40 hunger off every living villager, the ones
away on trips too, for the bearer's 300 kcal alone.

**After** (commit `d2b09cdea`).

- The pot is the bearer's own share (the card's kcal, from the belly) plus
  the edible, safe food in their pack. It draws only as far as the hungry
  are owed.
- Only residents at Haven's fire eat. Someone away, or out at another node,
  is not fed.
- Each 25 kcal eases one point of hunger, the scale every villager meal uses.
  The hungriest eat first; no one is eased past their own hunger.
- No feaster stretch. Nothing measured justified one, so relief equals the
  food shared.
- A villager cook shares their own share and their own store, never the
  pantry.
- Refused, and unpaid, when no one at the fire is hungry.

`node scripts/buildseek-labs.js long-table press <seed>`, 11 residents, 5 of
them away, all at 60 hunger:

| | 9501 before | 9501 after | 9502 before | 9502 after |
|---|---|---|---|---|
| belly kcal paid | 300 | 300 | 300 | 300 |
| pack food shared | 0 | 1,400 | 0 | 1,400 |
| hunger eased | 440 | 68 | 440 | 68 |
| as kcal (x25) | 11,000 | 1,700 | 11,000 | 1,700 |
| eased for people away | 200 | 0 | 200 | 0 |
| relief : food shared | 37 : 1 | 1 : 1 | 37 : 1 | 1 : 1 |

The 1,400 kcal is the bearer's starting pack (2 trail mix at 400, 2 dried
meat at 300); it left the pack. The pantry did not move.

Proof: `scripts/godpath/test-long-table-pot.js` (quick), 18/0 on seeds 9501
and 7. Mutants, all killed: `long-table-feeds-away`, `long-table-feeds-off-node`,
`long-table-relief-from-nothing`, `long-table-pack-ignored`,
`long-table-pack-free`, `long-table-not-hungriest-first`,
`long-table-villager-from-pantry` (and the old `villager-ability-long-table-*`
four, one re-pointed at the moved line).

## (4) Gods by accident

### The god keeps its kit

**Cause.** `buildDecide` swapped out the weakest-scoring held ability for a
strong offer (better by more than 1). `buildScore(..., {without})` did not
know the holder was a god. A build-seeking bot also swapped through its draft
priority (`capable.js chooseOffers`), which replaces anything off its plan.

**After** (commit `141578028`).

- `buildGodKit(who)` reads each active godhood's own gate: the path pool, the
  payoffs, the class pieces of the path's subclasses, and both legs of every
  path synergy the holder has active.
- Those held abilities are never the swap-out choice in `buildDecide`, the
  same way `fusion_reactor` is skipped. The bot's priority swaps
  (`capable.js`, `ambition.js`) honour the same set.
- Offers from the god's own path score exactly as before.
- The game rule is unchanged. A player may still let a kit piece go by hand;
  the godhood stays, with no fade and no price. It is logged as
  `god_kit_shed`, and so is a villager god losing a kit piece.

Proof: `scripts/godpath/test-god-keeps-kit.js` (quick), 14/0 on seeds 9401, 7
and 42, each claim with a non-god control on the same sheet. Mutants, all
killed: `god-kit-guard-removed`, `god-kit-ignores-villager-gods`,
`god-kit-pool-missed`, `god-kit-bot-priority-sheds`, `god-kit-shed-unlogged`,
`god-kit-shed-forbidden`.

**w14's traced run, re-run** (brawler-juggernaut-3f560913, seed 9401, 45
days, the buildseek probe). The game is w14's base (`49fe8d447`, the same
`src/` as `b9f1193e8`), without and with the guard patch only. (On this
branch, with the stage and leaver changes, the same plan no longer
ascends on 9401: it ends a forager/gardener with no god, so the trace has
to be read on w14's base.)

| Day | Without the guard (reproduces w14) | With the guard |
|---|---|---|
| 34 | caregiver/keeper | caregiver/keeper |
| 38 | Shepherd of the Dead | Shepherd of the Dead (4 kit pieces held) |
| 41 | takes trade_of_blows | takes trade_of_blows (lets blood_frenzy go, not kit) |
| 47 | rebuilt into brawler/juggernaut, still the Shepherd | still caregiver/keeper: takes the_touch (Shepherd kit, 5 held) |
| 49 | | takes mourners_bond (kit, 6 held); trade_of_blows goes |
| 55 | brawler/berserker, holding none of the kit, still the Shepherd | caregiver/keeper, 6 of 6 slots Shepherd kit |
| 59 | | the god dies: the plan still strikes first like a brawler and a lion kills it |
| end | day 66, alive, a god with no kit | day 68, the heir is a forager/gardener with no god (the god dies with its bearer) |

So the god keeps its kit, and what it does instead is grow further into its
own path: every later sheet it took was Shepherd kit. The plan's other
choices (strike first at 40%+ health, explore days) were written for a
brawler, and a healer's kit does not survive them.

**Gods shedding kits, measured on this branch** (play-loop bot, non-goal
seeds 9101-9108, 90 days, the same probe on both trees; it computes the kit
itself, so it reads the tree without the guard too). A shed is an ability
lost that was a piece of an active godhood's kit.

| | without the guard | with the guard |
|---|---|---|
| player gods | 4 of 8 runs | 4 of 8 runs |
| villager gods (god-days) | 21 (778) | 21 (701) |
| kit pieces shed by villager gods | 4 (seeds 9103, 9104 x2, 9107) | 0 |
| kit pieces shed by the player god | 2 (seed 9104, days 115 and 122) | 0 |

Two runs end on a different day (9104: day 123 before, 107 after; 9107: 122
and 119). The runs diverge from the first kept piece (9104, day 40), so this
is a changed history, not a measured cost; the probe does not record why a
run ended.

### Why ascension is easy (reported, no numbers changed)

The gate is Steve's own rule (2026-11-17, docs/godpath/STEVE-ANSWERS.md):
"It's based on the build synergy, not any waves." In data
(`godpaths.json rules.capstone`) it is: a recognised class on the path, its
subclass payoff, 4 abilities of the path (payoff included), 2 active
synergies that use an ability of the path, and no day or wave floor
(`minDay 0`, `minWave 0`, `deedGates false`). Nothing in it is wrong
by that rule. Three things make it arrive without the player knowing
anything:

1. **The draft steers into the path once it starts.** A level-up sheet draws
   from the whole pool with weights (`rules.offers.draft`): x(1 + 0.6 per
   held ability of the same path, up to 3) = up to x2.8, x3 for an offer
   that completes a synergy, x1.5 for one that half-completes it, x2.5 for a
   payoff that pays off what is held, x3 for the sheet's own track, and the
   `lean` rule puts at least one offer from a recognised path on every
   sheet. After two or three pieces of one path, most sheets offer more of
   it; taking whatever is offered completes the kit. The traced run took
   caregiver pieces it never asked for (battlefield_grace day 16,
   keepers_oath day 25, translator day 34, last_rites day 38) while its plan
   asked for brawler.
2. **The synergy half of the gate is cheap.** For 5 of the 10 gods, 4 or 5
   of their path synergies have one leg that is a human skill (lane
   `skill`), learned in ordinary play: for the Shepherd of the Dead, 5 of
   12 (e.g. polyglots_ledger = translator + open_book). One magic path
   ability plus the skills a person picks up anyway makes the synergy.
   Counts per god: One-Person Army 4/20, Undying Ward 3/9, Apex Predator
   5/12, Shepherd 5/12, The Between 1/8, All-Seeing 4/10, Voice of the
   Relay 4/10, Unkillable 1/14, Market God 1/5, Living Garden 2/11.
3. **4 of 6 slots is the whole kit.** With up to 6 slots, a held
   kit needs only 4 path abilities, and the payoff is one of them.

On this branch (stages now wait for the System and earned work), the
play-loop bot still ascends: on 8 non-goal seeds (9101-9108, 90 days) the
player became a god on 4 of 8 (days 23, 34, 40 and 51); villager gods per
run were 0, 0, 5, 8, 1, 2, 5, 0 (21 in all). Steve (2026-11-17): "2-3
including the player character isn't crazy in a single village". Three of
the eight villages had five or more.

Options for Steve (no number changed here): (a) leave it, it is the rule
he set; (b) make the draft lean softer once a class is named (the 2.8x
held-path step and the forced lean are the steering); (c) count only
synergies whose legs are both magic abilities toward ascension (the gate
stays "build synergy", but the free skill legs stop counting); (d) raise
`synergiesNeeded` from 2 to 3. Recommendation: (c), because it keeps
his rule and only removes a leg that no one built on purpose.

## (5) Hoarder's Interest with Deep Reserves and Extra Stomach (reported)

Labs on this branch, 7 days from a 60,000 kcal pantry (cap 120,000):

| `hoarder-stack` | 9501 | 9502 |
|---|---|---|
| no holder: pantry after 7 days | 49,608 | 49,250 |
| the player holds it: interest paid | 8,410 (about 1,400/day) | 8,502 |
| the player and 3 villagers: interest paid | 45,456 (6,600-8,100/day) | 40,116 (5,900-7,000/day) |
| the player and 3 villagers: pantry after 7 days | 73,319 | 70,911 |

| `bank` (belly cap) | 9501 and 9502 |
|---|---|
| none | 2,400 (1 day) |
| Deep Reserves | 12,000 (5 days) |
| Deep Reserves + Extra Stomach | 24,000 (10 days) |

**Is it intended?** In part.

- The ten-day belly is what the cards say: Deep Reserves is "bank 5x the
  energy" for 150 kcal/day of upkeep, and Extra Stomach doubles the bank
  for 2,200 kcal/day ("the hunger doubles too"). That is a real cost:
  2,350 kcal a day, about a second person's food, paid every day whether the
  bank is used or not. It lets a holder skip meals, but only by eating more
  than they skip. It passes "does this let you skip dinner?" in the
  sense that matters: the food still has to come from somewhere.
- Hoarder's Interest does not cost anything. It makes food from nothing:
  5% of the pantry's opening stock a day, times the holder's miser assembly
  (0.5 + 0.25 per extra miser ability, capped at 10%), paid **per holder**
  on the same shared stock (`buildarounds.js dayTick`, the
  `interest_holder_parity` receipts). Four holders draw four times on
  one pantry: about 7,000 kcal a day, enough to feed three people, from a
  60,000 kcal store. The 120,000 kcal pantry cap is the only limit. There is
  no metabolic upkeep on the card.
- The card's text disagrees with itself and with the code: the description
  says 5% a day, the deepening says "1.5% per day" (level 2) and "2% per
  day" (level 3), and the code reads neither (it is 5% x assembly).

Nothing is changed here. Options for Steve: (a) leave it ("broken builds"
are wanted, and the cap bounds it); (b) one interest per pantry, shared
among its holders, so a second holder adds nothing (the receipts stay
per person); (c) interest is earned only on food that is kept well (dried,
salted, in a cold store), so the miser must work the stores; (d) interest
spoils: the bonus is part of the pantry's own spoilage clock. Recommendation:
(b), with the card's text fixed to the real rate, because the per-holder
stacking is what turns a strong card into food from nowhere, and (b) keeps
the card as strong as it is for one miser.

## Reproduce

```
node scripts/buildseek-labs.js long-table press 9501
node scripts/buildseek-labs.js hoarder-stack player+3 9501
node scripts/buildseek-labs.js bank deep_reserves+extra_stomach 9501
node scripts/godpath/test-long-table-pot.js 9501
node scripts/godpath/test-god-keeps-kit.js 9401
node scripts/mutation.js --only long-table,god-kit-
```

`summary.json.gz` holds the lab rows, the traced runs and the god-shed census.
Raw runs stayed on D:.
