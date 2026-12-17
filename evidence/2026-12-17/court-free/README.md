# The physical bot courts the magic-free (2026-12-17)

**Why.** Coordinator Q1 (b): the physical bot courts the trust of
magic-free villagers; change only the bot. The village hands the System to
whoever trusts the fallen bearer most (ledger.js playerDeath), and on the
physical case only 6 of 56 first successors held no magic, though a
magic-free villager was alive at 52 of them (evidence/2026-12-17/physical-heir).

**Change (979717824).** For the physical arm (`AMBITION_PATH=physical`), once the
System is here:
- talk: capableTalk ranks people who hold no magic 120 points up
  (`ctx.capCourt`, ambition.js `courtFree`), so the bearer keeps talking
  with them after they already trust the bearer;
- gifts: once a day at Haven, while the most trusting magic-free person
  present trusts the bearer no more than the most trusting magic holder,
  the bearer gives them a meal of the bearer's own food (`courtGift`).
  Past 90, trust moves one point and only for a real meal.

`COURT_FREE=0` is the counterfactual. paths-win now records, for each new
bearer, the top trust overall and among the magic-free on the day before
(`heirTrust`, `heirFreeTrust`).

**Run.** paths-win `physical`, seeds 27101-27164, 250 days. Court on and
off on the same tree: agent/w10 at 979717824 (garden-revamp-goals 937029df7
plus this change).

| | court off | court on |
|---|---|---|
| first bearer replaced | 61 | 59 |
| a magic-free villager alive then | 53 | 50 |
| **first successor held no magic** | **10/61** | **8/59** |
| every succession with no magic | 24/252 | 27/248 |
| a magic-free villager at the top of trust (alone or tied) | 12 | 13 |
| mean top trust / top magic-free trust | 88.8 / 78.7 | 89.9 / 81.2 |
| a magic holder at 100 | 4 | 7 |
| first succession by day 20 | 24 | 17 |
| physical at the end (won) | 8 (4) | 10 (7) |
| wins | 40/64 | 38/64 |
| reached the Table | 54 | 53 |

Paired wins: 12 seeds won only with the court and 14 only without.

The earlier 6/56 was measured on the tree before the merge with
garden-revamp-goals (the physical-heir README). On this tree the same
measure reads 10/61 without the court.

**Reading.** Courting does not measurably change who inherits: 8/59
against 10/61. Two things block it:
- By the first succession (median day 31; 17-24 of about 60 by day 20),
  the village's favourites already trust the bearer at about 90. Several
  are magic holders, and a magic holder is at 100 in 4-7 runs.
- Past 90 a point costs a real meal. The court has only the bearer's own
  food to give, and a probe of one seed (27112) shows a gift is made on
  about a third of the days it is wanted.

When a magic-free villager does share the top, the roster order breaks
the tie.

The rule stays as built and is cheap. Moving this measure would take a
game rule, such as a fallen bearer naming an heir, or succession weighing
the bearer's build. That is a question for Steve, not a bot change.

Raw runs are in D:\owtmp\w10\ctv-*. `summary.json.gz` holds both arms' runs
with tenure and trust at each succession.
