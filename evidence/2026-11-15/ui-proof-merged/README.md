# Phone touch proof of the merged 2026-11-15 UI flows

Tree: branch `claude/phase0-truth-20261114` at `e985cdb49` (src unchanged in the
working tree). Server: disposable no-cache loopback preview at
`http://127.0.0.1:8765/`, service worker disabled (the `sw.js` 404 lines in the
console are that server, not the game). Browser: Playwright Chromium, fresh
`isMobile`/`hasTouch` context per run, DPR 2, viewports 390x844 and 390x736.
Debug button left off.

Input: every core control was driven by trusted CDP touch
(`Input.dispatchTouchEvent`), after a bounding-box check (inside the viewport)
and an `elementFromPoint` hit test, the pattern from
`evidence/2026-10-18/phone-frame-replay-r1.js`. Long panels that were opened
on purpose (Place, Pack, roster) were scrolled only by trusted touch swipes
inside the panel. No desktop clicks, no `scrollIntoView`, no gameplay action
methods called to produce a result. The pointerdown log in each trace shows
every recorded touch as `isTrusted: true`. The log resets on each reload, so
flows 2 and 3 show only the touches after their last reload.

Recipes: `prelude.js` (shared helpers) plus `flowN-*.js`. Running
`build.sh <flow.js>` builds the exact function that was run for each height.
Traces: `flowN-*-trace-{844,736}.json` hold the state before and after each
touch, the frame geometry, the message text, the trusted touches and the
console errors. Each frame check needs page scroll `[0,0]`, a document height
no taller than the viewport, and the message area, action row and bottom menu
inside the viewport. All final frames passed at both sizes.

PREPARED scenes. Every run starts from the same base: a real `newGame` and
`depart`, a knack pick, day set to 7, a real `checkSystemArrival` (the bearer
is inside the hall), the first arrival ability chosen, and the cinematic flag
set. Each flow then adds its own scene, listed below. Every preparation is
made through `page.evaluate` before the touch flow starts, and each one is
labelled in its trace's `prep*` entries.

## Results

| # | Flow | 844 | 736 |
|---|------|-----|-----|
| 1 | Wayfarers at Haven | PASS | PASS |
| 2 | Landmarks: map badges, map tap card, self-menu action | PARTIAL: badges and the self-menu action pass; the map tap card fails; the map will not open away from home (bug) | same |
| 3 | Stage choices and headliners | PASS | PASS |
| 4 | Conversation build reply (mend), locked "(needs X worn)" | PASS | PASS (attempt 4 lost a tap, see below) |
| 5 | Villager roster and wake card | Roster PASS. Wake card PASS only through the roster; it does not open on its own (bug) | same |
| 6 | Cash-out hidden before day 90 | PASS | PASS |

### 1. Wayfarers (`flow1-wayfarers.js`, `wf-*`)
Prepared: `spawnWayfarer('hungry_stranger')` and `spawnWayfarer('refugee_pair')`
(quiet), plus 10 wood logs in the pack so the Build shelter control can be
used. Housing 12/12, so room = 0. The wood takes the pack over its weight
limit (23/20 kg). That is a side effect of the fixture.
Touched: Place, then swipes to scroll the panel, then each choice below.
- Refused take-in: "Take them both in" with no roof gives the message "No roof
  for 2 — Haven has room for 0. Build a shelter first." Pantry, trust, roster
  and arrivals are unchanged, and both wayfarers are still waiting.
- "Share a meal (~300 kcal)": the pantry drops by exactly 300
  (47250 → 46950), village trust rises (sum +25 over 12 people), the stranger
  shows "fed, leaving in the morning", and a landmark rumor is told
  ("tells you about a wreck…, Marked on your map").
- "Build shelter (+2, 10 wood)": housing 12 → 14, wood 10 → 0.
- "Take them both in": roster 12 → 14, room 2 → 0, the pair leave the
  wayfarer list, and the message reads "… walks in … (14 souls.)".
Swipes started on buttons ("Turn them away", "Host a feast"). None of them
fired, which the unchanged state after each swipe confirms.

### 2. Landmarks (`flow2-landmarks.js`, `lm-*`)
Prepared, stage A: the bearer stepped out at the Haven tile (4,4) and
`ensureLandmarks` ran. One landmark was told of by
`landmarkReveal(1, 'a passing trader')`, and one was marked found by
`landmarkArrive(x,y)` without the bearer moving, so its tile is never
"visited".
Prepared, stage B: the bearer walked to the found landmark with `travelTo`
steps. In the 844 run `travelTo` refused the first step from the home tile, so
the bearer was placed directly. The 736 run walked three real `travelTo` steps.
- Badges: Menu → Map opens the overlay at Haven. The badges render: 🗼 for the
  found landmark and `?` for the one only heard of, both 12 px, with the
  correct title text. Screenshot `lm-1-map`.
- Map tap card: FAIL. Tapping a landmark tile in the overlay shows only the
  terrain ("🌿 thicket (shown to you by someone).") or "Unexplored — you
  haven't been here." The overlay's tile handler (app.js ~16843-16881) never
  calls `landmarkCardText`. Only the inline minimap handler does
  (app.js:16947), and the phone field does not use that minimap. On a phone
  the landmark text appears only in the badge `title`, which a touch screen
  never shows. "Unexplored" for the found tower comes from the fixture (it was
  found without a visit).
- Map away from home: BUG (see Bugs). The overlay does not open, and the
  screenshot `lm-3b-map-away` still shows the Menu.
- Self-menu action: tapping the bearer's own board cell gives "You are here.
  An old fire tower." with the button "🗼 Climb the tower and map the land (a
  day-part)". Tapping it costs ticks 0 → 128, sets `done` to true, and maps
  23 (844) or 17 (736) tiles. Tapping self again shows no landmark action. In
  the earlier 844 run (`flow2-landmarks-attempt2-mapbug-844.json`), "🔎 Search
  a wreck (a day-part)" added a Crowbar, 3 stone and 4 fiber for 128 ticks.

### 3. Stage choices (`flow3-haven.js`, `hv-3..5`)
Prepared: ladder peak fixture set to 1, then two real `stageBeatsTick()`
dawns. These fire "The First Broadcast" (wake) and "Haven's Name"
(ladderVillage), plus headliners. The peak was then set to 2 for flow 6.
- Place shows both prompts, their four buttons, and a description line for
  each option. "🎯 Headliners: <name>, 4 tiles north-east of Haven — 10 days
  left; …" is listed.
- "🛶 Send it downriver" ("Share 1,000 kcal…"): pantry 47250 → 46250
  (−1000 exactly), choice recorded, and the message area repeats the choice.
- "🔥 Light a watch-fire": effect `roam -1` until day 14.
- Reopening Place shows no stage blocks; the headliner list remains.
Note: the kcal cost is printed in the description line, not on the button.

### 4. Conversation build replies (`flow4-convo.js`, `cv-*`)
Prepared: every villager except the bearer set to health 50. A Mender's Apron
from `marketDeliveryEntry` was put in the pack, unworn. The bearer's
medical-domain skills were removed (844: `wound_care:2`; 736: `wound_care:1`),
which leaves the apron as the only open route. (The prep `note` string in the
trace leaves out the skill removal; `removedMedicalSkills` records it.)
Touched: Talk, the target, Talk on the person card, the ▼ beats, "Can I ask
you something else?", and the More choices pager.
- Locked: the reply reads `"Let me look at that wound." (needs Mender's Apron
  worn)`. Tapping it gets the NPC line "...Go on?". Health, trust and kcal are
  unchanged, and `convoBuild` is not recorded.
- Pack → Wear (`data-equip-a`) gives "Equipped Mender's Apron (torso)", and
  the apron leaves the pack.
- Open: the reply reads `"Let me look at that wound." (needs Mender's
  Apron)`. Tapping it gives target health 50 → 65 (+15), trust +3 at 844
  (7 → 10) and +2 at 736 (15 → 17), and bearer kcal −100. `convo_mend` is
  recorded for day 7, and the line is "…That's better. Thank you."
- Attempt 3 (`flow4-convo-attempt3-medical-lore-open-844.json`) left the
  bearer's starting Medical lore 2 in place. The reply showed "(needs Medical
  lore 2+)" and applied the heal. That is correct by the `requirement_in_label`
  rule, but an open reply carries the same "(needs …)" wording as a locked
  one, and the two look identical.

### 5. Villager roster and wake card (`flow3-haven.js`, `hv-1,2,7*,8`)
- Roster: Place → "📋 Villager roster" shows "As of day 7 · 11 listed", 11
  rows and a minimum font of 13 px. A trusted swipe scrolls `#inlineslot`
  (scrollTop 425 at 844, 293 at 736) while page scroll stays [0,0]. Kcal and
  ticks do not change. Close works.
- Wake card: prepared death (direct `playerDeath`) at day 90, then reload and
  Continue by touch. The card does NOT open by itself (BUG, below). The path
  Place → Villager roster → "Who you are now" opens it, with name, job,
  abilities, gear, languages and "Gone with …". "I am <name> now" sets
  `wakeCard.seen = true` in the committed localStorage save. The diagnostic
  `diag-wake.js` shows the same at day 12 (`diag-wake-day12`).

### 6. Ladder cash-out (`flow3-haven.js`, `hv-6`)
Prepared: ladder peak 2 (so only the day floor gates it), then day 89, then
day 90, each saved, reloaded and continued by touch. At day 89 there are 0
`[data-ladder-cashout]` buttons; at day 90 there is 1. The button was not
tapped, because it ends the run. Its on-screen hit test at day 90 was not
captured: the screenshot `hv-6-cashout-day90` shows the ladder block, and the
button sits just below it.

## Bugs found (src not modified)

1. **The map overlay will not open unless the bearer stands on the home tile.**
   `src/js/app.js:19647`: `const pathCls = (tl.wornPath && seen) ? …`. The line
   before it, 19646, has the same fallback dereference `tl.maxStock`. Both
   assume `tl` exists. `renderMap` now draws a 9x9 window centered on the
   player (`Game.mapWindow()`, game.js:11931). Off (4,4), that window includes
   coordinates outside the generated world, where `tileAt` returns
   `undefined`. The throw ("Cannot read properties of undefined (reading
   'wornPath')") aborts the compass click handler (app.js:16820), so
   Menu → 🗺️ Map does nothing. This reproduces at both sizes, including after
   real `travelTo` steps (736). It predates today (lines from 2026-10-06/09
   plus the 2026-10-28 beyond-edge window). Today it means landmark badges can
   be seen only from the Haven tile.
2. **The wake card does not auto-open when the successor's arrival gift is
   waiting for a slot.** `src/js/app.js:13328` (added 2026-11-15) skips the
   card while `Game.state.scholar.abilityChoices` is set. With 1/1 slots full,
   the gift is held and no ability sheet appears (app.js:17222-17234: "The
   System's gift waits for a free ability slot"). `abilityChoices` therefore
   stays set and the card is suppressed indefinitely. The trace shows
   `{pending: true, abilityChoicesPending: 3, freeSlots: 0}`. The lane B proof
   avoided this with integration 20 (a second slot). The card is still
   reachable from the roster.
3. **The landmark map tap card never shows on a phone.** The overlay tile
   handler (app.js ~16843-16881) leaves out `landmarkCardText`. Only the
   inline minimap handler (app.js:16947) has it, and the phone field does not
   use that minimap.

## Observations (not blocking)
- After a wayfarer answer, a stage choice or Build shelter, Place closes
  (`refresh()`). The next answer needs Place again plus about 5 swipes.
- Wayfarer take-in labels read "(the pantry cannot carry more mouths)" with
  47,000 kcal in the pantry, because `foodSupports` is a daily-balance
  projection. When no roof is free, the visible label never says so; the
  reason appears only in the `title` (hidden on touch) and after the tap.
- The wayfarer list sits inside the stores-access gate (app.js ~17652), so it
  shows only inside the hall or with remote access.
- The "build:" conversation replies are absent from the wounded villager's
  own favor thread ("Will you help me clean it?",
  `flow4-convo-attempt1-favor-thread-844.json`). They appear only in the
  subject menu.
- Tapping a locked reply shows only "...Go on?". The "You can't do that yet"
  sentence is not visible in the conversation view.
- The mend reply's sub line promises "trust +3"; one observed gain was +2
  (progressive trust).
- 🪞 renders as an empty box in the succession message (font coverage in this
  Chromium; physical devices not checked).
- At 390x736, villager name labels under the sprites are clipped by the next
  row (`cv-6-mended-390x736`, `wf-4-takein-390x736`). This predates today.

## Failed or superseded attempts (kept)
- `wf-fail-390x844.png`: the first runs used the wrong panel selector, and
  Place closes after each answer.
- `flow2-landmarks-attempt1-FAILED-844.json`: the Menu covered the self tile.
  `-attempt2-mapbug-844.json`: the first record of the map bug, plus the wreck
  search. `-attempt3-FAILED`: a seed with fewer than 2 landmarks.
  `-attempt4-FAILED`: the loopback server dropped a script
  (`liveKnackChoices` missing), after which a ready-retry was added.
  `lm-attempt3/4-fail-*.png`.
- `flow3-haven-attempt1-844.json`, `hv-attempt1-wake-not-shown-390x844.png`:
  the wake card did not open, before the roster fallback was added.
- `flow4-convo-attempt1-favor-thread-844.json`, `attempt1-cv-*`: favor
  thread, no build reply. `attempt2`: the reply search ended without finding
  it. `attempt3`: Medical lore made the reply open, and it applied. `attempt4`
  (736): the Wear tap landed during swipe momentum and was dropped, so the
  apron stayed in the pack. A 900 ms settle after swipes was added, which
  supersedes it.

Not covered: physical iOS/Android, installed-update/offline, and natural
attainment of these scenes (every scene above is prepared).

## Fix re-run (2026-11-15, after the three bugs above were fixed)

Same recipes (flow2-landmarks.js, diag-wake.js) replayed at 390x844 on the fixed tree; screenshots prefixed `fix-`.
- Bug 1 fixed: the map opens away from Haven (`fix-lm-3b-map-away`): no page error, off-world cells render empty.
- Bug 3 fixed: tapping a map tile with a landmark shows its text by touch (heard-of den: "Heard of: a den here (from a passing trader). Walk there to see it."; found tower: "An old fire tower.").
- Bug 2 fixed: with the successor's ability gift waiting for a full slot, the wake card opens on its own after Continue (`fix-diag-wake-day12`, `fix-diag-wake-day90`).
