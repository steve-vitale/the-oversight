# Beast Calm learns from the herd: the 16 (w13, 2026-12-26)

Branch `agent/w13-evo-reach`. The lead's ruling: a day a resident holding
Beast Calm meets a herd, on their own hunt or walking with the bearer,
counts as use, at the same lesson rate as every other gift's use route;
the bearer's route reads the same event. The previous 16
(`../skill-evolutions/`) found Herd Dream fired 0 times in 64 runs:
2 Beast Calm lessons in 8 probe runs, every holder still at depth 1.

## Terms (committed before the first run)

- **Arms.** Base: `b0f8b04b27` (the accepted skill-evolution branch, no
  herd lesson). Candidate: `869d09b05b` (the herd lesson in
  `noteHerdMet`: `giftTaught(holder, 'beast_calm', 'herd', 'food')`).
  Lean roots, as in the previous 16. The same observers in both:
  `evo-count.js` and `gc.js` (Beast Calm lessons and depths), through a
  probe made by `mk.js`.
- **Seeds.** 79601-79616, never used before (79402 is named in competent.js, so
  the 794xx range was passed over). Not goal seeds (5001-5016),
  confirm seeds (50101-50164), 76001-76064, 81001-81016 or 79301-79316.
- **Runs.** capable, playloop, maker, caregiver; 120 days;
  `SIM_LANDING=varied`; three processes at most. 128 runs.
- **Neutrality** first, on seed 79699 playloop: the plain probe against the
  observed one, on both roots. If either differs, the panel stops.
- **Exposure first** (candidate against base): Beast Calm lessons by bearer
  and residents; holders at each depth on day 120; turns from Beast Calm
  and what they became; Herd Dream fires and food per run (fires × the
  dream's kcal, 300, provisional), by policy and region.
- **Outcomes** (paired by seed and policy, bootstrap 95%): resident days,
  havens lost, human deaths, hungry days, low-pantry days, pantry at the
  end, wins. A trip is an interval wholly on the harmful side of 0 for
  resident days or havens lost; it is investigated, never tuned on these
  seeds. Win counts carry the KNOWN FAULT note: the bots see a Table price
  no player sees.
- **Known gap, not measured here.** The bots never take the bearer's
  evolution offers (no policy calls `chooseEvolution`), so a bearer's Beast
  Calm at its bottom waits. Bots are frozen for the final measures.
- **Not done here.** No number is set from this panel. The kind of a herd
  lesson ('food') is an agent decision: a herd met is food work, as the
  bearer's own Beast Calm hunt lesson already is (`encCalmTaught`).
