# Merging the mutation standard into garden-revamp-goals (2026-12-15)

The standard (agent/w3, 8c39fb8ed3) was measured on 7509b53b39. Merging it
onto the branch that has the pot, assembly, villager abilities, diversity and
paths work needed these changes.

## Catalog

- 38 new mutants got an `area`. Food: the pot. Abilities: villager abilities,
  assembly, own actions. Conversation: commons deal, fire tongue. Goals:
  `goal-abilities-inert`. Paths: paths-win.
- Two new areas in `scripts/mutation-standard.json`:
  - `instruments`: sim bots and the goals probe. It may mutate only
    `scripts/policies/` and `scripts/goals-probe.js`, through the area's
    `files` regex, which `catalogCheck` honours.
  - `paths`: a sim area for `scripts/paths-win.js`.
- Two older mutants were moved by my own changes and were rewritten at their
  real call sites:
  - `food-villagers-skip-own-catch` now hits the pot-aware `ownEat`.
  - `ability-tier-cost-free` now hits the assembly `base`.
- Results:
  - `test-mutation-catalog.js`: 7/7.
  - `mutation.js --only` on our 34 check-carrying mutants: 34 killed.
  - `mutation-standard.js --only` on the 2 area-only mutants: both killed
    (by test-food-pot and test-assembly).
- `sim-harness.js`: my old `Module._extensions` mutant block called `.some`
  on what `mutant-fs.install()` now returns (an object). It is removed;
  mutant-fs covers bots too.

## Two green-list food tests the pot broke (full list, not quick)

The standard's baseline pass showed 16 food-area tests failing with no
mutant. 14 fail the same way on w3's own head: old scripts that do not load
through the harness ("reading 'Game'", index.html grep). Two passed there and
failed here. A bisect in a scratch worktree puts both on 726a00615b (the pot):

- `test-food-granularity-20261008.js`, "starving village eats spoiled and
  gets sick". The premise was false before the pot.
  - The "spoiled" strips used spoilDay day()-1. Since preservation_instinct
    (2026-10-14) `isSpoiled` is false for them, so the block measured sickness
    from something else and passed by accident. With production zeroed it
    fails even on the commit before the pot.
  - Fixed: day()-20, as test-meals-like-people already does for the same
    reason, in both spoiled blocks.
  - Same assertion, now true for the stated reason.
- `test-meals-like-people-20261008.js`: tastes (loved, complained) and cook
  credit.
  - The pot puts a sharer's catch in the pantry as generic "Foraged food".
    It spoils first, so it is eaten first, and "the pantry holds only meat"
    stopped being true.
  - Fixed: those blocks run with no catch coming home (`forageNothing`). The
    test's old knob, providesPerDay=0, stopped driving production on
    2026-10-09. The assertions are unchanged.

## Did the pot cost villagers their tastes in real play?

No. Capable bot, 40 days, seeds 31001-31004 (not goal seeds). Counted at
`remember`:

| | loved | complained | cook credited | meals | pot meals |
|---|---|---|---|---|---|
| before the pot (7509b53b39) | 1 | 0 | 1 | 1844 | 0 |
| now | 6 | 5 | 3 | 1712 | 746 |

Taste moments are still rare, about 1 in 150 villager meal-days. The pot's
catch is generic "Foraged food" with no kind, so it never meets anyone's
taste. Depth gap, not fixed here: a carried catch could keep its kind (a
hunter's meat, a forager's greens). That touches stack merging and spoilage,
so it needs its own sims.

## A fourth paths mutant

The paths area had 3 mutants, and the standard asks for at least 4.

- `paths-storm-door-shut` makes the Table never find the chaos road's storm
  door earned.
- `paths-win.js` gained `--require-door <case>=<door>`.
- Baseline: seed 27007 wins through the storm door on day 75.
- Under the mutant, the same seed still wins on day 75, but through another
  door.
  - `--require-win` would have let it survive.
  - `--require-door road:chaos=storm` kills it (21 s, 2 seeds x 110 days).
