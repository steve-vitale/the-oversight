# Blind play: a fresh player from the screen alone (w11, 2026-12-23)

Steve asked about "our ability to simulate from human perspective to
iteratively improve without so much human in the loop". The bots read game
state, so they cannot say what is confusing, dull or unnoticed. This is the
tool that lets a player who knows nothing about the project play from pixels
alone, while an operator log records what was really going on.

Base: lead/live-merge 3a7edab1ff. Nothing in `src/` changed.

## Files

- `scripts/blind-play.js`: the driver. `start` launches a detached daemon
  holding one persistent headless Chromium at 390x844 (DPR 2, mobile, touch),
  the game's own files served locally, and a small local API. Every other
  command posts to that daemon, so the session survives between commands.
  Taps and swipes are CDP touch events (trusted touch).
- `scripts/blind-play-report.js <run>`: joins the answers and notes to the
  operator log and writes `<ops>/<run>/report.md`.
- `scripts/blind-play-check.js`: the neutral and leak proofs (real browser;
  on no check list because it needs PLAYWRIGHT and CHROME).
- `docs/BLIND-PLAY-BRIEF.md`: the one-page brief handed to the player.

## Determinism (needed for the neutral proof)

- The game clock is a Playwright fake clock, paused, advanced by the same
  amount after every command.
- Math.random is seeded by an init script, and restarted from (seed, press
  number) before every press, so draws made between presses by real-time
  callbacks cannot shift the game. Without this the same commands gave
  different rosters (`randomSeed()` at the origin tap).
- A swipe rests on its last point before lifting, so there is no fling: a
  fling's coast depended on real timing, and the same swipe landed in
  different places.
- The landing region and start date come from the seed (sim-harness's varied
  landing draw), applied through the game's `?region=` hook.

## Proofs

`check-output.txt` is the run on the final code of

    PLAYWRIGHT=<playwright package> CHROME=<chromium exe> node scripts/blind-play-check.js

Seed 101, one fixed script of 33 presses from the title screen to the third
morning (two nights), four sessions: A without the logger, B with it, C
without it again, D without it and one press fewer.

- Noise floor A = C and neutral A = B: the parsed saved games (the
  `scattering-save-*` slot, its index, `oversight.runs.v1`,
  `oversight.meta.v1`) are deep-equal.
- Control: D differs from A, so the comparison can see a change.
- Not vacuous: the script reaches day 3; a save slot exists; B answered the
  five questions twice.
- Leak: every line any session showed the player is from the fixed list
  (ok, noted, started, the five questions, screenshot paths); no word of the
  page's text as the operator log saw it (5+ letters, outside the fixed
  list) appears in it; a line of page text fed through the same check is
  caught; the player's folder holds only `screen-NNNNN.png`.

Four runs on the deterministic code were green. One more failed only
because session C's page took over 30 s to load on a machine busy with
other workers' sims (no save at all, no screenshots); the driver now waits
up to 5 minutes for a load and 2 for any page step, and the check stops if a
session does not start instead of comparing an empty save.

`node scripts/check.js --quick --jobs 1` on this branch: 622 passed, 3
failed. The three are the base's stale proofs (test-phone-frame-proof,
test-measurement-workflow, test-measurement-proof-update): their recorded
`src/` and Game/controller inputs no longer match lead/live-merge
3a7edab1ff. This branch changes nothing in `src/` and did not refresh them.

## Debug play (not data)

Two game days on seed 101 by the author, to debug the tool. About 20
commands of setup (title, origin, character, five items, name, wake,
ability), then 25 commands for day 1 and 18 for day 2, counting looks and the
five answers; about 2 minutes of tool time per day. Plan on roughly 20-30
commands per game day for a careful player who looks after each tap, more
for one who reads scrolled cards.

What the debug run showed about the tool: a tap on a choice that had just
gone away is logged as dead; the report found the roster drop (12 to 11)
that no answer mentioned. Before the fix an action that ended the day said
only `ok` and the questions came on the next command; now they come at once.
