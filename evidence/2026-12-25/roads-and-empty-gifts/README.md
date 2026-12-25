# The roads and the empty gifts, joined for one 64 (w6, 2026-12-25)

Two pieces of work, each with a clean 16 of its own: sixteen gifts that can grow
by being used (evidence/2026-12-25/gift-roads) and gifts that did nothing for a
villager, with Compost King and Eyes in the Back made true
(evidence/2026-12-25/empty-gifts). **They were joined into one arm after both 16s
were read,** by the lead's decision: the question is whether they can go in, and
one 64 answers it at half the cost. It replaces the separate 64 registered in each
of those files. Neither of those was started.

## Terms, written before the first run

- **Arms, same seeds:** `jb` = 5ce1be920d, which is batch 1 on the lead's base
  12b2eed1e9, and `jc` = ad7553a74f, the same with the roads and the empty gifts.
- **Seeds 87501-87564**, capable and playloop, 90 days, varied landing: 256 runs.
  None of these seeds has been run. Neither 16 is pooled in.
- **It merges unless**, in either bot, resident-days over the days both runs lived
  are wholly below zero, or lost Havens clearly rise: a 95% interval over seeds
  wholly on the bad side. If it shows clear harm the two are split again and
  measured apart to find which one did it.
- **Playloop's size is the thing to look at.** The empty-gifts 16 leaned down on
  it. It is read on the days both runs lived, and as residents at Haven on days
  30, 60 and 90, so that runs which won early don't blur it. At each of those days
  only pairs where both runs were still going, or had lost their Haven, count; a
  lost Haven counts as nobody. How many pairs that leaves is said each time.
- **Watched, and not guards:** whole-run resident-days, wins, deaths, fights away
  that ended in a death, and every run that ended early, by cause and arm.
- **Each change keeps its own count, deciding nothing:**
  - Roads: who had a first lesson, and depths 2 and 3, by gift and day, bearer and
    villagers apart.
  - The food Cornucopia adds per resident-day, by the holder's depth and by where
    it came from. Known from the code already: depth changes only the garden beds.
  - Compost King: pieces buried, food given back per day for the bearer and per
    resident-day.
  - Eyes in the Back: nights alone, energy lost. Dowsing and the Translator: days
    held, times used. Days villagers hold a gift that is still empty.
- **What it can't tell:** which of the two moved a guard, if one moves.
- If an interval still spans zero, the size question is still open and this file
  will say so.
- The counters are proved to change nothing, for both bots, before the first run.
  Read once, after the last run. A run that crashes is run once more on its seed;
  if it crashes again its pair is dropped and named. Nothing is tuned on it.
- The bots are the ones both 16s used. The mend for swinging at a foe that has
  fled (agent/w6-bot-fled) is in neither arm.
