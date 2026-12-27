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

## Read once, after the last run

All 256 runs finished, none crashed, no counter reported an error. **By the terms
it merges.** No guard is wholly on the bad side. The size question for playloop is
still open.

| 64 pairs each, before -> after | capable | playloop |
|---|---|---|
| resident-days on shared days | +1.1% [-3.2, +5.1] | -2.7% [-9.8, +4.8] |
| lost Havens | 0 -> 1, +1.6 points [0.0, +4.7] | 2 -> 5, +4.7 points [-1.6, +10.9] |
| residents, day 30 | 9.48 -> 9.53 (64 pairs) | 11.14 -> 10.98 (64) |
| residents, day 60 | 8.84 -> 9.03 (64) | 12.88 -> 13.02 (43) |
| residents, day 90 | 11.09 -> 11.53 (55) | 17.67 -> 11.78 (9), change -5.9 [-14.0, +1.1] |
| whole-run resident-days | 55,417 -> 55,562 | 54,781 -> 56,515 |
| deaths | 88 -> 70 | 224 -> 239 |
| wins | 2 -> 7 | 47 -> 45 |

**Lost Havens are the thing to watch.** Across both bots 2 became 6. Five seeds
lost Haven only after, one only before, one in both. That split comes up about one
time in five by chance (two-sided, 6 seeds), so it is neither shown nor ruled out.
All eight lost runs ended the same way: the shared pantry ended three nights
running empty and people left. 87515 capable was gone on day 8, and there the gifts
people drew on the first days already differ. The others went between days 31 and
122, with 7 to 27 people at home. No cause in these changes was found, and none was
traced step by step.

**Playloop on day 90 rests on 9 pairs.** Runs that won are out and each lost Haven
counts as nobody, so a few lost Havens make most of that figure.

**What each change did, deciding nothing**

- Roads: 246 villagers took Cornucopia to depth 2 and 178 to depth 3 (median days
  34 and 47); 9 and 4 for Adrenaline Control, 2 and 0 for Adrenaline Surge, 22 and 2
  for Rally Aura. Before, none did. The bearer reached Cornucopia's depth 3 in 45
  runs of the 59 where they held it, against 10 of 46 before.
  Harvest Table 15 (6 before), Night Eyes 7 (7). Iron Stomach, Battlefield Grace,
  Lifeline, Beast Calm and most others are still reached by almost nobody. The day
  of the first lesson was not recorded in these runs.
- Cornucopia, food it added, before any spoiled. Depth itself changes only garden
  beds; people who reach depth 3 have also gathered longer:

| kcal per day held, by depth | 1 | 2 | 3 | all of it per resident-day |
|---|---|---|---|---|
| capable, bearer | 136 | 299 | 1,421 | 13 |
| capable, villagers | 187 | 904 | 2,740 | 197 |
| playloop, bearer | 531 | 1,812 | 9,021 | 293 |
| playloop, villagers | 205 | 854 | 2,612 | 325 |

- Compost King: 109 pieces buried in capable and 236 in playloop, in 24 and 26 of 64
  runs. It gave back about 11,000 and 7,200 kcal a piece so far, 21 and 30 kcal per
  resident-day. Fed ground stays better for good, so a piece keeps paying.
- Eyes in the Back: 25 and 60 nights alone, 15 energy each.
- Dowsing and the Translator: villagers held them 1,261 and 4,615 days in capable
  and used them 70 and 52 times; 1,962 and 5,855 days in playloop, 147 and 116 times.

The roads and the empty gifts were measured together, not one by one: this 64 can't
say which of them moved anything.

## The trace of the lost Havens: rule written before looking

By the lead's decision (an agent decision) it waits for a trace, though it passed the
registered rule. Seven seeds, both arms: capable 87515; playloop 87511, 87536, 87552
and 87553 (lost only after), 87530 (lost only before), 87543 (lost in both). Each run
is run again with read-only counters and must give the same result file.

- **For each:** the first day the arms differ and what differed; food in and out of
  the shared pantry on each of the ten days before the first empty night of the last
  streak, by cause; and what the pantry would have held without the new charges and
  the burying.
- **"Took the pantry to empty" means:** give back all the food the new charges and the
  burying took from that window's first day on, let it fill every missed meal first,
  and something is still left at the end of any of the three empty nights. Nothing
  given back is assumed to spoil, which leans against the change.
- **Outcome.** In none of the five new losses: it merges, and lost Havens stay on the
  watch list. In one: the lead decides. In two or more: it does not merge as it is, and
  the fix goes through what people choose when Haven is short, not a smaller number.
- Shown apart, deciding nothing: the gift draw, nights of rest lost to Eyes in the
  Back, food not gathered, more mouths, and all the rest.
- Also shown: whether Compost King ever buried food that could still be eaten.

## The trace, read

All fourteen runs gave the same result file as in the 64. **By the rule written above
it merges: in none of the five new losses did the new charges or the burying take the
pantry to empty.**

| Seed | Lost | First empty night of the last streak | New charges in the window | Buried | Missed meals in the window |
|---|---|---|---|---|---|
| capable 87515 | after | 7 | 0 kcal | 0 | 37,100 kcal |
| playloop 87511 | after | 121 | 100 | 0 | 46,200 |
| playloop 87536 | after | 47 | 0 | 0 | 85,700 |
| playloop 87552 | after | 65 | 1,000 | 0 | 35,300 |
| playloop 87553 | after | 77 | 0 | 0 | 146,300 |
| playloop 87543 | both | 31 before, 30 after | 0 | 0 | 33,900 and 66,300 |
| playloop 87530 | before | 68 | 0 | 0 | 105,800 |

Given back, those charges would not have filled one night's missing meals. Nobody
lost rest to Eyes in the Back in any run lost after.

**What did differ first is who holds which gift.** In all six runs lost after, one or
two people hold Beast Calm from day 2 where before they held Green Whisper, Bloodhound,
Iron Stomach or Night Eyes. That swap happens in 53 of the 64 landings, so six of six
proves nothing by itself. It comes from this work: what keeps a beast from noticing
you is now known to work for a villager, so they weigh Beast Calm as a gift they can
use. By day 3 it is held by 131 people instead of 38, Bloodhound by 61 instead of 114,
Iron Stomach by 93 instead of 118 (64 landings).

Food foraged per resident-day, mean change per run: capable -133 kcal [-222, -50],
playloop -9 [-168, +144]. Hunting and fishing show no clear change. This was looked at
after the trace, not named beforehand, and it doesn't show the gift draw caused it.

**In the days before the end** little came in. By seed:
- 87515: before, hunting brought 29,000 to 43,000 kcal on five of the first seven days.
  After, it never brought more than 4,900 in a day, and Haven was gone on day 8.
- 87536: hungry from day 37, 1,900 to 7,200 foraged a day for 8 or 9 people, and 8,500
  kcal paid in tribute over the last twelve days.
- 87552: 2,400 to 8,200 foraged a day for 10 or 11 people, and no big hunt.
- 87553: 27 to 30 people needing about 50,000 a day; two poor days emptied it.
- 87511: 21 people living from one big kill to the next, then three days without one.

## Compost King and hungry nights

It can only bury food that has already spoiled, which nobody at Haven eats. The
bearer's is picked by `rotToBury`, which takes nothing `isSpoiled` calls good. A
villager's comes from the heap that the nightly clearing of spoiled food fills, never
from the pantry. `test-compost-rot.js` holds both, and the mutant `compost-good-meal`
breaks it. Watched in play as well:

Three runs of the 64 were watched to the end with nothing in them changed (capable 87552,
playloop 87534 and 87548): 11, 24 and 14 pieces buried, none of them edible, and no pantry
food moved. **None of those buryings fell on a night with an empty pantry**, so play has not
shown that case; the test carries it. A fourth run (playloop 87549) is not counted: the
watching script changed how it went. Run again without that script it gives the 64's result
byte for byte, so the game repeats and the script was at fault.

## Joined with lead/next 02df426447

Asked foraging there now pays as a trip of the person's own, on one patch a day, where
it used to work two to four patches each part of a day. So Compost King's villagers
will bury fewer pieces than in this 64. That has not been measured.

## What is not settled

- The swap of gifts is in 53 of the 64 landings, so it is shown to go with the losses in
  neither direction.
- The batch's goals-eval is the first measure of the joined tree. No 64 has run on it.
- The errand mix moved (`test-person-trust-20261108.js`, re-pinned with its table). Read in
  the code, not measured: no errand is weighed by a gift directly. A person steers away from
  ground where they had a fight in the last six days (`placeDanger`, villager-brain.js), and
  a beast that Beast Calm lets them slip past is not a fight and leaves no such mark. So the
  gift can work through the person that way. It isn't shown to be the cause: going back to
  hunt needs the same fight memory, and hunting trips rose as well.
- The gift a person hopes for next also steers them: hoping for a field gift adds a reason to
  forage (`villagerNeedTrack`, villager-objectives.js).
- Fewer trips to eat, 234 to 214, with the gift choices on or off. The one part of the join
  that touches hunger by day is that a gift which does nothing for a villager no longer burns
  food; what a gift burns is added to their hunger, and past 55 they go and eat. Eyes in the
  Back takes rest, not food. Named by reading; no panel switched it off alone.
