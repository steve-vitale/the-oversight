# A raider carries what that person owns (w15, 2026-12-27) [needs-eyes]

The lead's order. A raider used to be 90 health and a blow of 6 to 12, with a spear drawn in every hand and nothing
behind it. A neighbour's people now own things as Haven's do (src/js/theirThings.js):

- **Made by the same generator**, seeded by the world and the person, so it is the same whenever anybody looks. None of
  the run's own coins, names, stories or traits is used, and nothing else in the world moves (tested).
- **They fetch their best before they set out**, by Haven's own rule for ranging out (game.js villagerGearUp): the best
  armour in their chest if it beats what they have on, a weapon if they have none.
- **Worn in both kinds of fight.** On the board as anybody's gear is. In the line, whose fight never read a foe's armour,
  armour is told as health: one whose armour stops half of each blow takes twice the hitting. A weapon adds what it adds for Haven.
- **What the dead had goes home** with whoever got away, to the one it helps most. If nobody got away it is lost.
- **Whoever joins Haven brings what they owned**, and whoever leaves Haven for a village takes theirs. Keepsakes are tied
  to a person's kin, so they are still made when Haven comes to know that person.
- **The card at the treeline says how they are armed** before you pay, hold or fight, if anybody is at Haven to look.

In 300 made-up people: 68 in 100 have a weapon (middle 12, top quarter 15, top tenth 35); their armour stops 42% of a blow on average.

## Proof

- scripts/godpath/test-their-things.js; `--control-bare` (they come with nothing) and `--control-line` (the line reads no
  armour) both fail. Eleven mutants, their-things-spend-the-games-coins to leaver-arrives-with-nothing.
- By touch at 390x736 and 390x844: `node scripts/phone-raid-browser.js --only seen`; `--control-seen` fails. Shots here.
- test-raid-board.js: one check read a raw health; it now reads the same wound as a share, since armour is told as health there.

## Not in it

- A raider with only a bow closes in and strikes with bare hands: nobody hostile shoots on the board. The line counts half a bow, as for Haven.
- "Hold the line" still counts heads, not what they hold. Haven's own strikes on a village do not read this.
- Hide armour: no cause for it in the game yet.

## The 16: terms, written before any of its runs

Three arms, seeds **94101-94116**, bots capable and playloop, 125 days, SIM_LANDING=varied, 96 runs, each read once:
- **a**: 13305c701d, lead/next 894eb2ff51 with the raid on the board, the raiders' words and the spear that counts.
- **b**: a, with raiders' belongings.
- **c**: b, and Haven's defenders fetch their own gear, by the same rule, before they walk out to a raid.

Prepared in all three alike (hook7.js): four raids a run, of 3, 4, 5 and 8, about days 30, 50, 75 and 100, on top of any
the world brings, answered by one rule: fight at 60 health or more when Haven's side is as many as theirs, else hold, else
pay. So this measures raids that are met, far more of them than a run usually has. hookown.js only watches.

Read when all 96 are in, by bot, a to b, b to c and a to c: resident-days over the shared window; lost Havens (the run
over and not won); wins; Haven's dead by cause; and in the fights, who won, the bearer's health, Haven's dead and hurt,
stores lost, what each side had in hand and wore, people who joined with their things, things carried home from the dead.

- **Clear harm**: a paired 95% interval wholly on the bad side for resident-days or lost Havens. That goes back to the lead.
- **b** is meant to make raids harder. Harder fights are told, and are not harm by themselves.
- **c helps Haven** if, against b with both bots together, fewer fights are lost and a smaller share of those who went are
  hurt or dead, with no clear harm. Then it ships with b as one change (the lead's word). If only one of the two moves its way, that is said and the lead decides.
- No number is tuned here either way.

## The 16, read once (2026-12-27)

All 96 in, none failed. own16-read.txt.gz is what reado.js printed. Before the read, one line was added to reado.js: an
interval for a Haven that is gone (villageLost, or nobody left), beside the runs over and not won that the terms name.

| paired, a run | capable | playloop |
|---|---|---|
| a to b: resident-days, shared window | +44.9 [-13.3, 103.1] | +39.1 [-44.2, 122.5] |
| b to c: the same | -26.3 [-53.7, 1.2] | -1.7 [-32.2, 28.8] |
| a to c: the same | -15.4 [-59.0, 28.2] | +13.9 [-35.2, 63.0] |
| runs lost, a / b / c | 4 / 4 / 2 | 1 / 0 / 0 |
| Havens gone, a / b / c | 1 / 1 / 0 | 0 / 0 / 0 |
| wins, a / b / c | 11 / 11 / 14 | 13 / 15 / 15 |

| in the fights, both bots | a | b | c |
|---|---|---|---|
| fights, and lost | 83, 0 | 85, 1 | 91, 0 |
| of those who went, hurt (nobody died in one) | 199 of 669, 30% | 298 of 675, 44% | 310 of 723, 43% |
| fell back | 62 | 104 | 117 |
| their dead | 317 of 378 | 260 of 397 | 293 of 432 |
| their weapon each, and share of a blow stopped | 0, 0 | 9.2, 40% | 9.1, 40% |
| Haven's people out with bare hands | 113 | 113 | 1 |

- **No clear harm** in any pair. b and c may merge.
- **b does what it was for.** More of Haven's people come home hurt in 26 of 29 pairs of runs with fights in both, by 15 points [9, 20]. Fewer raiders die.
  The bearer still ends the middle fight unhurt, no bearer died, and Haven lost one fight in 85.
- **c meets the rule set before the runs, by very little**: one lost fight to none, and 44.1% hurt to 42.9%. Paired by run (worked out after the reading) that is -1 point
  [-6, +4], better in 12 and worse in 8, so this 16 cannot tell c's help from chance. What it plainly does is put a weapon in the hand of whoever had one at home
  or could whittle one: 113 people went out bare-handed in b, 1 in c, for 51 wood in all.
- **Watch:** capable's resident-days lean down from b to c and the interval only just takes in zero. Playloop shows nothing.
- Two raids in three here were prepared, far more than a run usually has.
