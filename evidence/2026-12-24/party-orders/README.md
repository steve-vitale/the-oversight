# Asking one of the party in a fight

**Result of the 64 (2026-12-25): no clear harm.** It covers fights away from Haven
only: the bot gives no orders on Haven's own grid. It ran with a fault in it since
fixed (somebody told once to stand fast did it for every small blow, fa30eeef18), so
its numbers are for the version before that fix. Tables are under "The `playloop` 64:
result" near the end.

The four party orders were in the code and in the tests, and no button gave one.

They are now on the fight's choices list. Each shows only when it would do
something on that person's coming turn and is not what they would do unasked. Two
at most, for two different people. The card names who, and says what happens.

| on the card | when | what happens |
|---|---|---|
| Ask Sung to get Soo clear | somebody else, or you, is under half health and Sung can reach them this turn | they are pulled back from the nearest enemy, 6 health (12 from a healer) |
| Ask Sung to draw it off | the enemy nearest Sung is after somebody under half health | it goes for Sung next |
| Ask Sung to stand fast | a blow you know is coming at Sung and lands after Sung's turn | that blow lands two fifths lighter |
| Ask Sung to get behind it | there is a way round this turn, and Sung would strike from there | round, and a blow half as hard again |

What it costs: the bearer nothing (no step, no action, no food), which is what the
code always charged. The first three spend that person's turn. Getting behind it
is their walk and their blow, so it spends nothing they were not going to spend.

Who is not asked: anybody not in the party, stunned, lured, already asked, or who
would run by their own judgment (they run even if asked before it came to that).
Somebody whose nature is to keep away is not asked to go behind it.

## On a phone

`scripts/party-orders-browser.js`, by touch, at 390x736 and 390x844: two whole
fights each, to their end (a bulldozer with one of the three badly hurt; a union
rep with nobody hurt). PREPARED: a new run, three people put in the party and on
the bearer's ground. 32 checks passed: every turn's screen fits, no ask is cut
short, asking changes no step, action, round or food. The opened "More choices"
list is longer than the screen and scrolls, as it already did.

## Bots

`scripts/lib/fight-choice-bot.js` asks what the card offers, once a turn
(FB_NOASK=1 turns it off). 144 prepared fights an arm, nine monsters, three
people: 5.7 asks a fight; won 0.44 with, 0.45 without; bearer's health left 0.83
and 0.82. Level, so the orders are a choice of who takes the risk, not a gain a bot
can bank. Those fights were run before the "one is enough" rule.

5.7 asks in 6.5 rounds is a chore. With "one is enough" it was still 5.9 in 7.1
(72 fights). So: told once, they know. Somebody asked to stand fast, or shown the
way round, does it for the rest of the fight whenever it would do something, and
is not asked again; nor is anybody whose own next step already ends behind it.
Now 2.5 asks in 7.0 rounds, about one every third round (stand fast 2.3 to 0.5,
get behind it 3.4 to 1.7, which is each of three people about half the time).
Won 0.44 before and after; bearer died 0.08 and 0.11 (6 and 8 of 72).

## Whole runs: 16 pairs, flank + packs + orders together

Seeds 82501-82516, 120 days, two bots. Without = agent/w14-fight-set 8601473350,
with = agent/w14-orders-set 4e65449738, the same bot files in both. Per fight with
at least one of the party in it; 95% intervals by resampling seeds. `capable`
never asks, so its columns are flank and packs alone.

| | playloop without | with | difference | capable without | with | difference |
|---|---|---|---|---|---|---|
| party fights | 344 | 370 | | 566 | 533 | |
| bearer deaths (count) | 1 | 2 | +.002 a fight [-.007, .017] | 3 | 2 | -.002 [-.012, .007] |
| helper deaths (count) | 16 | 11 | -.017 a fight [-.041, .009] | 7 | 4 | -.005 [-.011, .000] |
| helper health lost a fight | 13.3 | 9.4 | -3.9 [-7.2, -0.5] | 6.4 | 5.5 | -0.9 [-2.7, 1.1] |
| bearer health lost a fight | 2.1 | 3.0 | +0.9 [-0.1, 1.8] | 3.4 | 2.5 | -0.9 [-2.4, 0.4] |
| rounds a fight | 4.7 | 4.9 | +0.3 [-1.0, 2.3] | 3.1 | 3.1 | 0.0 [-0.5, 0.5] |
| asks a round | 0 | .29 [.19, .41] | | 0 | 0 | |
| lost Havens | 1 | 1 | 0 | 0 | 0 | 0 |
| resident-days | 15945 | 18784 | +177 a run [-32, 381] | 18945 | 17798 | -72 [-155, 5] |

What it says: bearer deaths and lost Havens are level, but they are a handful of
cases and this many runs could not show a small harm. `capable`'s resident-days
lean to harm and only just touch zero, so these 16 do not settle it. For the bot
that asks, friends lose less health and the bearer perhaps a little more: one
interval off zero out of many looked at, so a lean, not a finding.

### Where capable's 72 resident-days a run went (read after the fact)

- 1,147 days in all over the 16. Three seeds carry 1,111 of them: 82513 (-462),
  82516 (-318), 82514 (-331). In all three the Table was won in both arms and
  sooner with the branch (day 85 for 109, 103 for 118, 89 for 119). A won run
  stops counting. 82511 is the reverse (won at 91 without, still going at 120
  with: +117).
- 814 of the 1,147 are days after the shorter run of a pair had ended. Over the
  days both runs of a pair reached, which is how goals-eval has read
  resident-days since 2026-12-23 (pairRd), it is -21 a run [-56, 17].
- Those 333 days: 82505 (-158, four fewer people joined), 82507 (-125, four more
  deaths: two to a monster, two to the Spoiler, none in a party fight), 82513
  (-92), 82510 (-83), 82511 (-64), 82516 (-63); 82506 and 82508 go the other
  way (+105, +114). Over all 16: arrivals -0.1 a run, leavings +0.6, deaths -0.1,
  every interval across zero.
- Helpers fallen in party fights are not the cause (7 without, 4 with).

Is asking a chore? About one ask in every three or four rounds. In 21 of the 192
fights of three rounds or more, it was one a round or more.

The per-fight rows of both arms are in `pairs-82501-82516-fights.jsonl.gz`.

Not looked at: whether a person finds the asks worth reading.

## The 64: terms fixed before any run (the lead's, 2026-12-24)

- `capable` only, seeds 714201-714264, 120 days, 128 runs. Without = the lead's
  named base; with = that base plus flank, packs and orders. The same bot files in
  both, both arms frozen. The two hashes are added here when they are named.
- Deciding number: resident-days over the shared window of each pair, cut by
  goals-eval's own `pairWindow` / `pairRd` (called, not copied): a win ends the
  window, a fallen run counts zero people after its fall. Mean paired difference a
  run, 95% interval by resampling seeds.
- It merges unless that interval is wholly below zero. A clear rise in lost Havens
  also stops it.
- Printed beside it: whole-run resident-days, lost Havens, bearer and helper
  deaths, Table wins and their days, deaths to the Spoiler by arm (two more in one
  run of the 16, and flank and packs could touch that).
- The window was chosen AFTER seeing the 16, where it makes the branch look better
  (-21 a run against -72). The reasons given: it was the standing rule for pairs
  before this branch was measured, the seeds are fresh, and winning sooner is not
  harm.

### A third arm, added and taken back before any run (2026-12-24)

Making way for the bearer was to join as a third arm. The one-run recorder check
showed why it should not: this bot almost never fights a titan (15 and 8 fights
with a titan-size enemy in the 16 pairs, none of them a mast, limb, Herald,
Finale or Nielsen, none with a mustered crew), and titan fights are where making
way matters. A level number here would have been false clearance. So the 64 is
`base` and `new` again, 128 runs, terms unchanged, and making way is measured
with the bot that marches on titans, on its own seeds (714301-714332; terms in
evidence/2026-12-24/make-way/README.md).

The same goes for the orders set: this panel speaks for ordinary play. It says
nothing about orders in a mustered titan fight.

### A bot fault known before the first run (2026-12-24)

When a policy leaves its turn unfinished, the harness's driver strikes only
beasts, so a bearer left alone with a hostile person passes. It is in both arms
and light here: 10 and 11 fights with people in the 16 pairs, 14 rounds at the
longest. It is fixed on agent/w14-bot-people; which driver both arms carry is
written beside their hashes.

### Both arms, frozen (2026-12-24, before the first run)

- `base`: 9714f30663. `new`: b2d2c0bd88, that base merged into this branch; no
  fight code needed resolving by hand.
- The driver fix of agent/w14-bot-people (e8ef345aac) is in both, the same three
  files: scripts/endgame-reach.js 9cee6ab4, scripts/policies/capable.js ec682fa9,
  scripts/sim-harness.js 0570f3aa (sha1). Its quick ended 726 passed, 8 failed,
  none of them the fix: the four stale proofs, one timeout under load, two that
  belong to its older base and pass on 9714f30663, and the mutation catalogue,
  which did not list the harness and the road bot as instruments (now it does).
- One pair (seed 82501, not in the panel) was run and read for every number
  named above; all were there.

### Result of the `capable` 64 (2026-12-25): evidence for the flank and the packs

**This bot gives no orders: the 64 says nothing about them.** It asked for nothing
in 2,282 fights. It met the terms above, and those terms do not decide the merge:
the orders are decided by the `playloop` 64 below.

64 pairs, none missing. Differences are `new` less `base`; intervals are 95%.

| | base | new | a run | |
|---|---|---|---|---|
| **Resident-days, shared window** | 71,890 | 72,306 | **+6.5 [-24, 36]** | decides: not wholly below zero |
| **Lost Havens** | 1 | 4 | +0.05 [0.00, 0.11] | up, but not clearly: see below |
| Resident-days, whole run | 75,725 | 73,196 | -40 [-90, 9] | a won run stops counting |
| Table wins | 15 | 25 | +0.16 [0.02, 0.31] | |
| Deaths, everyone | 114 | 106 | -0.13 [-0.53, 0.27] | |
| Bearer deaths in a fight | 34 | 17 | -0.27 [-0.45, -0.05] | |
| Helper deaths in a party fight | 11 | 8 | -0.05 [-0.14, 0.05] | |
| Deaths to the Spoiler | 0 | 1 | +0.02 [0.00, 0.05] | |

Win days without: 97 101 105 106 107 115 115 119 120 125 125 125 125 125 125.
With: 88 89 90 94 100 100 102 103 110 110 112 113 113 114 114 115 115 116 119 121
122 125 125 125 126.

**Lost Havens.** One seed lost it in both arms (714264). Three lost it only with
the branch (714243, 714253, 714259) and none only without. Three of three one way
happens by chance one time in four (two-sided), so this can't be called a clear
rise, and it can't be called harmless either. All five were famine: the people
scattered after the stores stood empty, between days 81 and 106. Hunger did not
rise over the 64: 8,480 hungry person-days without, 8,006 with; a resident-day,
-0.003 [-0.016, 0.009]; days with a low pantry 57 and 31. The later capable panel (714501-714564) has this branch in
neither arm and can't settle it.

**Nobody was asked for anything.** `capable` never presses an order: 0 asks in
2,376 fights without the branch and 2,282 with. So the 64 decides about the flank
and the packs only. What whole runs say about the orders themselves is the 16
playloop pairs above, which are too few to show a small harm.

**Why more wins: not tested.** Fewer bearer deaths would explain it, and that is a
guess: no run was replayed for it.

**Fight length and stalls.** Stalled rounds 404 without, 214 with [-9.0, 3.4 a
run]; shut-in rounds 1,205 and 648 [-25, 0.1]. Rounds in all, 6,453 and 25,638:
one fight is 20,801 of the second number. In 714228, day 100, one bearer and five
helpers met the Rerun, whose own rule sets both sides' health back every fifth
round, and the bot neither won nor left. The branch did not write that rule, and
the bot, not a player, stayed; but nothing in the game ended it. Without that one
fight the new arm has 4,837 rounds. Most fights with the Rerun last one round.

**Masts and limbs.** 14 and 18 fights, too few to say anything. One of 165 rounds
with a limb makes most of the new arm's stalled rounds there (155 against 4).
Splitting out other mustered titans gave no fights: this bot musters none.

Per run, both arms: `pairs-64.jsonl.gz`.

### The three famines, replayed (2026-12-25)

Both arms of each seed again, with a line a night: the pantry, who brought what,
everyone's health and whether they were away, the party, the bearer's fights. All
six are the same runs as in the panel. No fault of the branch was found. What
the branch did was make the runs different, from day 22, 40 and 22.

| Seed | Without the branch | With it | What ran short |
|---|---|---|---|
| 714243, fell day 108 | 11 people; 6.2 trips a day in days 66-108 | 8 people; 3.0 trips a day | Hands. The best forager died in a contest (day 38), and one newcomer came and left where two stayed. Those who were left were more often hurt at night (0.9 against 0.2) and away (2.1 against 0.9) |
| 714253, fell day 96 | about 300,000 kcal in store in days 69-96; 466,000 went in under the game's own label "Hoarder's interest" | none of that income; 3.4 trips a day in both | Stores. The bearer died in the arena (day 44) and somebody else took over; the store ran down from there. A monster killed the best forager on day 91 |
| 714259, fell day 95 | about 7,500 kcal in store in days 59-95, and one empty night: it was never three together | about 89,000 kcal | Hands, all at once. Three died to monsters away from the bearer in days 86-91, two of them to the Rerun, one the best forager |

- **Orders:** none was given in any of the six.
- **Wounds from the bearer's fights:** up to the day it fell, helpers lost 113
  health with the branch against 160, 169 against 165, and 30 against 128. No
  helper of ours fell in one.
- **Who died:** with the branch, one in a contest, four to monsters away from the
  bearer, one of hunger, and two bearers. This branch changes only fights on the
  bearer's own ground, so it had no hand in the first six. In the two bearers' deaths it
  may have had a part; not shown. One of the two is 714253's, in the arena against a focus group. The
  other, in 714243, also happened without the branch, ten days later. Over the 64,
  bearers died half as often with the branch.
- **The bearer's time:** more fights with the branch, up to the day it fell (49
  against 35, 43 against 38, 38 against 25). Whether that kept anybody from
  foraging was not separated.
- **Held:** nobody's captivity was recorded, so that is not ruled out.

The count stays as it is: **1 lost Haven without the branch, 4 with it.** Three
separate stories make a common cause less likely. They do not rule out a small one.

## The `playloop` 64: terms fixed before any run (the lead's yes, 2026-12-25)

- Why: in the 16 pairs above, `playloop` gave 520 orders in 205 of its 370 party
  fights, in every one of the 16 seeds (4 to 58 a seed): get behind it 446, get
  someone clear 42, stand fast 28, draw it off 4. How they were answered was not
  recorded.
- `playloop` only, seeds 714601-714664, 120 days, 128 runs. Before = lead/next
  ae55464812. After = that merged into this branch. The same bot files in both.
- It merges if resident-days over the shared window of each pair (`pairWindow` /
  `pairRd`, as above) are not wholly below zero at 95%, and lost Havens do not
  clearly rise. "Clearly" is a one-sided exact test on the pairs that differ, p
  under 0.05 (5 of 5, or 7 of 8). Every lost Haven is looked at either way.
- Reported, not judged: orders given, by kind; carried out; not carried out, split
  into would run, no way round, fell first, and fight ended; who was hurt or killed
  between taking an order and finishing it; bearer and helper deaths, wins and
  whole-run resident-days.
- **What it can't answer.** 86% of the orders in the 16 were "get behind it". Stand
  fast, draw it off and get clear are reported as counts, and no claim is made for
  them.
- Before the first run: quick and full screens on the after arm; one seed an arm
  with the recorder and without it, the same byte for byte; and one run read for
  every number named above.
- For later, nothing built: somebody who accepts and then bolts does it without a
  word. If the recorder shows that often, the screen should say so at the time.

### Added before the first run (2026-12-25)

- **Bot files, the same in both arms.** Two bot repairs went in after the terms
  above and before any run: fa550b0591 (a bearer who runs tries every side and the
  hall's door; it used to push at one shut side for good) and w9's fa9085a1cd (the
  bot no longer walks back to a held spot over and over). Both change how bots play,
  so nothing here is compared with an older panel.
- **Recorders.** They only read, and are checked byte for byte on seed 714721 in
  each arm before the launch.
- **Helpers still walk back onto warned ground here, in both arms.** Helpers who
  know a blow step out of it and close again in the same turn. The repair is on its
  own branch (agent/w14-warned-ground) and is in neither arm. It could change what
  an order is worth, so these numbers are for the game without it.
- **Leaving early.** Counted on six seeds outside the panel (714721-714726, the arm
  with orders): of 116 party fights the bearer began to run by round 2, at 60% health
  or better, in 5 (4%). All five were among the 36 fights the grid's bot plays, near
  Haven, where it gives no orders at all; none among the 80 played from the card.
  Orders were given in 55 of those 80, 113 in all.
- **So the panel says what orders are worth away from Haven**, not in raids: the bot
  gives none on Haven's own grid.
- **Raids lean easy, in both arms.** A bearer who runs into Haven ends the fight,
  and an ordinary monster chasing it is gone for good. A bot that leaves that way
  makes raids look easier than they should be. The repair is w8's.
- **The lair loop is only partly fixed.** fa9085a1cd cuts the bot's repeat walks to a
  held lair by half to two thirds, not altogether. It is the same in both arms.
  Arrivals at each spot are counted for every run.
- **Known gap, for later:** the grid's bot gives no orders. Nothing about it is
  changed for this panel.

### Standing fast against small blows: prepared fights, terms fixed before they ran

Seed 714658 showed that one word to stand fast cost a helper every strike for the rest
of the fight. fa30eeef18 makes them weigh each blow. The lead's order: no new 64; three
prepared fights instead.

- `stand.js`: a hushwolf that nips (6-10), a murkcap with a big slow blow (16-22), and
  both at once; one helper and three, all at full health; every blow known. The foes
  have four times their usual health, so that a word given early has time to matter.
  With the usual health these fights are over in two or three rounds.
- Seeds 716601-716632, before (f2d14b8a7c) and after (fa30eeef18): 384 fights.
- Read: rounds, helpers fallen, bearer health lost, and beside them won, helper health
  lost, and turns spent standing.
- It merges if helpers fallen and bearer health lost are not clearly worse (95%
  interval, resampled over seeds, not wholly above zero) over the six cells together,
  and in the nipping fights turns spent standing fall and rounds are not clearly more.
- **What it can't say:** the bearer is the fight-choice bot, which steps back for ever
  from a nip it cannot place. That is the bot's limit and is the same in both arms.

**Result (384 fights): it meets its terms, and the nipping case is fixed.** Per fight,
95% interval over seeds.

| | before | after | a fight |
|---|---|---|---|
| Rounds, all six | 3,849 | 3,316 | -2.8 [-3.6, -2.0] |
| Won | 103 | 121 | +0.09 [0.06, 0.12] |
| Bearer deaths | 86 | 69 | -0.09 [-0.12, -0.06] |
| Bearer health lost | 8,836 | 7,308 | -8.0 [-11.0, -4.8] |
| Helpers fallen | 1 | 0 | |
| Helper health lost | 10,984 | 11,365 | +2.0 [-0.8, 4.7] |
| Turns spent standing | 1,485 | 233 | -6.5 [-7.9, -5.2] |

| turns standing / bearer deaths of 32 | before | after |
|---|---|---|
| nips, one helper | 272 / 30 | 25 / 25 |
| nips, three | 427 / 10 | 55 / 3 |
| big slow blow, one | 53 / 0 | 14 / 0 |
| big slow blow, three | 88 / 0 | 57 / 0 |
| both, one | 260 / 31 | 25 / 30 |
| both, three | 385 / 15 | 57 / 11 |

- With one helper against nips they lose more health of their own (+6.9 [2.8, 12.0] a
  fight): they now trade blows instead of standing. None fell.
- The bearer still dies in most fights with one helper: the foe has four times its
  usual health, and the bot steps back for ever. Read the difference, not the level.
- Against the big slow blow alone little changes, as meant.

**The same 192 fights again with the marked-ground fix (2026-12-25).** 4e0320e1a9 (both
branches joined) against 51cf67f200 (a brace ends when they next act; they step off
marked ground before they brace), same seeds and terms, 384 fights.

| | joined | with the fix | a fight |
|---|---|---|---|
| Bearer deaths | 70 | 70 | 0 |
| Helpers fallen | 0 | 0 | 0 |
| Won | 121 | 121 | 0 |
| Rounds | 3,883 | 3,903 | +0.10 [0.00, 0.30] |
| Helper health lost | 7,402 | 7,352 | -0.26 [-0.78, 0.00] |
| Turns spent standing | 216 | 216 | 0 |

- 190 of the 192 are the same to the last number. The two others (both kinds of foe,
  three helpers) are lost either way. So the fewer bearer deaths above (86 to 69) hold
  for this code: 70.
- **What it can't say:** almost nobody here is told to stand on marked ground, so these
  fights show the fix does no harm to standing fast, not what it is worth. That is
  shown by the tests alone.

## The `playloop` 64: result (2026-12-25)

Seeds 714601-714664, before ae55464812, after with the orders. Per run, 95% interval.

| | before | orders | a run |
|---|---|---|---|
| **Resident-days, shared window** | 58,259 | 59,480 | **+19 [-28, 61]** |
| **Lost Havens** | 4 | 5 | 3 only after, 2 only before; p = 0.5 |
| Resident-days, whole run | 66,562 | 68,106 | +24 [-90, 129] |
| Deaths | 244 | 237 | -0.1 [-0.8, 0.6] |
| Helpers fallen in party fights | 53 | 53 | 0 [-0.3, 0.3] |
| Helper health lost | 15,764 | 14,652 | -17 [-54, 18] |
| Bearer deaths, any fight | 2 | 8 | +0.09 [-0.02, 0.28]; five of the eight are one run |
| Runs that sat at the Table and won | 51 | 50 | |

It meets its terms. **No clear harm, and no improvement either: every interval crosses
zero.**

**The wins are the bot's, not a player's.** `playloop` wins 50 or 51 of 64. It knows
things a player does not: it reads each Table seat's price before sitting (the game
prints it only once you sit), it knows how high each kind of door's bar is and how a
run usually climbs, fitted on 550 earlier runs, and it reads what each Table answer
will do. It also sits on the last night if it has not yet. This number says nothing
about how often people win.

**Orders.** 1,652 in 64 runs, in 769 of 1,440 party fights.

| | given | done | not done |
|---|---|---|---|
| get behind it | 1,380 | 916 | 294 the fight ended first, **166 no way round**, 4 other |
| get clear | 151 | 111 | 26 nobody to reach, 14 the fight ended |
| stand fast | 113 | 100 | 13 |
| draw it off | 8 | | counted only |

42 people were hurt between taking an order and doing it (346 health), one killed.

**Next, not built:** 166 times the ally agreed and then found no way round. They should
look at the ground before agreeing and say so if there is no way; and if it changes
after they agreed, say that too. **For later:** the grid's bot gives no orders.

### The five Havens lost in one arm only

Each pair was replayed in both arms (byte for byte the same as the panel) with a line
for every turn, dawn and night. "Split" is the first line that differs.

| seed | lost in | how | first split | an order before it? |
|---|---|---|---|---|
| 714611 | orders | hunger, day 87 | day 23, Hushwolf | **no**: somebody's own part is to get behind it, and the walk round was rebuilt in this arm |
| 714626 | orders | hunger, day 119 | day 35, Callback | three, all on day 15 and all without effect; the split itself is again somebody's own walk round |
| 714658 | orders | fell on day 31-32 to raids; the survivors joined another village, which stood | day 16, Hushwolf | **yes**, one: get behind it, round 1 |
| 714631 | before | hunger, day 120 | day 12, Living Wire | yes, one, that same turn |
| 714662 | before | hunger, day 104 | day 19, Hushwolf | yes, that same turn |

After the split everything drifts: the same people are elsewhere on other days, and
hunger comes 40 to 100 days later. In four of the five nothing ties the loss to an
order beyond that. The fifth is 714658.

**714658.** Eight bearer deaths against two is mostly this run: five, a new bearer each
time. On day 16 one ally was told once to stand fast against a wolf that nips every
round. They stood for every nip and never struck again; the wolf stayed at 27 health
and the bearer died in round 41. That is the fault fixed in fa30eeef18. Two more fell
on days 17 and 18, alone against a Hushwolf, and two on day 84, all with no orders. The
long wolf fights are the bot's own limit. On day 84, 126 rounds in a sealed arena, the card offered a step toward the wolf on 124 of 125 turns and the bot stepped back
120 times. That is fixed on
agent/w14-bot-closes and is in neither arm here.

Files: `playloop-64.jsonl.gz` (each run, with its fights and orders), `readp64.js`,
`splitread.js`.
