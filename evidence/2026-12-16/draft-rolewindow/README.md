# Real draft: distinct roles across the whole draw (w10, 2026-12-16)

Change: commit 90dd73b3f, data rule `rules.offers.draft.roleWindow: 0`.
When a sheet holds two cards with the same role, the swap that replaces one
of them now looks through the whole weighted draw for a card whose role is
new to the sheet. Before, it looked only at the next three cards. The next-3
window was written for the old kit-ordered sheet, and the old kit-ordered
fallback keeps it.

Why: godpath/ladder.js "the sheet's roles are distinct" failed on the base
after agent/w10 merged into it. The new duo legs in called_shot change the
synergy weights, so the test holder's draw came up all payoffs. Nothing new
showed in the next three cards.

## Is it a slip? Screen 16, confirm 64 (Steve's rule)

Same tree twice. "on" is the branch. "off" is the same tree with only the
roleWindow line removed from godpaths.json. Capable policy, 90 days, no
goal seeds.

Screen (16 seeds, 9201-9216; reports `ge-rw-on-report.md`, `ge-rw-off-report.md`):
abilities-make-or-break was not met with the change (residentDaysLoss -0.011)
and met without it (0.112). Full-arm resident days were lower with the change
on 13 of 16 seeds. On that screen it looked like a slip.

Confirm (64 holdout seeds, 28001-28064, full arm; reports `ge64-rw-*-report.md`):
paired resident days on - off = +14.8 per seed, bootstrap 95% interval
-14.8 to +43.9. The change was lower on 26 seeds and higher on 37. Totals were
52,808 with the change and 51,860 without. villagers-own-paths was met in both
(grewShare 0.889 with, 0.865 without). The screen's slip is not confirmed, so
the change stays.

`summary.json.gz` holds each run's seed, arm, end day, run end, resident days,
alive count and deaths for all four panels. The raw goal-probe output stays on D:.
