# The Reunion is a pack again (w14, 2026-12-26)

**What was wrong.** `src/data/monsterBehaviors.json` held two entries named "reunion". JSON keeps the last. The first (caab29937d, 2026-10-10) runs down whoever stands apart; the second (d159afb810, a day later) turns your own move on you. Only the second ran. The animal's own data (`focusIsolated`) and its codex still described both.

**What changed.** One entry, both hooks, packTactics then sigReunion, both notes joined. Nothing else. Its numbers and its flanking never stopped working; they read monsters.json.

## Terms for the prepared fights, written before the counted seeds were run

`fights.js`, seeds 719401-719432, run from the tree root. A late-run bearer with three of Haven's people against the Reunion, which brings three. Two forms: **spread**, one of the four starting three squares or more from the rest (the bearer on odd seeds, a helper on even); **tight**, everybody together. Before (the mirror alone) and after, 32 fights each.

Two bots. **Stays**: the choice bot told to stay until it is low. This is the reading that counts. **Ordinary**: the choice bot as it plays; it runs by round 3 and hardly meets the change, so it is reported and decides nothing.

- Harm: in either form, bearers down rise by 4 or more, or the pairs that differ lean to "after is worse" beyond chance (exact sign test, 0.05).
- "The pack part working as described" is the animal turning to whoever stands apart. It is not harm when blows move from others to that one. More bearers down is harm wherever it comes from.
- 32 fights cannot see a small rise. If no harm is shown, that is all it says.

Pilot, not counted, staying bearer, seeds 719381-719396: the change was met in 13 of 16 spread and 10 of 16 tight fights (people scatter once it starts).

## What the counted fights showed

| bot, form | bearers down before | after | fights where the change was met | hurt per fight, bearer | hurt per fight, whole side |
|---|---|---|---|---|---|
| stays, spread | 2 of 32 | 0 of 32 | 28 | 106 to 104 | 181 to 174 |
| stays, tight | 1 of 32 | 1 of 32 | 25 | 111 to 108 | 196 to 202 |
| ordinary, spread | 0 | 0 | 21 | 45 to 45 | 45 to 45 |
| ordinary, tight | 0 | 0 | 11 | 44 to 44 | 44 to 44 |

No pair went from standing to down. No helper went down in any fight. By the terms: **no harm shown**. The two bearers fewer are too few to call it kinder.

What this does not show: whether the Reunion is a better fight for it, or a small rise in deaths. Nearly every fight ends with the bearer getting away; the Reunion was beaten in none of the staying ones (`mdown` 0 in the pilot; see the raw lines). Each of the three says the warning line once, so it can read three times in one round, as the hushwolves' does.
