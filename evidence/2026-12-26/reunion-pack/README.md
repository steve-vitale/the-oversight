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
