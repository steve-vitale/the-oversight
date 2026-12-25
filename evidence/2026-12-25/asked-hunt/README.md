# Asked hunting: the terms of its own test (w5, 2026-12-25)

Not started. Hashes written 2026-12-25, before the first run. w15's hunting
grounds (c20937b806) are in both arms: people judge game by what they could take,
and a hunt that finds none gathers instead.

- Old rule: agent/w5-askedhunt-old 41fd2ee6c5 = 3653c0ca45 (the commit before
  the asked-hunt work) with w15's deadly fix and hunting grounds merged in.
- New rule: agent/w5-asked-hunt ca6f48c23c. The commit that adds this note
  changes no game file.
- Blobs, the same in both: playloop.js 4b8edf1ce9, capable.js 8c70d57904,
  competent.js cc9f24a349, sim-harness.js 17be957157, goals-probe.js 4561ee8e37.
- One thing the new rule gained with w15's change: an asked hunt that finds
  nothing gathers and is told and stored as that. Meat and gathered food are
  reported apart, because gathering could hide a hunt that pays too little.
- Bots, harness and goals probe are the same in both. Game files that differ:
  characterGen.json, foodStore, game, havenLife, placeLore, playloop,
  villager-brain, villager-mapmem, villager-objectives.
- The same commits also changed duty hunts. Duty hunts are reported apart (trips,
  kcal, wounds). If Haven's totals move, this test can't say which of the two did
  it unless the counts make it plain.

## Set A: harm only

Seeds 81801-81816, both bots as they are, 90 days, 64 runs. It fails if the 95%
range for resident-days or lost Havens lies wholly on the worse side, for either
bot. Asked hunts per run are reported, runs with none included.

## Set B: FORCED, not how anyone plays

Seeds 81821-81836, capable bot, 90 days, 32 runs (`forced-asks.js`). Every third
day from day 3, at dawn, one person is asked for a hunt: at home, 70 health or
more, not already promised or running a duty, highest hunting tier first, ties by
roster order. If they refuse, the next is asked. The bot can't move them that day
and they go back to their own day after it. Days the bearer is away or nobody is
fit are counted.

32 forced runs with one bot describe pay, not play.

Per asked day: kcal brought home, left lying, days that brought nothing, wounds,
the card's figure, and the same person's own days. **Our yardstick, not Steve's:**
too little if the 95% range for asked hunt minus that person's own day is wholly
below zero; too much if asked hunt minus the better of asked forage and asked
fish is wholly above zero; otherwise neither is shown.

## One trial seed (81203, used before, 30 days)

The old rule brought nothing home on any of its 8 asked days: it sent the person
on the trip back to a fight's ground, which carries no food, and counted the ask
as done. The new rule brought 16,000-17,000 kcal on 3 of 4 asked days and nothing
on the fourth. This is one seed. It means beating the old rule says little; the
real question is whether the new one pays too much.
