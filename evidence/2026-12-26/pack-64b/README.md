# Leftovers in a pack, mended: a fresh 64 (w6, 2026-12-26)

Written and committed before any run. The first 64 (evidence/2026-12-26/pack-64)
measured a build with a fault in the change. This one measures the mended change.

- **Arms, same seeds:** `pk8a` = 6debf56cae (lead/next) and `pk8b` = the commit
  that adds this file (that tip with the mended pack change joined). In the game
  they differ only by the pack change.
- **Seeds 89501-89564,** capable and playloop, 90 days, varied landing: 256 runs.
  Nobody else has claimed them and none has been run.
- **The rule:** it merges unless a bot shows lost Havens, or resident-days over
  the days both runs lived, wholly on the bad side of the 95% interval.
- **The opposite worry:** if nights with short stores, or meals under 95% of
  need, come out wholly below zero for either bot, it goes to the lead first, as
  food being less of a limit.
- **Watched by name:** playloop's wins. The first 64 had them at 73.4% to 62.5%,
  -10.9 points [-23.4, 1.6]. No guard; if it is wholly below zero here the lead
  hears that before any merge.
- **Reported, no guard:** food eaten per resident-day, days of food in store,
  meals under 60%, food spoiled and lost with packs, deaths.
- Intervals are a paired bootstrap over seeds. A crashed run is retried once; if
  it crashes again its pair is dropped in both arms and named. More than two such
  pairs: stop and tell the lead.
- **Read once,** after the last run.
