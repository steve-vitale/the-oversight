# A spear counts for whoever holds it (w15, 2026-12-27)

The lead's order, after I had told him from a code comment ("A spear still matters (+15)") that it already did.

## What was wrong

A spear has a range of 2, so with no real bow carried it takes the ranged slot. `weaponBonusOf` with no slot named
read the melee slot alone. So a person shown "holding a hunting spear" struck as with bare hands on the fight board.
The bearer had the same fault until 2026-10-09 (game.js equippedWeapon). Measured on lead/next e6680b83d0:

| in hand | before | now |
|---|---|---|
| hunting spear | 0 | 30 |
| fire-hardened spear | 0 | 15 |
| shard spear | 0 | 25 |
| hunting spear and bow | 30 | 30 |
| bow, crossbow or sling alone | 0 | 0 |
| machete and spear | 35 | 35 |

Half of the figure goes on each blow (game.js tbVillagerTurn, party.js tbHostileTurn).

## What else reads the same figure

One reader, one fix, so it reaches past the board: a hunter with only a spear now counts as armed (foodStore.js, which
game they can take), the risk of a hunt they are asked on is read with it (game.js huntRiskRead), someone with a spear no longer whittles a stick
as if unarmed (villagerGearUp), a contest's fighter has it (contestEngine.js), and what people think of their own
strength (villager-brain.js, villager-goals.js, win-plan.js) sees it. The line fight away from the board already counted it.

## Proof

- scripts/godpath/test-spear-counts.js, with bare hands and a lone bow as controls; mutants spear-strikes-as-bare-hands and bow-strikes-up-close.
- scripts/screen-truth/x-spear-counts.js at 390x736 and 390x844: the hand drawn, and the blow the screen says. Shots here.

## The 16: terms, written before any of its runs

- `base` = lead/next e6680b83d0; `fix` = this branch. Bots capable and playloop, 125 days, SIM_LANDING=varied, seeds
  94301-94316, one run each, 64 runs. Nothing prepared. The branch itself starts from ee763fe2c4, which differs from e6680b83d0 only in two tests and mutants.json; no game file moved. hookspear.js (watches only), r16sp.sh, readsp.js.
- Read once, when all 64 are in, by bot: resident-days over the shared window, lost Havens (goals-eval's own reading of a lost run),
  wins, Haven's dead by cause; how many of Haven's days are spent holding only a spear; blows on the board with one
  and what they did; the game brought in.
- Clear harm: a paired 95% interval wholly on the bad side for resident-days or for lost Havens. That goes back to the lead. No clear harm: it may merge.
- It makes Haven stronger, so a clear gain is told as such and is no reason for or against. No number is tuned here either way.

## The 16, read once (2026-12-27)

All 64 in, none failed. sp16-read.txt.gz is what readsp.js printed.

| | capable | playloop |
|---|---|---|
| resident-days, shared window, paired | +63.4 [-33.1, 159.8] | -42.0 [-120.6, 36.6] |
| lost Havens | 7 -> 8, +0.06 [-0.24, 0.37] | 0 -> 0 |
| wins | 7 -> 7 | 15 -> 16 |
| Haven's dead | 19 -> 9 | 39 -> 40 |
| days somebody held only a spear | 1,412 of 18,572 -> 1,752 of 19,031 | 1,662 of 27,004 -> 2,155 of 24,690 |
| what a board blow with one did | 16.8 -> 30.7 | 9.2 -> 27.6 |
| food from hunting, all runs | 138,000 -> 302,000 kcal | 65,000 -> 696,000 kcal |

- **No clear harm**: no interval is wholly on the bad side. By the terms it may merge.
- No clear gain either. The deaths differ for the capable bot, but 16 runs of a changed fight part ways early, and the
  playloop bot's do not.
- The hunting is nearly all one world, seed 94304: 118,000 -> 271,000 and 10,000 -> 633,000 kcal. Take it out and hunting
  is 20,000 -> 31,000 and 55,000 -> 63,000. So nothing here says hunting changed in general; a place with big game may
  now feed a Haven whose hunters hold only spears. That was not looked into.
- The Havens lost are all Tables lost (run end table-downgraded), 7 and 8, five of them on the same seeds.
