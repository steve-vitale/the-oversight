# A legacy press says whether it fired; the census sees modifiers, legacy presses and verbs

Branch agent/w10-ability-fired, from lead/next 0a90c60774. This branch covers follow-ups 1, 2, 3 and 6 of the ability census (evidence/2026-12-27/ability-census). No sims were run.

## 1. activateAbility returns what fired

`Game.activateAbility` (game.js) now returns `!!fired`. Before this change it returned `null` for every legacy press: blood_magic, cannibal_frenzy, compost_king, dowsing, echo_location, field_medicine, herbal_remedy, purify and time_skip.

Every caller was audited first:

| caller | reads the return | effect of the change |
|---|---|---|
| abilityActions.js activateAbility (the dispatcher) | runs the feasted form when `_lr !== false` | A refused legacy press no longer runs the feasted form. Its heal bonus measured 0 HP anyway, but in a fight it marked a feasted combat use. |
| foodPower.js activateAbility (the bill) | `r === false` → no native cost | A refusal after the food burn used to be told as a success: "(−X kcal — food becomes dowsing.)", or "Field Medicine: restored 0 HP. (−X+100 kcal.)", where the 100 was never taken. It now reads "(−X kcal spent.)". The burn itself is unchanged; for dowsing, spending the food on dry ground is the design (test-dowsing). |
| villager-build.js installWitnessWraps | witnesses when `r !== false && r != null` | **Gameplay.** The party beside the bearer now witnesses a fired legacy press. It never did before, so villagers can now learn these abilities by watching. Recorded in SURVIVAL-LEVERS. |
| telemetry-hooks.js wrap | `ok: r !== false && r != null` | A fired legacy press now writes `ability_used` with `ok:true`. |
| app.js 1762/1765 (the ability bar, packActionFeedback) | `result?.ok` and `result?.eaten` only | A boolean has neither field, so nothing on screen changes from the return value. |
| app.js 16150 (`data-activate`) | ignores the return | unchanged: it always says "Activated." |
| app.js 13674 `god.name_price` | composite id | goes through useAbility; unchanged |
| journeys.js placeSkillDo | ignores the return | unchanged: it always returns `{ok:true, ran:true}` |

One screen line changes: the bill line for a refusal after the burn.

The scene `a-dowse-dry-bill` (scripts/screen-truth/a-dowse-dry-bill.js) presses dowsing on dry ground by touch, in the play loop (More here) and in Classic view (Actions). It passes 7/7 at 390×736 and 7/7 at 390×844.
- The play loop shows the refusal ("The stick hangs still…") as the place line. The bill line is not shown there.
- Classic view's message box shows "(−40 kcal spent.)" and no "food becomes dowsing".

Proof:
- scripts/godpath/test-activate-fired.js: 10/0. A fired press returns true, its row reads ok, and the party witnesses it. The control is the same press refused: false, not ok, not witnessed. The refused treatment states only its bill.
- Mutants killed: activate-fired-returns-null and activate-refusal-told-as-success.

## 2. The modifier watch (observer-only)

- **The hook.** game.js `modTarget` calls `this._modWatch(target, applying)` when an observer has set that property. The game never sets it.
  - `applying` is the new pure `Scattering.modifiers.applying(target, mods, ctx)`: the modifiers that change this value. An add of 0 or a multiply of 1 does not count.
  - The watch reuses the `mods()` list modTarget already built, so it adds no reads.
- **Neutrality proof:** scripts/godpath/test-modifier-watch.js, 13/0.
  - Setup: the capable bot for 20 days on seeds 11 and 42, with the watch off and then on. Each arm runs in its own process.
  - Result: the same gameplay hash, the same run row and the same 16 draws afterwards. The watch did hear held modifiers at work.
  - Control: a watch that makes one draw per call is caught.
  - Unit checks: a held ability is heard and an unheld one is not; a target nothing touches hears no ability; an unmet condition does not count.
- **Mutants killed:** modwatch-counts-null-modifiers and modwatch-never-called.

## 3. sim-value counts the legacy presses as activatable

- `scripts/lib/sim-value-lib.js` catalog: `activatable` now includes the `_legacyActivatables` ids.
  - It reads them from abilityActions.js (each sits behind `hasAb('<id>')`).
  - A source without that function is an error, not an empty list.
- A held legacy ability that is never used now appears under `heldNeverUsed`, not among the passives.
- Proof: scripts/godpath/test-sim-value-legacy.js, 13/0. Mutants killed: simvalue-legacy-not-activatable, simvalue-legacy-list-silent, simvalue-applied-ignored and simvalue-applied-counts-own-reads.

## 6. god, keepsake and settle_debt, traced

| id | where it comes from | now |
|---|---|---|
| god | `useAbility('god.<verb>')`, the god verbs' pseudo-ability (godverbs.js godActionDef; abilityActions.js abilityActionDef routes `god`). Its `ability_used` row is split to `god`. | Counted apart in the run record's `verbs`, not as an ability. God verbs are also measured as gods.verbUsed. |
| keepsake | `useAbility('keepsake.<action>')`, a worn L2 keepsake's action (keepsakes.js keepsakeActionDef) | Counted apart in `verbs` |
| settle_debt | a villager's combat cast. game.js offers `offer('settle_debt', …)` for trade_of_blows, and `combat_brain_cast` writes `ability: _pick.id`, the action id. trade_of_blows' villager uses were therefore undercounted. | Credited to trade_of_blows through the catalog's new `actionOwner` (an action id that belongs to exactly one ability) |

- Any other unknown id still shows as uncatalogued, so a real gap stays visible.
- Mutants killed: simvalue-action-owner-dropped and simvalue-verbs-as-abilities.
- The game's tele was not changed. A cleaner fix would be `ability: 'trade_of_blows'` in the cast row, but that is a telemetry change that every collector would see.

## Collector semantics that changed (the balance proof needs a refresh)

1. **Game telemetry, read by balance-panel.js.** A fired legacy press now writes `ability_used` with `ok:true`, where it used to write ok:false.
   - So `abilityAccepted` (a contract metric in scripts/balance-metrics.json) and `events.ability_used_ok_by_id` now count fired legacy presses.
   - `events.ability_used_by_id` (any press) is unchanged.
   - Roots observed before this change undercount these metrics. Reobserve both roots under one collector.
   - balance-panel.js changed only in its comment (OVE-188), but it is an observer file, so the observer digest changes.
2. **The game itself.** The party now witnesses fired legacy presses (npcWitnessAbility), and refused legacy presses no longer run the feasted form. Both are real gameplay changes.
3. **sim-value probe and lib** (not balance-proof inputs):
   - a new measure, `abilities.applied`;
   - `activatable` gains the 9 legacy ids;
   - `passiveHeldNeverTriggered` drops abilities seen applied;
   - `used` credits an action-id cast to its ability;
   - `god` and `keepsake` move to the record's `verbs`;
   - in the report, the line labels now say "or a legacy press" and "trigger or apply".
   - Summaries written before this change have no `applied` and no `verbs`.

## Not done here

- **goals-eval was not run.** The witness change affects gameplay and has not been measured on a panel. Follow-up 4's panel (seeds 92601-92616) can carry it, or the lead can run goals.
- (Both settled in the next section on the lead's call.)

## Refusals made honest (the lead's call, same branch)

- **Food on a refusal.** foodPower now gives back the tier cost when a legacy branch refuses after the burn: herbal "Not sick", purify "Not poisoned", compost_king, cannibal_frenzy, a treatment already used. This is what its own comment always said. A refunded refusal prints no bill line; the refusal line says why. Dowsing on dry ground still pays, by design (test-dowsing).
- **placeSkillDo** returns `{ok:false, why:'refused'}` for a refused press. The play loop shows only `r.line`, so nothing on screen changes.
- **app.js `data-activate`** says "Not done." on a refusal. No element in src renders `data-activate`, so this handler is unreachable today.
- **Screen.** These refusals cannot be reached by touch: each one's button is disabled with its reason (abilityActions.js `_legacyActivatables` mirrors the branch's refusals). The one bill line still reachable, dowsing on dry ground, is rechecked by `a-dowse-dry-bill` at 736 and 844.
- **Proof:** test-activate-fired 14/0. Field medicine and herbal refusals keep their food; the control is dowsing dry, which still pays exactly its line. placeSkillDo gives not ok on a refusal; the control is a dowse that takes.
- **Mutants killed:** refusal-refund-dropped, refusal-refund-pays-dowsing-back and placeskill-refusal-as-run. Re-pointed and killed: activate-refusal-told-as-success and own-actions-not-run.
