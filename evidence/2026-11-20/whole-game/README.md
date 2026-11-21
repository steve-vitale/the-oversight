# The whole game, played (2026-11-20)

Steve: "Continue fleshing out the game so the whole thing is being played."

## How we found what nobody plays

`evidence/2026-11-20/census/`: a census probe wraps every Game function the ontology says a module provides and counts calls over 36 reference-bot runs (`probe-census.js`, `calls-36runs.json`, `never-called-36runs.json`: 319 never called). Audits of the zeros sorted them into:

- **False zeros:** calls made inside a module's own closure (e.g. bond initiation) and UI-only functions in `app.js`, which node runs never load.
- **Game defects:** fixed in `src/` (below).
- **Offered but ignored by the bot:** given bot rules, so measurement now covers them.
- **Dead code:** `knowsDeath`, `hasToolItem`, and the `winPlanDepart` caller behind `vbrainOwnsDawn() → true`. Left for a separate cleanup.

## Game defect fixed: the national beat answered the wrong question (`app.js`)

The Haven panel knew two national shapes, "The First Court" (Haven leads) and "The Binding" (Haven joins). Every other shape showed one of those two, with that shape's buttons:

- A **conquest** realm showed the First Court. The engine reads anything but yoke or mercy as RELEASE, so **"Feast the realm" freed every conquered village**.
- **Covenant** and **trade** tables showed the Binding, so "Swear the oath" founded the shared pool.
- **Refusing the scale** had no button on any shape, although the engine supports it and the System's own line offers it.

Each shape now shows its own verbs, which are the engine's (`answerNationalChoice`):
- Iron Court: yoke / mercy / release;
- First Court: feast / host / cold;
- Founding Council: pact / pool / walk;
- Charter: sign / bargain / walk;
- Binding: swear / serve / walk.

Every shape also offers "Refuse the scale".

**Browser proof** (`census/national-panel-taps.js`, `census/national-panel-taps-390x844.json`, screenshots `census/national-*.png`):
- **Prepared scene:** a pending beat planted on the real `installed-update-old-save-r1` save, saved, reloaded, Continue tapped, Place opened, all with trusted touch at 390×844.
- **Rendering:** all five shapes render their own buttons and none of another shape's.
- **Routing:** trusted taps reach the engine as yoke, cold, walk (deferred), walk (deferred) and refuse (refused, `scaleRefused` set).
- **Why yoke and cold return null:** the planted realm has no live subordinate links, so the court "never sits" aloud. This run proves the routing, not a full realm.

Also in `app.js`: **Confront** is hidden while the bearer is held (`sw.bearerHeld`); the engine refused it anyway.

## Bot rules (`scripts/policies/reference.js`): what a player would do, now measured

| Rule | What | 64-run total (reference) |
|---|---|---|
| R66 kitchen counter | clean, render, smoke and cook the haul on the prep counter; carry up to 4 pemmican; put finished food away | 4,516 put away · 296 smoked · 188 cooked · 91 cleaned · 2 rendered |
| R67 traders | recognise traders by `tradeSpirit` (the old check missed them); sell duplicate prep materials | 1,904 sales · 38 trades |
| R68 conversations | the reply picker always took the first choice. Now it declines a betrayal invitation from someone Haven trusts < 30, and buys from a hawker when the pantry is ≥ 6,000 | 74 declined · 20 bought |
| R69 search the body | walk to a monster's body on this tile and take what it carried. Only when fit for the field (health ≥ 70%, food ≥ 40%, not night), each body once | 1,913 items |
| R70 Haven's stores | weapons into the armory (keeping the best spare) and medicine beyond two into the pharmacy; villagers borrow from both before they range out | 342 weapons · 50 medicine |
| R71 old debts | a full pantry (≥ 10,000) repays aid debt to a link | 30 |

`conversation-pages.js` gains a `ctx.talkOverride` hook so a policy can pick a reply.

**New bot `reference-league`** (`scripts/policies/reference-league.js`): every reference rule, but Haven never offers to head a realm. Instead it:
- courts neighbours with food until they know it;
- proposes covenants, then trade charters;
- answers mutual-defense calls (sends people when the roster is ≥ 6);
- draws the shared pool in famine;
- at the national beat, founds the pool (or swears the war-pact when the roster is ≥ 10) or signs the charter.

The census found none of this road had ever been played. Registered in `sweep-compare.js`.

### A bot regression found and fixed in this batch

The first cut of R69 walked to every body every day, hurt or at night (2,886 attempts for 1,913 takes). On the 64-seed run, bearer deaths rose for every bot (reference 3.11 → 3.69 per run; first bearer alive at day 60: 16% → 8%).

Attribution on 16 matched seeds (`attribution-16.json`, reference, player deaths): no new rules 49; no body search 61; all rules 71; fixed 61; fixed without the kitchen counter 73. At 16 seeds the spread between near-identical variants is about ±12, so this table cannot attribute the rise to one rule.

The fix (fit for the field, each body once, keep one spare weapon) is judged on 64 seeds instead: deaths fell back to baseline for reference (3.00) and chaos (2.80).

## Measurement (64 matched seeds 190423-190486, 150 days, same observer; `scorecard-64.json.gz`)

| bot | wins (camp3 → now) | villages lost | bearer deaths/run | first bearer alive day 60 | dark wins | Finale kills |
|---|---|---|---|---|---|---|
| reference | 43 → **40** | 1 → 2 | 3.11 → 3.00 | 16% → 14% | 0 → 0 | 2 → 0 |
| chaos | 42 → **45** | 4 → 1 | 2.92 → 2.80 | 25% → 11% | 0 → 0 | 3 → 5 |
| dark | 37 → **35** | 2 → 1 | 3.00 → 3.44 | 23% → 14% | **0 → 4** | 2 → 1 |
| league (new) | **36** | 2 | 3.53 | 20% | 0 | 2 |

- **Wins:** reference 63% and chaos 70% are still above the 35-60% band. Dark 55% and league 56% are inside it.
- **The dark branch wins again:** 4 runs, with 6 domination roads, after 0 in the last two measurements. The cause is not isolated; this batch changed only bot rules and the national panel.
- **First bearer alive at day 60** fell for chaos and dark. Across rounds this metric has moved ±10 points with no game change. It is not attributed to a rule.

## Still not played (open)

- **Pemmican is never made.** Rendering fat happens 2-7 times in 64 runs, and pemmican needs rendered fat. Next: find where fat comes from and why the haul rarely carries it.
- **The league road rarely completes.** A league needs three seasoned covenants; the league bot forms 41 covenants in 64 runs.
  - Most neighbours stay below opinion 10 despite weekly gifts (352 gifts).
  - 45 of 64 league runs end at regional. The 19 that go national do so as a realm (someone else's crown, or conquest), never as a league.
  - Mutual-defense calls, pool draws, trade charters and the covenant/trade national beats are still unseen in sims. The beats are proven only in the browser scene above.
- **A "bow to them" (vassal) road bot** does not exist. Haven is never subordinate in sims, so demands, tribute and trade calls from a primary never fire. Whether the reference player should ever bow is Steve's call.
- **Relay claiming** stays forbidden to the bot by R41 (an earlier ruling). It is unplayed for that reason.
