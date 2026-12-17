# Physical heir: some villagers refuse the System (2026-12-17)

**Why.** A physical run (the bearer takes no System ability) is meant to be
winnable at the Table (Steve: "the table prices the run, never gates on
godhood; reachable by competent non-god play"). When a physical bearer fell,
every villager already held magic, because every villager took the first
knack at System arrival and every sheet after it. The successor was always a
magic holder, so a physical run stayed physical only while its first bearer
lived. The coordinator decided (option b): some villagers stay free of magic
by their own temperament and history, read from the data each person already
has, with no flat roll.

**What changed.** `tracks.json systemRefusal` and `villagerRefusesSystem`
(villager-build.js) read four parts of the person and add them: how they meet
the unknown (`personality.curiosity`), their temperament, how much their old
work leaned on systems (the occupation's `abilityWeights.system`), and their
secret fear (`waking up with someone else's name`, `the person they become
when angry`). At 3 or more the person refuses: no first knack
(spawn-knack.js), every level-up sheet kept whole with one line said once
(villager-build.js), no magic grant through the single gate
(game.js `npcGrantAbility`, which party-bond now respects), and the fusion
pellet passes over them (progression.js). Their deeds still raise their track
levels and they still learn human skills. The player and the current bearer
are never read (the player chooses for themselves).

About 1 starting villager in 10 refuses (12 of 110 on non-goal seeds
9101-9110; none on 2 of those 10 seeds), plus newcomers who read the same way.
Proof: `scripts/godpath/test-system-refusal.js` (default seed 9101; also 7 and
1), five mutants killed (refusal-grant-gate-gone, refusal-knack-gate-gone,
refusal-sheet-taken, refusal-ignores-curiosity, refusal-pellet-to-refuser).

## 64 holdouts, the physical case

paths-win `physical` (reference bot, the bearer refuses every offer), seeds
27101-27164, 250 days. Two arms on the same tree: refusal on (`refuseAt` 3)
and off (`refuseAt` 99, nobody refuses). paths-win now records, for each new
bearer, how many living non-bearer villagers held no magic when they took
over (`heirsFree`). Tree: the content of d20bc090e (agent/w10 before the
merge of garden-revamp-goals at 5cad74804); every arm and goals run below used
it.

| | no refusal | refusal |
|---|---|---|
| wins | 36/64 | 44/64 |
| reached the Table | 54 | 55 |
| first bearer replaced | 57 | 56 |
| a magic-free villager alive at that succession | 5/57 (mean 0.09) | 52/56 (mean 2.64) |
| first successor held no magic | 0/57 | 6/56 |
| successors with no magic, every succession | 0/234 | 20/204 |
| physical at the end (won) | 7 (7) | 17 (11) |
| physical at the end and reached the Table | 7 | 16 |
| no bearer ever held magic (won) | 7 (7) | 12 (9) |
| ends | 36 won, 18 downgraded, 10 village lost | 44 won, 11 downgraded, 8 village lost, 1 lone death |

Paired by seed: 17 seeds won only with refusal, 9 only without (sign test
two-sided p about 0.17). The win gain is not established; refusal also moves
the RNG stream (a refuser draws no knack), so single seeds diverge. What is
established: a physical successor now exists in almost every succession
(52/56 against 5/57), and physical runs at the end went from 7 to 17 with
Table reach unchanged.

The village chooses the successor by trust (ledger.js), not by build, so most
successions still go to a magic holder (6 of 56 first successors were
physical). Whether the physical bearer should court the magic-free villagers'
trust, or the village should weigh the build, is a question for Steve
(below).

## Goals screen (goal seeds, 16)

goals-eval on the goal seeds (screen 16), capable and playloop, each arm on
its own tree; the screen compares each to the reference baseline.

| goal | capable off | capable on | playloop off | playloop on |
|---|---|---|---|---|
| food-limits | met | missed | met | missed |
| skills-make-or-break | missed | met | met | met |
| every other goal | same verdict in both arms | | same verdict in both arms | |

Goals missed in both arms (not this change): capable food-solution-power,
abilities-make-or-break, abilities-used, selfishness-by-personality,
info-both-ways; playloop food-solution-power and abilities-used.

food-limits flipped met to missed with refusal in both policies. On the
goal seeds it hangs on lostSaved (runs the fed arm saves), 2 and 3 without
refusal against 0 and 1 with it; residentDaysGain is under its 0.1 bar in
all four. Confirmed on the 64 confirmation seeds (50101-50164), both arms:

| food-limits, 64 confirmation seeds | off | on |
|---|---|---|
| capable | met (lostSaved 8, residentDaysGain -0.009) | met (lostSaved 13, residentDaysGain 0.019); goals-eval verdict: not confirmed, met in 98.9% of resamples |
| playloop | met (lostSaved 7, residentDaysGain 0.054) | met (lostSaved 15, residentDaysGain 0.132) |

Not a slip: the goal-seed knife-edge. No goal slipped on 64.

Raw runs and goals output are on D:\owtmp\w10 (ph-on-*, ph-off-*,
ge-heir-*, gc-heir-*, gp-heir-*). `summary.json.gz` holds one row per run for both arms
(tenure with heirsFree, ends, closes) and the goals reports.

## Questions

- Succession by trust only, or should a physical village weigh the build?
  (a) leave it: the bearer must earn a refuser's trust; (b) the physical bot
  courts refusers' trust; (c) succession weighs the fallen bearer's build.
  Recommendation: (b) first, it changes only the bot.
- Is about 1 in 10 the right share of refusers? It comes from the weights,
  not a roll; refuseAt 2 would roughly double it.
