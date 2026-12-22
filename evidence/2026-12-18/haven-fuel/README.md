# Haven's fuel and asks under a muster (2026-12-18, agent/w11 round 7)

w6 found four defects in water and upkeep on non-goal seeds 62001-62008.
On those seeds the capable bot's bearer was under 15% water on 15% of days.
This round fixes all four. Code: `src/js/havenWork.js`, `src/js/shelter.js`,
`src/js/game.js` (hearthBoil, assignTask), `src/js/havenLife.js`,
`src/js/playloop-haven.js`, `src/js/storage.js`, `src/data/migration.json`
(muster.woodlotTasks), `src/css/playloop.css`. Test:
`scripts/godpath/test-haven-fuel.js` (25 checks; every section has a failing
control). Mutants `hf-*` in `scripts/mutants.json` (9, all killed).

## The four defects and what changed

1. **A wood ask during a muster was accepted and never worked.** The card
   read "Each day: gather wood". Wood was neither a hall task nor a yard task,
   so `musterPlan` treated it as work beyond the yard. A sheltered asker went
   only with a crew of at least `crewMin` (2) who had the nerve
   (`musterWillGo`). A lone asker, or an anxious one, was held every day, and
   the card said nothing about it.
   - **Woodlot rule.** `migration.json muster.woodlotTasks: ["wood"]`. While
     the yard is open (no wave-4+ monster within `yardReach`), wood is yard
     work: worked in pairs, and a lone cutter takes a partner from the hall.
     That is the same rule as `havenWoodlotOpen` for upkeep cutting. Once the
     monster is within reach, cutting is work beyond the yard again: a crew
     with the nerve still walks out.
   - **The ask says so.** `havenYardHold(vid, task)` gives a structured hold.
     - A wood ask while the woodlot is shut is accepted. The card's sub and
       the accept line say why: "<They> cut only on a day two of them have
       the nerve to walk out. The hearth burns what the pile and the stash
       hold (N logs)."
     - The row reads "Each day: gather wood (only with a crew)".
     - A held yard ask (water) is refused. It shows disabled with its reason,
       and `assignTask` refuses it too.
     - The row reads "Each day: fetch water (held: muster)". It uses the
       structured `short` field, not a split of the sentence, and is pinned
       by the test.
2. **The play loop has no Boil press.** Decision from the canon
   (STEVE-ANSWERS, "Steve's calls on the proposal", 2026-12-18): "Water:
   'Haven's job (Recommended)'. 'Keep it as built. The cistern and the haulers
   carry the pressure, and the body's thirst is the clock on every trip
   away.'" Boiling stays Haven's job, so no press was added. The real defect
   was the hearth stalling while there was fuel to burn: see items 3 and 4.
3. **No player action put logs on the woodpile.** Carried wood never reached
   Haven's fire. Logs and branches put in the hall's stash (the existing
   stash donate) are now Haven's fuel, and the donate line says so: "The
   hearth burns them when the woodpile runs short." This uses the stash's
   precedents, which already count pile plus stash: wayfarers.js
   `_wfWood`/`_wfTakeWood` and gardenCultivation.js. The pack itself is never
   burned (that is a test control).
4. **hearthBoil burned only v.wood.** `havenFuelLogs()` is the pile, plus the
   stash's logs, plus its branches at a third of a log each
   (FIRE_BURN_TICKS / FIRE_BRANCH_TICKS, the field fire's own ratio).
   `havenBurnLogs(n)` burns the pile first, then the stash. Both the boiling
   and the night fire (`havenUpkeepDay`) use them. When the stash is burned
   the hearth says so. A cold hearth with the woodlot shut says why.

## A regression found by re-measuring, and its fix

The first cut (be64e1c68a) put wood in `yardTasks`. That made a shut woodlot
hold every wood ask, including bold crews who used to cut. On 62001 capable,
shut-day ask cuts went from 21 (189 logs) to 0, and cold nights from 6 to 45.
The fix (5af81b5da6) is the woodlot rule above: the yard's rule applies only
while the yard is open.

## Panel: per hearth call, seeds 62001-62008, 90 days

These are non-goal seeds and were not used for tuning. B = lead tip
053978696, A1 = be64e1c68a, A2 = 5af81b5da6. Each game day counts once.
"Low water" means the bearer is under 15. A "stall" is creek water held with
nothing boiled.

| | capable B | A1 | A2 | playloop B | A1 | A2 |
|---|---|---|---|---|---|---|
| low-water days | 17.7% | 28.2% | 17.5% | 13.3% | 11.7% | 11.3% |
| mean hydration | 70.7 | 58.1 | 68.9 | 76.8 | 80.1 | 81.6 |
| boil stalls | 17.4% | 26.2% | 16.4% | 30.7% | 23.4% | 23.8% |
| cold nights | 99 | 148 | 82 | 283 | 220 | 208 |
| stash fuel burned (logs) | 0 | 186 | 279 | 0 | 210 | 234 |
| villages lost | 3 | 4 | 3 | 1 | 2 | 3 |
| mean end day | 83.3 | 80.3 | 78.4 | 114.6 | 118.1 | 110.6 |

Read honestly:
- **Play loop.** Stalls, cold nights and low-water days fall.
- **Capable.** Water is flat (17.7% to 17.5%). Cold nights fall.
- **Losses.** Play-loop losses rise 1 to 3. Both new losses are raid scatters
  (`runEnd.why: "scattered"`, days 82 and 95). The raid is still a roll
  (`havenRaidTick`, w8's lane). On 62007 the tip's run ended on day 64 at the
  Table, and A2 lived on to day 82. Eight seeds cannot separate this from
  divergence.
- **What this shows.** These numbers do not show a survival improvement, and
  no improvement is claimed. The goals eval is the gate (`goals-eval.js`,
  run on the merged head; see the report).
- **Capable 62003 got worse on A2** (low water 17 to 40, cold 13 to 42). I
  traced it (woodwhy, in the summary). On the tip, every one of the 152
  shut-day wood cuts on that seed was the bearer's own villager, who is
  never mustered. The bot had asked the bearer for wood on day 36. On A2
  the bot never gave the bearer that ask: the runs had diverged by then.
  Every A2 wood asker was a sheltered villager, and the woodlot was shut.
  The same rule applies to the bearer on both trees (an unsheltered asker
  is never held), so this is divergence, not a rule change.

## Phone pass: 390x736 and 390x844, trusted touch only

Recipe: `muster-browser.js` (prepared scene, labelled in its header). Run:
`PLAYWRIGHT=<package> node muster-browser.js <root> <outDir>`. Final run on
5af81b5da6, both sizes passed:
- The person card's ask row reads "Each day: gather wood (only with a crew)"
  on one line (`shots/04-person-*.png`).
- The ask list scrolls by trusted swipes inside the list. The water choice
  is shown with its reason (`shots/06-*`). A trusted tap on it changes
  nothing: same card, same assignment (`shots/07-*`). Back returns to the
  person.
- w13's line `.pl-choices.scroll > .pl-choice { flex-shrink: 0; }` (from
  cae28753a) keeps the scrolling rows at their full height. Before it, a
  two-line row was squeezed.
- The disabled water choice does not look disabled. playloop-haven.js
  `choiceBtn` marks a refused choice `disabled` with class `dim`, but
  playloop.css styles neither `.pl-choice:disabled` nor `.pl-choice.dim`.
  Only the reason in its sub line tells it apart. This was already true for
  every refused Haven choice before this round (for example the refused
  shelter row). It is not changed here, because the fix would restyle every
  card. Flagged for the lead. [needs-eyes]

Pre-existing at 390x736, identical on the baseline 053978696 (in the
summary): the mustered evening card is 803 px tall, and the person card is
762 px (a long two-line eyebrow). Both overflow the screen. The recipe lets
those frames scroll. They are not caused by this round and are not fixed
here (the evening card is w12's muster card).

Failed pilots:
- **Kept:** the baseline run (both sizes fail: 736 on the person card's
  scroll; 844 because on the tip the wood tap accepted silently, so no Back
  appeared). Also the be64e1 run (736 fails on the person card's scroll;
  `shots/failed-pilot-be64e1-evening-736.png`). Traces for both are in the
  summary.
- **Not kept:** one more failed pilot of the final recipe. A tap on the
  disabled wood choice, while it sat below the list's fold, hit "Set out
  again" and went to dawn. Its directory was overwritten when the recipe was
  fixed (trusted swipes inside the list, and an elementFromPoint check
  before each tap). It is gone, and this note is all that is left of it.

## Files

- `summary.json.gz`: the panel aggregates and per-seed results for A1 and A2
  against B, the 62003 woodwhy trace, and the browser traces (final, failed,
  baseline).
- `shots/`: the final pass, plus one frame from the be64e1 failed pilot.
- `muster-browser.js`: the phone recipe.

Raw per-seed traces stay on the scratch disk.

## The stash says what it refuses (w13's busy-work audit, added in round 7)

The pack offered "Stash" for every material. `donateMaterial` then returned
null with no word for the ones the stash has no home for: bone, feather,
antler, shell, quill and tusk from butchering, and ammunition. The press did
nothing.
- `isStashableMaterial(mat)` (storage.js, from MAT_DEFS) decides what the
  stash keeps.
- The pack row (app.js `renderInvInline`, which is also the play loop's
  menu > Pack) offers Stash only for those.
- `donateMaterial` says why when it refuses: "The stash keeps building
  stuff: wood logs, branches, ... Bone has no place there; keep it in your
  pack, or leave it."

Whether bone and the rest should get a home in the stash is a design
question. It is not decided here, because a stash pile nobody uses would be
busy work.

Proof:
- `scripts/godpath/test-stash-refusal.js` (10 checks; control: wood is
  stashed and not refused).
- Mutants `sr-refusal-silent`, `sr-stashable-all` and `sr-pack-offers-all`,
  all killed.
- Phone pass with `stash-browser.js` at 390x736 and 390x844, trusted touch
  only. The bone row shows only "Leave it"; the wood row shows "Stash".
  Reaching wood's Stash needs trusted drags inside the pack list. A tap
  moves both logs into the hall stash, and the hearth line is said
  (`shots/stash-03-*`, `shots/stash-04-*`).
- Baseline 053978696, as the failing control, fails at both sizes: bone is
  offered Stash (`shots/stash-baseline-bone-offered-844.png`).

Failed pilots of the recipe:
- **Kept** in `stash-traces.json.gz`: sbr-2 to sbr-7. In those runs the tap
  on Stash reached the button (pointerdown) but no click followed, because
  the list was still flinging from a quick swipe. Waiting for the list to
  settle and a longer touch did not help. A drag that stops before the
  finger lifts did.
- **Not kept:** sbr-1. It swiped outside the pack list, so the list never
  scrolled. Its directory was deleted before the next run.

## Goals eval

Run as `goals-eval.js --par 2`, varied landing, on affe91f901: this round's
fuel and ask fixes merged with the lead's ed311c4a03. It finished with no
confirmed slip. Four goals missed on the 16-seed screen and were rerun on the
64 confirmation seeds:
- **food-limits (capable):** missed on the confirmation seeds, but met in
  28% of resamples, so not confirmed. hungryShare 0.183, residentDaysGain
  0.024, lostSaved -1. This weakening is the same one w5's r2 eval noted.
- **food-solution-power (playloop):** missed, but the confirmation baseline
  misses it too.
- **skills-make-or-break (playloop):** met on the confirmation seeds.
- **run-length (capable):** met on the confirmation seeds (mean end day 119.3).

Not covered by this eval: the stash refusal and the `why` change came after
it. Both are UI and engine refusals that no bot presses.

## Re-pass after merging the lead tip 26df60ce5b (2026-12-21)

The lead's `.pl-choices.scroll > * { flex-shrink: 0; }` rule covers mine, so
I kept the lead's rule and dropped my `> .pl-choice` copy. Both recipes
passed again at both sizes on the merged tree, with the same pre-existing
overflows at 736 (the evening card and the person card).

Both recipes now take an optional `CHROMIUM=<executable>`. The installed
Playwright package had been updated past the browser build on this machine.
