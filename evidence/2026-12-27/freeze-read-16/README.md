# The capable bot reads the freezing warning: registered 16 (w9, 2026-12-27)

The lead's order (an agent decision, not Steve's words): the capable bot
reads the freezing warning the player sees and avoids sleeping exposed when
it can, as a player would. Cold 16 found that competent, under capable,
reads no weather, temperature, sleepPreview or freezing warning and sleeps
where it stands (evidence/2026-12-27/cold-16, capable 92415).

## The change (policy only, no src/js)

scripts/policies/freezing-read.js, called at the end of capable.daily (after
the evening's heedWarnings, before the harness sleeps). When the sleep
button's warning says "A freezing night":

1. Haven is the next node over: walk home (travelTo); the hall is shelter.
2. A packed tent in the pack: pitch it on clear ground beside you (48 ticks).
3. No fire of your own here: light one (makeFire, at most two tries) when
   there is fuel (two branches or a log) and time before the day ends.
4. Feed your fire (feedFire) until it lasts till dawn, while fuel and time
   last.

It reads only what the screen shows: the warning, the bed's name, what is in
the pack, the fire on the board. Engine verbs only; it draws no randomness.
Counters: ctx.freezeRead (warned, home, tent, fireMade, fireFailed, fed,
lasted, exposed, noFuel, noTime, errors).

Reach: maker, merchant and caregiver (livelihood.js) and reference.js run
capable.daily, so they inherit it; playloop does not call capable.daily.
Changing capable.js changes balance-proof inputs; the proofs are not
refreshed here (not this worker's to refresh).

## Terms (registered before any run)

- Base: agent/w9-cold d0dfbfb9a7 (cold with the floor kept and honest
  naming). Candidate: the same plus the policy change above, nothing else.
- Seeds 93201-93216 (not goal seeds 5001-5016 or confirm seeds
  50101-50164), capable, 130 days, landing 'varied', git archive copies of
  both commits, at most 3 processes. The cold-16 runner (run.js) with the
  freezeRead counters added.
- Measures per arm, as cold 16: deaths named 'cold' (and each one's health
  at dusk and other conditions), deaths by every cause, Havens lost, won,
  shared-window resident-days, fireless Haven nights, freezing dawns, the
  bearer's cold bites and floor saves, the bearer's cold lines, by region;
  plus the freezeRead counters.
- Reading: no pass mark. Paired 95% intervals (the repo's bootstrap) on
  shared-window resident-days and Havens lost. Wins, losses or
  resident-days moving either way prompt investigation. A death from cold
  of someone above 15 HP at dusk, or a rise in Havens lost, is a defect to
  trace before any verdict. No thresholds change.
