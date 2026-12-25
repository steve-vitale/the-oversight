# Asked hunting: the terms of its own test (w5, 2026-12-25)

Not started. The hashes will be replaced once w15's follow-up fix (a hunter who
finds nothing they can safely take gathers on that ground) is in both arms.

- Old rule: agent/w5-askedhunt-old 82a8b4ae40 = 3653c0ca45 (the commit before
  the asked-hunt work) plus w15's deadly fix 9597691eca.
- New rule: agent/w5-asked-hunt, game files as at ef5ed13cd9.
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
