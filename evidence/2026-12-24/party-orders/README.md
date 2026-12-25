# Asking one of the party in a fight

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
