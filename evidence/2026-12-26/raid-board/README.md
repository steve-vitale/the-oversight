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

## The paired 16: terms, written before any of these runs

- Arms: `base` = the parent (ce6563abc9: people join + sent-away fix), `board` = this change.
  One frozen tree; the base arm reads its own copies of the files that differ.
- Bots: capable and playloop, 125 days, SIM_LANDING=varied, seeds 90401-90416, one run each. 64 runs.
- One rule for a raid, the same for both bots and both arms, only when the bearer is at Haven:
  fight with 60 health or more, two or more free to come, and with the bearer at least as many
  as the band; else hold if the line the card counts is as many; else pay. It replaces playloop's
  own answer, and gives capable one. It is there to make fights happen, not to play well, so
  neither arm's level is the usual bot's.
- Read once, when all 64 are in. In this order:
  1. Exposure: raids that came, how each was answered, fights in each arm. Under 10 fights in the
     board arm for a bot, that bot's row says nothing about raid fights, whatever it reads.
  2. What a fight did: how it ended, rounds, the bearer's health before and after, bearers who died
     in one, Haven's dead and hurt, theirs dead, run and given up, food lost.
  3. Clear harm: the paired 95% interval (board minus base) wholly on the bad side for
     resident-days or lost Havens. That stops it; anything else does not, by itself.
  4. Wins, told either way, never a verdict.
- Any fight that never ends, or is settled twice or not at all, is a fault and stops it.

The runs have not been started. Two pilots on seed 90301 (one a bot, outside the terms) met no
village raid at all, and an older note (OPEN-QUESTIONS, w8) says a hale Haven is not raided by
neighbours. Under these terms the 16 would most likely have nothing to read.
