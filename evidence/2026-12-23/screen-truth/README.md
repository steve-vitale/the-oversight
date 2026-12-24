# What the screen says: blind study 1 gaps (w11, agent/w11-screen-truth)

Base: lead/next 978d5ecbee. Items are in order of how many players hit them.
For each group: a failing control (the proof run against the base files),
mutants killed, and phone screenshots at 390x844 by trusted touch
(`scripts/screen-truth-check.js`, a real new game from the title screen;
any state past that is PREPARED and labelled in the scene).

## B1: cut lines and words never read (all four players)

- A top line cut short now shows "more ▾" over the end of its last line
  (`b1-cut-line-more.png`). It still opens on a tap, and the mark goes.
- systemFeed.js notes every narration line said outside a fight, an arena or
  a talk until a screen shows it in full. A line cut short and never opened,
  or pushed off before any screen drew it, stays unread. The night offers
  "You may have missed (N)" as one row that opens the list in place
  (`b1-night-missed-row.png`, `b1-night-missed-list.png`). First light puts
  what was said overnight on the same strip and list as the broadcast.
- Proof: `scripts/godpath/test-missed-lines.js` (9) and
  `screen-truth-check.js --only b1-missed` (9). Control on base:
  `b1-control-on-base.txt`. Mutants killed: missed-lines-never-noted,
  missed-cut-counts-as-read, missed-opened-unread-again,
  line-cut-no-more-mark, night-missed-row-gone. roads-fire-unhooked was
  moved to the renamed line (castMore became listOpen) and is still killed.
- B2 and T (answers shown only in Messages) were fixed on lead/next by
  w10's 06fb2b3ceb (answers in full where asked). Not redone here.

## B3: who left or died, and why (p1: 12 to 11 and nothing said)

- Every removal passes betrayal.js removeVillager, which now keeps a
  departure record (noteDeparture). The night shows "Gone from Haven" with
  one line each (`b3-night-gone.png`: "Vera left Haven for the wild, alone.",
  "... was killed by a beast."). Anyone who goes after the night's list
  leads the first-light strip (`b3-dawn-gone.png`). Each line is said once.
- Kept to what Haven would know: the cause comes from registerDeath when
  there is one; an ambush victim only "went out and did not come back"
  (the murder stays a case the player hears of later); a leaver "left for
  another village", never which one; names are the knowledge-gated
  displayName ("A person, maybe 40s, ...").
- A death at Haven still brings the first-grave choice first at first light
  (`b3-dawn-grave-first.png`); the strip shows once that is answered.
- Proof: `scripts/godpath/test-departures.js` (9: a lethal hurtVillager, a
  real leaverLands, simNpcAmbush with its outcome forced to killed, an
  exile by severMembership) and `screen-truth-check.js --only
  b3-departures` (7). Control on base: `b3-control-on-base.txt` (node:
  departuresTake missing; browser: 3 fail). Mutants killed:
  departure-never-noted, departure-ambush-named-killed,
  departure-cause-dropped, night-gone-section-hidden.

## D2 and D3: the time and the cost on the button (three of four players)

- D2: the counter's "Test cautiously" now says its time, as Nibble does:
  "Small taste, then wait · up to 64 ticks" (fewer after nibbles, 8 with
  fieldwork), "Rush it" 16 ticks, monster-flesh test 8 ticks
  (`d2-test-time.png`). food.js testCautiouslyTicks reads it the way the
  test runs; the node test runs the real test and checks it takes no more.
- D3: the feast row opens a card first (`d3-feast-card.png`): who comes by
  name, who stays away and why, the cost against what the pantry holds,
  and the time ("It ends the day." when it runs past the daylight, else
  "It takes 48 ticks."). One "Host it" with the cost and time on the
  button; Back hosts nothing. The figures are hostFeast's own: the guest
  list and cost moved into game.js feastInvite, which hostFeast now uses,
  and the row's cost comes from the same place (the old row reckoned it
  separately). After hosting, the feast's own line and celebration show
  (`d3-feast-held.png`). No other confirm was added anywhere.
- Proof: `scripts/godpath/test-time-on-the-button.js` (14) and
  `screen-truth-check.js --only d-time-on-button` (9). Control on base:
  `d-control-on-base.txt`. Mutants killed: counter-test-label-no-time,
  counter-test-ticks-understated, feast-row-hosts-at-once,
  feast-card-cost-not-hostfeast, feast-card-never-ends-day.

## G1 and G2: the stay promises what the ground holds, and says why it ended (two players)

- G1: "Work the ground" promised by the clock alone ("about 14 patches",
  4 came). The card already looked ahead at the ground (unfamiliarTaken);
  it now promises the smaller figure: "Ground holds about 3; unknowns to
  sort" where the time allows 7 (`g1-work-card.png`). The known-greens
  card counts only the green you know ("About 2 known patches; the rest
  stands"). Both stay one phone line (40 characters).
- G2: a stay that ended on a sweep that took nothing said "Nothing more
  comes up" with plants still listed. workGround now hears the engine's
  own refusal for that sweep and passes it through (`g2-stay-pack-full.png`:
  "Your pack is full. Eat something, ..."). This also retires the guessed
  canCarry(0.1) check: the sweep's own carry test is canCarry(estKg). On
  base, the same prepared pack read "Nothing more comes up"
  (`g-control-on-base.txt`).
- test-forage-work.js was updated in the same change, on purpose: its
  old promises ("About 7 patches" over ground that holds 3) were the G1
  fault. Each assertion still names an exact string; none was loosened.
- Proof: `scripts/godpath/test-forage-work.js` (42) and
  `screen-truth-check.js --only g-forage-promise` (4). Mutants killed:
  forage-promise-time-only, forage-stay-refusal-dropped; six existing
  forage mutants moved to the changed lines and still killed
  (forage-work-account-full-unsaid, known-greens-route-ignored,
  known-greens-card-always, known-greens-card-never,
  stay-unfamiliar-hidden, stay-unfamiliar-no-lookahead).

## H: Into the pantry names what it puts away; bitter manioc waits for its detox (p1)

- "Into the pantry" read "2 finished" and put away the bitter manioc p1
  kept back. The button now names what it puts away: one or two names,
  else two and "N more" (`h-counter-names.png`: "Stinging Nettle").
- Bitter manioc is unprocessed until detoxed (the decision given for H).
  The detox is data: plants.json bitter_cassava "detox" (2 days, 24 ticks
  to grate and set to ferment, 32 to press and roast, into "Manioc
  farinha" that keeps 90 days), taken from the plant's own preparation
  text. The counter offers "Grate and ferment it"; then "Press and roast
  it", shut with "Fermenting until day N" until the days pass
  (`h-manioc-fermenting.png`). food.js detoxOf/needsDetox/detoxFood; a
  detoxed item keeps its made name (itemDisplayName, refreshItemNames).
- Proof: `scripts/godpath/test-manioc-detox.js` (12) and
  `screen-truth-check.js --only h-pantry-names` (5). Control on base:
  `h-control-on-base.txt` (the button read "2 finished"). Mutants killed:
  manioc-finished-without-detox, pantry-button-counts-only,
  detox-presses-early.
- Note: scripts/validate-data.js already crashes on base ("spec.endsWith
  is not a function"), before and after this change.

## M3, M4, M6, X and the told comma: small words (one player each)

- M3: "He keeps rubbing their stomach": the hunger line now takes the
  person's own possessive (his / her / their).
- M4: "You learned what Raj want": now "what Raj wants" (and "what they
  want" while the name is unknown).
- X: "Amaltas warn you off": a village's warning now agrees with its one
  name ("warns", "tells"). The dawn map's rings now have a one-line key
  under the map when any show (`x-ring-key.png`: "Red dashed ring: a
  beast holds that ground."), with the places named only when their
  names are known and still fit one line (the dawn screen must fit).
- M6: the toucan's glyph was a joined sequence (bird + orange square) that
  older fonts draw as two. Every creature glyph that was joined is now a
  single emoji: toucan 🦜 (parrot, the nearest single glyph), sika deer,
  mandarin duck, dhole, crucian carp, Japanese eel, American crow, and
  the Nevermore monster (and its "PERCHED" label) keep their base animal.
  The node test checks every animal and monster glyph for a joined
  sequence. (monsters.json still has three status labels written as
  "\u0001F4A8" / "\u0001F32B", a broken escape that shows a control
  character and "F4A8"; not changed here, noted for whoever owns the
  monster data.)
- The told list: "You told Mei, Raj and 1 more it gave nothing" now has
  its comma.
- Proof: `scripts/godpath/test-screen-words.js` (8) and
  `screen-truth-check.js --only x-ring-key` (5). Control on base:
  `words-control-on-base.txt` (7 of 8 node checks and the key fail).
  Mutants killed: activity-line-their-hardcoded, learned-want-unconjugated,
  held-warning-plural-verb, toucan-joined-emoji, told-list-no-comma,
  dawn-ring-key-gone.

## F, J, M5, Q, R, S, V: what the craft, the hold, the water, the stores and the asks say (one or two players each)

- F: the craft row read "Make (100%)", then the press said "Need 1 vine".
  game.js `craftRead` is now craft's own reckoning (craft uses it for its
  success chance, so the two cannot drift). From level 2 the row shows
  have and need for each material ("2/2 stick, 1/1 stone, 0/1 fiber
  (short)"), and the button names what is short and cannot be pressed
  (`f-craft-short.png`). With everything in the pack it says the odds in
  words, "Make · likely" (`f-craft-odds.png`). Level 1 stays blind:
  "Try blind · long odds", materials unknown. The two tests that read
  the old percentage (test-pack-action-feedback.js, and
  test-break-knowledge7-recipe-blind-20261009.js on the green list) were
  updated on purpose to the new words; neither assertion was loosened.
  (test-fix-longrun-20261009.js, not on any list, still looks for "Try
  blind (35%)".)
- J: Hold still now has its own line, with how the animal took it: "You
  hold still. It is watching you now." / "It has not seen you." / "It
  comes closer: 2 paces." At the water, "You wait at the water. It comes
  back up, 2 paces off." or "It stays under." (`j-hold-line.png`).
- M5: an animal of the water you do not know yet is drawn as a dark
  shape under the surface with a ripple over it, not its emoji
  (`m5-submerged.png`; the lead's decision). Known ones keep their glyph.
- Q: the stores panel (and the classic Haven panel) gives both figures:
  "Haven eats about 20,431 a day more than its people bring in; with what
  you bring, the pantry went up about 12,050 a day over 2 days."
  endDay now records what the pantry held each day (`pantryHist`, last
  8); `pantryTrend` sets the net draw beside the store's own change. The
  classic panel's "(7-day average, after inflows)" now says "after its
  people's inflows; what you bring is not counted".
- R: the stores panel has the water line: "Water: 3 of 40 L, 0.1 days at
  2 L a head. Half rations: the cistern will not cover a full cup each.
  Nobody digs the cistern deeper or carries for it while Haven is
  hungry: food comes first." (`q-stores-figures.png`). Days are to one
  decimal; the dig reason appears only while a full cistern holds under
  the target days, and follows havenUpkeepDay's own rules (hungry, Haven
  small, or dug on days someone has the hands).
- S: "still on my mind" now comes only from someone who has raised that
  ask before (kept on their own conversation record). A first asker of a
  village-wide need whose fresh lines are used up refers to the run you
  promised another ("I hear you told Mei you would see to food for the
  pantry. If it comes off, it helps me too."), or to another's ask, or
  asks plainly. Only wants with such a shared opener (ask_favor) are
  gated; the others keep their reframe, whose words claim no earlier ask.
  (Gating every want changed which wants surfaced and moved a seeded
  famine control in test-goals-fed-arm.js; narrowed to the line that was
  wrong, the control holds again.)
- V: with no bed dug, the garden acceptance adds "No bed is dug yet:
  until one is, Elena does other food work." The classic card's
  "(unavailable)" is now the reason ("away from Haven today", "too hurt
  to work", "sheltering from the monster", ...), and the play loop's
  caretaker row says "Not on the beds today: <reason>".
- Proof: `scripts/godpath/test-said-plainly.js` (19),
  test-pack-action-feedback.js (19), and `screen-truth-check.js --only
  j-hold-water,q-stores-figures,f-craft-odds` (15). Control on base:
  `said-control-on-base.txt` (the node tests fail or stop at the missing
  calls; 6 of the 14 screen checks fail). Mutants killed:
  hold-still-says-nothing, hold-line-ignores-mood, pantry-trend-net-only,
  pantry-hist-not-recorded, water-read-rounds-down,
  water-read-hides-rations, stale-opener-on-first-ask,
  shared-opener-no-promise, garden-keeper-no-bed-unsaid,
  craft-button-ignores-short, unknown-water-animal-drawn,
  stores-panel-water-gone.
- Not changed: test-favor-staleopener-20261023.js and
  test-wantopener-stale-20261017.js (on no list) fail the same way on the
  base.

## Merge with lead/next and the lead's review (2026-12-24)

- Merged lead/next 46c75f9a97 into this branch (a merge, no rebase). Two
  places in playloop.js needed both sides:
  - First light: one strip and one list. The first line is who died or
    left, then the night word, then the broadcast, then missed lines; the
    "+N more" counts them all once. The opened list has the sections in
    the same order (Gone from Haven, First light with the night word's
    buttons, On the broadcast overnight, Said overnight). New scene
    `b3-gone-and-word` (a death and a snare's catch on the same night):
    `b3-gone-and-word.png`, `b3-gone-and-word-list.png`.
  - The place line keeps the contests' `lately` filter. The lines it
    holds back are never drawn, so they stay unread and count as missed.
  - mutants.json keeps both sides' entries; the census was regenerated
    from the merged tree.
- "+49 more": the missed lists now offer only what matters to a decision
  or to a person at Haven, best first, at most five (systemFeed.js
  missWeight: an ask, harm or loss, your own things, a warning, a person
  by name; Haven's routine, such as gossip at the fire or who walks out,
  is 0). The rest stay in Messages, marked dropped. Measured by touch over
  days 1-10 of an unprepared run (`screen-truth-check.js --only
  missed-count`, the same seed both times): before, dawn offered 35-93
  lines (12 on day 1; most mornings 55-70) and night 28-64 (most nights
  30-40). After: dawn 1-5 (most mornings 2-3), night 0-4 (most nights
  1-2). The 49 was not caused by a prepared scene: an ordinary morning
  carried that many.
- Ticks: the counter and the feast say time in words (`Game.timeWords`:
  a tick is about three minutes, a day 512 ticks): "Nibble · half an
  hour", "Test cautiously · up to a few hours", "Rush it · about an
  hour", "Render: Half an hour · keeps ~3 months". The feast takes 48 ticks, about two
  hours: the card and its row say "a couple of hours", or "it ends the
  day" when it runs past daylight. The row's old "one evening" was not
  true of a daytime feast.
- The feast card names up to three people Haven knows and counts the
  rest ("Vera and 10 others"); strangers are never listed by description.
- Q: rounded to two figures, in kcal ("about 20,000 kcal a day more").
  R: water for under a day says "under a day". The dig line now reads
  "While Haven is hungry nobody digs the cistern deeper: food comes
  first. Water runs still go out." Water runs are not stopped by hunger:
  villager-objectives.js ranks a water run above food once the cistern
  holds under a day ("thirst outranks hunger now"); only digging and the
  carriers wait (havenWork.js food_first). The old line claimed more
  than the code does.
- monsters.json: the three broken status labels ("\u0001F4A8",
  "\u0001F32B") are single glyphs now (💨 WINDED, 💨 SPENT, 😶 SPENT), and
  test-screen-words.js fails if any data file holds a control-character
  escape.
- test-occupation-panels failed once (in the first quick run) and passed
  in the next and in four runs alone. Its CLI (balance-panel.js) refuses
  a panel whose sources changed while it ran (`sourcesStable`), and I was
  editing src/js during that quick run. That is the guard working, not a
  race; it needs no fix.
- screen-truth-check.js takes `--height 736` for the shorter phone.

## Second merge with lead/next (w13 catches, w14 feed choice, w15 world truth)

- Place line: w15's `woke` line (what the night did to someone sleeping
  outdoors) stands first after `ui.msg`. While it or a message stands in
  front, no recent line is shown, so `ui.topItems` is empty and those lines
  stay unread (missed), and "more ▾" cuts nothing. Otherwise `lately()`
  feeds `lineItems` as before.
- mutants.json: three-way union by id (28 added from lead/next, 3 entries
  only lead/next changed taken from it); catalog 1561, 0 problems. Census,
  ontology and offline assets regenerated from the merged tree.
- Browser scenes at 390x844 and 390x736: 63/63 truth checks pass at each
  height. The measuring walker (missed-count) met a fight on day 6 and had
  no rule for it; it now runs or waits. Rerun at 844 on the merged tree,
  missed lines shown / open each screen, days 1-10:
  dawn 1/12, 3/65, 3/64, 2/66, 2/52, 4/56, 1/51, 3/84, 2/90, 3/58, 4/58;
  night 2/40, 4/37, 1/33, 0/26, 1/24, 0/20, 1/41, 0/67, 1/60, 2/45.

## Third merge with lead/next (w15 road-camp warning, w9 goal scoring, w14 feed weight)

- Night screen: w15's raw-meat warning (sleepPreview meatWarn) and the
  courted allies now share one "Before you sleep" heading, meat line first.
  Both are gated by listOpen (they hide while the missed or broadcast list
  is open, and come back on Fewer). Order: felt, Gone from Haven, Before you
  sleep, broadcast, missed, then Sleep.
- New scene night-all: a death, a missed line that matters, and the meat
  warning off safe ground, all on one screen with Sleep showing
  (night-all.png, night-all-736.png; opened: night-all-missed*.png).
  Mutant night-meat-warning-dropped is killed.
- Tribute: a military tribute needs only two living wave-4 veterans, with
  no day gate, so it can fire before day 90. Its departure line names the
  Table only once tableAnnounce has set it, and otherwise says "left Haven,
  paid away as tribute". The Haven card's own capstone sub (ladder-capstones.json
  payment, "in the table's service") still names it. That is not in this
  lane, so it is left for the lead.
- timeWords says "about six hours" where it said "a day-part".
- Browser scenes: 77/77 at 390x844 and 390x736. missed-count on this tree,
  shown/open: dawn 1/12, 3/65, 2/63, 3/66, 4/73, 3/58, 2/51, 5/89, 4/104,
  1/58, 4/52; night 2/40, 2/36, 2/33, 0/28, 3/23, 0/20, 2/43, 1/57, 0/41, 0/34.
