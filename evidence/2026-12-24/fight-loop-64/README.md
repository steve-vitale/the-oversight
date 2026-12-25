# One fight loop, wounds and faltering: the 64

## Terms, fixed before any run (the lead's, 2026-12-24)

- Before: the lead's named base, which already has the opening-holds fix. After:
  that base plus the one fight loop, bleeding shown and answered, attackers who
  falter, and people who bleed (agent/w15-loop-people). Walking round each other
  and each giving up alone are NOT in it: they wait for Steve.
- The same bot files in both arms, with the bot that leaves a hunt that is
  killing it (agent/w15-bot-care). The shared driver fix (agent/w14-bot-people)
  goes into both or neither, as the lead says. Both arms are frozen and their hashes written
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
