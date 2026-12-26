# Leftovers in a pack: the 64 (w6, 2026-12-26)

Written and committed before any run. What the change does, its first 16 and
the trace of its bad seeds are in evidence/2026-12-24/pack-leftovers/README.md.

- **Arms, same seeds:** `pk6a` = 6c239a38d5 (lead/next) and `pk6b` = cc854a334e
  (that tip with agent/w6-pack-leftovers joined). In the game they differ only
  by the pack change.
- **Seeds 87701-87764,** capable and playloop, 90 days, varied landing: 256 runs.
  Nobody else has claimed them and none has been run.
- **The rule:** it merges unless a bot shows lost Havens, or resident-days over
  the days both runs lived, wholly on the bad side of the 95% interval.
- **The opposite worry:** if nights with short stores, or meals under 95% of
  need, come out wholly below zero for either bot, it goes to the lead first, as
  food being less of a limit.
- **Reported, no guard:** food eaten per resident-day, days of food in store,
  meals under 60%, food spoiled and lost with packs, deaths and wins.
- Intervals are a paired bootstrap over seeds. A crashed run is retried once; if
  it crashes again its pair is dropped in both arms and named. More than two such
  pairs: stop and tell the lead.
- **Read once,** after the last run.
