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

## Results (read 2026-12-26)

128 of 128 runs, rc 0, observer errors 0; neutrality IDENTICAL on both
roots. Read-out `readout.js`, tables in `readout.txt`, per-run summary in
`summary.json.gz`.

### Exposure (candidate; base in brackets)

- Beast Calm lessons: residents 914 (4), bearer 14 (0). Residents held it
  in 57 of 64 runs in both arms.
- Depth on day 120: 11 residents reached its bottom (0); 6 more at depth 2.
- Turns: 11, all to Herd Dream. Beast Calm's choices are latent_knack's
  Old Blood (leans to strike and guard) and Second Sight (food and table)
  and Herd Dream (food). The herd lesson's kind is 'food' (agent decision,
  as the bearer's hunt lesson already was), so herd days give Second Sight
  and Herd Dream the same use share; trade decided, and these are hunters
  (field), which Herd Dream leans to and Second Sight does not.
- **Herd Dream: 241 fires in 9 of 64 runs; mean 3.77 a run, median 0,
  most 52. Food at 300 kcal (provisional): mean 1,130 kcal a run, most
  15,600.** By policy: capable 75 (3 runs), playloop 52 (1), maker 48 (2),
  caregiver 66 (3).
- By region: every fire was in east_asia (20 runs, 241 fires, 3,615
  kcal a run); sa_amazon, na_eastern_woodlands, south_asia and
  africa_sahel_savanna had none. 807 of the 914 lessons were east_asia's,
  on three seeds (79603, 79610, 79616) whose rosters hunt sika deer.
- Where (probe of capable 79616 and 79610 with `herd-met.js`, results
  identical to the panel's): sika deer, met away from Haven on forest floor,
  never at the map edge; residents' own hunts 66 and 42 days, walking with
  the bearer 93 and 17. Not the edge fault w5 is fixing.
- Other regions' holders stayed shallow: sa_amazon 60 lessons, south_asia
  17, na_eastern_woodlands 27, sahel 3, against 18 needed for the bottom.

### Outcomes, paired, 64 (bootstrap 95%)

| metric | base | cand | diff | interval |
|---|---|---|---|---|
| resident days | 1077.9 | 1087.0 | +9.1 | [-16.6, +29.4] |
| havens lost | 0.14 | 0.13 | -0.02 | [-0.05, 0] |
| human deaths | 1.91 | 1.91 | 0 | [-0.08, +0.09] |
| hungry | 145.0 | 144.7 | -0.3 | [-3.6, +1.8] |
| pantry at end | 285649 | 291597 | +5948 | [-1596, +12582] |
| wins | 0.31 | 0.31 | 0 | [-0.03, +0.05] |

No interval wholly on the harmful side, overall or by policy. Capable's
resident days read -36.3 [-96.2, 0]: two of its three changed seeds ended
early on a Table win (79610 won on day 94 where base did not win; 79616
won 12 days sooner), and resident days stop counting when the run ends.
Wins: KNOWN FAULT, the bots see a Table price no player sees.

Not set here: the 300 kcal stays provisional for w5's 9eca01c8cb rerun.
