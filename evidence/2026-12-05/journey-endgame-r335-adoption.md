# Journey endgame r335 — ADOPTION CLOSEOUT (lane B, 2026-12-05)

Adopting run `oversight-playtest-loop-2-20261206T0455Z` (23:00 CST
slot). The 0255Z r335 run died ~03:55Z, 60 min in, mid post-rebase
panel refresh (47/64 cases, untracked scratch), leaving 3 commits
unmerged, rotation-b still 4, lock held.

## Stale-lock recovery (false-fresh heartbeat)

Lock read `oversight-playtest-loop-2-20261206T0255Z` (02:55:57Z).
Registry heartbeat for journey2-endgame read 04:51:29Z (<15 min) —
but the only live process was the orphaned setsid heartbeat loop
(PPID 1, started 03:48Z) heartbeating a dead run forever. No
coordinator, no worker in the subagent listing, last tree write
03:55Z (61 min stale). Heartbeat alone was false liveness; the
loop would have blocked every future lane-B run. Killed the
orphan loop, claimed the lock for this run, restarted heartbeat
under this run, adopted the tree. Rotation-b read 4; advances
4->5 only after verified landing.

## Closeout

- Discarded untracked partial panel2 scratch (superseded; cache
  identity is source-bound and master had moved).
- Rebased 3 r335 commits onto master c2f581c7d. Rebase stopped at
  pick 3 (balance-proof.json "local changes would be overwritten",
  pick in both done+todo, tree clean, pick unapplied — known
  stop-at-pick quirk); verified unapplied, `git rebase --continue`
  sailed through. Each commit exactly once: e54dc7a5c prereg,
  c9c7f59de fix, 6f55249e2 evidence.
- Proof re-run post-rebase:
  scripts/test-journey-endgame-r335-epilogue-20261205.js 6/6 PASS
  (3 verbs silent when over, 3 live controls work).
- Observer proof: test-measurement-proof-update fails on this
  branch ("Proof source inputs are not current") AND on master
  itself (balance-proof.json last refreshed r238; panel pointer
  evidence/2026-11-19/neutral-new.json.gz). Proof refresh is a
  periodic proofrefresh arm, not a per-landing gate — sibling
  landings today (doorbeat, arenafall) landed src changes without
  refreshing it. A fresh 64-case panel was started and aborted at
  9/68 jobs: pace under sibling load projected completion past
  this slot's deadline, which is how r335 stranded. Instead,
  scripts/balance-proof.json is reverted to master's version in
  this adoption commit so the branch does not re-point the proof
  at a stale panel. The r335 panel artifact stays in evidence.
  Next proofrefresh arm owns the refresh.

## r335 verdict (from journey-endgame-r335.md, unchanged)

PILOT STOP, leg 4 endgame, band 118601-118604: 2/4 lesser seats
(feared/light, sat d90), 2/4 villages scattered (d84, d32), 0 full
seats. Epilogue bleed reproduced and fixed (over-guard on
channelSentiment/lootCorpse/answerAidOffer, proof 6/6 red->green).
Wall: wave-5 facing blocked-only (pooled 1/31), capstone charter
0/167 ready-days, handoff 0/65 calls. Table script 20/26 lines
verbatim across seeds (design call, measured not fixed). People
check: door voice lands, lost villages die like people, ghost
metrics clean. Reachable: lesser yes when village survives to
d90. Fun: door voice + war-path naming earned; feared core script
still one script. Winnable: lesser yes, full no on this panel.
Telemetry quiet on pilot, baseline not rolled.

Next blanks (carried): wave-5 facing conversion after unlock;
capstone charter sealing (0 active trade-link days); handoff
conversion (65 calls, 0 presented); table-script variety.
