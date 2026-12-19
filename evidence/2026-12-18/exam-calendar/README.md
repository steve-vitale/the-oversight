# The exam calendar (PRESSURE-PROPOSAL part A), w7 2026-12-18

Steve's call (docs/godpath/STEVE-ANSWERS.md, "Steve's calls on the proposal
(2026-12-18)"). He chose the option "Calendar, early call", whose text reads:
"Waves come by date on the 30-day seasons the ladder already uses. Kills pay
in XP, codex, standing and loot. A village that has mastered its wave can call
the next one early, for bigger rewards and the audience."

Branch agent/w7-calendar:
- 1ade0a961, the calendar itself;
- 507074f7d, the phone-pass fix and the goal reads;
- the merge of garden-revamp-goals 053978696.

## What changed

- **Dates.** `unlockedWave()` is now the calendar's top wave plus any wave
  Haven called early. Kills no longer set it (game.js, waveLedger.js
  `calendarWave`, `waveCalendarDay`).
  - The dates live in `src/data/wave-ledger.json` `calendar.arrivalDay`:
    wave 2 on day 12, wave 3 on 30, wave 4 on 60, wave 5 on 90, wave 6 on 120.
    These are starting points inside Steve's shape (days 10-15, about 30,
    60, 90).
  - A harsh land brings every date sooner, by up to 15%
    (`calendar.harsh`). A land is harsh when its mean `seasonAbundance`
    landFood over the first 30 days is below 1. The shift is linear down to
    a 0.6 floor.
  - A wave that has aired stays aired. An old save keeps the wave it had
    reached.
- **Wave 6, "truly ridiculous".** It is the existing wave-6 roster
  (network_tower, network_limb). Canon does not name an Easter-egg monster.
  The nearest thing is THE NETWORK march (network-campaign.js; titan class,
  fought across the map, the best-ending key), which is already in the game.
  Nothing was invented.
- **Kills pay; they do not set the clock.** The ledger stays: kills only,
  `perTypeCap` 2 for breadth, and double points for counter kills. It feeds
  the ladder's Fight track, and `barsPerWave` is now each wave's mastery
  bar. XP, codex, standing and loot from kills are unchanged.
- **Mastered, from causes (the rule).** Wave w is mastered when both hold:
  - its ledger is at its bar (`barsPerWave[w]`, kills of its kinds);
  - every held place of its cohort (heldPlaces.js `cohort === w`) is
    cleared.

  `waveMastered(w)` returns `{ok, points, bar, heldLeft}`. w8's dens
  (raidSources, the brood work) are not on the lead yet. Once they land,
  "its dens cleared" can join the rule.
- **The early call.** It is a row at Haven, "Call the Nth draft early"
  (`havenGatherings` id `wave:call`, under the play loop's "The show"
  heading). It is never a roll. The row shows only when all of these hold:
  - the System has arrived;
  - the top wave is mastered;
  - the next wave is at least 3 days off;
  - the next wave is not beyond wave 6;
  - the Table is not sitting.

  Taking the call:
  - airs the next wave that day;
  - adds viewership +6 and ledger showmanship +2;
  - pays that wave's headliner ×2 (stageBeats);
  - scores one extra ledger point (`perTypeE`, cap 1) for each kind of that
    wave killed before its calendar date.
- **Dens grow with time.** This is w8's work (eb2e87998, "A den's brood
  breeds every 12 days"; agent/w8, not yet on the lead). Untouched here.
- **A fight-averse player meets every wave.** In the panel below, the
  passive bot meets wave 4 in 16 of 16 runs, against 1 of 16 before.

### Dropped, and why

- **The day floors (wave 2 day 8, wave 3 day 25).** The dates replace them.
- **The Standing gate on waves 4 and 5**, with its readiness deferral,
  plenty cap, peak ratchet, wave-6 rung, hold and release beats, and the
  villager voices (standing.js, about 600 lines). The calendar says the wave
  comes whether or not you grew.
  - `waveCombatReadiness` and the readiness bars stay for the Table's audit.
  - Standing stays as a reading (`villageStanding`, `standingLine`).
  - The scale pointers no longer promise that Standing opens a wave.
- **Kept:** `perTypeCap` and the counter-kill bonus. They give breadth over
  farming on the ledger, and that ledger is now the mastery bar.
- **Fixtures retired:**
  - test-wave4-gate-20261014.js is quarantined, because it proves the
    retired gate.
  - Fixtures that assumed a low wave at a late day now say so, in the
    1ade0a961 message.

## Proof

- **Wiring.** `node scripts/check-wired.js` on the touched files reports
  only the old `ledgerProgressLine`.
- **validate-ontology** passes.
- **`scripts/test-wave-calendar.js`** (quick) passes 59/59. It covers:
  - the dates;
  - that kills and Standing never move the clock;
  - the harsh shift;
  - the mastery rule;
  - the offer's gates;
  - the call through `havenGatherDo('wave:call')`, and what it pays;
  - the ×2 headliner on wave 2 against a wave-3 control;
  - wave 6;
  - the arrival record;
  - the old-save floor;
  - the goal reads and their purity.

  Failing control: on 0a3cb6524 it crashes ("G.waveCalendarCfg is not a
  function").
- **Mutants.** 13 calendar-* mutants (area combat), all killed.
- **Phone pass** (`early-call-phone.js`, receipts in exam-calendar.json.gz
  `phone`, screenshots in `shots/`):
  - Setup: 390x736 and 390x844, a headless Chromium phone, CDP trusted
    touch only, and a labelled PREPARED SCENE (described in the script
    header). The scene is saved, the page reloaded, and the run entered by
    Continue.
  - Path: evening at Haven, then Haven's people, then "The show" and the
    "Call the second draft early" row, then the tap. After the call, wave 2
    is airing; the reload and Continue show the call in the saved run.
  - The first pass found a problem: the row vanished with no answer, because
    the System's line is hidden while the list is open. The cut-off line also
    lost "doubled". Fixed in 507074f7d: the call closes the list, and the
    line is shorter. Shot 03 shows the line whole at both heights.
  - The phone-frame proof was not refreshed.

## The depth panel (before and after)

- Panel: 150 days, `SIM_LANDING=varied`, seeds 73001-73016 (non-goal
  seeds), the capable, passive and playloop policies.
- Trees:
  - before = 2e20aad17, the lead plus the held-alert fix;
  - after = 1ade0a961.

  The later commits change only the call's screen, its line text and
  read-only measurement reads. Bots never call.
- Tooling:
  - `run-panel.sh` and `jobs.txt` run the panel;
  - `scripts/dprobe.js` and `scripts/depth-hook.js` come from
    `../depth-audit/probe/`, copied into each tree;
  - `calsum.js` produces the summary (`panel.txt` and the gz `summary`);
  - `rows.js` produces the compact per-run rows (the gz `rows`).

Column key for the table below:
- "Waves reached, n@median day" covers waves 2 / 3 / 4 / 5 / 6.
- Ends are Table won / survived / village lost / bearer exiled / Table
  downgraded.
- Fights per run / win % are given by wave.

| policy | tree | waves reached, n@median day | won/surv/lost/exiled/downgr | end day med | deaths/run | fights per run / win % by wave |
|---|---|---|---|---|---|---|
| capable | before | 16@10 / 16@25 / 16@28 / 8@83 / 1@79 | 3/2/8/0/3 | 94 | 3.8 | w1 7.2/98 w2 5.7/98 w3 6.1/80 w4 13.8/81 w5 0.9/93 |
| capable | after | 16@12 / 16@29 / 16@58 / 13@87 / 7@120 | 2/0/9/0/5 | 111 | 4.8 | w1 7.3/98 w2 7.9/94 w3 8.3/63 w4 6.9/72 w5 1.9/81 |
| passive | before | 16@51 / 10@83 / 1@100 / 0 / 0 | 0/4/1/11/0 | 93 | 1.6 | w1 1.4/100 w2 0.4/100 w3 0.1/100 |
| passive | after | 16@12 / 16@29 / 16@58 / 3@87 / 1@116 | 0/1/13/2/0 | 76 | 3.8 | w1 1.4/91 w2 0.7/73 w3 0.7/64 w4 0.5/50 w5 0.2/0 |
| playloop | before | 16@17 / 16@33 / 13@57 / 8@117 / 1@134 | 5/3/8/0/0 | 135 | 9.3 | w1 5.3/95 w2 3.1/96 w3 8.3/81 w4 7.1/88 w5 0.3/100 |
| playloop | after | 16@12 / 16@29 / 15@59 / 11@88 / 7@120 | 3/4/7/1/1 | 105 | 8.1 | w1 5.3/94 w2 3.4/100 w3 5.5/84 w4 6.0/76 w5 0.7/91 |

Reading:
- **The waves now arrive by date for every policy.**
  - Before, capable reached wave 4 by day 28: Standing opened it early.
  - Before, passive mostly sat at waves 1-2, and 11 of its 16 runs ended
    with the bearer exiled.
  - After, all three meet waves 2-4 on the same days (12 / 29 / 58). Waves
    5 and 6 come at about 87 and 120.
- **Later is harder.** Capable's deaths move to waves 4-5 (w3 21, w4 16,
  w5 23), and wave-3 fight wins drop (80% to 63%). Passive's village falls
  at wave 4 (31 of its deaths fall in wave 4). Pressure rises with time, as
  the proposal asks.
- **Wins move down, and they need investigating.**
  - Table wins: capable 3 to 2, playloop 5 to 3. At 16 seeds that is within
    noise (±2).
  - Reaching the Table barely moves. Capable reaches it in 7 runs (6
    before); playloop in 4 (5 before).
  - Capable's Table outcomes shift from won to downgraded (3/3 to 2/5).
  - Village losses are about flat for capable and playloop (8 to 9, 8 to 7).
  - Passive: village losses go 1 to 13, and its end day falls from 93 to 76.
- **None of the policies takes the early call.** The policies are w6's
  lane, and no policy has the decision yet, so `earlyCalls()` reads [] in
  every sim.
- **No number was tuned.** The dates sit inside Steve's shape. The passive
  collapse at wave 4 (day 58) and the downgrades are the open questions for
  the next round: wave-4 date, or the sortie and party choice that Steve
  parked "until the calendar waves settle".

Tool: every number in the table comes from `scripts/dprobe.js`, which is
fun-probe plus depth-hook, with outcomes from sim-value-probe. None comes from
goals-probe. "Won" here is `Game.won`, and it matches runEnd `table-won`
exactly in every cell: capable 3 to 2, playloop 5 to 3, passive 0 to 0.

## The price on the call (w13's busy-work audit), b08729be0

The call is one press that cannot be undone, so the row now shows both sides
before it is taken:

"Price: 15 new kinds hunt from tonight, 10 days early (due day 11). Prize:
its headliner ×2, the audience".

- The count comes from `waveCallPrice(w)`. It counts the wave's real wild
  roster: kinds of that wave, and campaign kinds only from their
  `wildFromWave`.
- Only kinds Haven has learned (`monsterKnown`) are named. The rest are
  counted, never named.
- Proof:
  - test-wave-calendar passes 62/62;
  - mutants `calendar-row-hides-price` and `calendar-price-names-unknown`
    are killed;
  - all 13 calendar mutants are killed.
- The phone pass also found a layout bug in every scrolled list. A flex
  column with a max-height squeezed a two- or three-line row down to its
  52px min-height, and the row's text spilled over the next row. The old
  two-line call row did this too.
  - Fix: `.pl-choices.scroll > *` no longer shrinks.
  - The phone script now fails if the row's text spills (scrollHeight
    against clientHeight).
  - Shots 02 and 03 show the result at 736 and 844 (tree b08729be0).

## Is there a non-combat road through waves 4 and 5? (coordinator, 2026-12-18)

**The passive bot uses none of the answers.** passive.js eats, drinks and
flees, and nothing else: no forage days, no feeding Haven, no muster card, no
help call. Its pantry falls the same way before the calendar as after it. The
medians below are in kcal:

| day | 45 | 58 | 65 | 75 |
|---|---|---|---|---|
| before | 71k | 46k | 26k | 8k |
| after | 70k | 48k | 23k | 4k |

Before the calendar its runs ended mostly with the bearer exiled alone. After
it, the deaths at wave 4 tip the starving village into famine. Its 13 losses
measure the bot more than the game.

**The non-combat answers that exist** (engine, not prose):
- The muster: shelter.js `shelterMusterCheck`. It runs daily from progDaily,
  game-owned, for a wave-4+ monster within reach of Haven. It shelters the
  village, and the sheltered hold the hall in the rout test. Its card's
  non-combat answer is `shelterCallHelp`, a neighbour's runner.
- The aid chain: comms.js `callForHelp` and `aidCrisis`.
- A human raid at the treeline: `answerRaidDefense` `give` or `hold`, and
  the build answers (haggle, stare).
- Held places: creep and take are stealth (heldPlaces.js). Holders never
  wander, so a held place left alone is a den left alone.
- Standoff: `standoffTryLeave`, slipping past.
- Fleeing any fight.

**Missing.** There is no voluntary move of Haven. Scatter (scatter.js) comes
only after Haven breaks. The muster's sortie is a fight.

**The labelled scripted arm** (`averse.js`, not a w6 policy):
- Base: capable's food and Haven play.
- Combat: it flees every fight at once, starts no deed hunts, and never
  takes a held place's fight.
- Muster: the game's own, and the arm sends one `shelterCallHelp` per
  muster.
- Raids: a runner on apex raid crises (helpcall), and human raids are paid
  or held.

It ran on the after tree, seeds 73001-73016, 150 days, varied landing:

| arm | waves 2/3/4/5/6 met | villages lost by day 90 / 120 / 150 | ends (16 runs) | end day median |
|---|---|---|---|---|
| averse (no fights it can avoid) | 16/16/16/14/10 | 2 / 8 / 7 lost, 8 at the Table | Table downgraded 8, village lost 7, exiled 1 | 125 |
| capable (fights) | 16/16/16/13/7 | 3 / 8 / 9 lost, 7 at the Table | Table won 2, downgraded 5, village lost 9 | 111 |
| passive (does nothing) | 16/16/16/3/1 | 13 / 15 / 15 | village lost 13, exiled 2, survived 1 | 76 |

What the arm did, totalled over 16 runs:
- fled 357 fights;
- refused 97 held-place fights;
- made 73 held takes and 3 creeps;
- sent 32 runners on apex raid crises;
- sent 15 muster help calls (1 runner died);
- held 11 human raids.

Its villagers starve more than capable's (20 starvation deaths against 5),
because the muster trades pantry for lives.

**Verdict.**
- The road through waves 4 and 5 exists. A fight-averse village that keeps
  Haven fed and uses the muster and the help calls meets wave 5 in 14 of 16
  runs and wave 6 in 10. That is as often as capable, or more.
- Its villages are lost at capable's rate or lower.
- It reaches the Table as often as capable (8 against 7), but every Table is
  downgraded: 0 wins against capable's 2. Whether a non-combat run can win
  the Table, not merely reach it, is the open question for Steve. "Non-combat
  must win."
- Nothing was tuned.

## Goals (goals-eval, varied landing, --par 3)

No confirmed slip. Three goals missed on the 16-seed screen while met in the
baseline, so all three went to the 64 confirmation seeds:

| goal | policy | on the 64 confirmation seeds | confirmation baseline |
|---|---|---|---|
| food-limits | capable | met (63.7% of resamples) | met |
| skills-make-or-break | playloop | met (82.2%) | met |
| food-solution-power | playloop | missed | also missed, so not a slip |

The full log is in the gz (`goalsEval`). Its per-season "won" columns come
from goals-probe's `G.state.won`, which w5 found nothing writes. Do not read
wins from them.

## Fields for the measurement (w5, part F)

- `Game.waveArrivals()` returns `{wave: first day it aired}`.
- `Game.earlyCalls()` returns `[{wave, day, village, dueDay, by}]`.
- `Game.waveCalendarReport()` returns
  `{arrived, called, calls, shift:{frac, land, region}, dates}`.
- `state.waveCalendar` holds `{arrived, called, calls, callSaid}`.
- The tele event is `'wave_called'` `{wave, day, dueDay}`.
- The log line begins "📺 HAVEN CALLS FOR THE NEXT ACT!".
- The rule reads are `waveMastered(w)`, `waveEarlyCallOffer()` (with `price`), `waveCallPrice(w)`,
  `calendarWave(day)` and `waveCalendarDay(w)`.

The reads never create state.
