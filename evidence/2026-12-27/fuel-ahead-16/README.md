# Fuel before a freezing night: registered 16 (w9, 2026-12-27)

The lead's order (an agent decision): the bot gathers fuel before a
freezing night, on its own branch off 894eb2ff51, measured on 16 fresh
seeds for capable and playloop, each run one runDays call, reported by the
merge rule.

## The change (560010a947)

The fire answer it feeds is the held freezing read (agent/w9-freeze-read
e5a9e234a5), merged into this branch first (daebce0c3a): with nothing to
burn there is no fire to light, and freeze-read 16 found 23 of 36 warned
nights exposed for want of fuel. So:

- out on a freezing night with nothing that burns, or not enough to feed
  the fire till dawn, capable gathers fallen branches from a tree beside
  it (at most 6 presses a night, leaving time for the fire);
- with Haven's stores reading under two nights of wood, the bearer at home
  stashes the pack's logs and branches for the hearth (capable and
  playloop), and playloop's outings gather firewood at a place with trees
  (at most 6 presses a place, before the turn home).

## Terms (registered before any run)

- Arms:
  - A0 = 894eb2ff51, capable only (the merge base). For playloop A0 plays
    the same code as A1: playloop never calls capable.daily, the only path
    the freezing read changed.
  - A1 = daebce0c3a (A0 plus the freezing read): fuel's own effect.
  - B = 560010a947 (A1 plus the fuel).
- Seeds 95101-95116 (not goal seeds 5001-5016 or confirm seeds
  50101-50164), capable and playloop, 130 days, landing 'varied', each run
  one H.runDays call, git archive copies, at most 3 processes.
- Measures per policy and arm:
  - the bearer's cold bites;
  - cold-hall nights (the hearth out of fuel), and those that froze;
  - residents' cold hits;
  - deaths named cold;
  - the bot's counters (freezeRead, fuelAhead);
  - endings: won, Havens lost, the run's length, shared-window
    resident-days;
  - deaths by cause, and bearer deaths by cause;
  - by region.
- Reading, read once, with no pass mark:
  - paired 95% intervals (the repo's bootstrap) on shared-window
    resident-days and Havens lost, B against A1 for both policies, and B
    against A0 for capable;
  - wins, losses or resident-days moving either way prompt investigation;
  - a rise in Havens lost or in cold deaths is a defect to trace before
    any verdict;
  - it merges if there is no clear harm (the merge rule);
  - no thresholds change.
