# The Table sit rule: old against new, repaired holdout (lane knowing, 2026-12-29)

The change is commit a11a409398 (scripts/policies/table-judgment.js seenPressure). While the seat row says
"Your case is still growing", the bot now waits until a pressure shows:
- Haven failing: the famine line.
- A deadline: overtime on the seat row.
- People dying fast: LOSS_FAST=2 lost within LOSS_DAYS=7.

The old rule (TABLE_SEEN_PRESS=0) sat on the first person lost.

## Why the first comparison was invalid, and the repair

SIM-QUEUE line 12's compare (D:/owtmp/goal/knowing-out/t2hold/compare.md) said "Decision: invalid — Unmatched flags".

- The old arm ran with TABLE_SEEN_PRESS=0, and the panel records that flag in `options.flags`.
- The comparator refuses any flag that differs between the arms unless it is declared.
- The sanctioned declaration is `balance-panel.js compare --intervention-flags TABLE_SEEN_PRESS` (797, Steve 2026-10-24).
  - It exempts only the named flag.
  - It records the exemption and both values on the report.
  - Any other differing flag still invalidates the comparison.
- Nothing in the check was changed.

## The rerun

The holdout was rerun as SIM-QUEUE line 28 (knowing-out/t2hold/job2.sh):
- Both arms were run fresh into panel-old2 and panel-new2.
- Frozen root a11a409398, one collector (that root's scripts).
- playloop, seeds 27101-27132, 150 days, par 6.
- compare2 declares the flag.

Both fresh arms reproduce line 12's panels case for case, 32/32 per arm (won, days, deaths, ending).
The decision is review_required: the Table win rate is descriptive, and every judged metric is no_material_signal.

| | old rule | new rule |
|---|---|---|
| Table wins | 29 / 32 | 29 / 32 |
| Entered the Table | 31 | 31 |
| Mean seat day (entered) | 110.19 | 109.97 |
| Bearer deaths (player-flagged) | 2 (27122, 27126) | 2 (same) |
| Havens lost | 0 | 0 |
| Never sat (observation cap) | 27124 (day 235) | 27124 (day 235) |

Two seeds move, in opposite directions:
- 27122: the old rule won on day 130. The new rule sat on day 122 and lost.
  - The new rule sits earlier only on haven or clock pressure with nobody lost.
- 27125: the old rule sat on the first loss on day 102 and lost. The new rule waited a day, sat on day 103 and won.

Read: at 32 seeds the rule is neutral on outcomes (one win traded for one). This is a screen-sized panel, not a 64-seed holdout.

summary.json.gz holds compare2's full report and a per-seed summary of both arms. Raw: D:/owtmp/goal/knowing-out/t2hold.

## 63117 and 63132 (long's seat dump, h3/seat): does the sit rule seat them?

Both runs were re-run with long's h4 candidate game (26defc5b7b) and this rule's table-judgment.js, new and old.
- Panel child, 200 observation days.
- A read-only hook logged the seat row and the rule's answer each day the bot was asked (knowing-out/seat2).

- **63117: it does not wait forever, and the seat is lost either way.**
  - From game day 160 the row reads "Today the table would not be moved. Your case is still growing."
    - That day was the first tableReadTick mark. The best door's margin is -4 and it never rises.
    - So "still growing" only means no history yet within the overtime span.
  - The new rule sits on day 173, when the famine line shows ('haven').
  - The old rule waits until day 177. The read then turns to "stopped growing" and overtime 1 starts, so it sits.
  - Both arms sit a door that would not carry, and both lose. The read was right that the door would not carry.
- **63132: neither rule is ever asked.**
  - In 259 game days the seat gathering never reads ok on a day the bot looks at Haven.
  - The day-165 dump already showed "would hear you out" and ready false.
  - The rule would sit on that read (or on its overtime ×2), so the block is not the sit rule.
  - SIM-QUEUE line 31k, knowing-out/seat2/run-why.sh, ran a read-only trace of tablePreview().why at each evening look. The run reproduces: still waiting at day 259.
  - From day 85 on, havenStoresAccess() reads 'none' at every look.
    - The player is not inside Haven.
    - There is no remote access: integration stage is below 3, or the player is exiled. The trace does not say which.
  - From day 125, when the Table is set, every look reads "Return to Haven to take your seat." That lasts through day 258.
    - The row reads "would hear you out" the whole time, so the sit rule would sit at once.
    - By day 258 the row shows overtime ×6 and standing −30.
  - The play loop's evening standingRows only presses the seat when its row is ok. Nothing in the bot walks home to sit.
  - **It waits forever, and the cause is a play-loop gap, not the sit rule.** That is reported, not fixed here.
    - A fix belongs in the bot's evening (go inside Haven when the seat is held and the row is blocked only by "Return to Haven").
    - Any such fix needs its own holdout.

## goals-eval on the branch tip 9d9c35b43f

- Command: `node scripts/goals-eval.js --par 6`, run on a frozen archive of 9d9c35b43f.
- Varied landing, 200 screen runs, then 320 confirmation runs. It took 5326 s, as part of SIM-QUEUE line 28.
- Exit 0: **no confirmed slip**.
- Four goal/policy pairs missed on the screen and were met in the baseline. All four were confirmed on seeds 50101-50164:

| Goal (policy) | Confirmation |
|---|---|
| food-limits (capable) | met (99.1% of resamples) |
| food-limits (playloop) | missed, but met in 27.9% of resamples: the interval reaches the threshold, so not confirmed |
| food-solution-power (playloop) | met; the confirmation baseline missed it |
| skills-make-or-break (capable) | met (78.3%) |

- The skills-make-or-break (playloop) slip that long's tip confirmed is met here on the screen.
- The full output is goals-eval-9d9c35b43f.txt.gz.
- Nothing was tuned on goal seeds 5001-5016 or confirmation seeds 50101-50164.
