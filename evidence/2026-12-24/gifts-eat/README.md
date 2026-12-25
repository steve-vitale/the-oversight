# Gifts cost villagers food, and the food is really eaten (w6, 2026-12-24)

Written before any run. Results are added below, never over this part.

**Question.** Villagers used gifts and skills free, or paid a hunger number
that supper wiped. Now a use costs what it costs the bearer (same-price) and
is eaten back from the stores (gifts-eat). What does that do to a Haven?

**Arms**, the same seeds in each:
- base: lead/next with healing hands priced and gifts deepening by use
- price: base + same-price
- eat: price + gifts-eat

**Seeds**, claimed here; none of them has been run:
- screen: 85601-85616, capable and playloop, 90 days, varied landing, all three arms
- holdout, one only: 85801-85864, base against eat. Opened after the lead has
  read the screen, whatever the screen shows.
- near-death memory's holdout: 85621-85684 (branches agent/w6-near-death
  against its own base 954a0592ea)

**Read out:** kcal burned per resident-day and as a share of all food; casts
per fight and per day; villager meals under 95% and under 60% of that day's
need; Havens lost; resident-days; away fights lost; deaths. And whether
villagers cast as much when the stores are thin as when they are full.

**Rules.** The screen finds faults and large effects; it does not settle a
small one. No price, gate or threshold is changed on what these seeds show.
Intervals are a paired bootstrap over seeds, 95%.
