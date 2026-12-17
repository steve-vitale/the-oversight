# Adults only: the pod lore and every child line in src (Q33, 2026-12-16)

Decision (OPEN-QUESTIONS Q33): adults only; the pod lore is rewritten to
adults. Steve: "There aren't supposed to be kids" (2026-11-20); "there never
should have been a baby system."

## What changed

The pods now hold adults: some of the Taken, asleep where the cameras can
find them. The lines call them "the sleepers".

- `pods.js`: the camera intrusion (a face behind the glass, "someone's
  sister, someone's son"), "Those are PEOPLE, not content", the Jackpot
  ("napping loved ones"), the leverage price, the callous-oversight sting
  ("Still asleep"), the conscript offer and its horror. The sleepers become
  "rows of soldiers nobody had to recruit", and "sleepers adapt SO fast".
- `table.js`: the Hosts homecoming ("the sleepers from the pods among
  them"), the reunion ("say names into the light ... watch people remember
  how", "all the sleepers back"), "The rest of the Taken? ... elsewhere!"
- `table-assimilated.js`: the nurseries branch is now the wards ("The sick
  and the sleeping, even theirs"). Its id stays `nurseries`, because tests
  and saves key on it. Its effects are unchanged.
- `game.js`: the System's arrival beats ("some of them are NAPPING! In
  PODS!"), the hungry-haven duck line, and one comment.
- Other lines that put children in the present world: a survivor who
  "delivered three babies since the Scattering" now sets broken legs. Also
  "I'm worried about the kids", "the kids have gone quiet", "watching the
  kids go hollow", "My kid asked", the ledger's mothers and children,
  "Someday kids will sit by a fire", "the new kid", the "children going
  quiet" fear, the lost-child item effects, the shelter cloak, three plant
  codex orders to "teach children", the Table stage's "kid", and the
  niece/nephew/grandchildren pod fates in `lifeseeds.json`.
- Comments that stated the old canon (`lifeseed.js`, `convo-wants.js`,
  `table.js`), and a superseding note at the top of `docs/KIN.md`.

Nothing changes RNG draws: every rewrite swaps text for text, and the
picks from a list keep their list length.

## What stays, and why

`scripts/godpath/test-table-pods-adults-only.js` lists each remaining hit
with its reason:

- backstories and memories from before the Scattering;
- the speaker's own childhood;
- similes and forms of address ("kid", "child" from an elder);
- plant and toxicology facts, and folk plant names;
- plant nurseries;
- an alien player's voice (Steve's own "spoiled child" disposition, 2026-11-07);
- DOM code and an internal id.

## Proof

- `scripts/godpath/test-table-pods-adults-only.js` (quick, through godpath).
  It runs every pod intrusion and answer, the Jackpot (win and loss), the
  conscript offer and answer, the table price, the reunion, the Hosts, the
  sting and the System's arrival through the shared harness, and asserts
  that the lines are spoken and that none names a child. It also scans every
  player-facing string in `src/js` and `src/data`. Failing control: on the
  pre-rewrite source all 4 checks fail.
- `scripts/test-kids-stasis.js`: the beloved closer now asserts "all the
  sleepers back", plus a new check that no reunion line names a child (46/46).
- Mutants (area `table`): `adults-only-reunion-kids` is killed by both
  tests; `adults-only-new-child-line` is killed by the scan.

## Not done: a question

Kin ages still make children of some relatives in character generation.
`game.js` `genKinPerson` makes grandchildren 4 to 10 years old, a daughter
at least 3, a sibling at least 8, and other kin at least 16. One keepsake
shows such an age: "Emma Reyes, 5. Crayon on printer paper". The lines no
longer say where those relatives are now. Making every relative an adult
changes the age gates in `kinAgeOk`, and those gates filter the keepsake
pool, so character generation (and the sims) would change. That is left
for a decision; see the worker report.
