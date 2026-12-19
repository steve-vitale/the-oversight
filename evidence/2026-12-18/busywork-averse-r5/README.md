# Busy-work refusals and the fightaverse arm: panel (w6, round 5)

**Setup.**
- Tree: 49b8d8afc8, a frozen worktree.
- Play loop, 75 days, non-goal seeds 63001-63016.
- Probe: D:/owtmp/w6/probe/probe.js. PROBE_ARM sets ctx.arm, as goals-probe.js does.
- `summary.json.gz` holds the per-seed end, deaths, fights and pl counters.

**Arms.**
- p7new: default.
- p7old: the old bot (PL_ASK_REPRESS=1 PL_STASH_REPRESS=1 PL_EARLY_CALL=0).
- p7av: PROBE_ARM=fightaverse.

## Busy work (w13's audit): p7new against p7old

| | p7old | p7new |
|---|---|---|
| asks pressed (plStaffAsk) | 1502 | 1324 |
| asks taken (plStaffAskOk) | 585 | 605 |
| a closed Ask row not pressed | - | 165 |
| a no not asked again | - | 53 |
| Stash presses refused | 427 | 40 |
| refused material not offered again | - | 5557 |
| villages lost | 11 | 11 |
| bearer deaths | 12 | 7 |
| mean end day | 90 | 89 |

- Fewer presses, more asks taken.
- The two arms lost one different seed each (63004 against 63014).
- Held asks are 0 here: w11 r7 is not merged, so no card choice is held yet.

## fightaverse: p7av against p7new

| | p7new | p7av |
|---|---|---|
| villages lost | 11 | 7 |
| survived | 4 | 8 |
| bearer deaths | 7 | 8 |
| fights (field / Haven) | 161 / 154 | 109 / 169 |
| field fights fled | 13 | 101 |
| field fights won | 95 | 7 |
| first strikes | 15 | 0 |
| held-ground fights | 42 | 0 (97 passed by) |
| patrols posted | 1 | 0 (35 not posted) |
| early calls passed | 0 | 22 |

- In p7av, 43 choice fights had no clear way out and were fought.
- Haven fights still happen. capable's shouldFlee leaves them where they can be left: Haven fights fled 48, won 45, routed 73.
- Paired on seeds, villages lost:
  - lost only by the default: 63004, 63005, 63011, 63012, 63013;
  - lost only by fightaverse: 63008.
  - Sign test, 5 vs 1: p 0.22. Not significant at 16 seeds.

Part F of docs/PRESSURE-PROPOSAL.md expects a fight-averse arm to win less than a capable one. On these seeds the fight-averse play loop keeps more villages, not fewer. This is for w5's waves-on-calendar and pressure goals to measure on their own seeds. Nothing here is tuned to it.
