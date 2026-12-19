# Standing asks, the dry well and the boil (w6, round 5, items 1-2)

**Trees.** Tip 0a3cb6524 against candidate 34a24cb49 (agent/w6-r5: dd796eb6f, f3fcf7e44 and 34a24cb49).

**Panel.** Non-goal seeds 62001-62008, 60 iterations each. Policies: capable and playloop. Read-only probe rows at upkeep and daily (D:/owtmp/w6/asks/ap.js, ap2.js). `summary.json.gz` holds one row per run, 32 in all. No goal seed was used.

## Cause

Seed 62002 was traced for both bots. Under a muster with the yard closed, nobody cuts wood: the woodlot is shut and wood asks are never worked. The clean side of the cistern runs dry while creek water is still held, because hearthBoil burns only v.wood. A cistern-low Haven still had people on deadfall and kept cooks asked after the food came in.

## Change

**competent.js:**
- When the cistern is low, deadfall hands are released.
- When the hearth is short (clean < mouths·2 and the dirty water is more than the wood can boil), two wood hands are asked and none is released.
- The cook is released once fresh food is in.
- COMPETENT_HEARTH=0 is the old arm.

**playloop.js:**
- Forage and hunt asks are released when the pantry reaches 6 days.
- When the well is dry, the bearer fills 6 bottles.
- PL_NODRYFILL=1 is the old arm.

**capable.js:** fetchAndBoil.
- When warned of thirst with fewer than 2 bottles, the bearer walks to the nearest open revealed water, fills, walks home, boils at the fire and drinks.
- CAP_NOFETCH=1 is the old arm.

## Result

| | capable tip | capable cand | playloop tip | playloop cand |
|---|---|---|---|---|
| bearer under 15% water, share of days | 15.4% | 6.0% | 3.4% | 0.2% |
| bearer under 15% water, days at Haven | 55 | 14 | 23 | 1 |
| clean side dry, share of days | 15.8% | 16.6% | 12.1% | 4.9% |
| villages lost | - | - | 1 | 0 |

**Candidate capable counters:** capFetchNeed 57, capFetchFilled 79, capFetchBoiled 25, capFetchRefused 104, hearthWoodAsk 23, askReleased_cook 11.

**Candidate playloop counters:** askReleased_cook 11, askReleased_forage 1, hearthWoodAsk 6.

The capable clean-dry share does not fall. Its bearer fetches and boils for itself, but the muster still shuts the woodlot. That is game work: w11 r7 adds stash logs and branches as fuel, and makes a wood ask under a muster work as yard work. Once w11 r7 lands, capFetchNeed should be read again. If the hearth then keeps going, the fetch should rarely fire.

**Proof:**
- scripts/test-standing-ask-release.js: 25 checks.
- scripts/test-playloop-dry-well.js: 4 checks.
- scripts/test-capable-fetch-boil.js: 8 checks.
- The 9 mutants are listed in the round-5 report; all are killed.
