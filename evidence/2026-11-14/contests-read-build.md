# Contests and events that read the build (plan Phase 4)

Date: 2026-11-14. Branch `worktree-agent-aaf675ff7565d857e`, base `dcae77800`.
Not pushed, not merged, no service-worker bump.

## What changed

- `src/js/challengeOptions.js` + `src/data/challenge-options.json`: one helper,
  `challengeOptions(ctx)`, that reads the bearer's build (abilities by
  path/role/pool, track levels, skills, keepsake lanes, gear, god, contest
  knowledge, health/trauma/sickness) and returns extra options, a meter head
  start and modifiers for a contest, show, crisis, event or late-game beat.
  Each option states its stake and its requirement, "(needs X N+)". A
  requirement the player has never met is not named.
- Contests: 30 ids resolve on a meter (`next: 'METER_JUDGE'`): the category
  templates drop, starve, cookfight, fetch, box, pattern, whoate, informant,
  calorie_run, pantry_raid, wheel, lottery (moot/lies keep their standing
  meter, maw its lengths) and 16 bespoke: hide, duel, tithe, oath,
  beastmaster, riddle, honey, quiet, vigil, cache, longodds, impress,
  exchange, auction, lockpick, tidepool.
- Left on authored WIN/LOSE lines: confession, secrets, guest, sorting,
  witness, price, wrongmap, alibi, echo, windfall, generic. Pit, gauntlet and
  siege stay grid fights.
- The bearer's god contest lean now applies to the bearer's own contests.
- Six crises open one played choice each; 12 new events on days 30-134;
  nine late-game beats (three shows, beg, two raid answers, succession,
  petition, justice) gained a build-gated answer.
- Bots: `scripts/policies/contest-play.js` plans a contest from the stakes the
  game shows; capable and competent use it.

## Screening panel: 4 seeds x 150 days x capable

Observer: `scripts/contest-read-build-panel.js` (read-only wrappers on
`contestChoose`, `_contestEnd`, `_contestDie`, `_contestRefuse`, `tele`; draws
no random number). The same observer file ran against both roots. Baseline
root is an export of `dcae77800`; candidate is this branch's final tree.

    node scripts/contest-read-build-panel.js <seed> 150 capable <out.json>
    seeds 7, 42, 99, 1234, one process per seed

Caution on the comparison: the candidate tree also changes the capable policy
(its contest play), so this is not a Game-only difference. The third table
isolates the policy by running the old contest play on the new game.

All capable runs reached the Table and ended on days 89-93, inside the 150-day
cap.

### Baseline (dcae77800)

| seed | held | won | lost | died | item prizes (tiers) | tier 3+ | run won | bearer deaths |
|---|---|---|---|---|---|---|---|---|
| 7 | 9 | 8 | 0 | 1 | 2,3,3,1,3,2,4,4 | 5 | yes | 6 |
| 42 | 13 | 10 | 2 | 1 | 1,3,3,4,3,3,3,3,3 | 8 | yes | 1 |
| 99 | 6 | 6 | 0 | 0 | 1,2,3,3,4,3 | 4 | yes | 1 |
| 1234 | 4 | 2 | 2 | 0 | 3,1,3 | 2 | yes | 0 |
| total | 32 | 26 (81.3%) | 4 | 2 | 26 | 19 | 4/4 | 8 |

On the ids that are now metered the baseline bot won 18 of 18.

### Candidate (this branch, planning bot)

| seed | held | won | lost | died | item prizes (tiers) | tier 3+ | metered | gated taken | beats (gated) | run won | bearer deaths |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 7 | 5 | 2 | 0 | 3,3,2,3,3 | 4 | 4 | 3 | 11 (8) | yes | 0 |
| 42 | 8 | 6 | 2 | 0 | 1,2,3,1,1,4,4,3,1,3 | 5 | 6 | 5 | 12 (9) | yes | 1 |
| 99 | 7 | 6 | 1 | 0 | 2,3,3,3,3,4 | 5 | 2 | 2 | 11 (8) | yes | 3 |
| 1234 | 13 | 10 | 3 | 0 | 3,3,3,3,3,4,3,4 | 8 | 7 | 6 | 11 (7) | yes | 2 |
| total | 35 | 27 (77.1%) | 8 | 0 | 29 | 22 | 19 | 16 | 45 (32) | 4/4 | 6 |

Metered contests: 19 held, 12 won (63%). One tier 3+ item came from an event
choice rather than a contest. Item prize telemetry (`broadcast_item_prize`,
who = player) covers contest wins and show gifts in both tables.

### Candidate game, old contest play (`CAPABLE_CONTEST_PLAN=0`)

| seed | held | won | lost | refused | tier 3+ | run won |
|---|---|---|---|---|---|---|
| 7 | 5 | 1 | 4 | 0 | 1 | yes |
| 42 | 5 | 3 | 2 | 0 | 3 | no (ended day 81) |
| 99 | 7 | 2 | 4 | 1 | 2 | yes |
| 1234 | 4 | 2 | 1 | 1 | 1 | no (not won by day 150) |
| total | 21 | 8 (38%; 42% of played) | 11 | 2 | 7 | 2/4 |

## Direct seeded plays (scripts/godpath/test-challenge-options.js)

- Uniform-random build-less play over 12 metered contests: win rate 0.618 on
  the old authored lines, 0.233 on meters.
- Same play, no abilities against two fitting abilities: duel 0.26 -> 0.59,
  hide 0.30 -> 0.48, calorie_run 0.18 -> 0.35, box 0.33 -> 0.72, whoate
  0.27 -> 0.49, drop 0.24 -> 0.42.
- Build-less planner over 16 contests: wins 1 the first time it meets each
  (stakes hidden), 16 once it has seen each once. Every metered contest is
  winnable with no ability. Least-harm-per-phase play wins 0 of 16.

## Checks

- `node scripts/check.js --quick`: 338 passed, 3 failed in 140s. The three are
  the proof tests that were already failing on the base:
  `scripts/godpath/test-measurement-proof-update.js`,
  `scripts/godpath/test-measurement-workflow.js`,
  `scripts/godpath/test-phone-frame-proof.js`.
- `node scripts/godpath/test-challenge-options.js`: 77 passed, 0 failed.
- `node scripts/check-wired.js`: challengeOptions.js, contests.js,
  villageAgency.js, justice.js show nothing unwired; progression.js shows
  three functions that were unwired before this work.

## Tradeoff decision and risks

- Contest win rate for the planning bot moved 81% -> 77%, deaths in contests
  2 -> 0, tier 3+ contest prizes 19 -> 22, run wins 4/4 both ways. Wins moving
  either way calls for investigation, not a verdict: four seeds is a screen.
  No 16-seed matched panel, no 64-seed holdout, no other policies' panels.
- A bot or player that does not read the stakes loses most contests (38% won) and
  two of four such runs did not win (baseline policy on baseline game: 4/4). That is the intended direction (contests are
  played), but the size is unreviewed.
- A first-timer sees no per-choice stake and wins rarely. Feel call for Steve.
- Demand 7 (of a build-less maximum of 9) and the per-choice moves are a first
  pass.
- Track-gated options are open to nearly every midgame bearer: 32 of 45 beats
  were answered with the gated option.
- The meter tables in challenge-options.json are keyed by phase and choice
  index; a builder that reorders its choices must update the table (section A
  of the test guards the shape).

## Not done / unknown

- No phone receipts (390x736, 390x844, trusted touch) for the new contest box
  text, beat buttons or person-card button. Longer labels may change paging.
- The observer-neutral balance proof was not refreshed
  (`scripts/balance-proof-update.js`); the measurement proof tests fail as they
  did on the base.
- Mid-contest save/load is tested in node only, not in a browser.
- Raw panel JSON is kept outside the repo in the session scratchpad.
