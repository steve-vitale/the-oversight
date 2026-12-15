# A monster's place is its board (2026-12-15)

> Superseded the same day by `place-encounter.md`: Steve called the board before a fight "two games glued together". The moves stay; the board does not.

Steve, verbatim (chat, 2026-12-15), after the standoff card of 58d8ab256f:

> "But the highbeam deer fight was one where you had to run strafe and listen
> to audio clues for the charge up in order to survive. If you let a beam hit
> you full force it was deadly. And I know there are authored encounters but
> the way we allow access to those, nobody will risk trying a bunch of stuff
> out that will fail or is unclear to use against a monster. Need another way
> to express those alternatives to fighting."

## What was wrong with the card

The play-loop place screen is a picture. The classic game already had a
played encounter on each place's 9x9 grid: the monster's stance machine
(`monsterTurn`) answers every step you take — a grazing deer notices you
at 5 squares, freezes, warns you within 4, and fights after two more
turns; backing off past 4 resets the warning; breaking its line of sight
behind trees makes it lose your trail; a hungry one closes on you. The new
look had dropped that grid, and the standoff card replaced it with five
options whose outcomes were rolled in secret. That is the "unclear, will
fail" access Steve describes.

## What it is now

A place with a monster on it (one you could know is there: not lurking,
not running from you) shows that place's board in the new look instead of
the picture: the classic grid with the fight skin, so it is the same board
the fight then plays on.

- **Header pill** says where its attention is, from its own stance and
  line of sight: *Hasn't seen you*, *Can't see you* (amber: you are
  unseen), *Warning you off*, *Watching you*, *Coming for you* (coral),
  *Knows you're here* (it froze at you, you backed off past its ground).
- **Lit squares**: tap one to step. Each step is a turn for the monster
  (microMove → monsterTurn), so every move is answered on the board.
- **The bar** says, before you press, what each choice will do. No odds:
  - *Strike first — It moves second* while it is unseen (has not noticed
    you, or cannot see you from behind cover). Otherwise *Fight — It knows
    you are here*.
  - *Go on* / *Head home*: free while unseen (*It hasn't seen you*, *It
    can't see you*, *It keeps to its ground*). Once it is watching you:
    disabled until you stand at the edge of the clearing (*Reach the edge
    first*); at the edge, *Slip out at the edge*, unless it is close enough
    to cut you off (outlined coral, *Close enough to cut you off*: pressing
    it starts the fight). How close is too close: a monster that keeps to
    its ground reaches the square next to you, one that follows reaches
    two; one square more if it is faster than you, one less if you are
    faster.
- **The place's own actions** (Examine, Forage, Gather…) stay under the
  bar. They take time, and time is the monster's turn, so doing them next
  to a warning deer brings the fight, visibly, not by a hidden roll.
- **Skills**: quiet movement (Soft Step / Stalk) lets you one square closer
  before a grazing monster looks up (notice at 4 instead of 5). Speed sets
  the cut-off reach above.
- **Sound**: a territorial monster's warning now plays its notice or aggro
  voice (the deer: `gallowdeerAim`, the headlights powering on), so you
  hear it lock on before it comes. A curious monster turning hungry plays
  its aggro voice. The deer's warning line is no longer said twice.
- The fight starts where you stood on the board: walking up to the deer
  put Luigi beside it and the fight opened on the antlers.

Removed: the standoff card, the hidden rolls on actions and on leaving,
*Make yourself loud*, *Throw it food*, *Watch it*, and `standoff.json`.

## The fight itself (Steve's first point)

Unchanged, and checked in the new look: in a live deer fight the recorded
sound calls were `gallowdeerAim` when it locked on, `telegraph` and the
charge file through the windup, and `beamSweep` on every firing tick.
Strafing is tapping a lit square up to your speed away. One full beam
took Lena from 50 to 21 and killed her the next tick (t03; my bot
strafed one square at a time). The beam is as deadly as designed.

## Proof

- `node scripts/test-standoff.js` 7 / 42 / 101: 25/25 each, on the real
  engine (awareness from stance and sight; refused leave walks and charges
  nothing; edge slip-out walks the leg; cut-off starts the fight with
  nothing charged; the hushwolf's reach past the deer's; first strike only
  unseen; the deer notices at 5, warns within 4, once, and the
  `gallowdeerAim` voice plays; Soft Step: no notice at 5, notice at 4).
- Failing controls: removing the journeyLeg `watched` refusal fails 1
  check; hardwiring notice at 5 fails the Soft Step check; removing the
  warning voice fails the lock-on check.
- Browser, Playwright 390x844 and 390x736, trusted clicks on the lit
  squares and the bar (sheet: `board-sheet.png`):
  - t01: the deer from the earlier save, its board, behind trees: *Can't
    see you*.
  - t04 (prepared: deer placed 6 squares off in sight): *Hasn't seen
    you*; t05 walked up: noticed at 5, *Warning you off*, Head home
    disabled *Reach the edge first*.
  - t06: backed off; past the trees it read *Can't see you*, then lost
    the trail and left the place ("You hold still behind cover…").
  - t07/t08 (prepared: warned deer 3 squares off, Luigi on the edge):
    *Slip out at the edge*, pressed, walked home.
  - t09/t10 (prepared: warned deer beside him on the edge): Head home
    outlined coral *Close enough to cut you off*; pressed; the fight.
  - t11: Run for it from that fight, escaped home.
  - t02: an unprepared walk-in on the first save: the fight opened beside
    the deer, antlers first.
  - t12: the board at 390x736: the document is 736 tall, nothing scrolls.
- Quick check: 430 passed, 5 failed (the same five that fail on the base
  commit).

## Seen, not changed (for Steve)

- The "Who you are now" sheet after a death still says "no class
  recognised yet" and "Tracks: no levels yet".
- The board's message box is the classic one: it can show a bookkeeping
  line ("Travel 1 tile to grove.") and a fleeing animal's line can push
  the monster's warning out of view. The header pill carries the state.
- A monster that loses your trail behind cover is removed from the world
  (classic `monsterTurn`, `lostSight > 6`), not moved to a neighbouring
  place.
- The notice distance for quiet movers (5 → 4) and the warning voice also
  run in the classic view and in sims: a small survival lever.
