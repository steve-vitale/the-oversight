# Garden sow, joined to lead/next: why each bed was sown, the direct proof, and the phone

Branch `agent/w8-garden-sow-join` was cut from lead/next at 6c239a38d5. It holds:

- 11a7d21991: merges agent/w8-garden-sow, including the garden sow 16 terms and result (thin, no verdict).
- 685bbbfc46: adds `gardenSowReasons`, the direct scenes and their control, and changes test-garden-cultivation on purpose.
- The commit that adds this note: a resident's sowing and the keeper's answer now reach the dawn screen.

## Ordinary play rarely meets a resident who may sow

In garden sow 16, a resident sowed a bed in only some runs:

- 8 of 16 playloop runs;
- 4 of 16 capable-answers runs.

That is below the 8 runs per bot the terms required, so the set has no verdict. On seed 79801, with the observer described below, neither bot had a resident-sown bed at all. The sow is therefore proven by direct scenes, not by sims.

**The effect over a whole run is not measured.** Exposure was thin, so there is no verdict. The proof is the direct scenes below.

## The missing split, now recorded

The sow rule now lives in one function, `Game.gardenSowReasons(vid)`, which returns `{trade, magic, learned}`. `gardenMaySow` reads it, and nothing anyone does changes.

The new observer `tools/gsprobe4.js` (blob 66bbdbb200) is gsprobe2 plus one field per resident bed: `why`, read at the sow. Its value is `trade`, `magic`, `learned`, or a `+` join of them.

**Neutrality.** gsprobe4 was run against gsprobe2 on this tree with seed 79801, 120 days and SIM_LANDING=varied. For both bots, every field was identical apart from the added `why` (`tools/neutcmp4.js`).

**Exposure.** These runs only show that the field works; they are not a census.
- Seed 87802 (playloop, already spent): no resident bed.
- Seed 87804 (playloop, already spent): 6 resident beds, all `magic`, all with gathered seed.

Per-run bed ledgers are in `summary.json.gz`. Any future census should use gsprobe4.

## The direct scene test, with a control that fails

These checks are in test-garden-sow.js, section 1b. Each reason is tested alone, through a real garden day (`resolveOneAssignment` with task `garden`):

- **trade, magic, learned rows:** the bed is sown by that resident, and `gardenSowReasons` names that reason and no other.
- **The same scene with that reason taken away:** nothing is sown. Everything else in the scene stays the same.
- **The player:** has no sow reasons. They are not gated and not counted.
- **Control:** the old trade-only rule is put back into `gardenSowReasons`. The magic and learned scenes then sow nothing, while the trade scene still sows. So these checks fail without the new rule.

test-garden-sow passes 37 of 37.

New mutants:
- garden-sow-reasons-trade-lost;
- garden-sow-old-rule;
- garden-sow-word-not-kept;
- garden-keeper-word-not-kept.

garden-sow-magic-ignored and garden-sow-harvests-ignored were pointed at the new function.

## What the phone showed, and the fix

A resident's sowing and the keeper's answer were spoken with `say` only. They went into the log, and no play-loop screen reads the log. On the phone this meant:

- a bed appeared under the garden card, described honestly (for example "a plant with jagged leaves and a yellow flower (ripe in 30d)"), with no word of who sowed it or where the seed came from;
- the beds changed hands in silence.

The OPEN-QUESTIONS row said "Both are said aloud; nothing changes hands in silence." On the phone that was false.

The fix: both lines are now also kept for the next dawn screen through `nightNote`, in the same words as before. That covers the keeper's answer (hands over or keeps) and a resident's sowing, including where the seed came from. Tests: test-garden-keeper-offer (13/13) and test-garden-sow.

## Screens (prepared scenes)

The scenes were set up by hand before any tap:

- the run's calendar start was moved into late spring (this tree's dates start in winter, and nobody sows then);
- one resident was given garden magic and one crop they know, which grows wild here and is in season;
- other residents' garden magic and plant trades were set aside;
- the beds were given to a steady, fair-sharing resident who took them up themselves;
- an empty bed was added.

From there everything was real taps: Stay and tend Haven, Go to the fire, Sleep, then opening the dawn list. The service worker and caches were cleared before the screens.

| Screen | What it shows |
|---|---|
| `736-garden-resident-bed.jpg`, `844-garden-resident-bed.jpg` | Before the fix: the garden card shows a resident's bed, with no word of who sowed it |
| `844-dawn-strip-sow.jpg`, `844-dawn-sow-whole.jpg` | After the fix, 390x844: the dawn screen leads with the sowing, whole, with where the seed came from |
| `736-dawn-strip-keeper.jpg`, `736-dawn-keeper-and-sow-whole.jpg` | After the fix, 390x736: the keeper hands over the beds, then the new keeper sows. Both lines are whole on one screen. |

One thing seen, not changed: the keeper line runs a description into the middle of a sentence, so it reads "asks A woman, maybe 50s". The capital comes from `displayName` and predates this branch.
