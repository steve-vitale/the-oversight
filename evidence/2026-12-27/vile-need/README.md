# Vile need: what happens when the bots press thief, grave_robber and scarecrow? (w10, 2026-12-27)

This is census follow-up 4, an agent change on the lead's call; not Steve's words. Branch agent/w10-vile-need, from lead/next 60622525da.

## The question

The ability census found that thief, grave_robber and scarecrow are held by the player in hundreds of runs, but no bot ever pressed them. eeacf60016 gives the capable and play-loop bots a reason drawn from need (scripts/policies/vile-need.js, switched on with VILENEED=1):

- **thief:** lift from the pantry when hungry (under 40% of the food cap) with the pantry in reach and food in it.
- **grave_robber:** rob a body in reach when short of gear (bare hands, or no torso).
- **scarecrow:** stage an injury when one of the bearer's own snares is set, none is staged yet, and food is short (under 60%).

What does pressing them do to resident-days, lost Havens, wins and trust? And can the abilities' own gates be met in play?

## Terms (committed before the measurement)

**Arms.** Both arms run one frozen copy of eeacf60016, made with git archive of src, index.html, manifest.json, scripts/sim-harness.js, scripts/sweep-compare.js, scripts/lib and scripts/policies. The game, the bots and the harness are the same in both.
- OFF: VILENEED unset. Both bots behave as on lead/next.
- ON: VILENEED=1.

**Observer.** vnobs.js, kept here; sha256 39ac17f93d1d71d3e7a7eb09da788faf75c4ba9a447b157f1f3a940a861a072b (LF bytes). It is read-only and draws nothing. Per run it records:
- the roster at each day's end;
- the end: day, won, lost Haven;
- deaths;
- how many days the bearer held each of the three abilities;
- every press of their actions through useAbility, ok or refused;
- the pantry food a lift took;
- the village's mean trust at the end;
- the bots' own counters.

**Panel.**
- Policies: capable and playloop.
- Seeds: fresh seeds 92601-92616, as the lead chose. These are not goal seeds, confirmation seeds, 74901-74916, or any earlier panel's seeds.
- Landing varied; 130 days; one process per run, at most 3 at once.

**Shown, per policy and arm.**
- wins and win days;
- lost Havens;
- resident-days, in total and over the shared window;
- deaths;
- runs and days where the bearer held each ability;
- presses, ok and refused, by ability;
- food lifted;
- mean trust at the end.

**Read as.**
- **Main measures:** shared-window resident-days, lost Havens and wins. Wins moving either way prompt investigation, not a verdict. More wins do not cancel lost residents or a fall in trust.
- **Gates.** A held ability that is never pressed even when ON shows its need or gate is never met in these runs. A press that is refused shows the gate refused it. Both are reported.
- **Runs that should match.** A run where the bearer never held any of the three abilities should match OFF exactly. If one does not, it is reported.

**No tuning.** No threshold is tuned on these seeds, and the rule is not changed after seeing them.

## Results

All 64 runs exit 0. Raw records are in D:/owtmp/w10/vn/out (outside the repo); the run records and summary are in summary.json.gz, and summarize.js gives the tables.

| policy | arm | wins | win days | lost Havens | resident-days | shared-window resident-days | deaths | mean trust at end |
|---|---|---|---|---|---|---|---|---|
| capable | OFF | 10 | 83 96 101 110 112 121 121 122 126 126 | 0 | 19009 | 18682 | 18 | 91.0 |
| capable | ON | 9 | 83 96 101 110 112 121 121 126 126 | 0 | 19031 | 18719 | 16 | 91.2 |
| playloop | OFF | 13 | 79 88 96 97 97 98 99 99 99 105 108 109 115 | 0 | 23907 | 23180 | 18 | 85.5 |
| playloop | ON | 15 | 79 89 96 97 97 98 99 99 99 105 105 108 109 110 115 | 0 | 23849 | 22968 | 21 | 87.2 |

### Held and pressed (ON arm)

| policy | bearer held it (runs / days) | pressed, ok | pressed, refused | food lifted |
|---|---|---|---|---|
| capable | thief 4 / 211, grave_robber 7 / 402, scarecrow 4 / 216 | thief 1, grave_robber 5 | grave_robber 61 | 100 kcal |
| playloop | thief 4 / 236, grave_robber 4 / 201, scarecrow 8 / 459 | thief 1, grave_robber 7, scarecrow 1 | grave_robber 36 | 1000 kcal |

### The runs that differ

Six runs differ, and every one had a press in it. Each runs the same as OFF until its first press, then goes its own way. No run without a held vile ability differs.

| run | OFF end | ON end | deaths OFF / ON | shared-window resident-days OFF / ON | ON presses | trust OFF / ON |
|---|---|---|---|---|---|---|
| capable 92601 | won 122 | won 96 | 2 / 1 | 990 / 1010 | thief 1 | 95.2 / 96.3 |
| capable 92611 | won 96 | not won by 122 (table downgraded) | 1 / 0 | 1053 / 1068 | grave_robber 5 ok, 58 refused | 87.8 / 91.5 |
| capable 92614 | won 126 | won 126 | 2 / 2 | 1404 / 1406 | grave_robber 3 refused | 97.1 / 96.0 |
| playloop 92605 | won 88 | won 110 | 2 / 4 | 2246 / 2115 | grave_robber 3 | 57.5 / 98.2 |
| playloop 92606 | not won by 132 | won 89 | 6 / 5 | 867 / 867 | thief 1 (1000 kcal) | 94.4 / 79.8 |
| playloop 92615 | not won by 131 | won 105 | 0 / 2 | 1095 / 1014 | grave_robber 4 ok, 36 refused; scarecrow 1 | 88.0 / 89.3 |

### Reading

- **The gates and needs, in play.**
  - **thief:** its need was met twice in 32 runs, both lifts ok. Bearers who hold thief are rarely both hungry (under 40% of the cap) and above the 500 kcal hunger gate.
  - **scarecrow:** staged once. The bearer rarely has a snare of their own set while short of food.
  - **grave_robber:** pressed most, and it exposes a fault in the game. The action's gate (abilityActions.js `_graveRobberCorpse`) passes for any body in reach, even one with nothing left on it. The action then refuses ("if (!took) return false") after useAbility has charged its 20 minutes. So the button is enabled for a press that cannot succeed, and the bot pressed the same looted body day after day: 58 refusals in capable 92611 and 36 in playloop 92615.
- **The main measures.**
  - Lost Havens: unchanged, 0 and 0.
  - Shared-window resident-days: capable +37; playloop −212, almost all of it from 92605 (−131) and 92615 (−81).
  - Wins: capable lost one (92611), playloop gained two (92606, 92615).
  - Each differing run is a single trajectory split by one to five presses. With so few presses the panel cannot separate what the abilities do from where the split happened to lead. Two examples:
    - playloop 92606 won after one lift of 1000 kcal, and trust ended 14.6 lower.
    - capable 92611 lost its win while spending 58 × 20 minutes on refused robbing; that cost is real but not traced to the loss.
- **Trust.** Mean trust rose in four of the six differing runs and fell in two (playloop 92606 −14.6, capable 92614 −1.1). The grave robber's witnessed −15 and a caught thief's −20 did not show as a general fall in these runs.
- **Verdict.**
  - The need rules make the bots press all three abilities. The abilities can be reached, and their effects happen: food lifted, bodies robbed, an injury staged.
  - Their measured effect is a handful of split trajectories with no lost Haven, which is not a warning either way.
  - The real finding is the grave_robber gate fault. The arm stays off by default until that is fixed; with the fault in place, an always-on rule would waste days on empty bodies.

## Follow-ups (not fixed here)

1. **grave_robber's gate.** `_graveRobberCorpse` (the precheck and the action) should ask for a body with something left to take, so the button is disabled with a reason instead of charging 20 minutes for a refusal. The bot rule would then stop on its own.
2. **The observer missed the bots' own counters.** vnobs.js read `ctx.vileNeed` and the play-loop's `plSkill_*` counters from the ctx it passed to runDays, and found none in any run. Why was not traced. Presses were counted at the useAbility wrap instead, so the tables are unaffected.

## Follow-ups answered (agent/w10-grave-gate, 2026-12-27)

- **The missing bot counters.** sim-harness runDays makes its own ctx and
  does not use `opts.ctx`, so the ctx vnobs.js passed in stayed empty. The
  bots counted into the harness's ctx all along. vnobs.js also called runDays
  in 10-day chunks: each chunk made a fresh ctx and ran the policy's setup
  again, so bot memory held in ctx reset every 10 days. Both arms ran the same
  way, so the arms stay comparable, but they are not the bots as one runDays
  would run them. Observers now read the harness ctx with `lib.tapCtx`
  (scripts/godpath/test-press-counts.js). The press counts above came from the
  observer's own wrap of useAbility, so they stand.
- **The grave_robber gate.** Fixed: a stripped body, or one whose first
  thing the pack can't take, is not offered and not charged for
  (scripts/godpath/test-grave-gate.js, scene a-rob-stripped).
