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

## Round 2 (lead's review, 2026-12-24)

### 1. Departures grouped on "has a destination"

The key was `r.dest ? 1 : 0`, so two people who went different ways could
become one line. The key is now the printed line itself:
`departureText(record with the name blanked)`. Whatever departureText
prints (way, place, partner, cause) is in the key. Note: `dest` is only ever
a boolean ("to another village"); no departure stores a place name, so
"different destinations" here means different printed ways. Test
(test-departures, 16 pass): Ana went to another village, Bo went alone:
two lines. Mutant departures-group-ignores-destination is killed.

### 2. The list, site by site

Gate: `Game.tableKnown()` (table.js, new) = tableAnnounced or tableDone or
tableActive(). Before that a neutral line; after it the original, unchanged.
Nothing cut.

| Site | Before the Table is set? | Done |
|---|---|---|
| table.js:293 tribute, plus the charter, embassy, seat and mercy lines in the same capstone block | Yes. Deliveries need only their own readiness, and the embassy's "the table is set" was false then too | gated |
| hierarchy.js:3024 charter voice | Yes, the charter road comes before the seat | gated ("Haven needs a deed") |
| hierarchy.js:3525/3556/3568 global beat | Yes, fires on planetary viewership | gated |
| progression.js:834 | Yes, seat none with the pellet online means never set | gated |
| relay-dialogue.js:352 | Yes, relay commune mid-game | gated ({atTable} / {AT_TABLE_ECHO} tokens) |
| villager-brain.js:1341 | Yes, a veteran waiting on a companion | gated |
| nomad-drive.js:642 | Yes, canLeave needs global rank and known kin, not the Table | gated |
| network-campaign.js:94 | No. networkSummon runs only from overtimeTick, and overtimeActive needs tableAnnounced | left as is |
| rivals.js:534 | Yes | w15 made it on agent/w15-rivals (its own commit, test, control and mutant): "<village> has been raised above every village they know. Nobody at Haven can say yet what that means." |

Achievements: the Table category, its rows and es-clean-table are not
listed, and not counted in the summary, until a Table achievement is
unlocked (saved from a past run) or tableKnown() in this run
(metaTableSeen). No count or gap stands in for it.

build-notes and the app.js start/About screens: unchanged, as asked.

Proof: test-table-unnamed (12): mercy and seat lines, charter voice,
relay, the nomad leave warning, achievements, each before and after.
Mutants killed: capstone-mercy-names-table-early,
charter-voice-names-table-early, relay-at-table-early,
leave-haven-names-table-early, achievements-table-listed-early.
Not covered by a green test: the progression.js:834 line, the global-beat
lines, and the villager-brain line (test-holdspeak-a checks it, B6/B6b, but
is not on the green list, so it carries no quick mutant).
test-seatvoice-a (not green) stubs tableKnown true; its 6 "embassy closed"
failures fail the same on the base without this change.

### 3. The last bearer written three times

Routes that wrote the one death:
1. ledger playerDeath('starvation'): the true entry, with its cause.
2. recordLegend({outcome:'village-lost'}): pushed a second entry, cause null.
3. game.js expedition return (around :10113) read health <= 0 after the run
   was over and called playerDeath('the expedition'): a third.

Fix: playerDeath returns once the run is over; recordLegend merges its
outcome into the last entry when that entry is the same person, the same
day, with a cause and no outcome yet. Otherwise it pushes as before (a
successor's ending is its own entry: control in test-last-bearer-once).
Old saves with triples load as they are; nothing rewrites them.

Readers of lineage length checked: the end screen "Bearers: N" and the
chain (now one per person, and the chain keeps the cause); table.js bearers
count; metaNoteLegend reads the last entry's outcome (now the merged one);
es-one-life reads the length before the run; journeys/intuitions compare
before and after. None needed a change beyond the fix.

Proof: test-last-bearer-once (5). Browser night-fall-last now also checks
one lineage entry with cause starvation and "Bearers: 1". With the ledger
guard removed the scene fails: entries starvation and "the expedition", and
"Bearers: 2". Mutants last-bearer-dies-twice and
legend-pushes-dead-bearer-again are killed.

### 4. The two app.js strings, in the browser

Prepared states (a fan package in the pack; the river trader here today):
the pack's button reads "Open it (about six hours, on camera)"; the classic
Haven panel reads "spend about six hours trading" and "Trade (about six
hours):". The play-loop trader card has its own "Trade a day-part"
(playloop.js:923), which was not on the list; left as is.

### Browser runs on the merged tip

screen-truth-check, every scene: 106 passed, 0 failed at 390x844, and 106
passed, 0 failed at 390x736. world-truth roadmeat: 10 passed, 0 failed.

## missed-count made reliable (lead, 2026-12-24)

w6 saw the scene use up its 400 steps on day 9. The cause: a road fight's
way out now reads "Run with what you carry" (fightChoices escape). The walker
only knew the field's "Run for it", so it stood in the fight and spent its
steps on Wait. Changes:
- PREPARED, each new day: the bearer starts fed, watered, rested and whole.
- Each day has its own budget (60 steps; a played day takes about 7), and a
  day that waits 20 times in a row stops at once and prints its screen.
  Ten days no longer share one total.
- The walker takes the fight's escape choice.
The assertion is as strict as before, and a little stricter: days 1 to 10
are played by touch, and now no day may stall, day 10 included.
With the first two changes alone, 736 failed 3 of 5 (stuck in a day-7
fight). With all three: 5 of 5 at 390x844 and 5 of 5 at 390x736.
