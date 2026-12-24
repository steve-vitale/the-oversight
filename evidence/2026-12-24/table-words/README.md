# The Table before it exists, and "day-part" (w11, 2026-12-24)

Rule: Steve 2026-10-14 (STEVE-ANSWERS.md): "Not just greyed out before 90,
nonexistent. Don't spoil the game for them." Steve 2026-11-16 lifted the
day-90 floor ("if they are strong enough to win they should be allowed to go
early"; table.js winDayFloorOk now always returns true). So the Table exists
for the player once it is set: tableWaiting/tablePreview, then tableAnnounced.
It is no longer tied to a day number. I checked each string against that
gate.

## Fixed (data and my files)

- ladder-capstones.json `payment` for the military tribute is the Haven
  card's sub whenever the tribute is ready, with no day or Table gate. It
  read "in the table's service (recorded on progState().ladderCapstone; the
  roster removal is the seat surgery, leg 2)", developer notes included. It
  now reads "Two living wave-4 veterans leave Haven for good, paid as
  tribute." ladder.js keeps an in-code mirror of the same string as a
  fallback; I changed it to match (ladder.js is not my file; it is the same
  string).
- stage-beats.json arc4 comes before the Table is set (tableWaiting needs
  arc >= 4). Its title was "The Road to the Table" and its line said "a
  table is being measured for chairs". Now: "The Case to Make", and "One day
  humanity will need a case to make" (the game's own foreshadowing line, kept
  when the 2026-10-14 commit removed the name). The season's ledger after it
  was already gated (stageSeasonLedger names doors only once tablePreview).
- betrayal.js tribute departure line (earlier commit 621aa4014f).
- Checked and fine: havenLife/playloop-haven/playloop Table rows and "the
  Table is set" are gated on tablePreview.

## Others' files that name the Table and can show before it is set

| File:line | Text | When it can show |
|---|---|---|
| app.js:820 | start screen "Earn a seat at the Table." | always (proposals below) |
| app.js:927 | About: "earn a seat at the galactic Table" | always, from the start screen |
| app.js:939 + metaProgression.js:85,125-132,159 | achievements category "🌌 The Table — 0/8"; locked hints "Become the one the table fears", "Arrive at the ring of light with clean hands" | the achievements screen from the start (locked rows show "???" and the hint) |
| table.js:293 | "walk out of Haven in the table's service, two fighters the galaxy asked for by name" | tribute delivery, no Table gate |
| hierarchy.js:3024 | charter voice "We keep saying the table wants a deed." | national charter road |
| hierarchy.js:3525, 3556, 3568 | global beat: "This is not the table. The table comes later."; "Somewhere, the table makes a note."; "You are not at the table yet. But the table has your name now." | planetary viewership, not gated on the Table |
| rivals.js:534 | "<rival> has taken a seat at the Table." | a rival at National for seatDays, Haven not sat; can come first |
| nomad-drive.js:642 + build-notes.json:43 | "Leaving gives up the Table" | Long Way Home at world stage; the build note is on the start screen for everyone (build-notes.json is append-only, so I left it) |
| build-notes.json:102 | Relay middle way "at the table" | start screen |
| progression.js:834 | "◈ THE TABLE — the ring of pale light flickers ... and does not come" | day 90+, seat none, pellet online: the Table was never set |
| relay-dialogue.js:352 | "Ask me again at the table." | relay commune, mid-game |
| villager-brain.js:1341 | veteran "has the kills for the table" | a wave-4 veteran waiting on a companion |
| network-campaign.js:94 | "Sit at the Table and the march is over." | the Network summons; not checked against the gate |

Probably fine, but worth a look: convo-wants.js:3453 and convoTopics.js:1761
("Word is the table's coming") speak in the table event's `waiting` phase,
which seems to be tableWaiting, one dawn before the announce. pods.js:421 is
the deferred ending; the deferral is unreachable since the floor was lifted.

"On the table" as an idiom (contests, hierarchy offers, safetynets, sigW3,
titans, truth) and the Long Table/Harvest Table abilities are not the Table.

## Start screen: two proposals (not changed; for Steve)

1. "Keep your people alive. Discover what you can become. Find out what the
   sky wants from you."
2. "Keep your people alive. Discover what you can become. One day humanity
   will need a case to make."

The About screen (app.js:927) could end at "...linked villages across the
region. Your choices decide how the run ends."

## "day-part" now says the time (timeWords)

- Pit trap button (fieldStores.js) and the dig line (game.js), 96 ticks:
  "a few hours".
- Package "Open it (about six hours, on camera)" and the river trader "spend
  about six hours trading" / "Trade (about six hours):" in app.js, 128 ticks.
  Those two are app.js markup; I checked their syntax but did not drive them
  in a browser.
- Left as they are (not in the list): comms.js:944/1322 "a day-part late"
  (relay delay lines).

Proof: test-screen-words (Arc IV and capstones do not name the Table; the
pit trap button says "A few hours"), 13 pass. Mutants arc4-names-the-table,
capstone-payment-names-table and pit-trap-day-part are killed.
test-stage-beats 32, test-ladder-caps-render 8, test-trap-ready 21,
test-trader-one-answer 5 and test-departures 11 all pass.

## Many who go at once are one line (w15's roadmeat scene, 2026-12-24)

I took w15's three roadmeat lines from 4fd1c3f4de: a courted ally the same
night as the meat warning, checked to sit under one heading. At first it
failed at both heights. The scatter's nine departures were listed three at
a time, each by a long description, and they pushed Sleep off the screen.
departuresTake now gives one line per way of going: known names first (up to
two), then a count, with the verb in the plural ("9 people left Haven for
the wild, alone.", "Mei, Raj and 1 other were sent away from Haven."). One
person reads exactly as before. roadmeat now passes 10/10 at 736 and 844.
test-departures passes 14. Mutant departures-listed-one-by-one is killed.
