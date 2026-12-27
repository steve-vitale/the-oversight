# Purify on water: terms of the 16 (w6, 2026-12-27)

Written and committed before any run. **The fault:** Purify's card promised clean
water at its second and third depths, and neither did anything. **The change:**
one use a day, for one price of a use, clears everything in its reach. First
depth: themselves. Second: someone beside them, and the creek water carried.
Third: a cartload (60 litres) of the creek water in Haven's cistern, and what it
clears cannot take hold again before dawn. Villagers do it unasked and learn
from the gut rot it prevented. The hearth boils first; the gift goes into the
cistern only for water Haven would drink that night and cannot boil.

- **Arms, same seeds and same bots:** `pw0` = ef55b03e75 (lead/next) and `pw1` =
  c520987bb9, which differs from it only by this change. **Seeds 90821-90836,**
  capable and playloop, 130 played days, varied landing: 64 runs. The lead named
  the seeds; none has been run.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **Did it reach play:** uses a run, by the bearer and by villagers, split into
  a person, bottles, a cup and the cistern; lessons from gut rot prevented; how
  many hold it, and how many reach the second and third depth.
- **What it saved and what it cost:** litres of creek water made safe, beside
  the litres the hearth boiled and the wood that took; the wood those cleared
  litres would have needed (six litres a log); the food the uses burned; nights
  anyone drank creek water, and gut rot, in both arms.
- **Does boiling stop mattering?** If, in any run where someone reaches the third
  depth, the gift clears more than the hearth boils after that day, it goes on
  the broken-builds list for Steve, unweakened.
- **What I expect:** few uses. Haven drinks creek water only when it is short of
  wood, and a person near sickness from it is rarer still, so I expect hardly
  anyone to reach the third depth by water alone. If so, that is the finding.
- **Also:** food per resident-day, deaths by cause, wins with their day.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.

## Result (read once, 2026-12-27)

64 of 64 runs finished, none crashed. **It passes the stop rule. The new depths
were never reached, so the 16 says nothing about them in play.** `pw1` minus
`pw0`, a run:

| | capable | playloop |
|---|---|---|
| resident-days over shared days, % | +3.42 [-0.62, 11.67] | +0.03 [0.00, 0.08] |
| lost Havens | 2 and 1 | 0 and 0 |
| wins | 5 and 6 | 15 and 15 |
| deaths | -0.25 [-0.56, 0.00] | -0.13 [-0.38, 0.00] |
| kcal eaten per resident-day | -35 [-97, 1] | +5 [-7, 22] |
| nights with no fire, count | +4.50 [0.00, 10.38] | +0.31 [-0.13, 1.00] |

The differences come from 8 of the 32 pairs, all of them after somebody's first
cleared cup; the other 24 match on every count here. Two pairs end
differently, both capable: 90828 is lost in the old arm and not in the new, and
90829 is won in the new. The saved Haven's longer life also adds fireless nights.
Two runs are not evidence that the gift saves Havens.

**What Purify did, all runs together:**

| | capable | playloop |
|---|---|---|
| villagers holding it at the end | 32 | 31 |
| gut rot cleared from the holder | 22, in 4 runs | 6, in 4 runs |
| food that burned, kcal | 1,756 | 468 |
| lessons | 22 | 6 |
| most lessons for a run (all its holders) | 12 | 3 |
| villagers at the second or third depth | 0 | 0 |
| cistern, bottles, someone beside them | 0 | 0 |
| presses by the bearer | 0 (held in 2 runs) | 0 (held in 1) |
| creek water the hearth boiled, litres | 31,898 | 49,352 |
| wood that took, logs | 5,061 | 6,758 |

It cleared no water in the cistern, so it saved no wood, and boiling matters as
much as it did. It is not on the broken-builds list.

**Why nobody gets there.** The second depth takes six lessons. A lesson is one
gut rot prevented, and a person drinking creek water every night comes to that
point about once in ten nights. Holders drank creek water on 123 person-nights
in the driest run (90823) and got 12 lessons between two of them.

## After the read: the bearer's creek water (the lead's call, 2026-12-27)

The 16 measured a gift whose first depth cleared creek water from a villager and
not from the bearer. That is now the same for both. On the day creek water makes
the bearer sick, the press takes it out and gives back the health it took, for
one price; at the second depth it does the same for someone beside them who fell
sick from it overnight. Works water is still never cleared.

- Proof: scripts/godpath/test-purify-water.js, 46 checks, each with its control;
  five new mutants (`purify-bearer-creek-*`, `purify-beside-creek-unread`), all killed.
- On a phone (`screen/`, prepared scene, real taps, 390x736 and 390x844): drink
  the cistern's creek water, read the button, press it, and Continue.
- The 16 was not run again. No bot pressed the gift in it, and the bearer held it
  in only three runs (capable 90827 and 90835, playloop 90828). Those three,
  re-run with this change, give the same records byte for byte: the bearer never
  drank creek water from the cistern in them. So the bearer's half is proven by
  tests and on the phone, and not by play.
