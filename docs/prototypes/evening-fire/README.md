# The evening fire: phone mock-up (w10, 2026-12-23)

`index.html` is a playable mock-up of the evening at Haven, built to the form
Steve approved: one line per village, and Haven's stores as one line. It is one
self-contained file, uses the game's own `src/css/playloop.css`, and changes
nothing in `src/`. Open it in a phone-sized browser. The ••• menu switches
between the four evenings.

Read first: `docs/DIRECTIVES.md` ("One mobile screen", "Decisions, not
chores", "If you don't know, it doesn't show") and `docs/ONE-GAME.md`.

## What is on the screen

- **Haven** with the day, the season (only when it is known) and how many people.
- **Stores, one line:** how many nights of food, and the one thing running
  shortest (water, wood or food) in words: "Water: under a night". The counter,
  the garden, Feed it and the pantry's own choices (feast, bigger bins, league
  granary) open under it.
- **Tonight's asks:** one line each ("At the door", "Mustered"). If the screen
  needs the room they share one line, "Tonight · 2 waiting".
- **One line per village the player knows:** the name, how things stand in
  words ("Bows to Haven, fraying", "Ally · bows to Haven, cooling", "No ties,
  never visited"), and what they want tonight if anything ("Courted",
  "Starving", "Tribute due", "Wants grain"). Villages that want nothing fold
  into one line, "Quiet tonight: Emberhold". If even the villages that want
  something do not fit, the least pressing fold into "N more villages".
- **The titan, the Table, the show, the relay:** a line each, only once the run
  has them.
- **Haven's people:** the people, then each person's verbs, in place.
- **Around Haven:** the place's actions, the bearer's ready skills and the
  self-bar verbs (exile, case file, phoenix link).
- **Foot:** Set out again, Go to the fire.

Tapping a line opens its choices under it and closes any other. Tapping it
again closes it. At rest the whole list fits, so nothing is below the fold.
An opened list scrolls inside its own box; the page never scrolls. Spare room
at rest goes to the scene.

Trust shows only as words (firm, steady, cooling, fraying); no numbers.
Growth is not shown: no class, track or XP anywhere. Every person is an adult
resident from the save.

## Where the content comes from (real saves, not invented)

One playloop sim run, seed 64404 (not a goal or confirm seed), landing at
Columbus, Ohio, run through `scripts/sim-harness.js` on lead/live-merge
63d2385897. Saves were written at scholar days 8, 45 and 88; raw saves stay on
D:/owtmp/w10/fire (sha256 prefixes 78e8ddb6, 5033a325, 3199bfdc).

| Evening | Day | Villages known | Notes |
|---|---|---|---|
| Early | 8 | 2 | two asks (the System's aid, the First Broadcast); no ties yet |
| Mid | 45 | 3 | three bow to Haven, two in famine |
| Late | 88 | 6 | five bow to Haven, all six in famine; two asks; a haul on the counter |
| Late · courting | 88 | 6 | **PREPARED**, see below |

Each save was loaded in the real game in a browser and played to the evening
by touch (Continue, then Stay and tend Haven). The evening's content was read
there with the engine's own functions: havenAsks, havenPeople,
havenGatherings, counterOptions, gardenChoices, feedGate, villageLinks,
knowsVillage, havenStoresDays, areaActions and placeSkillActions. The scene
art is the game's own `sceneSVG` output, copied from the page.

Prepared or settled, labelled:
- The sim never answers the first-knack sheet, so it is marked chosen on load
  (w11's recipe).
- The sim never presses "Carry on" on the bearer's death card (day 58). It was
  tapped by touch before reading.
- **Late · courting:** no save had a live courting (the panel saw 0 in 64
  runs). w11's recipe makes one: Stonebridge is made Haven's ally at regard 12,
  Emberhold is put on the cooperation road and allied to it, then the rivals'
  own daily check `_rivalCourts` runs. Its line is the game's.

## Every evening action, and where it went

Nothing is cut. "Same" means the same engine call as today.

| Today (play-loop evening and night) | In the mock |
|---|---|
| Bearer's death card: Carry on | Same full card, first, as today (not drawn: the saves were acknowledged) |
| A contest, beat, show or summons card: its choices | Top line "A decision"; choices in place |
| Trouble: Face it | Top line "Trouble" (coral) |
| River trader: Feed them, Trade a day-part, Turn them away | Top line "At the gate" |
| Haven's asks: each choice, More choices (n), Not now | One line per ask; every choice shows when opened (no More needed); Not now kept |
| Haven's people: the people list | Haven's people line, the list in place |
| A person: Talk, Give food, Ask for help, Ask about, Comfort, Stand up to, Amends, Mediate, Support, Rally, Confront, their request, a use-name | Same verbs in the person's card inside the people line; sub-lists open in place, with Back |
| The use-name card (Bestow it) | Same card, in place in the people line (not drawn) |
| The conversation (replies three at a time, More replies, End it) | Same card, in place in the people line (the mock shows a note) |
| People list: Everyone here, Close | Everyone here kept; Close is tapping the line again |
| "Everyone at Haven" (classic view), on the people list and the counter | ••• → Classic view (already in the menu) |
| The fire: Host a feast, Build bigger bins | Stores line, "The pantry" |
| The fire: Say a few words, Look at the grave markers, Build a shelter | Haven's people line, "The fire" |
| The links: Pay tribute, Send grain, Call in or Forgive the old debt, Repay aid debt, Ask for aid (food, medicine, hands), Renegotiate, Bid for primacy, Break away | That village's line |
| The links: Draw from the league granary | Stores line, "The pantry" |
| The neighbours: Bow, Ask to bow, Covenant, Trade league, Muster a war party, An understanding, Send a starving village 2,000 kcal | That village's line |
| The neighbours: Set one against another | Both villages' lines |
| Standing: Buy out the feast bundle | Stores line, "The pantry" |
| Standing: Deliver a capstone | Haven's people line, "The fire" |
| The relay: Read the log, Confront, Probe, Reroute, Deepen, Commune, the relay abilities | "The relay" line |
| The Table: Take your seat, Back someone (teach, shield) | "The Table" line |
| The show: Call the next draft early | "The show" line |
| The titan: war council, commitment, arming, the chaos road | "The titan" line, always on screen |
| The counter: the top haul's choices, More at the counter (the batch verbs, Unpack hauls, the hands' standing choice) | Stores line, "On the counter", with More at the counter |
| Feed it (row and card) | Stores line, "Feed it" |
| The garden: Harvest, Cultivate, Sow (seed list), New bed, Build a light, Caretaker (list), No caretaker, Step outside, More in the garden, Not now | Stores line, "The garden"; the seed and caretaker lists open in place |
| The bearer's ready skills (today: the first two) | Around Haven (all of them) |
| The place's actions (Forage, Garden, Go inside, Warm hands, Start a fire, Clear brush, Rest, Step outside) | Around Haven |
| Self bar: exile verbs, Case file, phoenix link | Around Haven |
| A villager's word on their own road (evening line) | Not in these saves; it belongs on that person's row in Haven's people (proposal) |
| The evening line (last news; tap opens it) | A press's result shows in the panel it came from; village news becomes the village's line (courting, famine). The rest stays in Messages, via ••• → Classic view. **A call for Steve.** |
| Set out again / Out after dark | Same, in the foot |
| Go to the fire | Same, in the foot |
| ••• menu: Pack, People, Codex, You, Classic view, Settings | Same |
| Night: Sleep, Not yet, More from the broadcast | Same, plus "Before you sleep" (below) |

## The two known faults, solved

1. **The counter haul hid Haven's people and the titan verbs.** Today the
   counter card replaces the evening's choices, and Haven's people with them;
   the titan verbs live only there. Measured on the day-88 save: after four
   "Take to pack" taps the card still stands. The pack's hauls keep "Unpack
   hauls onto the counter" alive, so the card never leaves, and its only
   other way out is "Everyone at Haven" into the classic view. In the mock the
   counter is a section under Stores. Haven's people, the titan and every
   village stay on screen whatever is on the counter.
2. **The courting warning was missing from the night screen.** Today it is
   one evening line, gone after the fire (checked in the browser: the night
   has no "courting"). In the mock the ally's line reads "Courted" (coral)
   until they decide, its panel holds the full sentence and the days left,
   and the night carries it under "Before you sleep": "Stonebridge decides
   in 3 days. Emberhold is courting them. Gifts, aid or trade could keep them."

## Taps for a typical evening: today against the mock

Trusted CDP touches in headless Chromium (Playwright), 390 wide, mobile and
touch emulation. Swipes are slow drags of about 45% of the scrolling box; a
real thumb flicks further, so read swipes as "how far you scroll".

**Late evening (day 88, the save as it is).** The tasks:
- answer both asks (At the door: Light the signal fire; Mustered: Stand down);
- take the counter's top choice once;
- send starving Stonebridge 2,000 kcal;
- send grain to The Red Table;
- talk with one person;
- go to the fire and sleep.

| | 390x736 | 390x844 |
|---|---|---|
| Today | 17 taps, 111 swipes; **talk not reachable** | 17 taps, 74 swipes; **talk not reachable** |
| Mock | 16 taps, 5 swipes, all done | 16 taps, 4 swipes, all done |

Today, step by step (736):
- **The asks, 4 taps:** each answer left its ask on screen, so each needed
  "Not now" as well.
- **The counter, 1 tap, then 3 more** for what was left, and the card still
  stood.
- **The two village sends, 6 taps and 111 swipes,** through the classic view:
  its "This place" panel is 7,750 px tall inside a 268 px box.
- **Talking with someone:** not reachable in the play loop, because Haven's
  people stayed hidden behind the counter card.

**Mid evening (day 45, nothing on the counter, no asks).** The tasks: send
starving Stonebridge 2,000 kcal, send grain to Emberhold, talk with one
person, go to the fire and sleep.

| | 390x736 | 390x844 |
|---|---|---|
| Today | 9 taps, 21 swipes | 9 taps, 14 swipes |
| Mock | 11 taps, 1 swipe | 11 taps, 0 swipes |

When the play loop's own path is open, the mock costs 2 more taps:
- one to open a village's line;
- one to open "Quiet tonight", because Emberhold wanted nothing.

It saves nearly every swipe through the long fire list (21 at 736 and 14 at 844 today; 1 and 0 in the mock).

## Proof

Run in headless Chromium by trusted touch at 390x736 and 390x844. For each of
the four evenings the proof checks:
- at rest, no page scroll and no line below the list's box;
- every line opens alone, its last control can be reached by touch, and it
  closes again;
- each fold opens;
- opening a second line closes the first;
- the ••• menu opens;
- the night screen shows, and back.

Result: 62 checks at each height, 0 failures, no page errors, every touch
trusted. The courting warning shows at night only in the courting evening.

Screenshots are in `shots/`, at both sizes unless marked 736:
- **The mock at rest:** `mock-{early,mid,late,courting}-rest`.
- **The mock opened:** `mock-late-stores-open`, `mock-mid-village-open`,
  `mock-late-people-open`, `mock-late-person-open`, `mock-late-ask-open`,
  `mock-late-menu` (736).
- **The mock's night with the warning:** `mock-courting-night`.
- **Today's game:** `today-late-evening` and `today-late-counter-stuck` (the
  card after four taps); `today-late-classic-detour` (736);
  `today-courting-evening` and `today-courting-night-no-warning` (736).

Scripts are in `tools/`; their paths are arguments, and they write only to the
output folder given.

## Seen in today's game while measuring (not changed)

- After "Light the signal fire" and "Stand down" the same ask stays up.
- The evening line prints link trust as a number ("asks a lot for trust 22").
- The classic "Who you are now" sheet, one tap from the counter, shows
  "Tracks: Combat 1 · Field 4 · Social 1" and a class title.
- Haven's people on day 88 shows two Wrens, two Sparrows and two Ridges.
- The playloop sim leaves the bearer's death card and the first-knack sheet
  unanswered in its saves.

## Not covered

- Presses in the mock change nothing: the stores do not drop and the asks
  only close. It is a mock-up of the screen, not the engine.
- The conversation, the use-name card and the garden's seed list are today's
  cards, opened in place; the mock does not draw them.
- Physical phones, and Steve's eyes on feel. [needs-eyes]

## Built (w10, 2026-12-23) [needs-eyes]

The form above is now the game's evening (`src/js/playloop.js` eveningScreen,
fireLines, fitFire; `src/js/playloop-haven.js` askPanel, peoplePanel;
`src/js/havenLife.js` havenFireLines; `src/css/playloop.css` `.pl-fire`).
Steve: "Address all gaps. Make and proceed with recommendations based on specs
given." The choices made in building it are agent decisions, logged in
docs/OPEN-QUESTIONS.md (w10 evening fire rows), not Steve's words.

- Every press runs the same engine call with the same buttons and handlers as
  before (data-plh-ask, data-plh-gather, data-plh-person, data-pl-stash,
  data-pl-garden, data-pl-act, data-pl-sk, the self bar).
- `havenFireLines` places every ask and every row of the fire on exactly one
  line (setting one against another on both villages' lines); a row or ask
  naming a village nobody listed opens a line for it. Proved in node by
  `scripts/godpath/test-evening-fire.js` (31 checks, with controls) and four
  mutants (`fire-*` in scripts/mutants.json), all killed.
- The news since the last press is split: a line naming a village goes to that
  village's panel ("News"); the rest stays the evening line on top.
- A villager's word on their own road is on their row in Haven's people.
- What the game waits on (a contest, trouble, the river trader) is the first
  line, held open; the bearer's death card is still its own card.
- The night says "Before you sleep" while an ally is being courted.

Nothing the old evening showed is dropped. Changed in form only:
- an ask shows every choice when opened (no "More choices");
- the place's actions and every ready skill are under "Around Haven" (before,
  the top three rows);
- the old all-in-one fire list (Haven tonight) is split across the lines;
  "Everyone at Haven" (the classic view) stays at the foot of Haven's people
  and in the ••• menu;
- the garden is always reachable in Stores (before, only when it raised itself
  or from the Garden action, which now opens Stores).

### Browser proof (real touch, real saves)

`tools/fire-proof.js` in headless Chromium, trusted CDP touch, 390x736 and
390x844, on a new run's first evening (PREPARED: newGame/depart, Continued by
touch) and the day-45 and day-88 saves (seed 64404, as above), plus the day-88
courting evening (PREPARED, w11 recipe). For each: at rest the page and the
list fit; every line opens alone, its last control is reached by touch swipes
inside the list, and it closes; each fold opens; the menu opens; a press (send
grain or 2,000 kcal to a village), then the page is left mid-evening and
Continued by touch: the same day's evening comes back, the press kept (stores
as after it, grain still "Already sent this week"); Go to the fire and Not
yet. Result: 133 checks at each height, 0 failed, no page errors, every touch
trusted.

Screenshots: `shots/real-*` (day 1, 45, 88 at rest; Stores, a village,
Haven's people and Around Haven opened; mid-evening press and after Continue;
the courted night).

### Taps for a typical evening: the old evening against the built fire

The same tasks as above, by trusted touch, both screens measured now on the
same saves: the old evening served from lead/live-merge e15d4c270f
(`tools/tasks-today.js`), the fire from this branch (`tools/tasks-fire.js`).
Task taps only (loading and Continue not counted).

| | 390x736 | 390x844 |
|---|---|---|
| Late (day 88), old | 15 taps, 111 swipes; **talk not reachable** | 15 taps, 74 swipes; **talk not reachable** |
| Late (day 88), fire | 17 taps, 4 swipes, all done | 17 taps, 3 swipes, all done |
| Mid (day 45), old | 9 taps, 21 swipes | 9 taps, 14 swipes |
| Mid (day 45), fire | 13 taps, 2 swipes | 13 taps, 0 swipes |

The fire costs a tap to open each village's line and one for "Quiet tonight";
the fire's talk also counts "End it" and closing the people line (5 taps),
and on the mid save the script opens Stores once with nothing on the counter.
The asks no longer stay up after an answer on either screen (fixed earlier,
agent/w10-evening-faults).

## After blind study 1 (w10, 2026-12-23) [needs-eyes]

Four fresh players (evidence/2026-12-23/blind-study-1) changed four things:

- Talking is there every evening: Haven's people sit right under Stores,
  and the line says "Sit and talk" when nobody has a word for you.
- What a press says is read in full where it was pressed: a person's answer
  on their card and on their row for the rest of the evening (a gift's
  reaction); a village's or the stores' result at the top of that panel; an
  answered ask, whose line goes, on a line of its own named for the ask,
  open, until the next press. The proof caught one case the first build
  missed: an answered call for help named two villages, so its words went
  to their closed lines as news and the player saw nothing. What a press
  says now stays together for the line pressed.
- Go to the fire says what daylight it costs: "The whole day goes with it"
  at first light, "The afternoon goes with it" at midday, nothing at dusk.
  One tap still opens the night; no confirm box.
- The night's list of who brought what from where is unchanged.

`tools/fire-proof.js` (same saves, trusted touch): 162/162 at 390x736 and
390x844. New checks: the people line under Stores offering talk; a gift or
ask to one person, the answer on the card unclamped, not on the top line,
then on their row; an answered ask's words open where asked and the line
closing; the button's cost words at first light, midday (PREPARED: the
clock set to midday) and none at dusk. Shots: `shots/real-*-said-*`,
`shots/real-fire-d1-midday-*`. Node test: scripts/godpath/test-fire-said.js
(17), mutants fire-said-* / fire-people-no-talk-word / fire-go-cost-silent,
all killed.

## Before and after, on lead/next (w10, 2026-12-23) [needs-eyes]

lead/next (with w14's contests and w11's line changes) merged in; nothing they
changed broke the fire. One fix added: the evening's news line is no longer cut
to three lines when the screen has room below the last row (`fitFire` adds
`pf-full`; test-fire-said check 18, mutant `fire-line-cut-with-room`).

`tools/before-after.js <root> <outDir> <height> <prefix> <saves...>` reaches the
evening on the old screen (lead/live-merge) and on the fire, with trusted touch,
counting only the taps and swipes the evening's jobs need (read the news, check
stores, talk to one person, answer an ask, end the night).

| Save | Height | Old screen | Fire |
|---|---|---|---|
| Late (day 88) | 736 | 15 taps, 111 swipes; talk not reachable (behind the counter card) | 17 taps, 3 swipes; all done (talk in 5 taps) |
| Late (day 88) | 844 | 15 taps, 74 swipes; talk not reachable | 17 taps, 3 swipes; all done |
| Mid (day 45) | 736 | 9 taps, 21 swipes | 13 taps, 1 swipe |
| Mid (day 45) | 844 | 9 taps, 14 swipes | 13 taps, 1 swipe |

The fire costs a few more taps because talk and answers are reached in the
open, not scrolled to. Shots: `shots/before-after/{before,after}-{d1,d45,d88}-evening-{736,844}.png`.
fire-proof 169/169 at 390x736 and 390x844 on this tip.
