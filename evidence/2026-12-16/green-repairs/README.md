# Green repairs (2026-12-16)

Green-list tests that already failed at the session base (3766f83883, and
still at 0839ff1f43). Each was bisected with a runner that copies the
*current* test into the old tree, runs only that test, and maps a timeout or
missing module to `skip`. No assertion was loosened anywhere.

| Test | First bad commit | Verdict | Repair |
|---|---|---|---|
| `godpath/test-repay-broken-live-need.js` (quick) | 79777a742d (r298) + bca570cbd6 (r318) | Intended design change | Control B now expects the r298/r318 lines: a broken favor never serves the settled pool, and engageBeat says "handled now, not by you", never "we're square". 17/17. Commit 01638b763b. |
| `test-feast-ritual-proof.js` (quick) | (a) Windows boot; (b) 08975ac698 (sim-showendvoice-b) | (a) environment; (b) **real regression** | (a) Boot reads index.html in node instead of a single-quoted `grep` pipeline that cmd.exe cannot run. (b) The SHOWENDVOICE line offset shared the broadcast line counter, so a feast's first line was no longer its declaration and a legendary feast could be called "a thin table". Fixed in `broadcast.js` (feast keeps its own counter). 21/21 on seeds 7/11/42; showendvoice-b 379/379. Mutant `feast-broadcast-opens-mid-pool` killed. Commit e240353985. |
| `test-convo-beats-20261006.js` (full) | ec55ab36bc (r308) only shifted which line was sampled | Intended design change | The bridge pool grew on purpose in r127/r146 with cues the test's list lacked. Cue list extended, and a new check walks every bridge line in every pool (46 lines), stricter than the old one-sample check. 47/47. Commit 9fccaba3dc. |
| `test-killroad-r18-20261013.js` (full, 4 fails) | 41a728df11 (sim-counterflip-a) then 59f546a9b3 (sim-talkflip-b) | Intended design change (policy base) | Both commits flipped competent defaults on purpose (COUNTER_ANSWER, COMPETENT_TALK, RAISER_SEAT), so plain competent forms links by itself and the "gate off" control broke. The arm measures the kill road's own layer, so the test pins the base it was built on with the flips' documented `=0` opt-outs. 15/15. Commit 028c3298fa. |
| `test-raid-strike-20261017.js` (full) | c9547a8395 (r321 one-gesture goodbye fix) on top of the two flips | Intended changes (policy base + RNG path) | The precondition "a known unlinked village exists" failed: with the flips, plain competent links every village it knows, and r321 moved seed 8601's path off the last unlinked one. The competent run only ages the world, so the same three-flag pin. Strike assertions unchanged; GREEN. Commit 9b85b42489. |
| `test-trustdeltas-20261014.js` G1 (full) | 52bbec5e66 (r265 win plan ignites on establishment) | Instrument maintenance | The leadcourt run now reaches five old trust writers the census had never seen (endConvo, convoTurn, scons, inviteTrust, finishTrial; full stacks checked). Each gets an honest channel; G1 keeps its zero-`other:` bar. 46/46. Commit a76f4312d4. |

## Also repaired

- Seven more quick tests booted with `execSync("grep -o '...' index.html | head -N")`,
  which fails under cmd.exe (Windows): test-ability-evolution,
  test-contest-prize-evolution-20261011, test-evolution-needles,
  test-foodpower-20261014, test-table-ascension-20261013,
  test-table-trial-fire-20261012, test-util-synergy-gift-20261010. Same node
  read of index.html; no assertion changed. Commit 98f45986f6.
- `godpath/test-controller-census.js` failed only because this sparse worktree
  lacked its two inputs; added just those two files
  (`evidence/2026-10-17/livelihood-port-r1-neutral-failed.json.gz`,
  `livelihood-port-r3-neutral.json.gz`). Passes. Not a code issue.

Nothing was quarantined: every system involved is live.
