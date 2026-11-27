# Villager roster + succession wake card (lane B, 2026-11-15)

Steve, 2026-11-15: "after system wake-up each character should get access to the
villager roster which gives you basic build and class stats for each other
villager, updated each time they go to the haven/village building", and winning
needs "adaptability when their original character dies and they wake up in one
of their villagers bodies".

## What changed

- `src/js/villager-roster.js` (new): `takeRosterSnapshot`, `officeRoster`,
  `officeRosterHTML`, `bearerBodyRecord`, `composeWakeCard`, `wakeCardHTML`,
  `pendingWakeCard`, `dismissWakeCard`. Wraps `playerDeath` (ledger.js untouched;
  the heir is still ledger.js's trust choice) and `checkSystemArrival`.
- `src/js/game.js` `enterBuilding`: one hook line takes the snapshot before the
  entry save.
- `src/js/app.js` (additive): roster button in the Haven panel (moved to the top
  of Place on phones, beside Garden) and on the You sheet; `roster` and `wake`
  inline views in the board slot; the wake card opens once after succession
  unless an ability sheet or conversation is pending.
- Snapshot is saved state (`state.officeRoster`), shows "As of day N", is never
  read live, excludes the bearer, and holds only name, job, age, health, class
  line, held abilities, skills, track levels, pending sheets and worn gear.
  Taken on hall entry, on waking as a successor (they wake in the hall), and when
  the System arrives while the bearer is inside. No snapshot before the System.

## Proof

- `scripts/godpath/test-villager-roster.js` (quick green list): 33/33, includes a
  failing control (the door with the hook removed leaves the roster stale), zero
  RNG draws and no villager XP records created by a snapshot, save/load of the
  card, lost-ability naming.
- `node scripts/check.js --quick`: 339 passed, 3 failed — the three proof-freshness
  checks (measurement-proof-update, measurement-workflow neutrality inputs,
  phone-frame-proof) that go stale on any src change; refreshed by the lead.
- `check-wired`: 0 unwired. `validate-ontology`: all systems valid.

## Browser (trusted CDP touch, isMobile/hasTouch context, loopback preview server)

Recipes: `roster-phone-flow-r1.js` (390x844) and `roster-phone-flow-r1-736.js`
(390x736). PREPARED scene, labelled in the recipe: fresh run, knack pick,
integration 20 for a second slot, real `checkSystemArrival` at day 7 inside the
hall, fixture kit grants/XP/health for 8 villagers, day 12, stepped outside,
cinematic flag set. The death is a direct `playerDeath` call (prepared); who
inherits is ledger.js's choice.

Touch flow at both sizes: Continue -> Go inside (roster day 7 'arrival' -> day
12 'haven', 11 listed) -> Place -> Villager roster (11 rows, min font 13px, page
scroll 0) -> touch swipe scrolls only the list (#inlineslot scrollTop 579 @844,
269 @736) -> close -> [prepared death] -> reload -> Continue -> wake card shown
automatically (name, job, abilities, tracks, wearing, languages, gone-with
section) -> "I am <name> now" -> `wakeCard.seen` true in the committed save ->
reload + Continue: card not shown again. Successor roster: 'wake', 10 listed.
Kcal/ticks unchanged by opening, scrolling or closing the roster.

Screenshots: `roster-0-field-*`, `roster-1-open-*`, `roster-2-scrolled-*`,
`wake-1-card-*`, `wake-2-after-*` for 390x844 and 390x736.

Not covered: physical iOS/Android devices; the phone-frame proof receipt
(lead refreshes after merge).

## Needs Steve

- Should the roster also refresh when the bearer wakes in the hall each dawn, or
  only on walking in? (Implemented: walking in, waking there as a successor, and
  System arrival while inside.)
- "village building" for a joined other village: not implemented (no hall
  entry path there); the roster covers the home Haven only.
- Heir order is not shown (trust choice is unchanged and not revealed).
