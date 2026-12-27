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
