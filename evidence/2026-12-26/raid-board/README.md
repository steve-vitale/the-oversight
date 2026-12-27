# A raid you answer with a fight is fought on the board (w15, 2026-12-26) [needs-eyes]

The lead's order, not Steve's. "Fight them" on the raid card used to send up to four of
Haven's people out one at a time while the bearer watched. At Haven it is now a fight on
the board (src/js/raidFight.js): the bearer, whoever travels with them and the same four,
against everyone who came, with their champion, leader and bold, at the numbers the line
fight already used (migration.json raids.raider). Pay and hold are untouched. So is a raid
answered while the bearer is away. If the bearer runs or falls, the line finishes it with
whoever is still up, wounds kept, and the raid is settled by the same function.

Proof: scripts/godpath/test-raid-board.js (two failing controls, nine mutants, all killed);
scripts/phone-raid-browser.js (trusted touch at 390x736 and 390x844, card to ending, and a
Continue in the middle). Shots: shots/.

## Prepared raids: the board against the line

prepared.js: the same Haven of twelve, everybody whole, seed 90501, the first adults of each
neighbour as the band. The bearer is bare-handed and walks straight at the nearest raider.

| Band | Way | Raids | Line broke | Bearer died | Haven dead | Theirs dead / ran / gave up | Median rounds (most) |
|---|---|---|---|---|---|---|---|
| 3 | board | 40 | 0 | 0 | 0 | 52 / 32 / 36 | 9 (18) |
| 4 | board | 40 | 0 | 0 | 0 | 48 / 81 / 31 | 11 (17) |
| 5 | board | 40 | 15 | 21 | 4 | 73 / 77 / 10 | 9 (15) |
| 8 | board | 40 | 30 | 38 | 0 | 130 / 40 / 1 | 6 (10) |
| 3 | line | 20 | 0 | cannot | 5 | 54 / 0 / 0 | |
| 4 | line | 20 | 0 | cannot | 0 | 80 / 0 / 0 | |
| 5 | line | 20 | 0 | cannot | 0 | 100 / 0 / 0 | |
| 8 | line | 20 | 0 | cannot | 0 | 160 / 0 / 0 | |

Every one was settled once. The line fight never lost and nearly always killed every raider;
on the board, being outnumbered matters. The bearer here is the worst case: no weapon, no
running, no kiting, no ability.

Outnumbered eight to four being deadly is by design (the lead: "a fight, a hard one"). The card
says how many came before you choose.

## The paired 16, prepared raids: terms, written before any of these runs

A neighbour does not raid a hale Haven (OPEN-QUESTIONS, w8), and two pilots on seed 90301 met no
village raid. So the raids here are PREPARED, the same in both arms (the lead's choice, 2026-12-27).
These runs say what a raid does to a run; they say nothing about how often one comes.

- Arms: `base` = the parent (ce6563abc9: people join + sent-away fix), `board` = this change.
  One frozen tree; the base arm reads its own copies of the files that differ.
- Bots: capable and playloop, 125 days, SIM_LANDING=varied, seeds 90401-90416, one run each. 64 runs.
- The raids (hook7.js stage): on or after days 30, 50, 75 and 100, bands of 3, 4, 5 and 8, from the
  nearest neighbour that has that many adults: champion, leader, then the rest in roster order.
  A champion the village names but has no roster line for still leads and counts as one of the band.
  (Two pilots, seed 90301: on day 25 the bots get no turn between that dawn and the next, so the
  first raid, first set for day 25, went unanswered in all four runs. It moved to day 30.)
  Each waits up to 10 days for a day that starts with the bearer at Haven, then comes anyway. The
  game's own function stages it, so the demand, the message and the card are the game's.
- The bots' answer (hook7.js rule), one rule for both bots and both arms, from what the card and the
  people at home show, only when the bearer is at Haven: fight with 60 health or more, two or more
  free to come, and with the bearer at least as many as the band; else hold if Haven's line is as many
  as the band; else pay. It replaces playloop's own answer and gives capable one. Neither arm's level
  is the usual bot's.
- Read once, when all 64 are in (readr.js), in this order:
  1. Exposure: raids, and give / hold / fight per arm and band size. Under 10 board fights for a bot,
     that bot's row says nothing about them.
  2. The fights: ending, rounds, bearer health, bearers who died, Haven's dead and hurt, theirs dead,
     run and given up, food.
  3. Resident-days from the first raid on, and over the whole shared window.
  4. Clear harm: the paired 95% interval (board minus base) wholly on the bad side for resident-days
     (whole window) or lost Havens. That stops it; nothing else does by itself.
  5. Wins, told either way, never a verdict.
- A fight that never ends, or is settled twice or not at all, is a fault and stops it.

## Read once, first time (2026-12-27): no clear harm, and a fault in how four fights in ten ended

All 64 runs in, no errors, every fight settled once. Reader output: `raid16-read-1.txt.gz`.

| | capable base / board | playloop base / board |
|---|---|---|
| raids (prepared) | 64 (61) / 62 (60) | 57 (57) / 61 (61) |
| fight, hold, give | 49, 4, 4 / 49, 1, 2 | 35, 0, 0 / 39, 0, 1 |
| nobody there to answer | 13 / 10 | 24 / 21 |
| fights fought | 43 by the line / 49 on the board | 33 / 39 |
| bearers who died in one | 0 / 0 | 0 / 0 |
| Haven's dead, hurt | 0, 124 of 340 / 0, 88 of 374 | 0, 106 of 280 / 0, 97 of 330 |
| theirs dead, ran, gave up | not recorded / 114, 14, 11 of 234 | not recorded / 65, 10, 9 of 178 |
| resident-days from the first raid | -20 [-88, 48] | -19 [-75, 36] |
| resident-days, whole window | -20 [-88, 48] | -23 [-79, 33] |
| lost Havens | 5 to 6, 0.06 [-0.35, 0.47] | 0 to 0 |
| wins | 10 to 10 | 15 to 16 |

- **The fault.** 35 of the 88 board fights ended "calmed". That is Calm, a breath for quieting animals: it did
  not know a raider for a person, and on a coin it sent the whole band home, eight at a time. The
  ability's own words already say it does nothing to a person. It is refused now, before the turn is
  spent (`calm-sends-a-raid-home`).
- So this reading does not stand for the change: it judged a board where many raids were waved away. The board
  arm runs again on the same seeds with the fix; the base arm's line fight has no Calm in it and is kept.
  Same terms, same hook and reader. The second reading is the one that counts; this one stays here.
- These bots only fight when they are at least as many as the band, so this says nothing about a raid fought
  short-handed. The prepared-raid grid above does.

## Read once, second time, with the Calm fix (2026-12-27): no clear harm. This is the one that counts

The board arm is 32 new runs on the same seeds (5b3e5fb8a0); the base arm is the first reading's. No errors,
every fight settled once. Reader output: `raid16-read-2.txt.gz`.

| | capable base / board | playloop base / board |
|---|---|---|
| raids (prepared) | 64 (61) / 63 (60) | 57 (57) / 58 (58) |
| fight, hold, give | 49, 4, 4 / 50, 1, 2 | 35, 0, 0 / 38, 0, 1 |
| nobody there to answer | 13 / 10 | 24 / 19 |
| board fights: driven off / you ran and the line finished it | 33 / 17 | 26 / 12 |
| rounds, middle and most | 3, 7 | 5, 11 |
| bearers who died in one | 0 / 0 | 0 / 0 |
| Haven's dead, hurt | 0, 124 of 340 / 0, 108 of 386 | 0, 106 of 280 / 0, 113 of 323 |
| theirs dead, ran, gave up | not recorded / 148, 21, 20 of 241 | not recorded / 97, 18, 20 of 176 |
| resident-days from the first raid | -13 [-81, 54] | -7 [-41, 26] |
| resident-days, whole window | -13 [-81, 54] | -10 [-44, 23] |
| lost Havens | 5 to 7, 0.13 [-0.30, 0.55] | 0 to 0 |
| wins | 10 to 8 | 15 to 16 |

- No clear harm in either bot, so nothing stops it. No fight ended "calmed".
- **To be told plainly:** three in five of a raiding band die on the board (245 of 417), each a death in the
  neighbour's village. The hook did not write down the band's dead in the line fight, so whether that is more than before is
  not known from these runs (the reader prints 0 there; it means not recorded).
- The bearer hardly bleeds. With the bots' rule, Haven always has at least as many as the band, and the
  hurt falls on the residents. Fought short-handed it is another matter: the prepared grid above.
- 11 of playloop's fights cost Haven's stores 1,500 to 3,200 kcal, 27,000 in all: not looked into. A likely
  reading is powers paid for in food.
