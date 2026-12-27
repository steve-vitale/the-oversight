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

## Results

All 64 runs exit 0. Raw records are in D:/owtmp/w10/af/out (outside the repo). The run records and the summary are in summary.json.gz; the tables come from summarize.js.

| policy | arm | wins | win days | lost Havens | resident-days | shared-window resident-days | deaths |
|---|---|---|---|---|---|---|---|
| capable | OLD | 9 | 90 94 94 95 97 100 109 114 124 | 2 | 15110 | 15110 | 18 |
| capable | NEW | 9 | the same | 2 | 15110 | 15110 | 18 |
| playloop | OLD | 13 | 87 89 93 93 94 95 101 103 115 116 116 127 127 | 0 | 24581 | 24461 | 36 |
| playloop | NEW | 13 | 87 89 93 93 94 95 **95** 103 115 116 116 127 127 | 0 | 24270 | 24270 | 35 |

### Legacy presses by the bearer, all runs

| policy | arm | herbal_remedy | field_medicine | purify | dowsing |
|---|---|---|---|---|---|
| capable | both | 0 | 0 | 0 | 0 |
| playloop | OLD | 25, all returned null, −800 kcal | 22, null, −2970 | 1, null, −40 | 33, null, −1320 |
| playloop | NEW | 25, all fired, −800 | 30, fired, −4090 | 2, fired, −80 | 33, all false (nothing found), −1320 |

### Learned by watching (legacy abilities), all runs

| policy | arm | echo_location | dowsing | purify | blood_magic | time_skip | cannibal_frenzy | other abilities |
|---|---|---|---|---|---|---|---|---|
| capable | both | 19 | 6 | 28 | 7 | 2 | 2 | 1376 |
| playloop | OLD | 15 | 17 | 37 | 0 | 0 | 2 | 1160 |
| playloop | NEW | 14 | 17 | 38 | 0 | 0 | 2 | 1126 |

Villagers already learned legacy abilities by watching in OLD, from each other's casts in fights. The bearer's presses add very few:
- herbal_remedy and field_medicine are skill-lane abilities, so they cannot be learned by watching (npcLearnAbility refuses lane `skill`).
- Dowsing never fired: all 33 presses found nothing.
- So the only bearer presses that could teach anyone were purify (3 in all).

### Reading

- **capable.** The two arms are identical in all 16 runs. capable never presses a legacy ability: its combat chooser takes only actions with an action id, and livelihood's field_medicine needs a wound of 20 HP or more, which never came while it was available.
- **playloop.** 15 of 16 runs are identical: the same roster every day and the same end.
  - The one exception is 93005. A 30-day trace of both arms (D:/owtmp/w10/af/trace5.js, outside the repo) shows where it splits. On day 8, NEW's purify press fired with one companion in the party, and that companion learned purify by watching. Learning marks the companion's build plan for re-planning, and from then on the two arms' days differ.
  - The roster first differs on day 28 (OLD 13, NEW 12).
  - NEW won on day 95, OLD on day 101. NEW had 0 deaths to OLD's 1, and shared-window resident-days (days 1-94) were 1322 to 1513.
- **Refund.** No refusal reached the bearer's presses in any run. Every herbal, field_medicine and purify press fired, and dowsing's "nothing found" still pays by design. The refund changed nothing these bots do. A player who presses a refusal the UI allows would be affected, but every such button is disabled with its reason, so the refund reaches only direct callers.
- **The lead's four, per policy.** Lost Havens are unchanged (2 / 0). Wins are unchanged in count; one win moved earlier.
  - Shared-window resident-days: capable unchanged; playloop −191 (24461 → 24270), all of it from 93005's one divergent run (−191 over days 1-94).
  - Legacy abilities learned by watching: +1 purify, −1 echo_location in playloop (93005); capable unchanged.
- **Verdict.** The measured effect is one butterfly run out of 32. That run lost residents early (day 28) and won 6 days sooner, so it is not a warning in either direction on these bots. These bots also barely exercise the change. A player who presses purify, blood_magic, echo_location, time_skip or cannibal_frenzy in company will teach those abilities where OLD taught nothing. These panels cannot price that; follow-up 4's policy work is where a bot that presses them would show it.
