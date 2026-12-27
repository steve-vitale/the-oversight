# Villagers' meat comes home raw: terms of the 16 (w6, 2026-12-27)

Written and committed before any run. **The fault:** a villager's kill or catch
was stored as food that needed nothing, so the raw and must-cook rules never saw
it. **The change:** it is raw flesh, with the same danger as a carcass you clean
yourself. A lit hearth at Haven cooks it for supper and into packs for the road.
A cold one leaves it raw, eaten last, and it can make people ill.

- **Arms, same seeds and same bots:** `rg1` = 253e88d93b (agent/w6-raw-game) and
  `rg0` = 52d53a0c22 (lead/next) with `rg1`'s three policy files, so both arms'
  bots leave raw flesh in the stores (its row says it is raw). **Seeds
  91601-91616,** capable and playloop, 130 played days, varied landing: 64 runs.
  The lead named the seeds; none has been run.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **Did it reach play:** meat and fish stored, and the share stored raw; the raw
  share of suppers at a cold hearth, of suppers at a lit one, and of packs.
- **Who fell ill from food:** at a cold hearth, at a lit one, and on the road.
- **Gifts:** lessons Purify and Iron Stomach took from a meal, both arms.
- **Also:** food per resident-day, nights with no fire, deaths by cause, wins
  with their day.
- **What I expect:** nothing at a lit hearth. On cold nights, more raw plates and
  some food sickness; more in capable, whose Haven runs out of wood oftener.
  Deaths should hardly move. If they rise, that is the raw rule telling the truth
  for the first time, but lost Havens still decide by the stop rule.
- **In passing, not part of this result:** seeds 90815 and 90816 with playloop,
  which had extra nights without a fire in the cold-supper 16. I look at what
  burned the wood there.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

## Result (read once, 2026-12-27)

64 of 64 runs finished, none crashed. **It passes the stop rule, and it does
almost nothing to people.** `rg1` minus `rg0`:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % | +6.53 [-4.45, 27.84] | +0.58 [-9.11, 9.71] |
| lost Havens | 2 and 1 | 0 and 1 (seed 91615) |
| wins | 11 and 10 | 15 and 15 |
| deaths a run | +0.13 [-0.25, 0.44] | -0.50 [-1.31, 0.38] |
| kcal eaten per resident-day | -40 [-116, 28] | +98 [-16, 224] |
| nights with short stores, % | **+2.56 [0.15, 5.27]** | +1.25 [-2.20, 5.26] |
| nights the hearth went out, % | -0.08 [-1.89, 1.68] | -2.47 [-6.52, 1.85] |

Did it reach play, all 16 runs together (old, new):

| | capable | playloop |
|---|---|---|
| meat and fish stored raw, million kcal | 0, 3.06 | 0, 3.36 |
| nights with no fire | 26, 27 | 106, 66 |
| villagers' suppers those nights | 223, 290 | 1,461, 1,090 |
| of them with anything raw in them | 0, 1 | 0, 0 |
| stored flesh eaten on those nights without a word about it, thousand kcal | 43, 2 | 285, 18 |
| packs with anything raw in them | 17 of 1,943, 1 of 2,195 | 26 of 2,838, 0 of 2,801 |
| made ill by food: at home, on the road | 0 and 2, 0 and 1 | 5 and 2, 5 and 0 |
| lessons Purify took from a meal | 0, 0 | 1, 1 |

- **Why nobody eats it raw:** on a night with no fire, people eat what needs no
  fire first, and there was nearly always enough of it. The meat waits for wood.
- **Packs got safer.** Food that must be cooked used to go into a pack raw beside
  a lit fire. Now it is cooked first.
- **Short stores in capable** is the one row outside chance, among about 40. It
  comes from three runs: 91602 (1 night to 13), 91615 (81 to 97) and 91609 (5 to
  34, where the old Haven was lost on day 6 and the new one lived to day 95).

**The lost playloop Haven (91615), traced day by day in both arms.** It is not
the raw rule. In 135 days 60 kcal of raw meat rotted, seven nights had no fire,
and raw flesh was at most a sixth of the stores in any ten days.
In seven of the ten stretches up to day 100 this Haven had as much in store as
the old one, or more. The old
run won on day 100; the new one did not, lived on, and ran down from day 110 when
foraging no longer covered 17 people. Seed 91615 is a hungry one: capable lost it
in both arms.

**Seeds 90815 and 90816 (playloop, cold-supper 16), looked at in passing.** Every
fireless night, in both arms, has one cause: a muster with the monster inside the
woodlot's reach, so nobody can cut. 90815: 5 and 18 nights. 90816: 25 and 30. The
runs lasted 25 and 37 days longer in the new arm. All these nights are from day 75
on, when sieges come, and on them the pile held 0 to 4 logs against 3 to 4
burned a night. So the extra nights are sieges and longer runs. I found nothing in
them that points at the cold-supper rule.

## On the phone (2026-12-27)

`screen/`, prepared scene, real taps, 390x736 and 390x844: the stores hold 60,000
kcal of meat a hunter brought home. Open the stores from the classic view, go
back, sit at the fire, sleep a real night with the hearth lit, and open them again.

- Before: "Game meat x120 - Risky: raw meat".
- After: "Game meat x88 - Risky: raw meat - spoils in 2d". **A lit supper cooks
  what people eat, not the pile.** What nobody ate is still raw.
- Also after: "Meal leftovers x1 - cooked - spoils in 2d". That is the only cooked
  row a supper makes: food that came back from a plate. Most nights leave none.
  To get one, the scene gives everyone a little food in their pack and fixes the
  page's randomness. Of the 14 numbers tried only one left a cooked row; seven
  never reached the stores the second morning; the one I looked at was stopped by
  the first-gift card.
