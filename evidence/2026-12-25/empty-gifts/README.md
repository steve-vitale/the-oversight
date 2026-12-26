# Gifts that did nothing for a villager, and four cards made true (w6, 2026-12-25)

Some gifts did nothing in a villager's hands and still cost them food every
day. They no longer cost anything until they work. Three were made to work
(Dowsing, the Translator, Eyes in the Back), and two cards the bearer reads
were made true: a night alone with Eyes in the Back costs rest, and Compost
King buries what has gone bad and the ground pays it back. The terms below were
committed before any run. Results go under them.

## The 16, registered

- **Arms, same seeds:** `rd1` = 0017d16338 (the roads, the parent of these
  commits) and `eg1` = 631447b112 (agent/w6-empty-gifts, the last commit there that touches
  src). If the parent
  changes, both arms are frozen again and named here first.
- **Seeds 87201-87216**, capable and playloop, 90 days, varied landing: 64 runs.
  None of these seeds has been run.
- **Read after all 64 are in.** A run that crashes is run once more on its seed;
  if it crashes again its pair is dropped and named.
- **What it is for:** faults and large effects. Sixteen pairs cannot settle a
  small one, and this does not merge or reject anything by itself.
- **Harm guards, with 95% intervals over seeds:** lost Havens, and resident-days
  over the days both runs lived. Runs that ended early are listed by cause.
- **Several changes ride in one arm,** so a difference in the guards cannot be
  pinned on any one of them. What each did is counted on its own:
  - Gifts that no longer charge: how many days villagers held one, by gift.
  - Dowsing and the Translator: days held, and times used.
  - Eyes in the Back: nights alone, energy lost to them and health gained, for
    the bearer and for villagers apart; and warnings given to other people.
  - Compost King: pieces buried per run, and the food the ground gave back per
    resident-day, for the bearer and for villagers apart. Anybody who knows
    foraging has it, so it reaches many people.
- **Does it let you skip dinner?** The food Compost King gave back is set beside
  a day's need, about 2,000 kcal, for the bearer and for each resident. If it is
  strong it goes on the broken-builds list as it is. It is not trimmed here.
- **Not in this arm:** the Symbiote, which waits for another branch, and Crowd
  Favorite, Hive Mind and Time Skip, which are on a branch above this one.

The read-only counters are proved to change nothing, for both bots, before the
first run. Nothing is tuned on what these seeds show.

## The 16, read (2026-12-25)

64 runs, none failed, read after the last. The counter was proved to change
nothing for either bot. One seed was looked at early, at the lead's asking,
because its Haven fell on day 20; it is told below. Nothing was tuned on them.

**No fault showed. Compost King helps and lets nobody skip dinner. The sixteen
pairs can't say what the whole arm does to a Haven's size: both intervals are
wide and span zero.**

| before -> after | capable | playloop |
|---|---|---|
| resident-days over the days both runs lived | -1.3% [-12.9, +8.4] | -8.7% [-26.9, +13.5] |
| lost Havens | 1 -> 1 | 2 -> 1 |
| whole-run resident-days per run | -10 [-105, +66] | -257 [-584, +29] |
| wins by about day 90 | 0 -> 0 | 11 -> 15 |
| change in deaths per run | -0.6 [-1.3, +0.1] | -0.3 [-1.4, +1.0] |
| fights away that ended in a death | 25 of 904 -> 22 of 861 | 56 of 872 -> 36 of 731 |

- **Playloop's size leans down** and is the thing for the 64 to watch. Some of
  the whole-run figure is runs that won, which end early: 15 against 11.
- **Runs that ended early:** lost Havens were 87203 (before) and 87201 (after)
  for capable, 87202 and 87203 (before) and 87203 (after) for playloop. The rest
  that stopped short were won at the Table.

### 87201, capable, lost on day 20 with nobody dead

Famine. The shared pantry finished empty three nights running, and by an older
rule that ends a Haven: all nine residents left at once. Seven of them trusted
the bearer at 60 or more. It had lived hand to mouth from day 9. None of the
gifts changed here was used in those 20 days and nothing was buried. The before
arm hit an empty pantry on the same day 20, got food in the next day, and lived.

### Compost King

| | capable | playloop |
|---|---|---|
| pieces buried per run: bearer, villagers | 0.4, 4.5 | 0.2, 4.9 |
| food the ground gave back, kcal a day: bearer | 5 | 35 |
| food the ground gave back, kcal per resident-day | 46 | 32 |
| the most in any one run, kcal per resident-day | 261 (87212) | 109 (87206) |

- **Does it let you skip dinner? No.** On average it is about a fiftieth of a
  day's need, and in the best run about an eighth.
- **One piece goes a long way.** Fed ground gives a tenth more for good, so each
  piece buried paid back about 8,000 kcal over the rest of a run. That is strong
  for a handful of spoiled food. It is small only because food rarely spoils: in
  15 of the 32 runs of the after arm nothing was buried at all.

### The rest, each on its own

- **Eyes in the Back:** no bearer in the after arm held it, so the bearer's side
  was not seen. Villagers had 14 nights alone (capable) and 1 (playloop), losing
  15 energy each time, and used the gift 5 times. Too rare to size.
- **Dowsing:** villagers held it 901 days and used it 115 times.
- **The Translator:** villagers held it 2,998 days and used it 40 times.
- **Gifts that no longer charge a villager:** held 6,382 days in the after arm.
  The commonest are Night Eyes 1,386, Harvest Table 984, Loud Chewer 767, Beard
  Moss 688, Cartographer's Eye 665 and Crowd Favorite 635. Those are the ones to
  make work first.

### What is still open

The size question, for both bots. This arm needs its 64 before it merges.

## Terms of the 64, written before its first run

- **Arms, same seeds:** `rd1` = 0017d16338 and `eg1` = 631447b112, as above. The
  commits since then touch only tests and this file.
- **Seeds 87601-87664**, capable and playloop, 90 days, varied landing: 256 runs.
  None of these seeds has been run. The 16 is not pooled in.
- **It merges unless**, in either bot, resident-days over the days both runs lived
  are wholly below zero, or lost Havens clearly rise: a 95% interval over seeds
  wholly on the bad side.
- **Watched, and not guards:** playloop's whole-run resident-days, which leaned
  down in the 16 (-257 a run [-584, +29]); wins; and every run that ended early,
  by cause and arm.
- **Also read, deciding nothing:** each gift's own line, as in the 16.
- If an interval still spans zero, the size question is still open and this file
  will say so. Read once, after the last run. A run that crashes is run once more
  on its seed; if it crashes again its pair is dropped and named.
- It runs after the roads' 64, since the roads are this arm's parent.
