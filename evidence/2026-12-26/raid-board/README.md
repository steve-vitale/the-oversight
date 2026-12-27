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
