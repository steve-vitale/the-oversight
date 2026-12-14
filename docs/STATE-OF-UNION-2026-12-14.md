# The Oversight: state of the union, 14 December 2026

> Later the same day: the Season Zero prototype described here was removed and replaced by [`seasons/`](../seasons/README.md). Its screenshots below are kept as the record.

## The short version

1. **The game exists in three diverged versions, and the live one is missing a week of your rulings.** Main has had 781 commits since 28 November, built without your 14–20 November answers. Those answers are: no children, ascension reads the build, 80–120 day runs, village loss is true loss, people are finite, and no day-90 floor. They only exist on the unmerged integration branch.
2. **The game isn't too hard to win. It's impossible to see how to win.** On main, a scripted bot wins about 100% of runs, almost all at the lowest seat, on exactly day 90. A human can't see the goal for 90 days. They play roughly 150–250 taps per in-game day, of which about 5–15 are real decisions.
3. **Your concepts and content are strong.** The game around them is a logistics simulator. The LitRPG fantasy is either hidden or absent: a loud System, visible numbers going up, a class reveal, gods with real teeth.
4. **The process has become the product.** 12,054 commits in 72 days. 122,271 files, 108,368 of them evidence. Since 28 November, 147 of 781 commits touched the game; the rest are pre-registered sim studies of individual dialogue lines.

**Recommendation:** consolidate to one line now. Then rebuild the core loop as a short, loud, LitRPG roguelite run: about 30 minutes, 20 in-game days, 4 episodes, meta-progression across runs. Reuse the content you already have. A playable prototype of that loop, built from the game's real data, is in `prototype/season-zero/`.

---

## 1. Consolidation: what exists right now

| Line | What it holds | Status |
|---|---|---|
| `origin/main` (live, deploys) | 781 commits since 28 Nov. Muse/Codex "journey" and `sim-*` studies: conversation template gates, bot policy levers, preregistered pilots. 147 touch `src/`. | Shipping. Missing your 14–20 Nov rulings. |
| `integration/muse-claude-20261127` | 206 commits not in main. Claude's progression redesign (real draft, build-gated ascension, the Table pricing the build, no children, supplied armies, villager roster, stage beats, evolution UI). Muse's phone repairs up to 28 Nov. Your 14–20 Nov rulings in `STEVE-ANSWERS.md`. | Never landed. Built on main as of 28 Nov, so it now diverges by 781 commits. |
| `review/*` chain (Oct 23–27) | About 109 commits of review ports (siege, closure, raid honesty, phone proofs); +2.8k/−1.1k lines in `src/` | In neither main nor integration. Probably superseded; needs a yes/no. |
| `claude/phase0-truth-20261114`, `claude/bot-deeds-20261116`, 8 agent worktrees | Earlier Claude lanes | Fully contained in integration. Safe to delete. |
| 187 local branches | 151 hold commits in neither main nor integration, mostly the review stack | Clutter. |

Also fixed today: the local clone is a partial clone (blobs fetched on demand), but its config had lost the promisor settings. Git was reporting 1,243 "missing" objects on main. That config is restored; nothing was lost.

Also: the C: drive is 97% full (33 GB free). The repo pack alone is 11 GB.

Also: **main is not green.** `test-garden-controller` and `test-garden-cultivation` are on the green list and call `workGarden`, which `game.js` on main no longer defines (only a comment mentions it). On Windows, run `check.js` with `COMSPEC` pointed at Git's bash. Otherwise about 300 tests fail on a shell quirk that has nothing to do with the game.

### What I recommend

- **Pick integration as the base for game design** (it obeys your rulings). Port main's genuinely player-facing fixes onto it, then make that the only line. Most of main's 781 commits are evidence and sim instruments; the 31 changed `src/` files are the part to review.
- **Pause the main-line journey loop** until the design direction below is decided. It is currently optimizing conversation-line gates in a loop you are about to replace.
- **Delete** the 8 worktrees, the two old Claude branches, and the review stack (after a one-line yes from you).

## 2. What it is like to play (live main, phone viewport, today)

- The opening is good. The cold open, choosing a home city, a generated person with a real biography, and choosing five things you grabbed as the sky changed are all strong.
- **The first power comes within a minute, as a blind choice.** Two of the three options never say what they do. The one that does reads "Cultivate growing Haven beds: 200 kcal, once per bed each day."
- **The System never speaks.** The premise is a "cheerful game-show host delivering cosmic horror" (`VISION.md`). In practice the System arrives on day 7, which is 30–70 real minutes in.
- **Your numbers exist but are hidden.** The character sheet shows gear slots only. Your STR/END/PER/AGI/PRE, five XP tracks, integration score and AP are all in the save; none are on screen.
- **Every step costs a tick and 2 kcal.** About 30 actions used 32 of 512 ticks, which is 6% of one day.
- **Food takes a long chain before it counts.** Foraging returned "unknown nuts", which are "not food until identified, sort them at camp". The full chain is forage → carry → identify → prepare → cook at a fire you built and fed → eat item by item.
- **Basic hunting broke down.** A cornered chipmunk escaped on a bump-attack, and its "follow?" prompt had no button.
- **The measured shape of a day (code audit):**
  - About 20 personal meters and 15 village meters.
  - 3,611 narration call sites feed one message box.
  - The field screen has about 12 stacked rows of controls, roughly 50 buttons in the Haven panel and roughly 20 in combat.
  - 150–250 taps per day; 85–90% of them are maintenance.
- **The run is far too long.** The day-90 floor alone is 8–15 hours of play. `TABLE.md` describes these as 40-hour runs.

## 3. Why it feels borderline impossible to win

The bots win; humans can't. On main the strongest bot wins about 95–100% of runs, nearly always the *lesser* seat on day 90. In an 8-seed run today, all 8 won FEARED-door lesser seats on day 90 or 91, with 0 full seats and 0 ascensions. The game is solvable, but only with a hidden checklist:

- **The Table is hidden until day 90** ("no spoilers", `tableAnnounce`).
- **The seat counts things you'd never guess.** It counts distinct monster *species* faced per wave (4/4/3), not kills. It also needs 2 contests, 2 crises, regional scale, integration stage 2, the "sentiment taught" deed, and ladder stage 1.
- **There's a forced idle stretch.** The lesser seat is usually earned by day 28–44, but you can't sit until day 90. That's about 50 days where the run can only get worse.
- **The full seat asks for the opposite of intuitive play.** It needs two rare wave-5 species and a "military tribute" of your two best veterans. Overtime punishes waiting for them.
- **Godhood doesn't affect whether you win.** It only changes the ending text (`endingKey.js`).
- **The live exits are inconsistent.** A "Respected Village" cash-out counts as a win from about day 16. You ruled it cut; on main it still exists.

## 4. Progression: why it reads as nonsense

- **There is no single character level.** Instead there are five track levels, plus ability L1–3, codex L1–3, skill L1–3, keepsake L0–3 and an integration %. LitRPG lives on one number going up.
- **Five ladders stack and gate each other:** scale rank, the Standing ladder, the Standing bar, waves and Haven tiers. You said the rungs feel "completely unrelated" (19 Nov).
- **The vocabulary is overloaded.** "Standing" means four different things, "deed" five, "capstone" three, "path" three, "evolution" two and "ascended" two.
- **You build blind.** No path tags until a class is recognized, no synergy or rarity on cards, and hidden draft weights. Slots come from an unrelated integration meter, so a level-up often has nowhere to go.
- **Gods are gated on main.** Ascension needs day ≥ 80 plus an authored per-god deed, and some deeds have never been completed by any bot. About 5 of 10 gods are reachable. Phoenix (the Unkillable's final power) is an ordinary early card. Ability evolution has **no UI at all** on main.
- **On integration, 3 gods still never ascend** (the Between, the Market God, the Undying Ward). Synergies gate ascension, but only 3 of 57 synergies involve the Market God's abilities. Only 14 of 57 can be completed from magic abilities alone.
- **Your build belongs to your body.** Bots average about 3 bearer deaths per run, so most level-up choices evaporate.

## 5. Sprawl

- **About 213,000 lines of game JavaScript in 133 modules.** `game.js` alone is 50,000 lines, and `Game` exposes 3,780 functions.
- **10,500 lines of `app.js` are procedural combat-audio synthesis.**
- **About 50,000 lines are simulation the player can neither steer nor read** (villager agency, foreign villages, off-screen fights, gossip truth), except as narration.
- **64 functions are built but never called** (`check-wired.js`).
- **12,984 scripts and 108,368 evidence files.**

Your own directive names Caves of Qud as the anti-example: too much to learn. The game has become that.

## 6. What is genuinely great (keep all of it)

- **The fiction.** A game-show System that got everything technically right and spiritually wrong. Food as humanity's secret mana. "Sad winners of a messed-up game."
- **The monsters.** 72 of them, each with a telegraph and a counter ("When it lowers its head, step OFF the lane"). Combat is the best part of the live game.
- **The god paths.** 10 gods, each with a fantasy, a verb and a real weakness ("Anything that doesn't bleed ignores your whole build").
- **The aliens.** 12 personas with real personalities: a sadistic hunter, an emotion-collecting countess, a curious tourist with a camera, a spoiled heir who buys outcomes.
- **People, not classes.** Generated biographies, finite villagers, succession into someone else's body.
- **Knowledge as the pity system.** A Codex that persists across deaths.

## 7. The proposal: make each run a season of the show

The six books in `VISION.md` become six **Seasons**. Each Season is a 20–40 minute roguelite run with its own question. Winning one unlocks the next. Season Zero is "Can I eat? Can I keep these people alive?" This keeps your canon and fixes the length problem.

**Drastic changes, in priority order:**

1. **A run is about 30 minutes: 20 days, 4 episodes of 5 days.** Each episode ends with a headliner monster at the gate, and day 20 is the Table. The Table is announced on day 1 and its tiers are always visible.
2. **A day is three decisions, not 512 ticks.** Each shift you pick one of three expedition cards with honest yields, danger and XP: forage, hunt, clear a lair, scavenge, meet a stranger, or a System event. Walking the tile grid can come back later as the inside of a card, never as the clock.
3. **One food number, and food is mana.** Villagers produce and eat meals. At night you choose how many extra meals *you* eat, each one a point of Fuel for abilities. "Does this let you skip dinner?" becomes the core decision rather than a test.
4. **The System talks from second one.** A loud host on every screen: level-ups, kills, deaths, achievements with snark and small rewards. The 12 aliens become **sponsors**: on day 3, three bid for you, and you pick one. Each pays Favor for what they like (hard fights, keeping people alive, eating big, ruthless choices) and sends a box after every headliner.
5. **One level and a visible sheet.** Level, XP bar and five stats with plain meanings. A System-named class at level 4. Ascension when 4 abilities share a path (level 6+), granting the god's verb: once per fight, game-breaking, with the god's stated weakness.
6. **A legible draft.** Every card shows its path and count ("Shieldbearer 2→3/4"), its slot type, its exact effect, and "completes [synergy]" when it does. Food-paid rerolls. Every path has set bonuses, so no god is unreachable through thin content.
7. **Keep the best combat, make it readable.** The enemy's next move is always shown (Slay the Spire style). Dodge, Guard, Strike, Flee, plus Fuel-paid abilities. Beating a monster writes its tell and counter into the permanent Codex. Knowledge is the pity system.
8. **The village as a party.** Roles are set on one screen (Forage, Hunt, Guard, Mend). People are finite; two hurts and they die. If you die, you wake in a villager's body with *their* build. Village wiped = run lost.
9. **Park, don't delete.** Tile-level walking, item-level eating, the unknown-food chain, the 20 meters, off-screen village politics, the scale rungs. Most return as later Seasons: Season 2 "The Neighbors" is the regional game; Season 3 is national.

## 8. The prototype: Season Zero

`prototype/season-zero/` holds a playable, one-screen phone build of the loop above. It's about 860 lines in one HTML file. Its paths, gods and verbs, 94 abilities, 72 monsters with tells and counters, 12 alien sponsors, 100 survivors and 57 synergies are all extracted from `src/data` by `extract-data.js`.

A headless balance bot (`balance-bot.js`) plays whole runs through the page's own click handler.

| Player | Village lost | Lesser seat | Seat / full seat | Full seat, divine |
|---|---|---|---|---|
| Careful (200 runs) | 2% | 46% | 19% | 33% |
| Button-masher (80 runs) | 74% | 21% | 0% | 5% |

- **A run is about 420 taps.** About 290 of those are combat turns, each a tactical choice, and about 120 are expedition, draft and night decisions.
- **A careful bot earns a real seat 52% of the time**, inside your 35–60% band for a strong player. Careless play loses the village.
- **69% of careful runs earn a class and 40% ascend.**

Screens from the prototype (390×736 phone viewport):

![Level-up draft: path count, synergy badge, sharpen.](state-of-union-2026-12-14/sz-01-draft.png)
![A day: three expedition cards with honest yields and danger.](state-of-union-2026-12-14/sz-02-board.png)
![An unknown monster. Its next move is always shown.](state-of-union-2026-12-14/sz-03-fight.png)
![A telegraphed big hit: dodge it or eat it.](state-of-union-2026-12-14/sz-04-telegraph.png)
![Night: feed people, or eat extra to fuel powers.](state-of-union-2026-12-14/sz-05-night.png)
![Status sheet: level, class, stats, abilities.](state-of-union-2026-12-14/sz-07-status.png)
![Village wiped: the run is lost.](state-of-union-2026-12-14/sz-06-loss.png)

Play it: open `prototype/season-zero/index.html` in a browser, or the private artifact: https://claude.ai/artifact/QNBBAVu9G3p4QU5tgUNWt4 (the report itself: https://claude.ai/artifact/2iYSvcdG1FiPohigaHpBZ1).

### What it is not yet

- **Ability effects are mapped from each ability's slot role** (burst, mark, stun, mend, slip, gamble), not from its authored mechanics. "Chitin Skin" heals rather than armouring you.
- **The balance numbers come from a crude bot**, not people.
- **There is no conversation system, gardens, regions-as-real-geography or seasons yet.**
- **It exists to answer one question:** is this loop fun enough to rebuild around?

## 9. Decisions only you can make

1. **Which line is canonical.** Integration (recommended) or main?
2. **Whether to pause the main-line journey/sim loop** while the direction is decided.
3. **Rebuild or retrofit.**
   - (a) Grow the prototype into the new runtime and port content into it. This is what I recommend: content is data, and the loop is the problem.
   - (b) Retrofit the 213k-line game toward the season structure. This means cutting systems through the existing proof process.
4. **Whether the six books become six playable Seasons**, as above.
5. **Whether to delete the stale branches and worktrees** listed in §1.
