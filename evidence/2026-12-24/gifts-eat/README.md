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

---

## The screen, read 2026-12-24

96 runs, 0 bad. Arms: ge0 is base, ge1 is price, ge2 is eat. After the three
totals come price minus base and eat minus base, each with its 95% interval.
Per-run rows are in `summary.json.gz`.

```text
capable: 16 matched seeds; ge0 | ge1 | ge2
kcal burned per resident-day              0.00      3.44      8.88   3.44 [2.64, 4.33]   8.88 [7.03, 10.92]
burn eaten back, % of burned              0.00      0.00    103.81   0.00 [0.00, 0.00]   103.81 [102.38, 105.37]
burn as % of all food eaten               0.00      0.16      0.41   0.16 [0.12, 0.20]   0.41 [0.32, 0.51]
food eaten per villager meal-day       2146.78   2149.70   2125.76   2.92 [-32.41, 38.02]   -21.02 [-56.51, 12.77]
casts per fight, board                    2.40      2.16      2.24   -0.24 [-0.54, 0.07]   -0.15 [-0.51, 0.24]
casts per fight, away                     0.39      0.33      0.31   -0.07 [-0.13, 0.01]   -0.09 [-0.16, -0.01]
casts per run-day                         1.02      0.96      0.91   -0.07 [-0.18, 0.05]   -0.11 [-0.25, 0.02]
% of casts with stores thin               3.82      5.97      5.19   2.15 [0.39, 4.65]   1.37 [-3.35, 6.36]
% of fights with stores thin              7.11      7.44      8.76   0.34 [-2.51, 2.93]   1.65 [-0.51, 4.50]
% of meals under 95% of need             15.82     17.45     17.16   1.63 [0.12, 3.27]   1.33 [-0.41, 3.30]
% of meals under 60% of need              0.15      0.70      0.73   0.55 [0.00, 1.34]   0.58 [-0.10, 1.74]
away fights lost, %                       2.08      2.30      2.14   0.22 [-0.81, 1.24]   0.06 [-0.92, 1.14]
away fights fled, %                      20.92     24.95     19.48   4.03 [-1.49, 9.67]   -1.44 [-7.39, 5.08]
human deaths per run                      0.75      0.94      0.94   0.19 [-0.25, 0.63]   0.19 [-0.31, 0.69]
starved per run                           0.00      0.00      0.00   0.00 [0.00, 0.00]   0.00 [0.00, 0.00]
Havens lost, %                            0.00      0.00      0.00   0.00 [0.00, 0.00]   0.00 [0.00, 0.00]
runs won, %                               0.00      0.00      0.00   0.00 [0.00, 0.00]   0.00 [0.00, 0.00]
resident-days                           877.13    883.00    875.13   5.88 [-14.00, 24.38]   -2.00 [-23.44, 21.06]
residents at the end                     12.50     13.00     12.75   0.50 [-0.06, 1.06]   0.25 [-0.38, 0.94]
days reached                             90.00     90.00     90.00   0.00 [0.00, 0.00]   0.00 [0.00, 0.00]

playloop: 16 matched seeds; ge0 | ge1 | ge2
kcal burned per resident-day              0.00      2.27     10.86   2.27 [1.79, 2.88]   10.86 [7.16, 15.61]
burn eaten back, % of burned              0.00      0.00     94.28   0.00 [0.00, 0.00]   94.28 [85.02, 101.68]
burn as % of all food eaten               0.00      0.08      0.39   0.08 [0.06, 0.10]   0.39 [0.26, 0.56]
food eaten per villager meal-day       2009.31   2000.48   2027.03   -8.83 [-69.42, 48.53]   17.73 [-22.36, 53.66]
casts per fight, board                    3.62      2.96      3.08   -0.66 [-1.26, -0.08]   -0.54 [-1.28, 0.29]
casts per fight, away                     0.43      0.31      0.40   -0.13 [-0.25, -0.01]   -0.04 [-0.13, 0.05]
casts per run-day                         1.24      0.97      1.13   -0.27 [-0.51, -0.05]   -0.11 [-0.36, 0.18]
% of casts with stores thin               7.99     10.33      6.80   2.34 [-7.83, 9.91]   -1.19 [-7.95, 3.48]
% of fights with stores thin             11.94     13.93     12.12   1.99 [-6.61, 8.70]   0.18 [-5.36, 6.64]
% of meals under 95% of need             14.31     15.47     13.41   1.16 [-0.51, 2.75]   -0.90 [-2.13, 0.34]
% of meals under 60% of need              1.11      1.24      0.52   0.14 [-1.58, 1.90]   -0.58 [-1.22, -0.02]
away fights lost, %                       5.75      6.41      3.53   0.66 [-1.22, 2.36]   -2.23 [-5.34, 0.37]
away fights fled, %                      34.52     34.94     34.73   0.41 [-2.67, 2.98]   0.21 [-7.38, 8.12]
human deaths per run                      3.94      4.25      3.94   0.31 [-0.38, 0.88]   0.00 [-0.88, 0.81]
starved per run                           0.00      0.00      0.00   0.00 [0.00, 0.00]   0.00 [0.00, 0.00]
Havens lost, %                            6.25      0.00      0.00   -6.25 [-18.75, 0.00]   -6.25 [-18.75, 0.00]
runs won, %                              56.25     50.00     56.25   -6.25 [-31.25, 18.75]   0.00 [-31.25, 31.25]
resident-days                          1042.13   1088.50   1073.13   46.38 [-25.06, 161.38]   31.00 [-125.94, 178.38]
residents at the end                     16.81     16.63     19.13   -0.19 [-1.75, 1.75]   2.31 [0.06, 5.31]
days reached                             79.00     82.06     79.00   3.06 [-0.63, 8.06]   0.00 [-7.88, 8.38]
```

- The price arm's burn leaves out the subclass verbs, so it reads low. Do not
  compare it with the eat arm's.
- Gifts now cost real food, about 0.4% of what a Haven eats, because they are
  used about once a day in the whole Haven.
- No large harm shows. The few intervals that miss zero do not agree between
  the two policies, and over twenty measures were read for each; none is
  claimed as an effect. The holdout decides.
- Casts are not more common when the stores are thin, in the base arm too. On
  the board that is a rule in the code, not a choice about the price: with the
  stores tight or starving a villager uses no gift unless two or more monsters
  are up (`villagerCastRead` in godpath.js, `tbVillagerAbility` in
  foodPower.js). It counts monsters and does not ask what the use is for.
  Away skills, a mid-fight dressing, a brace, laid-on hands, Ember Heart and
  Long Table read only the person's own hunger. (The first version of this
  note said the subclass verbs do not read the stores. That was wrong.)
- Long Table burned the most: 68 uses (capable) and 232 (playloop) in the eat
  arm, at 300 kcal each.

- Resident-days over the shared window (goals-eval `pairRd`), eat against
  base: capable -0.2% [-2.6, 2.5], playloop +10.9% [2.8, 21.9]. Sixteen seeds,
  read after the fact; the holdout is what counts.

---

## Terms of the holdout, written before its first run

85801-85864, capable and playloop, 90 days, varied landing, base against eat,
one time. Set by the lead on 2026-12-24.

- **Arms.** Both frozen on the confirmed base the lead names when near-death's
  holdout has ended, not on ge0. Base is that commit; eat is that commit with
  same-price and gifts-eat merged in and nothing else. Both tips are written
  here, in a commit of their own, before the first run.
- **It merges unless**, in either policy, shared-window resident-days
  (`pairRd`, pooled, paired bootstrap over seeds, 95%) are wholly below zero,
  or lost Havens clearly rise: the paired difference in lost Havens has a 95%
  interval wholly above zero.
- **Watched by name:** deaths per run; meals under 95% and under 60% of need.
  They are reported whatever they show and do not decide by themselves.
- Everything else is descriptive.
- A run that crashes is run again on the same seed, once. If it crashes twice
  its pair is dropped in both arms and listed by seed and error. More than two
  such pairs: stop and tell the lead.
- "In either policy" and the lost-Havens interval were w6's reading of the
  lead's terms; the lead confirmed both before any run.

### The two tips, named before the first run

The lead named the confirmed base on 2026-12-24, while the pack 16 was still
running and before near-death's holdout had been read.

- base: `9714f30663` (lead/next)
- eat: `542f63a045`, that base merged into agent/w6-gifts-eat. Against base it
  changes only what same-price and gifts-eat change. One test and one mutant
  were adapted in the merge; no source line was.

Run after near-death's holdout ends. The holdout has not been opened.

### The arms are changed, before any run (2026-12-25)

No run of this holdout has started: no file exists for any seed 85801-85864.
The change is the lead's.

- **Before:** `f6a0b46cdd8df405b253851c6775f88bba4958c9` (lead/next, the
  confirmed base).
- **After:** `7bb95b1acd3b9777809401fb24dbae4e54db5358` (agent/w6-stack), that
  same base merged with all of w6's gift work up to `6eb768d0d7`. No game file
  conflicted.
- **Why:** the wording branches waiting to merge stand on gameplay changes that
  have only had screening runs. Merging the words would bring those along, so
  what is judged is what would really merge.
- Seeds, policies, days, landing and the rule above are unchanged. The two tips
  named above are not run.

What the after arm changes in play:

1. Villagers choose what a gift becomes at its third depth (6479d134f2).
2. A gift, and a human skill on the board, costs a villager what it costs the
   bearer, away fights included (840971ec08, a4b1479224, ec26b23c3c).
3. What a villager's gift burned is eaten back at their next meal (c8d6538983,
   aa9dfabf0b).
4. A bigger body and a surgeon's free hands are real for villagers, and who is
   whole is read against that body (3e4e2ffe18, 1eece64bb1).
5. A gift nobody presses learns when it changed what came of the work
   (3ddd21ad92).
6. Green Thumb doubles at its second depth for whoever holds it (6d25a44830).
7. Iron Warden's blow lands on the bearer (6eb768d0d7). No test player makes a
   third-depth choice for the bearer, so these runs cannot show it.

The rest is what the screen says. One 64 judges the seven together: it can say
whether the stack may merge, and cannot credit or blame any one of them. The
separate read-outs (what gifts burn, meals under 95% and 60% of need) only say
where to look first if it fails. If it fails, the wording goes onto a branch
without the seven.

### Checked before the first run (2026-12-25)

- The after arm stays `7bb95b1acd`. Two of its tests were repaired at `9e08e821d0`: they now stand the
  two villagers beside the monster, and nothing asserted changed. `git diff --stat 7bb95b1acd 9e08e821d0 -- src`
  is empty: no line in `src` differs between the two. The whole difference is those two test files, 4 lines added.
- Both frozen copies match their commits: 612 files each under `src`, the policies, the probe and the
  harness, 0 different (line endings aside).
- The read-only observer changes nothing: with and without it, seed 85799 over 30 days gives the same
  output byte for byte, for capable and for playloop.
- The 23 mutants aimed at the two repaired tests are run against them after the repair. All 23 were killed
  before the first run began.

## The 64, read (2026-12-25)

All 256 runs finished with exit code 0, and nothing was read before the last.
Before arm `sb0` (f6a0b46cdd), after arm `sb1` (7bb95b1acd), seeds
85801-85864, 90 days. The merge that made the after arm has no source line
changed by hand.

**By the rule, the stack may merge.** Neither bot shows clear harm: no 95%
interval leaves out zero on the bad side. That is not proof of no harm.

| | capable | playloop |
|---|---|---|
| resident-days over the days both runs lived | -1.7% [-4.2, +0.9] | +3.4% [-5.1, +14.2] |
| lost Havens | 0 -> 1 (85804) | 5 -> 3 |
| difference in lost Havens, points | +1.6 [0.0, +4.7] | -3.1 [-10.9, +4.7] |
| whole-run resident-days per run | -17 [-40, +6] | -43 [-150, +62] |
| wins | 2 -> 2 | 32 -> 39, +10.9 points [-4.7, +26.6] |
| deaths per run | 1.33 -> 1.52, +0.19 [-0.22, +0.63] | 3.39 -> 3.48, +0.09 [-0.55, +0.73] |

A won run stops early, so playloop's whole-run figure falls when it wins more;
the shared days are the fair reading (43 of its 64 pairs were cut to them).

Capable could still hide a loss of about 4% of resident-days. Its one lost
Haven is the only one in 128 capable runs here. Playloop could hide about 5%.

### What the gifts cost (says where to look, does not judge)

| | capable | playloop |
|---|---|---|
| kcal villagers' gifts burned, per resident-day | 8.2 | 10.3 |
| as a share of all food eaten | 0.38% | 0.37% |
| burn eaten back | 102% | 96% |
| villager meals under 95% of need | 19.5% -> 18.8% [-2.0, +0.5] | 17.2% -> 15.5% [-3.6, +0.04] |
| villager meals under 60% of need | 0.97% -> 0.55% [-0.97, +0.02] | 1.71% -> 0.95% [-2.3, +0.4] |
| casts per fight, away | 0.42 -> 0.34 [-0.12, -0.05] | 0.44 -> 0.33 [-0.16, -0.06] |
| casts per fight, on the board | 2.62 -> 2.58 [-0.32, +0.21] | 3.42 -> 3.29 [-0.62, +0.38] |
| starved, whole arm | 1 -> 1 | 0 -> 3 |

- **No clear harm, and one clear change in play:** away from Haven villagers cast
  about a fifth to a quarter less often. Both intervals leave out zero. The
  cause is below.
- Paying for gifts did not make meals shorter. The food cost is small.
- Playloop's three starved were each looked at; see below.

### Why villagers cast less away from Haven

It is the food cost, not a better choice of moment. Nothing in the seven changes
how a villager picks a moment in a fight away. What is new there is one gate:
a use is refused if it would carry someone past hunger 80, as on the board.

Eight of the after arm's seeds (85801-85808) were run again with a read-only
counter of those refusals, one per gift per fight:

| | capable | playloop |
|---|---|---|
| casts per away fight, before -> after, these seeds | 0.35 -> 0.29 | 0.43 -> 0.32 |
| refused for hunger, per away fight | 0.09 (40 in 441) | 0.09 (36 in 416) |
| hunger when refused, mean of 100 | 86 | 91 |
| of that, from gifts not yet eaten back | 2 | 2 |

- The refusals are about as many as the casts that went missing.
- They were hungry from the day, not from their gifts: most owed nothing.
- Peacemaker (26) and Field Medicine (29) were refused most. Both are human
  skills by the game's own data, not gifts. Charging them was a mistake; it is
  mended in "After the 64" below.
- Eight seeds, already seen: this explains the drop, it does not measure it.

### The three who starved in playloop

Both runs were replayed with a read-only tracer and came out the same as in the
64. **No gift's cost had a hand in any of the three.**

| seed | day | who | where | the pantry | gifts in the days before |
|---|---|---|---|---|---|
| 85830 | 32 | Henry Levy, the bearer | at Haven's edge, exiled | well stocked, and closed to them | none used after day 27; went to bed with 831 kcal and 4 health |
| 85848 | 29 | Caleb Jones | home | empty; nothing for them from day 18 but two part meals | none used, nothing owed |
| 85848 | 29 | Luis Fernandez | home | empty; nothing for them from day 19 but two part meals | none used, nothing owed |

- In 85848 all of Haven's gifts together had burned 258 kcal by day 18, when the
  stores ran out. One person needs about 2,000 a day.
- The same famine reached that Haven in the before arm, on the same days. There
  the test player answered with half rations on day 20 and nobody starved. In
  the after arm it answered with a forage in the marsh first, and Haven ate half
  only from day 26.
- In the capable arms one person starved in each (1 -> 1). Neither was traced.

### What this cannot say

- The seven changes were judged together. None can be credited or blamed.
- The bearer's third-depth choice was never made in these runs, so Iron Warden's
  blow is untested by them.
- What a gift becomes was as it is today in both arms: every rare or uncommon
  gift was offered the strange pair, Mending Hands included. The families are
  mended on their own branch, after this.

## After the 64: a villager's human skill is not charged as a gift

**This came after the 64 and is not part of what the 64 judged.** The after arm
charged every use alike and refused it past hunger 80, so a hungry villager was
refused a bandage or a stare. Now a villager's human skill has no gift's price
and hunger does not refuse it (`useKcalFor` in foodPower.js, d7431921d8). The
bearer still pays. That is our decision for now; what a human skill should cost
anybody is an open question for Steve, logged with the prices in
`docs/OPEN-QUESTIONS.md`.

A small extra change comes with it. Tripwire, Hogtie, Shoulder Check and Come
Get Some already cost a villager food away from Haven before this stack. They
are human skills too, so they no longer do.

### Its size on eight seeds

85801-85808, 90 days, both bots, three versions on the same seeds: before
(`sb0`), the after arm of the 64 (`sb1`), and that same arm with only this fix.
48 runs, none failed. The before and after runs came out byte for byte as they
did in the 64. Totals over the eight seeds:

| | capable: before / after / fixed | playloop: before / after / fixed |
|---|---|---|
| fights away | 435 / 441 / 426 | 387 / 416 / 320 |
| wounds dressed in a fight away (Field Medicine) | 46 / 30 / 52 | 48 / 56 / 27 |
| people who can dress a wound and ended a fight away badly hurt or dead | 54 / 38 / 42 | 48 / 80 / 11 |
| ... of those, never dressed it | 17 / 20 / 11 | 21 / 42 / 2 |
| deaths in fights away | 11 / 11 / 9 | 16 / 21 / 11 |
| all deaths | 9 / 9 / 8 | 26 / 34 / 20 |
| kcal burned by villagers' gifts | 0 / 45,774 / 35,544 | 0 / 69,514 / 47,896 |
| casts per fight away, gifts and skills | 0.35 / 0.29 / 0.51 | 0.43 / 0.32 / 0.31 |
| lost Havens | 0 / 1 / 0 | 0 / 1 / 1 |
| wins | 0 / 1 / 0 | 5 / 4 / 5 |

"Badly hurt" is under 60 health at the end. "Deaths in fights away" counts every
fight that ended in a death, contest fights included, where another settlement's
people fight too, so it can be more than "all deaths".

- **Wounds.** Of the people who could dress a wound and came out badly hurt or
  dead, the share who never did went 37% before, 53% after, 25% fixed (38 of
  102, 62 of 118, 13 of 53, both bots). That is the refusal going away.
- **Deaths away** were 27, 32 and 20, in 822, 857 and 746 fights: 3.3%, 3.7%
  and 2.7%. Too few to call; nothing points to harm.
- **Food burned** by gifts fell by 28% against the after arm, from 115,288 to
  83,440 kcal, about 0.24% of what the villagers ate.
- Playloop's dressings fell because fewer of its people were hurt, in fewer
  fights. Capable's rise in casts is mostly Haymaker and Peacemaker.
- **What this cannot say.** One changed use sends a whole run down another road,
  and eight seeds are few. These seeds were also already seen. Only the first
  bullet is what the code itself does; the rest is direction, not proof.

## What the final tip changes in play

The seven above, as judged by the 64, and since then:

8. A villager's human skill costs no gift's food and is not refused for hunger.
   Measured on the eight seeds above only.
9. Tripwire, Hogtie, Shoulder Check and Come Get Some cost a villager nothing
   away from Haven, where they did before the stack. Same runs, same limits.

The join with lead/next (ecc90a6d7e, a second gift's choice waits its turn) adds
no change of its own. The joined tree has had no runs.

## Correction, 2026-12-25

The stack was called ready at `d8e709f669` on a green quick run. That tip left
three slow green-list tests failing, which quick does not run:

- `scripts/test-drama-transitions-20261007.js`
- `scripts/test-brawler-flee-truth-20261008.js`
- `scripts/test-combat-r7-20261009.js`

The first asked for the old wording and was mended in lead/next. The other two
run part of the game without `villager-magic.js` and stopped on a missing
`villagerMaxHealth`; batch 1's branch gives it the plain 100 as a default.
Nothing in play changed. Since then, every ready tip also runs the slow green
tests that name what it changed.
