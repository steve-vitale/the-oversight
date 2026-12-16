# Food kept back, Feed it and the winter put-by: goals eval (2026-12-16)

These are agent decisions on the parked questions Q25, Q26, Q27(b), Q29 and Q34
(docs/OPEN-QUESTIONS.md). They are not Steve's words. Ledger C14.
Commits on agent/w9: e475c1036b (engine), 7cd86545c8 (play loop Feed it card),
79f42a6271 (bots put food by and feed; taste probe), 34ae90057a (the card
fits one phone screen), b6d00f9436 (phone and taste evidence).

## Arms

All four arms use `scripts/goals-eval.js` with 16 goal seeds (5001-5016) at
90 days, plus the long panel (8 seeds at 200 days). Every arm uses the same
probe, the same eval and the same bot files.

| folder | game | bots | notes |
|---|---|---|---|
| `before/` | frozen root (source 3113a189ba81cca1) | old capable.js and playloop.js | one long-panel run failed on a write (disk full); superseded |
| `before-samebots/` | frozen root | the new bot files | the baseline. Its 90-day arms match `before/` exactly, because the new bot rules call engine hooks the old game lacks |
| `after/` | agent/w9 at 79f42a6271 | the new bot files | the candidate |
| `ablation-nofeed/` | candidate with `feedGate` returning "not ok" | the new bot files | Feed it is off for the bearer and the villagers (the patched file is kept on D:/owtmp/w9) |

## Survival (lost = the Haven scattered or died out; rd = mean resident-days; d = mean ending day)

| policy/arm | before (same bots) | after | after, no Feed it |
|---|---|---|---|
| capable none 90 | lost 7/16, rd 837, d 83.1 | **lost 12/16**, rd 819, d 76.9 | lost 13/16, rd 832, d 77.1 |
| capable fed 90 | 6/16, 848, 88.1 | 7/16, 791, 81.3 | 7/16, 921, 83.9 |
| playloop none 90 | 16/16, 450, 67.3 | 16/16, **511**, 70.1 | 16/16, 480, 70.2 |
| playloop fed 90 | 14/16, 627, 82.3 | 14/16, 614, 79.3 | 15/16, 560, 77.8 |
| capable none 200 (run-length) | 7/8, d **91.5** | 8/8, d **78.4** | 7/8, d 83.5 |

## Goals

| goal | before (same bots) | after | after, no Feed it |
|---|---|---|---|
| food-limits | not met (capable) | met / met | met / met |
| food-solution-power | met (rho 0.65 / 0.79) | met (0.43 / 0.69) | met (0.42 / 0.44) |
| skills-make-or-break | met | met | met |
| abilities-make-or-break | capable met, play loop not | capable met, play loop not | neither |
| abilities-used | not met | not met | not met |
| villagers-own-paths | play loop not (grew 0.58) | **met** (0.82) | play loop not (0.66) |
| selfishness-by-personality | not met (ratio 0.80 / 0.81) | **met** (1.17 / 1.32) | not met (0.95 / 1.01) |
| gardens-worth-it | met | met | met |
| info-both-ways | met | met | met |
| run-length (Steve: 80-120 days) | met (91.5) | **SLIPPED (78.4)** | met (83.5) |

## Reading

- **run-length slipped.** This blocks "done": the change is not ready to merge
  as it stands. Of the 13.1 days lost on the long panel, about 8 come from
  the change without Feed it (91.5 to 83.5) and about 5 from Feed it (83.5 to
  78.4). Eight seeds is a small panel, but the 90-day panel agrees: capable
  Havens are lost on 12 of 16 seeds, against 7 before, and Feed it off does
  not bring that back (13 of 16).
- **food-limits "met" for capable** comes partly from the unfed arm getting
  worse (lostSaved 1 to 5), not from fed Havens doing better (resident-days
  848 to 791). This is more food pressure, as the goal asks, but it is not a
  gain.
- **selfishness-by-personality** is met only with Feed it on. A feeding books
  no work (`gainTrackXP` records none). The effect is indirect: the pantry
  feeds sharers, so generous villagers grow and then do more deeds for Haven.
  The ledger and brain changes alone moved the ratio from 0.80 to 0.95-1.01.
- **Seed 5010, capable, traced** (`diag-feed.js` in D:/owtmp/w9/scratchpad-copy).
  On the candidate the pantry peaked at 120,000 kcal on day 27. Feed it had
  taken 52,000 kcal from it by then, and none after (a hard season was ahead).
  The pantry was empty on day 61, while keepers still held about 31,000 kcal
  in their own stores, and the Haven was lost. On the frozen root the pantry
  was also empty on day 62. The roster had fallen from 12 to 10 and the
  pantry recovered (55,700 kcal on day 67), so that run reached day 93. The
  seasonal cliff (Q34) decides both runs; the margin is thin.

## Not established

- The balance screen (capable, maker, merchant and caregiver, 16 seeds at
  150 days), the 64-seed holdout and the observer-neutral balance proof refresh
  were not run. Every survival claim here comes from the goal panel only.
- No numbers were tuned, and none may be tuned on the goal seeds.

## Other evidence

- `taste/`: villager meals loved / complained / cook credited, at 40 days on
  4 seeds: 6 / 5 / 3 before, 180 / 223 / 42 after. Food now carries its kind.
- `phone/`: the Feed it card by trusted touch at 390x844 and 390x736, plus the
  retained overflow pilot.
- 17 mutants (food-store-*, food-kinds-*, food-feed-*, gardens-trample-*) are
  all killed by `scripts/test-food-store.js` and `scripts/test-feed-ability.js`.
