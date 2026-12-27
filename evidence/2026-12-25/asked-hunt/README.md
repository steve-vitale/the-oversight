# Asked hunting: the terms of its own test (w5, 2026-12-25)

Not started. Hashes written 2026-12-25, before the first run. It runs after the
size 16 (evidence/2026-12-25/game-by-size on agent/w5-size-after).

- Old rule: agent/w5-askedhunt-old b43c4ce6e8. New rule: agent/w5-asked-hunt
  466298db65. The commit that adds this note changes no game file.
- In both arms: w15's hunting grounds (c20937b806) and w15's rate for a day's
  hunting (466298db65): a day adds part of an animal by how hard it is, and
  what is short of a whole one is kept for that animal.
- **The rate is not judged here**, because both arms have it. w15's own test
  judges it (all against all but the rule). **If the rate fails that test, both
  sets below describe a rule that isn't shipping.**
- In the old arm the asked hunt keeps its own old sum of progress
  (huntStalkOld), and people's own hunts get no tracker's gift, as before.
- **A change I made and withdrew:** when asked hunts took the rule of a
  person's own trip, they lost the old weight for how hard the animal is. I had
  not told the lead. w15's rate puts that weight back, for every hunt.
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

## Reported in both sets

- The errands people left on, by arm: gathering, hunting, fishing, other.
  Foraging feeds a Haven more than hunting does, so a shift towards hunting can
  cost food even when each hunt pays.
- **People in the bearer's party.** Work they do while the bearer is at Haven is proper. Only a trip that starts or is still out while the bearer is off Haven's ground is a leak (the lead's reading of w6's audit). The two are given apart, with the food the leaked trips brought. The counter (mix.js) was proved on a made scene and changes nothing in a 30-day run.

## One trial seed (81203, used before, 30 days, before w15's rate)

The old rule brought nothing home on any of its 8 asked days: it sent the person
on the trip back to a fight's ground, which carries no food, and counted the ask
as done. The new rule brought 16,000-17,000 kcal on 3 of 4 asked days and nothing
on the fourth. This is one seed. It means beating the old rule says little; the
real question is whether the new one pays too much.
