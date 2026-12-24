# The pack and one-to-one talk in the play loop: mock-up (w10, 2026-12-23)

`index.html` is a playable mock-up, for the lead to show before anything is
built. Today both open the classic green screens from the play loop (the lead's
screens D:/owtmp/lead/pf/shots/06, 07, 13-15), against Steve's "I kinda hate
changing views … One mobile screen." The mock uses the game's own
`src/css/playloop.css` (the evening fire's line form) and changes nothing in
`src/`. Content is read from a real save (seed 64404, day 45) in the browser
through the game's own functions (`tools/extract.js`); one real conversation
was opened and answered through the engine for the talk.

Open it in a phone-sized browser. "Talk (mock)" and "Pack (mock)" switch.

## The pack, as the evening fire's lines

One line each: Water, Food, Not known yet, Gear, Things, Worn, Tools, Make,
The counter. A line opens its items; an item opens its verbs in place; Eat
and Give to the pantry open a stepper (how many) in place, with Back. The
header says items and weight in kg against what you can carry. The foot keeps
"Back to the day".

Everything the classic Pack does is here, by the same gates and engine calls:

| Classic Pack | In the mock |
|---|---|
| Water: Drink, Pour out 1L, Filter (risky water and a filter) | Water line |
| Each item: Read, Use, Open it, Eat (meal picker for more than one), Shell, Cook, Smoke, Render, Equip, Wear, Wear (accessory), Channel, Donate (donation picker), Leave it, Stash, Armory, Pharmacy | The item's verbs, in place; the pickers as steppers |
| Unknown food: Test cautiously, Nibble, Rush it, Watch the fauna; unknown meat: Test cautiously; carcass: Clean, or Ask a butcher, or "needs a knife" | Not known yet line, the same verbs and honest words ("not known as food") |
| Row facts: units, kcal or "?", kg, food marker, going bad, bond, keepsake pips, effect, spoiled | The item's line and its opened header |
| The prep stash (the counter) and its batch verbs | Already the Stores line at the evening fire; in the pack a line that says so (away: "Your counter is back at camp.") |
| Tools: Set | Tools line |
| Craft: Make / Try / Try blind with odds | Make line (odds in words, not percent: a call for the lead) |
| Feedback: what the press did, time spent, a save | One result line at the top of the opened panel (time in words) |
| Worn slots and Take off (today only in the You sheet) | Worn line: proposed addition, since Wear and Take off belong together |

Not drawn in the mock (kept as today's calls): Read, Open it, Shell, Smoke,
Render, Channel, Stash, Clean / Ask a butcher. They appear when their gates
hold on an item; this save's pack has none of those items.

## One-to-one talk, in place

The scene stays at the top, short. Their name is the title; tapping it opens
the person's verbs (the classic person card: Give food, Ask for help, Ask
about, Comfort, Amends, Mediate, Support, Rally, Confront, Party, Lift
rations, Justice, and with no shared words Read them, Gesture, Draw;
Intimidate and Attack keep their two taps, the second tap coral). "What was
said" opens the whole conversation in its own scroll (the classic ▸
history). Replies three at a time with "More replies (1/3)", and "End it"
(the classic ✕). The play loop's Haven talk card already works this way;
this extends it to anyone, anywhere.

| Classic talk | In the mock |
|---|---|
| Speaker tab, descriptor until the name is known | Title |
| ▸ history (scrolls in the box) | "What was said" |
| One entry at a time, ▼ to go on, "..." while they think | Their last line; the steps between show in "What was said" (a call for the lead: keep the step-through?) |
| Replies (phone: 2 a page, Next · p/n, All replies…) | Three a page, More replies |
| ✕ ends it | End it |
| The person card (all verbs, give-food amounts, nonverbal, two-tap threats) | Tapping the name |

## Where the play loop would open them

- Pack: the ••• menu's Pack opens this sheet in place of the classic one.
- Talk: today no play-loop screen starts a one-to-one talk except Haven's
  people (journeys drops "Talk" from a place: "people are their own row", but
  no place draws that row). Proposal: a "People here" line on the place
  screen, opening each person with Talk and their verbs, as Haven's people
  does at the fire.

## Built from a real save

`index.html` is `template.html` with one real save's pack and conversation
inlined (save of seed 63302, day 66 in the save: 39 rows, 50 items, 11 worn,
one real conversation opened and answered through `startConvo`/`convoTurn`).

- `node tools/extract.js <root> <out.json> <save.json>` reads the save in the
  browser through the game's own functions (needs `PLAYWRIGHT`, `CHROMIUM`).
- `python tools/build.py <out.json>` writes `index.html`.
- `node tools/shots.js <outDir> <height>` walks it by trusted touch and
  saves the shots in `shots/`.

Shots at 390x736 and 390x844: 15 each, no page errors, the page itself never
scrolls (only the line list does), Back to the day stays on screen in every
shot. 19 taps; 9 swipes at 736, 7 at 844.

What the save showed that the first draft got wrong, fixed here: a plant whose
calories you have not learned is still food in the classic pack (Eat shown,
kcal "?"), so it sits in Food as "kcal not known", not in Not known yet.
Not known yet holds the unidentified lumps and unknown meat.

## Against blind study 1 (2026-12-23)

All four players said the classic pack and talk felt like a different game;
"Back to the day" was sometimes missing; closing a talk with its reply list
open left an empty "Actions" box over the room. In this mock: both are the
play loop's own lines and cards; the pack's foot always holds Back to the
day (on screen in all 30 shots); a talk is one card in place, and End it
returns to the screen it was opened from with nothing left behind. w11's
fault trace is still to come and will be checked against this before
building.

## Not covered

Presses change nothing; it is a mock of the screen. The save had no tools or
recipes, so Tools and Make show their empty words.

## Built (w10, 2026-12-23) [needs-eyes]

Steve: "Address all gaps identified." Built from this mock-up on
agent/w10-pack-talk. Form choices are agent decisions (docs/OPEN-QUESTIONS.md,
"w10 pack" and "w10 talk"), not Steve's words.

- **Pack** (`src/js/playloop-pack.js`): the ••• menu's Pack opens it in the
  play loop's look. The lines and verbs are as above, every verb behind the
  classic gate and run through the classic pack's own feedback and save
  (`Scattering.ui.packActionFeedback`), so time spent, the overnight report
  and save notes read as before, in full, in the line pressed. Worn (Take
  off, Channel) is in the pack. Crafting shows the classic percent plus words.
  The counter at Haven is the play loop's counter card; "The whole counter
  (classic pack)" keeps the classic counter's batch work one tap away.
- **Talk** (`src/js/playloop-haven.js`, `havenLife.js` havenTalkState.said):
  their name opens their card with Back to talking; What was said shows the
  whole talk in its own scroll.
- **Blind study 1, VERDICTS C**: Back to the day now shows while a classic card
  or talk holds the classic view, and closes it as its ✕ would (C1);
  closing a talk clears the Actions panel (C2).

Not carried over, for the lead to rule on before anything is dropped:
- the classic talk's one-line-at-a-time stepping with the "..." beat (the
  card shows the latest line; the rest is in What was said);
- a one-to-one talk away from Haven: still the classic talk from Classic view
  (the place screens have no "People here" line yet).

### Proof (real touch, real saves)

- `tools/pack-proof.js`, saves 63302 day 66, 64404 day 45 and 88: 102/102 at
  390x736 and 390x844. Each line opens alone, its last control is reached by
  touch, it closes; Eat two by the stepper, Give one to the pantry, Leave a
  thing, Take off and Wear, each with its words in full; then reload and
  Continue: every press kept; Back to the day.
- `tools/talk-proof.js`, saves day 45 and 88: 18/18 at both sizes.
- `tools/classic-faults.js`, save day 45: 9/9 at both sizes. Failing control
  on the base (lead/next 978d5ecbee): after ✕ the Actions panel stayed open
  over the room (35 buttons), and the map under it could not be reached.
- Node: `scripts/godpath/test-pack-talk.js` (39 checks, with controls); eight
  mutants (pack-*, talk-no-history, closechat-leaves-panel,
  pill-keeps-classic-card, menu-pack-classic), all killed.

Shots: `shots/built/` (pack, talk, faults; `control-*` is the base).
Reports: `reports/`.
