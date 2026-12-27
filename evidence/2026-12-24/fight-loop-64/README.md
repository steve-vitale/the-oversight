# One fight loop, wounds and faltering: the 64

**It passed, and it has two limits.** It says little about fights with people: they came about
once in three runs for one bot and once in twelve for the other, and two or more attackers
four times in all 256. And it cannot rule out a loss of about 4% (capable) or 7% (playloop)
of a run's resident-days. The result is at the end; the terms below were fixed first.

## Terms, fixed before any run (the lead's, 2026-12-24)

- Before: the lead's named base, which already has the opening-holds fix. After:
  that base plus the one fight loop, bleeding shown and answered, attackers who
  falter, and people who bleed (agent/w15-loop-people). Walking round each other
  and each giving up alone are NOT in it: they wait for Steve.
- The same bot files in both arms, with the bot that leaves a hunt that is
  killing it (agent/w15-bot-care). The shared driver fix (agent/w14-bot-people)
  goes into both or neither, as the lead says: w14's checks came back clean, so it is in
  BOTH. Both arms are frozen and their hashes written
  here before the first run.
- `capable` and `playloop`, seeds 84402-84465, 120 days, varied landing, 256
  runs. 84401 ran early on another part alone, was not looked at, and is left out.
- Deciding: (1) resident-days over the shared window of each pair, by goals-eval's
  own `pairWindow`/`pairRd`; (2) lost Havens. Mean paired difference a run, 95%
  interval from resampling seeds.
- It passes unless, in either bot, the resident-days interval is wholly below
  zero, or the lost-Havens interval is wholly above it.
- If it shows harm, it is split by part before anything is changed, and goes to
  Steve with the numbers. Nothing is tuned on these seeds.
- Printed beside it, not deciding: bearers down by cause, whole-run resident-days,
  Table wins, people dead, fights with monsters, people and strangers.
- Two deciding numbers in two bots is four chances of a false alarm at about 1 in
  40 each: a lone narrow miss is reported as that, and still stops it.

`hook.js` only watches; `read.js` prints the numbers.

## The arms

- After: agent/w15-64-after, the loop branch 4203272e8c with bot-care. Full quick
  on it: 743 passed, 5 failed, four of them stale proofs and the fifth a timeout
  that passes alone (occupation-panels, 25 of 25).
- Before: agent/w15-64-before, the base 9714f30663 with bot-care. It has NO quick of
  its own. That is acceptable because nothing in it is new: the base was checked by
  the lead, the bot files had their own quick (e558c1afcf), and the only file
  put there by hand is the other arm's copy of the bot, whose one extra line
  answers a choice this arm's card never offers.
- The bot, driver, probe and harness files are the same in both arms, byte for byte.
- `hook.js` also counts fights where two or more people or strangers come for you.
- Added to both after that: a merge of the driver fix, c31ea77299. It touches three
  test files and no game code. On each arm after it: test-bot-people 16 of 16,
  fightopen-census 19 of 19, party-disengage 17 of 17. Neither arm had a new full quick.
- Hashes, written before the first run: before eebf26eb0dba0572a6300a79790cca659361409e,
  after a6f57ebe5df7e2d88d535eab191720af2a8e542c.

## Result (read once, 2026-12-25, all 256 runs, none failed)

**It passes by its terms**: in neither bot is the resident-days interval wholly below zero
or the lost-Havens interval wholly above it.

| after minus before, a run | capable | playloop |
|---|---|---|
| resident-days, shared window | +12.1 [-47.6, 74.8] | -17.8 [-66.3, 29.8] |
| lost Havens | 8 -> 6: -0.03 [-0.14, 0.08] | 5 -> 5: 0.00 [-0.06, 0.06] |

Beside it, not deciding:

| before -> after | capable | playloop |
|---|---|---|
| whole-run resident-days | 72678 -> 72981 | 64302 -> 66177 |
| Table wins | 18 -> 22 | 55 -> 55 |
| people dead | 134 -> 134 | 226 -> 234 |
| bearers down | 44 -> 41 | 9 -> 8 |
| of those, in monster fights in the wild or arena | 30 -> 29 | 5 -> 4 |
| fights with monsters | 2127 -> 2141 | 1251 -> 1342 |
| fights with people | 21 -> 20 | 7 -> 4 |
| fights with strangers | 28 -> 39 | 141 -> 152 |
| two or more came for you | 1 -> 2 | 0 -> 1 |

What it does not say:

- **Little about fights with people.** They came about once in three runs for one bot and
  once in twelve for the other, and two or more attackers four times in 256 runs. The
  changes to how people falter, bleed and come at you together were hardly played here. The
  people set (people-16) and the drills are what speak to those.
- It does not show no harm: the intervals still allow a loss of about 48 and 66
  resident-days a run, some 4 and 7 in a hundred of what a run has.
- Nothing was split by part, because nothing met the terms for harm.

`runs.json.gz` is every run's own summary.
