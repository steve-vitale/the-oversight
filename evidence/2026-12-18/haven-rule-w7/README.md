# Round 7 (w7): the Haven escape rule, the Actions row and message card, npcLeavesParty, two old failures, world numbers

Branch agent/w7-r7, from garden-revamp-goals 390eaa055. Scratch on D:/owtmp/w7/r7 (not committed).

## 1. A fight at or beside Haven is not sealed (one rule for bots and players)

`fightChoices.js sealed()` counted `playerAtHaven()` (added 2026-12-16 with the fight-choices code; not Steve's). The phone grid (tbBarrierExit, playloop edgeRun) never sealed Haven. Now there is one rule: only the arena and noFlee are sealed.

Leaving has a price, built from machinery the game already had:
- `startCombat` remembers the lifted wild monster of a Haven fight (`tbfight.havenOrigin`).
- When you get clear (`fightEscape`, or the grid's Run for it from the Haven tile), `tbEnd('fled')` calls `havenLeftBehind`. A monster that was coming for Haven goes on to the door with its wounds. The first fit villager at home meets it in a real fight (`resolveWildMonsterEncounter(..., {raid: true})`). If it is still standing at Haven it lingers and gorges every night (havenGrowth.js) until driven off.
- A monster that keeps its own ground beside Haven (territorial or grazing stance) stays where it was and nothing is said about the door.
- Running INTO Haven's walls keeps the old "Haven is safe" behaviour.
- The escape's promise and the grid's Run button both say it before the tap: "It stays at Haven: the people at home meet it without you." (`Game.havenLeaveNote`).
- The receipt you land on says what happened at home. The browser pilot found it only in Messages, so it was moved onto the receipt.

Proof:
- `scripts/test-haven-not-sealed.js` (quick): 29 checks on seeds 7, 42 and 3.
- Mutants killed: haven-fight-sealed, haven-leave-free, haven-door-ignores-ground, haven-news-off-receipt.
- In the browser, Run for it from a Haven fight (below).

For w6 (bot policies, not my files):
- `scripts/policies/capable.js` realFlee holds ground at Haven: `competent.chooseFleeDir` returns null at the haven node, and realFlee returns false with `capFleeHeld`. Header line 23: "Holds at the haven node and in sealed fights".
- `scripts/lib/fight-choice-bot.js` (playloop policy) picks escapes by blows. It does not weigh `check.leavesHaven`, the new flag on Haven escapes.

Both bots will now see Haven escapes offered. Whether to take one is their decision.

## 2. Actions row and message card

- The Actions list read "Loom / Loom". In a fight the data-driven combat actions were on both the combat bar and the ability bar. Each action is now listed once, on the combat bar, which carries its targeting, and its effect text is shown.
- The message card after Loom showed only the kcal line. The first fix paired a bill with the line before it. The browser then showed the first-use journal note with the bill: Loom's own line, "You focus — that costs your action." and "Journal: you UNDERSTAND Dread" come before the bill. foodPower now tags the bill with the first line the action itself said (`billFor`, off-save), and the card shows that line with the bill.
- Proof: test-ability-wording (17 checks, including a real-runtime Loom that reproduces the browser order). Mutants killed: combat-actions-listed-twice, combat-bar-no-effect, message-bill-alone, bill-untagged, message-bill-ignores-tag.

## 3. npcLeavesParty

It was never called (since 2026-10-04) and was not superseded. Formal-party exits were only death, betrayal, dismissal or fleeing the village. It is now wired in party.js `partyLeaveCheck` (after followerCheck on each NPC batch turn). This applies after the System arrives and outside fights, and skips anyone with betrayal intent. A member leaves for a reason they can say:
- trust below the party floor (20);
- fear above 85.

The role is cleared through party-formal's `clearRole`.

Proof:
- `scripts/test-party-leave.js` (quick, 11 checks).
- Mutants killed: party-leave-never-called, party-leave-ignores-trust, party-leave-betrayer-walks.
- Probe on capable 33001-33002 × 60 days: 2 member-days below the trust line in 564, and none past terror. So it is rare in ordinary play.

## 4. Pre-existing failures

- **test-finale-epic**: the game is right and the test was stale. `titanNeed('finale')` is region-scaled on purpose (roads.js, Steve 2026-11-19 "Yes do 1, 2, and 3"), and minAllies 20 is its ceiling.
  - On seed 20261012 the need is 19, so the test's 19-blade muster started the fight. The later "20 allies injected got 19" was that fight's muster, not a placement loss: a probe shows all 20 placed when the muster is 20.
  - On seeds 7 and 42 the heart floor (half the start need, at most 10) is 9, not 10.
  - The test now reads `titanNeed` and `finaleFloors`: refused one short, the refusal names the real need, and the heart is refused one short of its floor and opens at it. 73 checks pass on seeds 20261012, 7, 42, 3 and 101.
  - Mutants killed: finale-march-need-fixed-20, finale-march-gate-open, finale-heart-floor-fixed-10. The last one runs on seed 7, because on the default seed the floor equals the cap.
- **test-gorgedrive-20261014** "no gorge line after the answer": the game is right and the test was stale.
  - Since journey-crisis r38 (2026-10-21, "you ran, it didn't leave"), a fled lingering raider goes back to the treeline. The test ended its march with `tbEnd('fled')`.
  - GREEN now drives the raider off (its fighter falls, `tbEnd('won')`), and the gorge stops. A new GREEN-FLED case proves that running puts the raider back and the gorge goes on. This is the same price as item 1.
  - Off quarantine: 7 cases, 38 checks. Mutant killed: lingerer-flee-erases.

## 5. World numbers on the final tip

16 playloop seeds, 610001-610016, 60 days, on the frozen tip 3240a2282 (all source changes of this round). The probe is the round-6 world probe (scratch). "n" is every world monster, compared with `worldMonsterCap()`, as in round 6. Per-seed summary: world-tip.json.gz.

| | before the cap (round 6) | 2c56fc3a3 (round 6) | final tip 3240a2282 |
|---|---|---|---|
| days with n above cap+2, per run | 24.4 | 1.1 | 1.2 |
| most such days in one run | 46 | 12 | 10 (610003; 610007 has 5 and 610011 has 4; the other 13 have 0) |
| largest n | 13-27 | 10-21 | 10-15 |
| spawns per run | 62.4 | 92.1 | 74.1 |

The roaming cap holds on the final tip. Spawns per run fell from 92.1 to 74.1 against 2c56fc3a3. Run length is the same (58.6 against 58.4 logged days). I have not attributed the fall. Candidates are the round-6 changes merged after 2c56fc3a3 (monster and ambush rolls from causes, the lost-you after escape) and this round's Haven rule, which puts left monsters back instead of dropping them. It is worth a look by whoever owns spawns, not a verdict.

## Browser proof (browser-haven.js, receipt in browser/)

This was a real Edge at 390x736 and 390x844, with trusted touch only (CDP touch events at the control's centre, refused if out of view or covered, never auto-scrolled). The opened Actions list is scrolled with a trusted swipe. The scene was prepared and is labelled in the script header.

| | 390x736 | 390x844 |
|---|---|---|
| Haven fight: Run for it offered on two edges, in view, saying "It stays at Haven: the people at home meet it without you." | yes, fits | yes, fits |
| After the tap: at 4,5, fight over; the card says "You escaped. It didn't leave: the something huge goes on to Haven's door. The man in his 40s, with a long braid meets it at the door and puts it down." | yes | yes |
| Actions: Loom listed once, with its effect | 1 | 1 |
| Loom tapped: the monster at distance 1 → 3 and hesitating, 120 kcal spent; the card says "You stand still. ... (Loom) (−120 kcal — food becomes fear aura.)" | yes | yes |
| Touches untrusted / page errors | 0 / 0 | 0 / 0 |

Kept pilots (pilots/):
1. **arrival-overlay** (failed): the prepared scene set `systemArrived`, which played the System arrival over the fight. The flag was dropped, since it is not needed for the rule.
2. **loom-covered-journal-bill** (failed):
   - at 736 the Loom button sat under the Actions list's clip, and the tap was refused as covered (the list scrolls; the pilot now swipes);
   - at 844 the card showed the journal note with the bill, which led to the `billFor` fix.
3. **door-death** (feel, kept for Steve): the same Haven run where the villager who met it died at the door and the raider lingered. The card said so. This is the decision the rule creates: leaving can cost a person.

## Checks

- `node scripts/check.js --quick --jobs 1` on 5c853a89d: 496 passed, 3 failed. The three are the expected stale proofs, not refreshed as instructed: test-measurement-proof-update, test-measurement-workflow and test-phone-frame-proof.
- The first quick, on 3240a2282, also failed test-coalition-scale with "combatBarHTML is not defined". The test evaluates the extracted `combatActionsHTML`, which now calls the module-level `combatBarHTML` (item 2). It now extracts both, in 5c853a89d, with its claims unchanged.
- Mutants: the 16 new ones this round are all killed: 4 for Haven, 5 for the Actions row and message card, 3 for party leave, 3 for finale and 1 for gorgedrive.
- Generated files are current: validate-ontology, conversion-census, test-conversion-ledger, build-offline-assets --check, test-mutation-catalog, check-wired (src/js/foodPower.js: 0 unwired).

- goals-eval on the frozen tip 3240a2282 (its source is identical to 5c853a89d; only a test changed after it), playloop and capable, screen on 16 goal seeds then confirm on 64, against the stored baselines: **no confirmed slip**.
- Two goals missed on the screen that the baseline met. Neither confirmed:
  - food-solution-power (playloop): missed on the 64, as the confirmation baseline also does;
  - skills-make-or-break (capable): met on the 64, in 90% of resamples.
- The other missed goals also miss in the baseline: abilities-used, villagers-own-paths and selfishness-by-personality.
- No goal thresholds were touched. Report: D:/owtmp/w7/r7/goals (scratch; 8073 s).
