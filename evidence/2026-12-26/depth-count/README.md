# How far gifts and skills grow in a long run (w6, 2026-12-26)

A count, not a comparison of two builds. It changes nothing and no threshold
moves on it. It is for finding why so few gifts reach their second and third
depth, and what to do about it.

## Terms, committed before any run

- **One build:** ed2d1634dd (lead/next). **Seeds 89201-89216**, capable and
  playloop, 120 days, varied landing: 32 runs. None of these seeds has been run.
- **Read after all 32 are in.** A run that crashes is run once more on its seed;
  if it crashes again it is dropped and named.
- **Day 80 and day 120 come from the same runs.** Every record keeps the day it
  got deeper, so day 80 is a cut through the same record. Playloop often wins
  near day 90 and its run ends there, so the number of runs still going at day
  80, 100 and 120 is given beside every count.
- **For each gift, the bearer and villagers apart:** how many held it, how many
  reached the second and third depth, how each lesson was earned (used in a
  fight, its own work, feeding), and the day it deepened.
- **Chances beside uses:** fights on the board and away while holding it, times
  it was one of the choices, times its work was done. A gift with no lesson and
  no chance is a different fault from one with chances and no lesson.
- **Skills the same way,** by day, bearer and villagers apart.

Six lessons take a gift to the second depth and twelve more to the third. Each
holding that has not reached the next depth goes in the first of these that fits:

1. **Holder died, or left Haven.** Counted apart from each other.
2. **Rarely used:** held 20 days or more with less than one lesson in ten days.
   Split into no chance to use it, and chances but no lesson.
3. **Held too short:** at the rate it was learning it would have got there within
   30 more days; or it was held under 20 days.
4. **The threshold is far:** it learns at least once in ten days, and would still
   need more than 30 more days.

A skill or gift with no road at all is named as that, from the code, and left
out of the four.

- **Too rare to size:** a gift held fewer than 8 times is listed and not judged.
- **What this cannot show:** what players would do. The bots press what they
  press; a gift they never reach for may be one a person would love.
- Ideas for Trophy Room, Nowhere Man and the gifts with no lesson come with the
  results, as ideas. The lead decides, and nothing is retuned here.

The counters are proved to leave a run unchanged for both bots before the first
run, on a seed outside the range.
