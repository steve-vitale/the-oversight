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

## Results (32 runs, no failures; runs.json.gz, ci.json.gz, runner.tgz)

| capable, 93201-93216 | A: base d0dfbfb9a7 | B: + freezing-read |
|---|---|---|
| Havens lost | 3 (93202, 93205, 93209) | 3 (the same seeds) |
| won | 6 | 5 |
| resident-days (total) | 15,298 | 15,581 |
| deaths named 'cold' | 0 | 0 |
| bearer cold bites / cold lines on screen | 76 / 63 | 50 / 46 |
| bearer floor saves / resident floor saves | 0 / 0 | 0 / 0 |
| fireless Haven nights that hurt | 13 | 4 |
| deaths by cause | combat 378, villager combat 285, expedition 12, other 5 | combat 391, villager combat 290, expedition 13, other 6 (thirst 1, the arena 1) |

Paired 95% intervals (the repo's bootstrap, B minus A):
- shared-window resident-days: delta +17.8 a seed, [-2.7, +46.8] (better 3,
  worse 2, tied 11);
- Havens lost: 0, [0, 0].

The bot's answers (freezeRead, B): 36 warned evenings. It walked home 12
times, lit and kept a fire once (it never had a tent), and stayed exposed
23 times, all for want of fuel and all on 93213.

- No death named cold, no floor save, no rise in Havens lost: none of the
  defects the terms name.
- Wins moved on four seeds, both ways: 93206 and 93214 (B won, or lasted
  longer), 93213 and 93216 (A won, B did not). On 93213 (na_eastern_woodlands)
  B still slept exposed 23 nights with no fuel and took 29 bites instead of
  48, but ended on day 97 without winning (A won on day 118). Not traced:
  the terms make moving wins a prompt to investigate, and this has not been
  investigated yet.
- Unmeasured: maker, merchant, caregiver (livelihood.js) and reference.js
  run capable.daily and so get the change. This 16 measures capable only.
- Seen in the counters: the bot's only common answer is walking home. With
  no fuel it cannot make a fire, and it never forages for deadfall before a
  freezing night; a player could. That is the next bot gap, not built.
