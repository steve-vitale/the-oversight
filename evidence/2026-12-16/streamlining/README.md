# Streamlining, 2026-12-16: what was carried out, and why the rest waits

Task: carry out every docs/STREAMLINING.md item that reduces complexity
without cutting content or changing behaviour, prove each one, and decide or
ask about the ones that would change design.

## How "no behaviour change" is proved

`scripts/trajectory-hash.js <seed> [days]` (new, writes nothing) plays the
competent policy with browser env flags and prints a sha256 of the whole
saved state every 10 days and at the end. `state.pacing` is left out: it is
wall-clock telemetry (`performance.now` in endDay), never read by game
logic, and it was the only field that differed between two identical runs.
Without it, seed 7 hashes the same on three separate runs.

The proof for a change: seeds 7, 42 and 99, 30 days, before and after.

## Done

**#10/#12 `homePoint()` copied three times** (commit 9dfeeb4cb0).
favor-water, favor-forage and favor-outing each had the same rule: the
village square, else the first haven tile, else 4,4. favor-water loads
first (index.html), so it keeps the one body and exposes it as
`Game.favorHomePoint()`. The other two call it. favor-outing's copy put the
haven scan in an empty `catch`. That only matters with no map, and no dawn
outing can run without one.

| seed | before = after (day 10 / 20 / 30 / end) |
|---|---|
| 7 | 96d092979c35e4dd / 6a090479deabe697 / 20b18b4821a4bf1b / a396baed564b5263 |
| 42 | ac90024e35615015 / 9a9e4ad8e838ea22 / 7b37724dbae716ca / 820916b1ca454cca |
| 99 | 018f9fdac175cd13 / bfe9bcd2cd5aadd8 / 87d02727009cbb60 / f97d697283d9ddbf |

The whole-run hash cannot show that a competent run reaches every favor
path, so `scripts/godpath/test-forage-water-home-point.js` (15/15, runs in
quick) drives them directly. It checks the three fallbacks. It checks that
forage and water "waiting at home" follow the square: move only the square
and the wait ends. It checks that the dawn outing attempt names your absence
off the square and drops that reason when the square is where you stand.
A counting wrapper sees forage and outing call the shared copy. Mutants
`home-point-forage-private` and `home-point-shared-copy-ignores-square`
(area food) are killed. The green favor, forage and outing tests are
unchanged. The ontology validates.

The favor modules are inputs to the phone proof, so the play-loop receipts
were re-recorded at 390x736 and 390x844 and the proof refreshed (bb6dbd03eb).

## Corrections to the doc (STREAMLINING.md updated)

- #17 lists `tableSitting`/`tableTheme` as dead. Neither is. `tableSitting`
  has no src caller, but four sim policies (competent-doorwalk-b and its
  siblings), the journey-scale analyzers and tests call it. `tableTheme` is
  a declared `provides:` of table.js. Both stay.
- #8 "dead" conversation helpers (`npcVoiceFingerprint`, `convoThreadResolve`,
  `convoFactConflict`, `convoVoiceSig`, `convoSkillOriginLine`) are in
  conversation.js's ontology `provides:` and its rules (said_facts,
  voice_signature_stable). Tests read them (test-npc-age-voice,
  test-conversation-coherence, test-convo-depth and others). They are not
  safe deletions. Wire them or keep them.
- #6 the ten unwired godhood.js verbs are each referenced by 1–3 scripts.
  Deleting them breaks those scripts. The doc's own rule is to move any
  line first, so this is a content audit, not a deletion.

## Not done, and why

| # | Item | Verdict |
|---|---|---|
| 1 | One brain | Changes behaviour on purpose (personality must start to steer work). The first step, deleting the dead dawn fallback and `winPlanDepart`, waits on retiring the `scripts/winplandepart-driver-b.js` arm with its evidence, as the doc says. Conversion work with a frozen-root A/B, not a neutral refactor. |
| 2 | Wrap layers → bus | Neutral in principle, but 126 layers whose order matters. One method per commit with `trajectory-hash.js` on 3 seeds. Not started: too large for this pass. |
| 3 | One ability price | Step 1 ports 4 legacy branches to data actions. Price, gate and per-day limits move, so it needs its own tests first. Not started. |
| 4 | Dead experiment arms | Each retirement needs the arms table (flag, evidence folder, verdict), and lines inside an arm must move to data ("Preserve original game content"). The proof is `trajectory-hash.js` plus an in-place flip mutant per arm. Not started. CAPDRAW2/CAPDOOR (kcal vanishing silently is off for players) is a promotion, so it is a play change and needs an A/B. |
| 5 | Deed ledgers | Medium risk. test-deed-once.js first. The 9 unwired ledger.js gossip/arena functions are to be wired, not deleted ("Dead gossip is a bug"). |
| 6 | Godhood | See the correction above. `pathCounts`/`ascend` need new tests first. |
| 7 | Plenty throttles | Q26 is decided (OPEN-QUESTIONS: production becomes real food items, sharers into the pot, keepers into their own store). That is a play change for the conversion queue, not a neutral merge. |
| 8 | Conversation | See the correction above. The turn registry and `sayLine` routing need test-convo-emit.js first. |
| 9 | Party | The dead split-party code holds a way to play. "Keep the whole game" and "contests are to be played, not as RNG" mean it comes back played, not deleted. The wrap merge needs a `tbVillagerFalls` test first. |
| 10 | Favor engine | homePoint done. The full forage/water merge needs test-favor-outings.js first: no green test calls `perform*Favor`. |
| 11 | Signature waves | Waves 3c, 4 and 5 have no dedicated green test. Write those first. |
| 12 | Helpers | Checked for drift: the copies differ. `firstName` falls back to 'They', 'someone' or 'them'. app.js `esc` escapes only `<`. Merging them as they are changes output. A shared helper needs the fallback as an argument, plus per-call proof. |
| 13–16 | Scorers, message routes, damage, nomad | Play changes (13, 14) or need tests and the incoming-damage rules first (15, 16). |
| 17 | The Table | Content-heavy. The doc says leave it for last. `meterLine` and the fail-check could be shared once checked for drift. |

## Also seen

- `scripts/test-forager-rot-resurrect-20261008.js` and
  `scripts/test-knowledge-forage-leak-20261008.js` (full list) fail to boot
  on Windows: they build the script order with a shell `grep` that cmd.exe
  cannot run. This is the same defect repaired for seven quick tests in
  98f45986f6. It existed before this change: both fail before loading any
  game code.
