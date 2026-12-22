# Capstone work: the gain check (w6, round 5)

**What changed.** When the full seat lacks only the capstone, capable now works toward the closer non-combat capstone (commit 9bd6132f5b on agent/w6-r5c):
- feast embassy: it buys out the bundle;
- trade charter: it courts trade peers.

It also holds the lesser seat while that capstone is one step away.

**Setup.**
- Tree: 9bd6132f5b, a frozen worktree with w5's averse.js copied in, untracked.
- 150 days, varied landing, non-goal seeds 73001-73016.
- Policies: capable and w5's averse arm. Table answers are the bot's own.
- Control: CAPABLE_CAPSTONE_WORK=0. Same tree and seeds.
- Run with w5's tp.js (D:/owtmp/w5/r4, read-only) through D:/owtmp/w6/probe/capdrive.js.
- `summary.json.gz` holds every pair.

## Totals

| | averse control | averse work | capable control | capable work |
|---|---|---|---|---|
| Table won | 0 | 1 | 1 | 1 |
| full seat | 7 | 10 | 5 | 6 |
| lesser seat | 5 | 2 | 1 | 0 |
| villages lost | 4 | 4 | 9 | 9 |
| human deaths | 68 | 66 | 78 | 77 |
| alive at end | 105 | 106 | 62 | 65 |

## Where the arms differ

27 of the 32 runs are identical between the arms. The 5 that differ:

| run | control | with capstone work |
|---|---|---|
| averse 73001 | lesser seat | full seat (feast embassy) |
| averse 73004 | lesser seat | full seat (feast embassy) |
| averse 73016 | lesser seat, downgraded | full seat (feast embassy), **Table won**, one fewer death |
| capable 73015 | lesser seat | full seat (feast embassy), one fewer death |
| capable 73016 | full seat, paid with the military tribute | full seat, paid with the feast embassy; 2 more people alive (the tribute walks two veterans out) |

No pair got worse: no extra death, no extra loss, no seat lost.

## Not yet tested

- In these runs every capstone the work brought in was the feast embassy, bought out. The trade-charter branch never fired.
- The 8-day pantry margin and the one-step hold were not swept.
