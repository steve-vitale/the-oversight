# Ember Heart off the board, measured alone (w6, 2026-12-24)

Base 954a0592ea against 6c4b84672e. Same seeds, same bots, 90 days, varied
landings, `scripts/goals-probe.js` with a read-only observer loaded first.
Per-run records are in `runs.json.gz`.

Seeds: 82001-82016 and 82201-82216 are used. 82101-82164 was set aside for a
64-pair run that was not needed; three base runs on it finished (capable 82101
and 82102, playloop 82101), nobody read them, and nothing was compared.

**No effect at all in ordinary runs.** That a villager is saved off the board is
proven only by the tests, not by any campaign here.

## Ordinary runs: seeds 82001-82016, 16 pairs a policy

| | capable | playloop |
|---|---|---|
| blows answered off the board, bearer | 0 | 0 |
| blows answered off the board, villagers | 0 | 0 |
| kcal burned off the board | 0 | 0 |
| resident-days lost | 0.0% | 0.0% |
| Havens lost | 2 -> 2 | 4 -> 4 |
| wins | 0 -> 0 | 5 -> 5 |
| deaths | 20 -> 20 | 50 -> 50 |

The totals are the same in every pair. In 32 runs only three killing blows off the
board reached a villager outside a settled fight, and none of those people held
it (checked by replaying seeds 82013 and 82014). At the end of a run about one person in thirty does (12 villagers and one
bearer over 32 runs). It answered nothing, so by the lead's rule there was no
64-pair run.

## Prepared runs: seeds 82201-82216, 16 pairs a policy

Not normal play. Every grown villager and the bearer were given Ember Heart
once, in both arms, so the new route could be seen working in a whole campaign.
(They may still swap it away: 173 villagers and 18 bearers held it at the end.)

| | capable | playloop |
|---|---|---|
| answered off the board, bearer | 0 -> 0 | 0 -> 2 |
| answered off the board, villagers | 0 -> 0 | 0 -> 0 |
| kcal burned off the board | 0 | 1,200 |
| answered in a fight (board or field), all | 8 -> 8 | 10 -> 11 |
| resident-days lost | 0.0% | -0.5% [-1.4%, 0.0%] |
| Havens lost | 2 -> 2 | 4 -> 4 |
| wins | 0 -> 0 | 4 -> 4 |
| deaths | 19 -> 19 | 45 -> 43 |

Deaths by cause, playloop: monster 9 -> 8, starvation 2 -> 1, the rest the same.
Capable: the same.

Three killing blows off the board reached a villager in the prepared runs, and
none was answered (seeds 82202 and 82214 replayed to see why). Two of the three
no longer held it. The third did, but was too hungry to pay: at hunger 66 the
price would have taken them past 80, where the game stops a villager spending
food. That is the food price working, not a missed route.

## Saves from animals

Both off-board saves were from an animal: seed 82211, days 17 and 86, the bearer
hunting, a black bear each time. So a change that brings more hunting will bring
more of these. That adds to Ember's saves for the bearer first; no villager was
saved from an animal here.

## What this does not show

- How often it saves a villager from a raid, an ambush or a stranger's
  off-screen kill. No such blow landed on a holder who could pay. The routes are proved
  only by `scripts/godpath/test-ember-anywhere.js`.
- Anything about how good Ember Heart is. It is rare, and this changed only
  where it works.
