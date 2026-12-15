> Superseded 2026-12-15 by `board-encounter.md`: the card and its hidden rolls are gone; a monster's place is now its board.

# A monster on your place is a live danger, played (2026-12-14) [needs-eyes]

Steve, verbatim:

> "Yes probably stop showing that. We aren't showing any of our animal visuals
> on the little scene we show when they are present there. How can we
> incorporate all our hard work designing interactive monster fights beyond
> simple turn based combat, like the highbeam deer. Choosing the non fight
> option on a node with monster present should risk stating the fight right
> away. So does leaving if you don't have the right skills etc. flesh out all
> these mechanics."

Contact sheet: `standoff-sheet.png` (15 panels). Screenshots `s01`–`s19`.
Prepared scenes are labelled: s03/s04 (a gallowdeer spawned on the tile),
s09 (a crow spawned with a hungry stance), s19 (a gallowdeer spawned). Each was
spawned with the engine's own `spawnWorldMonster`. Everything after the spawn
used real taps at 390×844 in Chromium (Playwright), with the service worker
and HTTP cache cleared before each reload.

## What changed

**The scene shows who is there.**
- `playloop.js creatureHere/creatureLayer` draws:
  - the monster's own sprite (`monsterSprite`, aggro form when it is coming for you);
  - the titan sprite for titans;
  - the animal's emoji when an animal is about.
- It sits in the scene, with a shadow, dimmed at dusk and night.
- A lurking ambusher is not drawn: you haven't seen it.

**The standoff (`src/js/standoff.js`, data `src/data/standoff.json`).** A world monster on your tile gets a card instead of a Fight row:
- **Its mood comes from the monster's own stance machine:**
  - grazing, or territorial and not yet warned = *hasn't noticed you*;
  - ambush = lurking;
  - curious, or warned = watching;
  - hungry = coming for you;
  - fearful = keeping its distance.
- **Any other action risks the fight.** Each action has a noise weight: Examine is quiet, chopping is loud. The provoke chance is the mood's base × noise, cut by your quiet (Soft Step, Stalk). The rows say "It may come for you". A provoked fight starts instead of the action, and the action is not paid.
- **Leaving is a roll on your own skills.** It reads:
  - the same senses as the old slip-away roll (`monster.detect_chance`, night eyes, `combat.ambush_avoid`);
  - quiet;
  - speed against the monster's;
  - its follows/relentless;
  - company (fear: numbers);
  - whether you've watched it.

  The odds are shown as words under Go on / Head home ("you'd likely slip away" / "a gamble" / "it would likely cut you off"), never as numbers. Caught: "You turn to go — and the crow… is already there, cutting you off." The fight starts, and the leg is neither walked nor charged.
- **Strike first** (only while it hasn't noticed you): the fight opens with you to move, and the monster loses its first turn ("…is still turning toward you. You got there first."). The deer's authored "unaware while grazing" weakness had no mechanic until now.
- **Make yourself loud.** It works only on monsters whose authored fear is loud noise or whose counter is a shout: they flee to a neighbouring place. On anything else it turns the monster on you.
- **Offer food.** Shown only when the counter is known. It works only on an offer-food monster (the raccoon) and costs one food item. On anything else the food is wasted and the fight starts.
- **Watch it.** It risks a provoke at low noise. If you aren't caught, you learn its cue and counter (the deer: "MOVE, don't stare"). The counter hint shows on the card from then on, and leaving gets easier.

**The fight itself is the authored one.** The deer fight in the new skin (s05–s08) showed every phase: aim ("Its legs lock. White light wells behind its eyes"), charge ("about to break loose"), then the live beam lighting its lane. The test bot stood in the beam and Kazimierz died. That is the fight being hard, and the fallen card took over correctly. The crow (s10–s16) showed its shadow lane, its voice, and "COUNTER LEARNED: step off the lane, punish the landing".

**Fixed while playing it:**
- Arriving with nothing new to say showed an older line from Haven ("You walk back into Haven…") at the next place (s01). An arrival now shows no stale line.
- A place with a monster on it said "Risk low". It now says **Not alone**.
- The standoff card overflowed at 390×736 (783px). With the card up, the scene shrinks and the place line clamps to 2 lines. It now fits at 736 and at 844.
- "Head home" carried no leave risk. It now does, like Go on.
- **Fleeing was unreachable in the new fight skin.** You flee by stepping off the board's edge (Steve 2026-10-06), but the skin moves by tapping lit squares and hides the D-pad, so no tap could leave the board. Standing on an edge now shows **Run for it · south** (s16). It runs the engine's own `tbBarrierExit`, it is hidden in sealed fights, and it never shows at the world's edge. Lena ran home on it (s17).
- **Strike stayed lit with an empty bow.** Each tap only said "No arrow left" and spent nothing, so a bot or player could tap it forever. The button now reads **No arrows** and is off when the weapon needs ammo you don't have (s12).
- "Full encounter report in Messages." was showing as the evening's line. It is now filtered as bookkeeping.
- The You sheet header said "You — Wanderer" for a successor whose `scholar.name` is empty. It now uses the bearer's own name ("You — Lena Ruiz").

**The You sheet no longer shows growth by number** (Steve: "Yes probably stop showing that"). The XP numbers, class name and "Toward X: find N more synergies" are gone. A **Lately** section shows last night's felt lines, plus "Something in you is waiting to settle" when a level-up is queued. The Table's own class line is unchanged.

## Checks

- `scripts/test-standoff.js` (new, on the green list): 23/23 on seeds 7, 42 and 101.
  - Control with the journeyLeg hook removed: 2 fail.
  - Control with strike-first removed from startCombat: 1 fail.
- test-journeys 25/25, test-deed-hint 10/0, test-relay-deed 34/0 (both updated on purpose, comment in file), test-boot-data-version 6/0 (54 boot JSON now).
- validate-ontology: 153 systems OK. build-offline-assets: 217 URLs, 153 scripts, 55 JSON.
- Quick check: 430 passed, 5 failed. The same 5 failed before this work: measurement-proof-update, measurement-workflow, phone-frame-proof, repay-broken-live-need, feast-ritual-proof.
- Full check: see the commit message.
- app.js and CSS are not loaded in node. The Run, No arrows, You header and layout fixes are proven only by the browser run above.

## Not changed, for Steve

1. **"THE BREACH — It got INSIDE"** fires for any fight one tile from Haven. `playerAtHaven()` counts adjacency on purpose for chores, and the breach check reuses it. In the play loop, the nearest place is often next to Haven, so the crow cutting Lena off outside the walls read as a breach. Making it exact-tile would change how often a crisis fires, which is a balance lever, so I left it.
2. **A bearer holding an empty bow can't strike at all**, not even next to the monster. Lena inherited Kazimierz's bow with no arrows. Against the crow she could not "punish the landing" and could only wait (she lost 44 HP over 20 turns) or run. Should an empty ranged weapon fall back to fists, or should the bearer swap weapons mid-fight? That's a combat rule, so I left it.
3. **Dangerous animals** (a tiger "watching you" in the bamboo, s02) don't get the standoff, which is monsters only per the request. The place still said "Risk low" with the tiger there.
4. The **Synergies** section still lists "Near — 2/3, need X", which is exact progress. It wasn't one of the three things named, so I left it.
5. On this Windows 10 machine, 🫐 bushes draw as an empty box (no font support for the glyph). Phones draw them fine.
6. The You sheet, Pack and Journal still open in the classic look.
