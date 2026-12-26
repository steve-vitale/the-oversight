# Why the nofood arm met no closed food card on 9206 under posts3

The question (from the lead): on lead/next d53a245ff0 the nofood arm leaves a
food card to lapse on all of 9206-9210; on posts3 124f031bf9, only on 9208
and 9209.

## Method

cards-probe.js is a read-only preload. At each dusk it records Haven's open
asks (havenAsks: kind and id), the pantry and the roster. cards-run.js makes
the test's own probe call (playloop, 30 days). Both games, both arms (none =
the bot as itself, nofood), seeds 9206, 9207 and 9210. The days below are
game days; the run starts after the landing.

## Food cards open, first and last dusk seen

| seed | game | bot as itself | nofood arm | arm's lapses counted |
|---|---|---|---|---|
| 9206 | lead/next | aqoffer 18; beg 26 | aqoffer 18; beg 23-34 | beg 2 |
| 9206 | posts3 | beg 16-33; aqoffer 18 | aqoffer 18; **aidbeg 20-35; aidoffer 22-35** | none |
| 9207 | lead/next | beg 22-23 | aidoffer 20-40; beg 22-40 | beg 1 |
| 9207 | posts3 | beg 22-39 | aqoffer 18 | none |
| 9210 | lead/next | aqoffer 10 | aqoffer 18-20; aidoffer 20-40 | aqoffer 1 |
| 9210 | posts3 | (relief, link only) | aidoffer 20-42 | none |

Relief, link and putby cards are listed by the probe, but watchFood does not
count them as food cards. Its list is beg, aidbeg, favor, tribute, raiddef,
justice, aidoffer and aqoffer, with an aqoffer counted only if its text names
food.

## What it says

- **9206:** under posts3 the nofood arm did meet food cards: an aid beg and an
  aid offer, open from day 20/22 to the run's end. They never closed, so
  watchFood never counted them as lapses. Its lapse counter counts a card
  only when it disappears unanswered. A card still open when the run stops
  is not counted.
  - On lead/next the same arm met a beg that closed on day 34, counted twice.
  - So a card did come up. It stayed open past the end. Neither "no card
    came" nor "Haven was better fed" is the reason.
  - Hungry person-days in the arm: 77 on posts3 against 60 on lead/next.
    The pantry never read low on either (lowPantryDays 0).
- **9210:** the same pattern. posts3's aid offer is open from day 20 to the
  end. On lead/next an aqoffer closed on day 20, and was counted.
- **9207:** posts3's nofood arm had no beg and no aid offer at all, only one
  aqoffer on day 18 (its text names no food). lead/next's had both. The bot
  as itself on posts3 did get a beg (22-39). Which neighbour begs, and when,
  differs between the two worlds from early on. Nothing traced connects it
  to the post rule beyond the world being drawn differently.

## Reading

- No card is shown to be gated off by posts3. On two of the three seeds a
  food card was offered to the arm and simply had not closed by day 30.
- The test's "left alone" needs a card to close, which depends on how each
  world draws. No fault was found, so the 16 goes ahead.
- The test now walks a fixed seed list (9206-9210, in order) until the arm
  has left a card to close, and fails if none does.
  - lead/next finds one on 9206 (2 lapses); posts3 on 9208 (an aqoffer).
  - Walking takes about 155 s alone on posts3 (two runs side by side per
    seed), past quick's 120 s limit. So the test moves from quick to slow:
    the full run, with the 900 s limit. Its assertions are unchanged.
