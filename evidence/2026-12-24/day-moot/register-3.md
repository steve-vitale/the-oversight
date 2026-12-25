# Day moot, the third rule: paired runs, registered before running (w16, 2026-12-25)

The rule: whoever is home when a moot is called stays for it, whoever gets home
before the count sits down too, and everybody else counts only if they are
there. The accused counts towards the half in or out, as before, and the choice
says so by name before the call. People say at the door when they'll be back.

- Arms: `base4` is lead/next `ae55464812`; `cand4` is this branch merged to it.
  Frozen copies; the branch's hash goes in the README.
- Players: `playloop` and `capable`, 90 days, landing varied, seeds 726301 to
  726316 (searched for in docs, scripts and evidence first: unused). Watcher
  on and off on seed 726398.
- The players now read the choice (`scripts/policies/moot-wait.js`): when it says
  the accused is out or too few are there, they put the call off for up to two
  days, then call anyway. The same player code is in both arms. The base shows no
  such line, so there it changes nothing.
- Read for each moot: who called it, the part of the day, home at the call,
  counted, bound, accused not there, came in while it sat, gone by the count,
  and the asks and ready trips given up. For each run: calls put off and why,
  convictions, exiles, other leavings, deaths, resident-days, Haven lost.

**The rule fails** (the terms of `register-2.md`, unchanged) if either is seen once:

1. anyone home at the call is gone by the count in `cand4`, other than by death
   or a wound;
2. a pair's first moot, called from the same state in both arms (same day, tick,
   caller and people home), is counted lower in `cand4` than in `base4`.

The only exception to term 2, agreed before the first run: an accused who has
left Haven for good no longer counts towards the half, and the base counts them.
A first moot that is lower by exactly that many people is not a failure. Every
time the exception is used it is listed by seed.

Where a player put a first call off, the arms no longer share a state. That
`cand4` run is done again with `MOOTWAIT=0` (the player who does not read the
line) and term 2 is read on that run.

Expected, not terms: the share of the player's moots that bind is no lower than
in the base; villagers call about as many as in the base; fewer people are judged
without being there. Moots are rare: this finds a fault, not a small effect.
