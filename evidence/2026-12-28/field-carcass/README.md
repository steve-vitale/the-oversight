# A beast's carcass in the play loop (field lane, C14, 2026-12-28)

**Gap.** A monster killed on a day out leaves its meat, hide, glands and any
System gift on its body (game.js tbKillRewards: "search the body if you want
the meat"). The classic cell offered "A carcass" with Look closely and Search
the body (app.js CORPSE SYSTEM). The play loop's place screen offered nothing:
`bodiesHere` is people only (a control in test-bodies-playloop.js), so the
meat rotted where it lay. Probe on seed 777: after a play-loop fight with a
hushwolf, the tile held a monster corpse with Stripped hide, Gland sac and the
carcass, and the place offered only Forage/Examine/Clear brush/Gather fallen.

**Port.** `journeys carcassesHere()` (the classic cell's two rows, the first
handling's time said before the press); the place screen puts Search the
carcass with its first rows and Look closely under More here, and says the
carcass in the body line's room; the pack's body sheet (`openBody`,
`bodyItems`, `bodyDo`) takes from it with corpseTakeItem/UseItem/EatItem/
corpseLootAll. killCarry's own kills (`c.kill`) stay on the field card.

**Proof.**
- `node scripts/test-carcass-playloop.js`: 20 passed (seed 777), quick list.
- `node scripts/test-bodies-playloop.js`: 48 passed (unchanged).
- Mutants killed: carcass-not-offered, carcass-search-unreachable,
  carcass-offers-killcarry-twice.
- Browser, trusted CDP touch, 390x736 and 390x844:
  `PLAYWRIGHT=<pkg> CHROME=<chromium> node evidence/2026-12-28/field-carcass/touch-recipe.js <out>`:
  20 passed. Prepared (labelled in the trace): new run, the bearer on the
  nearest wild ground, a hushwolf carcass laid as tbKillRewards lays one.
  By touch: Search the carcass, the sheet "On the carcass", Not known yet
  (unknown flesh), the carcass, Take (8 ticks, the carcass in the pack), Back
  to the place (what is left still offered). The place fits one screen.
  Shots: `shots/carcass-place-736.png`, `shots/carcass-taken-844.png`; trace
  `touch-trace.json.gz`. A first pilot failed on the recipe (it tapped Food;
  unknown flesh is under Not known yet) and is superseded by this run.
