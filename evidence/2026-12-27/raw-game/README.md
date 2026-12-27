# Villagers' meat comes home raw: terms of the 16 (w6, 2026-12-27)

Written and committed before any run. **The fault:** a villager's kill or catch
was stored as food that needed nothing, so the raw and must-cook rules never saw
it. **The change:** it is raw flesh, with the same danger as a carcass you clean
yourself. A lit hearth at Haven cooks it for supper and into packs for the road.
A cold one leaves it raw, eaten last, and it can make people ill.

- **Arms, same seeds and same bots:** `rg1` = 253e88d93b (agent/w6-raw-game) and
  `rg0` = 52d53a0c22 (lead/next) with `rg1`'s three policy files, so both arms'
  bots leave raw flesh in the stores (its row says it is raw). **Seeds
  91601-91616,** capable and playloop, 130 played days, varied landing: 64 runs.
  The lead named the seeds; none has been run.
- **Stop rule:** if either bot shows lost Havens, or resident-days over shared
  days, wholly on the bad side of the 95% interval, it goes to the lead and no
  further. A 16 is a screen; it cannot clear a small harm.
- **Did it reach play:** meat and fish stored, and the share stored raw; the raw
  share of suppers at a cold hearth, of suppers at a lit one, and of packs.
- **Who fell ill from food:** at a cold hearth, at a lit one, and on the road.
- **Gifts:** lessons Purify and Iron Stomach took from a meal, both arms.
- **Also:** food per resident-day, nights with no fire, deaths by cause, wins
  with their day.
- **What I expect:** nothing at a lit hearth. On cold nights, more raw plates and
  some food sickness; more in capable, whose Haven runs out of wood oftener.
  Deaths should hardly move. If they rise, that is the raw rule telling the truth
  for the first time, but lost Havens still decide by the stop rule.
- **In passing, not part of this result:** seeds 90815 and 90816 with playloop,
  which had extra nights without a fire in the cold-supper 16. I look at what
  burned the wood there.
- Read once after the last run. A crash is retried once, then its pair is
  dropped and named.
