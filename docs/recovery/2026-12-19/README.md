# Claude work recovered on 2026-12-19

Steve requested that Claude's existing Oversight game work be found and put into GitHub.

The main recovered game is the original `garden-revamp-goals` tree at
`3e5960dc08` (December 18). It includes the play-loop conversion, garden
revamp, pressure work, and exam calendar. Its game source is preserved here;
this recovery adds only this inventory and the original untracked preview exports.

## Recovered branch tips

The nine tips below collectively contain all 44 local game development branches
under `agent/`, `build/`, `design/`, `garden-`, and `seasons/` found during recovery.
Some agent work was not yet merged by Claude; separate branches preserve that
work without deciding integration conflicts. Full commit IDs are in manifest.json.

| Original local branch | Original commit | Recovery branch |
|---|---|---|
| `garden-revamp-goals` | `3e5960dc08e09cd4acc91d0ae979ca01f47fe231` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-oversight-20261219) |
| `agent/w10-moot-memory` | `3591dc56b40098de947c2a0e16606af50e2864a1` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w10-moot-memory) |
| `agent/w11-r7` | `0f31b9f579a951d6eb0a8e680ce31779f98124b5` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w11-r7) |
| `agent/w12-pressure-c` | `0c68a137d8e928c8d101833e09c95f51e5baa224` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w12-pressure-c) |
| `agent/w13-r4` | `cfd1c49031822d9458235137bb2d32839ed0ae0c` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w13-r4) |
| `agent/w6-r5c` | `9bd6132f5b307dd385ecf38becd540e0b61a2f1d` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w6-r5c) |
| `agent/w8` | `cdbe86790900fc27cfef059d974458bf94b31693` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w8) |
| `agent/w9-pressure-d` | `8018be097ce21c85bdee3b745b7e4b6b80c45d4f` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/agent/w9-pressure-d) |
| `seasons/season-one` | `8c0c0d97d33eb08700b49bca8090c15acdf18294` | [branch](https://github.com/steve-vitale/the-oversight/tree/recovery/claude-20261219/seasons/season-one) |

## Integration and verification status

The recovered main branch and GitHub's main/master have separate work:
868 commits are exclusive to garden-revamp-goals, and 257 are exclusive to the
fetched main/master tip `d130889423`. No merge, rebase, reset, version bump,
production push, or shipping decision is part of this recovery.

This is unfinished development work, not release clearance. Claude's final
reports explicitly note stale measurement/phone proofs and a failing garden
attainment test. Fresh `node scripts/check.js --quick` on the recovered source passed 549
scripts and failed four in 131 seconds: measurement-proof-update,
measurement-workflow, phone-frame-proof, and living-garden-deed-attainment.
The full `node scripts/check.js` was also invoked; its completed results are
reported in the recovery task. The separate agent
tips have not received fresh full-suite verification in this recovery task.

The original root checkout and its dirty files remain untouched. Its ontology
change has no content diff; its historical sweep log was modified by tooling.
Those local changes are not presented as a new game feature.

## Preview exports

`preview-exports/` preserves the 22 files Claude left untracked under
`.claude/publish/`, including the Season Zero report and screenshots, Season Zero
preview, and Seasons preview. They are historical exports, not the current play
loop. All Seasons preview files match the separately recovered seasons branch.
The Season Zero generated data differs from the tracked prototype and is retained
exactly as found. Host-specific launch configuration is left in the original
checkout.
