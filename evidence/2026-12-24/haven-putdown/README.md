# The bots put the haul down to eat from Haven's stores (w9, 2026-12-24)

Branch `agent/w9-haven-putdown`, cut from `agent/w9-capable-eat`, with
`agent/w9-capable-answers` merged in.

- Code: ead09d70d5, then f69625d041 (the fix after the pilot, below).
- Measured commit: f69625d041.
- Status: accepted; merged into lead/next as b03ee266ee.

This is a fix to the classic-game bots (scripts/policies/competent.js
`competentEat`, which about 60 competent-derived bots share). It does not
change the game. Capable's gain, if any, is a classic-game bot fix: a bot now
does what a classic player could already do. It is not a game change.

## Why

All ten of w8's capable-answers seeds replay the same death: a bearer starving
at Haven beside full stores. In the 5 days before each death, 15-26 pantry takes
were refused "Too heavy", because the pack was full of loot (32/32 kg on 79402,
day 93).

| seed | death day | stores (kcal) |
|---|---|---|
| 79307 | 68 | 239k |
| 79309 | 71 | 251k |
| 79311 | 100 | 62k |
| 79314 | 84 | 450k |
| 79325 | 72 | 97k |
| 79326 | 56 | 328k |
| 79333 | 50 | 54k |
| 79348 | 85 | 47k |
| 79351 | 73 | 210k |
| 79363 | 86 | 184k |

## What a player can do in the same place (game calls, not presses)

The test is `scripts/test-full-pack-haven-meal.js` (8/8, in quick). Node loads
no UI, so the check uses the game's own calls and **not** presses.

Scene: development seed 76106, prepared. A full pack against an empty one,
stores of 160k, a belly of 1,000 kcal, trust 10 on the original body.

| play-loop row | what it does with a full pack | feeds the bearer from the stores? |
|---|---|---|
| Night meal (villageMeal) | No weight check. 1,200 kcal with either pack | Yes, but a fixed share by trust, not the body's need (see below) |
| Feed it (feedGate, feedOptions, feedIt) | Offered with either pack (7 skill rows). Spent 1,600 kcal on Triage | No: 0 kcal reached the belly. It feeds growth, never the belly |
| Host a feast (havenFeastCard, havenGatherDo('feast')) | Cost 4,800 kcal and fed the host's seat 400, with either pack | Yes, the host's seat share, capped by bank headroom |
| Classic pack sheet take (takeFromPantry) | Refused for weight with the full pack only | Only when the food fits in the pack |
| Before you sleep, talk | No food from the stores | No |

What the bots miss: a classic player in this spot can put loot down in the
stash (or drop it at home) and take again. The bots never did; they kept the
haul and starved. A play-loop player can also host a feast; the bots do not
measure that.

## The bearer's night meal (read only, sent to w8 and the lead)

- **Residents** (villagerMealDay) draw their need from the pantry: kcalPerDay x
  health x hearth, plus their held-magic price, x plate.
- **The bearer** (villageMeal) gets a fixed trust share instead: 1,000 / 2,000 /
  2,200 kcal, capped by the bank. It never reads dailyNeed (2,200 + 150 per
  injury) or metabolicDaily.
- w8 is building that fix in the game: the bearer eats by need through the
  residents' own function. It is not part of this branch.

## The put-down (competentEat, havenPutDown)

When a take will not fit in the pack, the bot puts things down first.

- **Order:** heaviest thing first, and only until the food fits.
  1. The armory, for weapons and armour.
  2. The tool store, for tools.
  3. The material stash.
  4. Only then a drop.
- **Never put down:** food, medicine, bonded gear, keepsakes, unopened packages,
  trophies or keys.
- **Where (f69625d041):**
  - Wherever the take itself can reach the stores: inside the hall, or anywhere
    at Full Integration ('remote', System requisition).
  - Drops happen only on the Haven tile. In the field the haul is only stashed,
    and anything that cannot be stashed stays.
- **Old behaviour switch:** `COMPETENT_NOPUTDOWN=1`.
- **Test:** `scripts/test-competent-haven-putdown.js`, 12/12 in quick. Four
  scenes: in the hall; outside the hall at Haven at Full Integration; in the
  field; in the field with nothing the stores take. The control is the old bot,
  run in a child process.
- **Mutants (all killed):**
  - competent-eat-no-putdown
  - competent-putdown-ignores-keep
  - competent-putdown-hall-only
  - competent-putdown-drops-in-field

### The pilot that found the remote gap

The first A/B ran on e646bcf3f6, which looked inside the hall only. The
76401-76402 pairs had 160 and 140 refused takes. Nothing was put down, and the
new arm was identical to the old.

A diagnostic hook on 76402 (40 days, 146 takes) logged where each take
happened:

| access | where | takes |
|---|---|---|
| inside (in the hall) | | 17 |
| remote | Haven tile, outside the hall | 107 |
| remote | the field | 22 |

That A/B was stopped. Its four pilot runs are not part of the result. It
restarted on f69625d041.

## A/B (development seeds 76401-76432)

Setup:

- Bots: capable and capable-answers, old (`COMPETENT_NOPUTDOWN=1`) against new.
- 120 days, varied landing, one worker.
- Goal seeds and confirm seeds were not used. Nothing was rebaselined.

### capable (32 pairs)

| | old | new |
|---|---|---|
| runs that ever hit a refused take | 25 | 25 |
| refused takes per run | 1,769.7 | 111.4 |
| bearer deaths | 20 | 12 |
| starved at Haven beside 20k+ of stores | 1 | 0 |
| lost Havens | 2 (76401, 76426) | 2 (76420, 76426) |
| wins | 7 | 9 |
| resident-days (sum) | 35,173 | 34,730 |

Bearer deaths by cause:

| cause | old | new |
|---|---|---|
| the arena | 6 | 5 |
| the wild | 5 | 3 |
| dehydration | 6 | 0 |
| sickness | 2 | 2 |
| starvation | 1 | 0 |
| the night | 0 | 2 |

Resident-days, new against old:

- Pooled loss: windowed -0.011, unwindowed 0.013.
- Per pair, windowed: mean +12.3 (sd 111, t 0.63).
- 12 pairs better, 10 worse, 10 equal.

This is a classic-game bot fix, not a game change.

Wins, in both directions:

- Gained: 76411, 76412, 76419, 76432.
- Lost: 76422, 76431.

The new lost Haven, 76420:

- New arm: the village scattered in famine on day 74.
- Old arm: refused 1,180 takes and was still standing on day 125, with its
  pantry at 0 by day 88.
- One seed, so this is a lead, not a finding: a bearer who can eat again draws
  a thin pantry down faster.

Nothing was rebaselined.

### capable-answers (32 pairs)

Byte-identical to capable in all 64 runs, apart from the policy name. Its extra
step answers a rival's tribute demand, and none arose on these seeds: a hook on
76405 counted 0 demands in 121 days, with 3 other villages. So these seeds
cannot measure what is particular to capable-answers. w8's 79xxx seeds are
where it matters.

### What was put down (capable, new arm, 32 runs)

Stashed:

| item | count |
|---|---|
| Stone | 38 |
| Investigator's Coat | 7 |
| Stick | 6 |
| Warden's Cloak | 6 |
| Shard spear | 5 |
| Shelter Cloak | 5 |
| Deep Earth Boots | 4 |
| Ghost Camo | 4 |
| Living Soil Robes | 3 |
| Witness Coat | 3 |
| Stormcloak | 3 |
| Between Boots | 3 |
| Gravity well | 3 |
| Vine | 3 |
| Stone knife | 3 |
| Deep Pocket Coat | 3 |
| Worldroot Plate | 2 |
| Starfall bow | 2 |
| Mender's Apron | 2 |
| Whisper Catchers | 2 |
| Phase sling | 2 |
| Branch | 2 |
| Phase blade | 2 |

One each: Tracker's Blind, Harvest Scythe, Bark armor, Good Boots, Plant fiber,
Binoculars, Rage Bindings, Riot gear, Hide, Bark strip.

Dropped, at home only:

| item | count |
|---|---|
| Stripped hide | 38 |
| Teeth | 8 |
| Sinew cord | 5 |
| Gland sac | 5 |
| Crossbow bolt | 5 |
| Virginia Opossum (trapped) | 2 |
| Gray Squirrel (trapped) | 2 |

One each: Spare battery, Audience token, Branch, Arrow.

Three of the dropped items are worth a look. Trapped live animals were dropped
because they are not food in the pack. Crossbow bolts and the arrow are
ammunition that no store takes. The Audience token has no store either. None of
them is on the protected list.

Raw per-run JSON is kept outside the repo; the gzipped summary is
`runs-summary.json.gz`.

## 76420: did the bearer eat more than it needed?

Trace on the same commit and seed, old against new, logging each day's pantry
takes, the night meal, need (dailyNeed + metabolicDaily = 2,300), bank cap
(2,400) and the belly at the day's end.

- The two arms are identical up to day 67.
- Days 68-74, the bearer ate:
  - new: 6.1k from takes and 15.1k from meals;
  - old: 16.2k from takes and 2.3k from meals.
- On no day did the belly end above 2,380 in either arm, so neither bearer
  banked above the line. Each ate what its body burned, which is more than
  dailyNeed: travel burns too.
- Most of the difference is elsewhere. Haven as a whole ate about 22k a day on
  days 69-71 in the new arm against about 18k in the old, and its income
  diverged.
- By day 74 the new arm's pantry was at 280 and the old arm's at 26k.

Answer: the bearer ate what it needed, not more, so this is not a fault. The
lost Haven follows from a different trajectory once the bearer could eat, not
from a bearer eating ahead.

## After the A/B: keep by use (e7d34b34bb)

This changed after the A/B, which measured f69625d041. The lead ruled:

- Trapped animals are food: they go to the kitchen counter (`stageForPrep`,
  the game's own route) and are never dropped.
- Ammunition stays while the bearer carries the weapon that fires it, sling
  stones included. Otherwise it is never dropped either; no store takes it.
- Stripped hide has no give-to-Haven action. The stash keeps Rawhide, which is
  a different item, so Stripped hide is still dropped at home. It reads "Tough.
  Useful." but nothing uses it: a content gap, not a bot fault.

Proof:

- Test: 16/16, adding a by-use scene in the hall.
- Mutants, all killed:
  - competent-putdown-ammo-with-weapon
  - competent-putdown-drops-ammo-or-prep
  - competent-putdown-no-counter
- No new A/B. Short trace on 76432, capable, 120 days, the one A/B seed that
  dropped animals and ammunition:
  - On f69625d041 it dropped 2 trapped opossums, 2 trapped squirrels, 5
    crossbow bolts and an arrow. Now they go to the counter, and no ammunition
    is dropped.
  - Refused takes: 19, against 22.
  - The trajectory shifted a little, with the same resident-days (1,433). The
    end changed from table-won to table-downgraded. One seed, so this is a
    lead, not a finding.

## The single re-baseline: old bot against new bot (tip ecbdaabbb4)

This is one revision, ecbdaabbb4, run both ways on the same seeds. The new
arm has all three bot repairs. The old arm switches each of them off:

| Repair | Commit | Old arm |
|---|---|---|
| Put-down and keep by use | f69625d041, e7d34b34bb | `COMPETENT_NOPUTDOWN=1` |
| w14's free press | 2935ef17f4, merged fa9a55dc2e | `FB_FREEENDS=1` |
| Fall ground | 6905801aca, ecbdaabbb4 | `PL_FALLHUNT=1` |

- Policies: capable and playloop.
- Seeds: development seeds 76401-76432, 120 days each, `SIM_LANDING=varied`.
- No goal or confirm seeds were used.
- Each run is `goals-probe.js` with the put-down hook (deaths, refused takes,
  items put down).
- The per-run rows are in `rebaseline-summary.json.gz`: wins, lost, runEnd,
  resident-days by day, refused takes, and deaths with day, cause and
  atHaven.

### Results

Resident-days per pair are new minus old, as a mean with a 95% interval
(t, 31 degrees of freedom), given two ways:

- In the shared window: each pair is cut to goals-eval's own `pairWindow`,
  the days both runs lived. This is the figure the totals do not show.
- Unwindowed: each run's whole total.

The totals row is unwindowed. It falls by 823 for playloop and by 91 for
capable, which matches the unwindowed means of -25.7 and -2.8 a pair. The
pooled loss uses goals-eval's `pairRd`.

| | capable old | capable new | playloop old | playloop new |
|---|---|---|---|---|
| bearer deaths | 18 | 18 | 13 | 14 |
| the wild | 8 | 8 | 4 | 4 |
| arena | 3 | 5 | 1 | 1 |
| dehydration | 3 | 2 | 0 | 0 |
| sickness | 2 | 3 | 1 | 0 |
| starvation | 1 | 0 | 0 | 0 |
| night | 1 | 0 | 0 | 0 |
| Bengal Tiger | 0 | 0 | 3 | 4 |
| Black Bear | 0 | 0 | 2 | 2 |
| Jaguar | 0 | 0 | 0 | 1 |
| expedition, contest | 0 | 0 | 2 | 2 |
| lost Havens | 3 | 3 | 3 | 3 |
| wins | 6 | 8 | 23 | 24 |
| resident-days | 36,251 | 36,160 | 32,831 | 32,008 |
| per pair in the shared window, new - old | | +11.4 [-16.4, 39.1] | | +0.9 [-12.7, 14.4] |
| per pair unwindowed, new - old | | -2.8 [-36.9, 31.2] | | -25.7 [-123.3, 71.8] |
| pairs better / worse / equal | | 12 / 14 / 6 | | 5 / 6 / 21 |
| pooled loss, windowed / unwindowed | | -0.010 / 0.003 | | -0.001 / 0.025 |
| refused takes per run | 1,563.9 | 81.2 | 0 | 0 |

### What this shows

capable:
- Refused takes fall about nineteen-fold. Deaths by thirst, hunger and the
  night fall from 5 to 2.
- The total of bearer deaths is the same, 18, because arena and sickness
  deaths rose by 3.
- Wins rise from 6 to 8. Lost Havens are unchanged.
- Resident-days: the interval spans zero.

playloop:
- 21 of the 32 pairs are identical.
- The fall rule did not prevent the playloop big-beast deaths on these
  seeds. 5 of the 7 Tiger, Bear and Jaguar deaths in the new arm (76410,
  76411, 76427 ×2, 76428) are the same in both arms. The summary marks them
  atHaven, but that flag is `playerAtHaven()`, which also counts the ground
  one step from Haven. A replay shows none was at Haven: see "The five
  'at Haven' big-beast deaths" below.
- Two deaths are new, each on a seed whose run had already diverged:
  - 76414: the Jaguar, day 99, away;
  - 76431: the Bengal Tiger, day 104, away.
- Wins: 23 to 24. Lost Havens unchanged. Resident-days: the interval spans
  zero.

Verdict: no clear harm, no proven gain.

- Neither interval excludes zero, windowed or unwindowed.
- Wins rose by 2 (capable) and by 1 (playloop). Those are single seeds:
  leads, not findings.

### Why the playloop totals fall: runs that ended at different days

A won run stops at the Table, so it counts fewer resident-days. These are
the playloop pairs whose resident-days differ:

| seed | old: days, end, resident-days | new: days, end, resident-days | new - old |
|---|---|---|---|
| 76408 | 70, table-won, 787 | 120, still running, 1,775 | +988 |
| 76409 | 115, table-won, 2,496 | 113, table-won, 2,342 | -154 |
| 76411 | 70, table-won, 648 | 68, table-won, 639 | -9 |
| 76414 | 75, table-downgraded, 755 | 120, still running (Jaguar death day 99), 912 | +157 |
| 76416 | 120, 1,534 | 120, 1,532 | -2 |
| 76421 | 120, still running (sickness death), 1,981 | 75, table-won, 1,062 | -919 |
| 76422 | 120, still running, 834 | 68, table-won, 604 | -230 |
| 76424 | 83, table-won, 808 | 82, table-won, 706 | -102 |
| 76429 | 68, table-won, 689 | 73, table-won, 736 | +47 |
| 76431 | 85, table-downgraded, 463 | 70, table-downgraded, 460 (Tiger death day 104, after its resident record ends) | -3 |
| 76432 | 97, table-won, 1,931 | 72, table-won, 1,335 | -596 |

No playloop Haven was lost in either arm on these pairs, and no bearer
death shortened a run. The unwindowed fall comes from earlier wins:
76421, 76422 and 76432 together give -1,745, and 76408's earlier win in
the old arm gives +988 the other way.

### Found, not fixed

- One Fusion cell was dropped at home, in the capable new arm. Fusion cells
  are ammunition for a weapon (`weapon.ammo`), but their item class is not
  'ammo'. So keep-by-use does not count them as ammunition when that weapon
  is not carried. The rule says ammunition is stashed, never dropped.
- The fix is a bot change. It is not made here, because it came after the
  re-baseline began.

## The five "at Haven" big-beast deaths (read only, no change)

This was replayed on the same tree (ecbdaabbb4, new arm) and seeds, with a
read-only hook on startCombat and playerDeath: place, hp, body, journey,
party and the last 45 log lines.

| seed | day | where | killed by | weapon in hand | party | at Haven? |
|---|---|---|---|---|---|---|
| 76410 | 53 | (5,4) grove | Black Bear | Hardlight knife | 5 | no, out on a hunt |
| 76411 | 50 | (3,4) forest floor | Black Bear | Phase blade | 5 | no, out on a hunt |
| 76427 | 78 | (4,3) grove | Bengal Tiger | Machete | 6 | no, out on a hunt |
| 76427 | 166 | (3,4) forest floor | Bengal Tiger | Phase blade | 8 | no, out on a hunt |
| 76428 | 55 | (5,4) forest floor | Bengal Tiger | Hatchet | 4 | no, out on a hunt |

All five are one step from the Haven tile (4,4), out on a hunt (journey
kind hunt, first leg).

How the fight started:
- In none of them did a beast come to Haven, follow anyone home or raid.
- In each, the bot chose to hunt the big animal itself: `fieldDo` →
  `huntAnimal` → death.
- In 76411, 76427 (day 166) and 76428 the log shows it stalking in first,
  step by step: "You keep track of ... 4 squares away", then 3, 2, 1.

Who joined:
- Nobody. The party walks with the bearer, but the hunt is the bearer's
  own strikes. The log shows only the bearer's presses and the animal's
  answers.

Body at the start:
- No injuries or statuses at death. The fights before were won at 82-100
  HP.
- Each death is a run of 6 to 9 rounds: the beast hits for 6 to 17 HP and
  the bearer misses, from full health to 0.

What the player was shown beforehand:
- "Wrong tool for this — a bow or a spear would work better. Your ... is a
  compromise."
- "You don't have the right tool for this one ... a real long shot."
- Every round: "-N HP" and "It ROARS ... This is a fight now."

So the bot was warned and was losing health every press, and kept pressing
(w15's fieldHunt fault: Strike up to 14 times, never reading health).

Walls and defences: not relevant here, since none was at Haven.

In three of the five (76427 day 78, 76427 day 166, 76428) the log's last
line is "Got it — Bengal Tiger!": the killing press and the bearer's death
come in the same exchange.

What could reach these deaths:
- A rule about known death ground could not. Each was the first big-beast
  death on that tile.
- A hunt that stops when hurt, or one that does not take on an apex animal
  with a tool the game calls "a real long shot", would.
- That is w15's lane, so no change is made here.

## Before/after: the known-state fall rule and ammunition by what it feeds

- Before: ecbdaabbb4 (the 30-day fall rule, ammunition by class name).
- After: 888659e3ad (093bddaf42, the fall ground opens by what is known;
  888659e3ad, ammunition by what it feeds).
- Fresh development seeds 76601-76616, playloop and capable, 120 days,
  varied landing. Each arm runs from its own frozen tree.
- The per-run rows are in `before-after-summary.json.gz`.

Resident-days per pair are after minus before, as a mean with a 95%
interval (t, 15 degrees of freedom), windowed (goals-eval `pairWindow`) and
unwindowed side by side.

| | playloop before | playloop after | capable before | capable after |
|---|---|---|---|---|
| bearer deaths | 11 | 9 | 3 | 3 |
| Eurasian Badger | 4 | 3 | 0 | 0 |
| Bengal Tiger | 2 | 2 | 0 | 0 |
| sickness | 2 | 2 | 0 | 0 |
| the trembles | 1 | 0 | 0 | 0 |
| the wild, night, expedition, phoenix link | 2 | 2 | 3 | 3 |
| lost Havens | 3 | 3 | 0 | 0 |
| wins | 10 | 10 | 0 | 0 |
| resident-days | 16,059 | 16,400 | 21,079 | 21,079 |
| per pair, windowed | | +6.4 [-1.1, 14.0] | | 0.0 (all identical) |
| per pair, unwindowed | | +21.3 [-13.9, 56.5] | | 0.0 (all identical) |
| pairs better / worse / equal | | 3 / 0 / 13 | | 0 / 0 / 16 |

The playloop pairs that differ:

| seed | before | after |
|---|---|---|
| 76603 | 80 days, table-won, 684; deaths day 11 the wild, day 32 the Bengal Tiger | 82 days, table-won, 727; the same deaths |
| 76609 | 92 days, table-won, 1,168; deaths day 4 and day 65 the Eurasian Badger | 107 days, table-won, 1,432; death day 4 only |
| 76615 | 120 days, running, 997; death day 170 the trembles | 120 days, running, 1,031; no death |

Read:
- capable: identical on all 16 seeds. No Fusion cell came up there, so the
  ammunition fix is proven by its test and its killed mutant, not by these
  runs.
- playloop: 13 pairs identical and 3 better.
  - 76609 is the case the rule is for. The successor of the bearer the
    Badger killed on day 4 died to a Badger again on day 65 under the
    30-day rule, after the ground had reopened. Under the known-state rule
    that ground stays closed until something known reopens it, and that
    death is gone.
  - Both intervals span zero. No harm is shown, and the gain is three
    pairs: a lead.
