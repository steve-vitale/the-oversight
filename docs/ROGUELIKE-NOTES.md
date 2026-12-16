# Roguelike notes: skills, abilities and the god paths

*2026-12-15. Analysis only; no `src/` change. Written for Steve's two asks of
today, verbatim (`docs/godpath/STEVE-ANSWERS.md`, "Every path winnable,
diversity kept, complexity reduced"):*

> "Take notes from best roguelikes regarding skills and abilities, and the god paths."

> "Keep an eye out for overcomplicated mechanisms that need streamlining. Reduce complexity, not content."

The second ask has its own document: `docs/STREAMLINING.md`.

The bar every lesson is judged against is Steve's, also of today:

> "This is a roguelike and the abilities and skills earned and developed as
> well as the choices of synergistic ones should make or break the game."

**Tags.**
- **[law]** means one of Steve's own quotes asks for the change directly.
- **[law-shaped]** means the change is the obvious reading of a quote, but the
  mechanism is mine.
- **[proposal]** means the change is my idea and needs Steve's yes.

Each quote is cited where it is used. Nothing here is built.

---

## 1. Where we stand (measured, not assumed)

### The ladder as built

| Piece | Data | Code | Shape |
|---|---|---|---|
| Human skills | `abilities.json` lane `skill` (48), `knowledge.json` | `game.js` `abilityLevel`, `skill-teaching.js`, codex | Learned by doing, teaching and reading; no slot. Villagers learn a track skill at track levels 2 and 4 (`tracks.json skillLevels`). |
| Tracks | `tracks.json`: 5 tracks, 8 thresholds `[18…215]`, 24 deeds with `perDay` caps, 5 synergy-deed bonuses | `tracks.js` `creditDeed`, `pumpLevelUps`, `levelUpOffers` | Deeds give track XP; each threshold opens a 1-of-3 sheet. About 13.75 sheets in a capable run (`evidence/2026-11-14/real-draft.md`). |
| System abilities | `abilities.json` lane `magic` (94): 36 with actions (31 of those combat-only), 24 modifier-only, 34 coded by id | `abilityActions.js` `useAbility` (the data dispatcher) plus the legacy `game.js` `_activateAbilityInner` | 6 slots (`maxAbilities`; `abilitySlots()` also ladders slots 1→6 by integration). An ability levels by use: 6 uses to L2, 12 more to L3 (`advanceAbilityPractice`, game.js ~27600). |
| Food power | `foodPower.js` `TIER_KCAL` (25–150 kcal a cast) | `abilityKcalCost`, `foodPowerGate` (refuses below 500 kcal), `overchargeMult` (×1.25 when topped up) | One economy, kcal only. |
| The draft | `godpaths.json rules.offers.draft`: rarity 10/5/2, own track ×3, held path +0.6 a step (capped at 3), job ×1.5, synergy ×3 (partial ×1.5), payoff ×2.5; reroll 150+50n kcal and banish 100+50n kcal, 4 a run each, refused below 500 kcal | `godpath.js` `draftPool` (824), `draftWeight` (913), `draftSheet` (944); `tracks.js` `rerollOffers`, `banishOffer` | Offers only **unheld** magic abilities. |
| Synergies | `synergies.json`: 57. Requires: 14 magic+magic, 9 magic+skill, 17 skill+skill, 4 item+magic, 6 path-wide `requires_any`. Found by doing (32 sequential, 11 sustained, 14 simultaneous), with two teases | `game.js` `noteAbilityUse` (synergy resonance, ~31181), `engine/triggers.js` | Hidden until found; tease lines. 32 data triggers in all, almost all combat (`onHit` 9, `onKill` 4, `onStatusApplied` 4…). |
| Build-arounds | the 10 subclass payoffs | `buildarounds.js` | Weak alone; **a binary step at 2 same-path abilities** (`baPathCount(...) >= 2`, e.g. lines 238, 344, 369, 406). |
| Evolutions | `evolutions.json`: 26, two per family across 13 families; only 10 are for System abilities | `app.js` `evolutionOffer` | Opened at L3 mastery. |
| God paths | `godpaths.json`: 10 paths × 2 subclasses, each with a payoff, enablers and a tie; one god and one verb per path | `godpath.js` `classify`, `recognizeClass`, `draftWeight`; `godverbs.js`; `godhood.js` | You ascend with the recognised class, the payoff, 4 path abilities and 2 active synergies that use the path. No wave or day floor; deeds do not gate (Steve 2026-11-17). The final verb comes only with ascension (aspirant tier off, Steve 2026-11-16). Each weakness is enforced (`godverbs.js` rule `weakness_enforced`). |
| Keepsakes | `keepsakes.json`: 9 lanes | `keepsakes.js` | Grow by being worn: L1 passive, L2 action, L3 evolution. They compete for the 4 accessory slots. |
| The Table | `table-beats.json`, `table-endings.json` | `table.js` `tableSeat` (prices the run), 8 path modules | Reads abilities held, synergies and practice as price factors (table.js:1066–1098). Never gates on godhood. |

### What the sims say about it

These are Steve's measurements of 2026-12-15, not mine:
- `evidence/2026-12-15/paths-audit/README.md`
- `evidence/2026-12-15/goals-eval/README.md`
- `evidence/2026-12-15/revamp-audit/README.md`

1. **Human skills make or break a run; System abilities do not.**
   - The ablation ran the capable bot for 16 seeds × 60 days. Stripping skills lost 7 of 16 runs against 1 of 16 (p ≈ 0.03). Stripping every System ability changed nothing measurable.
   - In the 90-day goals eval, after the garden revamp, removing abilities *helps* by 7%.
   - The goal mutant `goal-abilities-lifesaving` **survived**: even villagers no hit can hurt do not make abilities matter, because famine scatters Haven first.
2. **Abilities are gained, not used.**
   - Of 22 actives the capable player held, 8 were never cast.
   - The villagers' three most-held actives were never cast: green_whisper (1,760 holder-days), iron_stomach (1,298) and green_thumb (154). That was before the garden revamp, which now casts green magic 208 times.
   - Villagers cast 14% of the action abilities they hold.
   - None of the 24 non-combat actions (explore 11, camp 7, social 5, field 1; skills included) can be reached from the play loop's screens.
3. **Builds do form.**
   - The player held 56 distinct abilities over 8 runs, villagers 74 of 142.
   - Callings spread over 11 paths.
   - Ascension came in about 43% of capable runs past day 100 (`docs/ROADMAP.md` §8 baseline).
4. **Abilities are small numbers.** A cast costs 25–150 kcal out of a ~2,200 kcal day. A topped-up body hits ×1.25. Of the 29 synergy multipliers that raise something, 19 are below ×1.5 and only 2 reach ×2; 12 of the 21 `add` modifiers are ≤ 0.2.

**What this means for the comparison.** Our *structure* already holds most of what the best roguelikes have:
- a real draft (Slay the Spire, Hades);
- deck thinning (banish);
- hidden synergies found by doing (Noita);
- build-around payoffs (Slay the Spire archetypes);
- capstone verbs with enforced weaknesses (DCSS gods);
- body-swapping successors (Cogmind's attrition).

What is missing is the part that makes those games feel like roguelikes: **the choices change what you do every turn, and they compound.** Ours mostly add a few percent to something the player never presses.

---

## 2. Ranked lessons

Ranked by impact on "the abilities and skills earned and developed as well as
the choices of synergistic ones should make or break the game." Ranks 1–5 have
full implementation specs in §3.

| # | Lesson | From | Tag | What changes |
|---|---|---|---|---|
| 1 | Every power rides a verb you already press | Hades (boons bind to Attack/Special/Cast/Dash), Dead Cells | [law] | Non-combat abilities fire from play-loop verbs (forage, journey, cook, talk, rest, heal) and from villagers' duty, not from a separate menu. |
| 2 | Power compounds with commitment | Balatro chips × mult, Monster Train, RoR2/Isaac stacking | [law] | A build-around's payoff scales with every same-path ability and every path synergy held, up to the 6 slots. No step at 2, no cap at 6 of 6. Food cost scales with it. |
| 3 | Food is the enchant scroll | Brogue (no XP; you choose what to enchant) | [law] | At Haven, spend stored food to deepen a held ability (or train a body skill). The haven that solves food turns it into power. |
| 4 | A held card can be drawn again to deepen it | Hades Pom of Power, Isaac/RoR2 duplicates | [law-shaped] | The draft may deal a "deepen" card for an ability you hold. Full slots still get real choices. |
| 5 | Mastery of a school raises every power in it | ToME4 category mastery, Dead Cells scroll colours | [proposal] | A track's level (human practice) multiplies the potency of that track's System abilities. Skills, which already matter, carry abilities up with them. |
| 6 | Control changes the board | Noita, Into the Breach, Brogue terrain | [law] | Audit the 31 combat actions and their modifiers. Each control effect moves, walls, blinds or reshapes; none is a flat % to hit. Add non-combat bus events. |
| 7 | Two gods, one boon | Hades duo boons, Path of Achra god × class | [proposal] | Ten duo synergies, each pairing two paths' payoffs, so a hybrid build is a real build. |
| 8 | A god asks for commitment | DCSS wrath and abandonment (not conduct) | [proposal] | After ascension, swapping out path abilities dims the verb until the path is whole again. No deed gate. |
| 9 | Thin the deck for everyone | Slay the Spire removal | [law-shaped] | Villagers banish too, by `buildScore`, paid from their own belly. Parity. |
| 10 | Mutations with a price | Caves of Qud physical defects, Hades Chaos boons | [proposal] | Each vile/body_horror ability names a lasting cost that changes play (a diet, a sense, a social cost), not a kcal number. |
| 11 | The triangle multiplies | Path of Achra (god + culture + class) | [proposal] | The job gives one small mechanical edge to the path it leans toward. Today it only leans the offers. |
| 12 | The body you inherit plays differently | Cogmind (you are your parts), roguelike successors | [law] | Measure successor build diversity. A swap must feel like a new character. |
| 13 | Power shows in the world, not the sheet | Path of Achra and Hades combat text, inverted by Steve's rule | [law] | The System and the monsters react to the build (fear, commentary); intuitions name no number. |
| 14 | Teach by teasing | Noita, Brogue's unidentified items | kept as built | Synergy teases and "knowledge is the pity system" already fit. Keep them. |

**Lessons we deliberately do not take** are in §5: DCSS conduct-based piety,
pity timers, Qud's breadth, numeric build sheets, and pre-ascension god tiers.

---

## 3. Top five, specified

Each spec has five parts:
- the touch points;
- what "done" means under AGENTS.md (called from game code, proven by a test, `check.js` green);
- a test on the shared kit (`scripts/sim-harness.js` / `scripts/godpath/lib.js`);
- a mutant in `scripts/mutants.json` format (`id`, `why`, `file`, `find`, `replace`, `checks`) that the test must kill;
- the goals-eval goal it should move (`scripts/goals-eval.js`).

All numbers below are starting points to be set by simulation (Steve: "Thresholds need to be determined by good simulation").

### 3.1 Every power rides a verb you already press [law]

**Principle.** In Hades a boon never adds a button. It changes Attack, Special,
Cast, Dash or Call, so every boon is used every room. Dead Cells does the same
with mutations that change how your two weapons behave. A power you must
remember to open a menu for is a power nobody uses.

**Ours today.**
- 24 non-combat actions sit behind `context` explore/camp/social/field (`abilities.json actions[]`).
- The play loop (`playloop.js`, `journeys.js`) reaches none of them.
- Villagers hold actives as plain ids. Only the garden revamp's `gardenMagicCasters` / `gardenMagicTurn` (gardenCultivation.js:209) casts a non-combat ability. The commit says "Before, no villager ever cast".
- The trigger bus (`engine/triggers.js`) has no non-combat event besides `onEat`, `onFeast` and `onDayTick`.

**Law.**
- "All build types and abilities being gained and actually used?"
- "This is a roguelike and the abilities and skills earned and developed … should make or break the game" (both 2026-12-15).
- "Decisions, not chores." (DIRECTIVES)
- "when in doubt we treat them the same way" (parity, 2026-10-14).

**Change.**
1. **Data.** Each non-combat action gets `rides: "<verb>"`, one of `forage | journey | cook | talk | rest | heal | trade | sow`.
   - Default from `context`: explore→journey, camp→rest or cook, social→talk, field→forage.
   - An author overrides it per action (e.g. `cultivate` rides `sow` and `rest`).
2. **Player.** When the play loop resolves a verb, held abilities whose action rides it show as one toggle on that verb's card. The card shows the kcal price and one line of what it does: "Ask the Plants (20 kcal)".
   - Toggled on, the verb calls `useAbility(abilityId, actionId)` before resolving.
   - One toggle per verb, so the screen stays one phone view (PHONE-FRAME.md).
3. **Villagers.** Generalise `gardenMagicCasters` into `rideCasters(verb, vid)`.
   - When a villager's day resolves a duty (`resolveOneAssignment` in game.js), the brain may cast the held action that rides that duty, paid from their own belly (`foodPowerGate`).
   - It casts when that villager's `buildScore`-weighted value beats the kcal, so a selfish miser casts only for himself. This is the same rule the garden revamp used for volunteers.
   - It lives in `villager-brain.js` as one consideration. It is not a new module.
4. **Bus.** `trig('onForage' | 'onJourneyLeg' | 'onTalk' | 'onCook' | 'onRest', ctx)` is raised at those same verb sites, so synergies and payoffs can react outside fights (this is §3.6's bus half).

**Touch points.**
- `abilities.json` (the `rides` field) and `abilityActions.js` (`_actionAvailable` honours `rides`).
- `playloop.js` / `journeys.js`: the verb cards.
- `gardenCultivation.js`: extract `gardenMagicCasters` into a shared `rideCasters`.
- `villager-brain.js`: the consideration.
- `game.js` `resolveOneAssignment`: the call site.
- `engine/triggers.js`: the events.
- Run `node scripts/validate-ontology.js` after the `provides:` changes.

**Test.** New file `scripts/test-ability-rides.js`, on the harness, seeds 7, 42 and 99.
- (a) The player holds `green_whisper` and `dowsing`. A play-loop forage at a place offers the riding toggle with the right kcal. Taking it debits exactly that kcal and raises the ability's practice by 1.
- (b) A resident holding `iron_stomach` on a cook duty casts it at least once in 10 days when their belly allows, and never when `foodPowerGate` refuses.
- (c) `onForage` fires once per gather.
- (d) Every non-combat action in `abilities.json` resolves to a `rides` verb that some play-loop screen can raise. This guards the "24 unreachable" finding.

**Mutant.**
```json
{"id":"ability-rides-unwired","why":"riders never offered: abilities held, never pressed",
 "file":"src/js/playloop.js","find":"<the rideOffers(verb) call>","replace":"[]",
 "checks":[{"cmd":"scripts/test-ability-rides.js"}]}
```
A second mutant, `rideCasters` returns `[]`, must also fail (b).

**Goal moved.** `abilities-used` (player and villager used share ≥ threshold) and `abilities-make-or-break`.

### 3.2 Power compounds with commitment [law]

**Principle.**
- In Balatro, chips × mult means each piece multiplies the others, and that is where runs go "broken".
- Monster Train stacks multiplier.
- RoR2 and Isaac stack duplicates with no cap.

A build that commits to one idea must grow faster than one that spreads out. That growth is the roguelike payoff.

**Ours today.** Build-arounds are a **step function**: weak alone, doubled at 2 same-path abilities, and flat after that (`buildarounds.js` lines 238, 265, 344, 369, 406). A 6-of-6 Brawler hits exactly as hard as a 2-of-6 Brawler. Overcharge takes the max with the feast buff and "never stacks" (`foodPower.js` rule `overcharge`).

**Law.**
- "I love the broken builds component of roguelites." (DECISIONS.md:104)
- "If they learn and experiment enough, people can get there and it's scary good." (ENDGAME-BUILDS.md:3)
- "Abilities should be stronger, and they were always meant to be powered by food."

The power test still holds: "does this let you skip dinner?" No. Price grows with power (below).

**Change.**
1. **Data.** Add `rules.assembly` to `godpaths.json`:
   ```json
   "assembly": { "perAbility": 0.25, "perSynergy": 0.35, "base": 0.5,
                 "kcalPerStep": 0.15, "_doc": "payoff mult = base + perAbility*(sameP-1) + perSynergy*pathSyn, multiplied across a payoff's own stacks; kcal of every path action x (1 + kcalPerStep*(sameP-1))" }
   ```
   The numbers are starting points to sweep.
2. **Code.**
   - Replace each `baPathCount(...) >= 2 ? X : Y` with `assemblyMult(game, path, who)` (one helper in `buildarounds.js`), which reads `baPathCount` and the active path synergies (`npcSynergies` / `activeSynergies` filtered by path).
   - A 1-path payoff is weaker than today's "2+" value. At 4 it matches today. At 6 with 2–3 path synergies it is 2–3× today, and it compounds with the god verb after ascension.
3. **Food.** `abilityKcalCost` multiplies by the same step, so a committed build eats more. This is the "food solution = power" link Steve asked for on 2026-12-15: "Places that find a great food solution gain quite a bit of power whether they are physical or magic build."

**Touch points.**
- `buildarounds.js`: the 6 `>= 2` sites and `damageMult`, `dodgeBonus`, `socialMult`, `forageMult`.
- `foodPower.js` `abilityKcalCost`.
- `godpaths.json` `rules.assembly`.
- `scripts/policies/capable.js` `scoreOffer`, so the bot values commitment. This is a harness change: per SIMULATING.md the observer proof must be refreshed.

**Test.** New file `scripts/godpath/test-assembly-scaling.js`:
- (a) With the same seed and fight (`lib.js` fight kit), damage by payoff holder is strictly increasing in same-path count 1→6.
- (b) kcal per cast is strictly increasing in the same way.
- (c) Villager parity: a resident holder gets the same multiplier as the player for the same build.
- (d) Under the hunger gate a committed build is refused like any other.

**Mutant.**
```json
{"id":"assembly-flat","why":"commitment stops compounding: back to a step at 2",
 "file":"src/js/buildarounds.js","find":"<perAbility read in assemblyMult>","replace":"0",
 "checks":[{"cmd":"scripts/godpath/test-assembly-scaling.js"}]}
```

**Sim.** 16 matched seeds per policy, plus 64 holdouts for the win-rate move (MEASUREMENT-PLAN.md). Watch:
- `abilities-make-or-break`, which should flip to met;
- the 35–60% win band for the strong bot (Steve 2026-11-16);
- whether the burn turns into famine. If it does, the price is right and the bot is wrong.

### 3.3 Food is the enchant scroll [law]

**Principle.** Brogue has no XP. Power comes from enchant scrolls you choose to
pour into one item, and that choice is the build. The scarce resource *is* the
progression.

**Ours today.**
- Abilities level only by use (6 and 12 uses, `advanceAbilityPractice`).
- Food spent on power is per cast (25–150 kcal).
- A full pantry does the opposite of empowering. Three plenty mechanisms send foragers to wood and water when the pantry reads more than 4 fresh days (`prodThrottleEngaged`; see STREAMLINING.md §7 and OPEN-QUESTIONS Q26). The pantry reads "40–50 days of fresh" most of a run, and nobody turns that into anything.

**Law.**
- "Food should be one of the biggest limiters to success and survival of a haven. … Places that find a great food solution gain quite a bit of power whether they are physical or magic build." (2026-12-15)
- "Abilities should be stronger, and they were always meant to be powered by food."
- "No pity, that's why we have skills that can be improved. Knowledge is the pity system."

**Change.** A Haven verb **Feed it** (player) / consideration (villager):
1. Spend `deepenKcal[level]` from the pantry (the stores, not the body; starting at 1,500 for L1→L2 and 3,000 for L2→L3) to give a held magic ability its next practice level.
2. Limit: one feeding per person per day, and only on a day the pantry is above its plenty line (the same `pantryFreshDays() > 4` sensor). A hungry haven cannot feed power.
3. Physical builds: the same verb trains a body skill (a `skill`-lane combat or field skill the person holds) at the same price. Steve said "whether they are physical or magic build".
4. Villagers feed by the brain. The value is `buildScore` gain against pantry days. Sharing style weighs whose ability the pantry feeds: a selfish resident feeds their own first. That gives `selfishness-by-personality` a real lever, in line with "To varying degree of selfishness depending on personality."
5. It is never shown as a number. The night's intuition carries it (`intuitions.json`, a new `fed` mood).

**Does it let you skip dinner?** No. It eats the surplus that would otherwise be dinner tomorrow, and it is refused under hunger.

**Touch points.**
- `foodPower.js`: new `feedAbility(who, abilityId)` and `feedGate(who)`, which reuse `advanceAbilityPractice`.
- `tracks.json` or `godpaths.json` `rules.feed` for the prices.
- The Haven card in `playloop.js`.
- The consideration in `villager-brain.js`.
- `intuitions.json`.
- If Q26 resolves to (a), the throttle in STREAMLINING §7 may retire and this verb becomes *the* use of a surplus.

**Test.** New file `scripts/test-feed-ability.js`:
- (a) Feeding debits the pantry, not `scholar.kcal`, and raises the level exactly once.
- (b) It is refused at or below the plenty line and refused twice in a day.
- (c) A villager with a selfish style feeds their own ability before a generous one's (two residents, same pantry).
- (d) A save round-trip keeps the level and the day stamp.

**Mutant.**
```json
{"id":"feed-free","why":"power without food: feeding costs nothing",
 "file":"src/js/foodPower.js","find":"<pantry debit in feedAbility>","replace":"0",
 "checks":[{"cmd":"scripts/test-feed-ability.js"}]}
```

**Goals moved.** `food-solution-power` (ρ intake vs power), `abilities-make-or-break`, `selfishness-by-personality`.

### 3.4 A held card can be drawn again to deepen it [law-shaped]

**Principle.**
- Hades' Pom of Power levels a boon you already hold.
- In Isaac and RoR2 a duplicate stacks.

Late in a run, when slots are full, the best choices are often "more of what works". Without that, a full build gets three cards it can only swap in.

**Ours today.**
- `draftPool` skips everything owned (`godpath.js:833`, `owned.has(id)`).
- With 6 slots full, each pick *replaces* a held ability or you "Keep what I have" (`tracks.js` rule `player_pick_one_of_three`).
- Late sheets for a committed build are mostly swaps away from it.

**Law.** Steve chose "Real draft": "offers from the whole eligible pool with rarity weights and a bias toward what you hold" (2026-11-14). The option wording was the agent's, but the pick was Steve's. A deepen card is the most direct "bias toward what you hold".

**Change.**
1. `draftPool` may add one **deepen** entry per held ability below L3: `{def, deepen: true}`.
   - Weight: `rules.offers.draft.deepenMult` (start at 1.0, set by sim) × the same path/synergy/payoff terms. The draft logic stays one function.
   - At most one deepen card per sheet.
2. Choosing it calls `advanceAbilityPractice(ab, toNextLevel)`. At L3 it opens the evolution offer as play does today.
3. Villagers get the same sheet and value the deepen card with `buildScore` (`villager-build.js` `buildDecide`). Parity.

**Touch points.**
- `godpath.js` `draftPool` / `draftWeight` / `draftSheet`.
- `tracks.js` `chooseAbility` and `villager-build.js` `buildDecide`.
- `godpaths.json` `deepenMult`.
- The app sheet card shows "deepen", with no number.

**Test.** Extend `scripts/godpath/test-real-draft.js` (or a new `scripts/godpath/test-draft-deepen.js`):
- (a) A holder with 6 full slots of one path sees a deepen card on at least X% of 200 seeded sheets, and never more than one a sheet.
- (b) Choosing it raises the level, not the slot count.
- (c) An L3 ability never yields a deepen card.
- (d) A villager picks it when its `buildScore` gain beats the best swap.

**Mutant.**
```json
{"id":"draft-no-deepen","why":"held abilities never redrawn",
 "file":"src/js/godpath.js","find":"<deepen push in draftPool>","replace":"",
 "checks":[{"cmd":"scripts/godpath/test-draft-deepen.js"}]}
```

### 3.5 Mastery of a school raises every power in it [proposal]

**Principle.**
- In ToME4, points in a talent *category* raise every talent in it (category mastery). Investment in a school compounds across its spells.
- In Dead Cells, a scroll colour scales every weapon of that colour.

**Ours today.**
- Track levels (human deeds: hunting, cooking, healing, talk) only open sheets.
- The abilities on that track's kit do not care how deep your practice is.
- So the half of the game that matters (skills and deeds) does not carry the half that does not (System abilities).

**Why it fits.** Steve: "Human skills should be learnable before the system shows up" and "I intended abilities to be gained from a variety of related XP sources". Tracks are those sources. This links them in power as well as in offers, so a hunter's Field magic is stronger because he hunts. It is a proposal: Steve has not asked for it.

**Change.**
- `trackPotency(who, track) = 1 + potencyPerLevel × trackLevel` (start at 0.06 per level, 8 levels → ×1.48).
- It applies to the effect of abilities whose kit is that track, through `engine/modifiers.js` `resolve` (one choke point: `collectModifiers` already scales `"scale":"level"`).
- It is never shown (Steve 2026-12-14, "We shouldn't be telling people the exact path available").

**Touch points.**
- `engine/modifiers.js` `collectModifiers` (add the track scale) and the `useAbility` effect implementations that read `lvl()`.
- `tracks.js` exposes `trackLevelOf(who, track)` for both holders.
- `tracks.json` `potencyPerLevel`.

**Test.** New file `scripts/test-track-potency.js`:
- (a) The same ability and seed, at field level 0 vs 6, gives a strictly larger effect.
- (b) Off-track abilities are unchanged.
- (c) Parity between the player and a resident.

**Mutant.**
```json
{"id":"track-potency-off","why":"practice no longer feeds magic",
 "file":"src/js/engine/modifiers.js","find":"<potencyPerLevel read>","replace":"0",
 "checks":[{"cmd":"scripts/test-track-potency.js"}]}
```
The goals eval should show `skills-make-or-break` and `abilities-make-or-break` moving together.

---

## 4. The other lessons

Each entry gives the principle, the reference game, ours today, the gap and the change.

### 4.6 Control changes the board [law]

- **Principle.** In Noita fire spreads, water conducts and a spell is an event in a world. In Into the Breach every control move is a push or block. Systems talk through world state, not through numbers.
- **Ours.**
  - The bus exists (`engine/triggers.js`) and godpath has board verbs (`wall`, `pull`, `push`, `blink`, `swap`, godpath.js 1195–1355).
  - But the bus's 32 data triggers are almost all combat, and all 59 synergy modifiers are add/multiply numbers.
- **Law.** "control must change the board, not the numbers" (game.js). The monster fights are positional and read by ear (2026-12-15).
- **Change.**
  1. Audit the 31 combat actions and every `fear`/`stun`/`slow` they apply. Each one must move, wall, blind or reshape. A `*.hit_chance` control effect becomes a position or line-of-sight effect.
  2. Add the non-combat bus events from §3.1 so world effects (burn spreads to dry brush, rain fills a cistern, a rumour travels) can be authored as data.
- **Test.** Extend `scripts/godpath/test-*` with a census that fails if any action tagged `role: control` has only numeric ops.

### 4.7 Two gods, one boon [proposal]

- **Principle.** Hades duo boons reward taking two gods. In Path of Achra a god × class pairing is a build in itself.
- **Ours.** Ascension needs one path "strictly more than any other" (`rules.recognize`). A hybrid has no payoff beyond ordinary synergies, and only 6 synergies are path-wide.
- **Change.**
  - Ten duo synergies, one per path, each pairing its payoff with a neighbour's (for example Berserker × Healer: "blood you spill heals the one beside you").
  - Data only, in `synergies.json` with `requires` of the two payoffs and real triggers. It is content, not a mechanism.
  - The draft's `synergyMult` already pulls them in.
  - Steve wants depth: "Don't cut content, when possible flesh out the depth."

### 4.8 A god asks for commitment [proposal]

- **Principle.** DCSS gods punish abandonment (wrath), so a god is a commitment, not a buff.
- **Ours.** After ascension you can swap path abilities out at any level-up and keep the verb (`holderGod` is "the first ascension"). Nothing pulls a god back to their path.
- **Change.** The verb sleeps while the holder holds fewer than `abilitiesNeeded` path abilities, and wakes again when the path is whole. There is no deed and no piety bar: Steve rejected deeds ("Probably don't need them if too complicating"). It is the same build rule that granted the verb, read every day.
- **Touch point.** `godverbs.js` `holderGod` → a `godAwake(who)`.

### 4.9 Thin the deck for everyone [law-shaped]

- **Principle.** Slay the Spire's card removal raises consistency, and removal is a skill.
- **Ours.**
  - The player can banish 4 cards and reroll 4 sheets a run, paid in food.
  - Villagers "never reroll" (`tracks.js` rule), so villager builds stay diffuse. 43 of 103 villagers chose `party_up` as their goal, and villagers hold about 3.1 abilities.
- **Law.** "Villagers can't just take the next ability, they need to seek knowledge about the abilities and go for a build that suits their technology." Also parity.
- **Change.** A villager banishes the lowest-`buildScore` card when its build has a forming path, paid from their belly at the same price.

### 4.10 Mutations with a price [proposal]

- **Principle.** Caves of Qud's defects and Hades' Chaos boons trade a curse for a blessing, so the strongest picks carry a cost you play around.
- **Ours.** 14 vile/body_horror abilities cost 120–150 kcal (`TIER_KCAL`). The cost is a number.
- **Change.** Each one gets one lasting cost that changes play: a diet it needs, a sense it dulls, a person who fears you. This uses existing systems (status effects, `remember`, the fear in corruption.js).
- **Warning.** Qud is Steve's named anti-example for breadth: "Caves of Qud is the anti-example: too much to learn." (DIRECTIVES). So this reuses systems the player already meets and adds no new subsystem.

### 4.11 The triangle multiplies [proposal]

- **Principle.** In Path of Achra god, culture and class each add an independent rule, so combinations multiply.
- **Ours.** The job gives human skills and a path lean on offers (`characterGen` `pathLean`, `draftWeight` `jobPathMult` 1.5). It never touches power after the first offer.
- **Change.** The job's lean path gives its payoff a small permanent assembly step (+1 counted same-path ability toward `assemblyMult`, §3.2).
- **Ask.** Does the job keep mattering at day 80? Steve: "Gods are rough representatives of what starts out as jobs and classes, or playstyles."

### 4.12 The body you inherit plays differently [law]

- **Principle.** In Cogmind you lose parts constantly, and adapting is the game.
- **Ours.** The bearer's death wakes you in a villager with their own build. Steve: "Winning should … require … adaptability when their original character dies and they wake up in one of their villagers bodies."
- **Gap.** We do not measure whether successors' builds differ. "Did we trash our character diversity in the port over?" is open.
- **Change.** Add a goals-eval goal: the pairwise path-distance between living residents' builds at day 30 and day 60, with a mutant that forces every villager onto one path.

### 4.13 Power shows in the world, not the sheet [law]

- **Principle.** Achra and Hades show power as spectacle.
- **Steve's rule.** We may not show the numbers: "Do not name the path, class or god a player is heading toward, and do not show the numbers behind it." (2026-12-14)
- **Change.** The *world* reports the build:
  - monsters that flee a known Brawler;
  - the System's commentary scaled to `assemblyMult`;
  - villagers asking the Hoarder for food.

  `intuitions.js` already draws from tracks, synergies, lean and class. Add assembly and feeding as sources.

### 4.14 Teach by teasing (keep)

Noita and Brogue teach through partial reveals. Our synergies already work this way: `discovery_method` with `tease1`/`tease2`, sequential, sustained and simultaneous.

Steve: "No pity, that's why we have skills that can be improved. Knowledge is the pity system." Keep it.

One gap is measurable: how many synergies a run *finds* versus could find with what it held. The Table counts `synergies` (table.js:1066). Add that discovery ratio to the goals eval.

---

## 5. What we do not take, and why

| Idea | Game | Why not |
|---|---|---|
| Conduct-based piety (deeds feed a god meter) | DCSS | Steve, 2026-11-17: "Idk about these deeds. Probably don't need them if too complicating." Ascension reads the build only. |
| Power tiers on the way to godhood | DCSS piety abilities | Steve, 2026-11-17: "Only after ascension should they get that final game breaking ability." The path abilities already are the tiers. The aspirant tier stays off. |
| Pity timers and guaranteed rares | Hades keepsakes, gacha | "No pity … Knowledge is the pity system." |
| A visible build sheet with numbers | Achra, ToME4 | "Growth is felt, not named." |
| Many interlocking subsystems to learn | Caves of Qud | DIRECTIVES: Qud is the anti-example. Every change above reuses an existing verb, sensor or data shape. |
| Gear that rewrites abilities | Isaac items, Dead Cells legendaries | "Gear changing abilities should be one of our least frequent levers." The 4 item+magic synergies are enough. |
| Godhood that wins the run | many | "the table prices the run, never gates on godhood." The Table keeps pricing abilities, synergies and practice (table.js:1066–1098). It must not read `holderGod`. |

---

## 6. Order of work and the questions it raises

**Order.**
1. §3.1, since it unblocks measurement of everything else.
2. STREAMLINING §3, one ability price point. §3.2 and §3.3 both change prices, so they need one place to do it.
3. §3.2.
4. §3.3, after Q26.
5. §3.4.
6. §3.5.

Each step gets its own frozen-root A/B (MEASUREMENT-PLAN.md) and a dated evidence folder.

**For Steve** (not yet in OPEN-QUESTIONS.md):
1. §3.3: may stored food deepen abilities and body skills at Haven ("Feed it"), as the main use of a surplus?
2. §3.5: should track practice (human deeds) raise the potency of that track's System abilities?
3. §4.8: should an ascended god's verb sleep while their path is broken by swaps?
4. §4.7: may each path have one duo synergy with a neighbour path?
