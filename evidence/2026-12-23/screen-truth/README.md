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
