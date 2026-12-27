# One of Haven's who falls in a fight out on the land (w9 2026-12-26)

Fix commit 43b30b9212 on agent/w9-fallen. `tbVillagerFalls` took a fighter off
the roster before `registerDeath`, so `deathNewsOpen` treated the dead as a
stranger: Haven knew at once, nobody grieved, and `burialSnapshot` named no
mourners. Now `tbVillagerFalls` marks `_fellJust` and `deathOnRoster(vid)`
reads it, so the news waits for someone to carry it home and those close to
the dead are named to bury them.

## Proof

- `scripts/test-fallen-in-fight.js` (quick): a real party fight against
  hummice, seed 64064; the companion falls 3 squares from Haven. 14 passed.
  Control on ba34e7824b (before the fix): 9 passed, 5 failed (on record,
  not known at Haven, no grief yet, mourner named, mourner ready).
- Mutants killed 3/3: fallen-in-fight-unmarked, death-on-roster-roster-only,
  burial-fallen-roster-only.

## Paired 16 (seeds 7001-7016, 60 days, playloop policy)

Base ba34e7824b against fix 43b30b9212, each run from a `git archive` copy.
Not goal or confirm seeds. 7 of 16 runs are identical; 9 diverge after the
first fallen companion.

| measure (16-seed total) | base | fix |
|---|---|---|
| death-news records opened | 3 | 16 |
| burial plans | 1 | 14 |
| graves dug | 0 | 10 |
| mourners who went with the bearer | 0 | 8 |
| mourners who left alone | 0 | 2 |
| work parts spent away | 0 | 11 |
| deaths on a burial walk | 0 | 0 |
| unburied bodies at day 30 | 2 | 2 |
| unburied bodies at day 60 | 10 | 7 |
| resident-days | 13466 | 13302 |

Resident-days move -164 (-1.2%), but 159 of it is one seed (7012), whose run
diverged with no burial dug (plans 1, digs 0). Other seeds move both ways
(7008 +57, 7013 +8, 7014 -10). Read it as divergence noise, not harm; the
effect on survival is unmeasured at 16 pairs. Run length (game days to the
end) changes on 8 seeds, both ways.

Files: `summary.json.gz` (totals plus per-seed base/fix rows),
`runner.js.gz` (the scratch runner; raw per-seed JSON stays off the repo).
