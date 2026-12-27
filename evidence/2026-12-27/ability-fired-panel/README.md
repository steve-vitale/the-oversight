# Legacy presses that fire, are witnessed and refund their refusals: what does it change? (w10, 2026-12-27)

These are agent changes on the lead's calls, not Steve's words. Branch: agent/w10-ability-fired.

## The question

agent/w10-ability-fired makes two changes to gameplay, measured here together:

1. `Game.activateAbility` returns whether a legacy press fired. Through villager-build's witness wrap, the party beside the bearer now witnesses a fired legacy press, so villagers can learn these abilities by watching. A refused press also no longer runs the feasted form.
2. A refused legacy press burns no food. Dowsing on dry ground still pays.

What do these do to resident-days, lost Havens, wins, and how many legacy abilities villagers learn by watching?

## Terms (committed before the measurement)

**Arms.** Frozen copies made with git archive of src, index.html, manifest.json, scripts/sim-harness.js, scripts/sweep-compare.js, scripts/lib and scripts/policies.
- OLD: 0a90c60774, lead/next, the branch's base.
- NEW: 71a3ef4387, the branch head with both changes.
- Checked with diff before the runs. The arms differ only in src/js/game.js, foodPower.js, journeys.js, app.js (which the harness does not load) and engine/modifiers.js, plus scripts/lib/sim-value-lib.js (which these runs do not use).
- The bots and harness are identical in both arms: playloop 11fc418d0a, capable 18cde455ce.

**Observer.** afobs.js, kept here; sha256 8adf52fcdb558e9a8d95a407902c3afa4ac8929ce0d4b82fd93b3ce471f5865f. It is read-only and draws nothing. Per run it records:
- the roster size at each day's end, for resident-days;
- the end: day, won, lost Haven;
- every legacy press: calls, return (true, false or null), and the net food it moved;
- every ability a villager learned by watching (npcLearnAbility with a `witnessed:` source), with the legacy ones counted apart;
- at the end, how many villagers know each legacy ability (npcKnow of 2 or more).

**Panel.**
- Policies: capable and playloop.
- Seeds: fresh seeds 93001-93016, as the lead chose. These are not goal seeds, confirmation seeds, 74901-74916, or any earlier panel's seeds.
- Landing varied; 130 days; one process per run, at most 3 at once.

**Shown, per policy and arm.**
- wins and win days;
- lost Havens;
- resident-days, in total and over the shared window (the days both arms of a seed lived);
- deaths;
- legacy presses by id and return, and the food they moved;
- legacy abilities learned by watching, and other abilities learned by watching;
- legacy abilities known at the end.

**Read as.**
- The lead's four: shared-window resident-days, lost Havens, wins, and legacy abilities learned by watching.
- A win moving either way prompts investigation, not a verdict.
- If no bot presses a legacy ability, both changes are invisible to these bots. That is reported as such: it is not evidence that the changes are harmless to a player who does press.
- A run whose legacy presses never fire and never refuse should match OLD exactly; it is reported if it does not.

**No tuning.** No number is tuned on these seeds.
